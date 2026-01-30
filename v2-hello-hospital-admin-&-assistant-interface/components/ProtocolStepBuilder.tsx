
import React from 'react';
import { ProtocolStep, MessageComponentType, OffsetUnit, CustomWildcard } from '../types';

interface ProtocolStepBuilderProps {
  steps: ProtocolStep[];
  onChange: (steps: ProtocolStep[]) => void;
}

const SYSTEM_VARIABLES = [
  { key: 'ClinicName', label: 'Clinic Name' },
  { key: 'DoctorName', label: 'Doctor Display Name' },
  { key: 'DoctorPhrasing', label: 'Doctor Phrasing' },
  { key: 'Signature', label: 'Clinic Signature' }
];

const ProtocolStepBuilder: React.FC<ProtocolStepBuilderProps> = ({ steps, onChange }) => {
  const addStep = (type: MessageComponentType = 'Simple text') => {
    const newStep: ProtocolStep = {
      id: Math.random().toString(36).substr(2, 9),
      name: `Step ${steps.length + 1}`,
      componentType: type,
      messageTemplate: '',
      channel: 'WhatsApp',
      type: 'Mandatory',
      status: 'Active',
      isApproved: false,
      delayValue: 0,
      delayUnit: 'Days',
      allowedVariables: ['PatientName'],
      customWildcards: []
    };
    onChange([...steps, newStep]);
  };

  const removeStep = (id: string) => {
    if (confirm('Clinical Safety Check: Delete this step?')) {
      onChange(steps.filter(s => s.id !== id));
    }
  };

  const updateStep = (id: string, updates: Partial<ProtocolStep>) => {
    onChange(steps.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const insertPlaceholder = (id: string, variableKey: string) => {
    const step = steps.find(s => s.id === id);
    if (!step) return;
    const placeholder = `{{${variableKey}}}`;
    const newTemplate = step.messageTemplate + placeholder;
    updateStep(id, { messageTemplate: newTemplate });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-5">
        <div>
          <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Pathway Sequence (Stack)</h4>
          <p className="text-[11px] text-slate-400 font-medium">Linear view of clinical interactions.</p>
        </div>
        <div className="flex space-x-2">
           <button
            type="button"
            onClick={() => addStep('Simple text')}
            className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center bg-blue-50 px-4 py-2 rounded-xl transition-all border border-blue-100"
          >
            + Add Simple Text
          </button>
          <button
            type="button"
            onClick={() => addStep('Media files')}
            className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center bg-emerald-50 px-4 py-2 rounded-xl transition-all border border-emerald-100"
          >
            + Add Media Node
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {steps.map((step, index) => (
          <div key={step.id} className="relative bg-white border border-slate-200 rounded-3xl p-8 shadow-sm hover:border-slate-300 transition-all group overflow-hidden">
            <div className={`absolute left-0 top-0 bottom-0 w-2 ${step.isApproved ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
            
            <div className="flex items-start justify-between mb-8">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-xs font-bold shadow-lg">
                  {index + 1}
                </div>
                <div>
                   <input
                    type="text"
                    value={step.name}
                    onChange={(e) => updateStep(step.id, { name: e.target.value })}
                    placeholder="Step Identifier (e.g. Appointment Follow-up)"
                    className="bg-transparent border-none p-0 text-base font-bold text-slate-800 placeholder:text-slate-300 focus:ring-0 w-96"
                  />
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{step.componentType}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                 {step.isApproved && (
                   <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 uppercase tracking-widest">Approved</span>
                 )}
                 <button
                  type="button"
                  onClick={() => removeStep(step.id)}
                  className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-10">
              <div className="col-span-5 space-y-8">
                {/* DELAY LOGIC */}
                <div className="bg-slate-50 rounded-[1.5rem] p-6 border border-slate-100">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Post-Message Waiting Time</label>
                  <div className="flex space-x-3">
                    <input
                      type="number"
                      value={step.delayValue}
                      onChange={(e) => updateStep(step.id, { delayValue: parseInt(e.target.value) || 0 })}
                      className="w-20 text-sm font-bold border-slate-200 rounded-xl py-2.5 focus:ring-blue-100"
                    />
                    <select
                      value={step.delayUnit}
                      onChange={(e) => updateStep(step.id, { delayUnit: e.target.value as OffsetUnit })}
                      className="flex-1 text-sm font-bold border-slate-200 rounded-xl py-2.5 focus:ring-blue-100"
                    >
                      <option value="Minutes">Minutes</option>
                      <option value="Hours">Hours</option>
                      <option value="Days">Days</option>
                      <option value="Weeks">Weeks</option>
                    </select>
                  </div>
                </div>

                {/* VARIABLE INJECTION */}
                <div className="bg-white rounded-[1.5rem] p-6 border border-slate-200 shadow-sm space-y-4">
                    <h5 className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Clinical Variable Library</h5>
                    <div className="flex flex-wrap gap-2">
                      {SYSTEM_VARIABLES.map(v => (
                        <button
                          key={v.key}
                          type="button"
                          onClick={() => insertPlaceholder(step.id, v.key)}
                          className="text-[10px] font-bold px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-500 hover:border-blue-400 hover:text-blue-600 transition-all shadow-sm"
                        >
                          + {v.label}
                        </button>
                      ))}
                      <button className="text-[10px] font-bold px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 hover:bg-emerald-100">+ PatientName</button>
                    </div>
                </div>
              </div>

              <div className="col-span-7 space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">WhatsApp Message Composition</label>
                  <textarea
                    rows={8}
                    value={step.messageTemplate}
                    onChange={(e) => updateStep(step.id, { messageTemplate: e.target.value })}
                    placeholder="Enter care instructions here..."
                    className="w-full text-sm font-medium border-slate-200 rounded-2xl p-6 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none resize-none shadow-inner bg-slate-50/20"
                  />
                </div>
                
                {step.componentType === 'Media files' && (
                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center space-x-4">
                     <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-emerald-500 shadow-sm">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                     </div>
                     <div>
                       <p className="text-xs font-bold text-emerald-800 uppercase tracking-tighter">Media Asset Node</p>
                       <p className="text-[10px] text-emerald-600 font-medium italic">Configure asset link in Flow View or via API mapping.</p>
                     </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProtocolStepBuilder;
