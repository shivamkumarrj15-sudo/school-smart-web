export type UserRole = 'admin' | 'teacher' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  class_id?: string; // Nullable, only for students
  created_at: string;
}

export interface Class {
  id: string;
  name: string;
  order_index: number;
  is_active: boolean;
  created_at: string;
}

export interface Teacher {
  id: string;
  user_id?: string;
  name: string;
  normalized_name: string; // Trimmed, lowercase for case-insensitive verification
  slug: string; // URL slug e.g. "aasu-sir"
  email?: string;
  phone?: string;
  is_active: boolean;
  assigned_subjects: string[];
  is_manager: boolean;
  is_finance_manager: boolean;
  password?: string; // Secure optional login credentials
  created_at: string;
}

export interface TeacherClassAssignment {
  id: string;
  teacher_id: string;
  class_id: string;
  created_at: string;
}

export interface WorkUpload {
  id: string;
  teacher_id: string;
  class_id: string;
  subject: string;
  title: string;
  description: string;
  file_url?: string;
  file_name?: string; // Help simulate local files
  video_url?: string;
  due_date?: string;
  instructions?: string;
  created_at: string;
  updated_at: string;
}

export interface Complaint {
  id: string;
  student_id?: string; // Nullable if anonymous
  student_name?: string; // Cached if named
  teacher_id: string;
  class_id: string;
  category: string;
  details: string;
  is_anonymous: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'reviewed' | 'warning_issued' | 'resolved' | 'escalated' | 'archived';
  ai_summary?: string;
  created_at: string;
}

export interface ComplaintGroup {
  id: string;
  teacher_id: string;
  category: string;
  summary: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  complaint_count: number;
  status: 'pending' | 'reviewed' | 'resolved' | 'escalated';
  created_at: string;
}

export interface AiChatLog {
  id: string;
  student_id: string;
  work_id: string;
  question: string;
  answer: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string; // The user who receives the notification (or 'admin'/'all')
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  is_read: boolean;
  created_at: string;
}

export interface TeacherAttendance {
  id: string;
  teacher_id: string;
  date: string; // YYYY-MM-DD
  status: 'present' | 'absent';
  check_in_time: string;
  created_at: string;
}

export interface ClassPeriod {
  id: string;
  class_id: string;
  teacher_id: string;
  subject: string;
  period_number: number; // 1 to 8
}

export interface SchoolTiming {
  start_time: string;
  end_time: string;
  total_periods: number;
  updated_by: string;
  updated_at: string;
}

export interface VoiceMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  duration: string;
  audio_url?: string;
  created_at: string;
}

export interface StudentFeeRecord {
  id: string;
  student_id: string;
  student_name: string;
  class_id: string;
  fees_paid: boolean;
  amount_due: number;
  updated_at: string;
}

export interface PortalFeedback {
  id: string;
  name: string;
  role: string; // 'student' | 'teacher' | 'parent' | 'visitor'
  rating: number; // 1 to 5 stars
  comment: string;
  created_at: string;
}

