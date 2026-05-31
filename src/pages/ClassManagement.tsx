import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Database } from '../services/db';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Plus, Pencil, GraduationCap, ToggleLeft, ToggleRight, AlertCircle } from 'lucide-react';

export const ClassManagement: React.FC = () => {
  const { classes, refreshData, showToast } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [className, setClassName] = useState('');
  const [error, setError] = useState('');

  const handleOpenAdd = () => {
    setEditingClassId(null);
    setClassName('');
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cls: any) => {
    setEditingClassId(cls.id);
    setClassName(cls.name);
    setError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!className.trim()) {
      setError('Class name is required.');
      return;
    }

    try {
      if (editingClassId) {
        // Edit Class
        Database.updateClass(editingClassId, { name: className.trim() });
        showToast('Class updated successfully.', 'success');
      } else {
        // Create Class
        const current = Database.getClasses();
        if (current.some(c => c.name.toLowerCase() === className.trim().toLowerCase())) {
          setError(`Class "${className}" already exists.`);
          return;
        }
        Database.createClass(className.trim());
        showToast('Class created successfully.', 'success');
      }
      refreshData();
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'Error saving class.');
    }
  };

  const handleToggleStatus = (id: string, currentStatus: boolean, name: string) => {
    try {
      Database.updateClass(id, { is_active: !currentStatus });
      showToast(`Class "${name}" is now ${!currentStatus ? 'active' : 'inactive'}.`, 'success');
      refreshData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="flex-1 p-6 max-w-4xl mx-auto w-full animate-entrance">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-school-650" /> Classes Configuration
          </h1>
          <p className="text-slate-500 text-sm mt-1">Configure academic classes and toggle operational status states.</p>
        </div>
        
        <Button 
          onClick={handleOpenAdd}
          variant="primary"
          className="flex items-center gap-1.5 shadow-md shadow-school-500/10 cursor-pointer text-xs"
        >
          <Plus className="w-4 h-4" /> Add Class
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Class Grade ID</th>
                <th scope="col" className="px-5 py-3 font-semibold">Class Name</th>
                <th scope="col" className="px-5 py-3 font-semibold">Homework Count</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                <th scope="col" className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classes.map((c) => {
                const uploadsCount = Database.getWorkUploads().filter(u => u.class_id === c.id).length;
                return (
                  <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 text-xs font-mono text-slate-400">{c.id}</td>
                    <td className="px-5 py-3.5 font-bold text-slate-800">{c.name}</td>
                    <td className="px-5 py-3.5 text-slate-700">{uploadsCount} assignments</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className={`text-[10px] font-bold border px-2.5 py-0.5 rounded uppercase ${
                        c.is_active 
                          ? 'bg-emerald-50 border-emerald-250 text-emerald-700' 
                          : 'bg-slate-100 border-slate-250 text-slate-400'
                      }`}>
                        {c.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => handleToggleStatus(c.id, c.is_active, c.name)}
                          className="text-slate-500 hover:text-slate-800 p-1.5 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
                          title={c.is_active ? 'Deactivate Class' : 'Activate Class'}
                        >
                          {c.is_active ? (
                            <ToggleRight className="w-6 h-6 text-emerald-600" />
                          ) : (
                            <ToggleLeft className="w-6 h-6 text-slate-400" />
                          )}
                        </button>
                        <button
                          onClick={() => handleOpenEdit(c)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
                          title="Edit Name"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Class Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingClassId ? 'Modify Class Name' : 'Create New Class'}
        footerButtons={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleFormSubmit}>
              {editingClassId ? 'Save Name' : 'Create Class'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleFormSubmit} className="space-y-4 text-slate-705">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-xs text-rose-700 leading-normal flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Class / Grade Name *</label>
            <input
              type="text"
              required
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="e.g. Class 11, Class 12, Nursery"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white text-slate-850"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
