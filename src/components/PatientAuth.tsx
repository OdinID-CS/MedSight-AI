import React, { useState } from "react";
import { User, Mail, Calendar, Phone, Activity, ArrowRight, ArrowLeft } from "lucide-react";
import { motion } from "motion/react";

interface PatientAuthProps {
  mode: 'login' | 'register';
  onNavigate: (view: string) => void;
  onSetMode: (mode: 'login' | 'register') => void;
  onSuccess: (user: any) => void;
}

export default function PatientAuth({ mode, onNavigate, onSetMode, onSuccess }: PatientAuthProps) {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState<"Male" | "Female" | "Other" | "Prefer not to say">("Male");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const url = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const payload = mode === 'login' 
      ? { email, role: 'patient' }
      : { email, fullName, dateOfBirth, gender, phone, role: 'patient' };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Clinical authentication exception');
      }

      onSuccess(data.user);
    } catch (err: any) {
      setError(err.message || 'Connecting to database failed. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans" id="patient-auth-root">
      <div className="sm:mx-auto sm:w-full sm:max-w-md" id="patient-auth-header-block">
        <div className="flex justify-center" id="logo-wrapper">
          <button 
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-2 text-slate-800 hover:text-slate-950 transition-colors bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-200 cursor-pointer"
            id="back-to-landing-btn"
          >
            <ArrowLeft className="w-4 h-4" id="back-arrow" /> Back to Home
          </button>
        </div>
        <div className="mt-6 text-center" id="auth-title-container">
          <div className="inline-flex w-12 h-12 bg-emerald-500 rounded-2xl items-center justify-center text-white mb-3 shadow-md shadow-emerald-500/20" id="badge-icon">
            <Activity className="w-6 h-6" id="activity-icon" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900" id="auth-title">
            {mode === 'login' ? 'Patient Portal Log In' : 'Create Patient Profile'}
          </h2>
          <p className="mt-2 text-sm text-slate-600" id="auth-subtitle">
            {mode === 'login' 
              ? "Access your pre-consultation summaries & start new intakes" 
              : "Register your patient demographic parameters to begin adaptive intake"
            }
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md" id="auth-form-card-wrapper">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-900/5 sm:rounded-3xl sm:px-10 border border-slate-200" id="auth-form-card">
          <form className="space-y-6" onSubmit={handleSubmit} id="auth-form">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl p-3" id="auth-error-alert">
                {error}
              </div>
            )}

            {mode === 'register' && (
              <div className="space-y-5" id="register-fields-group">
                <div>
                  <label htmlFor="fullName" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider" id="lbl-fullname">
                    Full Legal Name
                  </label>
                  <div className="mt-1 relative rounded-md" id="input-fullname-wrapper">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User className="h-5 w-5" id="user-ic" />
                    </div>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      placeholder="e.g. Jonathan Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="pl-10 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-sm transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4" id="birth-gender-row">
                  <div>
                    <label htmlFor="dob" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider" id="lbl-dob">
                      Date of Birth
                    </label>
                    <div className="mt-1 relative rounded-md" id="input-dob-wrapper">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Calendar className="h-5 w-5" id="cal-ic" />
                      </div>
                      <input
                        id="dob"
                        name="dob"
                        type="date"
                        required
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="pl-10 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-sm transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="gender" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider" id="lbl-gender">
                      Gender Assigned
                    </label>
                    <select
                      id="select-gender"
                      name="gender"
                      value={gender}
                      onChange={(e: any) => setGender(e.target.value)}
                      className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-sm transition-all"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer Not to Say</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="phone" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider" id="lbl-phone">
                    Contact Phone Number
                  </label>
                  <div className="mt-1 relative rounded-md" id="input-phone-wrapper">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="h-5 w-5" id="phone-ic" />
                    </div>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="e.g. +1 (555) 019-2834"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pl-10 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-sm transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider" id="lbl-email">
                Email Address
              </label>
              <div className="mt-1 relative rounded-md" id="input-email-wrapper">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-5 w-5" id="mail-ic" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="e.g. patient@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-sm transition-all"
                />
              </div>
            </div>

            <div id="btn-submit-container">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-950 transition-all cursor-pointer disabled:opacity-50"
                id="submit-auth-btn"
              >
                {loading ? 'Processing Database...' : mode === 'login' ? 'Access Portal' : 'Generate Profile'}
                <ArrowRight className="w-4 h-4" id="submit-btn-arrow" />
              </button>
            </div>
          </form>

          <div className="mt-6" id="auth-toggle-panel">
            <div className="relative" id="auth-divider-container">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-3 text-slate-500 font-semibold tracking-wide">Or</span>
              </div>
            </div>

            <div className="mt-6 text-center text-sm" id="auth-toggle-trigger">
              {mode === 'login' ? (
                <button
                  type="button"
                  onClick={() => onSetMode('register')}
                  className="font-semibold text-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer"
                  id="go-to-register"
                >
                  Create a new clinical profile &rarr;
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSetMode('login')}
                  className="font-semibold text-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer"
                  id="go-to-login"
                >
                  Already registered? Sign in &rarr;
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
