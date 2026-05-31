import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Database } from '../services/db';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { 
  Bell, CheckCircle2, AlertTriangle, XCircle, 
  Info, Calendar, Trash, Check 
} from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, notifications, refreshData, showToast } = useApp();

  // Redirect if not logged in
  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  // Mark all notifications for this user as read on load
  useEffect(() => {
    if (currentUser) {
      Database.markNotificationsAsRead(currentUser.id);
      refreshData();
    }
  }, [currentUser?.id]);

  if (!currentUser) return null;

  // Filter notifications relevant to current user
  const userNotifications = notifications.filter(n => {
    if (currentUser.role === 'admin') {
      return n.user_id === 'admin';
    }
    if (currentUser.role === 'student') {
      return n.user_id === currentUser.id || n.user_id === 'all-students-of-' + currentUser.class_id;
    }
    return n.user_id === currentUser.id;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />;
      case 'danger':
        return <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />;
      default:
        return <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />;
    }
  };

  const getBorderColor = (type: string) => {
    switch (type) {
      case 'success': return 'border-l-emerald-500';
      case 'warning': return 'border-l-amber-500';
      case 'danger': return 'border-l-rose-500';
      default: return 'border-l-blue-500';
    }
  };

  const handleClearNotifications = () => {
    if (window.confirm('Do you want to clear your notification history?')) {
      const allNotifs = Database.getNotifications();
      let filteredNotifs = [];

      if (currentUser.role === 'admin') {
        filteredNotifs = allNotifs.filter(n => n.user_id !== 'admin');
      } else if (currentUser.role === 'student') {
        filteredNotifs = allNotifs.filter(
          n => n.user_id !== currentUser.id && n.user_id !== 'all-students-of-' + currentUser.class_id
        );
      } else {
        filteredNotifs = allNotifs.filter(n => n.user_id !== currentUser.id);
      }

      Database.saveNotifications(filteredNotifs);
      showToast('Notifications cleared', 'info');
      refreshData();
    }
  };

  return (
    <div className="flex-1 p-6 max-w-4xl mx-auto w-full animate-entrance">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-school-650" /> Notifications Console
          </h1>
          <p className="text-slate-500 text-sm mt-1">Receive system alerts, assignment updates, and admin highlights.</p>
        </div>

        {userNotifications.length > 0 && (
          <Button 
            onClick={handleClearNotifications}
            variant="outline" 
            size="sm"
            className="flex items-center gap-1 text-xs"
          >
            <Trash className="w-3.5 h-3.5" /> Clear History
          </Button>
        )}
      </div>

      {userNotifications.length === 0 ? (
        <Card className="text-center py-12 border-slate-200/60 bg-white">
          <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-700">No notifications yet</h3>
          <p className="text-slate-450 text-xs max-w-sm mx-auto mt-1">
            You are fully up to date! System and classroom alerts will appear here as they are triggered.
          </p>
        </Card>
      ) : (
        <div className="space-y-3.5">
          {userNotifications.map((notif) => (
            <Card 
              key={notif.id} 
              className={`p-4 border-l-4 ${getBorderColor(notif.type)} border-slate-200/80 bg-white relative transition-all duration-200`}
            >
              <div className="flex items-start gap-4">
                <div className="mt-0.5">{getIcon(notif.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="text-sm font-bold text-slate-800 leading-snug">{notif.title}</h4>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 whitespace-nowrap">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(notif.created_at).toLocaleDateString(undefined, { 
                        month: 'short', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-550 mt-1.5 leading-relaxed">{notif.message}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
