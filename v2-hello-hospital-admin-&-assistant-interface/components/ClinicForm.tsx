
import React, { useState } from 'react';
import { Clinic } from '../types';

interface ClinicFormProps {
  initialData?: Clinic;
  onSubmit: (data: Clinic) => void;
  onCancel: () => void;
}

const ClinicForm: React.FC<ClinicFormProps> = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Clinic>(
    initialData || { 
      id: '',
      name: '', 
      defaultClinicName: '',
      messageSignature: '',
      status: 'Active' 
    }
  );
  const [errors, setErrors] = useState<{ name?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { name?: string } = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Clinic registry name is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Clinic Registry Name (Internal)
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => {
              setFormData({ ...formData, name: e.target.value });
              if (errors.name) setErrors({ ...errors, name: undefined });
            }}
            className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all outline-none focus:ring-2 ${
              errors.name 
                ? 'border-red-300 focus:ring-red-100 bg-red-50' 
                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
            }`}
            placeholder="e.g. Downtown Medical Center"
          />
          {errors.name && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Default Clinic Name (Patient-Facing)
          </label>
          <input
            type="text"
            value={formData.defaultClinicName}
            onChange={(e) => setFormData({ ...formData, defaultClinicName: e.target.value })}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="e.g. DMC Health"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Active' | 'Inactive' })}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
          Default Message Signature (Read-Only for Assistants)
        </label>
        <textarea
          rows={2}
          value={formData.messageSignature}
          onChange={(e) => setFormData({ ...formData, messageSignature: e.target.value })}
          className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm transition-all outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none"
          placeholder="e.g. Your Dedicated Care Team at DMC"
        />
        <p className="mt-2 text-[10px] text-slate-400 italic">
          This signature is injected into the <strong>{"{{Signature}}"}</strong> variable across all clinic protocols.
        </p>
      </div>

      <div className="pt-4 flex items-center justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md shadow-blue-200 transition-all"
        >
          {initialData?.id ? 'Save Configuration' : 'Establish Clinic'}
        </button>
      </div>
    </form>
  );
};

export default ClinicForm;
