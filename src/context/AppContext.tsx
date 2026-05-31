import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Class, Teacher, WorkUpload, Complaint, ComplaintGroup, Notification, TeacherAttendance, ClassPeriod, SchoolTiming, VoiceMessage, StudentFeeRecord, TeacherClassAssignment } from '../types';
import { Database } from '../services/db';
import { AiService } from '../services/ai';

interface AppContextProps {
  currentUser: User | null;
  classes: Class[];
  teachers: Teacher[];
  uploads: WorkUpload[];
  complaints: Complaint[];
  complaintGroups: ComplaintGroup[];
  notifications: Notification[];
  attendance: TeacherAttendance[];
  periods: ClassPeriod[];
  schoolTiming: SchoolTiming | null;
  voiceMessages: VoiceMessage[];
  feeRecords: StudentFeeRecord[];
  assignments: TeacherClassAssignment[];
  portalFeedbacks: import('../types').PortalFeedback[];
  login: (role: 'admin' | 'student', email: string, classId?: string) => Promise<void>;
  loginTeacher: (name: string) => Promise<Teacher>;
  logout: () => void;
  refreshData: () => void;
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
  hideToast: () => void;
  assignSubjectsToTeacher: (teacherId: string, subjects: string[]) => void;
  updateTeacherRoles: (teacherId: string, isManager: boolean, isFinance: boolean) => void;
  assignPeriod: (period: Omit<ClassPeriod, 'id'>) => void;
  deletePeriod: (id: string) => void;
  sendVoiceMessage: (senderId: string, receiverId: string, duration: string, audioUrl?: string) => void;
  updateStudentFeeStatus: (studentId: string, paid: boolean) => void;
  updateSchoolTiming: (timing: SchoolTiming) => void;
  assignClassesToTeacher: (teacherId: string, classIds: string[]) => void;
  submitPortalFeedback: (name: string, role: string, rating: number, comment: string) => void;
  updateTeacherPassword: (teacherId: string, password: string) => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(Database.getCurrentUser());
  const [classes, setClasses] = useState<Class[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [uploads, setUploads] = useState<WorkUpload[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [complaintGroups, setComplaintGroups] = useState<ComplaintGroup[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [attendance, setAttendance] = useState<TeacherAttendance[]>([]);
  const [periods, setPeriods] = useState<ClassPeriod[]>([]);
  const [schoolTiming, setSchoolTiming] = useState<SchoolTiming | null>(null);
  const [voiceMessages, setVoiceMessages] = useState<VoiceMessage[]>([]);
  const [feeRecords, setFeeRecords] = useState<StudentFeeRecord[]>([]);
  const [assignments, setAssignments] = useState<TeacherClassAssignment[]>([]);
  const [portalFeedbacks, setPortalFeedbacks] = useState<import('../types').PortalFeedback[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Load and refresh application datasets
  const refreshData = () => {
    setClasses(Database.getClasses());
    setTeachers(Database.getTeachers());
    setUploads(Database.getWorkUploads());
    setComplaints(Database.getComplaints());
    setComplaintGroups(Database.getComplaintGroups());
    setNotifications(Database.getNotifications());
    setAttendance(Database.getAttendance());
    setPeriods(Database.getPeriods());
    setSchoolTiming(Database.getSchoolTiming());
    setVoiceMessages(Database.getVoiceMessages());
    setFeeRecords(Database.getFeeRecords());
    setAssignments(Database.getAssignments());
    setPortalFeedbacks(Database.getPortalFeedbacks());
    setCurrentUser(Database.getCurrentUser());
  };

  useEffect(() => {
    refreshData();
    // Run AI analysis once on boot to group any pre-existing database complaints
    const tList = Database.getTeachers();
    tList.forEach(t => AiService.analyzeAndGroupComplaints(t.id));
    refreshData();
  }, []);

  const login = async (role: 'admin' | 'student', email: string, classId?: string) => {
    if (role === 'admin') {
      if (email.toLowerCase().trim() === 'principal@school.edu') {
        const adminUser: User = {
          id: 'admin-1',
          name: 'Dr. Katherine Principal',
          email: 'principal@school.edu',
          role: 'admin',
          created_at: new Date().toISOString()
        };
        Database.setCurrentUser(adminUser);
        setCurrentUser(adminUser);
        showToast('Admin logged in successfully', 'success');
      } else {
        throw new Error('Invalid Principal credentials.');
      }
    } else {
      // Student login / simple register
      const emailLower = email.toLowerCase().trim();
      const students = Database.getStudents();
      let matched = students.find(s => s.email.toLowerCase() === emailLower);
      
      if (!matched) {
        // Auto-register new student
        const namePart = emailLower.split('@')[0];
        const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
        const newStudent: User = {
          id: `s-student-${Date.now()}`,
          name: formattedName + ' Student',
          email: emailLower,
          role: 'student',
          class_id: classId || 'c-class-1', // Default class if not provided
          created_at: new Date().toISOString()
        };
        students.push(newStudent);
        Database.saveStudents(students);
        matched = newStudent;
      } else if (classId) {
        // Update student's class
        matched.class_id = classId;
        Database.saveStudents(students.map(s => s.id === matched?.id ? matched : s));
      }

      Database.setCurrentUser(matched);
      setCurrentUser(matched);
      showToast(`Welcome back, ${matched.name}!`, 'success');
    }
    refreshData();
  };

  const loginTeacher = async (name: string): Promise<Teacher> => {
    try {
      const teacher = Database.verifyTeacherByName(name);
      const teacherUser: User = {
        id: teacher.id,
        name: teacher.name,
        email: teacher.email || `${teacher.slug}@school.edu`,
        role: 'teacher',
        created_at: teacher.created_at
      };
      Database.setCurrentUser(teacherUser);
      setCurrentUser(teacherUser);
      showToast(`Logged in as Teacher: ${teacher.name}`, 'success');
      refreshData();
      return teacher;
    } catch (err: any) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const logout = () => {
    Database.setCurrentUser(null);
    setCurrentUser(null);
    showToast('Logged out successfully', 'info');
    refreshData();
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
  };

  const hideToast = () => {
    setToast(null);
  };

  const assignSubjectsToTeacher = (teacherId: string, subjects: string[]) => {
    Database.assignSubjectsToTeacher(teacherId, subjects);
    refreshData();
  };

  const updateTeacherRoles = (teacherId: string, isManager: boolean, isFinance: boolean) => {
    Database.updateTeacherRoles(teacherId, isManager, isFinance);
    refreshData();
  };

  const assignPeriod = (period: Omit<ClassPeriod, 'id'>) => {
    Database.assignPeriod(period);
    refreshData();
  };

  const deletePeriod = (id: string) => {
    Database.deletePeriod(id);
    refreshData();
  };

  const sendVoiceMessage = (senderId: string, receiverId: string, duration: string, audioUrl?: string) => {
    Database.sendVoiceMessage(senderId, receiverId, duration, audioUrl);
    refreshData();
  };

  const updateStudentFeeStatus = (studentId: string, paid: boolean) => {
    Database.updateStudentFeeStatus(studentId, paid);
    refreshData();
  };

  const updateSchoolTiming = (timing: SchoolTiming) => {
    Database.saveSchoolTiming(timing);
    refreshData();
  };

  const assignClassesToTeacher = (teacherId: string, classIds: string[]) => {
    Database.assignClassesToTeacher(teacherId, classIds);
    refreshData();
  };

  const submitPortalFeedback = (name: string, role: string, rating: number, comment: string) => {
    Database.submitPortalFeedback(name, role, rating, comment);
    refreshData();
  };

  const updateTeacherPassword = (teacherId: string, password: string) => {
    Database.updateTeacherPassword(teacherId, password);
    refreshData();
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      classes,
      teachers,
      uploads,
      complaints,
      complaintGroups,
      notifications,
      attendance,
      periods,
      schoolTiming,
      voiceMessages,
      feeRecords,
      assignments,
      portalFeedbacks,
      login,
      loginTeacher,
      logout,
      refreshData,
      toast,
      showToast,
      hideToast,
      assignSubjectsToTeacher,
      updateTeacherRoles,
      assignPeriod,
      deletePeriod,
      sendVoiceMessage,
      updateStudentFeeStatus,
      updateSchoolTiming,
      assignClassesToTeacher,
      submitPortalFeedback,
      updateTeacherPassword
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
