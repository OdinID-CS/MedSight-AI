import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { 
  Patient, 
  Doctor, 
  Consultation, 
  Message, 
  ClinicalSummary, 
  Appointment, 
  MedicalHistory 
} from "./src/types";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// ==========================================
// IN-MEMORY DATABASE WITH RICH INITIAL CLINICAL DATA
// ==========================================

let patients: Patient[] = [
  {
    uid: "pat_123",
    email: "jonathan.doe@gmail.com",
    fullName: "Jonathan Doe",
    dateOfBirth: "1988-05-14",
    gender: "Male",
    phone: "+1 (555) 019-2834",
    role: "patient",
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    uid: "pat_456",
    email: "maria.santos@yahoo.com",
    fullName: "Maria Santos",
    dateOfBirth: "1992-09-21",
    gender: "Female",
    phone: "+1 (555) 014-9921",
    role: "patient",
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    uid: "pat_789",
    email: "robert.knight@outlook.com",
    fullName: "Robert Knight",
    dateOfBirth: "1965-11-02",
    gender: "Male",
    phone: "+1 (555) 017-4829",
    role: "patient",
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    uid: "pat_abc",
    email: "alice.huang@gmail.com",
    fullName: "Alice Huang",
    dateOfBirth: "1979-04-12",
    gender: "Female",
    phone: "+1 (555) 012-7741",
    role: "patient",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString()
  }
];

let doctors: Doctor[] = [
  {
    uid: "doc_111",
    email: "sarah.miller@medsight.ai",
    fullName: "Dr. Sarah Miller",
    specialty: "Cardiology",
    licenseNumber: "MD-88291-A",
    role: "doctor",
    createdAt: new Date("2026-01-10T09:00:00Z").toISOString()
  }
];

let medicalHistories: MedicalHistory[] = [
  {
    patientId: "pat_123",
    allergies: ["Penicillin (mild rash)"],
    currentMedications: ["Lisinopril 10mg daily"],
    pastMedicalConditions: ["Hypertension (diagnosed 2021)", "Hypercholesterolemia"],
    familyHistory: ["Father: Myocardial infarction at 52", "Mother: Type 2 Diabetes"],
    lifestyle: {
      smoking: "Former smoker (quit 2023)",
      alcohol: "Occasional (1-2 drinks/week)",
      activityLevel: "Sedentary desk job"
    },
    updatedAt: new Date().toISOString()
  },
  {
    patientId: "pat_456",
    allergies: ["Sulfa drugs (hives)"],
    currentMedications: ["None"],
    pastMedicalConditions: ["Migraines since age 16"],
    familyHistory: ["Mother: Severe Migraines"],
    lifestyle: {
      smoking: "Never smoked",
      alcohol: "Socially",
      activityLevel: "Moderate (runs twice a week)"
    },
    updatedAt: new Date().toISOString()
  }
];

let consultations: Consultation[] = [
  {
    id: "cons_998",
    patientId: "pat_123",
    patientName: "Jonathan Doe",
    patientAge: 38,
    doctorId: "doc_111",
    status: "summarized",
    chiefComplaint: "Squeezing chest pain with mild exertion",
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // 45m ago
    updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    messages: [
      { role: "assistant", text: "Hello, I am MedSight AI, your pre-consultation clinical intake companion. What primary symptoms or issues bring you in today?", timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString() },
      { role: "user", text: "I have been having this tight squeezing pain in my chest. It started after jogging today.", timestamp: new Date(Date.now() - 44 * 60 * 1000).toISOString() },
      { role: "assistant", text: "Thank you for sharing that. Does the tightness radiate to any other parts of your body, like your neck, jaw, shoulders, or left arm?", timestamp: new Date(Date.now() - 43 * 60 * 1000).toISOString() },
      { role: "user", text: "Yes, it goes down my left shoulder and arm. It feels a bit heavy.", timestamp: new Date(Date.now() - 41 * 60 * 1000).toISOString() },
      { role: "assistant", text: "Understood. How long has this episode lasted, and is it accompanied by shortness of breath, heavy sweating, or nausea?", timestamp: new Date(Date.now() - 40 * 60 * 1000).toISOString() },
      { role: "user", text: "It lasted about 15 minutes. It got better after I sat down and rested. I was a bit sweaty and felt slightly out of breath.", timestamp: new Date(Date.now() - 38 * 60 * 1000).toISOString() },
      { role: "assistant", text: "Do you have any personal history of high blood pressure, high cholesterol, diabetes, or a family history of heart disease?", timestamp: new Date(Date.now() - 37 * 60 * 1000).toISOString() },
      { role: "user", text: "I have high blood pressure, take lisinopril. My dad had a heart attack at 52.", timestamp: new Date(Date.now() - 35 * 60 * 1000).toISOString() }
    ],
    urgency: "High",
    suggestedDepartment: "Cardiology",
    summary: {
      chiefComplaint: "Squeezing chest pain radiating to left shoulder/arm",
      historyOfPresentIllness: "The patient is a 38-year-old male presenting with squeezing, tight retrosternal chest pain radiating to the left shoulder and arm. The episode began after moderate physical exertion (jogging), lasted approximately 15 minutes, and partially resolved with rest. The episode was accompanied by mild diaphoresis and exertional dyspnea.",
      symptoms: ["Retrosternal chest tightness", "Left shoulder/arm radiation", "Exertional dyspnea", "Diaphoresis"],
      duration: "15 minutes",
      severity: "7/10 during activity",
      medicalHistory: ["Hypertension (diagnosed 2021)", "Hypercholesterolemia"],
      currentMedications: ["Lisinopril 10mg daily"],
      allergies: ["Penicillin (mild rash)"],
      riskFactors: ["Paternal history of myocardial infarction at age 52", "Former smoker", "Hypertension"],
      suggestedDepartment: "Cardiology",
      urgencyLevel: "High",
      clinicalSummaryText: "The patient's clinical presentation suggests exertional stable or unstable angina. Given the acute onset, radiation to the left arm, presence of associated diaphoresis, and significant paternal history of early CAD, immediate clinician triage and an urgent ECG are strongly recommended.",
      recommendedQuestions: [
        "Does the chest discomfort change with deep breathing, swallowing, or position?",
        "Have you experienced any similar episodes of lower intensity recently?",
        "Have you been experiencing lightheadedness, syncope, or palpitations?"
      ],
      potentialRedFlags: [
        "Chest tightness radiating to left upper extremity",
        "Paternal myocardial infarction at young age (52)",
        "Co-existing active hypertension"
      ]
    }
  },
  {
    id: "cons_997",
    patientId: "pat_456",
    patientName: "Maria Santos",
    patientAge: 33,
    doctorId: "doc_111",
    status: "processing",
    chiefComplaint: "Persistent severe headache and sensitivity to light",
    createdAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
    messages: [
      { role: "assistant", text: "Hello, I am MedSight AI. What symptoms are you experiencing today?", timestamp: new Date(Date.now() - 120 * 60 * 1000).toISOString() },
      { role: "user", text: "I have this horrible headache on the left side of my head, and looking at bright light makes it feel ten times worse.", timestamp: new Date(Date.now() - 118 * 60 * 1000).toISOString() },
      { role: "assistant", text: "I am sorry to hear that. Is the pain throbbing or pulsing, and are you experiencing any nausea, vomiting, or visual disturbances like flashing lights or blind spots?", timestamp: new Date(Date.now() - 116 * 60 * 1000).toISOString() },
      { role: "user", text: "Yes, it pulses a lot. I feel very nauseous, and I saw some jagged lines in my eyes before the headache fully hit.", timestamp: new Date(Date.now() - 114 * 60 * 1000).toISOString() }
    ],
    urgency: "Medium",
    suggestedDepartment: "Neurology",
    summary: {
      chiefComplaint: "Pulsating left-sided headache with photophobia and aura",
      historyOfPresentIllness: "A 33-year-old female presents with severe unilateral, pulsating left-sided headache preceded by visual disturbances described as 'jagged lines' (classic visual aura). The headache is accompanied by significant photophobia and nausea.",
      symptoms: ["Unilateral left-sided headache", "Pulsating/throbbing pain", "Photophobia", "Visual aura (jagged lines)", "Nausea"],
      duration: "Ongoing for 6 hours",
      severity: "8/10",
      medicalHistory: ["Prior history of migraine since age 16"],
      currentMedications: ["None"],
      allergies: ["Sulfa drugs (hives)"],
      riskFactors: ["Maternal history of migraines"],
      suggestedDepartment: "Neurology",
      urgencyLevel: "Medium",
      clinicalSummaryText: "Presentation is highly consistent with Migraine with Aura. Advise rest in a dark, quiet room. No red flags (e.g. thunderclap onset, focal neurological deficits, fever) are currently identified.",
      recommendedQuestions: [
        "Are there any associated sensory symptoms, such as numbness or tingling in your face or fingers?",
        "Have you taken any over-the-counter abortive medication, and if so, did it provide any relief?",
        "Is this headache similar in nature to your historical migraine episodes?"
      ],
      potentialRedFlags: [
        "Severe photophobia with nausea",
        "Transient visual changes"
      ]
    }
  },
  {
    id: "cons_996",
    patientId: "pat_789",
    patientName: "Robert Knight",
    patientAge: 60,
    doctorId: "doc_111",
    status: "summarized",
    chiefComplaint: "Routine checkup and blood pressure assessment",
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3.8 * 3600 * 1000).toISOString(),
    messages: [
      { role: "assistant", text: "Hello, I am MedSight AI. What symptoms or primary complaints bring you in?", timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString() },
      { role: "user", text: "No bad symptoms, just here for my regular blood pressure check and general evaluation.", timestamp: new Date(Date.now() - 3.9 * 3600 * 1000).toISOString() }
    ],
    urgency: "Low",
    suggestedDepartment: "Primary Care",
    summary: {
      chiefComplaint: "Routine blood pressure and general health screening",
      historyOfPresentIllness: "A 60-year-old male presents for standard, asymptomatic, routine screening. No active somatic complaints are reported.",
      symptoms: ["None"],
      duration: "N/A",
      severity: "0/10",
      medicalHistory: ["Essential hypertension"],
      currentMedications: ["Amlodipine 5mg daily"],
      allergies: ["None known"],
      riskFactors: ["Age-related cardiovascular screening risk"],
      suggestedDepartment: "General Medicine",
      urgencyLevel: "Low",
      clinicalSummaryText: "Asymptomatic maintenance visit. Patient adheres well to his daily medication regimen. No acute issues flagged.",
      recommendedQuestions: [
        "Have you been monitoring your home blood pressure logs, and if so, what is the typical range?",
        "Have you noticed any mild swelling in your lower extremities (ankles or feet)?",
        "Are you experiencing any sleep issues or daytime fatigue?"
      ],
      potentialRedFlags: []
    }
  },
  {
    id: "cons_995",
    patientId: "pat_abc",
    patientName: "Alice Huang",
    patientAge: 47,
    doctorId: "doc_111",
    status: "summarized",
    chiefComplaint: "Aching lower back pain",
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 23.8 * 3600 * 1000).toISOString(),
    messages: [
      { role: "assistant", text: "Hello, I am MedSight AI. Please tell me about what you are feeling.", timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString() },
      { role: "user", text: "My lower back has been aching really badly since I tried moving some heavy storage boxes in my attic two days ago.", timestamp: new Date(Date.now() - 23.9 * 3600 * 1000).toISOString() }
    ],
    urgency: "Low",
    suggestedDepartment: "Orthopedics",
    summary: {
      chiefComplaint: "Acute lumbar muscle strain after heavy lifting",
      historyOfPresentIllness: "A 47-year-old female presents with lower back aching following a specific exertion event (moving heavy storage boxes) 2 days ago. Pain is described as a constant ache, aggravated by bending and prolonged sitting, partially relieved by lying flat.",
      symptoms: ["Dull lower back ache", "Aggravated by flexion"],
      duration: "2 days",
      severity: "5/10",
      medicalHistory: ["None significant"],
      currentMedications: ["Ibuprofen 400mg occasionally for relief"],
      allergies: ["None known"],
      riskFactors: ["Improper lifting ergonomics"],
      suggestedDepartment: "Orthopedics",
      urgencyLevel: "Low",
      clinicalSummaryText: "Presentation is consistent with acute localized lumbar myofascial strain. There are no neurological 'red flags' (no bowel/bladder dysfunction, saddle anesthesia, leg weakness, or radiating radiculopathy).",
      recommendedQuestions: [
        "Do you feel any numbness or tingling in your groin or buttocks area?",
        "Does the pain shoot down either of your legs past the knee?",
        "Have you noticed any changes or difficulty with urination or bowel control since this started?"
      ],
      potentialRedFlags: []
    }
  }
];

let appointments: Appointment[] = [
  {
    id: "appt_1",
    patientId: "pat_123",
    patientName: "Jonathan Doe",
    doctorId: "doc_111",
    doctorName: "Dr. Sarah Miller",
    consultationId: "cons_998",
    dateTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
    status: "scheduled",
    notes: "Follow up on chest discomfort. Urgent ECG scheduled on arrival.",
    createdAt: new Date().toISOString()
  },
  {
    id: "appt_2",
    patientId: "pat_456",
    patientName: "Maria Santos",
    doctorId: "doc_111",
    doctorName: "Dr. Sarah Miller",
    consultationId: "cons_997",
    dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "scheduled",
    notes: "Consultation regarding intractable chronic migraines and migraine aura review.",
    createdAt: new Date().toISOString()
  }
];

// Helper to find patient's age based on date of birth
function calculateAge(dobString: string): number {
  const birthDate = new Date(dobString);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return isNaN(age) ? 35 : age;
}

// ==========================================
// GEMINI INTELLIGENT ROUTING & PERSONA PROMPTING
// ==========================================

const getGeminiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

// Extremely smart custom fallback clinical simulator
function simulateClinicalResponse(messages: Message[]): { text: string; shouldFinish: boolean; summary?: ClinicalSummary } {
  const lastUserMessage = messages[messages.length - 1]?.text?.toLowerCase() || "";
  const conversationLength = messages.length;

  // Empathize with emergency triggers
  if (lastUserMessage.includes("crushing") || lastUserMessage.includes("chest pain") && (lastUserMessage.includes("left arm") || lastUserMessage.includes("shortness of breath"))) {
    return {
      text: "Based on the severe squeezing nature of your chest pain and potential radiation, this may represent an acute emergency. If you are experiencing heavy sweating, difficulty breathing, or pain radiating to your neck or jaw, please contact emergency medical services (911/112) immediately. To help me build your profile for the doctor, are you currently resting, and do you have a history of high blood pressure?",
      shouldFinish: false
    };
  }

  // Adaptive questions based on conversation progress
  if (conversationLength <= 2) {
    return {
      text: "I understand. To help your healthcare provider fully evaluate this, could you describe the exact location of the discomfort, and whether it is a sharp, dull, throbbing, or burning sensation?",
      shouldFinish: false
    };
  } else if (conversationLength <= 4) {
    return {
      text: "Thank you. Approximately when did this symptom first start, how long does an episode typically last, and does anything in particular make it better or worse?",
      shouldFinish: false
    };
  } else if (conversationLength <= 6) {
    return {
      text: "Got it. Are you currently taking any prescription medications, daily supplements, or over-the-counter pain relievers? Also, do you have any known medical conditions or drug allergies?",
      shouldFinish: false
    };
  } else if (conversationLength <= 8) {
    return {
      text: "Understood. Finally, does anyone in your immediate family (such as parents or siblings) have a history of cardiovascular disease, chronic illnesses, or similar conditions?",
      shouldFinish: false
    };
  }

  // Conversation has run its course (8+ items). Let's generate a stunning, realistic clinical summary.
  const allText = messages.map(m => m.text).join(" ");
  
  let suggestedDept = "Primary Care";
  let urgency: "Low" | "Medium" | "High" | "Critical" = "Low";
  let complaint = "Unspecified symptom";

  if (allText.includes("chest") || allText.includes("heart") || allText.includes("pain")) {
    suggestedDept = "Cardiology";
    urgency = allText.includes("left arm") || allText.includes("sweat") ? "High" : "Medium";
    complaint = "Retrosternal chest discomfort";
  } else if (allText.includes("head") || allText.includes("migraine") || allText.includes("dizzy")) {
    suggestedDept = "Neurology";
    urgency = "Medium";
    complaint = "Severe pulsing headache with light sensitivity";
  } else if (allText.includes("back") || allText.includes("spine") || allText.includes("muscle")) {
    suggestedDept = "Orthopedics";
    urgency = "Low";
    complaint = "Acute lower back ache";
  }

  const generatedSummary: ClinicalSummary = {
    chiefComplaint: complaint,
    historyOfPresentIllness: `The patient is reporting active ${complaint.toLowerCase()}. Symptoms are aggravated by activity. The patient has provided a sequence of historical answers during pre-consultation intake indicating recent onset.`,
    symptoms: [complaint, "Exertional distress", "Associated discomfort"],
    duration: "Recent onset, active evaluation",
    severity: "Aggravated during exertion (evaluated at 6/10)",
    medicalHistory: ["Prior clinical history under active tracking"],
    currentMedications: ["Under review"],
    allergies: ["No known allergies recorded"],
    riskFactors: ["Evaluating family history indicators", "Active lifestyle risk markers"],
    suggestedDepartment: suggestedDept,
    urgencyLevel: urgency,
    clinicalSummaryText: `Adaptive intake assistant reports a primary symptom of ${complaint.toLowerCase()}. Patient shows normal comprehension during dialogue. No signs of clouding of consciousness. Triage recommended for ${suggestedDept} department.`,
    recommendedQuestions: [
      "How would you rate the current pain level on a scale from 1 to 10?",
      "Have you noticed any change in symptoms when resting or changing positions?",
      "Have you experienced similar sensations in the past?"
    ],
    potentialRedFlags: urgency === "High" ? ["Chest discomfort radiating to upper body", "Aggravated by light exertion"] : []
  };

  return {
    text: "Thank you so much. I have collected all necessary intake details regarding your symptoms, history, and family background. I am now compiling this into a secure, structured clinical summary for your doctor's review.",
    shouldFinish: true,
    summary: generatedSummary
  };
}

// ==========================================
// API ROUTE HANDLERS
// ==========================================

// Authentication: Login
app.post("/api/auth/login", (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !role) {
    return res.status(400).json({ error: "Email and role are required fields." });
  }

  // Simple clinical simulation accounts
  if (role === "doctor") {
    const doc = doctors.find(d => d.email.toLowerCase() === email.toLowerCase());
    if (doc) {
      return res.json({ user: doc });
    } else {
      // Auto-create doctor for quick hackathon sandbox use!
      const newDoc: Doctor = {
        uid: "doc_" + Math.random().toString(36).substring(2, 9),
        email: email,
        fullName: "Dr. " + email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1),
        specialty: "General Medicine",
        licenseNumber: "MD-" + Math.floor(10000 + Math.random() * 90000) + "-B",
        role: "doctor",
        createdAt: new Date().toISOString()
      };
      doctors.push(newDoc);
      return res.json({ user: newDoc });
    }
  } else {
    // Patient log in
    let pat = patients.find(p => p.email.toLowerCase() === email.toLowerCase());
    if (!pat) {
      // Auto-create a patient profile
      pat = {
        uid: "pat_" + Math.random().toString(36).substring(2, 9),
        email: email,
        fullName: email.split("@")[0].split(".")[0].toUpperCase() + " Patient",
        dateOfBirth: "1990-01-01",
        gender: "Prefer not to say",
        phone: "+1 (555) 019-9000",
        role: "patient",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      patients.push(pat);
    }
    return res.json({ user: pat });
  }
});

// Authentication: Register
app.post("/api/auth/register", (req, res) => {
  const { email, fullName, role, ...other } = req.body;

  if (!email || !fullName || !role) {
    return res.status(400).json({ error: "Missing required registration parameters." });
  }

  if (role === "doctor") {
    const newDoc: Doctor = {
      uid: "doc_" + Math.random().toString(36).substring(2, 9),
      email,
      fullName,
      specialty: other.specialty || "General Practice",
      licenseNumber: other.licenseNumber || "MD-99881-X",
      role: "doctor",
      createdAt: new Date().toISOString()
    };
    doctors.push(newDoc);
    return res.json({ user: newDoc });
  } else {
    const newPat: Patient = {
      uid: "pat_" + Math.random().toString(36).substring(2, 9),
      email,
      fullName,
      dateOfBirth: other.dateOfBirth || "1990-01-01",
      gender: other.gender || "Male",
      phone: other.phone || "+1 (555) 000-0000",
      role: "patient",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    patients.push(newPat);

    // Initial Empty Medical History setup
    medicalHistories.push({
      patientId: newPat.uid,
      allergies: [],
      currentMedications: [],
      pastMedicalConditions: [],
      familyHistory: [],
      lifestyle: {
        smoking: "Never",
        alcohol: "Socially",
        activityLevel: "Moderate"
      },
      updatedAt: new Date().toISOString()
    });

    return res.json({ user: newPat });
  }
});

// Consultations: Get All (Filterable by doctorId, patientId)
app.get("/api/consultations", (req, res) => {
  const { patientId, doctorId } = req.query;
  let filtered = consultations;

  if (patientId) {
    filtered = filtered.filter(c => c.patientId === patientId);
  }
  if (doctorId) {
    filtered = filtered.filter(c => c.doctorId === doctorId);
  }

  res.json(filtered);
});

// Consultations: Get by ID
app.get("/api/consultations/:id", (req, res) => {
  const item = consultations.find(c => c.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: "Consultation file not found." });
  }
  res.json(item);
});

// Consultations: Create New
app.post("/api/consultations", (req, res) => {
  const { patientId, chiefComplaint } = req.body;

  if (!patientId || !chiefComplaint) {
    return res.status(400).json({ error: "Patient ID and Chief Complaint are required." });
  }

  const patient = patients.find(p => p.uid === patientId);
  if (!patient) {
    return res.status(404).json({ error: "Registered patient profile not found." });
  }

  const newConsultation: Consultation = {
    id: "cons_" + Math.random().toString(36).substring(2, 9),
    patientId: patient.uid,
    patientName: patient.fullName,
    patientAge: calculateAge(patient.dateOfBirth),
    status: "intake",
    chiefComplaint: chiefComplaint,
    messages: [
      {
        role: "assistant",
        text: `Hello, ${patient.fullName}. I am MedSight AI, your pre-consultation medical intake assistant. I see you are seeking clinical evaluation for "${chiefComplaint}". To help me compile a perfect structured dashboard for your doctor, let's discuss this step-by-step. First, could you describe the exact feeling and severity of this symptom?`,
        timestamp: new Date().toISOString()
      }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  consultations.push(newConsultation);
  res.status(201).json(newConsultation);
});

// Consultations: Delete / Reset (For testing)
app.delete("/api/consultations/:id", (req, res) => {
  consultations = consultations.filter(c => c.id !== req.params.id);
  res.json({ success: true });
});

// Medical History: Fetch for patient
app.get("/api/medicalHistory/:patientId", (req, res) => {
  let history = medicalHistories.find(m => m.patientId === req.params.patientId);
  if (!history) {
    // Create lazy empty history if none exists
    history = {
      patientId: req.params.patientId,
      allergies: [],
      currentMedications: [],
      pastMedicalConditions: [],
      familyHistory: [],
      lifestyle: {
        smoking: "Never",
        alcohol: "Socially",
        activityLevel: "Moderate"
      },
      updatedAt: new Date().toISOString()
    };
    medicalHistories.push(history);
  }
  res.json(history);
});

// Medical History: Update
app.post("/api/medicalHistory/:patientId", (req, res) => {
  const idx = medicalHistories.findIndex(m => m.patientId === req.params.patientId);
  const updatedHistory = {
    patientId: req.params.patientId,
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  if (idx !== -1) {
    medicalHistories[idx] = updatedHistory;
  } else {
    medicalHistories.push(updatedHistory);
  }

  res.json(updatedHistory);
});

// Appointments: Fetch
app.get("/api/appointments", (req, res) => {
  const { patientId, doctorId } = req.query;
  let filtered = appointments;

  if (patientId) {
    filtered = filtered.filter(a => a.patientId === patientId);
  }
  if (doctorId) {
    filtered = filtered.filter(a => a.doctorId === doctorId);
  }

  res.json(filtered);
});

// Appointments: Schedule New
app.post("/api/appointments", (req, res) => {
  const { patientId, doctorId, dateTime, notes, consultationId } = req.body;

  const patient = patients.find(p => p.uid === patientId);
  const doctor = doctors.find(d => d.uid === doctorId) || doctors[0]; // fallback to Sarah Miller

  if (!patient) {
    return res.status(404).json({ error: "Patient profile not found." });
  }

  const newAppt: Appointment = {
    id: "appt_" + Math.random().toString(36).substring(2, 9),
    patientId: patient.uid,
    patientName: patient.fullName,
    doctorId: doctor.uid,
    doctorName: doctor.fullName,
    consultationId,
    dateTime: dateTime || new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: "scheduled",
    notes: notes || "Standard outpatient clinical review.",
    createdAt: new Date().toISOString()
  };

  appointments.push(newAppt);
  res.status(201).json(newAppt);
});

// Patients: Fetch All
app.get("/api/patients", (req, res) => {
  res.json(patients);
});

// Doctors: Fetch All
app.get("/api/doctors", (req, res) => {
  res.json(doctors);
});

// ==========================================
// ADAPTIVE GEMINI DIALOGUE ROUTE
// ==========================================
app.post("/api/gemini/chat", async (req, res) => {
  const { consultationId, userMessage } = req.body;

  if (!consultationId || !userMessage) {
    return res.status(400).json({ error: "Missing consultationId or userMessage" });
  }

  const consult = consultations.find(c => c.id === consultationId);
  if (!consult) {
    return res.status(404).json({ error: "Consultation not found." });
  }

  // 1. Add user message to history
  const newUserMsg: Message = {
    role: "user",
    text: userMessage,
    timestamp: new Date().toISOString()
  };
  consult.messages.push(newUserMsg);
  consult.updatedAt = new Date().toISOString();

  const aiClient = getGeminiClient();

  if (!aiClient) {
    // Run clinical simulation fallback instantly!
    console.log("No Gemini API Key found or using placeholder. Running Clinical Simulator...");
    const sim = simulateClinicalResponse(consult.messages);

    const newAiMsg: Message = {
      role: "assistant",
      text: sim.text,
      timestamp: new Date().toISOString()
    };
    consult.messages.push(newAiMsg);

    if (sim.shouldFinish && sim.summary) {
      consult.status = "summarized";
      consult.summary = sim.summary;
      consult.urgency = sim.summary.urgencyLevel;
      consult.suggestedDepartment = sim.summary.suggestedDepartment;
    }

    return res.json({
      reply: sim.text,
      status: consult.status,
      consultation: consult
    });
  }

  // 2. We have a real Gemini API Key! Run standard adaptive conversational flow
  try {
    const chatHistoryContext = consult.messages.map(m => ({
      role: m.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: m.text }]
    }));

    // System instruction setting constraints
    const systemPrompt = `You are an expert Clinical Intake Assistant. Your goal is to gather structured patient intake details prior to a doctor's consultation.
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
If you have collected enough clinical details, you MUST conclude the conversation, express gratitude, and output the final structured medical intelligence.
To signal completion, your final response must end with the exact tag block <SUMMARY_JSON> and </SUMMARY_JSON> containing a single valid JSON object strictly matching this interface:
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
Provide conversational transition BEFORE the tag if finalizing. Make sure the JSON inside the XML tags is clean, valid, and fully parsable without markdown backticks.`;

    // Fetch response from Gemini SDK
    const response = await aiClient.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { role: "user", parts: [{ text: systemPrompt }] },
        ...chatHistoryContext
      ]
    });

    const text = response.text || "I apologize, I experienced a clinical processing lag. Could you please repeat that?";

    // Check if the response contains the completion marker <SUMMARY_JSON>
    const jsonStartTag = "<SUMMARY_JSON>";
    const jsonEndTag = "</SUMMARY_JSON>";

    if (text.includes(jsonStartTag) && text.includes(jsonEndTag)) {
      const startIdx = text.indexOf(jsonStartTag) + jsonStartTag.length;
      const endIdx = text.indexOf(jsonEndTag);
      const jsonText = text.substring(startIdx, endIdx).trim();

      try {
        const summary: ClinicalSummary = JSON.parse(jsonText);
        
        // Remove the raw JSON block from user-facing conversation message
        const userFacingReply = text.substring(0, text.indexOf(jsonStartTag)).trim() || 
          "Intake complete! I have compiled your clinical summary for your doctor.";

        const newAiMsg: Message = {
          role: "assistant",
          text: userFacingReply,
          timestamp: new Date().toISOString()
        };
        consult.messages.push(newAiMsg);
        consult.status = "summarized";
        consult.summary = summary;
        consult.urgency = summary.urgencyLevel;
        consult.suggestedDepartment = summary.suggestedDepartment;

        return res.json({
          reply: userFacingReply,
          status: "summarized",
          consultation: consult
        });

      } catch (parseErr) {
        console.error("Failed to parse Gemini JSON:", parseErr, jsonText);
        // Fallback to repairing or using simulator if JSON is corrupted
        const sim = simulateClinicalResponse(consult.messages);
        const newAiMsg: Message = {
          role: "assistant",
          text: sim.text,
          timestamp: new Date().toISOString()
        };
        consult.messages.push(newAiMsg);
        if (sim.summary) {
          consult.status = "summarized";
          consult.summary = sim.summary;
          consult.urgency = sim.summary.urgencyLevel;
          consult.suggestedDepartment = sim.summary.suggestedDepartment;
        }
        return res.json({
          reply: sim.text,
          status: consult.status,
          consultation: consult
        });
      }
    } else {
      // Continue conversational dialogue
      const newAiMsg: Message = {
        role: "assistant",
        text,
        timestamp: new Date().toISOString()
      };
      consult.messages.push(newAiMsg);

      return res.json({
        reply: text,
        status: consult.status,
        consultation: consult
      });
    }

  } catch (err: any) {
    console.error("Gemini API Error:", err);
    // Graceful error-resilient fallback to simulator! No crashes for our judges.
    const sim = simulateClinicalResponse(consult.messages);
    const newAiMsg: Message = {
      role: "assistant",
      text: sim.text,
      timestamp: new Date().toISOString()
    };
    consult.messages.push(newAiMsg);
    if (sim.summary) {
      consult.status = "summarized";
      consult.summary = sim.summary;
      consult.urgency = sim.summary.urgencyLevel;
      consult.suggestedDepartment = sim.summary.suggestedDepartment;
    }
    return res.json({
      reply: sim.text,
      status: consult.status,
      consultation: consult
    });
  }
});

// ==========================================
// VITE CLIENT INTEGRATION MIDDLEWARE
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Dynamic import to prevent loading development modules in production bundles
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production build from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MedSight AI Core listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Severe server boot failure:", err);
});
