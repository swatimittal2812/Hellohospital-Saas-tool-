
import React, { useState, useMemo, useEffect } from 'react';
import { ResourceSchema, PatientStep, DoctorAssignment } from '../types';
import Modal from './Modal';
import RegistryTable from './RegistryTable';

// Form Components
import ClinicForm from './ClinicForm';
import DoctorForm from './DoctorForm';
import ProtocolForm from './ProtocolForm';
import MappingForm from './MappingForm';
import PatientForm from './PatientForm';

// Feature Components
import PatientProtocolView from './PatientProtocolView';
import ProtocolStepsEditor from './ProtocolStepsEditor';
import InboxView from './InboxView';
import DoctorProtocolAssignment from './DoctorProtocolAssignment';

interface ResourceViewProps {
  schema: ResourceSchema;
  onNavigate?: (id: string) => void;
  resources: any; // useResources return type
}

const ResourceView: React.FC<ResourceViewProps> = ({ schema, onNavigate, resources }) => {
  const {
    loading,
    updateResource,
    addResource,
    clinics,
    doctors,
    protocols,
    assignments,
    patients,
    inbox
  } = resources;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [viewingProtocolPatient, setViewingProtocolPatient] = useState<any>(null);
  const [selectedMappingDoctorId, setSelectedMappingDoctorId] = useState<string | null>(null);

  const currentData = useMemo(() => {
    switch (schema.id) {
      case 'clinics': return clinics;
      case 'doctors': return doctors;
      case 'protocols': return protocols;
      case 'assignments': return assignments;
      case 'patients': return patients;
      case 'inbox': return inbox;
      default: return [];
    }
  }, [schema.id, clinics, doctors, protocols, assignments, patients, inbox]);

  // Transform flat assignments array to the Record format required by DoctorProtocolAssignment component
  const mappingRecord = useMemo(() => {
    const record: Record<string, { protocolId: string; isEnabled: boolean }[]> = {};
    assignments.forEach((a: DoctorAssignment) => {
      record[a.doctorId] = a.protocolIds.map(pid => ({ protocolId: pid, isEnabled: true }));
    });
    return record;
  }, [assignments]);

  const handleAction = async (id: string, type: string) => {
    if (confirm(`Are you sure you want to ${type.toLowerCase()} this resource?`)) {
      const status = type === 'Archive' ? 'Archived' : type === 'Discharge' ? 'Completed' : 'Inactive';
      await updateResource(schema.id, id, { status });
    }
  };

  const handleFormSubmit = async (data: any) => {
    if (editingItem) {
      await updateResource(schema.id, editingItem.id, data);
    } else {
      await addResource(schema.id, data);
    }
    setIsModalOpen(false);
  };

  const handleSaveAssignments = async (doctorId: string, mappings: { protocolId: string; isEnabled: boolean }[]) => {
    const existingAssignment = assignments.find((a: DoctorAssignment) => a.doctorId === doctorId);
    const protocolIds = mappings.filter(m => m.isEnabled).map(m => m.protocolId);
    
    if (existingAssignment) {
      await updateResource('assignments', existingAssignment.id, { protocolIds });
    } else {
      const doctor = doctors.find((d: any) => d.id === doctorId);
      await addResource('assignments', {
        doctorId,
        doctorName: doctor?.name || 'Unknown',
        protocolIds,
        status: 'Active'
      });
    }
  };

  if (schema.id === 'doctor-protocols') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{schema.title}</h2>
          <p className="text-sm text-slate-500 mt-1">Assign Clinical Protocols to your medical staff.</p>
        </div>
        <DoctorProtocolAssignment 
          doctors={doctors}
          protocols={protocols}
          initialAssignments={mappingRecord}
          onSave={handleSaveAssignments}
          preselectedDoctorId={selectedMappingDoctorId}
        />
      </div>
    );
  }

  if (schema.id === 'inbox') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{schema.title}</h2>
          <p className="text-sm text-slate-500 mt-1">Review human-in-the-loop patient communications.</p>
        </div>
        <InboxView 
          conversations={inbox} 
          patients={patients}
          onUpdateConversation={resources.updateInbox}
        />
      </div>
    );
  }

  if (viewingProtocolPatient) {
    return (
      <PatientProtocolView 
        patientId={viewingProtocolPatient.id}
        patientName={viewingProtocolPatient.name}
        doctorName={viewingProtocolPatient.doctorName}
        protocolName={viewingProtocolPatient.protocolName}
        startDate={viewingProtocolPatient.startDate}
        consentObtained={viewingProtocolPatient.consentObtained}
        isPaused={viewingProtocolPatient.isPaused}
        initialSteps={viewingProtocolPatient.protocolSteps || []}
        onBack={() => setViewingProtocolPatient(null)}
        onSave={async (steps, isPaused) => {
          await updateResource('patients', viewingProtocolPatient.id, { protocolSteps: steps, isPaused });
          setViewingProtocolPatient(null);
        }}
      />
    );
  }

  return (
    <div className={`space-y-6 transition-opacity duration-200 ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{schema.title}</h2>
          <p className="text-sm text-slate-500 mt-1">Manage hospital registry records and clinical workflows.</p>
        </div>
        <button 
          onClick={() => { setEditingItem(null); setIsModalOpen(true); }}
          className="inline-flex items-center px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-100 transition-all transform active:scale-95"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add New {schema.id.slice(0, -1)}
        </button>
      </div>

      <RegistryTable 
        schema={schema} 
        data={currentData} 
        onEdit={(item) => { setEditingItem(item); setIsModalOpen(true); }}
        onAction={handleAction}
        onViewProtocol={setViewingProtocolPatient}
        onAssignProtocols={(id) => { setSelectedMappingDoctorId(id); onNavigate?.('doctor-protocols'); }}
      />

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={`${editingItem ? 'Edit' : 'Add New'} ${schema.title.split(' ')[0]}`}
      >
        {schema.id === 'patients' && <PatientForm initialData={editingItem} doctors={doctors} protocols={protocols} assignments={assignments} onSubmit={handleFormSubmit} onCancel={() => setIsModalOpen(false)} />}
        {schema.id === 'clinics' && <ClinicForm initialData={editingItem} onSubmit={handleFormSubmit} onCancel={() => setIsModalOpen(false)} />}
        {schema.id === 'doctors' && <DoctorForm initialData={editingItem} clinics={clinics.map((c: any) => c.name)} onSubmit={handleFormSubmit} onCancel={() => setIsModalOpen(false)} />}
        {schema.id === 'protocols' && <ProtocolForm initialData={editingItem} onSubmit={handleFormSubmit} onCancel={() => setIsModalOpen(false)} />}
      </Modal>
    </div>
  );
};

export default ResourceView;
