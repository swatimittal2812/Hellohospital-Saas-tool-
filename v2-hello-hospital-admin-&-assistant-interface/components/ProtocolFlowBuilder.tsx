
import React, { useState } from 'react';
import { ProtocolStep, MessageComponentType, TriggerIntent, OffsetUnit } from '../types';

interface ProtocolFlowBuilderProps {
  steps: ProtocolStep[];
  onChange: (steps: ProtocolStep[]) => void;
  triggerIntent: TriggerIntent;
  triggerKeyword?: string;
  onTriggerChange: (intent: TriggerIntent, keyword?: string) => void;
}

const ProtocolFlowBuilder: React.FC<ProtocolFlowBuilderProps> = ({ 
  steps, 
  onChange, 
  triggerIntent, 
  triggerKeyword,
  onTriggerChange
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const addStep = (componentType: MessageComponentType) => {
    const newStep: ProtocolStep = {
      id: `step-${Date.now()}`,
      name: `Step ${steps.length + 1}: ${componentType}`,
      componentType,
      messageTemplate: '',
      channel: 'WhatsApp',
      type: 'Mandatory',
      status: 'Active',
      isApproved: false,
      delayValue: 0,
      delayUnit: 'Days',
      allowedVariables: ['PatientName'],
      buttons: componentType === 'Interactive buttons' ? [{ id: '1', label: 'Book' }] : [],
      listRows: componentType === 'Interactive list' ? [{ id: '1', title: 'Option 1' }] : [],
      listButtonLabel: componentType === 'Interactive list' ? 'Select Option' : undefined
    };
    onChange([...steps, newStep]);
    setSelectedNodeId(newStep.id);
  };

  const updateStep = (id: string, updates: Partial<ProtocolStep>) => {
    onChange(steps.map(s => s.id === id ? { ...s, ...updates, updatedAt: new Date().toLocaleString() } : s));
  };

  const deleteStep = (id: string) => {
    if (confirm('Clinical Safety: Deleting this node will break the sequence. Proceed?')) {
      onChange(steps.filter(s => s.id !== id));
      setSelectedNodeId(null);
    }
  };

  const selectedStep = steps.find(s => s.id === selectedNodeId);

  return (
    <div className="flex h-[80vh] bg-slate-50 border border-slate-200 rounded-3xl overflow-hidden shadow-2xl relative">
      {/* COMPONENT PALETTE (Sidebar Left) */}
      <div className="w-72 bg-white border-r border-slate-200 flex flex-col z-20 shadow-lg">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Message Templates</h5>
          <p className="text-[10px] text-slate-500 mt-1">Drag or click to append nodes</p>
        </div>
        <div className="flex-1 p-5 space-y-4 overflow-y-auto">
          {(['Simple text', 'Media files', 'Interactive buttons', 'Interactive list'] as MessageComponentType[]).map(type => (
            <button
              key={type}
              onClick={() => addStep(type)}
              className="w-full flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-white hover:border-blue-400 hover:shadow-md transition-all group active:scale-95"
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 text-slate-400 group-hover:text-blue-600 transition-colors shadow-sm">
                  {type === 'Simple text' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" /></svg>}
                  {type === 'Media files' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                  {type === 'Interactive buttons' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                  {type === 'Interactive list' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>}
                </div>
                <div className="text-left">
                   <p className="text-xs font-bold text-slate-800">{type}</p>
                   <p className="text-[9px] text-slate-400 font-medium">WhatsApp Compatible</p>
                </div>
              </div>
              <svg className="w-4 h-4 text-slate-200 group-hover:text-blue-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
            </button>
          ))}
        </div>
      </div>

      {/* FLOW CANVAS (Wide view) */}
      <div className="flex-1 relative overflow-auto bg-slate-100/30 scroll-smooth">
        {/* Background Grid */}
        <div className="absolute inset-0 z-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:32px_32px] opacity-20"></div>

        <div className="relative p-20 min-w-[3000px] flex items-start space-x-32">
          
          {/* TRIGGER NODE */}
          <div className="flex flex-col items-center flex-shrink-0">
            <div className="bg-white border-2 border-slate-900 rounded-3xl p-6 w-80 shadow-[0_20px_50px_rgba(0,0,0,0.1)] relative z-20">
              <div className="flex items-center space-x-3 mb-5 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Entry Point</p>
                  <p className="text-sm font-bold text-slate-900">Protocol Trigger</p>
                </div>
              </div>
              <div className="space-y-4">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Trigger Intent</label>
                <select 
                  value={triggerIntent}
                  onChange={(e) => onTriggerChange(e.target.value as TriggerIntent, triggerKeyword)}
                  className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-100"
                >
                  <option value="New Contact">New contact</option>
                  <option value="appointment">appointment → Triage Flow</option>
                  <option value="timing">timing / availability → Schedule Flow</option>
                  <option value="doctor">doctor / specialist → Selection Flow</option>
                  <option value="location">location / address → Mapping Flow</option>
                  <option value="fees">fees / charges → Pricing Flow</option>
                  <option value="emergency">emergency → Human Escalation</option>
                  <option value="Custom Keyword">Custom Keyword</option>
                </select>
                {triggerIntent === 'Custom Keyword' && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <input 
                      type="text"
                      value={triggerKeyword}
                      onChange={(e) => onTriggerChange(triggerIntent, e.target.value)}
                      placeholder="e.g. hello, lab, report..."
                      className="w-full text-xs border border-slate-200 rounded-xl px-4 py-3 bg-white"
                    />
                  </div>
                )}
              </div>
              
              {/* Connector Line to first step */}
              {steps.length > 0 && (
                <div className="absolute top-1/2 -right-32 w-32 h-0.5 bg-slate-300 z-10">
                  <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-3 h-3 bg-slate-300 rounded-full"></div>
                </div>
              )}
            </div>
          </div>

          {/* STEP NODES RECURSIVE LIST */}
          {steps.map((step, idx) => (
            <div key={step.id} className="relative flex items-center flex-shrink-0">
              <div 
                onClick={() => setSelectedNodeId(step.id)}
                className={`bg-white border-2 rounded-3xl p-6 w-80 shadow-2xl cursor-pointer transition-all hover:translate-y-[-4px] relative z-20 ${
                  selectedNodeId === step.id ? 'border-blue-600 ring-[12px] ring-blue-50' : 
                  step.isApproved ? 'border-emerald-500 shadow-emerald-100' : 'border-slate-200'
                } ${!step.messageTemplate && 'border-red-300 ring-8 ring-red-50'}`}
              >
                {/* Status Badges */}
                <div className="flex items-center justify-between mb-5">
                   <span className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest border ${
                     step.isApproved ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                   }`}>
                     {step.componentType}
                   </span>
                   {step.isApproved && (
                     <div className="flex items-center text-emerald-600 text-[10px] font-bold">
                       <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                       APPROVED
                     </div>
                   )}
                </div>

                {/* Message Body Preview */}
                <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 mb-5 min-h-[100px] flex flex-col justify-center">
                  <p className="text-[12px] text-slate-700 font-medium leading-relaxed italic line-clamp-4">
                    {step.messageTemplate || "⚠️ Please fill all required fields in config panel."}
                  </p>
                  {step.componentType === 'Media files' && (
                    <div className="mt-3 h-20 bg-slate-200 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-300 relative overflow-hidden group/media">
                      {step.mediaUrl ? (
                        <div className="absolute inset-0 bg-slate-900 flex items-center justify-center text-white text-[10px] font-bold">ASSET LOADED</div>
                      ) : (
                         <div className="text-center text-slate-400">
                           <svg className="w-6 h-6 mx-auto mb-1 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                           <p className="text-[9px] uppercase font-bold tracking-tighter">Click to link asset</p>
                         </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Interactive Elements Preview */}
                {(step.buttons || step.listRows) && (
                  <div className="space-y-2 border-t border-slate-100 pt-4">
                    {step.componentType === 'Interactive buttons' && (
                      <div className="flex flex-wrap gap-2">
                        {step.buttons?.map(b => (
                          <span key={b.id} className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-bold border border-blue-100 shadow-sm">{b.label}</span>
                        ))}
                      </div>
                    )}
                    {step.componentType === 'Interactive list' && (
                      <div className="bg-slate-100 p-2 rounded-xl text-center">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{step.listButtonLabel || 'Select Option'}</span>
                        <div className="mt-1 space-y-1">
                          {step.listRows?.map(r => (
                            <div key={r.id} className="bg-white px-2 py-1 rounded-md text-[9px] text-slate-400 border border-slate-200">{r.title}</div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Connector Line to next step + Delay Bubble */}
                {idx < steps.length - 1 && (
                  <div className="absolute top-1/2 -right-32 w-32 h-0.5 bg-slate-300 z-10">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                       <div className="bg-slate-900 text-white text-[10px] px-3 py-1.5 rounded-full font-bold shadow-xl border border-white/20 whitespace-nowrap">
                         Wait {step.delayValue || 0} {step.delayUnit}
                       </div>
                       <svg className="w-3 h-3 text-slate-300 mt-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* FINAL END NODE */}
          <div className="flex flex-col items-center flex-shrink-0 opacity-40">
            <div className="w-16 h-16 rounded-full border-4 border-dashed border-slate-300 flex items-center justify-center text-slate-300">
               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </div>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">Flow Terminal</p>
          </div>
        </div>
      </div>

      {/* CONFIGURATION DRAWER (Right Side) */}
      <div className={`w-[450px] bg-white border-l border-slate-200 p-8 overflow-y-auto transition-transform duration-500 ease-in-out z-30 shadow-2xl ${selectedNodeId ? 'translate-x-0' : 'translate-x-full absolute right-0'}`}>
        {selectedStep ? (
          <div className="space-y-8 pb-10">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <h4 className="text-lg font-bold text-slate-900">{selectedStep.componentType} Settings</h4>
                <p className="text-xs text-slate-400 mt-0.5 font-medium">Node ID: {selectedStep.id}</p>
              </div>
              <button onClick={() => setSelectedNodeId(null)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-all hover:text-slate-900">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            {/* MESSAGE TEMPLATE EDITOR */}
            <div className="space-y-3">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Main Message Body (Assistant Accessible)</label>
              <textarea 
                value={selectedStep.messageTemplate}
                onChange={(e) => updateStep(selectedStep.id, { messageTemplate: e.target.value })}
                rows={6}
                className="w-full text-sm font-medium border border-slate-200 rounded-2xl p-5 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all outline-none resize-none bg-slate-50/30 shadow-inner"
                placeholder="Hi {{PatientName}}, your appointment with {{DoctorName}} is confirmed..."
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {['PatientName', 'DoctorName', 'ClinicName', 'Signature'].map(v => (
                  <button 
                    key={v}
                    onClick={() => updateStep(selectedStep.id, { messageTemplate: selectedStep.messageTemplate + ` {{${v}}}` })}
                    className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-500 hover:border-blue-400 hover:text-blue-600 transition-all shadow-sm"
                  >
                    + {v}
                  </button>
                ))}
              </div>
            </div>

            {/* MEDIA ASSETS CONFIG */}
            {selectedStep.componentType === 'Media files' && (
              <div className="space-y-4">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Clinical Media Upload</label>
                <div className="border-3 border-dashed border-slate-200 rounded-3xl p-10 flex flex-col items-center justify-center bg-slate-50/50 hover:bg-slate-100/80 transition-all cursor-pointer group/upload">
                   <div className="w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center mb-4 group-hover/upload:scale-110 transition-transform">
                     <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                   </div>
                   <p className="text-[12px] font-bold text-slate-700 uppercase tracking-tighter">Click to link clinical image/video</p>
                   <p className="text-[10px] text-slate-400 mt-1">Supports MP4, JPG, PDF (Locked for Admin)</p>
                </div>
              </div>
            )}

            {/* DELAY LOGIC (Workflow Wait Time) */}
            <div className="bg-slate-900 rounded-[2rem] p-6 text-white shadow-2xl relative overflow-hidden">
              <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>
              <label className="block text-[11px] font-bold text-blue-400 uppercase tracking-widest mb-4 flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Post-Message Delay (Wait Time)
              </label>
              <div className="flex space-x-3">
                <input 
                  type="number" 
                  value={selectedStep.delayValue}
                  onChange={(e) => updateStep(selectedStep.id, { delayValue: parseInt(e.target.value) || 0 })}
                  className="w-24 text-lg font-bold bg-white/10 border border-white/20 rounded-2xl px-5 py-3 outline-none focus:ring-2 focus:ring-blue-400 transition-all text-white placeholder:text-white/30"
                  placeholder="0"
                />
                <select 
                  value={selectedStep.delayUnit}
                  onChange={(e) => updateStep(selectedStep.id, { delayUnit: e.target.value as OffsetUnit })}
                  className="flex-1 text-sm font-bold bg-white/10 border border-white/20 rounded-2xl px-5 py-3 outline-none focus:ring-2 focus:ring-blue-400 transition-all text-white cursor-pointer"
                >
                  <option className="bg-slate-900" value="Minutes">Minutes</option>
                  <option className="bg-slate-900" value="Hours">Hours</option>
                  <option className="bg-slate-900" value="Days">Days</option>
                  <option className="bg-slate-900" value="Weeks">Weeks</option>
                </select>
              </div>
              <p className="text-[10px] text-white/40 mt-3 italic leading-relaxed">
                * This delay begins immediately after the message above is successfully delivered via WhatsApp.
              </p>
            </div>

            {/* INTERACTIVE BUTTON CONFIG */}
            {selectedStep.componentType === 'Interactive buttons' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reply Buttons (Max 3)</label>
                  <button 
                    onClick={() => {
                      if ((selectedStep.buttons?.length || 0) < 3) {
                        updateStep(selectedStep.id, { buttons: [...(selectedStep.buttons || []), { id: `${Date.now()}`, label: 'New Option' }] });
                      }
                    }}
                    className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    + Add New
                  </button>
                </div>
                {selectedStep.buttons?.map((btn, i) => (
                  <div key={btn.id} className="flex items-center space-x-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 animate-in slide-in-from-right-4 duration-300">
                    <span className="text-[10px] font-bold text-slate-400 bg-white w-6 h-6 rounded flex items-center justify-center border border-slate-100">{i+1}</span>
                    <input 
                      type="text" 
                      value={btn.label}
                      onChange={(e) => {
                        const next = [...(selectedStep.buttons || [])];
                        next[i].label = e.target.value;
                        updateStep(selectedStep.id, { buttons: next });
                      }}
                      className="flex-1 text-xs font-bold border-none bg-transparent outline-none focus:ring-0"
                      placeholder="Button Label (Max 20 chars)"
                      maxLength={20}
                    />
                    <button 
                      onClick={() => updateStep(selectedStep.id, { buttons: selectedStep.buttons?.filter(b => b.id !== btn.id) })}
                      className="text-slate-300 hover:text-red-500 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* ACTION FOOTER */}
            <div className="pt-6 border-t border-slate-100 space-y-4">
              <button 
                onClick={() => updateStep(selectedStep.id, { isApproved: !selectedStep.isApproved })}
                className={`w-full py-5 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all shadow-xl flex items-center justify-center space-x-3 ${
                  selectedStep.isApproved 
                    ? 'bg-slate-100 text-slate-500 hover:bg-slate-200' 
                    : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span>{selectedStep.isApproved ? 'Revoke Approval' : 'Send for Clinical Approval'}</span>
              </button>
              <button 
                onClick={() => deleteStep(selectedStep.id)}
                className="w-full py-4 bg-white text-red-500 border border-red-100 text-[10px] font-bold uppercase tracking-widest rounded-2xl hover:bg-red-50 transition-all active:scale-95"
              >
                Permanently Remove Node
              </button>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-12 text-slate-300 italic">
             <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <svg className="w-10 h-10 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
             </div>
             <p className="text-sm font-medium">Select a node on the canvas to configure its clinical parameters and WhatsApp interactive components.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProtocolFlowBuilder;
