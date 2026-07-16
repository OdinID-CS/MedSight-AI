import React, { useState } from "react";
import { Stethoscope, Mail, ArrowRight, ArrowLeft, Shield } from "lucide-react";
import { motion } from "motion/react";

interface DoctorAuthProps {
  onNavigate: (view: string) => void;
  onSuccess: (user: any) => void;
}

export default function DoctorAuth({ onNavigate, onSuccess }: DoctorAuthProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent, customEmail?: string) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");

    const targetEmail = customEmail || email;
    if (!targetEmail) {
      setError("Please input your clinical email credentials.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail, role: 'doctor' })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Server rejected doctor credential review.');
      }

      onSuccess(data.user);
    } catch (err: any) {
      setError(err.message || 'Connecting to database failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans" id="doctor-auth-root">
      <div className="sm:mx-auto sm:w-full sm:max-w-md" id="doctor-auth-header">
        <div className="flex justify-center" id="logo-block">
          <button 
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-2 text-slate-800 hover:text-slate-950 transition-colors bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-200 cursor-pointer"
            id="doc-back-btn"
          >
            <ArrowLeft className="w-4 h-4" id="back-ar" /> Back to Home
          </button>
        </div>
        <div className="mt-6 text-center" id="doc-title-panel">
          <div className="inline-flex w-12 h-12 bg-slate-900 rounded-2xl items-center justify-center text-emerald-400 mb-3 shadow-lg" id="doc-badge-icon">
            <Stethoscope className="w-6 h-6" id="steth-icon" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900" id="doc-title">
            Clinician Portal Log In
          </h2>
          <p className="mt-2 text-sm text-slate-600" id="doc-subtitle">
            Secure clinical interface for patient pre-consultation review
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md" id="doc-form-wrapper">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-900/5 sm:rounded-3xl sm:px-10 border border-slate-200" id="doc-form-card">
          <form className="space-y-6" onSubmit={(e) => handleLogin(e)} id="doc-login-form">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl p-3" id="doc-auth-error">
                {error}
              </div>
            )}

            {/* Quick Access Hackathon Shortcuts */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3" id="quick-access-box">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1" id="shortcut-lbl">
                <Shield className="w-3.5 h-3.5 text-emerald-500" id="shortcut-icon" /> Hackathon Shortcut Credentials
              </span>
              <p className="text-xs text-slate-500" id="shortcut-desc">
                Log in instantly using pre-populated test data profiles:
              </p>
              <div className="flex flex-col gap-2" id="shortcut-buttons">
                <button
                  type="button"
                  onClick={(e) => handleLogin(e, "sarah.miller@medsight.ai")}
                  className="w-full flex items-center justify-between text-left text-xs bg-white hover:bg-slate-100 border border-slate-200 p-2.5 rounded-xl font-medium text-slate-700 transition-all cursor-pointer"
                  id="quick-login-sarah"
                >
                  <div>
                    <span className="block font-semibold text-slate-950" id="sarah-name">Dr. Sarah Miller</span>
                    <span className="text-[10px] text-slate-500" id="sarah-dept">Cardiology Dept. (Reviewer view)</span>
                  </div>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full" id="tap-tag">Tap to enter</span>
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="doc-email" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider" id="lbl-doc-email">
                Or enter custom Clinician Email
              </label>
              <div className="mt-1 relative rounded-md" id="input-doc-email-wrapper">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-5 w-5" id="mail-ic" />
                </div>
                <input
                  id="doc-email"
                  name="email"
                  type="email"
                  required
                  placeholder="e.g. sarah.miller@medsight.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-sm transition-all"
                />
              </div>
            </div>

            <div id="btn-doc-submit-container">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-950 transition-all cursor-pointer disabled:opacity-50"
                id="doc-submit-btn"
              >
                {loading ? 'Authenticating Clinician...' : 'Secure Access'}
                <ArrowRight className="w-4 h-4" id="doc-btn-ar" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
