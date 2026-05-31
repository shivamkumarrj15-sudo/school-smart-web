import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/Card';
import { 
  BookOpen, Calendar, FileText, Video, MessageSquareCode, 
  Search, ArrowRight, User, GraduationCap, BellRing
} from 'lucide-react';

export const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, classes, uploads, teachers } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');

  // Verify roles
  React.useEffect(() => {
    if (!currentUser || currentUser.role !== 'student') {
      navigate('/login?role=student');
    }
  }, [currentUser, navigate]);

  if (!currentUser || currentUser.role !== 'student') return null;

  // Resolve student class
  const studentClass = classes.find(c => c.id === currentUser.class_id);

  // Filter uploads belonging to this student's class
  const classUploads = uploads.filter(u => u.class_id === currentUser.class_id);

  // Compile list of unique subjects for filter options
  const subjects = ['All', ...Array.from(new Set(classUploads.map(u => u.subject)))];

  // Apply filters
  const filteredUploads = classUploads.filter(w => {
    const teacher = teachers.find(t => t.id === w.teacher_id);
    const teacherName = teacher ? teacher.name : '';
    const matchesSearch = w.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          w.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          teacherName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = selectedSubject === 'All' || w.subject === selectedSubject;
    return matchesSearch && matchesSubject;
  });

  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full animate-entrance">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-school-900 to-indigo-950 text-white rounded-2xl p-6 sm:p-8 shadow-md mb-8">
        <div className="absolute top-[-50%] right-[-10%] w-[350px] h-[350px] rounded-full bg-white/5 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <span className="text-xs font-semibold tracking-wider text-school-300 uppercase">Student Academics Portal</span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">Hello, {currentUser.name}</h1>
            <p className="text-school-200 text-sm mt-1 flex items-center gap-1.5 font-medium">
              <GraduationCap className="w-4 h-4 text-school-350" />
              Registered Class: <span className="text-white font-bold">{studentClass ? studentClass.name : 'Not Assigned'}</span>
            </p>
          </div>
          <Button 
            onClick={() => navigate('/submit-complaint')}
            variant="secondary"
            className="flex items-center gap-1.5 shadow-sm text-school-950 font-semibold"
          >
            <MessageSquareCode className="w-4 h-4" /> Submit Feedback
          </Button>
        </div>
      </div>

      {/* Announcements */}
      <Card className="mb-8 border-l-4 border-l-school-500 bg-school-50/20">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-school-100 text-school-700 flex items-center justify-center flex-shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 text-sm">School Announcement: Smart Feedback Rules</h4>
            <p className="text-xs text-slate-550 mt-1 leading-relaxed">
              Students can report constructive feedback regarding any teacher using the Feedback module.
              Anonymous submissions are allowed. The AI module will automatically summarize critical alerts for the Principal if multiple reports are compiled. Please keep complaints professional and clear.
            </p>
          </div>
        </div>
      </Card>

      {/* Search and Filters panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search homework by title, keywords, or teacher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Filter Subject:</span>
          <div className="flex gap-1 overflow-x-auto max-w-[280px] sm:max-w-md pb-1 scrollbar-thin">
            {subjects.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border whitespace-nowrap cursor-pointer ${
                  selectedSubject === sub 
                    ? 'bg-school-600 border-school-600 text-white font-bold shadow-sm' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Homework Grid List */}
      <div>
        <h3 className="text-lg font-bold text-slate-850 mb-4">Your Homework & Classwork</h3>

        {filteredUploads.length === 0 ? (
          <Card className="text-center py-12 border-slate-200/60">
            <BookOpen className="w-12 h-12 text-slate-350 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-slate-700">No coursework uploads found</h3>
            <p className="text-slate-450 text-xs max-w-sm mx-auto mt-1">
              There are no assignments uploaded for your class matching the current filters. Check back later!
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredUploads.map((work) => {
              const teacherObj = teachers.find(t => t.id === work.teacher_id);
              return (
                <Card 
                  key={work.id} 
                  hoverEffect 
                  className="flex flex-col justify-between border-slate-200/75 p-5 relative overflow-hidden"
                >
                  <div>
                    {/* Header line */}
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span className="px-2 py-0.5 text-[11px] font-bold bg-indigo-50 text-indigo-755 border border-indigo-100 rounded">
                        {work.subject}
                      </span>
                      {work.due_date && (
                        <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          Due: {work.due_date}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-slate-850 line-clamp-1 mb-2">
                      {work.title}
                    </h3>
                    <p className="text-slate-550 text-xs leading-relaxed line-clamp-3 mb-4">
                      {work.description}
                    </p>
                  </div>

                  {/* Footer details */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 mt-4">
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-650 flex items-center justify-center text-[10px] font-bold border border-slate-200">
                        {teacherObj ? teacherObj.name.charAt(0) : 'T'}
                      </div>
                      <span className="text-xs font-semibold text-slate-650">
                        {teacherObj ? teacherObj.name : 'Unknown Teacher'}
                      </span>
                    </div>

                    <Button
                      onClick={() => navigate(`/work/${work.id}`)}
                      variant="primary"
                      size="sm"
                      className="flex items-center gap-1 text-xs"
                    >
                      Open Assignment
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
