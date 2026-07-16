import React from "react";
import { Activity, ShieldAlert, Heart, ClipboardCheck, ArrowRight, User, Stethoscope } from "lucide-react";
import { motion } from "motion/react";

interface LandingPageProps {
  onNavigate: (view: string) => void;
  onSetRole: (role: 'patient' | 'doctor') => void;
}

export default function LandingPage({ onNavigate, onSetRole }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" id="landing-page-root">
      {/* Premium Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between" id="landing-header">
        <div className="flex items-center gap-3" id="landing-logo-container">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-emerald-500/20" id="logo-badge">
            <Activity className="w-5 h-5" id="logo-icon" />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight" id="logo-text">
            MedSight <span className="text-emerald-600 font-semibold">AI</span>
          </span>
        </div>
        <div className="flex gap-4" id="header-actions">
          <button 
            onClick={() => { onSetRole('patient'); onNavigate('login'); }}
            className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            id="nav-patient-login-btn"
          >
            Patient Portal
          </button>
          <button 
            onClick={() => { onSetRole('doctor'); onNavigate('login'); }}
            className="text-sm font-medium bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl transition-all hover:shadow-lg hover:shadow-slate-900/10 cursor-pointer"
            id="nav-doctor-login-btn"
          >
            Clinician Console
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 md:py-20 flex flex-col lg:flex-row items-center gap-12" id="landing-hero-section">
        <div className="flex-1 space-y-6" id="hero-left">
          <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full" id="hero-badge">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
            Intelligent Triage & Pre-Consultation Intake
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight leading-none" id="hero-title">
            The Intelligent Bridge <br />
            <span className="text-emerald-600">Between Intake & Treatment</span>
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed max-w-xl" id="hero-description">
            MedSight AI conducts responsive pre-consultation interviews, gathers critical historical context, and synthesizes perfect clinical documentation—allowing doctors to focus on care rather than routine data entry.
          </p>

          {/* Dual Action Launchers */}
          <div className="grid sm:grid-cols-2 gap-4 pt-4" id="launcher-grid">
            <motion.div 
              whileHover={{ y: -4 }}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer"
              onClick={() => { onSetRole('patient'); onNavigate('register'); }}
              id="patient-launcher-card"
            >
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center mb-4" id="pat-badge">
                <User className="w-6 h-6" id="pat-icon" />
              </div>
              <h3 className="font-semibold text-slate-900 text-lg flex items-center gap-2" id="pat-card-title">
                Patient Intake <ArrowRight className="w-4 h-4 text-emerald-600" id="pat-arrow" />
              </h3>
              <p className="text-sm text-slate-500 mt-1" id="pat-card-desc">
                Log your symptoms, complete clinical questioning, and save time before seeing your provider.
              </p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -4 }}
              className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer"
              onClick={() => { onSetRole('doctor'); onNavigate('login'); }}
              id="doctor-launcher-card"
            >
              <div className="w-12 h-12 bg-slate-800 text-emerald-400 rounded-xl flex items-center justify-center mb-4" id="doc-badge">
                <Stethoscope className="w-6 h-6" id="doc-icon" />
              </div>
              <h3 className="font-semibold text-white text-lg flex items-center gap-2" id="doc-card-title">
                Clinician Portal <ArrowRight className="w-4 h-4 text-emerald-400" id="doc-arrow" />
              </h3>
              <p className="text-sm text-slate-400 mt-1" id="doc-card-desc">
                Access structured summaries, patient urgency dashboards, and ready-to-copy consultation outlines.
              </p>
            </motion.div>
          </div>
        </div>

        {/* Hero Visual Mockup */}
        <div className="flex-1 w-full flex justify-center" id="hero-right">
          <div className="relative w-full max-w-md bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-800 overflow-hidden" id="dashboard-mockup">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl" id="blur-decor"></div>
            
            {/* Mock Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6" id="mock-header">
              <div className="flex items-center gap-2" id="mock-profile">
                <div className="w-8 h-8 rounded-full bg-slate-700 border border-emerald-400" id="mock-avatar"></div>
                <div>
                  <h4 className="text-xs font-semibold text-white" id="mock-dr-name">Dr. Sarah Miller</h4>
                  <span className="text-[10px] text-slate-400" id="mock-dr-dept">Cardiology Dept.</span>
                </div>
              </div>
              <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase px-2 py-0.5 rounded" id="mock-status-tag">Live Analysis</span>
            </div>

            {/* Mock Content */}
            <div className="space-y-4 text-white" id="mock-body">
              <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700/50 p-4 rounded-xl space-y-2" id="mock-glass-card">
                <span className="text-[9px] text-emerald-400 font-extrabold uppercase tracking-widest" id="mock-spark">Gemini Core Summary</span>
                <p className="text-xs italic text-slate-300 leading-relaxed" id="mock-quote">
                  "Patient describes a tight, squeezing retrosternal chest discomfort radiating down the left arm. Pain started 20 minutes ago after jogging."
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3" id="mock-stats">
                <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-800 text-center" id="mock-stat-1">
                  <span className="text-slate-400 text-[9px] block uppercase" id="stat-1-lbl">Urgency</span>
                  <span className="text-red-400 font-bold text-sm" id="stat-1-val">HIGH TRIAGE</span>
                </div>
                <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-800 text-center" id="mock-stat-2">
                  <span className="text-slate-400 text-[9px] block uppercase" id="stat-2-lbl">Suggested Dept</span>
                  <span className="text-emerald-400 font-bold text-sm" id="stat-2-val">Cardiology</span>
                </div>
              </div>

              <div className="space-y-2" id="mock-redflags-section">
                <span className="text-[9px] text-slate-400 uppercase font-semibold" id="redflags-lbl">Potential Red Flags</span>
                <div className="flex gap-2 items-center text-xs text-red-300" id="redflag-1">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full" id="dot-1"></span>
                  Left arm radiating discomfort
                </div>
                <div className="flex gap-2 items-center text-xs text-slate-300" id="redflag-2">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" id="dot-2"></span>
                  Father had MI at age 52
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Core Safety Guidelines Block */}
      <section className="bg-slate-900 text-white py-12 px-6" id="safety-guidelines-section">
        <div className="max-w-4xl mx-auto space-y-6 text-center" id="safety-content">
          <div className="w-12 h-12 bg-red-500/10 border border-red-500/30 text-red-400 rounded-full flex items-center justify-center mx-auto" id="safety-alert-badge">
            <ShieldAlert className="w-6 h-6" id="safety-icon" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight" id="safety-heading">Critical Clinical Scope & Guardrails</h2>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed max-w-2xl mx-auto" id="safety-text">
            MedSight AI strictly functions as an interactive documentarian and administrative triage support companion. It is programmed to <strong className="text-white">never formulate clinical diagnoses</strong>, <strong className="text-white">never prescribe therapies</strong>, and <strong className="text-white">never replace the physical assessment of licensed physicians</strong>. If any life-threatening indicators are identified during pre-consultation, the application immediately routes patients to local emergency rooms.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-6 max-w-3xl mx-auto text-left" id="guardrails-matrix">
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700/60" id="guardrail-1">
              <span className="text-emerald-400 font-bold block text-sm" id="gr-1-title">0% Diagnosis</span>
              <p className="text-slate-400 text-xs mt-1" id="gr-1-desc">Adaptive questionnaire is solely documentation-focused.</p>
            </div>
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700/60" id="guardrail-2">
              <span className="text-emerald-400 font-bold block text-sm" id="gr-2-title">0% Prescriptions</span>
              <p className="text-slate-400 text-xs mt-1" id="gr-2-desc">Never proposes treatment plans or pharmaceutical intervention.</p>
            </div>
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700/60 col-span-2 md:col-span-1" id="guardrail-3">
              <span className="text-red-400 font-bold block text-sm" id="gr-3-title">ER Routing</span>
              <p className="text-slate-400 text-xs mt-1" id="gr-3-desc">Detects critical symptoms and routes immediately to emergency care.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 px-6 text-center text-xs text-slate-500" id="landing-footer">
        <p id="footer-cr">&copy; {new Date().getFullYear()} MedSight AI Inc. Designed for elite hospital environments and outpatient workflows.</p>
      </footer>
    </div>
  );
}
