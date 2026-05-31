import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Database } from '../services/db';
import { Button } from '../components/Button';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/Card';
import { ArrowLeft, BookOpen, Link, Calendar, FileText, AlertCircle, Sparkles } from 'lucide-react';

export const UploadWork: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { currentUser, classes, uploads, refreshData, showToast } = useApp();

  const editId = searchParams.get('edit');

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [instructions, setInstructions] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Authenticated safety check
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'teacher') {
      navigate('/teacher-login');
    }
  }, [currentUser, navigate]);

  // Load assignments for this teacher
  const teacherAssignments = currentUser 
    ? Database.getAssignments().filter(a => a.teacher_id === currentUser.id)
    : [];

  const assignedClasses = classes.filter(c => 
    c.is_active && teacherAssignments.some(a => a.class_id === c.id)
  );

  // Load existing data if editing
  useEffect(() => {
    if (editId && uploads.length > 0) {
      const work = uploads.find(u => u.id === editId);
      if (work) {
        if (work.teacher_id !== currentUser?.id) {
          showToast('Permission denied: You can only edit your own uploads', 'error');
          navigate(`/teacher`);
          return;
        }
        setTitle(work.title);
        setSubject(work.subject);
        setSelectedClass(work.class_id);
        setDescription(work.description);
        setDueDate(work.due_date || '');
        setVideoUrl(work.video_url || '');
        setInstructions(work.instructions || '');
        setFileName(work.file_name || '');
        setFileUrl(work.file_url || '');
      }
    } else {
      // Default to first assigned class
      if (assignedClasses.length > 0 && !selectedClass) {
        setSelectedClass(assignedClasses[0].id);
      }
    }
  }, [editId, uploads, currentUser, navigate, assignedClasses, selectedClass, showToast]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setFileName(file.name);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setFileUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!selectedClass) {
      setError('Please select a class for this upload.');
      setIsLoading(false);
      return;
    }

    try {
      if (editId) {
        // Edit flow
        Database.editWork(currentUser!.id, editId, {
          title,
          subject,
          class_id: selectedClass,
          description,
          due_date: dueDate || undefined,
          video_url: videoUrl || undefined,
          instructions: instructions || undefined,
          file_name: fileName || undefined,
          file_url: fileUrl || undefined
        });
        showToast('Homework assignment updated successfully!', 'success');
      } else {
        // Create flow with backend validations
        Database.uploadWork(
          currentUser!.id,
          selectedClass,
          subject,
          title,
          description,
          fileName || undefined,
          videoUrl || undefined,
          dueDate || undefined,
          instructions || undefined,
          fileUrl || undefined
        );
        showToast('Homework uploaded and published successfully!', 'success');
      }
      
      refreshData();
      
      const teacherObj = Database.getTeachers().find(t => t.id === currentUser!.id);
      navigate(`/teacher/${teacherObj?.slug || ''}`);
    } catch (err: any) {
      setError(err.message || 'Failed to submit homework.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 p-6 max-w-3xl mx-auto w-full animate-entrance">
      {/* Back button */}
      <button 
        onClick={() => {
          const teacherObj = Database.getTeachers().find(t => t.id === currentUser?.id);
          navigate(`/teacher/${teacherObj?.slug || ''}`);
        }}
        className="text-sm text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer font-medium mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Cancel & Back to Portal
      </button>

      <Card className="shadow-md">
        <CardHeader className="border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-school-100 text-school-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold">
                {editId ? 'Modify Homework' : 'Publish New Coursework'}
              </CardTitle>
              <CardDescription>
                Fill out the syllabus and instructions details. The information will be instantly sent to target students.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-100 text-xs font-semibold text-rose-700 leading-normal flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold mb-0.5">Validation Error:</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-5 text-slate-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Homework Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Chapter 3: Coulomb Force Numericals"
                className="w-full px-4 py-2 text-sm border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Subject Category *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Physics, Chemistry, English"
                className="w-full px-4 py-2 text-sm border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Target Class / Grade *</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full px-4 py-2 text-sm border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white appearance-none"
              >
                <option value="">-- Choose Class --</option>
                {/* Always render all active classes, but the teacher should pick assigned ones.
                    If they somehow try to pick unassigned, the backend simulator will validate and block. */}
                {classes.filter(c => c.is_active).map((c) => {
                  const isAssigned = assignedClasses.some(ac => ac.id === c.id);
                  return (
                    <option key={c.id} value={c.id}>
                      {c.name} {!isAssigned ? '(Unassigned)' : ''}
                    </option>
                  );
                })}
              </select>
              <p className="text-[10px] text-slate-400 mt-1">
                Your assigned classes: {assignedClasses.map(c => c.name).join(', ') || 'None'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Due Date (Optional)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
                  <Calendar className="w-4 h-4" />
                </span>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Assignment Description & Context *</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a detailed description of the homework task. This context will be used by the AI Study Assistant to answer student doubts!"
              className="w-full px-4 py-2 text-sm border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Specific Student Instructions (Optional)</label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g. Write neatly, submit in PDF format, submit by 4:00 PM."
              className="w-full px-4 py-2 text-sm border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-550 uppercase tracking-wider mb-1.5">File Attachment (PDF / Document / Image)</label>
              <div className="flex items-center justify-between border border-slate-350 rounded-lg p-2.5 bg-white bg-slate-50/50">
                <div className="flex items-center gap-2 text-xs truncate max-w-[200px]">
                  <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="truncate font-medium text-slate-650">
                    {fileName || 'No file selected'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {fileName && (
                    <button
                      type="button"
                      onClick={() => {
                        setFileName('');
                        setFileUrl('');
                      }}
                      className="text-xs text-rose-500 font-semibold hover:underline cursor-pointer mr-1"
                    >
                      Remove
                    </button>
                  )}
                  <label className="text-xs bg-indigo-50 border border-indigo-150 text-indigo-705 px-3 py-1.5 rounded hover:bg-indigo-100 font-semibold cursor-pointer select-none transition-colors">
                    Choose File
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Syllabus Video Link (YouTube)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
                  <Link className="w-4 h-4" />
                </span>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const teacherObj = Database.getTeachers().find(t => t.id === currentUser?.id);
                navigate(`/teacher/${teacherObj?.slug || ''}`);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isLoading}
              className="flex items-center gap-1 bg-school-600 hover:bg-school-700 text-white"
            >
              <Sparkles className="w-4 h-4 text-school-200" />
              {isLoading ? 'Uploading...' : editId ? 'Save Changes' : 'Publish Homework'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
