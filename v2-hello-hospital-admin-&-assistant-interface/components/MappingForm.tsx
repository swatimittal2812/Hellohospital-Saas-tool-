
import React, { useState } from 'react';

export interface MappingFormData {
  id?: string;
  doctorId: string;
  doctorName: string;
  protocolIds: string[];
  status: 'Active' | 'Inactive';
}

interface MappingFormProps {
  initialData?: MappingFormData;
  doctors: { id: string; name: string }[];
  protocols: { id: string; name: string; category: string }[];
  onSubmit: (data: MappingFormData) => void;
  onCancel: () => void;
}

const MappingForm: React.FC<MappingFormProps> = ({ initialData, doctors, protocols, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<MappingFormData>(
    initialData || {
      doctorId: '',
      doctorName: '',
      protocolIds: [],
      status: 'Active'
    }
  );
  const [searchTerm, setSearchTerm] = useState('');

  const toggleProtocol = (id: string) => {
    const isSelected = formData.protocolIds.includes(id);
    const newProtocolIds = isSelected
      ? formData.protocolIds.filter(pid => pid !== id)
      : [...formData.protocolIds, id];
    setFormData({ ...formData, protocolIds: newProtocolIds });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.doctorId) {
      alert('Please select a doctor');
      return;
    }
    onSubmit(formData);
  };

  const filteredProtocols = protocols.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          Select Doctor
        </label>
        {initialData ? (
          <div className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold text-slate-700">
            {formData.doctorName}
          </div>
        ) : (
          <select
            value={formData.doctorId}
            onChange={(e) => {
              const doc = doctors.find(d => d.id === e.target.value);
              setFormData({ ...formData, doctorId: e.target.value, doctorName: doc?.name || '' });
            }}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
          >
            <option value="">Choose a provider...</option>
            {doctors.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
            Available Protocols
          </label>
          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
            {formData.protocolIds.length} Assigned
          </span>
        </div>
        
        <div className="relative">
          <input 
            type="text"
            placeholder="Filter by name or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 pl-9 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
          />
          <svg className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <div className="border border-slate-200 rounded-xl max-h-60 overflow-y-auto divide-y divide-slate-100 scrollbar-thin">
          {filteredProtocols.map(p => (
            <div 
              key={p.id} 
              onClick={() => toggleProtocol(p.id)}
              className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer group"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800 leading-tight group-hover:text-blue-700 transition-colors">{p.name}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{p.category}</p>
              </div>
              <div className={`w-10 h-5 rounded-full transition-all relative ${formData.protocolIds.includes(p.id) ? 'bg-blue-600' : 'bg-slate-200'}`}>
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${formData.protocolIds.includes(p.id) ? 'left-6' : 'left-1'}`} />
              </div>
            </div>
          ))}
          {filteredProtocols.length === 0 && (
            <div className="p-8 text-center text-slate-400 text-sm italic">
              No protocols matching filter.
            </div>
          )}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          Assignment Status
        </label>
        <select
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Active' | 'Inactive' })}
          className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
        >
          <option value="Active">Active Mapping</option>
          <option value="Inactive">Suspended Mapping</option>
        </select>
        <p className="mt-2 text-[10px] text-slate-400 italic">
          Suspended mappings prevent the doctor from using any of the assigned protocols.
        </p>
      </div>

      <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-lg shadow-blue-100 transition-all active:scale-95"
        >
          {initialData ? 'Update Mapping' : 'Assign Protocols'}
        </button>
      </div>
    </form>
  );
};

export default MappingForm;
