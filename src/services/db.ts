import { 
  User, Class, Teacher, TeacherClassAssignment, 
  WorkUpload, Complaint, ComplaintGroup, AiChatLog, Notification 
} from '../types';

// Seed Initial Data
const SEED_CLASSES: Class[] = [
  { id: 'c-lkg', name: 'LKG', order_index: 1, is_active: true, created_at: new Date().toISOString() },
  { id: 'c-ukg', name: 'UKG', order_index: 2, is_active: true, created_at: new Date().toISOString() },
  ...Array.from({ length: 12 }, (_, i) => {
    const grade = i + 1;
    return {
      id: `c-class-${grade}`,
      name: `Class ${grade}`,
      order_index: i + 3,
      is_active: true,
      created_at: new Date().toISOString()
    };
  })
];

const SEED_TEACHERS: Teacher[] = [
  { 
    id: 't-aasu', 
    name: 'Aasu Sir', 
    normalized_name: 'aasu sir', 
    slug: 'aasu-sir', 
    email: 'aasu@school.edu', 
    phone: '9876543210', 
    is_active: true, 
    assigned_subjects: ['Mathematics', 'Science'],
    is_manager: false,
    is_finance_manager: false,
    created_at: new Date().toISOString() 
  },
  { 
    id: 't-prashant', 
    name: 'Prashant Sir', 
    normalized_name: 'prashant sir', 
    slug: 'prashant-sir', 
    email: 'prashant@school.edu', 
    phone: '9876543211', 
    is_active: true, 
    assigned_subjects: ['Physics', 'Chemistry'],
    is_manager: true, // Principal designates Prashant Sir as Manager
    is_finance_manager: false,
    created_at: new Date().toISOString() 
  },
  { 
    id: 't-alak', 
    name: 'Alak Sir', 
    normalized_name: 'alak sir', 
    slug: 'alak-sir', 
    email: 'alak@school.edu', 
    phone: '9876543212', 
    is_active: true, 
    assigned_subjects: ['Computer Science', 'Mathematics'],
    is_manager: false,
    is_finance_manager: true, // Principal designates Alak Sir as Finance Manager
    created_at: new Date().toISOString() 
  }
];

const SEED_ASSIGNMENTS: TeacherClassAssignment[] = [
  // Aasu Sir -> Class 1, 2, 3, 4
  { id: 'a-1', teacher_id: 't-aasu', class_id: 'c-class-1', created_at: new Date().toISOString() },
  { id: 'a-2', teacher_id: 't-aasu', class_id: 'c-class-2', created_at: new Date().toISOString() },
  { id: 'a-3', teacher_id: 't-aasu', class_id: 'c-class-3', created_at: new Date().toISOString() },
  { id: 'a-4', teacher_id: 't-aasu', class_id: 'c-class-4', created_at: new Date().toISOString() },
  
  // Prashant Sir -> Class 5, 6, 7
  { id: 'a-5', teacher_id: 't-prashant', class_id: 'c-class-5', created_at: new Date().toISOString() },
  { id: 'a-6', teacher_id: 't-prashant', class_id: 'c-class-6', created_at: new Date().toISOString() },
  { id: 'a-7', teacher_id: 't-prashant', class_id: 'c-class-7', created_at: new Date().toISOString() },
  
  // Alak Sir -> Class 8, 9, 10
  { id: 'a-8', teacher_id: 't-alak', class_id: 'c-class-8', created_at: new Date().toISOString() },
  { id: 'a-9', teacher_id: 't-alak', class_id: 'c-class-9', created_at: new Date().toISOString() },
  { id: 'a-10', teacher_id: 't-alak', class_id: 'c-class-10', created_at: new Date().toISOString() }
];

const SEED_STUDENTS: User[] = [
  { id: 's-student-1', name: 'Rohan Sharma', email: 'rohan@student.com', role: 'student', class_id: 'c-class-5', created_at: new Date().toISOString() },
  { id: 's-student-2', name: 'Sneha Patel', email: 'sneha@student.com', role: 'student', class_id: 'c-class-5', created_at: new Date().toISOString() },
  { id: 's-student-3', name: 'Amit Verma', email: 'amit@student.com', role: 'student', class_id: 'c-class-10', created_at: new Date().toISOString() }
];

const SEED_WORK: WorkUpload[] = [
  {
    id: 'w-1',
    teacher_id: 't-prashant',
    class_id: 'c-class-5',
    subject: 'Science (Physics)',
    title: 'Laws of Motion Worksheets',
    description: 'Read Chapter 3 on Newton\'s Laws of Motion. Complete the review exercises from question 1 to 10 in your notebooks.',
    file_name: 'Newton_Laws_Exercise.pdf',
    file_url: '#',
    due_date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    instructions: 'Upload a scanned PDF copy of your answers by Wednesday. Reach out via the portal in case of questions.',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'w-2',
    teacher_id: 't-alak',
    class_id: 'c-class-10',
    subject: 'Physics',
    title: 'Introduction to Electrostatics',
    description: 'Study Coulomb\'s Law and resolve the numerical electric field problems attached in the guide.',
    file_name: 'Electrostatics_Guide.docx',
    file_url: '#',
    due_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    instructions: 'Prepare electric field formulas. Complete problem questions 1 to 5.',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_COMPLAINTS: Complaint[] = [
  {
    id: 'comp-1',
    teacher_id: 't-prashant',
    class_id: 'c-class-5',
    category: 'Doubt Solving',
    details: 'Prashant Sir gets angry and scolds us whenever we ask questions about friction or circular motion. He tells us to read the book ourselves.',
    is_anonymous: true,
    severity: 'medium',
    status: 'pending',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'comp-2',
    teacher_id: 't-prashant',
    class_id: 'c-class-5',
    category: 'Doubt Solving',
    details: 'The teacher does not solve doubts properly during class. If we ask him to repeat, he says we are not paying attention.',
    is_anonymous: true,
    severity: 'medium',
    status: 'pending',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const KEYS = {
  CLASSES: 'smart_school_classes',
  TEACHERS: 'smart_school_teachers',
  ASSIGNMENTS: 'smart_school_assignments',
  STUDENTS: 'smart_school_students',
  WORK: 'smart_school_work',
  COMPLAINTS: 'smart_school_complaints',
  COMPLAINT_GROUPS: 'smart_school_complaint_groups',
  CHAT_LOGS: 'smart_school_chat_logs',
  NOTIFICATIONS: 'smart_school_notifications',
  CURRENT_USER: 'smart_school_current_user',
  ATTENDANCE: 'smart_school_attendance',
  PERIODS: 'smart_school_periods',
  TIMING: 'smart_school_timing',
  VOICE_MESSAGES: 'smart_school_voice_messages',
  FEES: 'smart_school_fees',
  PORTAL_FEEDBACKS: 'smart_school_portal_feedbacks'
};

export class Database {
  private static init() {
    if (!localStorage.getItem(KEYS.CLASSES)) {
      localStorage.setItem(KEYS.CLASSES, JSON.stringify(SEED_CLASSES));
      localStorage.setItem(KEYS.TEACHERS, JSON.stringify(SEED_TEACHERS));
      localStorage.setItem(KEYS.ASSIGNMENTS, JSON.stringify(SEED_ASSIGNMENTS));
      localStorage.setItem(KEYS.STUDENTS, JSON.stringify(SEED_STUDENTS));
      localStorage.setItem(KEYS.WORK, JSON.stringify(SEED_WORK));
      localStorage.setItem(KEYS.COMPLAINTS, JSON.stringify(SEED_COMPLAINTS));
      localStorage.setItem(KEYS.COMPLAINT_GROUPS, JSON.stringify([]));
      localStorage.setItem(KEYS.CHAT_LOGS, JSON.stringify([]));
      localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify([]));
      localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify([]));
      localStorage.setItem(KEYS.PERIODS, JSON.stringify([]));
      localStorage.setItem(KEYS.TIMING, JSON.stringify({
        start_time: '08:30 AM',
        end_time: '02:30 PM',
        total_periods: 8,
        updated_by: 'admin-1',
        updated_at: new Date().toISOString()
      }));
      localStorage.setItem(KEYS.VOICE_MESSAGES, JSON.stringify([]));
      
      const seedFees = [
        { id: 'fee-1', student_id: 's-student-1', student_name: 'Rohan Sharma', class_id: 'c-class-5', fees_paid: true, amount_due: 0, updated_at: new Date().toISOString() },
        { id: 'fee-2', student_id: 's-student-2', student_name: 'Sneha Patel', class_id: 'c-class-5', fees_paid: false, amount_due: 1500, updated_at: new Date().toISOString() },
        { id: 'fee-3', student_id: 's-student-3', student_name: 'Amit Verma', class_id: 'c-class-10', fees_paid: false, amount_due: 2000, updated_at: new Date().toISOString() }
      ];
      localStorage.setItem(KEYS.FEES, JSON.stringify(seedFees));
    }
    if (!localStorage.getItem(KEYS.ATTENDANCE)) {
      localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify([]));
    }
    if (!localStorage.getItem(KEYS.PERIODS)) {
      localStorage.setItem(KEYS.PERIODS, JSON.stringify([]));
    }
    if (!localStorage.getItem(KEYS.TIMING)) {
      localStorage.setItem(KEYS.TIMING, JSON.stringify({
        start_time: '08:30 AM',
        end_time: '02:30 PM',
        total_periods: 8,
        updated_by: 'admin-1',
        updated_at: new Date().toISOString()
      }));
    }
    if (!localStorage.getItem(KEYS.VOICE_MESSAGES)) {
      localStorage.setItem(KEYS.VOICE_MESSAGES, JSON.stringify([]));
    }
    if (!localStorage.getItem(KEYS.FEES)) {
      const seedFees = [
        { id: 'fee-1', student_id: 's-student-1', student_name: 'Rohan Sharma', class_id: 'c-class-5', fees_paid: true, amount_due: 0, updated_at: new Date().toISOString() },
        { id: 'fee-2', student_id: 's-student-2', student_name: 'Sneha Patel', class_id: 'c-class-5', fees_paid: false, amount_due: 1500, updated_at: new Date().toISOString() },
        { id: 'fee-3', student_id: 's-student-3', student_name: 'Amit Verma', class_id: 'c-class-10', fees_paid: false, amount_due: 2000, updated_at: new Date().toISOString() }
      ];
      localStorage.setItem(KEYS.FEES, JSON.stringify(seedFees));
    }
    if (!localStorage.getItem(KEYS.PORTAL_FEEDBACKS)) {
      const seedReviews = [
        { id: 'rev-1', name: 'Sohan Lal', role: 'parent', rating: 5, comment: 'Excellent portal! Very easy to track my child\'s homework and check timetables.', created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
        { id: 'rev-2', name: 'Rohan Sharma', role: 'student', rating: 4, comment: 'The AI doubt solver helps me a lot with physics homework! Super responsive.', created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
        { id: 'rev-3', name: 'Mr. Gupta', role: 'visitor', rating: 5, comment: 'Impressive system design. Extremely fast and intuitive user interface.', created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() }
      ];
      localStorage.setItem(KEYS.PORTAL_FEEDBACKS, JSON.stringify(seedReviews));
    }
  }

  // Getters
  static getClasses(): Class[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.CLASSES) || '[]');
  }

  static getTeachers(): Teacher[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.TEACHERS) || '[]');
  }

  static getAssignments(): TeacherClassAssignment[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.ASSIGNMENTS) || '[]');
  }

  static getStudents(): User[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.STUDENTS) || '[]');
  }

  static getWorkUploads(): WorkUpload[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.WORK) || '[]');
  }

  static getComplaints(): Complaint[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.COMPLAINTS) || '[]');
  }

  static getComplaintGroups(): ComplaintGroup[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.COMPLAINT_GROUPS) || '[]');
  }

  static getChatLogs(): AiChatLog[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.CHAT_LOGS) || '[]');
  }

  static getNotifications(): Notification[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]');
  }

  static getAttendance(): import('../types').TeacherAttendance[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.ATTENDANCE) || '[]');
  }

  static getPeriods(): import('../types').ClassPeriod[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.PERIODS) || '[]');
  }

  static getSchoolTiming(): import('../types').SchoolTiming {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.TIMING) || '{}');
  }

  static getVoiceMessages(): import('../types').VoiceMessage[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.VOICE_MESSAGES) || '[]');
  }

  static getFeeRecords(): import('../types').StudentFeeRecord[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.FEES) || '[]');
  }

  // Setters
  static saveClasses(data: Class[]) {
    localStorage.setItem(KEYS.CLASSES, JSON.stringify(data));
  }

  static saveAttendance(data: import('../types').TeacherAttendance[]) {
    localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify(data));
  }

  static savePeriods(data: import('../types').ClassPeriod[]) {
    localStorage.setItem(KEYS.PERIODS, JSON.stringify(data));
  }

  static saveSchoolTiming(timing: import('../types').SchoolTiming) {
    localStorage.setItem(KEYS.TIMING, JSON.stringify(timing));
  }

  static saveVoiceMessages(data: import('../types').VoiceMessage[]) {
    localStorage.setItem(KEYS.VOICE_MESSAGES, JSON.stringify(data));
  }

  static saveFeeRecords(data: import('../types').StudentFeeRecord[]) {
    localStorage.setItem(KEYS.FEES, JSON.stringify(data));
  }

  static saveTeachers(data: Teacher[]) {
    localStorage.setItem(KEYS.TEACHERS, JSON.stringify(data));
  }

  static saveAssignments(data: TeacherClassAssignment[]) {
    localStorage.setItem(KEYS.ASSIGNMENTS, JSON.stringify(data));
  }

  static saveStudents(data: User[]) {
    localStorage.setItem(KEYS.STUDENTS, JSON.stringify(data));
  }

  static saveWorkUploads(data: WorkUpload[]) {
    localStorage.setItem(KEYS.WORK, JSON.stringify(data));
  }

  static saveComplaints(data: Complaint[]) {
    localStorage.setItem(KEYS.COMPLAINTS, JSON.stringify(data));
  }

  static saveComplaintGroups(data: ComplaintGroup[]) {
    localStorage.setItem(KEYS.COMPLAINT_GROUPS, JSON.stringify(data));
  }

  static saveChatLogs(data: AiChatLog[]) {
    localStorage.setItem(KEYS.CHAT_LOGS, JSON.stringify(data));
  }

  static saveNotifications(data: Notification[]) {
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(data));
  }

  // Session / Auth simulation
  static getCurrentUser(): User | null {
    const u = localStorage.getItem(KEYS.CURRENT_USER);
    return u ? JSON.parse(u) : null;
  }

  static setCurrentUser(user: User | null) {
    if (user) {
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.CURRENT_USER);
    }
  }

  // --- API Methods ---

  // Admin class management
  static createClass(name: string): Class {
    const classes = this.getClasses();
    const newClass: Class = {
      id: `c-class-${Date.now()}`,
      name,
      order_index: classes.length + 1,
      is_active: true,
      created_at: new Date().toISOString()
    };
    classes.push(newClass);
    this.saveClasses(classes);
    return newClass;
  }

  static updateClass(id: string, updates: Partial<Class>): Class {
    const classes = this.getClasses();
    const idx = classes.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Class not found');
    classes[idx] = { ...classes[idx], ...updates };
    this.saveClasses(classes);
    return classes[idx];
  }

  // Teacher management
  static addTeacher(name: string, email?: string, phone?: string): Teacher {
    const teachers = this.getTeachers();
    const normalized = name.trim().toLowerCase();
    const slug = normalized.replace(/\s+/g, '-');
    
    // Check if teacher normalized name exists
    if (teachers.some(t => t.normalized_name === normalized)) {
      throw new Error(`Teacher named "${name}" already exists.`);
    }

    const newTeacher: Teacher = {
      id: `t-${Date.now()}`,
      name: name.trim(),
      normalized_name: normalized,
      slug,
      email,
      phone,
      is_active: true,
      assigned_subjects: [],
      is_manager: false,
      is_finance_manager: false,
      created_at: new Date().toISOString()
    };
    
    teachers.push(newTeacher);
    this.saveTeachers(teachers);
    return newTeacher;
  }

  static updateTeacher(id: string, updates: Partial<Teacher>): Teacher {
    const teachers = this.getTeachers();
    const idx = teachers.findIndex(t => t.id === id);
    if (idx === -1) throw new Error('Teacher not found');
    
    if (updates.name) {
      const normalized = updates.name.trim().toLowerCase();
      const slug = normalized.replace(/\s+/g, '-');
      if (teachers.some(t => t.id !== id && t.normalized_name === normalized)) {
        throw new Error(`Another teacher named "${updates.name}" already exists.`);
      }
      updates.normalized_name = normalized;
      updates.slug = slug;
    }

    teachers[idx] = { ...teachers[idx], ...updates };
    this.saveTeachers(teachers);
    return teachers[idx];
  }

  static assignClassesToTeacher(teacherId: string, classIds: string[]) {
    let assignments = this.getAssignments();
    // Clear old assignments for this teacher
    assignments = assignments.filter(a => a.teacher_id !== teacherId);
    // Add new assignments
    classIds.forEach(cid => {
      assignments.push({
        id: `assignment-${Date.now()}-${cid}`,
        teacher_id: teacherId,
        class_id: cid,
        created_at: new Date().toISOString()
      });
    });
    this.saveAssignments(assignments);
  }

  // Teacher authentication and logic
  static verifyTeacherByName(name: string): Teacher {
    const teachers = this.getTeachers();
    const normalized = name.trim().toLowerCase();
    const matched = teachers.find(t => t.normalized_name === normalized && t.is_active);
    if (!matched) {
      throw new Error('Teacher name not recognized or account deactivated. Please verify spelling.');
    }
    return matched;
  }

  // Work Upload with strict Backend-side validations
  static uploadWork(
    teacherId: string,
    classId: string,
    subject: string,
    title: string,
    description: string,
    fileName?: string,
    videoUrl?: string,
    dueDate?: string,
    instructions?: string,
    fileUrl?: string
  ): WorkUpload {
    // 1. Verify Teacher is active
    const teachers = this.getTeachers();
    const teacher = teachers.find(t => t.id === teacherId);
    if (!teacher || !teacher.is_active) {
      throw new Error('Deactivated teacher cannot upload assignments.');
    }

    // 2. Verify selected class is active and exists
    const classes = this.getClasses();
    const targetClass = classes.find(c => c.id === classId);
    if (!targetClass || !targetClass.is_active) {
      throw new Error('Selected class is either invalid or inactive.');
    }

    // 3. Verify teacher class assignment (Backend Validation)
    const assignments = this.getAssignments();
    const isAssigned = assignments.some(a => a.teacher_id === teacherId && a.class_id === classId);
    if (!isAssigned) {
      // Create readable details of assigned classes
      const assignedClassNames = assignments
        .filter(a => a.teacher_id === teacherId)
        .map(a => {
          const c = classes.find(cl => cl.id === a.class_id);
          return c ? c.name : '';
        })
        .filter(Boolean)
        .sort()
        .join(', ');

      const errorMessage = assignedClassNames.length > 0
        ? `You are assigned only to ${assignedClassNames}. Please select one of your assigned classes.`
        : `You are not assigned to any classes yet. Please contact the Principal.`;
      
      throw new Error(errorMessage);
    }

    // 4. Create new work upload
    const uploads = this.getWorkUploads();
    const newWork: WorkUpload = {
      id: `w-${Date.now()}`,
      teacher_id: teacherId,
      class_id: classId,
      subject,
      title,
      description,
      file_name: fileName || undefined,
      file_url: fileUrl || (fileName ? '#' : undefined),
      video_url: videoUrl || undefined,
      due_date: dueDate || undefined,
      instructions: instructions || undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    uploads.push(newWork);
    this.saveWorkUploads(uploads);

    // Notify students of this class
    this.addNotification(
      'all-students-of-' + classId,
      `New Homework: ${title}`,
      `${teacher.name} has posted a new task for ${subject}. Due: ${dueDate || 'N/A'}.`,
      'info'
    );

    return newWork;
  }

  static editWork(teacherId: string, workId: string, updates: Partial<WorkUpload>): WorkUpload {
    const uploads = this.getWorkUploads();
    const idx = uploads.findIndex(w => w.id === workId);
    if (idx === -1) throw new Error('Homework item not found');
    
    // Safety check: ensure teacher owns the work
    if (uploads[idx].teacher_id !== teacherId) {
      throw new Error('Permission denied: You can only edit your own uploads.');
    }

    // If changing class, validate assignment
    if (updates.class_id && updates.class_id !== uploads[idx].class_id) {
      const assignments = this.getAssignments();
      const isAssigned = assignments.some(a => a.teacher_id === teacherId && a.class_id === updates.class_id);
      if (!isAssigned) {
        throw new Error('Permission denied: You cannot move homework to an unassigned class.');
      }
    }

    uploads[idx] = { 
      ...uploads[idx], 
      ...updates, 
      updated_at: new Date().toISOString() 
    };
    this.saveWorkUploads(uploads);
    return uploads[idx];
  }

  static deleteWork(teacherId: string, workId: string) {
    let uploads = this.getWorkUploads();
    const work = uploads.find(w => w.id === workId);
    if (!work) throw new Error('Homework item not found');
    
    if (work.teacher_id !== teacherId) {
      throw new Error('Permission denied: You can only delete your own uploads.');
    }

    uploads = uploads.filter(w => w.id !== workId);
    this.saveWorkUploads(uploads);
  }

  // Student Complaint registration - Strictly anonymized to protect student identities
  static submitComplaint(
    studentId: string | null,
    studentName: string | null,
    teacherId: string,
    classId: string,
    category: string,
    details: string,
    isAnonymous: boolean
  ): Complaint {
    if (details.trim().length < 20) {
      throw new Error('Complaint details must be at least 20 characters long.');
    }

    const complaints = this.getComplaints();
    const newComplaint: Complaint = {
      id: `comp-${Date.now()}`,
      student_id: undefined, // Drop student ID for strict privacy
      student_name: undefined, // Drop student Name for strict privacy
      teacher_id: teacherId,
      class_id: classId,
      category,
      details: details.trim(),
      is_anonymous: true, // Always true to ensure complete privacy
      severity: 'low', // Will be recalculated by AI Simulator
      status: 'pending',
      created_at: new Date().toISOString()
    };

    complaints.push(newComplaint);
    this.saveComplaints(complaints);
    return newComplaint;
  }

  static updateComplaintStatus(
    complaintId: string, 
    status: Complaint['status'],
    notes?: string
  ): Complaint {
    const complaints = this.getComplaints();
    const idx = complaints.findIndex(c => c.id === complaintId);
    if (idx === -1) throw new Error('Complaint not found');
    
    complaints[idx].status = status;
    if (notes) {
      complaints[idx].ai_summary = notes; // Storing admin response notes here
    }
    this.saveComplaints(complaints);
    return complaints[idx];
  }

  // AI Logs logger
  static addChatLog(studentId: string, workId: string, question: string, answer: string): AiChatLog {
    const logs = this.getChatLogs();
    const newLog: AiChatLog = {
      id: `chat-${Date.now()}`,
      student_id: studentId,
      work_id: workId,
      question,
      answer,
      created_at: new Date().toISOString()
    };
    logs.push(newLog);
    this.saveChatLogs(logs);
    return newLog;
  }

  // System Notifications
  static addNotification(userId: string, title: string, message: string, type: Notification['type']): Notification {
    const notifications = this.getNotifications();
    
    // Check for recent duplicate notifications within the last 5 seconds to prevent double-alerts
    const now = Date.now();
    const existingDup = notifications.find(n => 
      n.user_id === userId &&
      n.title === title &&
      n.message === message &&
      (now - new Date(n.created_at).getTime()) < 5000
    );

    if (existingDup) {
      return existingDup;
    }

    const newNotification: Notification = {
      id: `notif-${Date.now()}`,
      user_id: userId,
      title,
      message,
      type,
      is_read: false,
      created_at: new Date().toISOString()
    };
    notifications.unshift(newNotification);
    this.saveNotifications(notifications);
    return newNotification;
  }

  static markNotificationsAsRead(userId: string) {
    const notifications = this.getNotifications();
    const updated = notifications.map(n => {
      if (n.user_id === userId || n.user_id === 'admin') {
        return { ...n, is_read: true };
      }
      return n;
    });
    this.saveNotifications(updated);
  }

  // Teacher Attendance marking logic
  static markTeacherAttendance(teacherId: string, status: 'present' | 'absent'): import('../types').TeacherAttendance {
    const attendance = this.getAttendance();
    const today = new Date().toISOString().split('T')[0];
    
    const alreadyMarked = attendance.find(a => a.teacher_id === teacherId && a.date === today);
    if (alreadyMarked) {
      throw new Error('Attendance already marked for today!');
    }

    const teachers = this.getTeachers();
    const teacher = teachers.find(t => t.id === teacherId);
    if (!teacher) throw new Error('Teacher not found');

    const checkInTime = new Date().toLocaleTimeString(undefined, { 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    const newRecord: import('../types').TeacherAttendance = {
      id: `att-${Date.now()}`,
      teacher_id: teacherId,
      date: today,
      status,
      check_in_time: checkInTime,
      created_at: new Date().toISOString()
    };

    attendance.push(newRecord);
    this.saveAttendance(attendance);

    // Notify admin (Principal)
    this.addNotification(
      'admin',
      `Teacher Checked In: ${teacher.name}`,
      `${teacher.name} has checked in as Present for today at ${checkInTime}.`,
      'success'
    );

    return newRecord;
  }

  static assignSubjectsToTeacher(teacherId: string, subjects: string[]): void {
    const teachers = this.getTeachers();
    const idx = teachers.findIndex(t => t.id === teacherId);
    if (idx === -1) throw new Error('Teacher not found');
    teachers[idx].assigned_subjects = subjects;
    this.saveTeachers(teachers);
  }

  static updateTeacherRoles(teacherId: string, isManager: boolean, isFinance: boolean): void {
    const teachers = this.getTeachers();
    const idx = teachers.findIndex(t => t.id === teacherId);
    if (idx === -1) throw new Error('Teacher not found');
    teachers[idx].is_manager = isManager;
    teachers[idx].is_finance_manager = isFinance;
    this.saveTeachers(teachers);
  }

  static assignPeriod(period: Omit<import('../types').ClassPeriod, 'id'>): import('../types').ClassPeriod {
    const periods = this.getPeriods();
    const newPeriod: import('../types').ClassPeriod = {
      id: `p-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...period
    };
    // Check if period already exists for this class and period number, overwrite if so
    const idx = periods.findIndex(p => p.class_id === period.class_id && p.period_number === period.period_number);
    if (idx !== -1) {
      periods[idx] = newPeriod;
    } else {
      periods.push(newPeriod);
    }
    this.savePeriods(periods);
    return newPeriod;
  }

  static deletePeriod(id: string): void {
    let periods = this.getPeriods();
    periods = periods.filter(p => p.id !== id);
    this.savePeriods(periods);
  }

  static sendVoiceMessage(senderId: string, receiverId: string, duration: string, audioUrl?: string): import('../types').VoiceMessage {
    const messages = this.getVoiceMessages();
    const newMessage: import('../types').VoiceMessage = {
      id: `vm-${Date.now()}`,
      sender_id: senderId,
      receiver_id: receiverId,
      duration,
      audio_url: audioUrl,
      created_at: new Date().toISOString()
    };
    messages.unshift(newMessage);
    this.saveVoiceMessages(messages);

    // Notify teacher
    const receiver = this.getTeachers().find(t => t.id === receiverId);
    if (receiver) {
      this.addNotification(
        receiverId,
        'New Voice Message',
        `You have received a new voice memo from the Principal (${duration}).`,
        'info'
      );
    }
    return newMessage;
  }

  static updateStudentFeeStatus(studentId: string, paid: boolean): void {
    const fees = this.getFeeRecords();
    const idx = fees.findIndex(f => f.student_id === studentId);
    if (idx === -1) {
      // Create a default one if not found
      const students = this.getStudents();
      const student = students.find(s => s.id === studentId);
      if (!student) throw new Error('Student not found');
      const newFee: import('../types').StudentFeeRecord = {
        id: `fee-${Date.now()}`,
        student_id: studentId,
        student_name: student.name,
        class_id: student.class_id || '',
        fees_paid: paid,
        amount_due: paid ? 0 : 1500,
        updated_at: new Date().toISOString()
      };
      fees.push(newFee);
    } else {
      fees[idx].fees_paid = paid;
      fees[idx].amount_due = paid ? 0 : (fees[idx].amount_due || 1500);
      fees[idx].updated_at = new Date().toISOString();
    }
    this.saveFeeRecords(fees);
  }

  static getPortalFeedbacks(): import('../types').PortalFeedback[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.PORTAL_FEEDBACKS) || '[]');
  }

  static submitPortalFeedback(name: string, role: string, rating: number, comment: string): import('../types').PortalFeedback {
    const feedbacks = this.getPortalFeedbacks();
    const newFeedback: import('../types').PortalFeedback = {
      id: `rev-${Date.now()}`,
      name: name.trim() || 'Anonymous Reviewer',
      role,
      rating,
      comment: comment.trim(),
      created_at: new Date().toISOString()
    };
    feedbacks.unshift(newFeedback);
    localStorage.setItem(KEYS.PORTAL_FEEDBACKS, JSON.stringify(feedbacks));
    return newFeedback;
  }

  static updateTeacherPassword(teacherId: string, password: string): void {
    const teachers = this.getTeachers();
    const idx = teachers.findIndex(t => t.id === teacherId);
    if (idx === -1) throw new Error('Teacher not found');
    teachers[idx].password = password;
    this.saveTeachers(teachers);
  }

  static verifyTeacherPassword(teacherId: string, password?: string): boolean {
    const teachers = this.getTeachers();
    const teacher = teachers.find(t => t.id === teacherId);
    if (!teacher) return false;
    // If teacher hasn't set a password, they can log in without one (or name login)
    if (!teacher.password) return true;
    return teacher.password === password;
  }
}

