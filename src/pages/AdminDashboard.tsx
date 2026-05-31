import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Database } from '../services/db';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { 
  Users, BookOpen, GraduationCap, AlertTriangle, 
  MessageSquareWarning, CheckCircle, TrendingUp, Sparkles,
  ArrowRight, ShieldAlert, BadgeInfo, Bell, Mic, Volume2, Settings, Clock, Grid
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

const TeacherPasswordRecovery: React.FC<{ teacher: any }> = ({ teacher }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="inline-flex items-center gap-2">
      <span className={`font-mono text-xs px-2 py-0.5 bg-slate-100 rounded border border-slate-200 ${show ? 'text-slate-805 font-bold' : 'text-slate-400 select-none'}`}>
        {show ? teacher.password : '••••••••'}
      </span>
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="text-[10px] text-indigo-650 hover:underline cursor-pointer font-bold uppercase tracking-wider"
      >
        {show ? 'Hide' : 'Reveal'}
      </button>
    </div>
  );
};

export const AdminDashboard: React.FC = () => {
  const { 
    currentUser, classes, teachers, uploads, 
    complaints, complaintGroups, refreshData, showToast,
    periods, schoolTiming, voiceMessages, feeRecords,
    assignSubjectsToTeacher, updateTeacherRoles, assignPeriod,
    deletePeriod, sendVoiceMessage, updateSchoolTiming
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'complaints' | 'uploads' | 'teachers' | 'timetable' | 'voice' | 'feedback'>('overview');
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [actionStatus, setActionStatus] = useState<any>('pending');

  // Timetable Configuration States
  const [selectedClassId, setSelectedClassId] = useState('');
  const [schoolStartTime, setSchoolStartTime] = useState('08:30 AM');
  const [schoolEndTime, setSchoolEndTime] = useState('02:30 PM');
  const [schoolPeriodsCount, setSchoolPeriodsCount] = useState(8);

  // Timetable allocation state
  const [allocatingPeriodNum, setAllocatingPeriodNum] = useState<number | null>(null);
  const [allocatedTeacherId, setAllocatedTeacherId] = useState('');
  const [allocatedSubject, setAllocatedSubject] = useState('');

  // Voice recording states
  const [voiceTeacherId, setVoiceTeacherId] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [timerId, setTimerId] = useState<any>(null);
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  // Teacher editing states
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [teacherSubjectsInput, setTeacherSubjectsInput] = useState('');

  // Initialize school timing states when timing is loaded
  React.useEffect(() => {
    if (schoolTiming) {
      setSchoolStartTime(schoolTiming.start_time);
      setSchoolEndTime(schoolTiming.end_time);
      setSchoolPeriodsCount(schoolTiming.total_periods);
    }
  }, [schoolTiming]);

  // Set default class ID once classes load
  React.useEffect(() => {
    if (classes.length > 0 && !selectedClassId) {
      setSelectedClassId(classes.filter(c => c.is_active)[0]?.id || '');
    }
  }, [classes, selectedClassId]);

  // Verify Role
  React.useEffect(() => {
    if (!currentUser || currentUser.role !== 'admin') {
      window.location.href = '/login?role=admin';
    }
  }, [currentUser]);

  if (!currentUser || currentUser.role !== 'admin') return null;

  // Overview Statistics
  const totalTeachers = teachers.length;
  const activeTeachers = teachers.filter(t => t.is_active).length;
  const totalClasses = classes.length;
  const activeClasses = classes.filter(c => c.is_active).length;
  const pendingComplaints = complaints.filter(c => c.status === 'pending').length;
  const highSeverityComplaints = complaints.filter(
    c => c.severity === 'high' || c.severity === 'critical'
  ).length;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const uploadsToday = uploads.filter(
    u => u.created_at.startsWith(todayStr)
  ).length;

  // Chart Data 1: Complaints by Category
  const categoryCounts: { [cat: string]: number } = {};
  complaints.forEach(c => {
    categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
  });
  const categoryData = Object.entries(categoryCounts).map(([name, value]) => ({ name, value }));

  // Chart Data 2: Complaints by Teacher
  const teacherCounts: { [name: string]: number } = {};
  complaints.forEach(c => {
    const t = teachers.find(teach => teach.id === c.teacher_id);
    const name = t ? t.name : 'Unknown';
    teacherCounts[name] = (teacherCounts[name] || 0) + 1;
  });
  const teacherData = Object.entries(teacherCounts).map(([name, count]) => ({ name, count }));

  const COLORS = ['#385cb0', '#4f46e5', '#f59e0b', '#ec4899', '#10b981'];

  // AI Alerts and Groups triggers
  const activeAiGroups = complaintGroups.filter(g => g.complaint_count >= 1);

  const handleOpenComplaintDetails = (complaint: any) => {
    setSelectedComplaint(complaint);
    setAdminNotes(complaint.ai_summary || '');
    setActionStatus(complaint.status);
  };

  const handleApplyAction = () => {
    if (!selectedComplaint) return;
    try {
      Database.updateComplaintStatus(selectedComplaint.id, actionStatus, adminNotes);
      showToast('Complaint action status updated successfully.', 'success');
      setSelectedComplaint(null);
      refreshData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Perform Professional suspensions/escalations
  const handleTeacherSuspension = (teacherId: string, status: boolean) => {
    const teachObj = teachers.find(t => t.id === teacherId);
    if (!teachObj) return;
    const term = status ? 'Deactivated' : 'Activated';
    if (window.confirm(`Are you sure you want to change status of ${teachObj.name} to ${term}?`)) {
      try {
        Database.updateTeacher(teacherId, { is_active: !status });
        showToast(`Teacher status changed: ${term}`, 'success');
        refreshData();
      } catch (err: any) {
        showToast(err.message, 'error');
      }
    }
  };

  // School timings updater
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

  // Timetable period assignment
  const handleAssignPeriodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId || allocatingPeriodNum === null || !allocatedTeacherId || !allocatedSubject) {
      showToast('All fields are required to allocate a period', 'error');
      return;
    }
    try {
      assignPeriod({
        class_id: selectedClassId,
        period_number: allocatingPeriodNum,
        teacher_id: allocatedTeacherId,
        subject: allocatedSubject
      });
      showToast(`Period ${allocatingPeriodNum} allocated successfully`, 'success');
      setAllocatingPeriodNum(null);
      setAllocatedTeacherId('');
      setAllocatedSubject('');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Teacher role/subject editing
  const handleEditSubjects = (teacher: import('../types').Teacher) => {
    setEditingTeacherId(teacher.id);
    setTeacherSubjectsInput((teacher.assigned_subjects || []).join(', '));
  };

  const handleSaveSubjectsAndRoles = (teacherId: string, isManager: boolean, isFinance: boolean) => {
    try {
      const subjects = teacherSubjectsInput.split(',').map(s => s.trim()).filter(Boolean);
      assignSubjectsToTeacher(teacherId, subjects);
      updateTeacherRoles(teacherId, isManager, isFinance);
      showToast('Teacher subjects and roles updated successfully', 'success');
      setEditingTeacherId(null);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handlePlayVoice = (msgId: string, audioUrl?: string) => {
    if (playingMsgId === msgId) {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      setPlayingMsgId(null);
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
    }
  };

  // Voice recording states & triggers
  const startRecording = async () => {
    if (!voiceTeacherId) {
      showToast('Please select a teacher to send a voice note', 'error');
      return;
    }
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const options = { mimeType: 'audio/webm' };
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, options);
      } catch (e) {
        recorder = new MediaRecorder(stream);
      }
      
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      recorder.start(250);
      
      setIsRecording(true);
      setRecordingSeconds(0);
      const interval = setInterval(() => {
        setRecordingSeconds(prev => {
          if (prev >= 15) {
            setTimeout(() => {
              stopAndSendRecording();
            }, 0);
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
      setTimerId(interval);
    } catch (err: any) {
      showToast('Cannot access microphone. Please check permissions.', 'error');
    }
  };

  const stopAndSendRecording = () => {
    if (timerId) {
      clearInterval(timerId);
      setTimerId(null);
    }
    
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Audio = reader.result as string;
          
          const mins = Math.floor(recordingSeconds / 60);
          const secs = recordingSeconds % 60;
          const durationStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
          
          try {
            sendVoiceMessage(currentUser!.id, voiceTeacherId, durationStr, base64Audio);
            showToast(`Voice note sent to teacher! Duration: ${durationStr}`, 'success');
            setVoiceTeacherId('');
            setRecordingSeconds(0);
          } catch (err: any) {
            showToast(err.message, 'error');
          }
        };
        reader.readAsDataURL(audioBlob);
        
        if (recorder.stream) {
          recorder.stream.getTracks().forEach(track => track.stop());
        }
      };
      
      recorder.stop();
    }
    
    setIsRecording(false);
  };

  const cancelRecording = () => {
    if (timerId) {
      clearInterval(timerId);
      setTimerId(null);
    }
    
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = null;
      recorder.stop();
      if (recorder.stream) {
        recorder.stream.getTracks().forEach(track => track.stop());
      }
    }
    
    setIsRecording(false);
    setRecordingSeconds(0);
    showToast('Recording cancelled', 'info');
  };

  // Cleanup timers on unmount
  React.useEffect(() => {
    return () => {
      if (timerId) {
        clearInterval(timerId);
      }
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
    };
  }, [timerId]);

  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full animate-entrance">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-school-600">Principal Portal</span>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mt-1">School Overview & Analytics</h1>
          <p className="text-slate-500 text-sm mt-1">Administrative analytics, automated teacher feedback grouping, and logs.</p>
        </div>
      </div>

      {/* Counters Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="p-4 bg-white hover:shadow transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="text-xs font-semibold text-slate-450 uppercase tracking-wider">Teachers</h4>
              <p className="text-2xl font-bold text-slate-800 mt-1">{activeTeachers} / {totalTeachers}</p>
              <span className="text-[10px] text-emerald-600 font-semibold uppercase mt-1 block">Active</span>
            </div>
            <div className="p-2 rounded-lg bg-school-50 text-school-650">
              <Users className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-white hover:shadow transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="text-xs font-semibold text-slate-450 uppercase tracking-wider">Classes</h4>
              <p className="text-2xl font-bold text-slate-800 mt-1">{activeClasses} / {totalClasses}</p>
              <span className="text-[10px] text-indigo-500 font-semibold uppercase mt-1 block">Active</span>
            </div>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-650">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-white hover:shadow transition-shadow border-l-4 border-l-rose-500">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="text-xs font-semibold text-slate-450 uppercase tracking-wider">Complaints</h4>
              <p className="text-2xl font-bold text-slate-800 mt-1">{pendingComplaints}</p>
              <span className="text-[10px] text-rose-550 font-bold uppercase mt-1 block">Pending Review</span>
            </div>
            <div className="p-2 rounded-lg bg-rose-50 text-rose-600">
              <MessageSquareWarning className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-white hover:shadow transition-shadow border-l-4 border-l-amber-500">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="text-xs font-semibold text-slate-450 uppercase tracking-wider">Daily Uploads</h4>
              <p className="text-2xl font-bold text-slate-800 mt-1">{uploadsToday}</p>
              <span className="text-[10px] text-amber-600 font-semibold uppercase mt-1 block">Uploaded Today</span>
            </div>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* AI GROUP COMPLAINT INSIGHTS PANEL (Alert 3+ triggers) */}
      {activeAiGroups.length > 0 && (
        <Card className="mb-8 border-l-4 border-l-rose-600 bg-rose-50/20">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-rose-650 animate-pulse" />
            <h3 className="text-sm font-bold text-rose-900 uppercase tracking-wider">
              AI Classroom Feedback Aggregations ({activeAiGroups.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeAiGroups.map((group) => {
              const teacherObj = teachers.find(t => t.id === group.teacher_id);
              const severityColors = {
                low: 'bg-slate-100 text-slate-700 border-slate-200',
                medium: 'bg-amber-50 text-amber-800 border-amber-200',
                high: 'bg-rose-50 text-rose-800 border-rose-200',
                critical: 'bg-rose-100 text-rose-900 border-rose-300 animate-pulse'
              };

              return (
                <div 
                  key={group.id}
                  className="p-4 border rounded-xl bg-white shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-2.5">
                      <span className="text-xs font-bold text-slate-800 leading-none">
                        {teacherObj?.name} • <span className="text-slate-500">{group.category}</span>
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 border rounded uppercase ${severityColors[group.severity]}`}>
                        {group.severity}
                      </span>
                    </div>

                    <p className="text-xs text-slate-650 leading-relaxed font-medium bg-slate-50 border border-slate-150 p-2.5 rounded-lg mb-3">
                      "{group.summary}"
                    </p>
                  </div>

                  <div className="flex justify-between items-center mt-1 pt-2 border-t border-slate-100">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">
                      Reports Count: {group.complaint_count} students
                    </span>
                    {group.complaint_count >= 3 && (
                      <span className="text-[10px] text-rose-600 font-bold flex items-center gap-1 uppercase">
                        <AlertTriangle className="w-3.5 h-3.5" /> Repeat Issues Alert!
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Main Tabs Selection */}
      <div className="flex flex-wrap border-b border-slate-200 mb-6 gap-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`py-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'overview' 
              ? 'border-school-600 text-school-650' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Portal Analytics
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`py-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'attendance' 
              ? 'border-school-600 text-school-650' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Teacher Attendance
        </button>
        <button
          onClick={() => setActiveTab('teachers')}
          className={`py-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'teachers' 
              ? 'border-school-600 text-school-650' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Teacher Roles & Subjects
        </button>
        <button
          onClick={() => setActiveTab('timetable')}
          className={`py-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'timetable' 
              ? 'border-school-600 text-school-650' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          School Timings & Timetable
        </button>
        <button
          onClick={() => setActiveTab('voice')}
          className={`py-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'voice' 
              ? 'border-school-600 text-school-650' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Voice Console
        </button>
        <button
          onClick={() => setActiveTab('complaints')}
          className={`py-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'complaints' 
              ? 'border-school-600 text-school-650' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Review Student Complaints
        </button>
        <button
          onClick={() => setActiveTab('uploads')}
          className={`py-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'uploads' 
              ? 'border-school-600 text-school-650' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Homework Log Tracker
        </button>
        <button
          onClick={() => setActiveTab('feedback')}
          className={`py-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'feedback' 
              ? 'border-school-600 text-school-650' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Web Feedback
        </button>
      </div>

      {/* ATTENDANCE TAB */}
      {activeTab === 'attendance' && (
        <Card className="mb-6 animate-entrance">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-lg font-bold text-slate-850">Teacher Daily Attendance Register</h3>
              <p className="text-slate-550 text-xs mt-0.5">Real-time attendance logs for teaching staff on {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.</p>
            </div>
            <span className="text-xs font-bold text-slate-450 bg-slate-100 px-3 py-1 rounded-lg">
              Today checked in: {
                (() => {
                  const today = new Date().toISOString().split('T')[0];
                  return Database.getAttendance().filter(a => a.date === today && a.status === 'present').length;
                })()
              } / {teachers.filter(t => t.is_active).length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-605">
              <thead className="text-xs text-slate-550 uppercase bg-slate-50 border-b border-slate-150">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Teacher Name</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Email Contact</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Check-In Status Today</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Check-In Time</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Mark Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teachers.filter(t => t.is_active).map((teach) => {
                  const today = new Date().toISOString().split('T')[0];
                  const todayRecord = Database.getAttendance().find(
                    a => a.teacher_id === teach.id && a.date === today
                  );

                  return (
                    <tr key={teach.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5 font-bold text-slate-800">{teach.name}</td>
                      <td className="px-5 py-3.5 text-slate-650">{teach.email || 'N/A'}</td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {todayRecord ? (
                          <span className={`text-[10px] font-bold border px-2.5 py-0.5 rounded uppercase ${
                            todayRecord.status === 'present'
                              ? 'bg-emerald-50 border-emerald-250 text-emerald-700'
                              : 'bg-rose-50 border-rose-250 text-rose-700'
                          }`}>
                            {todayRecord.status === 'present' ? 'Present' : 'Absent'}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold border px-2.5 py-0.5 rounded uppercase bg-slate-100 border-slate-250 text-slate-450">
                            Not Marked
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">
                        {todayRecord ? todayRecord.check_in_time : '--:--'}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-400">
                        {todayRecord ? new Date(todayRecord.created_at).toLocaleDateString() : today}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* OVERVIEW PANEL */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Charts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Category Pie Chart */}
            <Card>
              <h3 className="text-sm font-bold text-slate-805 mb-4 uppercase tracking-wider">Complaints by Category</h3>
              {categoryData.length === 0 ? (
                <div className="h-64 flex items-center justify-center text-xs text-slate-400">
                  No complaints recorded yet.
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            {/* Complaints by Teacher Bar Chart */}
            <Card>
              <h3 className="text-sm font-bold text-slate-805 mb-4 uppercase tracking-wider">Feedback count by Teacher</h3>
              {teacherData.length === 0 ? (
                <div className="h-64 flex items-center justify-center text-xs text-slate-400">
                  No teacher complaints recorded yet.
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={teacherData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} />
                      <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

          </div>

          {/* Quick lists grids */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Teacher Suspension Actions */}
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-805 uppercase tracking-wider">Teacher Status List</h3>
                <span className="text-xs text-slate-400 font-medium">Total: {teachers.length}</span>
              </div>
              <div className="divide-y divide-slate-100">
                {teachers.map((teach) => {
                  const tAssigned = Database.getAssignments().filter(a => a.teacher_id === teach.id);
                  return (
                    <div key={teach.id} className="py-2.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{teach.name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Classes: {tAssigned.map(a => classes.find(c => c.id === a.class_id)?.name).join(', ') || 'None'}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                          teach.is_active 
                            ? 'bg-emerald-50 border-emerald-250 text-emerald-700' 
                            : 'bg-rose-50 border-rose-250 text-rose-700'
                        }`}>
                          {teach.is_active ? 'Active' : 'Suspended'}
                        </span>
                        
                        <Button
                          onClick={() => handleTeacherSuspension(teach.id, teach.is_active)}
                          variant="outline"
                          size="sm"
                          className="px-2 py-1 text-[10px]"
                        >
                          {teach.is_active ? 'Suspend' : 'Activate'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* School Assignments */}
            <Card>
              <h3 className="text-sm font-bold text-slate-805 mb-4 uppercase tracking-wider">Classes Status Roster</h3>
              <div className="divide-y divide-slate-100 max-h-[300px] overflow-y-auto">
                {classes.map((cls) => {
                  const worksCount = uploads.filter(u => u.class_id === cls.id).length;
                  return (
                    <div key={cls.id} className="py-2 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{cls.name}</span>
                      <div className="flex items-center gap-3 text-slate-500">
                        <span>{worksCount} tasks uploaded</span>
                        <span className={`font-bold uppercase text-[9px] ${cls.is_active ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {cls.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

          </div>
        </div>
      )}

      {/* TEACHERS ROLES & SUBJECTS TAB */}
      {activeTab === 'teachers' && (
        <div className="space-y-6 animate-entrance">
          <Card>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-850">Manage Teacher Roles & Subjects</h3>
                <p className="text-slate-550 text-xs mt-0.5">Assign subjects and designate Manager/Finance Manager roles.</p>
              </div>
            </div>

            <div className="space-y-4">
              {teachers.map((teach) => {
                const isEditing = editingTeacherId === teach.id;
                return (
                  <div key={teach.id} className="p-4 border border-slate-205 rounded-xl bg-slate-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-sm">{teach.name}</span>
                        <div className="flex gap-1">
                          {teach.is_manager && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 uppercase">
                              Manager
                            </span>
                          )}
                          {teach.is_finance_manager && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 uppercase">
                              Finance Manager
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-xs text-slate-600">
                        <strong className="text-slate-500 font-semibold mr-1">Assigned Subjects:</strong>{' '}
                        {isEditing ? (
                          <input
                            type="text"
                            value={teacherSubjectsInput}
                            onChange={(e) => setTeacherSubjectsInput(e.target.value)}
                            placeholder="e.g. Mathematics, Science, English"
                            className="inline-block mt-1 w-full max-w-md px-3 py-1.5 border border-slate-300 bg-white rounded-lg text-xs focus:outline-none"
                          />
                        ) : (
                          <span>{(teach.assigned_subjects || []).join(', ') || 'No subjects assigned'}</span>
                        )}
                      </div>

                      {/* Password Recovery Row */}
                      <div className="text-xs text-slate-600 mt-1 flex items-center gap-2.5">
                        <strong className="text-slate-500 font-semibold">Security Password:</strong>{' '}
                        {teach.password ? (
                          <TeacherPasswordRecovery teacher={teach} />
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">No password set (Name login active)</span>
                        )}
                      </div>

                      {isEditing && (
                        <div className="flex flex-wrap items-center gap-4 mt-3">
                          <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              defaultChecked={teach.is_manager}
                              id={`check-manager-${teach.id}`}
                              className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-650"
                            />
                            <span>Designate as Manager (Can edit School Timings)</span>
                          </label>

                          <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              defaultChecked={teach.is_finance_manager}
                              id={`check-finance-${teach.id}`}
                              className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-650"
                            />
                            <span>Designate as Finance Manager (Can manage Student Fees)</span>
                          </label>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 self-start md:self-center">
                      {isEditing ? (
                        <>
                          <Button
                            onClick={() => {
                              const mgrCheckbox = document.getElementById(`check-manager-${teach.id}`) as HTMLInputElement;
                              const finCheckbox = document.getElementById(`check-finance-${teach.id}`) as HTMLInputElement;
                              handleSaveSubjectsAndRoles(teach.id, !!mgrCheckbox?.checked, !!finCheckbox?.checked);
                            }}
                            variant="primary"
                            size="sm"
                          >
                            Save
                          </Button>
                          <Button
                            onClick={() => setEditingTeacherId(null)}
                            variant="outline"
                            size="sm"
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button
                          onClick={() => handleEditSubjects(teach)}
                          variant="outline"
                          size="sm"
                        >
                          Edit Roles & Subjects
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* TIMETABLE & TIMINGS TAB */}
      {activeTab === 'timetable' && (
        <div className="space-y-6 animate-entrance">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* School Timing Form */}
            <Card className="lg:col-span-1">
              <h3 className="text-sm font-bold text-slate-850 mb-4 uppercase tracking-wider">Configure School Timings</h3>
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
                  <label className="block text-xs font-semibold text-slate-650 mb-1">School End Time</label>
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
                  <label className="block text-xs font-semibold text-slate-650 mb-1">Total Period Slots</label>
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

            {/* Timetable Period Allocator */}
            <Card className="lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-850 uppercase tracking-wider">Class Timetable Matrix</h3>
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

              {/* Class Timetable Grid Display */}
              <div className="space-y-4">
                <p className="text-slate-500 text-xs">
                  Allocate subjects and teachers for each of the {schoolPeriodsCount} period slots.
                </p>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="grid grid-cols-12 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 px-4 py-2">
                    <div className="col-span-2">Period</div>
                    <div className="col-span-4">Subject</div>
                    <div className="col-span-4">Teacher</div>
                    <div className="col-span-2 text-right">Action</div>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {Array.from({ length: schoolPeriodsCount }, (_, i) => {
                      const pNum = i + 1;
                      const periodRecord = periods.find(p => p.class_id === selectedClassId && p.period_number === pNum);
                      const assignedTeacher = periodRecord ? teachers.find(t => t.id === periodRecord.teacher_id) : null;

                      return (
                        <div key={pNum} className="grid grid-cols-12 items-center text-xs text-slate-700 px-4 py-3 bg-white">
                          <div className="col-span-2 font-bold text-indigo-650">Period {pNum}</div>
                          <div className="col-span-4 font-semibold">
                            {periodRecord ? periodRecord.subject : <span className="text-slate-400 italic">Free Slot</span>}
                          </div>
                          <div className="col-span-4">
                            {assignedTeacher ? assignedTeacher.name : <span className="text-slate-400">Unassigned</span>}
                          </div>
                          <div className="col-span-2 text-right">
                            {periodRecord ? (
                              <button
                                onClick={() => {
                                  if (window.confirm('Clear timetable slot?')) {
                                    deletePeriod(periodRecord.id);
                                    showToast('Period cleared', 'success');
                                  }
                                }}
                                className="text-[10px] font-semibold text-rose-650 hover:underline cursor-pointer"
                              >
                                Clear
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setAllocatingPeriodNum(pNum);
                                  setAllocatedTeacherId('');
                                  setAllocatedSubject('');
                                }}
                                className="text-[10px] font-semibold text-school-650 hover:underline cursor-pointer"
                              >
                                Allocate
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Allocate Period Dialog Modal */}
          <Modal
            isOpen={allocatingPeriodNum !== null}
            onClose={() => setAllocatingPeriodNum(null)}
            title={`Allocate Period ${allocatingPeriodNum} for ${classes.find(c => c.id === selectedClassId)?.name}`}
            footerButtons={
              <>
                <Button variant="outline" onClick={() => setAllocatingPeriodNum(null)}>Cancel</Button>
                <Button variant="primary" onClick={handleAssignPeriodSubmit}>Save Timetable Slot</Button>
              </>
            }
          >
            <form onSubmit={handleAssignPeriodSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-650 mb-1.5">Select Teacher</label>
                <select
                  required
                  value={allocatedTeacherId}
                  onChange={(e) => {
                    setAllocatedTeacherId(e.target.value);
                    const selectedTeach = teachers.find(t => t.id === e.target.value);
                    if (selectedTeach && selectedTeach.assigned_subjects?.length > 0) {
                      setAllocatedSubject(selectedTeach.assigned_subjects[0]);
                    } else {
                      setAllocatedSubject('');
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-350 bg-white rounded-lg text-xs focus:outline-none"
                >
                  <option value="">-- Choose Active Teacher --</option>
                  {teachers.filter(t => t.is_active).map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-650 mb-1.5">Subject</label>
                {(() => {
                  const selectedTeach = teachers.find(t => t.id === allocatedTeacherId);
                  if (selectedTeach && selectedTeach.assigned_subjects?.length > 0) {
                    return (
                      <select
                        required
                        value={allocatedSubject}
                        onChange={(e) => setAllocatedSubject(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-355 bg-white rounded-lg text-xs focus:outline-none"
                      >
                        {selectedTeach.assigned_subjects.map(sub => (
                          <option key={sub} value={sub}>{sub}</option>
                        ))}
                      </select>
                    );
                  }
                  return (
                    <input
                      type="text"
                      required
                      value={allocatedSubject}
                      onChange={(e) => setAllocatedSubject(e.target.value)}
                      placeholder="e.g. Mathematics"
                      className="w-full px-3 py-2 border border-slate-350 bg-white rounded-lg text-xs focus:outline-none"
                    />
                  );
                })()}
              </div>
            </form>
          </Modal>
        </div>
      )}

      {/* VOICE MESSAGING CONSOLE */}
      {activeTab === 'voice' && (
        <div className="space-y-6 animate-entrance">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Record panel */}
            <Card>
              <h3 className="text-sm font-bold text-slate-850 mb-4 uppercase tracking-wider">Voice Memo Broadcast</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-650 mb-1.5">Choose Receiver Teacher</label>
                  <select
                    value={voiceTeacherId}
                    onChange={(e) => setVoiceTeacherId(e.target.value)}
                    disabled={isRecording}
                    className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-xs focus:outline-none"
                  >
                    <option value="">-- Select Teacher --</option>
                    {teachers.filter(t => t.is_active).map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                {isRecording ? (
                  <div className="p-6 border border-rose-100 bg-rose-50/20 rounded-xl flex flex-col items-center justify-center text-center space-y-4">
                    <div className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping"></span>
                      <span className="text-xs font-bold text-rose-800 uppercase tracking-widest">RECORDING WIRELESS MEMO</span>
                    </div>

                    {/* Waveform Equalizer Nodes */}
                    <div className="flex items-end gap-1.5 h-16 justify-center w-full">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((bar, idx) => {
                        const heights = ['h-3', 'h-7', 'h-11', 'h-14', 'h-6', 'h-10', 'h-12', 'h-8'];
                        const randomHeight = heights[(idx + Math.floor(recordingSeconds)) % heights.length];
                        return (
                          <div 
                            key={idx} 
                            className={`w-1.5 bg-rose-500 rounded-full transition-all duration-300 ${randomHeight}`}
                          ></div>
                        );
                      })}
                    </div>

                    <div className="text-2xl font-bold text-slate-800">
                      {Math.floor(recordingSeconds / 60)}:{(recordingSeconds % 60) < 10 ? '0' : ''}{recordingSeconds % 60}
                    </div>

                    <div className="flex items-center gap-3">
                      <Button onClick={stopAndSendRecording} variant="primary" className="bg-rose-600 hover:bg-rose-700 text-xs">
                        Stop & Send Message
                      </Button>
                      <Button onClick={cancelRecording} variant="outline" className="text-xs">
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-center space-y-3 bg-slate-50/40">
                    <div className="w-12 h-12 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-650">
                      <Mic className="w-5 h-5" />
                    </div>
                    <p className="text-xs text-slate-550 max-w-xs leading-normal">
                      Record a voice message to check in, coordinate, or provide feedback to teacher portals.
                    </p>
                    <Button
                      onClick={startRecording}
                      disabled={!voiceTeacherId}
                      variant="primary"
                      className="text-xs flex items-center gap-1.5"
                    >
                      <Mic className="w-4 h-4" /> Start Recording
                    </Button>
                  </div>
                )}
              </div>
            </Card>

            {/* Audio Log History */}
            <Card>
              <h3 className="text-sm font-bold text-slate-850 mb-4 uppercase tracking-wider">Sent Voice Memos</h3>

              <div className="divide-y divide-slate-100 max-h-[350px] overflow-y-auto pr-1">
                {voiceMessages.filter(v => v.sender_id === currentUser!.id).length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-450 italic">
                    No voice messages sent recently.
                  </div>
                ) : (
                  voiceMessages
                    .filter(v => v.sender_id === currentUser!.id)
                    .map(v => {
                      const rec = teachers.find(t => t.id === v.receiver_id);
                      return (
                        <div key={v.id} className="py-3 flex items-center justify-between text-xs">
                          <div className="space-y-1">
                            <p className="font-semibold text-slate-850">To: {rec ? rec.name : 'Unknown Teacher'}</p>
                            <p className="text-[10px] text-slate-400">{new Date(v.created_at).toLocaleString()}</p>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                              <Volume2 className="w-3.5 h-3.5 text-slate-500" />
                              <span className="font-bold text-slate-700">{v.duration}</span>
                            </div>
                            {v.audio_url && (
                              <Button
                                onClick={() => handlePlayVoice(v.id, v.audio_url)}
                                variant={playingMsgId === v.id ? 'outline' : 'primary'}
                                size="sm"
                                className="py-1 px-2.5 text-[10px] flex items-center gap-1 cursor-pointer"
                              >
                                {playingMsgId === v.id ? 'Stop' : 'Play'}
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </Card>

          </div>
        </div>
      )}

      {/* COMPLAINTS TAB */}
      {activeTab === 'complaints' && (
        <Card>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold text-slate-800">Review Student Feedback & Complaints</h3>
            <span className="text-xs text-slate-400 font-medium">Pending reviews: {pendingComplaints}</span>
          </div>

          {complaints.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-10 h-10 text-slate-350 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-slate-650">No complaints registered</h4>
              <p className="text-slate-400 text-xs mt-1">Excellent! There are no feedback reports submitted yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="text-xs text-slate-550 uppercase bg-slate-50 border-b border-slate-150">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Teacher</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Class</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Details</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Reporter</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Severity</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {complaints.map((c) => {
                    const teach = teachers.find(t => t.id === c.teacher_id);
                    const cls = classes.find(g => g.id === c.class_id);

                    const severityColors = {
                      low: 'bg-slate-100 text-slate-600 border-slate-200',
                      medium: 'bg-amber-50 text-amber-700 border-amber-200',
                      high: 'bg-rose-50 text-rose-700 border-rose-200',
                      critical: 'bg-rose-100 text-rose-900 border-rose-300'
                    };

                    const statusColors = {
                      pending: 'bg-slate-100 text-slate-600',
                      reviewed: 'bg-blue-50 text-blue-700 border-blue-150',
                      warning_issued: 'bg-amber-50 text-amber-800 border-amber-150',
                      resolved: 'bg-emerald-50 text-emerald-800 border-emerald-150',
                      escalated: 'bg-rose-50 text-rose-800 border-rose-150',
                      archived: 'bg-slate-100 text-slate-400'
                    };

                    return (
                      <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-4 py-3.5 font-semibold text-slate-800">{teach ? teach.name : 'Unknown'}</td>
                        <td className="px-4 py-3.5 whitespace-nowrap">{cls ? cls.name : 'Unknown'}</td>
                        <td className="px-4 py-3.5 whitespace-nowrap">{c.category}</td>
                        <td className="px-4 py-3.5 max-w-[200px] truncate" title={c.details}>
                          {c.details}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-500 italic text-slate-400">
                          Confidential Anonymous Student
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`text-[10px] font-semibold border px-2 py-0.5 rounded uppercase ${severityColors[c.severity]}`}>
                            {c.severity}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`text-[10px] font-semibold border px-2 py-0.5 rounded capitalize ${statusColors[c.status]}`}>
                            {c.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-right">
                          <Button 
                            onClick={() => handleOpenComplaintDetails(c)}
                            variant="outline" 
                            size="sm"
                            className="text-[10px] px-2 py-1 font-semibold"
                          >
                            Action
                          </Button>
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

      {/* UPLOADS TAB */}
      {activeTab === 'uploads' && (
        <Card>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold text-slate-800">Homework Log Tracker</h3>
            <span className="text-xs text-slate-400 font-medium">Total uploads: {uploads.length}</span>
          </div>

          {uploads.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-10 h-10 text-slate-350 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-slate-650">No uploads found</h4>
              <p className="text-slate-450 text-xs">Teachers have not uploaded any homework tasks yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="text-xs text-slate-550 uppercase bg-slate-50 border-b border-slate-150">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Teacher</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Homework Title</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Class</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Subject</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Due Date</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Date Posted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {uploads.map((work) => {
                    const teach = teachers.find(t => t.id === work.teacher_id);
                    const cls = classes.find(c => c.id === work.class_id);
                    return (
                      <tr key={work.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-4 py-3 font-semibold text-slate-800">{teach ? teach.name : 'Unknown'}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-700 leading-snug">{work.title}</div>
                          <div className="text-[10px] text-slate-400 truncate max-w-xs">{work.description}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="bg-indigo-50 border border-indigo-100 text-indigo-755 text-xs font-semibold px-2 py-0.5 rounded">
                            {cls ? cls.name : 'Unknown'}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-slate-705">{work.subject}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-slate-550 font-medium">{work.due_date || 'N/A'}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-400">
                          {new Date(work.created_at).toLocaleDateString()}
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

      {/* WEB PORTAL FEEDBACK TAB */}
      {activeTab === 'feedback' && (
        <Card className="animate-entrance">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-855">Public Portal Feedback & Ratings</h3>
              <p className="text-slate-550 text-xs mt-0.5">View user ratings, comments, and average visitor scores submitted on the Landing Page.</p>
            </div>
            
            {(() => {
              const reviews = Database.getPortalFeedbacks();
              const average = reviews.length > 0
                ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
                : '0.0';
              return (
                <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl">
                  <div className="text-center">
                    <span className="block text-[10px] text-slate-450 font-bold uppercase">Average Score</span>
                    <span className="text-xl font-extrabold text-slate-805">{average} / 5.0</span>
                  </div>
                  <div className="h-8 w-px bg-slate-200"></div>
                  <div className="text-center">
                    <span className="block text-[10px] text-slate-450 font-bold uppercase">Total Reviews</span>
                    <span className="text-xl font-extrabold text-slate-850">{reviews.length} entries</span>
                  </div>
                </div>
              );
            })()}
          </div>

          {(() => {
            const reviews = Database.getPortalFeedbacks();
            if (reviews.length === 0) {
              return (
                <div className="py-12 text-center text-xs text-slate-400 italic">
                  No public reviews submitted yet.
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
                {reviews.map((feedback) => (
                  <div key={feedback.id} className="p-4 border border-slate-200 rounded-xl bg-white shadow-sm flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h4 className="font-bold text-slate-850 text-sm">{feedback.name}</h4>
                          <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50 px-1.5 py-0.5 border border-slate-100 rounded mt-0.5">
                            {feedback.role}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-amber-500 font-bold text-xs bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-lg">
                          <span className="text-amber-500">★</span>
                          <span>{feedback.rating}</span>
                        </div>
                      </div>
                      
                      <p className="text-slate-600 text-xs italic mt-2 leading-relaxed">
                        "{feedback.comment}"
                      </p>
                    </div>

                    <div className="text-[10px] text-slate-400 self-end mt-1">
                      {new Date(feedback.created_at).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </Card>
      )}

      {/* Actions Dialog Modal */}
      <Modal
        isOpen={selectedComplaint !== null}
        onClose={() => setSelectedComplaint(null)}
        title="Admin Complaint Action panel"
        footerButtons={
          <>
            <Button variant="outline" onClick={() => setSelectedComplaint(null)}>Close</Button>
            <Button variant="primary" onClick={handleApplyAction}>Apply Action</Button>
          </>
        }
      >
        {selectedComplaint && (
          <div className="space-y-4 text-slate-700">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs leading-normal">
              <span className="font-bold text-slate-500 uppercase tracking-wider block mb-1">Student Details</span>
              <p>
                Class: <strong className="font-semibold">{classes.find(cl => cl.id === selectedComplaint.class_id)?.name}</strong> • 
                Category: <strong className="font-semibold">{selectedComplaint.category}</strong> • 
                Severity: <span className="font-bold text-rose-650 uppercase">{selectedComplaint.severity}</span>
              </p>
              <p className="mt-1">
                Reporter: <span className="italic text-slate-400 font-semibold">Confidential Anonymous Student</span>
              </p>
            </div>

            <div>
              <span className="font-bold text-xs text-slate-400 uppercase tracking-wider block mb-1">Student Statement Details</span>
              <p className="p-3 border border-slate-200 bg-white text-xs text-slate-700 rounded-lg italic leading-relaxed">
                "{selectedComplaint.details}"
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Action Status Selection</label>
                <select
                  value={actionStatus}
                  onChange={(e) => setActionStatus(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none"
                >
                  <option value="pending">Pending Review</option>
                  <option value="reviewed">Mark Reviewed</option>
                  <option value="warning_issued">Issue Official Warning</option>
                  <option value="resolved">Mark Resolved</option>
                  <option value="escalated">Escalate to Board</option>
                  <option value="archived">Archive Complaint</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Administrative Action Notes</label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Enter action details or notes..."
                  className="w-full px-3 py-2 text-xs border border-slate-350 rounded-lg focus:outline-none bg-white"
                />
              </div>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-[10px] text-rose-700 leading-normal flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>
                Note: Updating the status automatically reflects across the complaints lists. If teacher suspension is required, use the <strong>Teacher Status List</strong> on the Analytics dashboard.
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
