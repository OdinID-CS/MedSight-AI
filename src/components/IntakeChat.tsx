import React, { useState, useRef, useEffect } from "react";
import { Mic, Send, Activity, HelpCircle, Loader2, Sparkles, Check, ArrowRight, Ban } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Message, Consultation } from "../types";

interface IntakeChatProps {
  consultation: Consultation;
  onSendMessage: (text: string) => Promise<void>;
  onForceSummarize: () => void;
  isProcessing: boolean;
}

export default function IntakeChat({ consultation, onSendMessage, onForceSummarize, isProcessing }: IntakeChatProps) {
  const [inputText, setInputText] = useState("");
  const [recording, setRecording] = useState(false);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [consultation.messages, isProcessing]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || sending) return;

    setSending(true);
    const text = inputText;
    setInputText("");
    await onSendMessage(text);
    setSending(false);
  };

  // Mock voice intake dictation helper
  const toggleVoiceRecording = () => {
    if (recording) {
      setRecording(false);
      setInputText("I am experiencing a slight heaviness in my left shoulder, and it feels like a heavy weight is pressing on my upper rib cage when I walk upstairs.");
    } else {
      setRecording(true);
      setInputText("");
    }
  };

  // Clinical synthesis loading milestones
  const processingMilestones = [
    "Structuring patient demographic parameters...",
    "Analyzing chief complaint symptom hierarchy...",
    "Scanning primary family history CAD/disease indicators...",
    "Reviewing safety bounds & medication contradictions...",
    "Generating suggested medical departments & triage flags...",
    "Compiling critical questions checklist for clinician review..."
  ];

  const [milestoneIndex, setMilestoneIndex] = useState(0);
  useEffect(() => {
    if (isProcessing) {
      setMilestoneIndex(0);
      const interval = setInterval(() => {
        setMilestoneIndex((prev) => (prev < processingMilestones.length - 1 ? prev + 1 : prev));
      }, 2200);
      return () => clearInterval(interval);
    }
  }, [isProcessing]);

  return (
    <div className="flex-1 flex overflow-hidden bg-slate-50 relative font-sans" id="intake-chat-container">
      {/* Active AI Dialogue Space */}
      <div className="flex-1 flex flex-col h-full overflow-hidden" id="chat-left-workspace">
        {/* Chat Telemetry Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between flex-shrink-0" id="chat-telemetry-header">
          <div className="flex items-center gap-3" id="telemetry-meta">
            <div className="relative" id="pulsing-radar">
              <span className="absolute inline-flex h-3 w-3 rounded-full bg-emerald-400 opacity-75 animate-ping"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900" id="session-lbl">Intake ID: {consultation.id}</h2>
              <p className="text-[10px] text-slate-500 font-medium" id="session-complaint">Chief Complaint: {consultation.chiefComplaint}</p>
            </div>
          </div>

          {/* Animated Electrocardiogram (ECG) telemetry representation */}
          <div className="hidden md:flex items-center gap-4 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100" id="ecg-telemetry-bar">
            <div className="flex items-center gap-2 text-slate-400" id="ecg-status-block">
              <Activity className="w-4 h-4 text-emerald-500 animate-pulse" id="ecg-pulse-icon" />
              <span className="text-[10px] font-mono font-bold tracking-wider text-slate-500" id="ecg-lbl">ECG TELEMETRY STABLE</span>
            </div>
            <svg className="w-24 h-6 text-emerald-500" viewBox="0 0 100 24" id="ecg-svg">
              <path 
                d="M0,12 L30,12 L35,6 L40,18 L45,12 L50,12 L55,0 L60,24 L65,12 L70,12 L100,12" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="1.5"
                className="animate-[dash_2.5s_linear_infinite]"
                style={{ strokeDasharray: "100", strokeDashoffset: "0" }}
              />
            </svg>
          </div>
        </div>

        {/* Message Log */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-4" 
          id="messages-scroll-area"
        >
          {consultation.messages.map((msg, index) => {
            const isAi = msg.role === "assistant";
            return (
              <div 
                key={index}
                className={`flex ${isAi ? "justify-start" : "justify-end"}`}
                id={`message-bubble-row-${index}`}
              >
                <div 
                  className={`max-w-xl rounded-2xl p-4 text-sm leading-relaxed shadow-sm transition-all ${
                    isAi 
                      ? "bg-white text-slate-800 border border-slate-200" 
                      : "bg-[#0F172A] text-white"
                  }`}
                  id={`message-content-${index}`}
                >
                  <div className="flex items-center gap-2 mb-1.5 border-b pb-1 border-slate-100/50" id={`msg-meta-${index}`}>
                    <span className={`text-[9px] font-extrabold uppercase tracking-widest ${isAi ? "text-[#10B981]" : "text-emerald-400"}`}>
                      {isAi ? "AI Intake Assistant" : "Patient Response"}
                    </span>
                    <span className="text-[8px] opacity-60 ml-auto font-mono">
                      {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex justify-start" id="ai-typing-bubble">
              <div className="bg-white rounded-2xl p-4 text-sm text-slate-500 border border-slate-200 flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-[#10B981] animate-spin" />
                <span>MedSight AI reviewing response...</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick action buttons for the patient */}
        <div className="px-6 py-2 bg-slate-100/60 border-t border-slate-200 flex gap-2 items-center overflow-x-auto flex-shrink-0" id="quick-action-bar">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex-shrink-0">Suggestions:</span>
          <button 
            onClick={() => setInputText("No family history of heart disease that I am aware of.")}
            className="text-[11px] bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-full transition-colors font-medium whitespace-nowrap cursor-pointer"
            id="suggestion-no-history"
          >
            No family history of heart issue
          </button>
          <button 
            onClick={() => setInputText("I have high blood pressure and take medication daily.")}
            className="text-[11px] bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-full transition-colors font-medium whitespace-nowrap cursor-pointer"
            id="suggestion-high-bp"
          >
            I have high blood pressure
          </button>
          <button 
            onClick={() => setInputText("I do not have any known drug or food allergies.")}
            className="text-[11px] bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-full transition-colors font-medium whitespace-nowrap cursor-pointer"
            id="suggestion-no-allergies"
          >
            No known drug allergies
          </button>
        </div>

        {/* Chat input block */}
        <div className="bg-white border-t border-slate-200 p-4 flex-shrink-0" id="chat-input-row">
          <form onSubmit={handleSend} className="flex gap-3 items-center" id="input-form">
            {/* Dictation mic toggle */}
            <button
              type="button"
              onClick={toggleVoiceRecording}
              className={`p-3 rounded-xl transition-all cursor-pointer border ${
                recording 
                  ? 'bg-red-500 text-white border-red-600 animate-pulse' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200'
              }`}
              title={recording ? "Stop Dictation" : "Dictate Symptoms (Voice demo)"}
              id="voice-mic-btn"
            >
              <Mic className="w-5 h-5" />
            </button>

            <input
              type="text"
              required
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={recording ? "Listening... Click mic to stop and dictation will pre-fill." : "Type your clinical answer..."}
              className="flex-1 p-3 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-[#10B981] placeholder-slate-400"
              disabled={recording}
              id="chat-text-input"
            />

            <button
              type="submit"
              disabled={sending || !inputText.trim() || recording}
              className="p-3 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
              id="send-message-btn"
            >
              <Send className="w-5 h-5" id="send-ic" />
            </button>
          </form>

          {/* Voice active recording overlay */}
          <AnimatePresence>
            {recording && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mt-3 bg-red-50/80 border border-red-200 p-3 rounded-xl flex items-center justify-between"
                id="voice-recording-visualizer"
              >
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-ping"></span>
                  <span className="text-xs font-semibold text-red-950">Active Mic Dictation Mockup</span>
                  <div className="flex gap-0.5 items-end h-3" id="sound-bars">
                    <span className="w-1 bg-red-500 h-3 animate-pulse"></span>
                    <span className="w-1 bg-red-500 h-1.5 animate-pulse delay-75"></span>
                    <span className="w-1 bg-red-500 h-4 animate-pulse delay-150"></span>
                    <span className="w-1 bg-red-500 h-2.5 animate-pulse delay-100"></span>
                  </div>
                </div>
                <button 
                  onClick={toggleVoiceRecording}
                  className="text-xs bg-red-600 text-white px-2.5 py-1 rounded-lg hover:bg-red-700 transition-colors font-semibold"
                  id="stop-mic-btn"
                >
                  Apply Voice Text
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-500" id="chat-input-footer">
            <span id="chat-turn-indicator">Conversation rounds recorded: {consultation.messages.length}</span>
            <button
              onClick={onForceSummarize}
              className="flex items-center gap-1.5 font-bold text-[#10B981] hover:text-emerald-700 transition-colors cursor-pointer"
              id="force-summary-btn"
            >
              Compile Clinical Summary Now <Sparkles className="w-4.5 h-4.5 text-yellow-500" />
            </button>
          </div>
        </div>
      </div>

      {/* AI PROCESSING MODAL SCREEN (Overlays entire screen when processing) */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#0F172A]/95 z-50 flex flex-col justify-center items-center p-8 text-white"
            id="processing-overlay"
          >
            <div className="max-w-md w-full space-y-8 text-center" id="processing-inner">
              {/* Spinning Diagnostic Medical Ring */}
              <div className="relative w-24 h-24 mx-auto" id="spinning-ring-container">
                <div className="absolute inset-0 rounded-full border-4 border-slate-800"></div>
                <div className="absolute inset-0 rounded-full border-4 border-[#10B981] border-t-transparent animate-spin"></div>
                <Activity className="absolute inset-0 w-8 h-8 m-auto text-[#10B981] animate-pulse" id="processing-pulse" />
              </div>

              <div className="space-y-2" id="processing-text-block">
                <span className="text-[11px] font-extrabold uppercase text-[#10B981] tracking-widest block animate-pulse">MedSight AI Intelligence Core</span>
                <h3 className="text-2xl font-bold tracking-tight">Synthesizing Clinical Summary</h3>
                <p className="text-slate-400 text-sm">
                  Gemini is mapping interview dialogues to outbound structured JSON schemas for physician review.
                </p>
              </div>

              {/* Progress Milestones Checklist */}
              <div className="bg-slate-800/50 border border-slate-700/60 p-5 rounded-2xl space-y-3.5 text-left" id="milestones-checklist">
                {processingMilestones.map((milestone, idx) => {
                  const isDone = idx < milestoneIndex;
                  const isActive = idx === milestoneIndex;
                  return (
                    <div 
                      key={idx}
                      className={`flex items-center gap-3 text-xs transition-opacity duration-300 ${
                        isDone || isActive ? "opacity-100" : "opacity-30"
                      }`}
                      id={`milestone-row-${idx}`}
                    >
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        isDone 
                          ? 'bg-emerald-500 text-slate-900' 
                          : isActive 
                            ? 'border border-[#10B981] text-[#10B981] animate-pulse' 
                            : 'border border-slate-600 text-slate-600'
                      }`}>
                        {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                      </div>
                      <span className={`font-semibold ${isActive ? "text-[#10B981]" : isDone ? "text-slate-300" : "text-slate-500"}`}>
                        {milestone}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="text-[10px] text-slate-500 font-mono" id="processing-meta-info">
                STATUS: COMPILING_SUMMARY | PORT: 3000 | CORE: GEMINI_2.5_FLASH
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
