import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/Card';
import { Database } from '../services/db';
import { 
  BookOpen, Plus, KeyRound, CheckSquare, 
  Calendar, FileText, Pencil, Trash2, ArrowLeft,
  Video, GraduationCap, AlertCircle, Volume2, Play, Square, Settings, Clock, Coins, Users, Check
} from 'lucide-react';

export const TeacherPortal: React.FC = () => {
  const navigate = useNavigate();
  const { teacherSlug } = useParams<{ teacherSlug?: string }>();
  const { 
    currentUser, loginTeacher, classes, uploads, teachers, refreshData, showToast,
    periods, schoolTiming, voiceMessages, feeRecords, updateStudentFeeStatus, updateSchoolTiming
  } = useApp();

  const [teacherNameInput, setTeacherNameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [matchedTeacherObj, setMatchedTeacherObj] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Dashboard Tabs State
  const [activeTab, setActiveTab] = useState<'homework' | 'schedule' | 'voice' | 'timings' | 'fees' | 'security'>('homework');

  // School timings editor states (Unlocked if Manager)
  const [schoolStartTime, setSchoolStartTime] = useState('08:30 AM');
  const [schoolEndTime, setSchoolEndTime] = useState('02:30 PM');
  
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const [schoolPeriodsCount, setSchoolPeriodsCount] = useState(8);

  // Voice note play simulation states
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
  const [playProgress, setPlayProgress] = useState(0);
  const [playIntervalId, setPlayIntervalId] = useState<any>(null);

  // Student fees tracker state (Unlocked if Finance Manager)
  const [selectedClassId, setSelectedClassId] = useState('');

  // Sync timings config states when loaded
  useEffect(() => {
    if (schoolTiming) {
      setSchoolStartTime(schoolTiming.start_time);
      setSchoolEndTime(schoolTiming.end_time);
      setSchoolPeriodsCount(schoolTiming.total_periods);
    }
  }, [schoolTiming]);

  // Set default class for fees filter once classes load
  useEffect(() => {
    if (classes.length > 0 && !selectedClassId) {
      setSelectedClassId(classes.filter(c => c.is_active)[0]?.id || '');
    }
  }, [classes, selectedClassId]);

  // Auto-redirect if slug is already active or if user role matches
  useEffect(() => {
    if (currentUser && currentUser.role === 'teacher' && !teacherSlug) {
      const activeTeacher = teachers.find(t => t.id === currentUser.id);
      if (activeTeacher) {
        navigate(`/teacher/${activeTeacher.slug}`);
      }
    }
  }, [currentUser, teacherSlug, teachers, navigate]);

  const handleVerifyName = () => {
    setError('');
    const name = teacherNameInput.trim();
    if (!name) {
      setError('Please enter your name.');
      return;
    }
    const matched = teachers.find(
      t => t.normalized_name === name.toLowerCase() && t.is_active
    );
    if (!matched) {
      setError('Teacher name not recognized or account deactivated. Please verify spelling.');
      return;
    }
    setMatchedTeacherObj(matched);
    if (matched.password) {
      setRequiresPassword(true);
    } else {
      handleLoginDirect(matched.name);
    }
  };

  const handleLoginDirect = async (name: string) => {
    setIsLoading(true);
    try {
      const teacherObj = await loginTeacher(name);
      navigate(`/teacher/${teacherObj.slug}`);
    } catch (err: any) {
      setError(err.message || 'Verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!matchedTeacherObj) return;

    if (matchedTeacherObj.password !== passwordInput) {
      setError('Incorrect password. Please try again or ask the Principal to recover it.');
      return;
    }

    setIsLoading(true);
    try {
      const teacherObj = await loginTeacher(matchedTeacherObj.name);
      navigate(`/teacher/${teacherObj.slug}`);
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (requiresPassword) {
      handlePasswordSubmit(e);
    } else {
      handleVerifyName();
    }
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    const currentTeacher = teachers.find(t => t.id === currentUser?.id);
    if (!currentTeacher) {
      showToast('Teacher profile not found.', 'error');
      return;
    }
    if (!newPassword) {
      showToast('Password cannot be empty', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    try {
      Database.updateTeacherPassword(currentTeacher.id, newPassword);
      showToast('Password updated successfully. Principal has been notified.', 'success');
      setNewPassword('');
      setConfirmPassword('');
      refreshData();
      
      Database.addNotification(
        'admin',
        `Password Updated: ${currentTeacher.name}`,
        `${currentTeacher.name} has updated their password credentials. Principal recovery folder updated.`,
        'info'
      );
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleRemovePassword = () => {
    const currentTeacher = teachers.find(t => t.id === currentUser?.id);
    if (!currentTeacher) {
      showToast('Teacher profile not found.', 'error');
      return;
    }
    if (window.confirm('Are you sure you want to disable password authentication? Anyone will be able to log in to your account with your name.')) {
      try {
        Database.updateTeacherPassword(currentTeacher.id, '');
        showToast('Password authentication disabled.', 'info');
        refreshData();
        
        Database.addNotification(
          'admin',
          `Password Disabled: ${currentTeacher.name}`,
          `${currentTeacher.name} has disabled password authentication for their portal account.`,
          'warning'
        );
      } catch (err: any) {
        showToast(err.message, 'error');
      }
    }
  };

  const handleDeleteWork = (workId: string) => {
    if (window.confirm('Are you sure you want to delete this homework record?')) {
      try {
        Database.deleteWork(currentUser!.id, workId);
        showToast('Homework deleted successfully', 'success');
        refreshData();
      } catch (err: any) {
        showToast(err.message, 'error');
      }
    }
  };

  // School timings updater (for managers)
  const handleSaveSchoolTimings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      updateSchoolTiming({
        start_time: schoolStartTime,
        end_time: schoolEndTime,
        total_periods: Number(schoolPeriodsCount),
        updated_by: currentUser!.id,
        updated_at: new Date().toISOString()
      });
      showToast('School timings updated successfully', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Voice note play handler
  const handlePlayVoice = (msgId: string, durationStr: string, audioUrl?: string) => {
    if (playingMsgId === msgId) {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      setPlayingMsgId(null);
      setPlayProgress(0);
      return;
    }

    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }

    if (audioUrl) {
      const audio = new Audio(audioUrl);
      activeAudioRef.current = audio;
      setPlayingMsgId(msgId);
      
      audio.onended = () => {
        setPlayingMsgId(null);
        activeAudioRef.current = null;
      };
      
      audio.play().catch(() => {
        setPlayingMsgId(null);
        activeAudioRef.current = null;
      });
    } else {
      // Fallback simulation for seed data with no recorded audio
      if (playIntervalId) clearInterval(playIntervalId);
      
      const parts = durationStr.split(':');
      const totalSeconds = parts.length === 2 ? Number(parts[0]) * 60 + Number(parts[1]) : 10;

      setPlayingMsgId(msgId);
      setPlayProgress(0);

      const interval = setInterval(() => {
        setPlayProgress(prev => {
          if (prev >= totalSeconds) {
            clearInterval(interval);
            setPlayingMsgId(null);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);

      setPlayIntervalId(interval);
    }
  };

  useEffect(() => {
    return () => {
      if (playIntervalId) clearInterval(playIntervalId);
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
    };
  }, [playIntervalId]);

  // Render Login View if not authenticated or accessing /teacher-login
  if (!currentUser || currentUser.role !== 'teacher' || !teacherSlug) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center bg-slate-50 min-h-screen px-4 py-8 relative">
        <button 
          onClick={() => navigate('/')}
          className="absolute top-6 left-6 text-sm text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>

        <Card className="w-full max-w-md animate-entrance shadow-md border-slate-200/60 p-6 sm:p-8">
          <CardHeader className="text-center border-none pb-0 mb-6">
            <div className="mx-auto w-12 h-12 bg-indigo-50 text-indigo-650 rounded-full flex items-center justify-center mb-4">
              <KeyRound className="w-6 h-6" />
            </div>
            <CardTitle className="text-2xl font-bold text-slate-900">Teacher Verification</CardTitle>
            <CardDescription>
              Verify your teacher record by name to access your classes and upload homework assignments.
            </CardDescription>
          </CardHeader>

          {error && (
            <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-100 text-xs font-medium text-rose-700 leading-normal flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-655 mb-1.5 uppercase tracking-wider">Teacher Full Name</label>
              <input
                type="text"
                required
                disabled={requiresPassword}
                value={teacherNameInput}
                onChange={(e) => setTeacherNameInput(e.target.value)}
                placeholder="e.g. Prashant Sir"
                className="w-full px-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white text-slate-850 placeholder:text-slate-400 transition-all disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            {requiresPassword && (
              <div className="animate-fade-in">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-655 uppercase tracking-wider">Account Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setRequiresPassword(false);
                      setMatchedTeacherObj(null);
                      setPasswordInput('');
                    }}
                    className="text-xs text-school-600 hover:text-school-800 font-semibold"
                  >
                    Change Name
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter your security password"
                  className="w-full px-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white text-slate-850 placeholder:text-slate-400 transition-all"
                />
              </div>
            )}

            {!requiresPassword && (
              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-[11px] text-indigo-755 leading-normal space-y-1">
                <p className="font-bold">🏫 Teacher Roster Presets (Case-Insensitive):</p>
                <ul className="list-disc list-inside font-medium opacity-90 pl-1">
                  <li>Aasu Sir</li>
                  <li>Prashant Sir</li>
                  <li>Alak Sir</li>
                </ul>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={isLoading}
              className="py-2.5"
            >
              {isLoading ? 'Verifying...' : requiresPassword ? 'Verify and Enter' : 'Verify Name'}
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  // Find teacher corresponding to current user
  const activeTeacher = teachers.find(t => t.id === currentUser.id);
  if (!activeTeacher) {
    return (
      <div className="p-8 text-center text-slate-600">
        <p>Teacher profile not found. Please log out and try again.</p>
        <Button onClick={() => navigate('/teacher-login')} className="mt-4">Login Again</Button>
      </div>
    );
  }

  // Get assigned classes
  const teacherAssignments = Database.getAssignments().filter(a => a.teacher_id === activeTeacher.id);
  const assignedClasses = classes.filter(c => 
    c.is_active && teacherAssignments.some(a => a.class_id === c.id)
  );

  // Get uploaded work for this teacher
  const teacherUploads = uploads.filter(u => u.teacher_id === activeTeacher.id);

  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full animate-entrance">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-school-650">Teacher Control Panel</span>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mt-1">Welcome, {activeTeacher.name}</h1>
          <p className="text-slate-500 text-sm mt-1">Manage class documents, assignments, and curriculum materials.</p>
        </div>
        <Button 
          onClick={() => navigate('/upload-work')}
          variant="primary"
          className="flex items-center gap-1.5 shadow-md shadow-school-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Upload Homework
        </Button>
      </div>

      {/* Attendance Check-In Widget */}
      {(() => {
        const today = new Date().toISOString().split('T')[0];
        const todayRecord = Database.getAttendance().find(
          a => a.teacher_id === activeTeacher.id && a.date === today
        );

        const handleMarkAttendance = (status: 'present' | 'absent') => {
          try {
            Database.markTeacherAttendance(activeTeacher.id, status);
            showToast(`Attendance marked as ${status === 'present' ? 'Present' : 'Absent'} for today!`, 'success');
            refreshData();
          } catch (err: any) {
            showToast(err.message, 'error');
          }
        };

        return (
          <Card className="mb-6 border-l-4 border-l-school-500 bg-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  📅 Daily Attendance Register
                </h3>
                <p className="text-slate-500 text-xs mt-1">
                  Mark your presence for today ({new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}).
                </p>
              </div>

              {todayRecord ? (
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                    todayRecord.status === 'present'
                      ? 'bg-emerald-50 border-emerald-250 text-emerald-800'
                      : 'bg-rose-50 border-rose-250 text-rose-800'
                  }`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                    Checked In: {todayRecord.status === 'present' ? 'Present' : 'Absent'} ({todayRecord.check_in_time})
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Button 
                    onClick={() => handleMarkAttendance('present')} 
                    variant="primary" 
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-705 text-xs text-white"
                  >
                    Mark Present
                  </Button>
                  <Button 
                    onClick={() => handleMarkAttendance('absent')} 
                    variant="outline" 
                    size="sm"
                    className="hover:bg-rose-50 border-rose-250 text-rose-600 text-xs"
                  >
                    Mark Absent
                  </Button>
                </div>
              )}
            </div>
          </Card>
        );
      })()}

      {/* Info grids */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="flex items-center gap-5 p-5 bg-gradient-to-r from-school-50/50 to-indigo-50/20 border-school-100">
          <div className="w-12 h-12 rounded-xl bg-school-500/10 border border-school-500/20 flex items-center justify-center text-school-600">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned Classes</h4>
            <p className="text-2xl font-bold text-slate-800 mt-0.5">{assignedClasses.length}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-5 p-5 bg-gradient-to-r from-emerald-50/50 to-teal-50/20 border-emerald-100">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Uploaded Homework</h4>
            <p className="text-2xl font-bold text-slate-800 mt-0.5">{teacherUploads.length}</p>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-center">
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Assigned Classes List</h4>
          <div className="flex flex-wrap gap-1.5">
            {assignedClasses.length > 0 ? (
              assignedClasses.map(c => (
                <span key={c.id} className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md border border-slate-200">
                  {c.name}
                </span>
              ))
            ) : (
              <span className="text-xs text-rose-500 font-medium">No assigned classes. Contact Principal.</span>
            )}
          </div>
        </Card>
      </div>

      {/* Tabs Selector Navigation */}
      <div className="flex flex-wrap border-b border-slate-200 mb-6 gap-2 bg-white p-2.5 rounded-xl border border-slate-200">
        <button
          onClick={() => setActiveTab('homework')}
          className={`py-2 px-3 sm:py-2.5 sm:px-4 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'homework' 
              ? 'bg-school-500 text-white shadow-sm' 
              : 'text-slate-650 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Homework Board
        </button>

        <button
          onClick={() => setActiveTab('schedule')}
          className={`py-2 px-3 sm:py-2.5 sm:px-4 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'schedule' 
              ? 'bg-school-500 text-white shadow-sm' 
              : 'text-slate-655 hover:bg-slate-50'
          }`}
        >
          <Clock className="w-4 h-4" /> My Timetable
        </button>

        <button
          onClick={() => setActiveTab('voice')}
          className={`py-2 px-3 sm:py-2.5 sm:px-4 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'voice' 
              ? 'bg-school-500 text-white shadow-sm' 
              : 'text-slate-655 hover:bg-slate-50'
          }`}
        >
          <Volume2 className="w-4 h-4" /> Principal Voice Memos
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`py-2 px-3 sm:py-2.5 sm:px-4 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'security' 
              ? 'bg-school-500 text-white shadow-sm' 
              : 'text-slate-655 hover:bg-slate-50'
          }`}
        >
          <KeyRound className="w-4 h-4" /> Security Settings
        </button>

        {activeTeacher.is_manager && (
          <button
            onClick={() => setActiveTab('timings')}
            className={`py-2 px-3 sm:py-2.5 sm:px-4 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'timings' 
                ? 'bg-school-500 text-white shadow-sm' 
                : 'text-slate-655 hover:bg-slate-50'
            }`}
          >
            <Settings className="w-4 h-4" /> Operating Timings
          </button>
        )}

        {activeTeacher.is_finance_manager && (
          <button
            onClick={() => setActiveTab('fees')}
            className={`py-2 px-3 sm:py-2.5 sm:px-4 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'fees' 
                ? 'bg-school-500 text-white shadow-sm' 
                : 'text-slate-655 hover:bg-slate-50'
            }`}
          >
            <Coins className="w-4 h-4" /> Student Fees Ledger
          </button>
        )}
      </div>

      {/* Homework Tab Panel */}
      {activeTab === 'homework' && (
        <Card>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold text-slate-800">Your Uploaded Work</h3>
            <span className="text-xs text-slate-400 font-medium">Total uploads: {teacherUploads.length}</span>
          </div>

          {teacherUploads.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-slate-655 mb-1">No uploads found</h4>
              <p className="text-slate-400 text-xs max-w-sm mx-auto mb-4">
                You haven't uploaded any homework or classwork assignments yet.
              </p>
              <Button onClick={() => navigate('/upload-work')} variant="outline" size="sm">
                Create First Upload
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="text-xs text-slate-505 uppercase bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Homework Details</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Subject</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Class</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Due Date</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Attached File</th>
                    <th scope="col" className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teacherUploads.map((work) => {
                    const targetClass = classes.find(c => c.id === work.class_id);
                    return (
                      <tr key={work.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slate-800 text-sm leading-snug">{work.title}</div>
                          <div className="text-xs text-slate-450 line-clamp-1 mt-0.5">{work.description}</div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-700">{work.subject}</td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="bg-indigo-50 text-indigo-755 border border-indigo-100 px-2 py-0.5 rounded text-xs font-semibold">
                            {targetClass ? targetClass.name : 'Unknown'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-700">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-705">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {work.due_date || 'No Limit'}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-505 font-semibold">
                          {work.file_name ? (
                            <span className="flex items-center gap-1 font-medium text-school-600">
                              <FileText className="w-3.5 h-3.5" />
                              {work.file_name}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-normal">None</span>
                          )}
                          {work.video_url && (
                            <span className="flex items-center gap-1 font-medium text-indigo-650 mt-0.5">
                              <Video className="w-3.5 h-3.5" />
                              Video Linked
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-2.5">
                            <Link 
                              to={`/upload-work?edit=${work.id}`}
                              className="p-1.5 text-slate-505 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all"
                              title="Edit Assignment"
                            >
                              <Pencil className="w-4 h-4" />
                            </Link>
                            <button
                              onClick={() => handleDeleteWork(work.id)}
                              className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-55 rounded-lg transition-all cursor-pointer"
                              title="Delete Assignment"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* TIMETABLE TAB */}
      {activeTab === 'schedule' && (
        <Card>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-1.5">
            <Clock className="w-5 h-5 text-indigo-650" /> My Period Schedule
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Below are your timetabled period slots across active school classes. Operating timings: {schoolTiming?.start_time || '08:30 AM'} to {schoolTiming?.end_time || '02:30 PM'}.
          </p>

          {periods.filter(p => p.teacher_id === activeTeacher.id).length === 0 ? (
            <div className="text-center py-12 border border-slate-150 rounded-xl bg-slate-50/30">
              <Clock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-xs font-semibold text-slate-500">No classes assigned to you in the timetable matrix.</p>
              <p className="text-[11px] text-slate-400 mt-1">Please coordinate with the Principal to map your lectures.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {periods
                .filter(p => p.teacher_id === activeTeacher.id)
                .sort((a, b) => a.period_number - b.period_number)
                .map((p) => {
                  const targetClass = classes.find(c => c.id === p.class_id);
                  return (
                    <div key={p.id} className="p-4 border border-slate-200 rounded-xl bg-gradient-to-br from-white to-slate-50 shadow-sm flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-xl flex flex-col items-center justify-center text-indigo-755 flex-shrink-0">
                        <span className="text-[10px] font-bold uppercase leading-none opacity-80">Period</span>
                        <span className="text-lg font-bold leading-tight mt-0.5">{p.period_number}</span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-450 uppercase tracking-wide">Class: {targetClass ? targetClass.name : 'Unknown'}</p>
                        <p className="text-sm font-bold text-slate-800 mt-0.5">{p.subject}</p>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </Card>
      )}

      {/* VOICE MEMOS TAB */}
      {activeTab === 'voice' && (
        <Card>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-1.5">
            <Volume2 className="w-5 h-5 text-indigo-650" /> Principal Voice Memos Inbox
          </h3>
          
          <div className="divide-y divide-slate-100">
            {voiceMessages.filter(v => v.receiver_id === activeTeacher.id).length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-450 italic">
                No voice memos received.
              </div>
            ) : (
              voiceMessages
                .filter(v => v.receiver_id === activeTeacher.id)
                .map((v) => {
                  const isPlaying = playingMsgId === v.id;
                  return (
                    <div key={v.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800 text-xs">Audio Memo from Principal</span>
                          {isPlaying && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 uppercase animate-pulse">
                              Playing
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400">{new Date(v.created_at).toLocaleString()}</p>
                      </div>

                      <div className="flex items-center gap-3">
                        {isPlaying && (
                          <div className="flex items-end gap-1 h-6 mr-2">
                            {[1, 2, 3, 4, 5].map((bar) => {
                              const heights = ['h-2', 'h-4', 'h-5', 'h-3', 'h-6'];
                              const randomHeight = heights[(bar + playProgress) % heights.length];
                              return (
                                <div key={bar} className={`w-1 bg-indigo-500 rounded-full transition-all duration-300 ${randomHeight}`}></div>
                              );
                            })}
                          </div>
                        )}
                        
                        <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700">
                          <Volume2 className="w-3.5 h-3.5 text-slate-500" />
                          <span>{v.duration}</span>
                        </div>

                        <Button
                          onClick={() => handlePlayVoice(v.id, v.duration, v.audio_url)}
                          variant={isPlaying ? 'outline' : 'primary'}
                          className="py-1.5 px-3 text-xs flex items-center gap-1 cursor-pointer"
                        >
                          {isPlaying ? (
                            <>Stop</>
                          ) : (
                            <>Play Note</>
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </Card>
      )}

      {/* MANAGER TIMINGS CONFIG TAB */}
      {activeTab === 'timings' && activeTeacher.is_manager && (
        <Card className="max-w-md">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-1.5">
            <Settings className="w-5 h-5 text-indigo-650" /> Configure Operating Timings
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            As a designated Manager, you can configure operating hours and school period counts.
          </p>

          <form onSubmit={handleSaveSchoolTimings} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-650 mb-1">School Start Time</label>
              <input
                type="text"
                required
                value={schoolStartTime}
                onChange={(e) => setSchoolStartTime(e.target.value)}
                placeholder="e.g. 08:30 AM"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:outline-none"
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-slate-655 mb-1">School End Time</label>
              <input
                type="text"
                required
                value={schoolEndTime}
                onChange={(e) => setSchoolEndTime(e.target.value)}
                placeholder="e.g. 02:30 PM"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-655 mb-1">Total Period Slots</label>
              <select
                value={schoolPeriodsCount}
                onChange={(e) => setSchoolPeriodsCount(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:outline-none"
              >
                {[4, 5, 6, 7, 8, 9, 10].map(n => (
                  <option key={n} value={n}>{n} Periods</option>
                ))}
              </select>
            </div>

            <Button type="submit" variant="primary" fullWidth className="py-2 text-xs">
              Save School Timings
            </Button>
          </form>
        </Card>
      )}

      {/* FINANCE MANAGER FEES TAB */}
      {activeTab === 'fees' && activeTeacher.is_finance_manager && (
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5">
                <Coins className="w-5 h-5 text-indigo-650" /> Student Fees Ledger
              </h3>
              <p className="text-slate-500 text-xs mt-0.5">Toggle fees paid status class-wise.</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Select Class:</span>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 bg-white rounded-lg text-xs focus:outline-none"
              >
                {classes.filter(c => c.is_active).map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {(() => {
            const classStudents = Database.getStudents().filter(s => s.class_id === selectedClassId);
            
            if (classStudents.length === 0) {
              return (
                <div className="py-12 text-center text-xs text-slate-450 italic">
                  No students registered in this class.
                </div>
              );
            }

            return (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="text-xs text-slate-505 uppercase bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th scope="col" className="px-5 py-3 font-semibold">Student Name</th>
                      <th scope="col" className="px-5 py-3 font-semibold">Class</th>
                      <th scope="col" className="px-5 py-3 font-semibold">Fees Status</th>
                      <th scope="col" className="px-5 py-3 font-semibold">Amount Due</th>
                      <th scope="col" className="px-5 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {classStudents.map((stud) => {
                      const feeRecord = feeRecords.find(f => f.student_id === stud.id);
                      const isPaid = feeRecord ? feeRecord.fees_paid : false;
                      const amtDue = feeRecord ? feeRecord.amount_due : 1500;

                      return (
                        <tr key={stud.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3.5 font-bold text-slate-800">{stud.name}</td>
                          <td className="px-5 py-3.5">{classes.find(c => c.id === stud.class_id)?.name || 'Unknown'}</td>
                          <td className="px-5 py-3.5">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                              isPaid 
                                ? 'bg-emerald-50 border-emerald-250 text-emerald-700' 
                                : 'bg-amber-50 border-amber-250 text-amber-700'
                            }`}>
                              {isPaid ? 'Paid' : 'Unpaid'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-slate-700 font-semibold">
                            {isPaid ? 'Nil' : `₹${amtDue}`}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs text-slate-655 hover:text-slate-800 transition-colors">
                              <input
                                type="checkbox"
                                checked={isPaid}
                                onChange={(e) => {
                                  updateStudentFeeStatus(stud.id, e.target.checked);
                                  showToast(`Fee status updated for ${stud.name}`, 'success');
                                }}
                                className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-650"
                              />
                              <span>Toggle Paid</span>
                            </label>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })()}
        </Card>
      )}

      {/* SECURITY SETTINGS TAB */}
      {activeTab === 'security' && (
        <Card className="max-w-md">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-1.5">
            <KeyRound className="w-5 h-5 text-indigo-650" /> Portal Password Security
          </h3>
          <p className="text-xs text-slate-550 mb-4">
            Protect your portal account by setting a password. Once set, you must enter this password to log in. The Principal can retrieve this password if you forget it.
          </p>

          <form onSubmit={handleSavePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 transition-all text-slate-850"
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Confirm Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 transition-all text-slate-855"
              />
            </div>

            <Button type="submit" variant="primary" fullWidth className="py-2.5 text-xs">
              {activeTeacher.password ? 'Update Password' : 'Set Password'}
            </Button>

            {activeTeacher.password && (
              <Button 
                type="button" 
                variant="outline" 
                fullWidth 
                className="py-2.5 text-xs hover:bg-rose-50 border-rose-250 text-rose-600"
                onClick={handleRemovePassword}
              >
                Disable Password Authentication
              </Button>
            )}
          </form>
        </Card>
      )}
    </div>
  );
};
