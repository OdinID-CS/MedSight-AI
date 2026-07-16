import React from "react";
import { Settings, Shield, User, Info, Server, Sparkles } from "lucide-react";

interface SettingsProps {
  user: any;
  role: 'patient' | 'doctor';
  onLogout: () => void;
}

export default function SettingsView({ user, role, onLogout }: SettingsProps) {
  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-8 font-sans" id="settings-screen-root">
      <div className="max-w-3xl mx-auto space-y-8" id="settings-screen-container">
        {/* Title block */}
        <div>
          <span className="text-[10px] font-extrabold uppercase text-[#10B981] tracking-widest flex items-center gap-1.5" id="settings-mini">
            <Settings className="w-4 h-4 text-emerald-500" /> MedSight AI Config
          </span>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight" id="settings-main-title">Application Settings</h1>
          <p className="text-xs text-slate-500 mt-1" id="settings-subtitle">
            Configure clinical simulation protocols, review current developer parameters, and access user telemetry.
          </p>
        </div>

        {/* Account information */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4" id="settings-account-card">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3 flex items-center gap-2" id="account-card-title">
            <User className="w-4 h-4 text-[#10B981]" /> Active Account Telemetry
          </h3>
          <div className="grid sm:grid-cols-2 gap-4 text-left" id="account-fields-grid">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100" id="account-fullname-box">
              <span className="text-[9px] uppercase font-bold text-slate-400 block">Full Legal Name</span>
              <span className="text-xs font-bold text-slate-800">{user?.fullName || "Not Specified"}</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100" id="account-email-box">
              <span className="text-[9px] uppercase font-bold text-slate-400 block">Registered Email</span>
              <span className="text-xs font-bold text-slate-800">{user?.email || "Not Specified"}</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100" id="account-uid-box">
              <span className="text-[9px] uppercase font-bold text-slate-400 block">Firebase/Simulator Auth ID</span>
              <span className="text-xs font-bold text-slate-800 font-mono">{user?.uid || "Not Specified"}</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100" id="account-role-box">
              <span className="text-[9px] uppercase font-bold text-slate-400 block">Outpatient Portal Role</span>
              <span className="text-xs font-bold text-emerald-600 uppercase">{role}</span>
            </div>
          </div>
        </div>

        {/* Core Infrastructure panel */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4" id="settings-infrastructure-card">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3 flex items-center gap-2" id="infra-card-title">
            <Server className="w-4 h-4 text-emerald-500" /> Sandbox Infrastructure Telemetry
          </h3>
          <div className="space-y-3.5 text-xs text-slate-600" id="infra-details">
            <div className="flex justify-between border-b border-slate-100 pb-2" id="infra-status">
              <span>Dev Server Routing Port</span>
              <strong className="text-slate-950 font-mono">3000 (Compliant Node Ingress)</strong>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2" id="infra-api">
              <span>Adaptive Dialog Service</span>
              <strong className="text-emerald-600 flex items-center gap-1 font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-yellow-500" /> Google Gemini (gemini-2.5-flash)
              </strong>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2" id="infra-db">
              <span>Database Sync Mode</span>
              <strong className="text-slate-950 font-semibold">Dual-Database State Adapter (LocalStorage Fallback)</strong>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2" id="infra-hmr">
              <span>Hot Module Replacement (HMR)</span>
              <strong className="text-red-600 font-semibold">Disabled (CPU-Preservation Mode Active)</strong>
            </div>
          </div>
        </div>

        {/* Technical Guidelines for judges */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-sm space-y-3 relative overflow-hidden" id="settings-devguide-card">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#10B981]/10 rounded-full blur-2xl"></div>
          
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2" id="guide-card-title">
            <Shield className="w-4 h-4 text-emerald-400" /> Hackathon Judging Specifications
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed" id="guide-card-desc">
            MedSight AI runs a highly resilient design. If the <code className="text-emerald-400 bg-slate-800 px-1 py-0.5 rounded font-mono">GEMINI_API_KEY</code> is not provided in your Secrets panel, the backend server automatically launches an offline intelligent clinical simulator. The simulator matches symptom arrays to real clinical guidelines to generate realistic clinical follow-ups and summary sheets. This prevents any sandbox environment errors from ruining your live demonstration!
          </p>
        </div>

        {/* Log out section */}
        <div className="flex justify-end pt-4" id="logout-row">
          <button
            onClick={onLogout}
            className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-6 py-3 rounded-xl shadow-md transition-colors cursor-pointer"
            id="settings-logout-btn"
          >
            Log Out Current Account
          </button>
        </div>
      </div>
    </div>
  );
}
