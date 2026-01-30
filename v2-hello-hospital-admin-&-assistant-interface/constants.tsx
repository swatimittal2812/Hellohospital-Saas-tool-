
import React from 'react';
import { NavItem, UserRole, ResourceSchema } from './types';

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'clinics',
    label: 'Clinics',
    roles: [UserRole.ADMIN],
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ),
  },
  {
    id: 'doctors',
    label: 'Doctors',
    roles: [UserRole.ADMIN],
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    id: 'doctor-protocols',
    label: 'Provider Mapping',
    roles: [UserRole.ADMIN],
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    ),
  },
  {
    id: 'protocols',
    label: 'Protocols',
    roles: [UserRole.ADMIN],
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Settings',
    roles: [UserRole.ADMIN],
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    id: 'patients',
    label: 'Patients',
    roles: [UserRole.ASSISTANT],
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    id: 'inbox',
    label: 'Inbox',
    roles: [UserRole.ASSISTANT],
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0a2 2 0 01-2 2H6a2 2 0 01-2-2m16 0l-8 5-8-5" />
      </svg>
    ),
  },
];

export const RESOURCE_SCHEMAS: Record<string, ResourceSchema> = {
  clinics: {
    id: 'clinics',
    title: 'Clinic Directory',
    fields: [
      { key: 'name', label: 'Clinic Name', type: 'string' },
      { key: 'status', label: 'Status', type: 'status' },
    ],
  },
  patients: {
    id: 'patients',
    title: 'Patient Roster',
    fields: [
      { key: 'name', label: 'Patient Name', type: 'string' },
      { key: 'phone', label: 'Phone', type: 'string' },
      { key: 'doctorName', label: 'Doctor', type: 'string' },
      { key: 'status', label: 'Status', type: 'status' },
    ],
  },
  doctors: {
    id: 'doctors',
    title: 'Provider Registry',
    fields: [
      { key: 'name', label: 'Doctor Name', type: 'string' },
      { key: 'clinic', label: 'Clinic', type: 'string' },
      { key: 'specialty', label: 'Specialty', type: 'string' },
      { key: 'status', label: 'Status', type: 'status' },
    ],
  },
  protocols: {
    id: 'protocols',
    title: 'Care Coordination Protocols',
    fields: [
      { key: 'name', label: 'Protocol Name', type: 'string' },
      { key: 'category', label: 'Category', type: 'string' },
      { key: 'status', label: 'Status', type: 'status' },
    ],
  },
  'doctor-protocols': {
    id: 'doctor-protocols',
    title: 'Doctor Protocol Assignment',
    fields: [], // Specialized View
  },
  inbox: {
    id: 'inbox',
    title: 'Communications Inbox',
    fields: [
      { key: 'sender', label: 'From', type: 'string' },
      { key: 'subject', label: 'Subject', type: 'string' },
      { key: 'receivedAt', label: 'Received', type: 'date' },
      { key: 'priority', label: 'Priority', type: 'status' },
    ],
  },
  settings: {
    id: 'settings',
    title: 'System Settings',
    fields: [
      { key: 'category', label: 'Category', type: 'string' },
      { key: 'description', label: 'Description', type: 'string' },
      { key: 'updatedAt', label: 'Last Updated', type: 'date' },
    ],
  },
};
