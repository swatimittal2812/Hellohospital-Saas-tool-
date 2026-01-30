
# Care Coordination & Personalisation Engine (Hello Hospital)
## Product Requirements Document (PRD)

**Version:** 1.1  
**Status:** Active Development / Technical Specification  
**Owner:** Senior Product Management Team  
**Confidentiality:** HIPAA/GDPR Sensitive  
**Target Delivery:** Q4 2024

---

## 1. Executive Summary
Hello Hospital is a **Human-in-the-loop (HITL)** care coordination platform designed to bridge the gap between cold, automated health bots and high-risk, unmonitored human communication. The platform allows clinical administrators to define immutable "Clinical Pathway Templates" (Protocols) while empowering care assistants to perform controlled personalisation of messages within strict safety guardrails.

## 2. Problem Statement
In regulated healthcare environments, patient communication often suffers from:
1.  **Rigidity:** Automated reminders lack the warmth and context needed for patient compliance.
2.  **Risk:** Allowing staff free-form text entry for medical advice leads to brand inconsistency, clinical errors, and liability.
3.  **Efficiency Gap:** Manual tracking of patient pathways across multiple providers is prone to human error.

## 3. Tech Stack Audit (Current Implementation)
*   **Framework:** React 19.0 (Native ES Modules via `esm.sh`).
*   **Language:** TypeScript 5.x (Strict Typing).
*   **Styling:** Tailwind CSS (Responsive Utility-First design).
*   **Architecture:** Schema-driven registry model.

---

## 4. Navigation Concepts

The platform utilizes a **"Dual-Axis Navigation"** philosophy to ensure clinical clarity and prevent "context-switching fatigue."

### 4.1 Axis 1: Structural Navigation (Sidebar)
*   **Concept:** Role-Based Access Control (RBAC). The application state is filtered by the user's role (Admin vs. Assistant).
*   **Behavior:** The sidebar manages "Global State Modules." When a user clicks "Protocols," they are viewing the entire library. When they click "Patients," they are viewing the entire roster.

### 4.2 Axis 2: Contextual Navigation (Drill-down)
*   **Concept:** "Registry-to-Action" flow.
*   **Behavior:** Users do not just view data; they "drill into" it. 
    *   *Admin Example:* Registry List -> Protocol Form -> Step Builder (Nested Navigation).
    *   *Assistant Example:* Patient Roster -> Protocol Instance View -> Variable Resolution Modal.
*   **Mental Model:** The user starts at a 30,000ft view (The Table) and dives into the 1ft view (The Message) using modal overlays or view-swapping to maintain the breadcrumb path.

---

## 5. How to Use Navigation

### 5.1 For Admins (The "Architect" Role)
*   **Clinics/Doctors Navigation:** Use this to establish the "System Variables" (Signatures, Phrasing). 
    *   *Workflow:* Select a Clinic -> Set the Global Signature -> Select a Doctor -> Set the custom closing.
*   **Protocols Navigation:** Use the **Sequence Builder** to design templates.
    *   *Named Wildcard Usage:* Admins should navigate to the "Sequence" section, add a step, and define "Named Wildcards" (e.g., "Prep Instruction"). This provides the hint that the Assistant will see later.
*   **Provider Mapping:** Navigate here to "Enable" or "Disable" specific care pathways for specific doctors. This controls what the Assistant is allowed to assign to a patient.

### 5.2 For Assistants (The "Care Coordinator" Role)
*   **Patient Roster Navigation:** The primary "Home" for the Assistant. 
    *   *Workflow:* Locate patient -> Click "Protocol" button. This navigates the UI into the **Patient Instance View**.
*   **Variable Resolution (HITL):** Once inside a Patient's protocol, navigate to "Pending" steps. Click "Resolve Variables." 
    *   *Named Wildcard Interaction:* Instead of seeing generic "Custom Label," the Assistant sees the Admin's hint (e.g., "Fasting Duration"). They enter the specific data and click "Resolve."
*   **Inbox/Triage Navigation:** Focus on **Priority-Driven Navigation.** The Assistant sorts by "Urgent" status to decide which patient thread requires immediate clinical attention.

---

## 6. System Architecture: The "Controlled Personalisation" Model
The application operates on a three-tier injection model:
1.  **Level 1 (Clinic Admin):** Globally locked variables (`ClinicName`, `Signature`).
2.  **Level 2 (Doctor Admin):** Provider-specific variables (`DoctorPhrasing`, `DisplayName`).
3.  **Level 3 (Assistant):** Patient-specific overrides (`ScanName`, `Date`, `Named Wildcards`).

---

## 7. Next Steps & Roadmap

### Step 1: Named Wildcard Selection (Q1 2025)
*   Evolution of free-text wildcards into "Restricted Choice" wildcards. 
*   Admin will define a list of options (e.g., "Fast 6 hours", "Fast 12 hours") so the Assistant can pick from a dropdown rather than typing, ensuring 100% clinical accuracy.

### Step 2: EHR/EMR Integration (API Pulls)
*   Implement background sync with hospital scheduling (HL7/FHIR).
*   Variables like `{{ScanName}}` and `{{Date}}` will move from "Assistant Entry" to "Automatic Injection" from the EHR, with the Assistant simply acting as a "Reviewer" before sending.

### Step 3: Hardened Audit Logging
*   Capture "Snapshots" of every variable resolution.
*   The system must record: *Who* changed a variable, *What* it was before, and *What* it was changed to, creating a legally defensible communication log.

### Step 4: Proactive Triage AI
*   Use LLM analysis to scan patient replies in the Inbox.
*   Automatically navigate "Concern" messages to the top of the queue and flag specific keywords (e.g., "Bleeding", "Fever") for immediate escalation.

---

## 8. Non-Functional Requirements
*   **Uptime:** 99.99% (Clinical communication is mission-critical).
*   **Auditability:** Every system decision (message trigger) and human decision (variable edit) must be traceable for 7 years.
*   **Responsiveness:** No lag in variable resolution (Preview must render in <50ms).

---
*Note: This document is for internal use by the Hello Hospital Engineering and Product teams. Distribution outside authorized parties is prohibited.*
