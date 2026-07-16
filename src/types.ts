/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'patient' | 'doctor';

export interface Patient {
  uid: string;
  email: string;
  fullName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  phone: string;
  role: 'patient';
  createdAt: string;
  updatedAt: string;
}

export interface Doctor {
  uid: string;
  email: string;
  fullName: string;
  specialty: string;
  licenseNumber: string;
  role: 'doctor';
  createdAt: string;
}

export interface Message {
  role: 'assistant' | 'user';
  text: string;
  timestamp: string;
}

export interface ClinicalSummary {
  chiefComplaint: string;
  historyOfPresentIllness: string;
  symptoms: string[];
  duration: string;
  severity: string;
  medicalHistory: string[];
  currentMedications: string[];
  allergies: string[];
  riskFactors: string[];
  suggestedDepartment: string;
  urgencyLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  clinicalSummaryText: string;
  recommendedQuestions: string[];
  potentialRedFlags: string[];
}

export interface Consultation {
  id: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  doctorId?: string;
  status: 'intake' | 'processing' | 'summarized' | 'reviewed';
  chiefComplaint: string;
  messages: Message[];
  summary?: ClinicalSummary;
  urgency?: 'Low' | 'Medium' | 'High' | 'Critical';
  suggestedDepartment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  consultationId?: string;
  dateTime: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
}

export interface MedicalHistory {
  patientId: string;
  allergies: string[];
  currentMedications: string[];
  pastMedicalConditions: string[];
  familyHistory: string[];
  lifestyle: {
    smoking: string;
    alcohol: string;
    activityLevel: string;
  };
  updatedAt: string;
}
