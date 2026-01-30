
import React, { useState } from 'react';
import { ProtocolStep } from '../types';
import ProtocolStepBuilder from './ProtocolStepBuilder';

interface ProtocolStepsEditorProps {
  protocolName: string;
  initialSteps: ProtocolStep[];
  onBack: () => void;
  onSave: (steps: ProtocolStep[]) => void;
}

const ProtocolStepsEditor: React.FC<ProtocolStepsEditorProps> = ({ 
  protocolName, 
  initialSteps, 
  onBack, 
  onSave 
}) => {
  const [steps, setSteps] = useState<ProtocolStep[]>(initialSteps);

  const handleSave = () => {
    onSave(steps);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      {/* Header Area */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-6">
        <div className="flex items-center space-x-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500"
            title="Return to Registry"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Protocol Management</span>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{protocolName}</h2>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={onBack}
            className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Discard
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2 bg-blue-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
          >
            Save Sequence
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h3 className="text-lg font-bold text-slate-800">Care Pathway Steps</h3>
            <p className="text-sm text-slate-500 mt-1">Configure the automated communication sequence for patients enrolled in this protocol.</p>
          </div>
          
          <ProtocolStepBuilder 
            steps={steps} 
            onChange={setSteps} 
          />
        </div>
      </div>

      {/* Safety/Audit Reassurance Banner */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start space-x-3 max-w-4xl mx-auto">
        <svg className="w-5 h-5 text-slate-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div className="text-[11px] text-slate-500 leading-relaxed">
          <strong>Protocol Configuration Policy:</strong> Changes to this template will only affect <strong>new</strong> patient enrollments. Patients currently active in this protocol will maintain their existing scheduled pathway unless manually overridden in their individual profile.
        </div>
      </div>
    </div>
  );
};

export default ProtocolStepsEditor;
