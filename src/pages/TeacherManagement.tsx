import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Database } from '../services/db';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Plus, Pencil, Trash2, Mail, Phone, UserPlus, AlertCircle, Sparkles } from 'lucide-react';

export const TeacherManagement: React.FC = () => {
  const { teachers, classes, refreshData, showToast } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleOpenAdd = () => {
    setEditingTeacherId(null);
    setName('');
    setEmail('');
    setPhone('');
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (teacher: any) => {
    setEditingTeacherId(teacher.id);
    setName(teacher.name);
    setEmail(teacher.email || '');
    setPhone(teacher.phone || '');
    setError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Teacher name is required.');
      return;
    }

    try {
      if (editingTeacherId) {
        // Edit Teacher
        Database.updateTeacher(editingTeacherId, {
          name: name.trim(),
          email: email.trim() || undefined,
          phone: phone.trim() || undefined
        });
        showToast('Teacher record updated successfully.', 'success');
      } else {
        // Add Teacher
        Database.addTeacher(name.trim(), email.trim() || undefined, phone.trim() || undefined);
        showToast('Teacher record created successfully.', 'success');
      }
      refreshData();
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'Error saving teacher details.');
    }
  };

  const handleDeleteTeacher = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete the record for ${name}? This will clear their assignments.`)) {
      try {
        const remaining = Database.getTeachers().filter(t => t.id !== id);
        Database.saveTeachers(remaining);
        
        // Remove assignments
        const assignments = Database.getAssignments().filter(a => a.teacher_id !== id);
        Database.saveAssignments(assignments);

        showToast('Teacher record deleted', 'info');
        refreshData();
      } catch (err: any) {
        showToast(err.message, 'error');
      }
    }
  };

  return (
    <div className="flex-1 p-6 max-w-5xl mx-auto w-full animate-entrance">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-6 h-6 text-school-650" /> Teachers Directory
          </h1>
          <p className="text-slate-500 text-sm mt-1">Manage school teaching roster, details, and access states.</p>
        </div>
        
        <Button 
          onClick={handleOpenAdd}
          variant="primary"
          className="flex items-center gap-1.5 shadow-md shadow-school-500/10 cursor-pointer text-xs"
        >
          <Plus className="w-4 h-4" /> Add Teacher
        </Button>
      </div>

      <Card>
        {teachers.length === 0 ? (
          <div className="text-center py-12">
            <UserPlus className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-slate-700">No teachers found</h3>
            <p className="text-slate-450 text-xs mt-1">Click the "Add Teacher" button to populate the staff roster.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Teacher Name</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Email Profile</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Phone Contact</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Assigned Classes</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Access Status</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teachers.map((teach) => {
                  const teacherAssignments = Database.getAssignments().filter(a => a.teacher_id === teach.id);
                  const assignedClassNames = classes
                    .filter(c => teacherAssignments.some(a => a.class_id === c.id))
                    .map(c => c.name)
                    .join(', ');

                  return (
                    <tr key={teach.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3.5 font-semibold text-slate-800">{teach.name}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-650">
                        {teach.email ? (
                          <span className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                            {teach.email}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">None</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-650">
                        {teach.phone ? (
                          <span className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {teach.phone}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">None</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 max-w-[200px] truncate" title={assignedClassNames}>
                        {assignedClassNames ? (
                          <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 border border-slate-200 rounded">
                            {assignedClassNames}
                          </span>
                        ) : (
                          <span className="text-rose-500 text-xs font-medium italic">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className={`text-[10px] font-bold border px-2 py-0.5 rounded uppercase ${
                          teach.is_active 
                            ? 'bg-emerald-50 border-emerald-250 text-emerald-700' 
                            : 'bg-rose-50 border-rose-250 text-rose-700'
                        }`}>
                          {teach.is_active ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2.5">
                          <button
                            onClick={() => handleOpenEdit(teach)}
                            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
                            title="Edit Details"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteTeacher(teach.id, teach.name)}
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                            title="Delete Teacher"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add / Edit Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTeacherId ? 'Modify Teacher Details' : 'Add New Teacher'}
        footerButtons={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleFormSubmit}>
              {editingTeacherId ? 'Save Details' : 'Register Teacher'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleFormSubmit} className="space-y-4 text-slate-700">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-xs text-rose-700 leading-normal flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Teacher Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Prashant Sir"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Email (Optional)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. prashant@school.edu"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Phone Number (Optional)</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white text-slate-800"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
