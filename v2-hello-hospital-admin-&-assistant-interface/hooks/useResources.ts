
import { useState, useCallback } from 'react';
import * as store from '../store';
import { Conversation, PatientStep, Protocol, DoctorAssignment, Patient, Clinic, Doctor } from '../types';

export const useResources = () => {
  const [clinics, setClinics] = useState<Clinic[]>(store.initialClinics);
  const [doctors, setDoctors] = useState<Doctor[]>(store.initialDoctors);
  const [protocols, setProtocols] = useState<Protocol[]>(store.initialProtocols);
  const [assignments, setAssignments] = useState<DoctorAssignment[]>(store.initialAssignments);
  const [patients, setPatients] = useState<Patient[]>(store.initialPatients);
  const [inbox, setInbox] = useState<Conversation[]>(store.initialInbox);
  const [loading, setLoading] = useState(false);

  const simulateLoading = useCallback(async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    setLoading(false);
  }, []);

  const updateResource = useCallback(async (resourceId: string, id: string, data: any) => {
    await simulateLoading();
    switch (resourceId) {
      case 'clinics': setClinics(prev => prev.map(i => i.id === id ? { ...i, ...data } : i)); break;
      case 'doctors': setDoctors(prev => prev.map(i => i.id === id ? { ...i, ...data } : i)); break;
      case 'protocols': setProtocols(prev => prev.map(i => i.id === id ? { ...i, ...data } : i)); break;
      case 'assignments': setAssignments(prev => prev.map(i => i.id === id ? { ...i, ...data } : i)); break;
      case 'patients': setPatients(prev => prev.map(i => i.id === id ? { ...i, ...data } : i)); break;
    }
  }, [simulateLoading]);

  const addResource = useCallback(async (resourceId: string, data: any) => {
    await simulateLoading();
    
    // CRITICAL FIX: Ensure empty IDs from forms don't override the generated ID
    const cleanData = { ...data };
    if (cleanData.id === '') delete cleanData.id;
    
    const newItem = { 
      id: Math.random().toString(36).substr(2, 9), 
      ...cleanData 
    };

    switch (resourceId) {
      case 'clinics': setClinics(prev => [...prev, newItem as Clinic]); break;
      case 'doctors': setDoctors(prev => [...prev, newItem as Doctor]); break;
      case 'protocols': setProtocols(prev => [...prev, newItem as Protocol]); break;
      case 'assignments': setAssignments(prev => [...prev, newItem as DoctorAssignment]); break;
      case 'patients': setPatients(prev => [...prev, newItem as Patient]); break;
    }
    return newItem;
  }, [simulateLoading]);

  const updatePatientProtocol = useCallback(async (patientId: string, steps: PatientStep[]) => {
    await simulateLoading();
    setPatients(prev => prev.map(p => p.id === patientId ? { ...p, protocolSteps: steps } : p));
  }, [simulateLoading]);

  const updateInbox = useCallback(async (conversationId: string, updates: Partial<Conversation>) => {
    await simulateLoading();
    setInbox(prev => prev.map(c => c.id === conversationId ? { ...c, ...updates } : c));
  }, [simulateLoading]);

  return {
    loading,
    clinics,
    doctors,
    protocols,
    assignments,
    patients,
    inbox,
    updateResource,
    addResource,
    updatePatientProtocol,
    updateInbox,
    setInbox
  };
};
