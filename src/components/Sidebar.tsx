import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, Users, GraduationCap, Link2, 
  MessageSquareWarning, Bell, LogOut, BookOpen, 
  Menu, X, Sparkles, MessageCircleCode
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { currentUser, logout, notifications } = useApp();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  if (!currentUser) return null;

  const unreadCount = notifications.filter(n => !n.is_read && (n.user_id === currentUser.id || (currentUser.role === 'admin' && n.user_id === 'admin'))).length;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getLinks = () => {
    switch (currentUser.role) {
      case 'admin':
        return [
          { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
          { to: '/teachers', label: 'Teachers', icon: <Users className="w-5 h-5" /> },
          { to: '/classes', label: 'Classes', icon: <GraduationCap className="w-5 h-5" /> },
          { to: '/assignments', label: 'Class Assignments', icon: <Link2 className="w-5 h-5" /> },
          { to: '/complaints', label: 'Complaints Hub', icon: <MessageSquareWarning className="w-5 h-5" /> },
          { to: '/notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" />, badge: unreadCount }
        ];
      case 'teacher':
        return [
          { to: `/teacher/${currentUser.id}`, label: 'My Portal', icon: <LayoutDashboard className="w-5 h-5" /> },
          { to: '/upload-work', label: 'Upload Homework', icon: <BookOpen className="w-5 h-5" /> },
          { to: '/notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" />, badge: unreadCount }
        ];
      case 'student':
        return [
          { to: '/student-dashboard', label: 'Academics Portal', icon: <GraduationCap className="w-5 h-5" /> },
          { to: '/submit-complaint', label: 'Teacher Feedback', icon: <MessageCircleCode className="w-5 h-5" /> },
          { to: '/notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" />, badge: unreadCount }
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  return (
    <>
      {/* Mobile Top Header */}
      <div className="lg:hidden flex items-center justify-between bg-school-900 text-white px-5 py-4 border-b border-school-800 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
            🏫 SmartSchool
          </span>
          <span className="text-[10px] bg-school-700 text-school-200 px-1.5 py-0.5 rounded font-medium uppercase tracking-wider">
            {currentUser.role}
          </span>
        </div>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 text-school-200 hover:text-white transition-colors cursor-pointer"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-school-950 text-slate-300 flex flex-col border-r border-school-900/50 transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:h-[100vh]
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Branding Logo */}
        <div className="hidden lg:flex items-center gap-2.5 px-6 py-6 border-b border-school-900/40 bg-school-950">
          <div className="w-9 h-9 rounded-lg bg-school-500 flex items-center justify-center text-white text-lg font-bold shadow-md shadow-school-500/20">
            🏫
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight leading-none mb-1">Smart School</h1>
            <span className="text-[10px] text-school-400 font-semibold tracking-wider uppercase">
              {currentUser.role === 'admin' ? 'Principal Core' : `${currentUser.role} portal`}
            </span>
          </div>
        </div>

        {/* User Card */}
        <div className="px-5 py-4 mx-4 mt-5 bg-school-900/30 border border-school-800/40 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-650 flex items-center justify-center text-white font-semibold shadow-inner">
              {currentUser.name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-semibold text-white truncate leading-tight mb-0.5">{currentUser.name}</h4>
              <p className="text-xs text-school-400 truncate leading-none capitalize">{currentUser.role}</p>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => `
                flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 group
                ${isActive 
                  ? 'bg-school-600/90 text-white font-semibold shadow-lg shadow-school-600/10' 
                  : 'hover:bg-school-900/60 hover:text-white text-slate-450'}
              `}
            >
              <div className="flex items-center gap-3.5">
                <span className="text-school-400 group-hover:text-white transition-colors">{link.icon}</span>
                {link.label}
              </div>
              {link.badge !== undefined && link.badge > 0 && (
                <span className="bg-rose-550 text-white text-[11px] font-bold px-2 py-0.5 rounded-full ring-2 ring-school-950 animate-pulse">
                  {link.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout Footer */}
        <div className="p-4 border-t border-school-900/40 bg-school-950/80 sticky bottom-0">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3.5 w-full px-4 py-3 text-sm font-medium rounded-lg text-rose-450 hover:bg-rose-950/30 hover:text-rose-350 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Overlay backdrop for mobile */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}
    </>
  );
};
