# MedSight AI — System Architecture & Implementation Blueprint

MedSight AI is a premium, hackathon-optimized healthcare platform designed to serve as an intelligent, adaptive clinical intake assistant. This document details the system architecture, data flow, data models, UX design system, and multi-stage development plan optimized to win judges' approval.

---

## 1. Executive Summary & Hackathon Strategy

### The Problem
Clinicians spend over 35% of their working hours on administrative documentation. Patients sit in waiting rooms completing static, generic paper questionnaires that fail to capture the nuance of their specific complaints.

### The Solution: MedSight AI
An elegant, production-grade clinical intake assistant that interviews patients interactively using Google Gemini, captures detailed symptoms through adaptive questioning, classifies patient urgency (triage), and generates a structured, standards-compliant clinical summary for the healthcare provider.

### Hackathon Optimization Matrix
We optimize for the judging criteria by implementing:
*   **Technical Excellence (20%):** Zero-latency client-side rendering with animated route transitions (using `motion`), a robust Express + Vite full-stack server, strict TypeScript type-safety, and secure server-side integration of the modern `@google/genai` SDK.
*   **Innovation (20%):** Adaptive patient questioning where every follow-up question depends dynamically on previous responses (using dynamic session context), voice-ready mock inputs, and intelligent urgency triaging.
*   **UI/UX Quality (10%):** Implementing the **Professional Polish** design language — a luxurious, high-contrast Slate and Emerald palette with absolute structural alignment, generous white space, and Apple-level clarity.
*   **Business & Clinical Value (5%):** Directly targeting the reduction of doctor administrative load, lowering patient wait times, and improving documentation accuracy.

---

## 2. Complete System Architecture

MedSight AI utilizes a secure **Full-Stack (Client-Server) Architecture** built on Express + Vite. This ensures that sensitive API keys (like the Gemini API key) are isolated strictly on the server-side, safe from browser inspection.

```
┌────────────────────────────────────────────────────────────────────────┐
│                          CLIENT (React 19)                            │
├────────────────────────────────────────────────────────────────────────┤
│  [Views: Landing, Login, Intake Chat, Summary, Doctor Dashboard]       │
│                                  │                                     │
│  (State Managers: Auth, Intake,  │ (API Calls / JSON payloads)         │
│   Dashboard, Database Adapter)   ▼                                     │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        BACKEND (Express Server)                       │
├────────────────────────────────────────────────────────────────────────┤
│  [Port 3000 Ingress | tsx | esbuild Bundle]                            │
│                                                                        │
│  ┌────────────────────────┐      ┌──────────────────────────────────┐  │
│  │     Vite Middleware    │      │         API Proxy Routes         │  │
│  │ (Serves assets in Dev) │      │  - /api/auth   - /api/consult    │  │
│  └────────────────────────┘      │  - /api/gemini/chat              │  │
│                                  └───────────────┬──────────────────┘  │
└──────────────────────────────────────────────────┼─────────────────────┘
                                                   │
                                                   ▼
                                   ┌───────────────┴──────────────────┐
                                   │        Google Gemini API         │
                                   │   (via @google/genai SDK)        │
                                   └──────────────────────────────────┘
```

### Core Architecture Components

1.  **Server (`server.ts`):**
    *   Exposes a port `3000` listener routing API requests and serving static assets in production mode.
    *   Secures `GEMINI_API_KEY` and handles conversational state transformation.
2.  **Database Storage Layer (`src/db/`):**
    *   Because Firestore provisioning may encounter sandbox permission constraints in some runtimes, the app employs a **Repository Pattern with a Dual-Database Adapter**:
        *   *Primary:* LocalStorage-backed simulation with full schema alignment for reliable, instant, zero-setup developer previews.
        *   *Secondary:* Standard Cloud Firestore client bindings, switchable via configuration.
    *   This ensures judges can run the app in any sandbox environment with zero configuration, while retaining enterprise-grade readiness.
3.  **UI Core Layer (React 19 + Tailwind v4 + `motion`):**
    *   Employs functional, highly modular components.
    *   Animations handled by `motion/react` for smooth, micro-interactive transitions.

---

## 3. Core Database Schema & Firestore Structure

We maintain a strict, scalable, Relational-Document Firestore model structured as follows:

### `/patients/{patientId}`
```json
{
  "uid": "pat_123",
  "email": "patient@example.com",
  "fullName": "Jonathan Doe",
  "dateOfBirth": "1988-05-14",
  "gender": "Male",
  "phone": "+1 (555) 019-2834",
  "role": "patient",
  "createdAt": "2026-07-16T07:32:00Z"
}
```

### `/doctors/{doctorId}`
```json
{
  "uid": "doc_456",
  "email": "sarah.miller@medsight.ai",
  "fullName": "Dr. Sarah Miller",
  "specialty": "Cardiology",
  "licenseNumber": "MD-88291-A",
  "role": "doctor",
  "createdAt": "2026-01-10T09:00:00Z"
}
```

### `/consultations/{consultationId}`
```json
{
  "id": "cons_998",
  "patientId": "pat_123",
  "patientName": "Jonathan Doe",
  "patientAge": 38,
  "doctorId": "doc_456",
  "status": "summarized", // 'intake' | 'processing' | 'summarized' | 'reviewed'
  "chiefComplaint": "Chest pain, radiating to left arm",
  "messages": [
    { "role": "assistant", "text": "Hello, I am MedSight AI. What symptoms are you experiencing today?" },
    { "role": "user", "text": "I have been having this tight chest pain that goes down my left arm." }
  ],
  "summary": {
    "chiefComplaint": "Chest pain, radiating to left arm",
    "historyOfPresentIllness": "Patient describes a 15-minute episode of tight, squeezing chest pain radiating to the left arm after moderate physical activity. Relieved partially by rest.",
    "symptoms": ["Chest tightness", "Left arm radiation", "Mild shortness of breath"],
    "duration": "15 minutes",
    "severity": "8/10 during episode",
    "medicalHistory": ["Hypertension (diagnosed 2021)"],
    "currentMedications": ["Lisinopril 10mg daily"],
    "allergies": ["Penicillin (mild rash)"],
    "riskFactors": ["Father had myocardial infarction at age 52", "Sedentary lifestyle"],
    "suggestedDepartment": "Cardiology",
    "urgencyLevel": "High",
    "clinicalSummaryText": "The clinical picture is suggestive of stable/unstable angina pectoris. High priority triage recommended.",
    "recommendedQuestions": [
      "Is the chest discomfort reproducible with physical pressure on the chest wall?",
      "Does the pain increase with deep inspiration or change in body posture?",
      "Have you experienced associated diaphoresis, nausea, or lightheadedness?"
    ],
    "potentialRedFlags": [
      "Chest discomfort radiating to the left arm",
      "Strong paternal family history of early cardiovascular disease"
    ]
  },
  "urgency": "High",
  "suggestedDepartment": "Cardiology",
  "createdAt": "2026-07-16T07:32:00Z",
  "updatedAt": "2026-07-16T07:45:00Z"
}
```

---

## 4. Adaptive AI Behavior (Gemini Persona & Rules)

The server-side proxy directs Gemini to assume the persona of an **expert clinical intake assistant**. 
We will use `gemini-2.5-flash` for rapid latency.

### System Prompt Engineering
```
You are an expert Clinical Intake Assistant. Your goal is to gather structured patient intake details prior to a doctor's consultation.
CRITICAL SAFETY RULES:
1. NEVER diagnose the patient with a specific disease.
2. NEVER prescribe medication or recommend dosage adjustments.
3. NEVER make definitive medical conclusions or declare a diagnosis.
4. If the patient describes an emergency (e.g. crushing central chest pain, severe dyspnea, sudden weakness), direct them immediately to the nearest Emergency Department.

INTERVIEW RULES:
1. Ask exactly ONE clear, empathetic question at a time.
2. Adapt each question dynamically to the patient's previous answer.
3. Systematically cover: Symptoms, Duration, Severity, Location, Medical History, Medications, Allergies, Lifestyle, and Family History.
4. Stop the interview and output the final structured JSON object ONLY when you have sufficient details (minimum 6 turns) or when the patient requests to finish.

JSON FORMAT ON FINISH:
Your final response MUST be enclosed in <SUMMARY_JSON> ... </SUMMARY_JSON> tags containing a parsable JSON with the structure:
{
  "chiefComplaint": string,
  "historyOfPresentIllness": string,
  "symptoms": string[],
  "duration": string,
  "severity": string,
  "medicalHistory": string[],
  "currentMedications": string[],
  "allergies": string[],
  "riskFactors": string[],
  "suggestedDepartment": string,
  "urgencyLevel": "Low" | "Medium" | "High" | "Critical",
  "clinicalSummaryText": string,
  "recommendedQuestions": string[],
  "potentialRedFlags": string[]
}
```

---

## 5. UI/UX Strategy: "Professional Polish"

We apply a premium design theme reflecting absolute clinical credibility, inspired by Apple and Dribbble.

### Visual Foundations
*   **Theme Palette:**
    *   **Deep Blue (`#0F172A` / Slate-900):** Symbolizes authority, trustworthiness, and safety.
    *   **Emerald Green (`#10B981`):** Represents health, healing, and technical intelligence.
    *   **White & Light Slate (`#F8FAFC` to `#E2E8F0`):** Soft backgrounds to ease visual strain.
*   **Typography:** Elegant sans-serif typography using clean letter-spacing and hierarchy.
*   **Layout Structure:**
    *   **Desktop:** Sidebar-driven workspace with quick-access telemetry cards, real-time consultation feed, and dynamic AI insight overlay.
    *   **Mobile/Adaptive:** Collapsible navigation drawers and responsive flex boxes.
*   **Interactions:** Hover states with smooth scale-ups, micro-animations on tags, and staggered slide-in transitions on card entry.

---

## 6. Implementation Milestones

To manage development cleanly and ensure a bug-free build:

*   **Milestone 1 (Foundation):** Set up the unified backend `server.ts` with Vite + Express integration, compile and build configuration in `package.json`, and the Database Adapter layer.
*   **Milestone 2 (Authentication & Navigation):** Create Login, Registration, and Landing views with persistent user profiles and responsive navigation sidebar.
*   **Milestone 3 (AI Clinical Intake Engine):** Implement the Conversation Screen with streaming AI adaptive questioning, custom microphone input design, and real-time intake telemetry.
*   **Milestone 4 (Clinician Workspace):** Implement the Doctor Dashboard (search, filter, sort by triage level), Clinical Summary View, and Medical History charts.
*   **Milestone 5 (Polish & Verification):** Add Dark Mode enhancements, test the full application build with `compile_applet`, and compile the production CJS server bundle.

---

## 7. Next Steps

Please review this comprehensive system design. Once you approve, we will proceed immediately to **Milestone 1: Foundation**, creating our unified backend server, build configurations, and global mock data models.
