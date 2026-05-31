import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Database } from '../services/db';
import { AiService } from '../services/ai';
import { Button } from '../components/Button';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/Card';
import { ArrowLeft, MessageSquareWarning, User, HelpCircle, AlertCircle, Sparkles, ShieldCheck } from 'lucide-react';

export const ComplaintForm: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, teachers, classes, showToast, refreshData } = useApp();

  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [category, setCategory] = useState('Doubt Solving');
  const [details, setDetails] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Validate student session
  React.useEffect(() => {
    if (!currentUser || currentUser.role !== 'student') {
      navigate('/login?role=student');
    }
  }, [currentUser, navigate]);

  if (!currentUser || currentUser.role !== 'student') return null;

  const activeTeachers = teachers.filter(t => t.is_active);
  const studentClass = classes.find(c => c.id === currentUser.class_id);

  const categories = [
    'Doubt Solving',
    'Explanations Pace',
    'Classroom Scolding',
    'Syllabus Coverage',
    'Evaluation Fair-play'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedTeacher) {
      setError('Please select a teacher to provide feedback for.');
      return;
    }

    if (details.trim().length < 20) {
      setError(`Your feedback detail must be at least 20 characters. Currently: ${details.trim().length} characters.`);
      return;
    }

    setIsLoading(true);
    try {
      // 1. Save in local database
      const complaint = Database.submitComplaint(
        currentUser.id,
        currentUser.name,
        selectedTeacher,
        currentUser.class_id || '',
        category,
        details,
        isAnonymous
      );

      // 2. Trigger the AI complaint compiler hook (aggregates, sets severity, notifies Principal)
      AiService.onNewComplaintSubmitted(complaint);

      // 3. Clear form and notify
      showToast('Feedback submitted successfully. Thank you!', 'success');
      setDetails('');
      setSelectedTeacher('');
      refreshData();
      
      // Go back to student dashboard
      navigate('/student-dashboard');
    } catch (err: any) {
      setError(err.message || 'Feedback submission failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 p-6 max-w-2xl mx-auto w-full animate-entrance">
      {/* Back button */}
      <button 
        onClick={() => navigate('/student-dashboard')}
        className="text-sm text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer font-medium mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Cancel & Return
      </button>

      <Card className="shadow-md">
        <CardHeader className="border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-650 flex items-center justify-center">
              <MessageSquareWarning className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold">Constructive Teacher Feedback</CardTitle>
              <CardDescription>
                Help improve classroom quality. Your report can be submitted anonymously.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        {error && (
          <div className="mb-5 p-4 rounded-lg bg-rose-50 border border-rose-100 text-xs font-semibold text-rose-700 leading-normal flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-slate-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-550 uppercase tracking-wider mb-1.5">Select Teacher *</label>
              <select
                value={selectedTeacher}
                onChange={(e) => setSelectedTeacher(e.target.value)}
                required
                className="w-full px-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white"
              >
                <option value="">-- Select Teacher --</option>
                {activeTeachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-550 uppercase tracking-wider mb-1.5">Feedback Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full px-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-550 uppercase tracking-wider mb-1">Your Registered Class</label>
            <input
              type="text"
              readOnly
              disabled
              value={studentClass ? studentClass.name : 'Unknown Class'}
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50 text-slate-500 font-semibold select-none focus:outline-none"
            />
            <p className="text-[10px] text-slate-400 mt-1">Feedback is registered specifically for classes in which issues occur.</p>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-slate-550 uppercase tracking-wider">Detailed Explanation *</label>
              <span className={`text-[10px] font-bold ${details.trim().length >= 20 ? 'text-slate-400' : 'text-rose-500'}`}>
                {details.trim().length}/20 chars min
              </span>
            </div>
            <textarea
              required
              rows={5}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Please explain what happened. Be descriptive, specify dates/examples (e.g. Teacher scolds when asking basic questions about friction)."
              className="w-full px-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white"
            />
          </div>

          {/* Anonymity Toggle Card */}
          <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors flex items-start justify-between gap-4">
            <div className="flex-1">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Submit Anonymously
              </span>
              <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                If enabled, your name and email will be hidden. The Principal will see the complaint as "Anonymous Student". Enable this if you feel uncomfortable sharing your details.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer mt-1 select-none">
              <input 
                type="checkbox" 
                checked={isAnonymous}
                onChange={() => setIsAnonymous(!isAnonymous)}
                className="sr-only peer" 
              />
              <div className="w-9 h-5 bg-slate-350 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-school-600"></div>
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/student-dashboard')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isLoading || details.trim().length < 20}
              className="flex items-center gap-1"
            >
              <Sparkles className="w-4 h-4 text-school-200" />
              {isLoading ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
