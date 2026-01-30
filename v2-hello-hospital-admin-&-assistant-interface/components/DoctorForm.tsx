
import React, { useState } from 'react';
import { Doctor } from '../types';

interface DoctorFormProps {
  initialData?: Doctor;
  clinics: string[];
  onSubmit: (data: Doctor) => void;
  onCancel: () => void;
}

const DoctorForm: React.FC<DoctorFormProps> = ({ initialData, clinics, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Doctor>(
    initialData || {
      id: '',
      name: '',
      displayName: '',
      doctorPhrasing: '',
      clinic: clinics[0] || '',
      specialty: '',
      wabaMode: 'Shared',
      dedicatedNumber: '',
      status: 'Active'
    }
  );
  const [errors, setErrors] = useState<{ name?: string; specialty?: string; dedicatedNumber?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Doctor registry name is required';
    if (!formData.specialty.trim()) newErrors.specialty = 'Specialty is required';
    
    if (formData.wabaMode === 'Dedicated' && (!formData.dedicatedNumber || !formData.dedicatedNumber.trim())) {
      newErrors.dedicatedNumber = 'WhatsApp number is required for dedicated mode';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Doctor Name (Internal Registry)
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className={`w-full px-4 py-2 rounded-lg border text-sm outline-none transition-all ${
              errors.name ? 'border-red-300 bg-red-50 focus:ring-red-100' : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
            }`}
            placeholder="Dr. Jane Smith"
          />
          {errors.name && <p className="mt-1 text-[10px] text-red-600 font-bold uppercase">{errors.name}</p>}
        </div>

        <div className="col-span-2 bg-blue-50/30 p-4 rounded-xl border border-blue-100/50">
          <label className="block text-xs font-bold text-blue-600 uppercase tracking-wider mb-1.5">
            Display Configuration (Patient-Facing)
          </label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Display Name</label>
              <input
                type="text"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="e.g. Jane Smith, M.D."
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Custom Phrasing</label>
              <input
                type="text"
                value={formData.doctorPhrasing}
                onChange={(e) => setFormData({ ...formData, doctorPhrasing: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="e.g. Wishing you a speedy recovery."
              />
            </div>
          </div>
          <p className="mt-2 text-[10px] text-slate-400 italic">
            These defaults are locked for assistants and injected into <strong>{"{{DoctorName}}"}</strong> and <strong>{"{{DoctorPhrasing}}"}</strong>.
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Clinic
          </label>
          <select
            value={formData.clinic}
            onChange={(e) => setFormData({ ...formData, clinic: e.target.value })}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {clinics.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Specialty
          </label>
          <input
            type="text"
            value={formData.specialty}
            onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
            className={`w-full px-4 py-2 rounded-lg border text-sm outline-none transition-all ${
              errors.specialty ? 'border-red-300 bg-red-50 focus:ring-red-100' : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
            }`}
            placeholder="e.g. Cardiology"
          />
          {errors.specialty && <p className="mt-1 text-[10px] text-red-600 font-bold uppercase">{errors.specialty}</p>}
        </div>

        <div className="col-span-2 pt-2">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              WhatsApp Configuration
            </label>
            <div className="flex items-center space-x-4 mb-4">
              <label className="flex items-center cursor-pointer group">
                <input
                  type="radio"
                  name="wabaMode"
                  checked={formData.wabaMode === 'Shared'}
                  onChange={() => setFormData({ ...formData, wabaMode: 'Shared' })}
                  className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-slate-700 font-medium group-hover:text-blue-600 transition-colors">Shared (Parent WABA)</span>
              </label>
              <label className="flex items-center cursor-pointer group">
                <input
                  type="radio"
                  name="wabaMode"
                  checked={formData.wabaMode === 'Dedicated'}
                  onChange={() => setFormData({ ...formData, wabaMode: 'Dedicated' })}
                  className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-slate-700 font-medium group-hover:text-blue-600 transition-colors">Dedicated (Child WABA)</span>
              </label>
            </div>

            {formData.wabaMode === 'Dedicated' && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  Clinic WhatsApp Number
                </label>
                <input
                  type="tel"
                  value={formData.dedicatedNumber}
                  onChange={(e) => setFormData({ ...formData, dedicatedNumber: e.target.value })}
                  className={`w-full px-4 py-2 rounded-lg border text-sm outline-none transition-all ${
                    errors.dedicatedNumber ? 'border-red-300 bg-red-50 focus:ring-red-100' : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                  }`}
                  placeholder="+1 (555) 000-0000"
                />
                {errors.dedicatedNumber && <p className="mt-1 text-[10px] text-red-600 font-bold uppercase">{errors.dedicatedNumber}</p>}
              </div>
            )}
          </div>
        </div>

        <div className="col-span-2">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Active' | 'Inactive' })}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="pt-6 flex items-center justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-lg shadow-blue-100 transition-all"
        >
          {initialData?.id ? 'Update Provider' : 'Add Provider'}
        </button>
      </div>
    </form>
  );
};

export default DoctorForm;
