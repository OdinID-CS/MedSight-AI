import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import LandingPage from "./components/LandingPage";
import PatientAuth from "./components/PatientAuth";
import DoctorAuth from "./components/DoctorAuth";
import DoctorDashboard from "./components/DoctorDashboard";
import NewConsultation from "./components/NewConsultation";
import IntakeChat from "./components/IntakeChat";
import ClinicalSummaryScreen from "./components/ClinicalSummaryScreen";
import PatientHistory from "./components/PatientHistory";
import SettingsView from "./components/Settings";
import { Consultation } from "./types";

export default function App() {
  const [activeView, setActiveView] = useState<string>("landing");
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<'patient' | 'doctor'>("patient");
  const [currentConsultation, setCurrentConsultation] = useState<Consultation | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [patientAuthMode, setPatientAuthMode] = useState<'login' | 'register'>("login");

  // Restore session from localStorage on initial load
  useEffect(() => {
    const storedUser = localStorage.getItem("medsight_user");
    const storedRole = localStorage.getItem("medsight_role");
    const storedView = localStorage.getItem("medsight_view");

    if (storedUser && storedRole) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setRole(storedRole as 'patient' | 'doctor');
      setActiveView(storedView || (storedRole === 'doctor' ? 'doctor-dashboard' : 'new-consultation'));
    }
  }, []);

  // Update session storage whenever states shift
  const handleSetUserSession = (userData: any, userRole: 'patient' | 'doctor', initialView: string) => {
    setUser(userData);
    setRole(userRole);
    setActiveView(initialView);
    localStorage.setItem("medsight_user", JSON.stringify(userData));
    localStorage.setItem("medsight_role", userRole);
    localStorage.setItem("medsight_view", initialView);
  };

  const handleNavigate = (view: string) => {
    setActiveView(view);
    localStorage.setItem("medsight_view", view);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentConsultation(null);
    localStorage.removeItem("medsight_user");
    localStorage.removeItem("medsight_role");
    localStorage.removeItem("medsight_view");
    setActiveView("landing");
  };

  // Create a new intake consultation
  const handleCreateConsultation = async (complaint: string) => {
    try {
      const response = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId: user.uid, chiefComplaint: complaint })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to boot intake assistant");
      }

      setCurrentConsultation(data);
      handleNavigate("intake-chat");
    } catch (err) {
      console.error("Clinical creation error:", err);
    }
  };

  // Send patient message in pre-consultation chat
  const handleSendMessage = async (text: string) => {
    if (!currentConsultation) return;

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ consultationId: currentConsultation.id, userMessage: text })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "API interaction failed.");
      }

      // Update current dialogue logs
      setCurrentConsultation(data.consultation);

      // Trigger transition to Clinical Summary with simulated "AI Processing" screen
      if (data.status === "summarized") {
        setIsProcessing(true);
        setTimeout(() => {
          setIsProcessing(false);
          handleNavigate("clinical-summary");
        }, 5500); // 5.5s compilation delay for high fidelity experience!
      }
    } catch (err) {
      console.error("Dialogue message exchange exception:", err);
    }
  };

  // Close dialogue and force immediate synthesis
  const handleForceSummarize = async () => {
    if (!currentConsultation) return;
    setIsProcessing(true);
    
    try {
      // Send a terminating cue
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          consultationId: currentConsultation.id, 
          userMessage: "Please finalize the interview now and compile my clinical summary report." 
        })
      });

      const data = await response.json();
      setCurrentConsultation(data.consultation);

      setTimeout(() => {
        setIsProcessing(false);
        handleNavigate("clinical-summary");
      }, 5500);

    } catch (err) {
      console.error("Forced synthesis error:", err);
      setIsProcessing(false);
    }
  };

  // Schedule appointment
  const handleScheduleAppointment = async (consultationId: string, notes: string) => {
    try {
      await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: user.uid,
          consultationId,
          notes
        })
      });
    } catch (err) {
      console.error("Scheduling synchronization failure:", err);
    }
  };

  const handleSelectConsultation = (consultation: Consultation) => {
    setCurrentConsultation(consultation);
    if (consultation.status === "summarized") {
      handleNavigate("clinical-summary");
    } else {
      handleNavigate("intake-chat");
    }
  };

  // Render authentication screens
  if (activeView === "landing") {
    return (
      <LandingPage 
        onNavigate={handleNavigate} 
        onSetRole={(r) => {
          setRole(r);
          setPatientAuthMode(r === 'patient' ? 'login' : 'login');
        }} 
      />
    );
  }

  if (activeView === "login" || activeView === "register") {
    if (role === "doctor") {
      return (
        <DoctorAuth 
          onNavigate={handleNavigate} 
          onSuccess={(u) => handleSetUserSession(u, "doctor", "doctor-dashboard")} 
        />
      );
    } else {
      return (
        <PatientAuth 
          mode={activeView === "login" ? "login" : "register"}
          onNavigate={handleNavigate}
          onSetMode={(m) => {
            setPatientAuthMode(m);
            handleNavigate(m);
          }}
          onSuccess={(u) => handleSetUserSession(u, "patient", "new-consultation")}
        />
      );
    }
  }

  // Render workspace layout with Sidebar navigation
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50" id="medsight-workspace">
      {/* Permanent sidebar layout */}
      <Sidebar 
        role={role} 
        user={user} 
        activeView={activeView} 
        onNavigate={handleNavigate} 
        onLogout={handleLogout} 
      />

      {/* Main viewport */}
      <main className="flex-1 overflow-hidden flex flex-col" id="workspace-viewport">
        {activeView === "doctor-dashboard" && role === "doctor" && (
          <DoctorDashboard 
            doctor={user}
            onNavigate={handleNavigate}
            onSelectConsultation={handleSelectConsultation}
          />
        )}

        {activeView === "new-consultation" && role === "patient" && (
          <NewConsultation 
            patient={user}
            onCreateConsultation={handleCreateConsultation}
          />
        )}

        {activeView === "intake-chat" && currentConsultation && (
          <IntakeChat 
            consultation={currentConsultation}
            onSendMessage={handleSendMessage}
            onForceSummarize={handleForceSummarize}
            isProcessing={isProcessing}
          />
        )}

        {activeView === "clinical-summary" && currentConsultation && (
          <ClinicalSummaryScreen 
            consultation={currentConsultation}
            onNavigate={handleNavigate}
            onScheduleAppointment={handleScheduleAppointment}
          />
        )}

        {activeView === "patient-history" && (
          <PatientHistory 
            user={user}
            role={role}
            onSelectConsultation={handleSelectConsultation}
          />
        )}

        {activeView === "settings" && (
          <SettingsView 
            user={user}
            role={role}
            onLogout={handleLogout}
          />
        )}
      </main>
    </div>
  );
}
