export type AccidentType = 'Rear-End' | 'T-Bone' | 'Head-On' | 'Sideswipe' | 'Pedestrian' | 'Rollover' | 'Commercial Trucking' | 'Rideshare';

export type CaseStatus = 'Intake' | 'Medical Treatment' | 'Demand Letter Draft' | 'Negotiation' | 'Litigation' | 'Settled';

export interface MedicalProvider {
  id: string;
  providerName: string;
  serviceType: 'Chiropractic' | 'ER Hospital' | 'MRI Diagnostics' | 'Orthopedic Surgery' | 'Physical Therapy' | 'Specialist Consultation';
  totalBilled: number;
  lienResolvedAmount: number | null; // null means not negotiated yet
  status: 'Pending' | 'Negotiated' | 'Paid';
}

export interface CaseHistoryPoint {
  date: string;
  medicalExpense: number;
  offer: number;
}

export interface LegalDocument {
  id: string;
  title: string;
  category: 'Demand Letter' | 'Settlement Agreement' | 'HIPAA Release' | 'Investigation Report' | 'Notice of Representation' | 'Medical Request';
  dateCreated: string;
  status: 'Draft' | 'Sent' | 'Approved' | 'Executed';
  htmlContent: string;
}

export interface ClientAppointment {
  id: string;
  title: string;
  date: string;
  time: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  type: 'In-person' | 'Zoom' | 'Phone Call';
}

export interface SecureMessage {
  id: string;
  sender: 'Attorney' | 'Client' | 'System';
  text: string;
  timestamp: string;
}

export interface CaseLogPoint {
  id: string;
  timestamp: string;
  category: string;
  type: string;
  notes: string;
}

export interface SubTask {
  id: string;
  text: string;
  completed: boolean; // Corresponds to completed_status
  due_date?: string | null; // Nullable TIMESTAMP
  date_added?: string; // DEFAULT CURRENT_TIMESTAMP
}

export interface CaseRecord {
  id: string;
  orgId: string; // Isolated under specific organization
  clientName: string;
  clientAge: number;
  clientPhone: string;
  clientEmail: string;
  accidentDate: string;
  accidentType: AccidentType;
  accidentDescription: string;
  impactSpeedClient: number; // in mph
  impactSpeedDefendant: number; // in mph
  vehicleClient: string;
  vehicleDefendant: string;
  insuranceClient: string;
  insuranceDefendant: string;
  policyLimitClient: number; // e.g. 50000
  policyLimitDefendant: number; // e.g. 100000
  adjusterName: string;
  adjusterPhone: string;
  adjusterEmail: string;
  caseStatus: CaseStatus;
  medicalProviders: MedicalProvider[];
  lastOffer: number;
  lastDemand: number;
  notes: string;
  liensResolved: boolean;
  citationIssued: 'Client' | 'Defendant' | 'None' | 'Both';
  liabilitySplit: number; // Defendant responsibility % (0-100)
  
  // New CRM Features Added
  officerName?: string;
  officerPhone?: string;
  history: CaseHistoryPoint[];
  documents: LegalDocument[];
  appointments: ClientAppointment[];
  messages: SecureMessage[];
  interactionLogs: CaseLogPoint[];
  priority?: 'High' | 'Medium' | 'Low';
  checklist?: SubTask[];
  ui_preferences?: {
    task_sort_order: 'date_added' | 'due_date' | 'completed_status';
  };
}

export interface AISuggestionResponse {
  liabilityAssessment: string;
  injuryAnalysis: string;
  settlementRange: {
    low: number;
    medium: number;
    high: number;
  };
  demandLetter: string;
  statuteOfLimitationsWarning: string;
  leveragePoints: string[];
}

