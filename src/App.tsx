import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Toast } from './components/Toast';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { TeacherPortal } from './pages/TeacherPortal';
import { AdminDashboard } from './pages/AdminDashboard';
import { TeacherManagement } from './pages/TeacherManagement';
import { ClassManagement } from './pages/ClassManagement';
import { TeacherAssignment } from './pages/TeacherAssignment';
import { UploadWork } from './pages/UploadWork';
import { StudentDashboard } from './pages/StudentDashboard';
import { WorkDetail } from './pages/WorkDetail';
import { ComplaintForm } from './pages/ComplaintForm';
import { NotificationsPage } from './pages/NotificationsPage';

// Layout wrapper component that shows Sidebar if logged in
const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50 w-full overflow-x-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-slate-50 h-screen">
        {/* Main Content Area */}
        <div className="flex-1">
          {children}
        </div>
      </main>
    </div>
  );
};

// Route security guards based on roles
const RoleGuard: React.FC<{ children: React.ReactElement; allowedRoles: ('admin' | 'teacher' | 'student')[] }> = ({
  children,
  allowedRoles
}) => {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  if (!allowedRoles.includes(currentUser.role)) {
    // Redirect to default page based on actual role
    if (currentUser.role === 'admin') return <Navigate to="/dashboard" replace />;
    if (currentUser.role === 'teacher') return <Navigate to="/teacher" replace />;
    if (currentUser.role === 'student') return <Navigate to="/student-dashboard" replace />;
  }

  return children;
};

const AppRoutes: React.FC = () => {
  const { toast, hideToast } = useApp();

  return (
    <BrowserRouter>
      <Routes>
        {/* Public auth paths */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        
        {/* Teacher login & verification gateways */}
        <Route path="/teacher" element={<TeacherPortal />} />
        <Route path="/teacher-login" element={<TeacherPortal />} />

        {/* Dashboard layouts (Admin, Teachers, Students) */}
        <Route path="/dashboard" element={
          <RoleGuard allowedRoles={['admin']}>
            <DashboardLayout>
              <AdminDashboard />
            </DashboardLayout>
          </RoleGuard>
        } />
        
        <Route path="/teachers" element={
          <RoleGuard allowedRoles={['admin']}>
            <DashboardLayout>
              <TeacherManagement />
            </DashboardLayout>
          </RoleGuard>
        } />

        <Route path="/classes" element={
          <RoleGuard allowedRoles={['admin']}>
            <DashboardLayout>
              <ClassManagement />
            </DashboardLayout>
          </RoleGuard>
        } />

        <Route path="/assignments" element={
          <RoleGuard allowedRoles={['admin']}>
            <DashboardLayout>
              <TeacherAssignment />
            </DashboardLayout>
          </RoleGuard>
        } />

        {/* Complaints Hub for admin (combined in Principal Dashboard panel) */}
        <Route path="/complaints" element={
          <RoleGuard allowedRoles={['admin']}>
            <DashboardLayout>
              <AdminDashboard />
            </DashboardLayout>
          </RoleGuard>
        } />

        {/* Teacher Routes */}
        <Route path="/teacher/:teacherSlug" element={
          <RoleGuard allowedRoles={['teacher']}>
            <DashboardLayout>
              <TeacherPortal />
            </DashboardLayout>
          </RoleGuard>
        } />

        <Route path="/upload-work" element={
          <RoleGuard allowedRoles={['teacher']}>
            <DashboardLayout>
              <UploadWork />
            </DashboardLayout>
          </RoleGuard>
        } />

        {/* Student Routes */}
        <Route path="/student-dashboard" element={
          <RoleGuard allowedRoles={['student']}>
            <DashboardLayout>
              <StudentDashboard />
            </DashboardLayout>
          </RoleGuard>
        } />

        <Route path="/work/:workId" element={
          <RoleGuard allowedRoles={['student']}>
            <DashboardLayout>
              <WorkDetail />
            </DashboardLayout>
          </RoleGuard>
        } />

        <Route path="/submit-complaint" element={
          <RoleGuard allowedRoles={['student']}>
            <DashboardLayout>
              <ComplaintForm />
            </DashboardLayout>
          </RoleGuard>
        } />

        {/* System-wide Pages */}
        <Route path="/notifications" element={
          <RoleGuard allowedRoles={['admin', 'teacher', 'student']}>
            <DashboardLayout>
              <NotificationsPage />
            </DashboardLayout>
          </RoleGuard>
        } />

        {/* Fallback redirect to main page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global popup toast notifications */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={hideToast} 
        />
      )}
    </BrowserRouter>
  );
};

function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}

export default App;
