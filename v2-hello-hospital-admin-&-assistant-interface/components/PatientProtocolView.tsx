
import React, { useState, useMemo } from 'react';
import { PatientStep, PatientStepStatus, AssistantStepType, PersonalisationVariable } from '../types';
import Modal from './Modal';
import { useResources } from '../hooks/useResources';

interface PatientProtocolViewProps {
  patientId: string;
  patientName: string;
  doctorName: string;
  protocolName: string;
  startDate: string;
  consentObtained?: boolean;
  isPaused?: boolean;
  initialSteps: PatientStep[];
  onBack: () => void;
  onSave: (steps: PatientStep[], isPaused?: boolean) => void;
}

const STEP_TYPE_TEMPLATES: Record<AssistantStepType, { template: string; vars: PersonalisationVariable[] }> = {
  'Follow-up': {
    template: 'Hello {{PatientName}}, following up on your {{Wildcard_1}} at {{ClinicName}}. {{DoctorPhrasing}}\n\n---\n{{Signature}}',
    vars: ['PatientName', 'Wildcard_1']
  },
  'Reminder': {
    template: 'Reminder for {{PatientName}}: Your {{ScanName}} is scheduled for {{Date}}. {{DoctorPhrasing}}\n\n---\n{{Signature}}',
    vars: ['PatientName', 'ScanName', 'Date']
  },
  'Coordination': {
    template: 'Hi {{PatientName}}, this is {{ClinicName}} coordinating your care for {{Wildcard_1}}. {{DoctorPhrasing}}\n\n---\n{{Signature}}',
    vars: ['PatientName', 'Wildcard_1']
  }
};

const PatientProtocolView: React.FC<PatientProtocolViewProps> = ({ 
  patientId,
  patientName, 
  doctorName,
  protocolName, 
  startDate,
  consentObtained,
  isPaused: initialIsPaused = false,
  initialSteps, 
  onBack,
  onSave
}) => {
  const { clinics, doctors } = useResources();
  const [steps, setSteps] = useState<PatientStep[]>(initialSteps);
  const [isGlobalPaused, setIsGlobalPaused] = useState(initialIsPaused);
  const [isNewStepModalOpen, setIsNewStepModalOpen] = useState(false);
  const [personalisingStepId, setPersonalisingStepId] = useState<string | null>(null);

  const [newStepForm, setNewStepForm] = useState<{
    type: AssistantStepType;
    scheduledDate: string;
    variableOverrides: Record<string, string>;
  }>({
    type: 'Follow-up',
    scheduledDate: new Date().toISOString().split('T')[0],
    variableOverrides: { PatientName: patientName }
  });
  
  const patientDoctor = useMemo(() => doctors.find(d => d.name === doctorName), [doctors, doctorName]);
  const patientClinic = useMemo(() => clinics.find(c => c.name === (patientDoctor?.clinic || '')), [clinics, patientDoctor]);

  const systemValues: Record<string, string> = {
    PatientName: patientName,
    ClinicName: patientClinic?.defaultClinicName || 'Clinic',
    DoctorName: patientDoctor?.displayName || doctorName,
    DoctorPhrasing: patientDoctor?.doctorPhrasing || '',
    Signature: patientClinic?.messageSignature || ''
  };

  const resolveMessage = (template: string, overrides: Record<string, string> = {}, customWildcards: any[] = []) => {
    let resolved = template;
    const allValues = { ...systemValues, ...overrides };
    const templateVars = Array.from(template.matchAll(/\{\{([^}]+)\}\}/g)).map(m => m[1]);
    
    templateVars.forEach(key => {
      const val = allValues[key];
      const custom = (customWildcards || []).find(w => w.key === key);
      const label = custom ? custom.label : key;
      const displayVal = val && val.trim() !== '' ? val : `[MISSING: ${label}]`;
      resolved = resolved.replace(new RegExp(`{{${key}}}`, 'g'), displayVal);
    });
    
    return resolved;
  };

  const updateStep = (id: string, updates: Partial<PatientStep>) => {
    setSteps(prev => prev.map(s => {
      if (s.id === id) {
        const nextOverrides = { ...(s.variableOverrides || {}), ...(updates.variableOverrides || {}) };
        const nextTemplate = updates.templateMessage || s.templateMessage || '';
        const resolvedMessage = nextTemplate ? resolveMessage(nextTemplate, nextOverrides, s.customWildcards) : updates.message || s.message;

        return { 
          ...s, 
          ...updates, 
          variableOverrides: nextOverrides,
          message: resolvedMessage,
          updatedAt: new Date().toLocaleString()
        };
      }
      return s;
    }));
  };

  const handleToggleGlobalPause = () => {
    const nextState = !isGlobalPaused;
    if (nextState) {
      if (confirm('Safety Check: Pausing the protocol will stop ALL automated messages for this patient. Are you sure?')) {
        setIsGlobalPaused(true);
      }
    } else {
      setIsGlobalPaused(false);
    }
  };

  const handleRemoveStep = (id: string) => {
    if (confirm('Clinical Check: Are you sure you want to PERMANENTLY remove this care step from the patient\'s journey?')) {
      setSteps(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleToggleStepPause = (id: string) => {
    const step = steps.find(s => s.id === id);
    if (!step) return;
    updateStep(id, { isPaused: !step.isPaused });
  };

  const handleAddProtocolStep = () => {
    const templateData = STEP_TYPE_TEMPLATES[newStepForm.type];
    const newStep: PatientStep = {
      id: `asst-${Math.random().toString(36).substr(2, 9)}`,
      name: `${newStepForm.type}: ${newStepForm.variableOverrides.Wildcard_1 || newStepForm.variableOverrides.ScanName || 'New Step'}`,
      scheduledDate: newStepForm.scheduledDate,
      status: 'Pending',
      isAdhoc: true,
      assistantStepType: newStepForm.type,
      templateMessage: templateData.template,
      allowedVariables: templateData.vars,
      customWildcards: [{ key: 'Wildcard_1', label: 'Context Detail' }],
      variableOverrides: newStepForm.variableOverrides,
      message: resolveMessage(templateData.template, newStepForm.variableOverrides, [{ key: 'Wildcard_1', label: 'Context Detail' }]),
      updatedAt: new Date().toLocaleString()
    };

    setSteps(prev => [...prev, newStep].sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate)));
    setIsNewStepModalOpen(false);
  };

  const getStatusBadge = (step: PatientStep) => {
    if (step.isPaused) {
      return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-widest bg-amber-50 text-amber-700 border-amber-100">PAUSED</span>;
    }
    const base = "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-widest ";
    switch (step.status) {
      case 'Completed':
        return <span className={base + "bg-emerald-50 text-emerald-700 border-emerald-100"}>COMPLETED</span>;
      case 'Sent':
        return <span className={base + "bg-blue-50 text-blue-700 border-blue-100"}>SENT</span>;
      case 'Pending':
        return <span className={base + "bg-slate-100 text-slate-500 border-slate-200"}>PENDING</span>;
      default:
        return <span className={base + "bg-amber-50 text-amber-700 border-amber-100"}>{step.status}</span>;
    }
  };

  const personalisingStep = useMemo(() => steps.find(s => s.id === personalisingStepId), [steps, personalisingStepId]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-6">
          <button onClick={onBack} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <div>
            <div className="flex items-center space-x-3">
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{patientName}</h2>
              {isGlobalPaused && (
                <span className="px-3 py-1 bg-red-100 text-red-700 text-[10px] font-bold rounded-full border border-red-200 animate-pulse">PATHWAY PAUSED</span>
              )}
            </div>
            <p className="text-sm text-slate-500 font-medium">Protocol: {protocolName} • Enrolled: {startDate}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button 
            onClick={handleToggleGlobalPause}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border shadow-sm flex items-center ${
              isGlobalPaused 
                ? 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-700' 
                : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isGlobalPaused 
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              }
            </svg>
            {isGlobalPaused ? 'Resume Care' : 'Safety Pause'}
          </button>
          <button onClick={() => onSave(steps, isGlobalPaused)} className="px-6 py-2 bg-slate-900 text-white text-sm font-bold rounded-xl shadow-lg hover:bg-slate-800 transition-all">Save All Changes</button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Care Pathway Instance</h3>
          <button onClick={() => setIsNewStepModalOpen(true)} className="text-[11px] font-bold text-blue-600 hover:underline flex items-center">
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Insert Manual Step
          </button>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Care Step</th>
              <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Scheduled</th>
              <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Status</th>
              <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {steps.map((step) => (
              <tr key={step.id} className={`group hover:bg-slate-50/50 transition-colors ${step.isPaused || isGlobalPaused ? 'opacity-60 grayscale-[0.5]' : ''}`}>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800 text-sm">{step.name}</span>
                    <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5 bg-slate-50 px-2 py-1 rounded border border-slate-100 w-fit max-w-xs">
                      {step.message || 'No content...'}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-xs font-bold text-slate-600 uppercase tracking-wider">{step.scheduledDate}</td>
                <td className="px-6 py-4 text-center">{getStatusBadge(step)}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!['Completed', 'Sent'].includes(step.status) && (
                      <>
                        <button 
                          onClick={() => setPersonalisingStepId(step.id)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Personalise"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button 
                          onClick={() => handleToggleStepPause(step.id)}
                          className={`p-1.5 rounded-lg transition-colors ${step.isPaused ? 'text-emerald-600 hover:bg-emerald-50' : 'text-amber-600 hover:bg-amber-50'}`}
                          title={step.isPaused ? 'Resume' : 'Pause'}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            {step.isPaused 
                              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            }
                          </svg>
                        </button>
                        <button 
                          onClick={() => handleRemoveStep(step.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {steps.length === 0 && (
              <tr>
                <td colSpan={4} className="p-12 text-center text-slate-400 italic text-sm">No care steps scheduled for this patient.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* AD-HOC STEP MODAL */}
      <Modal isOpen={isNewStepModalOpen} onClose={() => setIsNewStepModalOpen(false)} title="Insert Manual Care Step">
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Communication Type</label>
              <select 
                value={newStepForm.type} 
                onChange={(e) => setNewStepForm({ ...newStepForm, type: e.target.value as AssistantStepType })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              >
                <option value="Follow-up">Follow-up</option>
                <option value="Reminder">Appointment Reminder</option>
                <option value="Coordination">Care Coordination</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Scheduled Date</label>
              <input 
                type="date" 
                value={newStepForm.scheduledDate} 
                onChange={(e) => setNewStepForm({ ...newStepForm, scheduledDate: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
            </div>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
             <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Context & Overrides</label>
             <div className="space-y-4">
               {STEP_TYPE_TEMPLATES[newStepForm.type].vars.map(v => v !== 'PatientName' && (
                 <div key={v}>
                   <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">{v.replace('Wildcard_1', 'Detail')}</label>
                   <input 
                    type="text" 
                    value={newStepForm.variableOverrides[v] || ''} 
                    onChange={(e) => setNewStepForm({ ...newStepForm, variableOverrides: { ...newStepForm.variableOverrides, [v]: e.target.value }})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm"
                   />
                 </div>
               ))}
             </div>
          </div>
          <div className="flex justify-end space-x-3">
            <button onClick={() => setIsNewStepModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-600">Cancel</button>
            <button onClick={handleAddProtocolStep} className="px-6 py-2 bg-blue-600 text-white text-sm font-bold rounded-xl">Add to Pathway</button>
          </div>
        </div>
      </Modal>

      {/* PERSONALISATION MODAL */}
      <Modal isOpen={!!personalisingStepId} onClose={() => setPersonalisingStepId(null)} title="Finalize Care Instruction">
        {personalisingStep && (
          <div className="space-y-6">
            <div className="p-4 bg-blue-50/30 rounded-2xl border border-blue-100">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Live Preview</span>
              <p className="text-sm text-slate-700 font-medium leading-relaxed mt-2 whitespace-pre-wrap">{personalisingStep.message}</p>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {personalisingStep.allowedVariables?.map(variable => {
                const custom = (personalisingStep.customWildcards || []).find(w => w.key === variable);
                const label = custom ? custom.label : variable;
                return (
                  <div key={variable}>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">{label}</label>
                    <input 
                      type="text" 
                      value={personalisingStep.variableOverrides?.[variable] || ''} 
                      onChange={(e) => updateStep(personalisingStep.id, { variableOverrides: { [variable]: e.target.value } })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                      placeholder={`Enter ${label}...`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end">
              <button onClick={() => setPersonalisingStepId(null)} className="px-8 py-2 bg-slate-900 text-white text-sm font-bold rounded-xl shadow-lg">Confirm Instruction</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PatientProtocolView;
