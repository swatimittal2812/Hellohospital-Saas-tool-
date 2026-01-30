
import React, { useState, useMemo, useEffect } from 'react';
import { Protocol, PatientStep } from '../types';

export interface PatientFormData {
  id?: string;
  name: string;
  phone: string;
  doctorId: string;
  doctorName: string;
  protocolId: string;
  protocolName: string;
  startDate: string;
  consentObtained: boolean;
  status: 'Active' | 'Completed';
  protocolSteps: PatientStep[];
}

interface PatientFormProps {
  initialData?: PatientFormData;
  doctors: { id: string; name: string }[];
  protocols: Protocol[];
  assignments: { doctorId: string; protocolIds: string[] }[];
  onSubmit: (data: PatientFormData) => void;
  onCancel: () => void;
}

const PatientForm: React.FC<PatientFormProps> = ({ initialData, doctors, protocols, assignments, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<PatientFormData>(
    initialData || {
      name: '',
      phone: '',
      doctorId: '',
      doctorName: '',
      protocolId: '',
      protocolName: '',
      startDate: new Date().toISOString().split('T')[0],
      consentObtained: false,
      status: 'Active',
      protocolSteps: []
    }
  );

  const [errors, setErrors] = useState<{ name?: string; phone?: string; doctor?: string; protocol?: string }>({});

  const availableProtocolIds = useMemo(() => {
    const assignment = assignments.find(a => a.doctorId === formData.doctorId);
    return assignment ? assignment.protocolIds : [];
  }, [formData.doctorId, assignments]);

  const filteredProtocols = useMemo(() => {
    return protocols.filter(p => availableProtocolIds.includes(p.id));
  }, [protocols, availableProtocolIds]);

  // AUTOMATIC STEP HYDRATION LOGIC
  useEffect(() => {
    if (formData.protocolId && !initialData) {
      const selectedProtocol = protocols.find(p => p.id === formData.protocolId);
      if (selectedProtocol) {
        // Map Protocol Templates to Patient Instance Steps
        const hydratedSteps: PatientStep[] = selectedProtocol.steps.map(step => {
          // Fix: Logic for calculating dates based on ProtocolStep delay properties
          let scheduledDate = formData.startDate;
          if (step.delayValue > 0) {
            const start = new Date(formData.startDate);
            const val = step.delayValue;
            if (step.delayUnit === 'Weeks') start.setDate(start.getDate() + (val * 7));
            else if (step.delayUnit === 'Months') start.setMonth(start.getMonth() + val);
            else if (step.delayUnit === 'Days') start.setDate(start.getDate() + val);
            // Minutes and Hours are ignored for simple day-based scheduling
            scheduledDate = start.toISOString().split('T')[0];
          }

          return {
            id: `ps-${Math.random().toString(36).substr(2, 9)}`,
            name: step.name,
            scheduledDate,
            status: 'Pending',
            templateMessage: step.messageTemplate,
            allowedVariables: step.allowedVariables,
            customWildcards: step.customWildcards,
            variableOverrides: { PatientName: formData.name },
            // Initial placeholder message
            message: step.messageTemplate.replace(/{{PatientName}}/g, formData.name)
          };
        });
        setFormData(prev => ({ ...prev, protocolSteps: hydratedSteps }));
      }
    }
  }, [formData.protocolId, formData.startDate, formData.name, protocols, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Patient name is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.doctorId) newErrors.doctor = 'Please select a doctor';
    if (!formData.protocolId) newErrors.protocol = 'Please assign a protocol';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (!formData.consentObtained) {
      alert('Patient consent is mandatory before saving.');
      return;
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Full Patient Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className={`w-full px-4 py-2 rounded-lg border text-sm outline-none transition-all ${
              errors.name ? 'border-red-300 bg-red-50 focus:ring-red-100' : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
            }`}
            placeholder="John Doe"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Phone Number
          </label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500"
            placeholder="+1 (555) 000-0000"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Active' | 'Completed' })}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm outline-none"
          >
            <option value="Active">Active Care</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="col-span-2 p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-4">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200 pb-2">Care Mapping</h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                Assigned Doctor
              </label>
              <select
                value={formData.doctorId}
                onChange={(e) => {
                  const doc = doctors.find(d => d.id === e.target.value);
                  setFormData({ 
                    ...formData, 
                    doctorId: e.target.value, 
                    doctorName: doc?.name || '',
                    protocolId: '',
                    protocolName: '',
                    protocolSteps: []
                  });
                }}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm outline-none"
              >
                <option value="">Select Provider...</option>
                {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                Enroll in Protocol
              </label>
              <select
                value={formData.protocolId}
                disabled={!formData.doctorId}
                onChange={(e) => {
                  const prot = filteredProtocols.find(p => p.id === e.target.value);
                  setFormData({ ...formData, protocolId: e.target.value, protocolName: prot?.name || '' });
                }}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm outline-none"
              >
                <option value="">{formData.doctorId ? 'Choose Protocol...' : 'Select Doctor First'}</option>
                {filteredProtocols.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              Start Date / LMP
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm outline-none"
            />
          </div>

          {formData.protocolSteps.length > 0 && (
            <div className="mt-2 p-3 bg-blue-50/50 rounded-lg border border-blue-100">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Enrollment Preview</span>
              <p className="text-[11px] text-slate-600 mt-1 font-medium">
                Enrolling will automatically schedule <strong>{formData.protocolSteps.length} care steps</strong> for this patient.
              </p>
            </div>
          )}
        </div>

        <div className="col-span-2">
          <label className="flex items-center p-3 border border-slate-200 rounded-lg bg-white cursor-pointer">
            <input
              type="checkbox"
              checked={formData.consentObtained}
              onChange={(e) => setFormData({ ...formData, consentObtained: e.target.checked })}
              className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
            />
            <div className="ml-3">
              <span className="block text-sm font-bold text-slate-800">Consent Obtained</span>
              <span className="block text-xs text-slate-500">I confirm that the patient has provided informed consent to be enrolled.</span>
            </div>
          </label>
        </div>
      </div>

      <div className="pt-6 flex items-center justify-end space-x-3 border-t border-slate-100">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-semibold text-slate-600">Cancel</button>
        <button
          type="submit"
          disabled={!formData.consentObtained}
          className={`px-6 py-2 text-sm font-bold text-white rounded-lg shadow-lg ${
            formData.consentObtained ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-100' : 'bg-slate-300 cursor-not-allowed'
          }`}
        >
          Enroll Patient
        </button>
      </div>
    </form>
  );
};

export default PatientForm;
