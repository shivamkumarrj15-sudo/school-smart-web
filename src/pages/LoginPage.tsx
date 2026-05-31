import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/Card';
import { KeyRound, Mail, GraduationCap, ShieldCheck, ArrowLeft } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, classes } = useApp();

  const roleParam = searchParams.get('role') === 'admin' ? 'admin' : 'student';
  const [role, setRole] = useState<'admin' | 'student'>(roleParam);
  const [email, setEmail] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-populate default class from database when classes load
  React.useEffect(() => {
    const activeClasses = classes.filter(c => c.is_active);
    if (activeClasses.length > 0 && !selectedClass) {
      setSelectedClass(activeClasses[0].id);
    }
  }, [classes, selectedClass]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    setIsLoading(true);
    try {
      if (role === 'admin') {
        await login('admin', email);
        navigate('/dashboard');
      } else {
        await login('student', email, selectedClass);
        navigate('/student-dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const activeClasses = classes.filter(c => c.is_active);

  return (
    <div className="flex-1 flex flex-col justify-center items-center bg-slate-50 min-h-screen px-4 py-8 relative">
      {/* Back button */}
      <button 
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 text-sm text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </button>

      <Card className="w-full max-w-md animate-entrance shadow-md border-slate-200/60 p-6 sm:p-8">
        <CardHeader className="text-center border-none pb-0 mb-6">
          <div className="mx-auto w-12 h-12 bg-school-50 text-school-600 rounded-full flex items-center justify-center mb-4">
            {role === 'admin' ? <ShieldCheck className="w-6 h-6" /> : <GraduationCap className="w-6 h-6" />}
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900">
            {role === 'admin' ? 'Principal Login' : 'Student Portal'}
          </CardTitle>
          <CardDescription>
            {role === 'admin' 
              ? 'Authorized school administrative access only.' 
              : 'Enter details to access classes, homework, and support.'}
          </CardDescription>
        </CardHeader>

        {/* Role toggle button */}
        <div className="flex bg-slate-100 p-1 rounded-lg mb-6">
          <button
            type="button"
            onClick={() => { setRole('admin'); setError(''); }}
            className={`flex-1 text-center py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              role === 'admin' 
                ? 'bg-white text-slate-905 shadow-sm' 
                : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            Principal / Admin
          </button>
          <button
            type="button"
            onClick={() => { setRole('student'); setError(''); }}
            className={`flex-1 text-center py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              role === 'student' 
                ? 'bg-white text-slate-905 shadow-sm' 
                : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            Student Gate
          </button>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-100 text-xs font-medium text-rose-700 leading-normal">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === 'admin' ? 'principal@school.edu' : 'student@school.edu'}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white text-slate-850 placeholder:text-slate-400 transition-all"
              />
            </div>
          </div>

          {role === 'student' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">Your Class / Grade</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <GraduationCap className="w-4 h-4" />
                </span>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white text-slate-850 transition-all appearance-none"
                >
                  {activeClasses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {role === 'admin' && (
            <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-[11px] text-indigo-755 leading-normal">
              🔒 **Admin Sandbox Presets**:<br/>
              Use email: <code className="bg-indigo-100 px-1 py-0.5 rounded font-mono font-bold text-indigo-900">principal@school.edu</code>
            </div>
          )}

          {role === 'student' && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-500 leading-normal">
              📝 **Auto-Register Alert**:<br/>
              If the email doesn't exist, a new student account will be registered automatically in the selected class.
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={isLoading}
            className="py-2.5"
          >
            {isLoading ? 'Signing In...' : `Enter as ${role === 'admin' ? 'Principal' : 'Student'}`}
          </Button>
        </form>
      </Card>
    </div>
  );
};
