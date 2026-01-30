
import React, { useState } from 'react';
import { ProtocolStep, TriggerIntent } from '../types';
import ProtocolStepBuilder from './ProtocolStepBuilder';
import ProtocolFlowBuilder from './ProtocolFlowBuilder';

export interface ProtocolFormData {
  id?: string;
  name: string;
  category: string;
  description: string;
  status: 'Active' | 'Archived';
  triggerIntent: TriggerIntent;
  triggerKeyword?: string;
  steps: ProtocolStep[];
}

interface ProtocolFormProps {
  initialData?: ProtocolFormData;
  onSubmit: (data: ProtocolFormData) => void;
  onCancel: () => void;
}

const CATEGORIES = ['Pregnancy', 'Chronic', 'Post-Op', 'Pediatric', 'Mental Health', 'General Care'];

const ProtocolForm: React.FC<ProtocolFormProps> = ({ initialData, onSubmit, onCancel }) => {
  const [viewMode, setViewMode] = useState<'stack' | 'flow'>('flow');
  const [formData, setFormData] = useState<ProtocolFormData>(
    initialData || {
      name: '',
      category: CATEGORIES[0],
      description: '',
      status: 'Active',
      triggerIntent: 'New Contact',
      triggerKeyword: '',
      steps: []
    }
  );
  const [errors, setErrors] = useState<{ name?: string; description?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Protocol name is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required for clinical context';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-h-[90vh] overflow-y-auto pr-2 scrollbar-thin">
      {/* HEADER CONTROLS */}
      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
             <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
             </div>
             <div>
               <h4 className="text-xl font-bold text-slate-800 tracking-tight">Pathway Orchestration</h4>
               <p className="text-xs text-slate-500 font-medium">Define the clinical journey and automated triggers.</p>
             </div>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-inner">
            <button
              type="button"
              onClick={() => setViewMode('flow')}
              className={`px-5 py-2 text-[10px] font-bold rounded-xl transition-all flex items-center ${
                viewMode === 'flow' ? 'bg-white text-blue-700 shadow-md' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <svg className="w-3.5 h-3.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17l9.9-9.9" /></svg>
              VISUAL FLOW BUILDER
            </button>
            <button
              type="button"
              onClick={() => setViewMode('stack')}
              className={`px-5 py-2 text-[10px] font-bold rounded-xl transition-all flex items-center ${
                viewMode === 'stack' ? 'bg-white text-blue-700 shadow-md' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <svg className="w-3.5 h-3.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              DENSE STACK VIEW
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Protocol Registry Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`w-full px-5 py-3 rounded-2xl border text-sm font-medium transition-all outline-none focus:ring-4 ${
                  errors.name ? 'border-red-300 bg-red-50 focus:ring-red-100' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
                }`}
                placeholder="e.g. Obstetrics Viability Sequence"
              />
              {errors.name && <p className="mt-2 text-[10px] font-bold text-red-600 uppercase">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Care Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-5 py-3 rounded-2xl border border-slate-200 text-sm font-bold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 bg-white"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Internal Staff Context (Mandatory)</label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={`w-full px-5 py-3 rounded-2xl border text-sm font-medium transition-all outline-none focus:ring-4 resize-none h-[126px] ${
                errors.description ? 'border-red-300 bg-red-50 focus:ring-red-100' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
              }`}
              placeholder="Describe when assistants should enroll patients in this protocol..."
            />
          </div>
        </div>
      </div>

      {/* VIEW RENDERER */}
      {viewMode === 'flow' ? (
        <ProtocolFlowBuilder 
          steps={formData.steps}
          triggerIntent={formData.triggerIntent}
          triggerKeyword={formData.triggerKeyword}
          onTriggerChange={(intent, keyword) => setFormData({ ...formData, triggerIntent: intent, triggerKeyword: keyword })}
          onChange={(steps) => setFormData({ ...formData, steps })}
        />
      ) : (
        <ProtocolStepBuilder 
          steps={formData.steps} 
          onChange={(steps) => setFormData({ ...formData, steps })} 
        />
      )}

      {/* STICKY ACTION FOOTER */}
      <div className="pt-8 flex items-center justify-between sticky bottom-0 bg-white/80 backdrop-blur-xl border-t border-slate-100 py-6 z-40">
        <div className="flex items-center text-slate-400 space-x-3 text-[10px] font-bold uppercase tracking-widest">
           <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
           <span>Clinical Integrity Validated</span>
        </div>
        <div className="flex space-x-3">
          <button type="button" onClick={onCancel} className="px-6 py-3 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors">Discard Draft</button>
          <button type="submit" className="px-12 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-2xl shadow-2xl shadow-blue-200 transition-all active:scale-95 flex items-center">
             <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
             {initialData ? 'Update Sequence' : 'Publish Care Pathway'}
          </button>
        </div>
      </div>
    </form>
  );
};

export default ProtocolForm;
