import React from "react";
import { Activity, LayoutDashboard, History, PlusCircle, Settings, LogOut, Calendar, ClipboardCheck } from "lucide-react";

interface SidebarProps {
  role: 'patient' | 'doctor';
  user: any;
  activeView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ role, user, activeView, onNavigate, onLogout }: SidebarProps) {
  return (
    <aside className="w-64 bg-[#0F172A] text-white flex flex-col p-6 flex-shrink-0 border-r border-slate-800" id="main-sidebar">
      {/* Brand logo */}
      <div className="flex items-center gap-3 mb-10" id="sidebar-logo-container">
        <div className="w-9 h-9 bg-[#10B981] rounded-lg flex items-center justify-center text-white" id="logo-icon-container">
          <Activity className="w-5 h-5" id="sidebar-logo-icon" />
        </div>
        <span className="text-lg font-bold text-white tracking-tight" id="sidebar-logo-text">
          MedSight <span className="text-[#10B981]">AI</span>
        </span>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 space-y-1.5" id="sidebar-nav">
        {role === 'doctor' ? (
          <>
            <button
              onClick={() => onNavigate('doctor-dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer text-sm font-medium transition-all text-left ${
                activeView === 'doctor-dashboard'
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              id="nav-doctor-dashboard"
            >
              <LayoutDashboard className="w-4 h-4 text-[#10B981]" id="nav-db-icon" /> Dashboard
            </button>
            <button
              onClick={() => onNavigate('patient-history')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer text-sm font-medium transition-all text-left ${
                activeView === 'patient-history'
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              id="nav-patient-records"
            >
              <ClipboardCheck className="w-4 h-4 text-[#10B981]" id="nav-records-icon" /> Patient Records
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onNavigate('new-consultation')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer text-sm font-medium transition-all text-left ${
                activeView === 'new-consultation'
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              id="nav-new-intake"
            >
              <PlusCircle className="w-4 h-4 text-[#10B981]" id="nav-new-icon" /> Start New Intake
            </button>
            <button
              onClick={() => onNavigate('patient-history')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer text-sm font-medium transition-all text-left ${
                activeView === 'patient-history'
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              id="nav-my-history"
            >
              <History className="w-4 h-4 text-[#10B981]" id="nav-history-icon" /> Consultation History
            </button>
          </>
        )}

        <button
          onClick={() => onNavigate('settings')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer text-sm font-medium transition-all text-left ${
            activeView === 'settings'
              ? 'bg-white/10 text-white'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
          id="nav-settings"
        >
          <Settings className="w-4 h-4 text-[#10B981]" id="nav-settings-icon" /> Settings
        </button>
      </nav>

      {/* User profile details at the base */}
      <div className="pt-6 border-t border-slate-800 space-y-4" id="sidebar-user-section">
        <div className="flex items-center gap-3" id="user-info-tile">
          <div className="w-9 h-9 rounded-full bg-slate-700 border-2 border-[#10B981] flex items-center justify-center text-xs font-bold uppercase" id="user-avatar-placeholder">
            {user?.fullName?.substring(0, 2) || 'US'}
          </div>
          <div className="overflow-hidden" id="user-metadata">
            <span className="block text-xs font-bold text-white truncate" id="user-name">{user?.fullName || 'Active User'}</span>
            <span className="block text-[10px] text-slate-500 truncate capitalize" id="user-subtext">
              {role === 'doctor' ? (user?.specialty || 'General practice') : 'Patient Profile'}
            </span>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer text-xs font-medium transition-all text-left"
          id="sidebar-signout-btn"
        >
          <LogOut className="w-4 h-4" id="signout-icon" /> Sign Out
        </button>
      </div>
    </aside>
  );
}
