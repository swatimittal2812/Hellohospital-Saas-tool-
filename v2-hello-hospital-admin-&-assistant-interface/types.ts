
import React from 'react';

export enum UserRole {
  ADMIN = 'ADMIN',
  ASSISTANT = 'ASSISTANT'
}

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  roles: UserRole[];
}

export interface SchemaField {
  key: string;
  label: string;
  type: 'string' | 'number' | 'status' | 'date';
}

export interface ResourceSchema {
  id: string;
  title: string;
  fields: SchemaField[];
}

// Updated Trigger types to match user requirements (Appointment, Timing, etc)
export type TriggerIntent = 'New Contact' | 'appointment' | 'timing' | 'doctor' | 'location' | 'fees' | 'emergency' | 'Custom Keyword';
export type OffsetUnit = 'Minutes' | 'Hours' | 'Days' | 'Weeks' | 'Months';
export type StepType = 'Mandatory' | 'Optional';
export type StepStatus = 'Active' | 'Disabled';
export type MessageComponentType = 'Simple text' | 'Media files' | 'Interactive buttons' | 'Interactive list';

// Add missing exported types for Assistant interaction logic
export type AssistantStepType = 'Follow-up' | 'Reminder' | 'Coordination';
export type PersonalisationVariable = string;

export interface WhatsAppButton {
  id: string;
  label: string;
}

export interface WhatsAppListRow {
  id: string;
  title: string;
  description?: string;
}

export interface CustomWildcard {
  key: string;
  label: string;
}

export interface ProtocolStep {
  id: string;
  name: string;
  componentType: MessageComponentType;
  messageTemplate: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'pdf';
  buttons?: WhatsAppButton[];
  listRows?: WhatsAppListRow[];
  listButtonLabel?: string;
  channel: 'WhatsApp';
  type: StepType;
  status: StepStatus;
  isApproved: boolean;
  // Delay/Wait logic between nodes
  delayValue: number;
  delayUnit: OffsetUnit;
  updatedAt?: string;
  allowedVariables: string[];
  customWildcards?: CustomWildcard[];
}

export interface Protocol {
  id: string;
  name: string;
  category: string;
  description: string;
  status: 'Active' | 'Archived';
  // Root trigger for the entire flow
  triggerIntent: TriggerIntent;
  triggerKeyword?: string; // If 'Custom Keyword' is selected
  steps: ProtocolStep[];
  updatedAt?: string;
}

export interface DoctorAssignment {
  id: string;
  doctorId: string;
  doctorName: string;
  protocolIds: string[];
  status: 'Active' | 'Inactive';
}

export type PatientStepStatus = 'Pending' | 'Sent' | 'Completed' | 'Cancelled' | 'Not Required';

export interface PatientStep {
  id: string;
  name: string;
  scheduledDate: string;
  status: PatientStepStatus;
  isPaused?: boolean;
  isAdhoc?: boolean;
  message?: string;
  templateMessage?: string;
  allowedVariables?: string[];
  customWildcards?: any[];
  variableOverrides?: Record<string, string>;
  completedAt?: string;
  completedBy?: string;
  updatedAt?: string;
  // Added optional field for adhoc assistant steps
  assistantStepType?: AssistantStepType;
}

export interface Patient {
  id: string;
  name: string;
  phone: string;
  doctorId: string;
  doctorName: string;
  protocolId: string;
  protocolName: string;
  status: 'Active' | 'Completed';
  isPaused?: boolean;
  consentObtained: boolean;
  startDate: string;
  protocolSteps: PatientStep[];
}

export type ConversationStatus = 'Normal' | 'Concern' | 'Urgent';

export interface Message {
  id: string;
  sender: 'Patient' | 'Assistant' | 'System';
  text: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  protocolName: string;
  lastMessage: string;
  timestamp: string;
  status: ConversationStatus;
  unreadCount: number;
  messages: Message[];
  internalNote?: string;
  noteUpdatedAt?: string;
}

export interface Clinic {
  id: string;
  name: string;
  defaultClinicName: string;
  messageSignature: string;
  status: 'Active' | 'Inactive';
}

export interface Doctor {
  id: string;
  name: string;
  displayName: string;
  doctorPhrasing?: string;
  clinic: string;
  specialty: string;
  wabaMode: 'Shared' | 'Dedicated';
  dedicatedNumber?: string;
  status: 'Active' | 'Inactive';
}
