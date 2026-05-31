import { WorkUpload, Complaint, ComplaintGroup, Teacher } from '../types';
import { Database } from './db';

export class AiService {
  /**
   * AI Doubt Solver - checks if query is related to the homework context.
   * If not, refuses to answer according to instructions.
   */
  static solveDoubt(work: WorkUpload, question: string): string {
    const qLower = question.toLowerCase().trim();
    
    // Core prompt parameters
    const subject = work.subject.toLowerCase();
    const title = work.title.toLowerCase();
    const desc = work.description.toLowerCase();
    
    // Check overlaps of keywords to determine relevance
    const relevantKeywords = [
      ...subject.split(/[\s()]+/),
      ...title.split(/[\s()\-]+/),
      ...desc.split(/[\s,.\-]+/),
      'question', 'exercise', 'formula', 'explain', 'understand', 'homework', 'classwork',
      'coulomb', 'newton', 'law', 'motion', 'force', 'electrostatics', 'charge', 'physics',
      'help', 'solve', 'doubt', 'study', 'derive', 'problem', 'exercise'
    ].filter(word => word.length > 2);

    // Negative triggers for obviously unrelated topics
    const unrelatedTriggers = [
      'game', 'pubg', 'minecraft', 'play', 'movie', 'song', 'youtube channel',
      'ronaldo', 'messi', 'cricket', 'price of', 'bitcoin', 'crypto', 'buy', 
      'weather', 'politics', 'joke', 'story', 'hacks', 'cheat', 'tiktok'
    ];

    const hasUnrelatedTrigger = unrelatedTriggers.some(trigger => qLower.includes(trigger));
    
    // Check if at least one keyword is matched, or general educational question
    const words = qLower.split(/\s+/);
    const hasOverlap = words.some(word => relevantKeywords.includes(word)) || 
                      qLower.includes('how to solve') || 
                      qLower.includes('explain this') ||
                      qLower.includes('what does this mean');

    if (hasUnrelatedTrigger || (!hasOverlap && words.length > 2)) {
      return "This question seems unrelated to the assigned work. Please ask a question related to your homework/classwork.";
    }

    // Generate responsive educational answers based on homework context
    if (subject.includes('physics') || title.includes('motion') || desc.includes('newton')) {
      if (qLower.includes('first law') || qLower.includes('inertia')) {
        return "📚 **Newton's First Law of Motion (Inertia):**\n\nAn object will remain at rest or move in a straight line at a constant speed unless a net external force acts on it.\n\n*Simple Example:* A book resting on your study table won't move until you push it, and a rolling football would roll forever if friction and air resistance didn't slow it down!";
      }
      if (qLower.includes('second law') || qLower.includes('f=ma') || qLower.includes('force')) {
        return "📚 **Newton's Second Law of Motion:**\n\nThe acceleration of an object depends on the mass of the object and the amount of force applied. Formulated as:\n$$\nForce (F) = Mass (m) \\times Acceleration (a)\n$$\n\n*Simple Example:* It takes much more force to push a heavy school bus than a small toy car because the bus has a higher mass!";
      }
      if (qLower.includes('third law') || qLower.includes('action') || qLower.includes('reaction')) {
        return "📚 **Newton's Third Law of Motion:**\n\nFor every action, there is an equal and opposite reaction.\n\n*Simple Example:* When you release air from a balloon, the air rushes downwards (action), and the balloon shoots upwards (reaction)!";
      }
      return `Here is a study assistant response for **${work.title}** (${work.subject}):\n\nTo solve this homework, remember that Newton's Laws describe the relation between forces acting on a body and its motion. Let me know if you want me to explain the 1st, 2nd, or 3rd laws, or help you set up the exercises!`;
    }

    if (subject.includes('electrostatics') || title.includes('electrostatics') || desc.includes('coulomb')) {
      if (qLower.includes('coulomb') || qLower.includes('force') || qLower.includes('charge')) {
        return "⚡ **Coulomb's Law Explanation:**\n\nCoulomb's Law measures the electric force between two stationary electric charges. The force is directly proportional to the product of charges ($q_1$ and $q_2$) and inversely proportional to the square of the distance ($r^2$) between them:\n$$\nF = k \\cdot \\frac{|q_1 \\cdot q_2|}{r^2}\n$$\n\n*Key Tip:* Like charges (positive-positive) repel, and opposite charges (positive-negative) attract!";
      }
      return `Here is a study assistant response for **${work.title}** (${work.subject}):\n\nRemember, electrostatics is the study of electromagnetic phenomena that occur when charges are at rest. Make sure to apply Coulomb's constant ($k \\approx 8.99 \\times 10^9 \\text{ N m}^2/\\text{C}^2$) for your calculations. Which question are you stuck on?`;
    }

    // Default friendly educational guidance
    return `📝 **Study Guide Helper:**\n\nFor your homework task: "${work.title}" in **${work.subject}**:\n\n1. **Core Concept**: Read through the assignment instructions carefully.\n2. **Action Plan**: Focus on answering the prompt guidelines in your note-book.\n3. **Helpful Tip**: Don't rush! Revise the classroom notes before starting.\n\nLet me know which specific question or concept in the assignment details you would like me to explain further!`;
  }

  /**
   * AI Complaint Analyzer. Runs when a new complaint is filed.
   * Groups complaints by teacher and category, generates summaries,
   * detects severity, and raises notifications for the Principal.
   */
  static analyzeAndGroupComplaints(teacherId: string, shouldNotify: boolean = false, newComplaintCategory?: string) {
    const complaints = Database.getComplaints().filter(c => c.teacher_id === teacherId);
    const teachers = Database.getTeachers();
    const teacher = teachers.find(t => t.id === teacherId);
    if (!teacher) return;

    // 1. Group complaints by Category
    const categoryGroups: { [cat: string]: Complaint[] } = {};
    complaints.forEach(c => {
      if (!categoryGroups[c.category]) {
        categoryGroups[c.category] = [];
      }
      categoryGroups[c.category].push(c);
    });

    const existingGroups = Database.getComplaintGroups();
    // Filter out old groups for this teacher to rebuild fresh ones
    let updatedGroups = existingGroups.filter(g => g.teacher_id !== teacherId);

    // Process each category
    Object.entries(categoryGroups).forEach(([category, list]) => {
      const count = list.length;
      if (count === 0) return;

      // Determine severity based on count of complaints
      // Alert triggers when: Same teacher receives 3+ complaints or same category repeats.
      let severity: ComplaintGroup['severity'] = 'low';
      if (count === 1) {
        severity = 'low';
      } else if (count === 2) {
        severity = 'medium';
      } else if (count === 3) {
        severity = 'high';
      } else {
        severity = 'critical';
      }

      // Generate AI summary text
      const studentClassNames = list.map(c => {
        const cl = Database.getClasses().find(cls => cls.id === c.class_id);
        return cl ? cl.name : 'Unknown Class';
      });
      const uniqueClasses = Array.from(new Set(studentClassNames)).join(', ');
      
      let summary = '';
      if (count === 1) {
        summary = `A student from ${uniqueClasses} filed a complaint regarding "${category}". Detail: "${list[0].details.substring(0, 80)}..."`;
      } else {
        summary = `Multiple students (${count}) from ${uniqueClasses} have reported similar issues. The primary feedback states that ${teacher.name} has difficulties with ${category.toLowerCase()} and related student interactions.`;
      }

      // Create complaint group
      const newGroup: ComplaintGroup = {
        id: `group-${teacherId}-${category.replace(/\s+/g, '-')}`,
        teacher_id: teacherId,
        category,
        summary,
        severity,
        complaint_count: count,
        status: 'pending',
        created_at: new Date().toISOString()
      };

      updatedGroups.push(newGroup);

      // Trigger critical notifications and severity updates in the complaints themselves
      list.forEach(c => {
        // Automatically elevate individual complaint severity to match the group
        c.severity = severity;
      });

      // 2. Alert Trigger System
      // Only notify if shouldNotify is true AND matches the category of the new complaint
      if (shouldNotify && category === newComplaintCategory) {
        if (count >= 3) {
          Database.addNotification(
            'admin',
            `Alert: Repeated complaints for ${teacher.name}`,
            `Critical Alert! ${teacher.name} has received ${count} complaints in "${category}". AI Summary: ${summary}`,
            'danger'
          );
        } else {
          // Standard notification
          Database.addNotification(
            'admin',
            `New Feedback: ${teacher.name}`,
            `A student submitted a new feedback/complaint in "${category}" for ${teacher.name}.`,
            'warning'
          );
        }
      }
    });

    // Save updated individual complaints (with updated severities) and groups
    Database.saveComplaints(Database.getComplaints().map(c => {
      if (c.teacher_id === teacherId) {
        const matchingGroup = updatedGroups.find(g => g.category === c.category);
        if (matchingGroup) {
          return { ...c, severity: matchingGroup.severity };
        }
      }
      return c;
    }));

    Database.saveComplaintGroups(updatedGroups);
  }

  /**
   * Hook to be called by frontend when a complaint is registered
   */
  static onNewComplaintSubmitted(complaint: Complaint) {
    // Perform AI analysis for the target teacher
    this.analyzeAndGroupComplaints(complaint.teacher_id, true, complaint.category);
  }
}
