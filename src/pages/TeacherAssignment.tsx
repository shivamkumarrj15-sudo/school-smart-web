import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Database } from '../services/db';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Link2, AlertCircle, Sparkles, GraduationCap, CheckCircle } from 'lucide-react';

export const TeacherAssignment: React.FC = () => {
  const { teachers, classes, refreshData, showToast, assignments, assignClassesToTeacher } = useApp();

  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Auto-select first active teacher if none selected
  useEffect(() => {
    const activeT = teachers.filter(t => t.is_active);
    if (activeT.length > 0 && !selectedTeacherId) {
      setSelectedTeacherId(activeT[0].id);
    }
  }, [teachers, selectedTeacherId]);

  // Load existing assigned class IDs when selected teacher changes
  useEffect(() => {
    if (selectedTeacherId) {
      const assigned = assignments
        .filter(a => a.teacher_id === selectedTeacherId)
        .map(a => a.class_id);
      setSelectedClasses(assigned);
    } else {
      setSelectedClasses([]);
    }
  }, [selectedTeacherId, assignments]);

  const handleCheckboxChange = (classId: string) => {
    setSelectedClasses(prev => {
      if (prev.includes(classId)) {
        return prev.filter(id => id !== classId);
      } else {
        return [...prev, classId];
      }
    });
  };

  const handleSaveAssignments = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherId) {
      showToast('Please select a teacher first.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      assignClassesToTeacher(selectedTeacherId, selectedClasses);
      showToast('Class assignments updated successfully.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to save assignments.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const activeTeachers = teachers.filter(t => t.is_active);
  const activeClasses = classes.filter(c => c.is_active);

  return (
    <div className="flex-1 p-6 max-w-4xl mx-auto w-full animate-entrance">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Link2 className="w-6 h-6 text-school-650" /> Class Assignments
          </h1>
          <p className="text-slate-500 text-sm mt-1">Assign academic grades to teachers to authorize coursework uploads.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Side Selector Card */}
        <div className="md:col-span-4 space-y-4">
          <Card>
            <h3 className="text-sm font-bold text-slate-805 mb-4 uppercase tracking-wider">Select Teacher</h3>
            <div className="space-y-1.5 max-h-[350px] overflow-y-auto pr-1">
              {activeTeachers.length === 0 ? (
                <p className="text-xs text-rose-500 font-semibold italic">No active teachers available.</p>
              ) : (
                activeTeachers.map(t => {
                  const assignmentsCount = assignments.filter(a => a.teacher_id === t.id).length;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTeacherId(t.id)}
                      className={`w-full text-left px-3.5 py-3 text-xs font-semibold rounded-lg border transition-all cursor-pointer flex justify-between items-center ${
                        selectedTeacherId === t.id
                          ? 'bg-school-600 border-school-600 text-white font-bold shadow-md shadow-school-600/10'
                          : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
                      }`}
                    >
                      <span>{t.name}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                        selectedTeacherId === t.id 
                          ? 'bg-school-500 text-white' 
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        {assignmentsCount} classes
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        {/* Right Side Class Assignments Checkboxes Grid */}
        <div className="md:col-span-8">
          <Card>
            <form onSubmit={handleSaveAssignments} className="space-y-5 text-slate-700">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-805 uppercase tracking-wider">
                  Link Classes
                </h3>
                <span className="text-[11px] text-slate-400 font-semibold">
                  Selected classes: {selectedClasses.length}
                </span>
              </div>

              {activeClasses.length === 0 ? (
                <div className="text-center py-10">
                  <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-450">Please activate/create school classes first.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 max-h-[300px] overflow-y-auto p-1">
                  {activeClasses.map((cls) => {
                    const isChecked = selectedClasses.includes(cls.id);
                    return (
                      <div 
                        key={cls.id}
                        onClick={() => handleCheckboxChange(cls.id)}
                        className={`p-3 border rounded-xl flex items-center gap-3 cursor-pointer transition-all duration-150 select-none ${
                          isChecked 
                            ? 'bg-indigo-50/50 border-indigo-200 text-indigo-900 font-semibold ring-1 ring-indigo-200/50' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <div className="relative flex items-center">
                          <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                            isChecked ? 'bg-indigo-650 border-indigo-600 text-white' : 'border-slate-300 bg-white'
                          }`}>
                            {isChecked && <CheckCircle className="w-3 h-3 text-white fill-indigo-650" />}
                          </div>
                        </div>
                        <span className="text-xs">{cls.name}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isLoading || !selectedTeacherId}
                  className="flex items-center gap-1.5 bg-school-600"
                >
                  <Sparkles className="w-4 h-4 text-school-200" />
                  {isLoading ? 'Saving...' : 'Save Assignments'}
                </Button>
              </div>
            </form>
          </Card>
        </div>

      </div>
    </div>
  );
};
