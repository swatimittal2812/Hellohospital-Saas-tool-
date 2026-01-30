
import { Conversation, PatientStep, ProtocolStep, Clinic, Doctor, Protocol, DoctorAssignment, Patient } from './types';

/**
 * CLINICAL KNOWLEDGE BASE (Simulated PDF Content)
 * In a production environment, this data is extracted via OCR/NLP 
 * from the uploaded hospital manuals and stored as the "Ground Truth".
 */
export const clinicalKnowledge = {
  clinics: [
    { 
      id: '1', 
      name: 'Downtown Medical Center', 
      location: '123 Health Ave, Suite 200, Downtown', 
      timings: 'Mon-Fri: 8am-8pm, Sat: 9am-2pm',
      services: ['Obstetrics', 'Gynecology', 'Radiology', 'Pathology'],
      fees: 'Consultation: $150, Specialist: $250',
      availableSlots: ['Monday 10:00 AM', 'Tuesday 02:00 PM', 'Wednesday 09:00 AM']
    },
    { 
      id: '3', 
      name: 'General Clinic', 
      location: '456 Wellness Blvd, North Wing', 
      timings: 'Mon-Sun: 24/7 (Emergency), Regular: 9am-5pm',
      services: ['Internal Medicine', 'General Surgery', 'Diagnostics'],
      fees: 'General: $80, Emergency: $200'
    }
  ],
  doctors: [
    { id: 'd1', name: 'Dr. Sarah Wilson', specialty: 'Obstetrics & Gynecology', timings: 'Tue/Thu: 9am-1pm', fees: '$250' },
    { id: 'd2', name: 'Dr. Michael Chen', specialty: 'Internal Medicine', timings: 'Mon-Wed: 2pm-6pm', fees: '$180' },
    { id: 'd3', name: 'Dr. Emily Blunt', specialty: 'Radiology', timings: 'Fri: 10am-4pm', fees: '$200' }
  ],
  triage: {
    emergency: ["bleeding", "severe pain", "swelling", "cramp", "unconscious", "emergency", "urgent", "hurt", "dying"],
    handoff: ["confused", "speak to human", "agent", "assistant"]
  }
};

// INITIAL APP STATE
export const initialClinics: Clinic[] = [
  { id: '1', name: 'Downtown Medical Center', defaultClinicName: 'DMC Maternity', messageSignature: 'DMC Obstetric Team', status: 'Active' },
  { id: '3', name: 'General Clinic', defaultClinicName: 'General Medical', messageSignature: 'General Med Admin', status: 'Active' },
];

export const initialDoctors: Doctor[] = [
  { id: 'd1', name: 'Dr. Sarah Wilson', displayName: 'Sarah Wilson, M.D.', doctorPhrasing: 'Wishing you a healthy pregnancy.', clinic: 'Downtown Medical Center', specialty: 'Obstetrics & Gynecology', wabaMode: 'Shared', status: 'Active' },
  { id: 'd2', name: 'Dr. Michael Chen', displayName: 'Michael Chen, D.O.', doctorPhrasing: 'Feel free to ask questions.', clinic: 'General Clinic', specialty: 'Internal Medicine', wabaMode: 'Dedicated', dedicatedNumber: '+1 555-0192', status: 'Active' },
];

export const initialProtocols: Protocol[] = [
  { 
    id: 'p-preg-scan-full', 
    name: 'Appointment Triage Sequence', 
    category: 'General Care', 
    description: 'Gold-standard triage roadmap triggered by appointment keywords.', 
    status: 'Active',
    triggerIntent: 'appointment',
    steps: [
      { 
        id: 'ps-8w', 
        name: 'Initial Welcome & Information', 
        componentType: 'Media files',
        messageTemplate: 'Hi {{PatientName}}, thank you for reaching out to {{ClinicName}}. Please view our clinic orientation video above before your visit. {{DoctorPhrasing}}', 
        channel: 'WhatsApp', 
        type: 'Mandatory', 
        status: 'Active', 
        isApproved: true,
        delayValue: 0,
        delayUnit: 'Days',
        allowedVariables: ['PatientName', 'ClinicName', 'DoctorPhrasing'], 
        customWildcards: [] 
      }
    ]
  }
];

export const initialAssignments: DoctorAssignment[] = [
  { id: 'm1', doctorId: 'd1', doctorName: 'Dr. Sarah Wilson', protocolIds: ['p-preg-scan-full'], status: 'Active' }
];

export const initialPatients: Patient[] = [
  { 
    id: 'p1', 
    name: 'Emily Davis', 
    phone: '+1 555-0101', 
    doctorId: 'd1', 
    doctorName: 'Dr. Sarah Wilson', 
    protocolId: 'p-preg-scan-full', 
    protocolName: 'Appointment Triage Sequence', 
    status: 'Active', 
    consentObtained: true, 
    startDate: '2024-02-01',
    protocolSteps: [
      { id: 'ps-8w-inst', name: 'Initial Welcome & Information', scheduledDate: '2024-03-28', status: 'Sent', message: 'Hi Emily Davis, thank you for reaching out. Please view orientation video...' },
    ]
  },
];

export const initialInbox: Conversation[] = [
  {
    id: 'c1',
    patientId: 'p1',
    patientName: 'Emily Davis',
    doctorName: 'Sarah Wilson',
    protocolName: 'Appointment Triage Sequence',
    lastMessage: 'I need to book an appointment.',
    timestamp: 'Just now',
    unreadCount: 1,
    status: 'Normal',
    messages: [
      { id: 'm1', sender: 'Patient', text: 'I need to book an appointment.', timestamp: 'Just now' },
    ],
    internalNote: 'Patient triggered appointment intent.'
  },
];
