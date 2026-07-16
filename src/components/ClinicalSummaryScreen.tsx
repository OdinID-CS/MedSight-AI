import React, { useState } from "react";
import { 
  Sparkles, ShieldAlert, CheckCircle, Copy, Check, 
  Calendar, ArrowRight, UserCheck, Stethoscope, BriefcaseMedical 
} from "lucide-react";
import { Consultation } from "../types";

interface ClinicalSummaryScreenProps {
  consultation: Consultation;
  onNavigate: (view: string) => void;
  onScheduleAppointment?: (consultationId: string, notes: string) => void;
}

export default function ClinicalSummaryScreen({ consultation, onNavigate, onScheduleAppointment }: ClinicalSummaryScreenProps) {
  const [copied, setCopied] = useState(false);
  const [booked, setBooked] = useState(false);
  const summary = consultation.summary;

  if (!summary) {
    return (
      <div className="flex-1 p-8 text-center bg-slate-50 font-sans" id="summary-empty-screen">
        <div className="max-w-md mx-auto space-y-4 pt-12">
          <ShieldAlert className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Summary Not Yet Synthesized</h2>
          <p className="text-sm text-slate-500">
            This consultation is currently in progress. Complete the pre-consultation interview to review structured AI intelligence reports.
          </p>
        </div>
      </div>
    );
  }

  // Get color configurations based on urgency level
  const getUrgencyConfig = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'critical':
        return { bg: 'bg-red-100 text-red-800 border-red-200', text: 'CRITICAL PRIORITY', color: 'text-red-600' };
      case 'high':
        return { bg: 'bg-orange-100 text-orange-800 border-orange-200', text: 'HIGH PRIORITY', color: 'text-orange-600' };
      case 'medium':
        return { bg: 'bg-amber-100 text-amber-800 border-amber-200', text: 'MODERATE PRIORITY', color: 'text-amber-600' };
      default:
        return { bg: 'bg-green-100 text-green-800 border-green-200', text: 'ROUTINE EVALUATION', color: 'text-green-600' };
    }
  };

  const urgencyConfig = getUrgencyConfig(summary.urgencyLevel);

  // Copy clinical note structure
  const handleCopyNote = () => {
    const noteText = `
MEDSIGHT AI CLINICAL SUMMARY REPORT
==================================
PATIENT NAME: ${consultation.patientName} (Age: ${consultation.patientAge})
CHIEF COMPLAINT: ${summary.chiefComplaint}
URGENCY TRIAGE: ${summary.urgencyLevel.toUpperCase()}
SUGGESTED DEPT: ${summary.suggestedDepartment}

HISTORY OF PRESENT ILLNESS (HPI):
${summary.historyOfPresentIllness}

CONFIRMED SYMPTOMS:
${summary.symptoms.map(s => `- ${s}`).join("\n")}

MEDICAL HISTORY:
${summary.medicalHistory.map(m => `- ${m}`).join("\n")}

CURRENT ACTIVE MEDICATIONS:
${summary.currentMedications.map(m => `- ${m}`).join("\n")}

ALLERGIES:
${summary.allergies.map(a => `- ${a}`).join("\n")}

RECOMMENDED CLINICIAN INVESTIGATIONS:
${summary.recommendedQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}

POTENTIAL RED FLAGS:
${summary.potentialRedFlags.map(r => `[!] ${r}`).join("\n")}
`;
    navigator.clipboard.writeText(noteText.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBookAppointment = () => {
    if (onScheduleAppointment) {
      onScheduleAppointment(
        consultation.id,
        `Referred by MedSight AI to ${summary.suggestedDepartment}. Complaint: ${summary.chiefComplaint}`
      );
    }
    setBooked(true);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-8 font-sans" id="clinical-summary-root">
      <div className="max-w-4xl mx-auto space-y-8" id="clinical-summary-container">
        
        {/* Upper Title Block */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" id="summary-upper-header">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-[#10B981] tracking-widest flex items-center gap-1.5" id="sparkle-lbl">
              <Sparkles className="w-4 h-4 text-yellow-500" /> Pre-Consultation Summary Ready
            </span>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight" id="sum-title">Clinical Intake Synthesis</h1>
            <p className="text-xs text-slate-500 mt-1" id="sum-patient-meta">
              Patient: <strong className="text-slate-900">{consultation.patientName}</strong> | Age: {consultation.patientAge} | Intake ID: {consultation.id}
            </p>
          </div>

          <div className="flex gap-3" id="summary-header-actions">
            <button
              onClick={handleCopyNote}
              className="flex items-center gap-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-semibold text-xs shadow-sm cursor-pointer transition-all"
              id="copy-clinical-note-btn"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500" /> Copied Clinical Note
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" /> Copy to Clipboard
                </>
              )}
            </button>
            <button
              onClick={() => onNavigate('patient-history')}
              className="bg-[#0F172A] hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-sm cursor-pointer transition-all"
              id="history-redirect-btn"
            >
              View Consultation Logs
            </button>
          </div>
        </div>

        {/* Triage Alerts Banner */}
        <div className={`p-5 rounded-2xl border flex flex-col md:flex-row gap-4 items-start md:items-center justify-between ${urgencyConfig.bg}`} id="triage-banner">
          <div className="flex items-start gap-3" id="triage-text-block">
            <ShieldAlert className="w-6 h-6 flex-shrink-0 mt-0.5" id="triage-alert-ic" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider block" id="urgency-banner-tag">{urgencyConfig.text}</span>
              <p className="text-xs opacity-90 mt-1 leading-relaxed" id="urgency-banner-desc">
                Intake algorithm suggests routing to <strong className="font-bold underline">{summary.suggestedDepartment}</strong>. Urgency level classified as {summary.urgencyLevel.toUpperCase()}.
              </p>
            </div>
          </div>
          <div className="flex-shrink-0" id="triage-department-box">
            <span className="bg-white/80 border border-slate-200/50 text-slate-900 text-xs font-bold px-3 py-1.5 rounded-lg inline-block" id="dept-tag">
              triage: {summary.suggestedDepartment}
            </span>
          </div>
        </div>

        {/* Two Column Summary Layout */}
        <div className="grid md:grid-columns-3 gap-6 grid-cols-1 md:grid-cols-3" id="summary-body-grid">
          
          {/* HPI & Clinical Narrative Block */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm md:col-span-2 space-y-6" id="summary-card-left">
            <div id="hpi-block">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-2" id="hpi-lbl">History of Present Illness (HPI)</span>
              <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap font-medium" id="hpi-narrative">
                {summary.historyOfPresentIllness}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-6" id="clinical-narrative-block">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-2" id="narrative-lbl">Intake Assistant Clinical Context</span>
              <p className="text-slate-600 text-xs leading-relaxed italic" id="narrative-text">
                {summary.clinicalSummaryText}
              </p>
            </div>

            {/* Structured Symptoms Check boxes */}
            <div className="border-t border-slate-100 pt-6 space-y-3" id="symptoms-block">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block" id="sym-lbl">Intake Verified Indicators</span>
              <div className="flex flex-wrap gap-2" id="symptoms-badges">
                {summary.symptoms.map((symptom, idx) => (
                  <span 
                    key={idx} 
                    className="bg-emerald-50 text-emerald-800 border border-emerald-100 text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5"
                    id={`sym-tag-${idx}`}
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-[#10B981]" /> {symptom}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Demographics & Medical Profile */}
          <div className="space-y-6" id="summary-card-right">
            {/* Dynamic Diagnostics Parameters */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4" id="medical-telemetry-profile">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 uppercase tracking-wider flex items-center gap-2" id="medical-profile-title">
                <BriefcaseMedical className="w-4 h-4 text-[#10B981]" /> Medical Context
              </h3>
              
              <div className="space-y-1" id="sum-meds">
                <span className="text-[9px] uppercase font-bold text-slate-400 block" id="meds-lbl">Active Medications</span>
                <p className="text-xs text-slate-800 font-semibold" id="meds-text">
                  {summary.currentMedications?.length ? summary.currentMedications.join(", ") : "None reported"}
                </p>
              </div>

              <div className="space-y-1" id="sum-allergies">
                <span className="text-[9px] uppercase font-bold text-slate-400 block" id="allergies-lbl">Drug Allergies</span>
                <p className="text-xs text-red-700 font-semibold" id="allergies-text">
                  {summary.allergies?.length ? summary.allergies.join(", ") : "No known allergies"}
                </p>
              </div>

              <div className="space-y-1" id="sum-risk-factors">
                <span className="text-[9px] uppercase font-bold text-slate-400 block" id="risk-lbl">Patient Risk Factors</span>
                <p className="text-xs text-slate-800 font-medium" id="risk-text">
                  {summary.riskFactors?.length ? summary.riskFactors.join(", ") : "None highlighted"}
                </p>
              </div>
            </div>

            {/* Quick Consultation Scheduler */}
            <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-lg relative overflow-hidden" id="appointment-scheduler-card">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#10B981]/10 rounded-full blur-2xl"></div>
              
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2" id="appt-card-title">
                <Calendar className="w-4 h-4 text-emerald-400" /> Book Outpatient Review
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed" id="appt-card-desc">
                Schedule a clinical follow-up directly. Intake summaries are dispatched securely into your assigned doctor's EHR pipeline.
              </p>

              {booked ? (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3.5 rounded-xl mt-4 text-xs font-semibold flex items-center gap-2" id="appt-booked-success">
                  <UserCheck className="w-5 h-5 flex-shrink-0" /> Outpatient review scheduled. See Outpatient History tab!
                </div>
              ) : (
                <button
                  onClick={handleBookAppointment}
                  className="w-full bg-[#10B981] hover:bg-emerald-600 text-slate-950 text-xs font-bold py-3 rounded-xl mt-5 transition-all cursor-pointer flex items-center justify-center gap-2"
                  id="trigger-book-btn"
                >
                  Confirm Appointment Booking <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Doctor Clinician Investigation Checklist (Hackathon Core Technical Detail) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4" id="clinical-checklist-card">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3" id="checklist-header">
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-[#10B981]">
              <Stethoscope className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Clinician Interview Recommendations</h3>
              <p className="text-[10px] text-slate-500">Gemini-generated high-yield questions for outpatient consultation</p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4" id="questions-grid">
            {summary.recommendedQuestions?.map((question, idx) => (
              <div 
                key={idx} 
                className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3 text-xs"
                id={`recommendation-box-${idx}`}
              >
                <span className="text-[#10B981] font-bold" id={`rec-idx-${idx}`}>{idx + 1}.</span>
                <p className="text-slate-700 leading-relaxed" id={`rec-text-${idx}`}>{question}</p>
              </div>
            ))}
          </div>

          {/* Red flags warning line */}
          {summary.potentialRedFlags?.length > 0 && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3 mt-4" id="red-flags-alert">
              <ShieldAlert className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-red-950 uppercase block">Clinical Red Flags Review Required</span>
                <ul className="list-disc pl-5 text-xs text-red-800 space-y-1 mt-1.5">
                  {summary.potentialRedFlags.map((flag, idx) => (
                    <li key={idx} className="font-semibold">{flag}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
