import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { GraduationCap, Users, ShieldAlert, BookOpen, BrainCircuit, ArrowRight, Star } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, submitPortalFeedback, portalFeedbacks, showToast } = useApp();

  const [name, setName] = React.useState('');
  const [role, setRole] = React.useState('student');
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState('');
  const [hoverRating, setHoverRating] = React.useState(0);

  // If already logged in, redirect to respective dashboard
  React.useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'admin') navigate('/dashboard');
      else if (currentUser.role === 'teacher') navigate(`/teacher/${currentUser.id}`);
      else if (currentUser.role === 'student') navigate('/student-dashboard');
    }
  }, [currentUser, navigate]);

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please enter your name', 'error');
      return;
    }
    if (!comment.trim()) {
      showToast('Please write a comment', 'error');
      return;
    }
    submitPortalFeedback(name, role, rating, comment);
    showToast('Thank you for your feedback!', 'success');
    setName('');
    setComment('');
    setRating(5);
  };

  return (
    <div className="flex-1 flex flex-col justify-start items-center bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 min-h-screen px-4 py-12 relative overflow-hidden">
      {/* Background visual shapes */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/20 blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[50%] rounded-full bg-blue-200/20 blur-3xl" />

      {/* Brand logo header */}
      <div className="text-center mb-10 z-10 animate-entrance">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-school-100 text-school-800 mb-4 border border-school-200/50">
          🎓 Smart Academics & Feedback System
        </span>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight leading-tight max-w-3xl mx-auto">
          Elevating School Work and <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-school-600 to-indigo-650">
            Student Feedback with AI
          </span>
        </h1>
        <p className="text-slate-550 text-base md:text-lg max-w-xl mx-auto mt-4 leading-relaxed">
          Welcome to the Smart School Portal. A secure, multi-role portal for Principals, Teachers, and Students to manage homework, clear study doubts, and evaluate teacher feedback.
        </p>
      </div>

      {/* Role selection grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full px-4 z-10 animate-entrance" style={{ animationDelay: '150ms' }}>
        
        {/* Principal Gate */}
        <div className="bg-white/95 border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-slate-300 transition-all duration-300 flex flex-col">
          <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 text-indigo-755 rounded-xl flex items-center justify-center mb-5">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Principal Portal</h3>
          <p className="text-slate-550 text-sm leading-relaxed mb-6 flex-grow">
            Configure school classes, manage the teaching roster, assign classes to teachers, and access AI-generated complaint summaries to monitor quality.
          </p>
          <Button 
            onClick={() => navigate('/login?role=admin')}
            variant="outline" 
            fullWidth
            className="group"
          >
            Access Admin Console
            <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>

        {/* Teacher Gate */}
        <div className="bg-white/95 border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-slate-300 transition-all duration-300 flex flex-col ring-1 ring-school-500/5">
          <div className="w-12 h-12 bg-school-50 border border-school-100 text-school-650 rounded-xl flex items-center justify-center mb-5">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Teacher Hub</h3>
          <p className="text-slate-550 text-sm leading-relaxed mb-6 flex-grow">
            Verify your profile by name, access your assigned classes, upload homework, and set a password to prevent unauthorized login.
          </p>
          <Button 
            onClick={() => navigate('/teacher-login')}
            variant="primary" 
            fullWidth
            className="group"
          >
            Access Teacher Portal
            <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>

        {/* Student Gate */}
        <div className="bg-white/95 border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-slate-300 transition-all duration-300 flex flex-col">
          <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 text-emerald-650 rounded-xl flex items-center justify-center mb-5">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Student Corner</h3>
          <p className="text-slate-555 text-sm leading-relaxed mb-6 flex-grow">
            Access assigned classwork, open homework attachments, query the AI assistant for doubts, and submit feedback or anonymous teacher complaints.
          </p>
          <Button 
            onClick={() => navigate('/login?role=student')}
            variant="outline" 
            fullWidth
            className="group"
          >
            Access Student Dashboard
            <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>

      </div>

      {/* Portal Feedback & Reviews Section */}
      <div className="max-w-5xl w-full px-4 mt-20 z-10 animate-entrance animate-delay-200" style={{ animationDelay: '250ms' }}>
        <div className="border-t border-slate-200/80 pt-16">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 mb-3 border border-emerald-200/30">
              💬 Public Portal Feedback
            </span>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Share Your Portal Experience
            </h2>
            <p className="text-slate-550 text-sm max-w-lg mx-auto mt-2">
              Help us improve! Share your rating and comment about using the Smart School Portal.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Review Form Card */}
            <div className="lg:col-span-5 bg-white/95 border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-850 mb-4">
                Write a Review
              </h3>
              <form onSubmit={handleSubmitFeedback} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Your Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 transition-all bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Your Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 transition-all bg-slate-50/50"
                  >
                    <option value="student">Student</option>
                    <option value="parent">Parent</option>
                    <option value="teacher">Teacher</option>
                    <option value="visitor">Visitor</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Rating</label>
                  <div className="flex items-center gap-1 mt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 focus:outline-none transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= (hoverRating || rating)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-200'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Your Feedback</label>
                  <textarea
                    required
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Describe your experience with the portal..."
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 transition-all bg-slate-50/50 resize-none"
                  />
                </div>

                <Button type="submit" variant="primary" fullWidth>
                  Submit Feedback
                </Button>
              </form>
            </div>

            {/* Reviews Wall */}
            <div className="lg:col-span-7 space-y-4">
              <h3 className="text-lg font-bold text-slate-850 mb-4 flex items-center gap-2 justify-between">
                <span>Recent Reviews</span>
                <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  {portalFeedbacks.length} entries
                </span>
              </h3>
              
              <div className="max-h-[420px] overflow-y-auto pr-2 space-y-3">
                {portalFeedbacks.length === 0 ? (
                  <div className="text-center py-12 bg-white/50 border border-dashed border-slate-200 rounded-2xl text-slate-400">
                    <p className="text-sm">No feedback submitted yet. Be the first to share your thoughts!</p>
                  </div>
                ) : (
                  portalFeedbacks.map((feedback) => (
                    <div 
                      key={feedback.id} 
                      className="bg-white/95 border border-slate-250 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h4 className="font-semibold text-slate-800 text-sm">{feedback.name}</h4>
                          <span className="inline-block text-[10px] font-medium uppercase tracking-wider text-slate-400 bg-slate-50 px-1.5 py-0.5 border border-slate-100 rounded mt-0.5">
                            {feedback.role}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-lg text-amber-700 text-xs font-semibold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{feedback.rating}</span>
                        </div>
                      </div>
                      
                      <p className="text-slate-600 text-xs leading-relaxed">
                        {feedback.comment}
                      </p>
                      
                      <div className="text-[10px] text-slate-400 self-end">
                        {new Date(feedback.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Footnotes */}
      <div className="mt-16 text-center z-10 animate-entrance" style={{ animationDelay: '300ms' }}>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">Powered by Advanced Helper Utilities</h4>
        <div className="flex flex-wrap justify-center items-center gap-6 md:gap-10 text-slate-500 text-sm">
          <span className="flex items-center gap-1.5"><BrainCircuit className="w-4 h-4 text-school-500" /> AI Doubt Solver</span>
          <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-indigo-500" /> Role-Based Control</span>
          <span className="flex items-center gap-1.5"><ShieldAlert className="w-4 h-4 text-rose-500" /> Smart Feedback Summary</span>
        </div>
      </div>
    </div>
  );
};
