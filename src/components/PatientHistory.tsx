import React, { useState, useEffect } from "react";
import { History, FileText, ChevronRight, Activity, Calendar, ShieldAlert } from "lucide-react";
import { Consultation } from "../types";

interface PatientHistoryProps {
  user: any;
  role: 'patient' | 'doctor';
  onSelectConsultation: (consultation: Consultation) => void;
}

export default function PatientHistory({ user, role, onSelectConsultation }: PatientHistoryProps) {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const url = role === 'patient' 
          ? `/api/consultations?patientId=${user.uid}` 
          : `/api/consultations`;
        
        const response = await fetch(url);
        const data = await response.json();
        setConsultations(data);
      } catch (err) {
        console.error("Failed to sync consultation logs:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user?.uid) {
      fetchHistory();
    }
  }, [user, role]);

  const getUrgencyColor = (level?: string) => {
    switch (level?.toLowerCase()) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-100';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-100';
      case 'medium': return 'text-amber-600 bg-amber-50 border-amber-100';
      default: return 'text-green-600 bg-green-50 border-green-100';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-8 font-sans" id="history-screen-root">
      <div className="max-w-4xl mx-auto space-y-8" id="history-screen-container">
        <div>
          <span className="text-[10px] font-extrabold uppercase text-[#10B981] tracking-widest flex items-center gap-1.5" id="history-mini">
            <History className="w-4 h-4 text-emerald-500" /> Patient Medical Archives
          </span>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight" id="history-main-title">
            {role === 'doctor' ? 'Archived Outpatient Pre-Consultations' : 'Your Consultation Records'}
          </h1>
          <p className="text-xs text-slate-500 mt-1" id="history-subtitle">
            {role === 'doctor' 
              ? 'Complete list of all outpatient pre-consultation intake sessions processed by Gemini AI.' 
              : 'Review your complete history of AI-guided intakes and clinician summary documents.'
            }
          </p>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-500" id="history-loader">
            <div className="w-8 h-8 relative mx-auto mb-3">
              <div className="absolute inset-0 rounded-full border-2 border-slate-200"></div>
              <div className="absolute inset-0 rounded-full border-2 border-[#10B981] border-t-transparent animate-spin"></div>
            </div>
            <span className="text-sm font-semibold">Synchronizing historic records...</span>
          </div>
        ) : consultations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center text-slate-400 space-y-3" id="history-empty">
            <FileText className="w-10 h-10 mx-auto opacity-50 text-slate-400" />
            <h3 className="font-bold text-slate-900 text-sm">No Intake Sessions Registered</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {role === 'doctor' 
                ? 'No patients have completed the pre-consultation AI questionnaire yet.' 
                : 'Start your first pre-consultation chat with our AI to build your outpatient profile!'
              }
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4" id="history-cards-grid">
            {consultations.map((c) => (
              <div
                key={c.id}
                onClick={() => onSelectConsultation(c)}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer text-left space-y-4 flex flex-col justify-between"
                id={`history-card-${c.id}`}
              >
                <div className="space-y-1.5" id={`history-meta-box-${c.id}`}>
                  <div className="flex items-center justify-between" id={`history-header-box-${c.id}`}>
                    <span className="text-[10px] font-mono text-slate-400" id={`history-id-${c.id}`}>ID: {c.id}</span>
                    <span className={`text-[8px] font-extrabold uppercase px-2 py-0.5 rounded border ${getUrgencyColor(c.urgency)}`} id={`history-urgency-${c.id}`}>
                      {c.urgency || 'Pending'}
                    </span>
                  </div>
                  
                  <h3 className="font-bold text-slate-900 text-sm truncate" id={`history-patient-title-${c.id}`}>
                    {role === 'doctor' ? c.patientName : c.chiefComplaint}
                  </h3>
                  
                  {role === 'doctor' && (
                    <p className="text-[11px] text-slate-600 font-semibold truncate" id={`history-patient-complaint-${c.id}`}>
                      Complaint: {c.chiefComplaint}
                    </p>
                  )}

                  <p className="text-[10px] text-slate-500 flex items-center gap-1.5" id={`history-time-${c.id}`}>
                    <Calendar className="w-3.5 h-3.5" /> 
                    {new Date(c.createdAt).toLocaleDateString()} {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs font-bold text-[#10B981]" id={`history-footer-box-${c.id}`}>
                  <span id={`history-status-${c.id}`}>{c.status === "summarized" ? "Review Summary Document" : "Resume Dialog"}</span>
                  <ChevronRight className="w-4 h-4" id={`history-chevron-${c.id}`} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Safety guardlines box */}
        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-start gap-3" id="history-safety-reminder">
          <ShieldAlert className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-red-950 uppercase">Clinical Legal Notice</h4>
            <p className="text-xs text-red-800 leading-relaxed mt-1">
              Historic consultation summaries are for outpatient triage documentation support only. Clinicians must physically inspect the patient and review laboratory data prior to determining definitive clinical therapies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
