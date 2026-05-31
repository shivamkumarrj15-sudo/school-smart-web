-- ==========================================
-- SMART SCHOOL WORK & FEEDBACK PORTAL SCHEMA
-- FOR POSTGRESQL & SUPABASE DEPLOYMENT
-- ==========================================

-- 1. Create Roles Enum
CREATE TYPE user_role AS ENUM ('admin', 'teacher', 'student');

-- 2. Create Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  class_id UUID, -- Nullable, references classes(id)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Classes Table
CREATE TABLE classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  order_index INTEGER NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create Teachers Table
CREATE TABLE teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL, -- Links to users profile
  name TEXT NOT NULL,
  normalized_name TEXT NOT NULL UNIQUE, -- Normalized name (trimmed, lowercase) for verification
  slug TEXT UNIQUE NOT NULL, -- URL path parameter slug
  email TEXT,
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create Teacher Class Assignments
CREATE TABLE teacher_class_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (teacher_id, class_id)
);

-- 6. Create Homework/Classwork Uploads
CREATE TABLE work_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  file_url TEXT, -- Link to Supabase Storage Bucket
  file_name TEXT,
  video_url TEXT, -- YouTube or other explainer links
  instructions TEXT,
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Create Student Complaints Table
CREATE TABLE complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES users(id) ON DELETE SET NULL, -- Nullable if anonymous
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  details TEXT NOT NULL CHECK (char_length(details) >= 20),
  is_anonymous BOOLEAN NOT NULL DEFAULT TRUE,
  severity TEXT NOT NULL DEFAULT 'low' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'warning_issued', 'resolved', 'escalated', 'archived')),
  ai_summary TEXT, -- Optional Principal's private action notes or AI suggestions
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Create Complaint Groups (Compiled trends by AI)
CREATE TABLE complaint_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'low' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  complaint_count INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'escalated')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(teacher_id, category)
);

-- 9. Create AI Chat Queries Logs
CREATE TABLE ai_chat_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  work_id UUID NOT NULL REFERENCES work_uploads(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Create System Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL, -- UUID or 'admin' / 'all'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'danger')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Create Teacher Attendance Table
CREATE TABLE teacher_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent')),
  check_in_time TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(teacher_id, date)
);

-- Foreign Key Constraints Additions
ALTER TABLE users ADD CONSTRAINT fk_user_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL;


-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_class_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_chat_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_attendance ENABLE ROW LEVEL SECURITY;

-- 1. General Rule: Principal / Admin has all access
CREATE POLICY admin_all ON users FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'principal@school.edu');
CREATE POLICY admin_all ON classes FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'principal@school.edu');
CREATE POLICY admin_all ON teachers FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'principal@school.edu');
CREATE POLICY admin_all ON teacher_class_assignments FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'principal@school.edu');
CREATE POLICY admin_all ON work_uploads FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'principal@school.edu');
CREATE POLICY admin_all ON complaints FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'principal@school.edu');
CREATE POLICY admin_all ON complaint_groups FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'principal@school.edu');
CREATE POLICY admin_all ON ai_chat_logs FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'principal@school.edu');
CREATE POLICY admin_all ON teacher_attendance FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'principal@school.edu');
CREATE POLICY admin_all ON notifications FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'principal@school.edu');

-- 2. Classes Read Access
CREATE POLICY classes_read_all ON classes FOR SELECT TO authenticated USING (is_active = TRUE);

-- 3. Teachers assignments Read
CREATE POLICY assignments_read_all ON teacher_class_assignments FOR SELECT TO authenticated USING (TRUE);

-- 4. Work Uploads read and write policies
-- Students can read work belonging only to their class
CREATE POLICY student_read_class_work ON work_uploads FOR SELECT TO authenticated 
  USING (class_id = (SELECT class_id FROM users WHERE id = auth.uid()));

-- Teachers can select and insert work only if assigned to that class
CREATE POLICY teacher_read_own ON work_uploads FOR SELECT TO authenticated
  USING (teacher_id = (SELECT id FROM teachers WHERE user_id = auth.uid()));

CREATE POLICY teacher_write_assigned_work ON work_uploads FOR ALL TO authenticated
  USING (
    teacher_id = (SELECT id FROM teachers WHERE user_id = auth.uid())
    AND class_id IN (
      SELECT class_id FROM teacher_class_assignments 
      WHERE teacher_id = (SELECT id FROM teachers WHERE user_id = auth.uid())
    )
  );

-- 5. Complaints RLS (Prevent students from viewing others' complaints)
-- Students can insert complaints
CREATE POLICY student_insert_complaint ON complaints FOR INSERT TO authenticated USING (TRUE);

-- Students can view only their own complaints (non-anonymous)
CREATE POLICY student_view_own_complaints ON complaints FOR SELECT TO authenticated 
  USING (student_id = auth.uid() AND is_anonymous = FALSE);

-- Teachers cannot view complaints against them directly unless Principal resolves/shares
-- (Principals manage complaints via the admin panel)

-- 6. Notifications RLS
-- Users can view their own notifications or notifications marked for 'all'
CREATE POLICY notifications_select_user ON notifications FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()::text 
    OR user_id = 'all' 
    OR (user_id LIKE 'all-students-of-%' AND (SUBSTRING(user_id, 17) = (SELECT class_id::text FROM users WHERE id = auth.uid())))
  );

-- 7. Teacher Attendance RLS
CREATE POLICY teacher_write_own_attendance ON teacher_attendance FOR ALL TO authenticated 
  USING (teacher_id = (SELECT id FROM teachers WHERE user_id = auth.uid()));

CREATE POLICY teacher_read_all_attendance ON teacher_attendance FOR SELECT TO authenticated USING (TRUE);
