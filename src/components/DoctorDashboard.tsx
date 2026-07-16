import React, { useState, useEffect } from "react";
import { 
  Search, ShieldAlert, Sparkles, Filter, ChevronRight, 
  Activity, Clock, FileText, CheckCircle, RefreshCw, Calendar
} from "lucide-react";
import { Consultation, Appointment } from "../types";

interface DoctorDashboardProps {
  doctor: any;
  onNavigate: (view: string) => void;
  onSelectConsultation: (consultation: Consultation) => void;
}

export default function DoctorDashboard({ doctor, onNavigate, onSelectConsultation }: DoctorDashboardProps) {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"All" | "Critical" | "High" | "Medium" | "Low">("All");
  
  // Selected consultation for real-time sidebar preview
  const [selectedConsultation, setSelectedConsultation] = useState<Consultation | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [consRes, apptRes] = await Promise.all([
        fetch("/api/consultations"),
        fetch(`/api/appointments`)
      ]);
      const consData = await consRes.json();
      const apptData = await apptRes.json();

      setConsultations(consData);
      setAppointments(apptData);

      // Default the sidebar select to the first summarized or critical item
      if (consData.length > 0) {
        const priority = consData.find((c: any) => c.urgency === "High" || c.urgency === "Critical") || consData[0];
        setSelectedConsultation(priority);
      }
    } catch (err) {
      console.error("Dashboard synchronization error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRefresh = () => {
    fetchDashboardData();
  };

  // Filter & Search computation
  const filteredConsultations = consultations.filter(c => {
    const matchesSearch = c.patientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.chiefComplaint.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeFilter === "All") return matchesSearch;
    return matchesSearch && c.urgency === activeFilter;
  });

  const getUrgencyBadgeStyle = (urgency?: string) => {
    switch (urgency?.toLowerCase()) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      default:
        return 'bg-green-100 text-green-700 border-green-200';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 flex flex-col font-sans" id="doctor-dashboard-root">
      {/* Header bar */}
      <header className="bg-white px-8 py-5 border-b border-slate-200 flex items-center justify-between flex-shrink-0" id="doctor-header">
        <div id="doctor-header-lbl">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Clinician Workspace</span>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight" id="doc-greeting">Welcome, {doctor?.fullName || 'Sarah Miller'}</h1>
        </div>

        <div className="flex items-center gap-4" id="doctor-header-actions">
          <button 
            onClick={handleRefresh}
            className="p-2.5 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors border border-slate-200 cursor-pointer"
            title="Refresh clinical telemetry"
            id="refresh-btn"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <div className="text-right hidden sm:block" id="dr-header-profile">
            <span className="block font-bold text-xs text-slate-900">{doctor?.fullName || 'Dr. Sarah Miller'}</span>
            <span className="block text-[10px] text-slate-500 capitalize">{doctor?.specialty || 'Cardiology Department'}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-700 border-2 border-[#10B981] flex items-center justify-center text-white font-bold" id="dr-header-avatar">
            SM
          </div>
        </div>
      </header>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 py-16" id="dashboard-loading-spinner">
          <LoaderSpinner />
          <span className="text-sm font-semibold text-slate-500">Retrieving patient queue database...</span>
        </div>
      ) : (
        <div className="flex-1 p-8 grid lg:grid-cols-3 gap-8" id="dashboard-body">
          {/* Main workspace section */}
          <div className="lg:col-span-2 space-y-6" id="dashboard-main-col">
            
            {/* Triage summary stats metrics */}
            <div className="grid grid-cols-3 gap-4" id="dashboard-metrics-grid">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1" id="metric-total">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 block tracking-wider">Active Intakes</span>
                <span className="text-3xl font-bold text-slate-900">{consultations.length}</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1" id="metric-critical">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 block tracking-wider">Urgent Priority</span>
                <span className="text-3xl font-bold text-red-600">
                  {consultations.filter(c => c.urgency === "High" || c.urgency === "Critical").length}
                </span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1" id="metric-completed">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 block tracking-wider">Intake Ready</span>
                <span className="text-3xl font-bold text-emerald-600">
                  {consultations.filter(c => c.status === "summarized").length}
                </span>
              </div>
            </div>

            {/* Filter and search controllers */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center" id="search-filter-box">
              <div className="relative w-full sm:w-80" id="search-input-container">
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by patient or chief complaint..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#10B981] placeholder-slate-400"
                />
              </div>

              {/* Filter pills */}
              <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto" id="filter-pills-row">
                {(["All", "Critical", "High", "Medium", "Low"] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase transition-all cursor-pointer ${
                      activeFilter === filter 
                        ? 'bg-slate-900 text-white shadow-sm' 
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    id={`filter-btn-${filter}`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {/* Patients Intake Queue list */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="queue-card">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between" id="queue-header">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Outpatient Pre-Consultation Queue</h3>
                <span className="text-xs text-slate-500 font-medium">{filteredConsultations.length} cases found</span>
              </div>

              {filteredConsultations.length === 0 ? (
                <div className="p-12 text-center text-slate-400 space-y-2" id="queue-empty">
                  <FileText className="w-8 h-8 mx-auto opacity-50" />
                  <p className="text-sm font-medium">No active intakes match filter parameters.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100" id="queue-list">
                  {filteredConsultations.map((c) => (
                    <div 
                      key={c.id}
                      onClick={() => setSelectedConsultation(c)}
                      className={`p-4 hover:bg-slate-50 transition-colors cursor-pointer grid grid-cols-12 gap-4 items-center ${
                        selectedConsultation?.id === c.id ? 'bg-slate-100/70 border-l-4 border-emerald-500' : ''
                      }`}
                      id={`queue-item-${c.id}`}
                    >
                      {/* Initials badge */}
                      <div className="col-span-1" id="patient-initials">
                        <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center uppercase border border-slate-200">
                          {c.patientName.substring(0, 2)}
                        </div>
                      </div>

                      {/* Name and complaint */}
                      <div className="col-span-5 text-left" id="patient-info">
                        <span className="block text-xs font-bold text-slate-900">{c.patientName}</span>
                        <span className="block text-[10px] text-slate-500 truncate max-w-xs">{c.chiefComplaint}</span>
                      </div>

                      {/* Urgency tag */}
                      <div className="col-span-3 text-center" id="patient-urgency">
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase border ${getUrgencyBadgeStyle(c.urgency)}`}>
                          {c.urgency || "Pending"}
                        </span>
                      </div>

                      {/* Intake readiness */}
                      <div className="col-span-2 text-right" id="patient-status">
                        <span className={`text-[10px] font-bold ${c.status === "summarized" ? "text-emerald-600" : "text-amber-600"}`}>
                          {c.status === "summarized" ? "Summary Ready" : "Intake Open"}
                        </span>
                        <span className="block text-[9px] text-slate-400 font-mono">
                          {new Date(c.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Forward action */}
                      <div className="col-span-1 text-right flex justify-end" id="patient-forward">
                        <button 
                          onClick={(e) => { e.stopPropagation(); onSelectConsultation(c); }}
                          className="p-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg transition-colors cursor-pointer"
                          id={`open-detail-${c.id}`}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Live AI Insight Overlay */}
          <div className="space-y-6" id="dashboard-sidebar-col">
            {selectedConsultation ? (
              <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-xl p-6 space-y-6 relative overflow-hidden" id="dashboard-sidebar-ai-card">
                <div className="absolute top-0 right-0 w-48 h-48 bg-[#10B981]/5 rounded-full blur-3xl"></div>
                
                <div className="flex items-center justify-between" id="sidebar-ai-header">
                  <span className="bg-[#10B981] text-slate-950 font-extrabold text-[8px] uppercase tracking-widest px-2 py-0.5 rounded" id="sidebar-ai-badge">Gemini Live Insight</span>
                  <span className="text-[10px] text-slate-500 font-mono">ID: {selectedConsultation.id}</span>
                </div>

                <div id="sidebar-ai-profile">
                  <h3 className="text-lg font-bold text-white tracking-tight">{selectedConsultation.patientName}</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Age: {selectedConsultation.patientAge} | Chief complaint: {selectedConsultation.chiefComplaint}</p>
                </div>

                {/* Structured summary block */}
                {selectedConsultation.summary ? (
                  <div className="space-y-5" id="sidebar-ai-summary-details">
                    <div className="bg-slate-800/80 backdrop-blur-md p-4 rounded-xl border border-slate-700/50 space-y-1.5" id="sidebar-ai-summary-box">
                      <span className="text-[9px] uppercase font-bold text-emerald-400 block tracking-wider">HPI Summary Preview</span>
                      <p className="text-xs text-slate-300 italic leading-relaxed">
                        "{selectedConsultation.summary.historyOfPresentIllness.substring(0, 160)}..."
                      </p>
                    </div>

                    <div className="space-y-2" id="sidebar-ai-redflags">
                      <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Critical Red Flags</span>
                      {selectedConsultation.summary.potentialRedFlags?.length > 0 ? (
                        <div className="space-y-1.5" id="sidebar-flags-list">
                          {selectedConsultation.summary.potentialRedFlags.slice(0, 2).map((flag, idx) => (
                            <div key={idx} className="flex gap-2 items-start text-xs text-red-300" id={`sidebar-flag-${idx}`}>
                              <span className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1.5 flex-shrink-0"></span>
                              <p className="leading-relaxed">{flag}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 font-medium block">No extreme red flags compiled.</span>
                      )}
                    </div>

                    <div className="border-t border-slate-800 pt-4" id="sidebar-ai-action-footer">
                      <button 
                        onClick={() => onSelectConsultation(selectedConsultation)}
                        className="w-full bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                        id="open-full-summary-btn"
                      >
                        Open Clinical Summary <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4" id="sidebar-ai-intake-open">
                    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center" id="sidebar-progress-box">
                      <Activity className="w-5 h-5 text-amber-500 animate-pulse mx-auto mb-2" />
                      <span className="text-xs font-bold text-amber-400 uppercase block tracking-wider">Patient Intake Active</span>
                      <p className="text-[10px] text-slate-400 mt-1">
                        The patient is currently engaging with the Gemini clinical questionnaire. Full summary will compile once dialogue is closed.
                      </p>
                    </div>
                    <button 
                      onClick={() => onSelectConsultation(selectedConsultation)}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-semibold py-2.5 rounded-xl transition-all cursor-pointer"
                      id="view-live-chat-btn"
                    >
                      View Live Chat Logs
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-slate-400 py-16" id="sidebar-no-select">
                <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-bold uppercase tracking-wider">No Patient Highlighted</p>
                <p className="text-xs text-slate-500 mt-1">Select any row in the patient queue to view quick live insights.</p>
              </div>
            )}

            {/* Scheduled Appointments logs */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4" id="scheduled-appointments-card">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3 flex items-center gap-2" id="appt-box-title">
                <Calendar className="w-4 h-4 text-emerald-500" /> Booked Appointments Today
              </h3>
              
              {appointments.length === 0 ? (
                <p className="text-xs text-slate-400">No scheduled outpatient appointments on database records.</p>
              ) : (
                <div className="space-y-3.5" id="appt-mini-list">
                  {appointments.slice(0, 3).map((appt) => (
                    <div key={appt.id} className="bg-slate-50 border border-slate-100 p-3 rounded-xl space-y-1 text-left" id={`appt-mini-${appt.id}`}>
                      <div className="flex justify-between items-center" id={`appt-meta-${appt.id}`}>
                        <span className="text-xs font-bold text-slate-900" id={`appt-pat-name-${appt.id}`}>{appt.patientName}</span>
                        <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-0.5 rounded font-bold uppercase" id={`appt-status-${appt.id}`}>
                          {appt.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500" id={`appt-time-${appt.id}`}>
                        Time: {new Date(appt.dateTime).toLocaleDateString()} {new Date(appt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="text-[9px] text-slate-400 italic truncate" id={`appt-notes-${appt.id}`}>{appt.notes}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Inline Loader component
function LoaderSpinner() {
  return (
    <div className="w-8 h-8 relative" id="inline-loader">
      <div className="absolute inset-0 rounded-full border-2 border-slate-200"></div>
      <div className="absolute inset-0 rounded-full border-2 border-[#10B981] border-t-transparent animate-spin"></div>
    </div>
  );
}
