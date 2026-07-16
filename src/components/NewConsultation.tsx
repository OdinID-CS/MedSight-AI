import React, { useState } from "react";
import { Activity, Clipboard, ArrowRight, Play } from "lucide-react";

interface NewConsultationProps {
  patient: any;
  onCreateConsultation: (complaint: string) => void;
}

export default function NewConsultation({ patient, onCreateConsultation }: NewConsultationProps) {
  const [complaint, setComplaint] = useState("");
  const [loading, setLoading] = useState(false);

  const presets = [
    {
      title: "Chest Discomfort",
      description: "Tight squeezing sensation in the chest area after light or moderate exercise.",
      text: "I have been having this tight squeezing chest pain that feels heavy and started after moderate jogging today."
    },
    {
      title: "Migraine & Photophobia",
      description: "Severe pulsing headache on one side of the head with visual lines and light sensitivity.",
      text: "I have a severe, pulsing left-sided headache with flashing lights and looks at bright light make it much worse."
    },
    {
      title: "Lumbar Strain",
      description: "Aching pain in lower back after lifting heavy storage containers.",
      text: "My lower back has been aching really badly since I tried moving some heavy storage boxes in my attic two days ago."
    },
    {
      title: "Asymptomatic Screening",
      description: "Standard routine cardiovascular assessment and medication refill validation.",
      text: "I do not have active bad symptoms, I am here for a routine blood pressure assessment and checkup."
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint.trim()) return;
    setLoading(true);
    onCreateConsultation(complaint);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-8 font-sans" id="new-consult-root">
      <div className="max-w-3xl mx-auto space-y-8" id="new-consult-container">
        {/* Header summary */}
        <div id="new-consult-intro">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight" id="consult-title">Initiate Clinical Pre-Consultation</h1>
          <p className="text-slate-600 text-sm mt-2" id="consult-subtitle">
            Welcome back, <strong className="text-slate-900">{patient?.fullName}</strong>. Please describe your symptoms. Our AI Intake Assistant will guide you through structured questioning to compile a summary for your doctor.
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm" id="consult-form-card">
          <form onSubmit={handleSubmit} className="space-y-4" id="consultation-form">
            <div>
              <label htmlFor="complaint-input" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2" id="lbl-complaint">
                Chief Complaint / Primary Symptom Description
              </label>
              <textarea
                id="complaint-input"
                required
                rows={4}
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                placeholder="Describe what you are feeling in your own words (e.g., location of discomfort, duration, triggers)..."
                className="block w-full rounded-xl border border-slate-300 p-3.5 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm transition-all"
              />
            </div>
            <div className="flex justify-end" id="btn-submit-wrapper">
              <button
                type="submit"
                disabled={loading || !complaint.trim()}
                className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-md shadow-slate-900/10 cursor-pointer disabled:opacity-50 text-sm"
                id="start-intake-btn"
              >
                {loading ? 'Booting Intake Assistant...' : 'Start Pre-Consultation Intake'}
                <ArrowRight className="w-4 h-4" id="intake-btn-arrow" />
              </button>
            </div>
          </form>
        </div>

        {/* Rapid Presets Panel */}
        <div className="space-y-4" id="presets-panel">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider" id="presets-header">
            <Clipboard className="w-4 h-4 text-emerald-500" id="presets-ic" />
            Or click a common Clinical Preset (Perfect for review testing)
          </div>
          <div className="grid sm:grid-cols-2 gap-4" id="presets-grid">
            {presets.map((preset, index) => (
              <div
                key={index}
                onClick={() => setComplaint(preset.text)}
                className={`p-4 bg-white rounded-2xl border transition-all cursor-pointer text-left hover:shadow-md hover:border-emerald-300 ${
                  complaint === preset.text 
                    ? 'border-emerald-500 bg-emerald-50/20 ring-1 ring-emerald-500' 
                    : 'border-slate-200'
                }`}
                id={`preset-card-${index}`}
              >
                <div className="flex items-center justify-between mb-1" id={`preset-meta-${index}`}>
                  <span className="font-bold text-slate-900 text-sm" id={`preset-title-${index}`}>{preset.title}</span>
                  <Play className={`w-3 h-3 ${complaint === preset.text ? 'text-emerald-500' : 'text-slate-400'}`} id={`preset-play-${index}`} />
                </div>
                <p className="text-xs text-slate-500 leading-relaxed" id={`preset-desc-${index}`}>{preset.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Disclaimer Safety Reminder */}
        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-start gap-3" id="safety-disclaimer-box">
          <Activity className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" id="disclaimer-ic" />
          <div>
            <h4 className="text-xs font-bold text-red-950 uppercase" id="safety-disclaimer-title">Safety & Scope Guardrails</h4>
            <p className="text-xs text-red-800 leading-relaxed mt-1" id="safety-disclaimer-desc">
              If you are experiencing sudden severe shortness of breath, sudden numbness, or heavy central crushing chest pain that radiates, please stop this pre-consultation and proceed directly to your nearest Emergency Department or dial emergency services immediately.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
