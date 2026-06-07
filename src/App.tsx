import React, { useState, useEffect } from "react";
import { CaseRecord, CaseStatus, AccidentType, LegalDocument, ClientAppointment, CaseLogPoint } from "./types";
import { INITIAL_CASES } from "./data";
import CollisionSandbox from "./components/CollisionSandbox";
import MedicalLedger from "./components/MedicalLedger";
import AICaseAnalyzer from "./components/AICaseAnalyzer";
import DialerDesk from "./components/DialerDesk";
import SettlementProjection from "./components/SettlementProjection";
import DocumentAssembly from "./components/DocumentAssembly";
import CommunicationHub from "./components/CommunicationHub";
import LawLibraryAndOSINT from "./components/LawLibraryAndOSINT";
import CrashScraperDesk from "./components/CrashScraperDesk";
import GoogleWorkspaceHub from "./components/GoogleWorkspaceHub";
import CaseComparison from "./components/CaseComparison";
import CaseTimeline from "./components/CaseTimeline";
import { Bell } from "lucide-react";

// Recharts visualization components
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from "recharts";

import { 
  Building, Briefcase, Calendar, CheckCircle2, ChevronRight, Gavel, Mail, 
  MapPin, Phone, Scale, Search, ShieldCheck, Sparkles, User, UserPlus, 
  FileText, Settings, AlertTriangle, RefreshCw, Layers, Edit3, Save, 
  Compass, DollarSign, Activity, LogOut, Check, ChevronDown, Lock, CreditCard, ShieldAlert, BadgeInfo, Download,
  Globe, Database, Printer, CheckSquare
} from "lucide-react";

import { motion } from "motion/react";

const AUTO_ASSIGN_WORKFLOWS: Record<string, string[]> = {
  "Commercial Trucking": [
    "Request FMCSA Electronic Logging Device (ELD) Data",
    "Issue Spoliation Letter for Black Box Data",
    "Verify Commercial Policy Limits"
  ],
  "Rear-End": [
    "Request Police Report",
    "Verify Defendant Insurance Info",
    "Order Property Damage Photos"
  ],
  "Rideshare": [
    "Preserve Uber/Lyft Digital Ride Receipt",
    "Identify Third-Party Liability Umbrella Policies"
  ]
};

export default function App() {
  // Master cases state
  const [cases, setCases] = useState<CaseRecord[]>(() => {
    const local = localStorage.getItem("pi_crm_cases");
    return local ? JSON.parse(local) : INITIAL_CASES;
  });

  // Secure Auth State
  const [loggedInUser, setLoggedInUser] = useState<string | null>(() => {
    return localStorage.getItem("pi_crm_user_email") || null;
  });
  const [currentOrgId, setCurrentOrgId] = useState<string | null>(() => {
    return localStorage.getItem("pi_crm_org_id") || null;
  });
  const [isSuperuserMode, setIsSuperuserMode] = useState<boolean>(() => {
    return localStorage.getItem("pi_crm_superuser") === "true";
  });

  // Custom newly registered law organizations list state (saved locally)
  const [registeredOrgs, setRegisteredOrgs] = useState<Array<{ id: string; name: string }>>(() => {
    const defaultOrgs = [
      { id: "apex", name: "Apex Injury Law, LLP" },
      { id: "vanguard", name: "Vanguard Litigators" }
    ];
    const local = localStorage.getItem("pi_crm_registered_orgs");
    return local ? JSON.parse(local) : defaultOrgs;
  });

  // Active Stripe subscriptions list of org IDs: by default, Apex is pre-subscribed, Vanguard is trialing (unpaid) to demo the paywall
  const [subscribedOrgs, setSubscribedOrgs] = useState<string[]>(() => {
    const defaultSubs = ["apex", "superuser"];
    const local = localStorage.getItem("pi_crm_subscribed_orgs");
    return local ? JSON.parse(local) : defaultSubs;
  });

  // Stripe elements payment modal state
  const [showPaywallModal, setShowPaywallModal] = useState(false);
  const [stripeCardNum, setStripeCardNum] = useState("");
  const [stripeExpiry, setStripeExpiry] = useState("");
  const [stripeCvc, setStripeCvc] = useState("");
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  // Auth Inputs
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginOrg, setLoginOrg] = useState("apex");

  const [regOrgName, setRegOrgName] = useState("");
  const [regAttorneyEmail, setRegAttorneyEmail] = useState("");

  // Grid list filters
  const [selectedCaseId, setSelectedCaseId] = useState<string>("");
  const [selectedCaseIds, setSelectedCaseIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [superuserOrgFilter, setSuperuserOrgFilter] = useState<string>("All");

  // Lead Intake modal form
  const [showIntakeForm, setShowIntakeForm] = useState(false);
  const [intakeName, setIntakeName] = useState("");
  const [intakeAge, setIntakeAge] = useState<number>(30);
  const [intakePhone, setIntakePhone] = useState("");
  const [intakeEmail, setIntakeEmail] = useState("");
  const [intakeAccidentType, setIntakeAccidentType] = useState<AccidentType>("Rear-End");
  const [intakeDescription, setIntakeDescription] = useState("");
  const [intakeClientSpeed, setIntakeClientSpeed] = useState<number>(0);
  const [intakeDefendantSpeed, setIntakeDefendantSpeed] = useState<number>(35);
  const [intakeClientVehicle, setIntakeClientVehicle] = useState("");
  const [intakeDefVehicle, setIntakeDefVehicle] = useState("");
  const [intakeClientInsurance, setIntakeClientInsurance] = useState("");
  const [intakeDefInsurance, setIntakeDefInsurance] = useState("");
  const [intakePolicyLimitClient, setIntakePolicyLimitClient] = useState<number>(100000);
  const [intakePolicyLimitDef, setIntakePolicyLimitDef] = useState<number>(100000);
  const [intakeAdjuster, setIntakeAdjuster] = useState("");
  const [intakeAdjusterEmail, setIntakeAdjusterEmail] = useState("");
  
  // Responding officer fields
  const [intakeOfficerName, setIntakeOfficerName] = useState("Officer J. Martinez (Badge #482)");
  const [intakeOfficerPhone, setIntakeOfficerPhone] = useState("(312) 555-9051");
  const [intakePriority, setIntakePriority] = useState<"High" | "Medium" | "Low">("Medium");

  // Tabs within Case Workspace
  // 'profile' | 'mechanics' | 'ledger' | 'projection' | 'documents' | 'communication' | 'law' | 'ai' | 'crawler' | 'workspace' | 'comparison'
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<"profile" | "mechanics" | "ledger" | "projection" | "documents" | "communication" | "law" | "ai" | "crawler" | "workspace" | "comparison">("profile");
  const [showAlertDropdown, setShowAlertDropdown] = useState(false);

  // High-Volume Task Tracker Workspace states
  const [taskSearchTerm, setTaskSearchTerm] = useState("");
  const [bulkSelectedTaskIds, setBulkSelectedTaskIds] = useState<string[]>([]);
  const [showSqlDialog, setShowSqlDialog] = useState(false);

  // Synchronize master persistent changes
  useEffect(() => {
    localStorage.setItem("pi_crm_cases", JSON.stringify(cases));
  }, [cases]);

  useEffect(() => {
    localStorage.setItem("pi_crm_registered_orgs", JSON.stringify(registeredOrgs));
  }, [registeredOrgs]);

  useEffect(() => {
    localStorage.setItem("pi_crm_subscribed_orgs", JSON.stringify(subscribedOrgs));
  }, [subscribedOrgs]);

  // On Login matching org, default select appropriate initial case
  useEffect(() => {
    if (loggedInUser && currentOrgId) {
      const allowedCases = isSuperuserMode 
        ? cases 
        : cases.filter(c => c.orgId === currentOrgId);
      if (allowedCases.length > 0) {
        setSelectedCaseId(allowedCases[0].id);
      } else {
        setSelectedCaseId("");
      }
    }
  }, [loggedInUser, currentOrgId, isSuperuserMode]);

  // Active selected case helper
  const selectedCase = cases.find((c) => c.id === selectedCaseId) || (isSuperuserMode ? cases[0] : cases.find(c => c.orgId === currentOrgId));

  // Determine if active org has Stripe clearance
  const isCurrentOrgSubscribed = currentOrgId ? subscribedOrgs.includes(currentOrgId) : false;

  // Upcoming deadlines/court dates scheduled inside next 48h relative to June 7, 2026 20:15
  const upcomingAlerts = React.useMemo(() => {
    const activeCases = isSuperuserMode ? cases : cases.filter(c => c.orgId === currentOrgId);
    const alertList: Array<{
      caseId: string;
      clientName: string;
      apptId: string;
      title: string;
      date: string;
      time: string;
      type: string;
      hoursRemaining: number;
    }> = [];

    const currentMs = new Date("2026-06-07T20:15:06Z").getTime();
    const fortyEightHoursMs = currentMs + (48 * 60 * 60 * 1000);

    activeCases.forEach((c) => {
      if (c.appointments) {
        c.appointments.forEach((appt) => {
          if (appt.status === "Scheduled") {
            try {
              const apptTimeText = appt.time || "12:00 PM";
              const timeMatch = apptTimeText.match(/^(\d+):(\d+)\s*(AM|PM)$/i);
              let hr = 12;
              let min = 0;
              if (timeMatch) {
                hr = parseInt(timeMatch[1]);
                min = parseInt(timeMatch[2]);
                const mode = timeMatch[3].toUpperCase();
                if (mode === "PM" && hr < 12) hr += 12;
                if (mode === "AM" && hr === 12) hr = 0;
              }
              const apptDateSplit = appt.date.split("-");
              if (apptDateSplit.length === 3) {
                const yr = parseInt(apptDateSplit[0]);
                const mo = parseInt(apptDateSplit[1]) - 1; // 0-indexed
                const dy = parseInt(apptDateSplit[2]);
                const apptDateTime = new Date(yr, mo, dy, hr, min, 0, 0);
                const apptMs = apptDateTime.getTime();

                if (apptMs >= currentMs && apptMs <= fortyEightHoursMs) {
                  const diffMs = apptMs - currentMs;
                  const hoursRemaining = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(1));
                  alertList.push({
                    caseId: c.id,
                    clientName: c.clientName,
                    apptId: appt.id,
                    title: appt.title,
                    date: appt.date,
                    time: appt.time,
                    type: appt.type,
                    hoursRemaining
                  });
                }
              }
            } catch (e) {
              // Ignore invalid dates
            }
          }
        });
      }
    });

    return alertList.sort((a, b) => a.hoursRemaining - b.hoursRemaining);
  }, [cases, currentOrgId, isSuperuserMode]);

  // Handler for custom logins
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) return;

    const emailLower = loginEmail.toLowerCase().trim();

    // Superuser Rank Credentials Check
    if (emailLower === "romey.apps@gmail.com" || emailLower === "admin@superuser.com") {
      setLoggedInUser(emailLower);
      setCurrentOrgId("superuser");
      setIsSuperuserMode(true);
      localStorage.setItem("pi_crm_user_email", emailLower);
      localStorage.setItem("pi_crm_org_id", "superuser");
      localStorage.setItem("pi_crm_superuser", "true");
      return;
    }

    // Standard client org check
    setLoggedInUser(emailLower);
    setCurrentOrgId(loginOrg);
    setIsSuperuserMode(false);
    localStorage.setItem("pi_crm_user_email", emailLower);
    localStorage.setItem("pi_crm_org_id", loginOrg);
    localStorage.setItem("pi_crm_superuser", "false");
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    setCurrentOrgId(null);
    setIsSuperuserMode(false);
    setSelectedCaseId("");
    localStorage.removeItem("pi_crm_user_email");
    localStorage.removeItem("pi_crm_org_id");
    localStorage.removeItem("pi_crm_superuser");
  };

  // Organization self-registration
  const handleRegisterOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regOrgName || !regAttorneyEmail) {
      alert("Please complete the required registration fields.");
      return;
    }

    const nextOrgId = "org-" + Math.floor(100 + Math.random() * 900);
    const newOrg = { id: nextOrgId, name: regOrgName };

    setRegisteredOrgs([...registeredOrgs, newOrg]);

    // Pre-populate 1 mock case for this registered organization so it works from line 1!
    const preCase: CaseRecord = {
      id: "PI-" + Math.floor(1000 + Math.random() * 9000),
      orgId: nextOrgId,
      clientName: "Valerie K. Jenkins",
      clientAge: 42,
      clientPhone: "(206) 555-0912",
      clientEmail: "valerie.jenkins42@example.com",
      accidentDate: new Date().toISOString().split("T")[0],
      accidentType: "T-Bone",
      accidentDescription: "Side impact crash at local commercial bypass intersection. Defendant failed to yield to lane control parameters.",
      impactSpeedClient: 25,
      impactSpeedDefendant: 40,
      vehicleClient: "2021 Honda CR-V",
      vehicleDefendant: "2019 GMC Yukon",
      insuranceClient: "State Farm",
      insuranceDefendant: "Allstate Commercial Division",
      policyLimitClient: 100000,
      policyLimitDefendant: 300000,
      adjusterName: "Marcus Vance",
      adjusterPhone: "(888) 555-0922",
      adjusterEmail: "mvance@allstate.com",
      caseStatus: "Intake",
      medicalProviders: [
        {
          id: "m-new-" + Date.now(),
          providerName: "Seattle Trauma Ortho Clinic",
          serviceType: "ER Hospital",
          totalBilled: 9400,
          lienResolvedAmount: null,
          status: "Pending"
        }
      ],
      lastOffer: 0,
      lastDemand: 30000,
      notes: "Initial medical chart requested. Responding officer direct dial included below.",
      liensResolved: false,
      citationIssued: "Defendant",
      liabilitySplit: 100,
      officerName: "Officer K. Sterling (Badge #114)",
      officerPhone: "(206) 555-4811",
      history: [
        { date: "Day 1", medicalExpense: 9400, offer: 0 }
      ],
      documents: [],
      appointments: [],
      messages: [],
      interactionLogs: []
    };

    setCases(prev => [preCase, ...prev]);

    // Automatically log into newly registered organization
    setLoggedInUser(regAttorneyEmail.toLowerCase().trim());
    setCurrentOrgId(nextOrgId);
    setIsSuperuserMode(false);
    localStorage.setItem("pi_crm_user_email", regAttorneyEmail.toLowerCase().trim());
    localStorage.setItem("pi_crm_org_id", nextOrgId);
    localStorage.setItem("pi_crm_superuser", "false");

    // Clean form
    setRegOrgName("");
    setRegAttorneyEmail("");
    alert(`Congratulations! ${newOrg.name} is successfully onboarded. Click 'Upgrade' to clear trial limits!`);
  };

  // Stripe Elements custom checkout session simulator
  const handleStripePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripeCardNum || !stripeCvc || !stripeExpiry) {
      alert("Please complete the secure Stripe card token lines.");
      return;
    }

    setPaymentProcessing(true);

    // Simulate elements validation and transactional webhook delay
    setTimeout(() => {
      if (currentOrgId) {
        setSubscribedOrgs(prev => [...prev, currentOrgId]);
      }
      setPaymentProcessing(false);
      setShowPaywallModal(false);
      setStripeCardNum("");
      setStripeExpiry("");
      setStripeCvc("");
      alert("STRIPE WEBHOOK CONFIRMED: Payment parsed successfully! Organization premium license is now permanently UNLOCKED.");
    }, 2000);
  };

  // Global case values calculations
  const totalOutstandingMedSpecials = cases.reduce((sum, c) => {
    return sum + c.medicalProviders.reduce((mSum, m) => mSum + m.totalBilled, 0);
  }, 0);

  const activeClaimsCoveragePool = cases.reduce((sum, c) => sum + c.policyLimitDefendant, 0);
  const totalSettledRecoveryCount = cases.filter((c) => c.caseStatus === "Settled").length;
  const totalAdjusterOffersSum = cases.reduce((sum, c) => sum + c.lastOffer, 0);

  // Search filter implementation
  const filteredCases = cases.filter((c) => {
    // Org filter
    const matchesOrg = isSuperuserMode 
      ? (superuserOrgFilter === "All" || c.orgId === superuserOrgFilter)
      : c.orgId === currentOrgId;

    const matchesSearch = c.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.insuranceDefendant.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || c.caseStatus === statusFilter;
    return matchesOrg && matchesSearch && matchesStatus;
  });

  // Handle updates inside selected case properties (propages down to sub-components)
  const handleUpdateCase = (updatedCase: CaseRecord) => {
    const nextCases = cases.map((c) => (c.id === updatedCase.id ? updatedCase : c));
    setCases(nextCases);
  };

  // Logging centralized timelines
  const handleLogInteraction = (category: string, type: string, text: string) => {
    if (!selectedCase) return;
    const newLog: CaseLogPoint = {
      id: "log-" + Date.now(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      category,
      type,
      notes: text
    };

    const updated = {
      ...selectedCase,
      interactionLogs: [newLog, ...(selectedCase.interactionLogs || [])]
    };
    handleUpdateCase(updated);
  };

  // High-volume bulk action milepost shift
  const handleBulkStatusUpdate = (newStatus: string) => {
    setCases((prev) => {
      return prev.map((c) => {
        if (selectedCaseIds.includes(c.id)) {
          const freshLog: CaseLogPoint = {
            id: "log-bulk-" + Date.now() + "-" + Math.floor(Math.random() * 100),
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            category: "Milestone",
            type: "Bulk Status Shift",
            notes: `Case status milestone formally changed from [${c.caseStatus}] to [${newStatus}] via index bulk-action management.`
          };
          return {
            ...c,
            caseStatus: newStatus as CaseStatus,
            interactionLogs: [freshLog, ...(c.interactionLogs || [])]
          };
        }
        return c;
      });
    });
    setSelectedCaseIds([]);
    alert(`Successfully migrated selected docket files to stage milestone: "${newStatus}"!`);
  };

  // Live scraper insertion pipeline
  const handleAddScrapedCase = (newRecord: CaseRecord) => {
    setCases((prev) => [newRecord, ...prev]);
  };

  // Case Intake Form creator
  const handleCreateIntake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!intakeName || !intakeClientVehicle || !intakeDefVehicle) {
      alert("Please complete the required intake details (Client Name, Client Vehicle, Defendant Vehicle).");
      return;
    }

    const nextId = "PI-" + Math.floor(1000 + Math.random() * 9000);
    const newRecord: CaseRecord = {
      id: nextId,
      orgId: currentOrgId || "apex",
      clientName: intakeName,
      clientAge: Number(intakeAge),
      clientPhone: intakePhone || "(555) 012-3456",
      clientEmail: intakeEmail || "client@generic-mail.com",
      accidentDate: new Date().toISOString().split("T")[0],
      accidentType: intakeAccidentType,
      accidentDescription: intakeDescription || "Client's vehicle was crashed into during highway navigation maneuvers.",
      impactSpeedClient: Number(intakeClientSpeed),
      impactSpeedDefendant: Number(intakeDefendantSpeed),
      vehicleClient: intakeClientVehicle,
      vehicleDefendant: intakeDefVehicle,
      insuranceClient: intakeClientInsurance || "Geico",
      insuranceDefendant: intakeDefInsurance || "State Farm",
      policyLimitClient: Number(intakePolicyLimitClient),
      policyLimitDefendant: Number(intakePolicyLimitDef),
      adjusterName: intakeAdjuster || "Claims Clerk desk",
      adjusterPhone: "(855) 555-1033",
      adjusterEmail: intakeAdjusterEmail || "adjuster@carrier-desk.com",
      caseStatus: "Intake",
      medicalProviders: [
        {
          id: "m-init-" + Date.now(),
          providerName: "County Emergency Department",
          serviceType: "ER Hospital",
          totalBilled: 7500,
          lienResolvedAmount: null,
          status: "Pending"
        }
      ],
      lastOffer: 0,
      lastDemand: 0,
      notes: "Newly opened crash evaluation file. Responding officer direct dial loaded. Conducting Blackbox and insurance proof disclosures.",
      liensResolved: false,
      citationIssued: "None",
      liabilitySplit: 100,
      
      // Extended parameters
      officerName: intakeOfficerName,
      officerPhone: intakeOfficerPhone,
      history: [
        { date: "Intake Date", medicalExpense: 7500, offer: 0 }
      ],
      documents: [],
      appointments: [],
      messages: [],
      interactionLogs: [
        {
          id: "log-init-" + Date.now(),
          timestamp: "Just Now",
          category: "Intake",
          type: "System",
          notes: "Accident intake record registered successfully."
        }
      ],
      priority: intakePriority,
      checklist: (() => {
        const steps = AUTO_ASSIGN_WORKFLOWS[intakeAccidentType];
        if (steps && steps.length > 0) {
          return steps.map((text, idx) => ({
            id: `${nextId}-tk-${idx}-${Date.now()}`,
            text,
            completed: false,
            date_added: "2026-06-07",
            due_date: null
          }));
        }
        return [
          { id: `${nextId}-tk1`, text: "Verify accident report details", completed: false, date_added: "2026-06-07", due_date: null },
          { id: `${nextId}-tk2`, text: "Collect medical treatment status", completed: false, date_added: "2026-06-07", due_date: null },
          { id: `${nextId}-tk3`, text: "Draft notice of representation", completed: false, date_added: "2026-06-07", due_date: null }
        ];
      })()
    };

    setCases([newRecord, ...cases]);
    setSelectedCaseId(nextId);
    setShowIntakeForm(false);
    
    // Reset states
    setIntakeName("");
    setIntakeClientVehicle("");
    setIntakeDefVehicle("");
    setIntakePriority("Medium");
  };

  // Download Case JSON formatted ledger for record keeping
  const handleDownloadCaseCSV = () => {
    if (!selectedCase) return;
    const exportPayload = {
      exporterEntity: loggedInUser,
      timestamp: new Date().toISOString(),
      caseMetadata: {
        id: selectedCase.id,
        orgId: selectedCase.orgId,
        clientName: selectedCase.clientName,
        clientAge: selectedCase.clientAge,
        clientPhone: selectedCase.clientPhone,
        clientEmail: selectedCase.clientEmail,
        accidentDate: selectedCase.accidentDate,
        accidentType: selectedCase.accidentType,
        accidentDescription: selectedCase.accidentDescription,
        impactSpeedClient: selectedCase.impactSpeedClient,
        impactSpeedDefendant: selectedCase.impactSpeedDefendant,
        vehicleClient: selectedCase.vehicleClient,
        vehicleDefendant: selectedCase.vehicleDefendant,
        insuranceClient: selectedCase.insuranceClient,
        insuranceDefendant: selectedCase.insuranceDefendant,
        policyLimitClient: selectedCase.policyLimitClient,
        policyLimitDefendant: selectedCase.policyLimitDefendant,
        adjusterName: selectedCase.adjusterName,
        adjusterPhone: selectedCase.adjusterPhone,
        adjusterEmail: selectedCase.adjusterEmail,
        caseStatus: selectedCase.caseStatus,
        lastOffer: selectedCase.lastOffer,
        lastDemand: selectedCase.lastDemand,
        notes: selectedCase.notes,
        liensResolved: selectedCase.liensResolved,
        citationIssued: selectedCase.citationIssued,
        liabilitySplit: selectedCase.liabilitySplit,
        officerName: selectedCase.officerName,
        officerPhone: selectedCase.officerPhone
      },
      medicalLedgerItems: selectedCase.medicalProviders
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CaseLedger-Export-${selectedCase.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download Case Demand text summary (.txt blob generator)
  const handleDownloadDemandSummary = () => {
    if (!selectedCase) return;

    const totalCaseBilled = selectedCase.medicalProviders.reduce((sum, m) => sum + m.totalBilled, 0);
    const content = `=====================================================
LAW OFFICES OF CRM • CONSOLIDATED DEMAND SUMMARY
=====================================================
CLAIM REFERENCE ID:   #${selectedCase.id}
ORGANIZATION SOURCE:  ${selectedCase.orgId.toUpperCase()}
CLIENT NAME:          ${selectedCase.clientName} (Age: ${selectedCase.clientAge})
CLIENT CONTACTS:      ${selectedCase.clientPhone} • ${selectedCase.clientEmail}
ACCIDENT DATE:        ${selectedCase.accidentDate}
ACCIDENT SCENARIO:    ${selectedCase.accidentType} Accident

ACCIDENT DESCRIPTION:
${selectedCase.accidentDescription}

LAW ENFORCEMENT REPORTING DATA:
Responding Officer:   ${selectedCase.officerName || "Unrecorded"}
Direct Phone Line:    ${selectedCase.officerPhone || "Unrecorded"}

DEFENDANT DETAIL:
Insurer Carrier:      ${selectedCase.insuranceDefendant}
Policy Ceiling Cap:   $${selectedCase.policyLimitDefendant.toLocaleString()}
Primary Adjuster Desk: ${selectedCase.adjusterName} (${selectedCase.adjusterEmail})

MEDICAL SPECIALS LEDGER SUMMARY:
Total Providers:      ${selectedCase.medicalProviders.length}
Total Medical Bills:  $${totalCaseBilled.toLocaleString()}
Itemized Ledger:
${selectedCase.medicalProviders.map((p, idx) => `  ${idx + 1}. ${p.providerName} (${p.serviceType}) — Bills: $${p.totalBilled.toLocaleString()} [Lien Status: ${p.status}]`).join('\n')}

CASE SETTLEMENT ANALYSIS PARAMS:
Last Outbound firm Demand: $${selectedCase.lastDemand.toLocaleString()}
Last Inbound carrier Offer: $${selectedCase.lastOffer.toLocaleString()}
Estimated Liability Split: ${selectedCase.liabilitySplit}% Defendant allocation

ATTORNEY CONFIDENTIAL CASE NOTES:
${selectedCase.notes}

Drafted via Lex-Auto CRM Corporate Assemblies, 2026.
=====================================================`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Lex-Demand-Summary-${selectedCase.id}-${selectedCase.clientName.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Helper styles for milestones
  const getStatusBadgeStyles = (status: CaseStatus) => {
    switch (status) {
      case "Intake": return "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
      case "Medical Treatment": return "bg-sky-500/10 text-sky-400 border-sky-500/20";
      case "Demand Letter Draft": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "Negotiation": return "bg-orange-500/10 text-orange-400 border-orange-500/20";
      case "Litigation": return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      case "Settled": return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-bold";
    }
  };

  // Auth gatekeeper rendering
  if (!loggedInUser) {
    return (
      <div className="min-h-screen bg-[#020617] text-slate-200 flex items-center justify-center p-6 bg-radial-at-t from-[#0f172a] via-[#020617] to-black antialiased">
        
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-10 shadow-2xl backdrop-blur-xl relative overflow-hidden">
          
          <div className="absolute top-0 right-0 p-4">
            <Scale className="w-20 h-20 text-slate-800/20 pointer-events-none" />
          </div>

          {/* Col 1: Portal description & presets */}
          <div className="flex flex-col justify-between gap-6 pr-4">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-md">
                  <Scale className="w-5 h-5" />
                </div>
                <h1 className="text-xl font-bold font-serif text-amber-550 flex items-center gap-2">
                  LEX-AUTO PI-CRM
                </h1>
              </div>
              <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-1 uppercase">
                Law Firm Enterprise Gate • Multi-Tenant CRM
              </p>
              
              <p className="text-xs text-slate-400 mt-4 leading-relaxed font-sans">
                Welcome to the unified personal injury practice division. Access isolated organization dockets, compile detailed demand calculations, and generate client settlement matrices securely.
              </p>
            </div>

            {/* Simulated Auth Presets */}
            <div className="bg-slate-950/60 p-4.5 rounded-2xl border border-slate-850 flex flex-col gap-2.5">
              <span className="text-[10px] text-slate-500 uppercase font-mono font-semibold tracking-wider">Quick Login Gates</span>
              
              <button
                type="button"
                onClick={() => {
                  setLoggedInUser("attorney@apex.com");
                  setCurrentOrgId("apex");
                  setIsSuperuserMode(false);
                  localStorage.setItem("pi_crm_user_email", "attorney@apex.com");
                  localStorage.setItem("pi_crm_org_id", "apex");
                  localStorage.setItem("pi_crm_superuser", "false");
                }}
                className="w-full text-left bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/30 p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-between"
              >
                <div>
                  <span className="text-[11.5px] font-serif font-bold text-slate-100 block">Apex Injury Law, LLP</span>
                  <span className="text-[10px] text-slate-500 font-mono">attorney@apex.com • Paid Tier</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setLoggedInUser("partner@vanguard.com");
                  setCurrentOrgId("vanguard");
                  setIsSuperuserMode(false);
                  localStorage.setItem("pi_crm_user_email", "partner@vanguard.com");
                  localStorage.setItem("pi_crm_org_id", "vanguard");
                  localStorage.setItem("pi_crm_superuser", "false");
                }}
                className="w-full text-left bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-sky-500/30 p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-between"
              >
                <div>
                  <span className="text-[11.5px] font-serif font-bold text-slate-100 block">Vanguard Litigators</span>
                  <span className="text-[10px] text-slate-500 font-mono font-normal">partner@vanguard.com • Trial Tier</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setLoggedInUser("romey.apps@gmail.com");
                  setCurrentOrgId("superuser");
                  setIsSuperuserMode(true);
                  localStorage.setItem("pi_crm_user_email", "romey.apps@gmail.com");
                  localStorage.setItem("pi_crm_org_id", "superuser");
                  localStorage.setItem("pi_crm_superuser", "true");
                }}
                className="w-full text-left bg-[#1e1b4b]/40 hover:bg-[#1e1b4b]/60 border border-indigo-900/60 hover:border-indigo-500 p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-between shadow-sm"
              >
                <div>
                  <span className="text-[11.5px] font-serif font-bold text-indigo-400 block flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 fill-current animate-pulse text-amber-500" /> Superuser Master Gate
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono font-normal">romey.apps@gmail.com (Full Org Access)</span>
                </div>
                <ChevronRight className="w-4 h-4 text-indigo-500" />
              </button>
            </div>
          </div>

          {/* Col 2: Register New Org / Custom login Form */}
          <div className="flex flex-col gap-6 md:border-l md:border-slate-800/80 md:pl-8 justify-center">
            
            {/* Custom Signin */}
            <form onSubmit={handleLogin} className="flex flex-col gap-3">
              <span className="text-[10px] text-slate-500 uppercase font-mono font-semibold tracking-wider">Custom Credentials Login</span>
              <div className="flex flex-col gap-1 text-[11px]">
                <input
                  type="email"
                  placeholder="Attorney Email Address"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-205 focus:border-amber-500 focus:outline-none"
                  required
                />
              </div>
              <div className="flex flex-grid grid-cols-2 gap-2 text-[11px]">
                <select
                  value={loginOrg}
                  onChange={(e) => setLoginOrg(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-350 focus:border-amber-500 cursor-pointer"
                >
                  {registeredOrgs.map(o => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
                
                <button
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold font-sans px-4 rounded-xl cursor-pointer transition-all border border-amber-653/10"
                >
                  Enter Portal
                </button>
              </div>
            </form>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-800/60"></div>
              <span className="flex-shrink mx-4 text-[9px] font-mono text-slate-600 uppercase">OR REGISTER FIRM</span>
              <div className="flex-grow border-t border-slate-800/60"></div>
            </div>

            {/* Self-register organization */}
            <form onSubmit={handleRegisterOrg} className="flex flex-col gap-3">
              <span className="text-[10px] text-slate-500 uppercase font-mono font-semibold tracking-wider">Onboard New Law Organization</span>
              
              <div className="flex flex-col gap-2.5 text-[11.5px]">
                <input
                  type="text"
                  placeholder="Firm / Partnership Name"
                  value={regOrgName}
                  onChange={(e) => setRegOrgName(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-200 focus:border-amber-500 focus:outline-none"
                  required
                />
                
                <input
                  type="email"
                  placeholder="Managing Attorney Email"
                  value={regAttorneyEmail}
                  onChange={(e) => setRegAttorneyEmail(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-200 focus:border-amber-500 focus:outline-none"
                  required
                />
                
                <button
                  type="submit"
                  className="w-full bg-indigo-650 hover:bg-indigo-700 text-white font-semibold font-sans py-2 rounded-xl cursor-pointer transition-all border border-indigo-600/20 flex items-center justify-center gap-1.5 shadow-md shadow-indigo-950/20"
                >
                  <Building className="w-3.5 h-3.5" /> Initialize Isolated Vault
                </button>
              </div>
            </form>

          </div>

        </div>

      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans flex flex-col antialiased print:hidden">
      
      {/* Top Professional Header Bar */}
      <header className="border-b border-slate-800 bg-[#020617]/95 backdrop-blur-xl z-20 sticky top-0 px-6 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-md">
            <Scale className="w-4.5 h-4.5 pointer-events-none" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-serif font-bold text-amber-500 tracking-tight">
                ⚖️ LEX-AUTO PI-CRM
              </h1>
              {isSuperuserMode ? (
                <span className="text-[8.5px] font-mono font-black uppercase tracking-widest bg-rose-650/20 text-rose-450 border border-rose-650/30 px-2 py-0.5 rounded">
                  ★ SUPERUSER ACCESS ATTEMPTED
                </span>
              ) : (
                <span className="text-[8.5px] font-mono tracking-widest bg-[#020617] text-slate-400 border border-slate-800 px-2 py-0.5 rounded">
                  ORG ID: {currentOrgId?.toUpperCase()}
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider italic mt-0.5">
              Isolated Docket Repository • Active Desk: {loggedInUser}
            </p>
          </div>
        </div>

        {/* Real-time Case portfolio calculations summary row */}
        <div className="flex items-center gap-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-900/50 border border-slate-800 px-4 py-2 rounded-xl text-[10.5px] shadow-sm">
            <div className="flex flex-col font-mono pr-4 border-r border-slate-800/80">
              <span className="text-[8.5px] text-slate-500 uppercase tracking-wider">Claims Registered</span>
              <span className="text-xs font-semibold text-sky-400 font-serif">{cases.length} Files</span>
            </div>
            <div className="flex flex-col font-mono pr-4 border-r border-slate-800/80 pl-2">
              <span className="text-[8.5px] text-slate-500 uppercase tracking-wider">Coverage Underwritings</span>
              <span className="text-xs font-semibold text-emerald-500 font-serif">${activeClaimsCoveragePool.toLocaleString()}</span>
            </div>
            <div className="flex flex-col font-mono pr-4 border-r border-slate-800/80 pl-2">
              <span className="text-[8.5px] text-slate-500 uppercase tracking-wider">Outstanding Liens</span>
              <span className="text-xs font-semibold text-rose-400 font-serif">${totalOutstandingMedSpecials.toLocaleString()}</span>
            </div>
            <div className="flex flex-col font-mono pl-2">
              <span className="text-[8.5px] text-slate-500 uppercase tracking-wider">Settled Recoveries</span>
              <span className="text-xs font-semibold text-amber-500 font-serif">{totalSettledRecoveryCount} Case</span>
            </div>
          </div>

          {/* Lock / Upgrade Stripe action button */}
          {!isCurrentOrgSubscribed && !isSuperuserMode ? (
            <button
              onClick={() => setShowPaywallModal(true)}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold font-sans text-[11px] px-3.5 py-2 rounded-xl flex items-center gap-1 shadow-md shadow-rose-950/20 cursor-pointer animate-pulse border border-rose-500/20"
            >
              <CreditCard className="w-3.5 h-3.5" /> Unlock Premium
            </button>
          ) : (
            <div className="bg-emerald-950/20 border border-emerald-900/40 text-emerald-400 font-mono font-bold text-[10.5px] px-3 py-2 rounded-xl flex items-center gap-1.5 select-none">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Premium Active
            </div>
          )}

          {/* Alerts Bell / Notification Badge with 48h deadline tracker dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowAlertDropdown(!showAlertDropdown)}
              className="p-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl text-slate-400 hover:text-white cursor-pointer transition-all relative flex items-center justify-center"
              title="View Upcoming Court Deadlines & Appointments"
              id="header-alerts-bell-trigger"
            >
              <Bell className={`w-4 h-4 ${upcomingAlerts.length > 0 ? "text-amber-500 animate-bounce" : ""}`} />
              {upcomingAlerts.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-600 text-white font-mono font-bold text-[8.5px] w-4 h-4 rounded-full flex items-center justify-center shadow-lg border border-[#020617] animate-pulse">
                  {upcomingAlerts.length}
                </span>
              )}
            </button>

            {showAlertDropdown && (
              <div 
                className="absolute right-0 mt-2.5 w-80 bg-slate-950 border border-slate-850 rounded-2xl shadow-2xl p-4 flex flex-col gap-3.5 z-40 text-xs text-slate-300 animate-fade-in animate-duration-150"
                id="header-alerts-dropdown-panel"
              >
                <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                  <span className="font-mono font-bold text-amber-500 uppercase tracking-wider text-[9.5px] flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5" /> High Alerts (t-48h Frame)
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">
                    {upcomingAlerts.length} Active Deadlines
                  </span>
                </div>

                <div className="flex flex-col gap-2 max-h-56 overflow-y-auto">
                  {upcomingAlerts.length === 0 ? (
                    <div className="text-center py-4 text-[10px] text-slate-500 italic">
                      Zero litigation deadlines scheduled for the next 48 hours relative to CRM base clock.
                    </div>
                  ) : (
                    upcomingAlerts.map((alt) => (
                      <div 
                        key={alt.apptId}
                        className="bg-slate-900/40 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 p-2.5 rounded-xl transition-all flex flex-col gap-1.5"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <span className="font-bold text-[11px] text-slate-100 leading-tight">
                            {alt.title}
                          </span>
                          <span className="text-[8.5px] font-mono bg-rose-500/15 text-rose-450 px-1.5 py-0.5 rounded uppercase shrink-0 border border-rose-500/10">
                            IN {alt.hoursRemaining} HR
                          </span>
                        </div>
                        
                        <div className="flex flex-col gap-0.5 text-[10px] text-slate-400 font-mono">
                          <div>Client: <strong>{alt.clientName}</strong></div>
                          <div>When: {alt.date} at {alt.time} ({alt.type})</div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedCaseId(alt.caseId);
                            setActiveWorkspaceTab("communication");
                            setShowAlertDropdown(false);
                          }}
                          className="w-full mt-1 bg-amber-600/10 hover:bg-amber-600 hover:text-white transition-all text-amber-400 font-mono text-[9px] font-bold py-1 rounded border border-amber-600/20 cursor-pointer text-center"
                        >
                          OPEN CLIENT CALENDAR HUB
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="border-t border-slate-900 pt-2 text-center">
                  <button
                    onClick={() => {
                      setActiveWorkspaceTab("communication");
                      setShowAlertDropdown(false);
                    }}
                    className="text-[9.5px] text-slate-500 hover:text-amber-500 font-mono font-bold"
                  >
                    Open CRM Calendars Desk &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="p-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl text-slate-450 hover:text-white cursor-pointer transition-all"
            title="Disconnect CRM Session"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </header>

      {/* Stripe payment warning banner for unpaid organizations */}
      {!isCurrentOrgSubscribed && !isSuperuserMode && (
        <div className="bg-rose-950/25 border-b border-rose-900/30 px-6 py-2 flex items-center justify-between text-xs text-rose-300">
          <span className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            <span><strong>Trial Mode Limit:</strong> All compiled dockets under {registeredOrgs.find(o => o.id === currentOrgId)?.name} are operating under a standard trial lock. Click &apos;Upgrade License&apos; to process your Stripe CRM subscription token.</span>
          </span>
          <button
            onClick={() => setShowPaywallModal(true)}
            className="underline font-bold hover:text-white cursor-pointer flex items-center gap-1"
          >
            Clear Stripe Paywall <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Main Layout Container */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 px-6 py-5 max-w-[1700px] w-full mx-auto">
        
        {/* Left Column: Client Leads Filter and List selection roster (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          
          {/* Controls box */}
          <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl flex flex-col gap-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-serif font-semibold text-slate-205 tracking-wide block">
                  Claims Portfolio Index
                </span>
                {isSuperuserMode && (
                  <span className="text-[9.5px] font-mono text-rose-500 font-bold block">Aggregating All Organization Vaults</span>
                )}
              </div>
              <button
                onClick={() => {
                  // Paywall gating trigger
                  if (!isCurrentOrgSubscribed && !isSuperuserMode) {
                    setShowPaywallModal(true);
                    return;
                  }
                  setShowIntakeForm(true);
                }}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold transition-all px-3 py-1.5 rounded-full text-[10.5px] shadow-lg shadow-amber-950/20 flex items-center gap-1.5 cursor-pointer border border-amber-600/20 font-sans"
              >
                <UserPlus className="w-3.5 h-3.5" /> New Accident Lead
              </button>
            </div>

            {/* Inputs layout */}
            <div className="flex flex-col gap-2">
              
              {/* If superuser, expose organizational filters */}
              {isSuperuserMode && (
                <div className="flex items-center justify-between bg-slate-950/60 p-2 rounded-xl border border-slate-800/80 mb-1">
                  <span className="text-[9.5px] font-mono text-slate-500 uppercase font-semibold">Scope Portal Filter:</span>
                  <select
                    value={superuserOrgFilter}
                    onChange={(e) => setSuperuserOrgFilter(e.target.value)}
                    className="bg-transparent border-none text-rose-405 font-mono text-[10px] focus:ring-0 cursor-pointer outline-none"
                  >
                    <option value="All">All OrganizationsCombined</option>
                    <option value="apex">Apex Injury Law, LLP</option>
                    <option value="vanguard">Vanguard Litigators</option>
                    {/* Render custom registered organizations too */}
                    {registeredOrgs.filter(o => o.id !== "apex" && o.id !== "vanguard").map(o => (
                      <option key={o.id} value={o.id}>{o.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-col md:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search client index..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-300 focus:border-amber-655 focus:outline-none"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-950/60 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:border-amber-600 focus:outline-none min-w-[110px] font-mono cursor-pointer"
                >
                  <option value="All">All Milestones</option>
                  <option value="Intake">Intake</option>
                  <option value="Medical Treatment">Treatment</option>
                  <option value="Demand Letter Draft">Demand Draft</option>
                  <option value="Negotiation">Negotiation</option>
                  <option value="Litigation">Litigation</option>
                  <option value="Settled">Settled</option>
                </select>
              </div>
            </div>
          </div>

          {/* Bulk Selection Action Panel */}
          {selectedCaseIds.length > 0 && (
            <div className="bg-[#020617] border border-amber-500/30 p-3.5 rounded-2xl flex flex-col gap-2.5 shadow-lg shadow-amber-500/5 transition-all mb-1 animate-fade-in">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-amber-400 font-bold">Selected: {selectedCaseIds.length} Claims</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const allFilteredIds = filteredCases.map(c => c.id);
                      setSelectedCaseIds(allFilteredIds);
                    }}
                    className="text-[9px] text-slate-400 hover:text-slate-200 underline cursor-pointer"
                  >
                    Select All
                  </button>
                  <button
                    onClick={() => setSelectedCaseIds([])}
                    className="text-[9px] text-slate-500 hover:text-slate-300 underline cursor-pointer"
                  >
                    Clear Select
                  </button>
                </div>
              </div>
              <div className="flex gap-2 items-center">
                <select
                  onChange={(e) => {
                    const newStatus = e.target.value;
                    if (!newStatus) return;
                    handleBulkStatusUpdate(newStatus);
                    e.target.value = ""; // reset
                  }}
                  className="w-full bg-slate-900 border border-slate-800 text-[11px] text-slate-200 px-2.5 py-1.5 rounded-xl outline-none focus:border-amber-500 font-mono cursor-pointer"
                >
                  <option value="">Move Milestone To...</option>
                  <option value="Intake">Intake</option>
                  <option value="Medical Treatment">Medical Treatment</option>
                  <option value="Demand Letter Draft">Demand Draft</option>
                  <option value="Negotiation">Negotiation</option>
                  <option value="Litigation">Litigation</option>
                  <option value="Settled">Settled</option>
                </select>
              </div>
            </div>
          )}

          {/* List items rendering */}
          <div className="flex flex-col gap-3 overflow-y-auto max-h-[700px] pr-1.5">
            {filteredCases.length === 0 ? (
              <div className="text-center py-10 bg-slate-900/20 rounded-2xl border border-dashed border-slate-800 text-xs text-slate-500">
                No active claims match search parameters.
              </div>
            ) : (
              filteredCases.map((item) => {
                const totalCaseBilled = item.medicalProviders.reduce((sum, m) => sum + m.totalBilled, 0);
                const isActive = item.id === selectedCaseId;
                
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                  >
                    <button
                      onClick={() => {
                        setSelectedCaseId(item.id);
                      }}
                      className={`w-full text-left rounded-2xl border p-4.5 transition-all flex flex-col gap-3 cursor-pointer ${
                        isActive
                          ? "bg-[#020617]/75 border-amber-500/40 shadow-md shadow-amber-500/5 text-white"
                          : "bg-slate-900/40 border-slate-800/80 hover:bg-slate-800/20 hover:border-slate-700/80 text-slate-305"
                      }`}
                    >
                      {/* Top status line */}
                      <div className="flex items-center justify-between font-mono text-[9.5px]" onClick={(e) => e.stopPropagation()}>
                        <label className="flex items-center gap-1.5 cursor-pointer text-slate-400 hover:text-white select-none">
                          <input
                            type="checkbox"
                            checked={selectedCaseIds.includes(item.id)}
                            onChange={() => {
                              setSelectedCaseIds(prev => 
                                prev.includes(item.id)
                                  ? prev.filter(id => id !== item.id)
                                  : [...prev, item.id]
                              );
                            }}
                            className="rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-0 focus:ring-offset-0 w-3 h-3 cursor-pointer"
                          />
                          <span className="text-slate-500 hover:text-slate-400 uppercase tracking-tight">#{item.id.replace("case-", "C-")}</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider border ${
                            item.priority === "High" ? "bg-rose-500/10 text-rose-450 border-rose-500/20" :
                            item.priority === "Low" ? "bg-emerald-500/10 text-emerald-450 border-emerald-500/20" :
                            "bg-amber-500/10 text-amber-450 border-amber-500/20"
                          }`}>
                            {item.priority || "Medium"}
                          </span>
                          <span className={`text-[9.5px] uppercase tracking-wide px-1.5 py-0.5 rounded-md border ${getStatusBadgeStyles(item.caseStatus)}`}>
                            {item.caseStatus}
                          </span>
                        </div>
                      </div>

                      {/* Client Name & Collision Specifics */}
                      <div>
                        <h3 className="text-xs font-bold text-slate-200 tracking-wide font-sans flex items-center justify-between">
                          <span className={isActive ? "text-amber-400 font-medium font-serif text-[12.5px]" : "font-sans"}>{item.clientName}</span>
                          <span className="text-[10.5px] text-amber-500 font-serif font-semibold">${totalCaseBilled.toLocaleString()}</span>
                        </h3>
                        <p className="text-[10.5px] text-slate-400 mt-1 truncate font-sans">
                          {item.accidentType} crash • {item.vehicleClient}
                        </p>
                      </div>

                      {/* Footer values (insurance policy + last Offer/demand comparison) */}
                      <div className="flex items-center justify-between border-t border-slate-800/60 pt-2.5 text-[10px] text-slate-500 font-mono">
                        <span>Def: {item.insuranceDefendant.split(" ")[0]} ({Math.round(item.policyLimitDefendant / 1000)}k Limit)</span>
                        {item.lastOffer > 0 ? (
                          <span className="text-emerald-400 font-semibold font-serif text-[10.5px]">Offer: ${item.lastOffer.toLocaleString()}</span>
                        ) : (
                          <span className="text-slate-500 font-sans text-[9px]">No Offer Yet</span>
                        )}
                      </div>
                    </button>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Case execution Workspace (8 cols) */}
        {selectedCase ? (
          <div className="lg:col-span-8 flex flex-col gap-5">
            
            {/* Top Workspace Identity & Milestone pipeline board */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9.5px] font-mono font-bold text-amber-500 bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20 uppercase">
                      FILE NO: {selectedCase.id} • {selectedCase.orgId.toUpperCase()}
                    </span>
                    <span className="text-[10px] font-mono text-slate-550">
                      Incident Date: {selectedCase.accidentDate}
                    </span>
                    
                    {/* Dedicated Printable Action Button */}
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="bg-[#020617] hover:bg-slate-850 text-slate-300 hover:text-amber-450 font-bold px-2.5 py-1 rounded-xl border border-slate-800 hover:border-amber-500/30 cursor-pointer flex items-center gap-1.5 transition-all text-[9.5px] font-mono ml-4"
                      title="Generate official printout audit for Client Case & Ledger"
                    >
                      <Printer className="w-3 h-3 text-amber-500" /> Print Case File
                    </button>
                  </div>
                  <h2 className="text-lg font-serif font-bold text-white tracking-normal mt-1 flex items-center gap-1.5">
                    {selectedCase.clientName} <span className="text-xs font-sans text-slate-450 font-normal">Age: {selectedCase.clientAge}</span>
                  </h2>
                </div>

                <div className="flex flex-col md:items-end text-[11px] font-mono leading-relaxed">
                  <span className="text-slate-500 text-[10px] uppercase font-bold">Primary Adjuster Desk</span>
                  <span className="text-slate-200 font-medium">{selectedCase.adjusterName} • {selectedCase.insuranceDefendant.split(" ")[0]}</span>
                  <span className="text-slate-500 text-[10px] font-sans">{selectedCase.adjusterEmail}</span>
                </div>
              </div>

              {/* Progress Milestones horizontal pipeline flow map */}
              <div className="flex flex-col gap-2">
                <span className="text-[9.5px] uppercase tracking-wider font-mono text-slate-505 font-bold text-left">
                  Automobile Claim Lifecycle Rails
                </span>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-center text-[10px] font-mono">
                  {["Intake", "Medical Treatment", "Demand Letter Draft", "Negotiation", "Litigation", "Settled"].map((milestone, idx) => {
                    const isCompleted = ["Intake", "Medical Treatment", "Demand Letter Draft", "Negotiation", "Litigation", "Settled"].indexOf(selectedCase.caseStatus) >= idx;
                    const isCurrent = selectedCase.caseStatus === milestone;
                    
                    return (
                      <div
                        key={milestone}
                        className={`py-2 px-1 rounded-xl border flex flex-col gap-1.5 items-center justify-center transition-all ${
                          isCurrent
                            ? "bg-amber-600/15 border-amber-500/60 text-amber-400 font-bold shadow-sm shadow-amber-500/5"
                            : isCompleted
                            ? "bg-emerald-950/15 border-emerald-900/30 text-emerald-400 font-medium"
                            : "bg-slate-950/40 border-slate-800/80 text-slate-500"
                        }`}
                      >
                        {isCompleted && !isCurrent ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 font-medium" />
                        ) : isCurrent ? (
                          <Activity className="w-3 h-3 text-amber-400 animate-pulse" />
                        ) : (
                          <span className="text-[9px] text-slate-600">{idx + 1}</span>
                        )}
                        <span className="text-[9px] truncate max-w-full uppercase tracking-tight">{milestone.replace("Medical ", "")}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Workspace navigation tabs - Grid layout for modularity */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-11 bg-[#020617]/85 p-1 rounded-2xl border border-slate-800 text-[10px] gap-1 shadow-inner font-mono">
              <button
                onClick={() => setActiveWorkspaceTab("profile")}
                className={`py-1.5 rounded-xl tracking-tight transition-all uppercase text-center ${
                  activeWorkspaceTab === "profile"
                    ? "bg-slate-800/90 text-amber-400 font-bold border border-slate-700/50 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Profile
              </button>
              
              <button
                onClick={() => setActiveWorkspaceTab("mechanics")}
                className={`py-1.5 rounded-xl tracking-tight transition-all uppercase text-center ${
                  activeWorkspaceTab === "mechanics"
                    ? "bg-slate-800/90 text-amber-400 font-bold border border-slate-700/50 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Physics
              </button>

              <button
                onClick={() => setActiveWorkspaceTab("ledger")}
                className={`py-1.5 rounded-xl tracking-tight transition-all uppercase text-center ${
                  activeWorkspaceTab === "ledger"
                    ? "bg-slate-800/90 text-amber-400 font-bold border border-slate-700/50 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Ledger
              </button>

              <button
                onClick={() => {
                  // Paywall check for Settlement projects
                  if (!isCurrentOrgSubscribed && !isSuperuserMode) {
                    setShowPaywallModal(true);
                    return;
                  }
                  setActiveWorkspaceTab("projection");
                }}
                className={`py-1.5 rounded-xl tracking-tight transition-all uppercase text-center flex items-center justify-center gap-1 ${
                  activeWorkspaceTab === "projection"
                    ? "bg-slate-800/90 text-amber-400 font-bold border border-slate-700/50 shadow-sm animate-pulse"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Projection
              </button>

              <button
                onClick={() => {
                  if (!isCurrentOrgSubscribed && !isSuperuserMode) {
                    setShowPaywallModal(true);
                    return;
                  }
                  setActiveWorkspaceTab("documents");
                }}
                className={`py-1.5 rounded-xl tracking-tight transition-all uppercase text-center ${
                  activeWorkspaceTab === "documents"
                    ? "bg-slate-800/90 text-amber-400 font-bold border border-slate-700/50 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Assemblies
              </button>

              <button
                onClick={() => {
                  if (!isCurrentOrgSubscribed && !isSuperuserMode) {
                    setShowPaywallModal(true);
                    return;
                  }
                  setActiveWorkspaceTab("communication");
                }}
                className={`py-1.5 rounded-xl tracking-tight transition-all uppercase text-center ${
                  activeWorkspaceTab === "communication"
                    ? "bg-slate-800/90 text-amber-400 font-bold border border-slate-700/50 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Hub
              </button>

              <button
                onClick={() => {
                  setActiveWorkspaceTab("law");
                }}
                className={`py-1.5 rounded-xl tracking-tight transition-all uppercase text-center ${
                  activeWorkspaceTab === "law"
                    ? "bg-slate-800/90 text-amber-405 font-bold border border-slate-700/50 shadow-sm"
                    : "text-slate-403 hover:text-slate-200"
                }`}
              >
                Law/OSINT
              </button>

              <button
                onClick={() => setActiveWorkspaceTab("crawler")}
                className={`py-1.5 rounded-xl tracking-tight transition-all uppercase text-center flex items-center justify-center gap-1 ${
                  activeWorkspaceTab === "crawler"
                    ? "bg-slate-800/90 text-amber-400 font-bold border border-slate-700/50 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Globe className="w-2.5 h-2.5" /> Scraper
              </button>

              <button
                onClick={() => setActiveWorkspaceTab("ai")}
                className={`py-1.5 rounded-xl tracking-tight transition-all uppercase text-center flex items-center justify-center gap-1 ${
                  activeWorkspaceTab === "ai"
                    ? "bg-slate-800/90 text-amber-400 font-bold border border-slate-700/50 shadow-sm"
                    : "text-amber-500/80 hover:text-amber-400"
                }`}
              >
                <Sparkles className="w-2.5 h-2.5 fill-current" /> Gemini
              </button>

              <button
                onClick={() => setActiveWorkspaceTab("comparison")}
                className={`py-1.5 rounded-xl tracking-tight transition-all uppercase text-center flex items-center justify-center gap-1 ${
                  activeWorkspaceTab === "comparison"
                    ? "bg-slate-800/90 text-amber-400 font-bold border border-slate-700/50 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                id="workspace-tab-comparison-trigger"
              >
                Comparison
              </button>

              <button
                onClick={() => setActiveWorkspaceTab("workspace")}
                className={`py-1.5 rounded-xl tracking-tight transition-all uppercase text-center flex items-center justify-center gap-1 ${
                  activeWorkspaceTab === "workspace"
                    ? "bg-slate-800/90 text-amber-400 font-bold border border-slate-700/50 shadow-sm"
                    : "text-amber-550/80 hover:text-amber-450"
                }`}
              >
                <Building className="w-2.5 h-2.5" /> Workspaces
              </button>
            </div>

            {/* Tab Workspace content canvas */}
            <div className="flex-1">
              
              {activeWorkspaceTab === "profile" && (
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col gap-5 shadow-sm">
                  
                  {/* Dynamic Action Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3.5 gap-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-serif font-semibold text-amber-500 tracking-normal">
                        Factual Incident Profile & Record Indexes
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Download Case CSV button (JSON format ledger) */}
                      <button
                        type="button"
                        onClick={handleDownloadCaseCSV}
                        className="bg-slate-950 hover:bg-slate-850 text-emerald-450 font-serif font-bold text-[10.5px] px-3.5 py-1.5 rounded-full border border-slate-850 hover:border-emerald-500/20 cursor-pointer flex items-center gap-1.5 transition-all shadow-sm"
                        title="Exports case record & medical ledger as JSON formatting dockets"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-500" /> Download Case CSV
                      </button>

                      {/* Download Summary Text Blob - Triggerable */}
                      <button
                        type="button"
                        onClick={handleDownloadDemandSummary}
                        className="bg-slate-950 hover:bg-slate-850 text-amber-400 font-serif font-bold text-[10.5px] px-3.5 py-1.5 rounded-full border border-slate-850 hover:border-amber-500/20 cursor-pointer flex items-center gap-1.5 transition-all shadow-sm"
                      >
                        <FileText className="w-3.5 h-3.5 text-amber-500" /> Download Demand Summary (.txt)
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    
                    {/* Visualizer trend block requested using Recharts */}
                    <div className="col-span-1 md:col-span-2 bg-[#020617]/40 border border-slate-850 p-4.5 rounded-2xl flex flex-col gap-3 shadow-inner">
                      <div className="flex items-center justify-between border-b border-slate-850/60 pb-2">
                        <span className="text-[10px] font-semibold text-amber-450 uppercase font-mono tracking-widest flex items-center gap-1">
                          <Activity className="w-3.5 h-3.5 text-rose-500" /> Active Settlement Offer vs. Medical specials bills Trend
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono">Case Valuation Timeline Graph</span>
                      </div>
                      
                      <div className="h-60 mt-1">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={selectedCase.history || []}
                            margin={{ top: 10, right: 20, left: -25, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                            <XAxis 
                              dataKey="date" 
                              stroke="#64748b" 
                              tick={{ fontSize: 9, fontFamily: 'monospace' }} 
                            />
                            <YAxis 
                              stroke="#64748b" 
                              tick={{ fontSize: 9, fontFamily: 'monospace' }} 
                            />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: '#020617', 
                                borderColor: '#1e293b', 
                                borderRadius: '12px',
                                fontSize: '11px',
                                fontFamily: 'monospace',
                                color: '#cbd5e1'
                              }} 
                              labelClassName="text-slate-500 font-bold block mb-1"
                            />
                            <Legend 
                              wrapperStyle={{ fontSize: '10px', paddingTop: '8px', fontFamily: 'monospace' }} 
                            />
                            <Line 
                              type="monotone" 
                              dataKey="medicalExpense" 
                              name="Total Medical Specials" 
                              stroke="#f43f5e" 
                              strokeWidth={2} 
                              dot={{ r: 4, strokeWidth: 1 }} 
                              activeDot={{ r: 6 }} 
                            />
                            <Line 
                              type="monotone" 
                              dataKey="offer" 
                              name="Adverse Carrier Offer" 
                              stroke="#10b981" 
                              strokeWidth={2} 
                              dot={{ r: 4, strokeWidth: 1 }} 
                              activeDot={{ r: 6 }} 
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Input items of Profile Tab */}
                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Client Full Name</label>
                      <input
                        type="text"
                        value={selectedCase.clientName}
                        onChange={(e) => handleUpdateCase({ ...selectedCase, clientName: e.target.value })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-slate-300 focus:border-amber-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Case Milestone Tracker</label>
                      <select
                        value={selectedCase.caseStatus}
                        onChange={(e) => handleUpdateCase({ ...selectedCase, caseStatus: e.target.value as CaseStatus })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 font-mono text-xs text-amber-400 focus:border-amber-500 focus:outline-none cursor-pointer"
                      >
                        <option value="Intake">Intake</option>
                        <option value="Medical Treatment">Medical Treatment</option>
                        <option value="Demand Letter Draft">Demand Letter Draft</option>
                        <option value="Negotiation">Negotiation</option>
                        <option value="Litigation">Litigation</option>
                        <option value="Settled">Settled</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold text-amber-550">Accident / Collision Type</label>
                      <select
                        value={selectedCase.accidentType}
                        onChange={(e) => {
                          const newType = e.target.value as AccidentType;
                          const currentChecklist = selectedCase.checklist || [];
                          let updatedChecklist = [...currentChecklist];
                          
                          if (currentChecklist.length === 0) {
                            const steps = AUTO_ASSIGN_WORKFLOWS[newType];
                            if (steps && steps.length > 0) {
                              updatedChecklist = steps.map((text, idx) => ({
                                id: `t-auto-${newType}-${idx}-${Date.now()}`,
                                text,
                                completed: false,
                                date_added: "2026-06-07",
                                due_date: null
                              }));
                            }
                          }
                          
                          handleUpdateCase({
                            ...selectedCase,
                            accidentType: newType,
                            checklist: updatedChecklist
                          });
                        }}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 font-mono text-xs text-amber-400 focus:border-amber-500 focus:outline-none cursor-pointer"
                      >
                        <option value="Rear-End">Rear-End</option>
                        <option value="T-Bone">T-Bone</option>
                        <option value="Head-On">Head-On</option>
                        <option value="Sideswipe">Sideswipe</option>
                        <option value="Pedestrian">Pedestrian</option>
                        <option value="Rollover">Rollover</option>
                        <option value="Commercial Trucking">Commercial Trucking</option>
                        <option value="Rideshare">Rideshare</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Client Phone Number</label>
                      <input
                        type="text"
                        value={selectedCase.clientPhone}
                        onChange={(e) => handleUpdateCase({ ...selectedCase, clientPhone: e.target.value })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 font-mono text-xs text-slate-300 focus:border-amber-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Client Email Address</label>
                      <input
                        type="text"
                        value={selectedCase.clientEmail}
                        onChange={(e) => handleUpdateCase({ ...selectedCase, clientEmail: e.target.value })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-amber-500"
                      />
                    </div>

                    {/* Responding officer tracking */}
                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold text-amber-450">Responding Officer & Badge</label>
                      <input
                        type="text"
                        value={selectedCase.officerName || ""}
                        placeholder="Officer J. Martinez (Badge #482)"
                        onChange={(e) => handleUpdateCase({ ...selectedCase, officerName: e.target.value })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-amber-550 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold text-amber-450">Direct Officer Telephone Contact</label>
                      <input
                        type="text"
                        value={selectedCase.officerPhone || ""}
                        placeholder="(312) 555-9051"
                        onChange={(e) => handleUpdateCase({ ...selectedCase, officerPhone: e.target.value })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 font-mono text-xs text-slate-300 focus:border-amber-555 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Client Vehicle</label>
                      <input
                        type="text"
                        value={selectedCase.vehicleClient}
                        onChange={(e) => handleUpdateCase({ ...selectedCase, vehicleClient: e.target.value })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-amber-500 focus:outline-none-all"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Defendant Vehicle</label>
                      <input
                        type="text"
                        value={selectedCase.vehicleDefendant}
                        onChange={(e) => handleUpdateCase({ ...selectedCase, vehicleDefendant: e.target.value })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-amber-500"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Defendant Insurance Carrier</label>
                      <input
                        type="text"
                        value={selectedCase.insuranceDefendant}
                        onChange={(e) => handleUpdateCase({ ...selectedCase, insuranceDefendant: e.target.value })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-amber-550"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Defendant Coverage Limit ($)</label>
                      <input
                        type="number"
                        value={selectedCase.policyLimitDefendant}
                        onChange={(e) => handleUpdateCase({ ...selectedCase, policyLimitDefendant: Number(e.target.value) || 0 })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 focus:border-amber-500"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Defendant Insurance Adjuster</label>
                      <input
                        type="text"
                        value={selectedCase.adjusterName}
                        onChange={(e) => handleUpdateCase({ ...selectedCase, adjusterName: e.target.value })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-305 focus:border-amber-550"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Adjuster Email</label>
                      <input
                        type="text"
                        value={selectedCase.adjusterEmail}
                        onChange={(e) => handleUpdateCase({ ...selectedCase, adjusterEmail: e.target.value })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 font-mono text-xs text-slate-300"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Citational Liability Assignment</label>
                      <select
                        value={selectedCase.citationIssued}
                        onChange={(e) => handleUpdateCase({ ...selectedCase, citationIssued: e.target.value as any })}
                        className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 cursor-pointer"
                      >
                        <option value="Defendant">Defendant ticketed</option>
                        <option value="Client">Client ticketed</option>
                        <option value="Both">Both ticketed</option>
                        <option value="None">No citation issued/investigating</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-305">
                      <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Estimated Negligence Split: Def ({selectedCase.liabilitySplit}%)</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={selectedCase.liabilitySplit}
                        onChange={(e) => handleUpdateCase({ ...selectedCase, liabilitySplit: Number(e.target.value) })}
                        className="h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-550 my-1.5"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-slate-800/60 pt-4.5 text-xs text-slate-303">
                    <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold">Factual Accident Details Summary</label>
                    <textarea
                      rows={3}
                      value={selectedCase.accidentDescription}
                      onChange={(e) => handleUpdateCase({ ...selectedCase, accidentDescription: e.target.value })}
                      className="w-full bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-slate-300 font-sans whitespace-pre-wrap leading-relaxed focus:border-amber-500"
                    />
                  </div>

                  <div className="flex flex-col gap-2 border-t border-slate-800/60 pt-4.5 text-xs text-slate-303">
                    <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-widest font-bold font-semibold">Attorney Private File Notes & Lost Wages Data</label>
                    <textarea
                      rows={2}
                      value={selectedCase.notes}
                      onChange={(e) => handleUpdateCase({ ...selectedCase, notes: e.target.value })}
                      className="w-full bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-slate-300 font-sans whitespace-pre-wrap leading-relaxed focus:border-amber-500"
                    />
                  </div>

                  {/* Task Checklist Feature Section */}
                  <div className="flex flex-col gap-3.5 border-t border-slate-800/60 pt-5 text-xs text-slate-300">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-amber-550 uppercase font-mono tracking-widest flex items-center gap-1.5">
                        <CheckSquare className="w-3.5 h-3.5 text-amber-550 mr-1" /> Procedural Legal Task Checklist
                      </span>
                      <span className="text-[9px] font-mono text-slate-500">
                        {selectedCase.checklist?.filter(t => t.completed).length || 0} / {selectedCase.checklist?.length || 0} Standard Legal Items Complete
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full transition-all duration-300"
                        style={{ 
                          width: `${selectedCase.checklist && selectedCase.checklist.length > 0 
                            ? ((selectedCase.checklist.filter(t => t.completed).length / selectedCase.checklist.length) * 100) 
                            : 0}%` 
                        }}
                      />
                    </div>

                    {(() => {
                      const tasksList = selectedCase.checklist || [];
                      
                      // Phase 3: Text Filter Search and Sorting
                      const visibleTasks = tasksList.filter(tk => {
                        if (!taskSearchTerm) return true;
                        return tk.text.toLowerCase().includes(taskSearchTerm.toLowerCase());
                      });

                      const sortOrder = selectedCase.ui_preferences?.task_sort_order || "date_added";
                      const sortedTasks = [...visibleTasks].sort((a, b) => {
                        if (sortOrder === "date_added") {
                          const d1 = a.date_added || "2000-01-01";
                          const d2 = b.date_added || "2000-01-01";
                          return d2.localeCompare(d1); // Newest created first
                        } else if (sortOrder === "due_date") {
                          if (!a.due_date && !b.due_date) return 0;
                          if (!a.due_date) return 1; // null deadlines last
                          if (!b.due_date) return -1;
                          return a.due_date.localeCompare(b.due_date); // Soonest due date first
                        } else if (sortOrder === "completed_status") {
                          if (a.completed === b.completed) return 0;
                          return a.completed ? 1 : -1; // Uncompleted first
                        }
                        return 0;
                      });

                      // Phase 4: Bulk Selection Logic Helpers
                      const allVisibleSelected = visibleTasks.length > 0 && visibleTasks.every(t => bulkSelectedTaskIds.includes(t.id));

                      const handleSelectAllToggle = () => {
                        if (allVisibleSelected) {
                          // Uncheck visible tasks only
                          const visibleIds = visibleTasks.map(t => t.id);
                          setBulkSelectedTaskIds(prev => prev.filter(uid => !visibleIds.includes(uid)));
                        } else {
                          // Check visible tasks only
                          const visibleIds = visibleTasks.map(t => t.id);
                          setBulkSelectedTaskIds(prev => {
                            const nextUids = [...prev];
                            visibleIds.forEach(id => {
                              if (!nextUids.includes(id)) {
                                nextUids.push(id);
                              }
                            });
                            return nextUids;
                          });
                        }
                      };

                      const executeBulkDelete = () => {
                        if (bulkSelectedTaskIds.length === 0) return;
                        const remainder = tasksList.filter(t => !bulkSelectedTaskIds.includes(t.id));
                        handleUpdateCase({
                          ...selectedCase,
                          checklist: remainder
                        });
                        
                        // Log transactional event in the activity feeds
                        handleLogInteraction(
                          "Database Transaction",
                          "Transact SQL",
                          `Executed single transaction DELETE on tasks table. Cleared task records: [ ${bulkSelectedTaskIds.join(", ")} ]`
                        );

                        setBulkSelectedTaskIds([]);
                        setShowSqlDialog(false);
                      };

                      return (
                        <div className="flex flex-col gap-3">
                          {/* Search, Filter & Sort Interactor panel */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-850">
                            <div>
                              <input
                                type="text"
                                value={taskSearchTerm}
                                onChange={(e) => setTaskSearchTerm(e.target.value)}
                                placeholder="🔍 Filter tasks by substring..."
                                className="bg-[#020617]/90 border border-slate-800 rounded-lg px-3 py-1 text-[11px] text-slate-300 placeholder-slate-500 focus:border-amber-500 focus:outline-none w-full"
                              />
                            </div>
                            <div className="flex items-center gap-1.5 justify-end">
                              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Order:</span>
                              <select
                                value={sortOrder}
                                onChange={(e) => {
                                  const order = e.target.value as any;
                                  handleUpdateCase({
                                    ...selectedCase,
                                    ui_preferences: {
                                      ...(selectedCase.ui_preferences || {}),
                                      task_sort_order: order
                                    }
                                  });
                                }}
                                className="bg-[#020617]/90 border border-slate-800 rounded-lg px-2 py-1 text-[11px] font-mono text-amber-400 focus:border-amber-500 focus:outline-none cursor-pointer"
                              >
                                <option value="date_added">By Date Added</option>
                                <option value="due_date">By Due Date</option>
                                <option value="completed_status">By Completed Status</option>
                              </select>
                            </div>
                          </div>

                          {/* Control Bar for High-Volume Bulk Actions */}
                          <div className="flex items-center justify-between bg-slate-950/20 border border-slate-850 p-2 rounded-xl text-[11px]">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={allVisibleSelected}
                                onChange={handleSelectAllToggle}
                                className="rounded border-slate-800 bg-slate-950 text-amber-500 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5 cursor-pointer"
                              />
                              <span className="font-mono text-[10.5px] text-slate-400">Select All Visible ({visibleTasks.length})</span>
                            </label>

                            <button
                              type="button"
                              disabled={bulkSelectedTaskIds.length === 0}
                              onClick={() => setShowSqlDialog(true)}
                              className={`px-3 py-1 rounded text-[10.5px] font-mono tracking-tight transition-all font-semibold uppercase ${
                                bulkSelectedTaskIds.length > 0 
                                  ? "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 cursor-pointer"
                                  : "bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed"
                              }`}
                            >
                              🗑️ Bulk Delete ({bulkSelectedTaskIds.filter(id => tasksList.some(t => t.id === id)).length})
                            </button>
                          </div>

                          {/* Task List Items Panel Grid */}
                          <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                            {sortedTasks.length === 0 ? (
                              <div className="text-[10.5px] italic text-slate-500 font-sans p-3 text-center bg-slate-950/20 rounded-xl border border-dashed border-slate-850">
                                {taskSearchTerm 
                                  ? "No task summaries match the active search filter substring keywords."
                                  : "No active checklists created for this litigation claim file."}
                              </div>
                            ) : (
                              sortedTasks.map((tk) => {
                                // Phase 2: Overdue Checker Logic against local time 2026-06-07
                                const isOverdue = !tk.completed && tk.due_date && tk.due_date < "2026-06-07";

                                return (
                                  <div 
                                    key={tk.id} 
                                    className={`flex flex-col sm:flex-row sm:items-center justify-between bg-[#020617]/40 border ${
                                      isOverdue 
                                        ? "border-rose-500/30 hover:border-rose-500/50 bg-[#881337]/5" 
                                        : "border-slate-850/60 hover:border-slate-800"
                                    } rounded-xl p-3 gap-2.5 transition-all`}
                                  >
                                    <div className="flex items-start gap-2.5 grow">
                                      <input
                                        type="checkbox"
                                        checked={bulkSelectedTaskIds.includes(tk.id)}
                                        onChange={() => {
                                          setBulkSelectedTaskIds(prev => 
                                            prev.includes(tk.id) 
                                              ? prev.filter(uid => uid !== tk.id) 
                                              : [...prev, tk.id]
                                          );
                                        }}
                                        className="rounded border-slate-800 bg-slate-950 text-amber-500 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5 cursor-pointer mt-1"
                                      />

                                      <div className="flex flex-col gap-1 grow">
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <input
                                            type="checkbox"
                                            checked={tk.completed}
                                            onChange={() => {
                                              const updated = tasksList.map(item => 
                                                item.id === tk.id ? { ...item, completed: !item.completed } : item
                                              );
                                              handleUpdateCase({
                                                ...selectedCase,
                                                checklist: updated
                                              });
                                            }}
                                            className="rounded border-slate-850 bg-slate-950 text-emerald-500 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5 cursor-pointer"
                                          />
                                          <span className={`text-[11px] font-medium transition-all ${
                                            tk.completed ? "line-through text-slate-500 font-normal" : "text-slate-200"
                                          }`}>
                                            {tk.text}
                                          </span>

                                          {/* Overdue Badge Trigger */}
                                          {isOverdue && (
                                            <span className="bg-rose-500/10 text-rose-450 border border-rose-500/20 px-2 py-0.5 text-[8.5px] font-black font-mono rounded tracking-wider animate-pulse uppercase select-none shrink-0">
                                              ⚠ Overdue
                                            </span>
                                          )}
                                        </div>
                                        <div className="text-[9.5px] font-mono text-slate-500 flex gap-1.5 flex-wrap">
                                          <span>added_on: {tk.date_added || "2026-06-01"}</span>
                                          {tk.due_date && <span className="text-amber-500/80">due_on: {tk.due_date}</span>}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Inline Date deadline update selector */}
                                    <div className="flex items-center gap-2 shrink-0 justify-end">
                                      <span className="text-[9.5px] font-mono text-slate-500">Deadline:</span>
                                      <input
                                        type="date"
                                        value={tk.due_date || ""}
                                        onChange={(e) => {
                                          const val = e.target.value || null;
                                          const updated = tasksList.map(item =>
                                            item.id === tk.id ? { ...item, due_date: val } : item
                                          );
                                          handleUpdateCase({
                                            ...selectedCase,
                                            checklist: updated
                                          });
                                        }}
                                        className="bg-slate-950/80 border border-slate-800 text-slate-350 px-2 py-1.5 rounded-lg text-[10px] font-mono focus:border-amber-500/40 focus:outline-none"
                                      />

                                      <button
                                        type="button"
                                        onClick={() => {
                                          const updated = tasksList.filter(item => item.id !== tk.id);
                                          handleUpdateCase({
                                            ...selectedCase,
                                            checklist: updated
                                          });
                                          // Clear single deletion from bulk lists
                                          setBulkSelectedTaskIds(prev => prev.filter(uid => uid !== tk.id));
                                        }}
                                        className="text-[10px] text-slate-500 hover:text-rose-400 font-bold px-2 py-1 rounded transition-all hover:bg-rose-500/10 cursor-pointer"
                                      >
                                        ✕
                                      </button>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>

                          {/* Add Tasks input form segment */}
                          <div className="flex flex-col sm:flex-row gap-2 mt-1 bg-slate-950/40 p-2.5 rounded-xl border border-slate-850">
                            <input
                              type="text"
                              id="new-task-text-input"
                              placeholder="Add task details summary..."
                              className="bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] text-slate-300 placeholder-slate-500 focus:border-amber-500 focus:outline-none flex-grow"
                            />
                            <div className="flex gap-2 shrink-0 items-center">
                              <span className="text-[10px] font-mono text-slate-500">Target Date:</span>
                              <input
                                type="date"
                                id="new-task-date-input"
                                className="bg-slate-950/80 border border-slate-800 rounded-xl px-2.5 py-1.5 text-[10.5px] font-mono text-slate-300 focus:border-amber-500 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const textInput = document.getElementById("new-task-text-input") as HTMLInputElement;
                                  const dateInput = document.getElementById("new-task-date-input") as HTMLInputElement;
                                  const text = textInput?.value?.trim();
                                  if (!text) return;
                                  const newTask = {
                                    id: `t-${Date.now()}-${Math.floor(Math.random() * 105)}`,
                                    text,
                                    completed: false,
                                    date_added: "2026-06-07",
                                    due_date: dateInput?.value || null
                                  };
                                  handleUpdateCase({
                                    ...selectedCase,
                                    checklist: [...tasksList, newTask]
                                  });
                                  textInput.value = "";
                                  dateInput.value = "";
                                }}
                                className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-[10.5px] px-3 py-2 rounded-xl transition-all cursor-pointer leading-none uppercase shrink-0"
                              >
                                Add Task
                              </button>
                            </div>
                          </div>

                          {/* Phase 4: Transactional SQL Delete Confirmation Terminal */}
                          {showSqlDialog && (
                            <div className="fixed inset-0 bg-black/85 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
                              <div className="bg-slate-950 border border-slate-800 max-w-lg w-full rounded-2xl p-5 shadow-2xl flex flex-col gap-4 font-mono text-xs">
                                <div className="flex items-center gap-2 border-b border-rose-950 pb-2.5">
                                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                                  <span className="text-rose-400 font-bold uppercase tracking-wider text-[11px]">Database Transaction Request</span>
                                </div>

                                <p className="text-slate-300 text-[11px] leading-relaxed font-sans">
                                  LexAuto query engine is preparing to commit the following dry-run command. Please confirm the physical row deletions:
                                </p>

                                <div className="bg-slate-900 border border-slate-850 p-3 rounded-xl text-[11px] text-emerald-400 overflow-x-auto whitespace-pre leading-relaxed select-all">
                                  {`-- TRANSACTION BATCH ROW PURGE\nFORWARD_ONLY TRANSACTION_INIT;\n\nBEGIN TRANSACTION;\n\nDELETE FROM tasks \nWHERE id IN (\n  ${bulkSelectedTaskIds.map(id => `'${id}'`).join(",\n  ")}\n);\n\nCOMMIT TRANSACTION;\n\n-- Rows to be deleted: ${bulkSelectedTaskIds.length}`}
                                </div>

                                <div className="flex gap-2.5 justify-end font-sans">
                                  <button
                                    type="button"
                                    onClick={() => setShowSqlDialog(false)}
                                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-medium tracking-tight text-[11px] transition-all"
                                  >
                                    Aborted (Cancel)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={executeBulkDelete}
                                    className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white hover:bg-rose-700 font-bold tracking-tight text-[11px] transition-all"
                                  >
                                    Execute SQL Transaction
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Comprehensive Case activity log vertical timeline */}
                  <CaseTimeline 
                    selectedCase={selectedCase}
                    onUpdateCase={handleUpdateCase}
                    onLogInteraction={handleLogInteraction}
                  />

                </div>
              )}

              {activeWorkspaceTab === "mechanics" && (
                <CollisionSandbox
                  initialType={selectedCase.accidentType}
                  clientSpeed={selectedCase.impactSpeedClient}
                  defendantSpeed={selectedCase.impactSpeedDefendant}
                  vehicleClient={selectedCase.vehicleClient}
                  vehicleDefendant={selectedCase.vehicleDefendant}
                />
              )}

              {activeWorkspaceTab === "ledger" && (
                <MedicalLedger 
                  selectedCase={selectedCase} 
                  onUpdateCase={handleUpdateCase} 
                />
              )}

              {activeWorkspaceTab === "projection" && (
                <SettlementProjection 
                  selectedCase={selectedCase} 
                  onUpdateCase={handleUpdateCase} 
                />
              )}

              {activeWorkspaceTab === "documents" && (
                <DocumentAssembly 
                  selectedCase={selectedCase} 
                  onUpdateCase={handleUpdateCase}
                  onLogInteraction={handleLogInteraction}
                />
              )}

              {activeWorkspaceTab === "communication" && (
                <CommunicationHub 
                  selectedCase={selectedCase} 
                  onUpdateCase={handleUpdateCase}
                  onLogInteraction={handleLogInteraction}
                />
              )}

              {activeWorkspaceTab === "law" && (
                <LawLibraryAndOSINT 
                  selectedCase={selectedCase} 
                  onUpdateCase={handleUpdateCase}
                  onLogInteraction={handleLogInteraction}
                />
              )}

              {activeWorkspaceTab === "ai" && (
                <AICaseAnalyzer 
                  selectedCase={selectedCase} 
                />
              )}

              {activeWorkspaceTab === "crawler" && (
                <CrashScraperDesk 
                  cases={cases}
                  onAddCase={handleAddScrapedCase}
                  onLogInteraction={handleLogInteraction}
                />
              )}

              {activeWorkspaceTab === "workspace" && (
                <GoogleWorkspaceHub
                  selectedCase={selectedCase}
                  onUpdateCase={handleUpdateCase}
                  onLogInteraction={handleLogInteraction}
                />
              )}

              {activeWorkspaceTab === "comparison" && (
                <CaseComparison 
                  cases={cases}
                  activeCaseId={selectedCase?.id}
                  onSelectCase={(caseId) => setSelectedCaseId(caseId)}
                />
              )}

              {/* Secure outreach layout fallback inside original Dialer desk */}
              {activeWorkspaceTab === "ledger" && (
                <DialerDesk 
                  selectedCase={selectedCase} 
                  onUpdateCase={handleUpdateCase} 
                />
              )}

            </div>

          </div>
        ) : (
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex flex-col items-center justify-center bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl p-10 h-[500px] text-center text-slate-500 text-xs gap-4 shadow-inner">
              <span className="font-sans text-slate-400">Please select a litigation claim file from the master roster index on the left, or launch the OSINT web indexing feed directly.</span>
              <button
                type="button"
                onClick={() => {
                  if (cases.length > 0) {
                    setSelectedCaseId(cases[0].id);
                  }
                  setActiveWorkspaceTab("crawler");
                }}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold font-sans text-xs px-4.5 py-2.5 rounded-full shadow-lg shadow-amber-950/20 cursor-pointer flex items-center gap-1.5 hover:scale-101 active:scale-99 transition-all leading-none uppercase"
              >
                <Globe className="w-4 h-4" /> Open Web Scraper & Bypass Console
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Leads Intake Modal Overlay - Expanded responding officer entries */}
      {showIntakeForm && (
        <div className="fixed inset-0 z-50 bg-[#020617]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateIntake}
            className="bg-[#0f172a] border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 flex flex-col gap-4 text-xs text-slate-300 outline-none shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-sm font-serif font-semibold tracking-normal text-amber-500 flex items-center gap-1.5 uppercase">
                <UserSquare className="w-4 h-4 text-amber-550" /> Lead Case Intake Form 
              </span>
              <button
                type="button"
                onClick={() => setShowIntakeForm(false)}
                className="text-slate-400 hover:text-slate-100 text-base font-mono font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] text-slate-500 font-mono uppercase tracking-widest font-semibold">Client Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Rachel Miller"
                  value={intakeName}
                  onChange={(e) => setIntakeName(e.target.value)}
                  className="bg-slate-905 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] text-slate-500 font-mono uppercase tracking-widest font-semibold">Client Age</label>
                <input
                  type="number"
                  value={intakeAge}
                  onChange={(e) => setIntakeAge(Number(e.target.value))}
                  className="bg-slate-905 border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] text-slate-500 font-mono uppercase tracking-widest font-semibold">Client Phone</label>
                <input
                  type="text"
                  placeholder="(000) 000-0000"
                  value={intakePhone}
                  onChange={(e) => setIntakePhone(e.target.value)}
                  className="bg-slate-905 border border-slate-800 rounded-xl px-3 py-2 font-mono text-xs"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] text-slate-500 font-mono uppercase tracking-widest font-semibold">Client Email</label>
                <input
                  type="email"
                  placeholder="client@mail.com"
                  value={intakeEmail}
                  onChange={(e) => setIntakeEmail(e.target.value)}
                  className="bg-slate-905 border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] text-slate-500 font-mono uppercase tracking-widest font-semibold">Accident Type *</label>
                <select
                  value={intakeAccidentType}
                  onChange={(e) => setIntakeAccidentType(e.target.value as AccidentType)}
                  className="bg-slate-905 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono cursor-pointer"
                >
                  <option value="Rear-End">Rear-End</option>
                  <option value="T-Bone">T-Bone</option>
                  <option value="Head-On">Head-On</option>
                  <option value="Sideswipe">Sideswipe</option>
                  <option value="Pedestrian">Pedestrian</option>
                  <option value="Rollover">Rollover</option>
                  <option value="Commercial Trucking">Commercial Trucking</option>
                  <option value="Rideshare">Rideshare</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] text-slate-500 font-mono uppercase tracking-widest font-semibold">Priority Status *</label>
                <select
                  value={intakePriority}
                  onChange={(e) => setIntakePriority(e.target.value as any)}
                  className="bg-slate-905 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono cursor-pointer text-slate-300 focus:text-slate-100"
                >
                  <option value="High">🔴 High Priority</option>
                  <option value="Medium">🟡 Medium Priority</option>
                  <option value="Low">🟢 Low Priority</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] text-slate-500 font-mono uppercase tracking-widest font-semibold">Client Vehicle *</label>
                <input
                  type="text"
                  placeholder="e.g. 2021 Toyota RAV4"
                  value={intakeClientVehicle}
                  onChange={(e) => setIntakeClientVehicle(e.target.value)}
                  className="bg-slate-905 border border-slate-800 rounded-xl px-3 py-2"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] text-slate-500 font-mono uppercase tracking-widest font-semibold">Defendant Vehicle *</label>
                <input
                  type="text"
                  placeholder="e.g. 2018 RAM CrewCab"
                  value={intakeDefVehicle}
                  onChange={(e) => setIntakeDefVehicle(e.target.value)}
                  className="bg-slate-905 border border-slate-800 rounded-xl px-3 py-2"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] text-slate-500 font-mono uppercase tracking-widest font-semibold">Defendant Carrier</label>
                <input
                  type="text"
                  placeholder="e.g. Progressive Insurance"
                  value={intakeDefInsurance}
                  onChange={(e) => setIntakeDefInsurance(e.target.value)}
                  className="bg-slate-905 border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              {/* Responding officer input dockets */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] text-amber-450 font-mono uppercase tracking-widest font-semibold">Responding Officer (Badge)</label>
                <input
                  type="text"
                  value={intakeOfficerName}
                  placeholder="Officer J. Martinez (Badge #482)"
                  onChange={(e) => setIntakeOfficerName(e.target.value)}
                  className="bg-slate-905 border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] text-amber-450 font-mono uppercase tracking-widest font-semibold font-semibold">Officer Direct/Department Line</label>
                <input
                  type="text"
                  value={intakeOfficerPhone}
                  placeholder="(312) 555-9051"
                  onChange={(e) => setIntakeOfficerPhone(e.target.value)}
                  className="bg-slate-905 border border-slate-800 rounded-xl px-3 py-2 font-mono text-xs text-slate-200"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 mt-1">
              <label className="text-[9px] text-slate-500 font-mono uppercase tracking-widest font-semibold">Fact Summary of the Accident Scenario</label>
              <textarea
                placeholder="Defendant rear-ended client who was stopped waiting to make a left hand turn onto..."
                rows={3}
                value={intakeDescription}
                onChange={(e) => setIntakeDescription(e.target.value)}
                className="w-full bg-slate-905 border border-slate-800 rounded-xl p-3 text-slate-200"
              />
            </div>

            <div className="flex items-center gap-3 border-t border-slate-800 pt-4 mt-2 justify-end">
              <button
                type="button"
                onClick={() => setShowIntakeForm(false)}
                className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 font-mono px-4 py-2 rounded-full text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold tracking-wide px-5 py-2 rounded-full text-xs flex items-center gap-1.5 cursor-pointer border border-amber-600/20 shadow-md"
              >
                <Sparkles className="w-3.5 h-3.5" /> Book Case Files
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stripe elements custom interactive payment sandbox Elements modal */}
      {showPaywallModal && (
        <div className="fixed inset-0 z-50 bg-[#020617]/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-slate-800 rounded-3xl max-w-md w-full p-6 text-slate-205 shadow-2xl relative overflow-hidden flex flex-col gap-4 animate-fade-in">
            <div className="absolute top-0 right-0 p-4">
              <Lock className="w-16 h-16 text-slate-800/10 pointer-events-none" />
            </div>

            <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
              <CreditCard className="w-5 h-5 text-amber-500 animate-bounce" />
              <div>
                <h3 className="font-serif font-black text-slate-100 text-[14.5px] uppercase">Secure Stripe elements payment</h3>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block mt-0.5">Elements License Checkout</span>
              </div>
            </div>

            <div className="bg-[#020617] p-3.5 rounded-2xl border border-slate-850 flex flex-col gap-1 select-none">
              <span className="text-[9.5px] text-slate-500 font-mono uppercase font-bold tracking-wider">Enterprise Practice License</span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-2xl font-serif text-amber-450 font-black">$149</span>
                <span className="text-slate-500 text-[10px]">/ practitioner / month</span>
              </div>
              <ul className="text-[10px] text-slate-400 mt-2 list-disc pl-4 space-y-0.5 font-sans leading-normal">
                <li>Isolated organizational dockets and calendars</li>
                <li>Unlimited document assemblies and categorized vault</li>
                <li>Secure attorney-client chat portals and scheduler</li>
                <li>256-Bit SSL military-grade encryption protection</li>
              </ul>
            </div>

            <form onSubmit={handleStripePaymentSubmit} className="flex flex-col gap-3 font-mono text-[11px]">
              <span className="text-[9px] text-slate-500 uppercase font-semibold">Credit Card Details (Stripe Sandbox)</span>
              
              <div className="flex flex-col gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-850">
                <div className="flex items-center gap-2 border-b border-slate-850/60 pb-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="4242 4242 4242 4242 (Stripe Test)"
                    value={stripeCardNum}
                    onChange={(e) => setStripeCardNum(e.target.value)}
                    className="bg-transparent border-none text-xs text-white focus:ring-0 outline-none w-full"
                    maxLength={19}
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <input
                    type="text"
                    placeholder="MM / YY"
                    value={stripeExpiry}
                    onChange={(e) => setStripeExpiry(e.target.value)}
                    className="bg-transparent border-none text-[10.5px] text-white focus:ring-0 outline-none"
                    maxLength={7}
                    required
                  />
                  <input
                    type="password"
                    placeholder="CVC"
                    value={stripeCvc}
                    onChange={(e) => setStripeCvc(e.target.value)}
                    className="bg-transparent border-none text-[10.5px] text-white focus:ring-0 outline-none text-right"
                    maxLength={4}
                    required
                  />
                </div>
              </div>

              {/* Demo auto filling buttons preventing dead clicks */}
              <div className="flex justify-between items-center bg-[#1e1b4b]/20 px-3.5 py-1.5 rounded-xl border border-indigo-950/40 text-[9.5px]">
                <span className="text-indigo-400">Sandbox Auto-Fill:</span>
                <button
                  type="button"
                  onClick={() => {
                    setStripeCardNum("4242-4242-4242-4242");
                    setStripeExpiry("12 / 29");
                    setStripeCvc("123");
                  }}
                  className="text-amber-500 font-bold hover:underline cursor-pointer"
                >
                  Load 4242 Test Card
                </button>
              </div>

              <div className="flex gap-2.5 mt-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowPaywallModal(false)}
                  disabled={paymentProcessing}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-full font-serif font-bold text-[10.5px] cursor-pointer text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paymentProcessing}
                  className="px-5 py-2 bg-rose-650 hover:bg-rose-700 text-white font-sans font-bold text-[10.5px] rounded-full border border-rose-500/10 cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  {paymentProcessing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Authorizing...
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" /> Clear Webhook Gate
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modest copyright Footer */}
      <footer className="border-t border-slate-800/80 bg-[#020617]/80 text-center py-4 text-[10px] text-slate-500 font-mono select-none">
        LEX-AUTO Corporate System • Enterprise PI-CRM 2026. Certified encrypted and sandbox validated.
      </footer>

    </div>

    {selectedCase && (
      <div className="hidden print:block font-sans text-black bg-white p-8 space-y-6 w-full text-xs">
        <div className="flex justify-between items-start border-b-2 border-gray-300 pb-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">LEX-AUTO LITIGATION GROUP</h1>
            <p className="text-gray-500 font-mono text-[9px] mt-0.5">Automated Client Case Roster & Medical specials Ledger</p>
          </div>
          <div className="text-right font-mono text-[10px] text-gray-500">
            <div>AUDIT DATE: {new Date().toLocaleDateString()}</div>
            <div>FILE ID: {selectedCase.id}</div>
          </div>
        </div>

        {/* Section 1: Factual Incident Profile */}
        <div className="space-y-4">
          <div>
            <h2 className="text-[10px] font-bold uppercase tracking-wider border-b border-gray-350 pb-1 text-gray-800">
              I. Case & Client Profile
            </h2>
            <div className="grid grid-cols-2 gap-4 mt-3">
              <div>
                <p className="font-semibold text-gray-700">Client Information</p>
                <div className="space-y-1 mt-1 font-mono text-[11px] leading-snug">
                  <div>Name: {selectedCase.clientName} (Age {selectedCase.clientAge})</div>
                  <div>Phone: {selectedCase.clientPhone}</div>
                  <div>Email: {selectedCase.clientEmail}</div>
                  <div>Representative: {selectedCase.orgId?.toUpperCase() || "APEX"} legal firm</div>
                </div>
              </div>
              <div>
                <p className="font-semibold text-gray-700">Accident Metrics</p>
                <div className="space-y-1 mt-1 font-mono text-[11px] leading-snug">
                  <div>Crash Type: {selectedCase.accidentType}</div>
                  <div>Date of Collision: {selectedCase.accidentDate}</div>
                  <div>Client Vehicle: {selectedCase.vehicleClient} ({selectedCase.impactSpeedClient} mph)</div>
                  <div>Opposing Vehicle: {selectedCase.vehicleDefendant} ({selectedCase.impactSpeedDefendant} mph)</div>
                </div>
              </div>
            </div>

            <div className="mt-3">
              <p className="font-semibold text-gray-700">Incident Narrative Summary</p>
              <p className="mt-1 text-gray-650 font-mono leading-relaxed text-[10.5px]">
                {selectedCase.accidentDescription}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-3">
              <div>
                <p className="font-semibold text-gray-700">Adverse Coverage Specs</p>
                <div className="space-y-1 mt-1 font-mono text-[11px] leading-snug">
                  <div>Carrier: {selectedCase.insuranceDefendant}</div>
                  <div>Policy Limitation: ${selectedCase.policyLimitDefendant?.toLocaleString() || "N/A"}</div>
                  <div>Claim Adjuster: {selectedCase.adjusterName}</div>
                  <div>Contact: {selectedCase.adjusterEmail}</div>
                </div>
              </div>
              <div>
                <p className="font-semibold text-gray-700">Liability Assessment & Priorities</p>
                <div className="space-y-1 mt-1 font-mono text-[11px] leading-snug">
                  <div>Case Priority Rating: {selectedCase.priority || "Medium"}</div>
                  <div>Negligence Split: {selectedCase.liabilitySplit}% Defendant liability</div>
                  <div>Ticketed Citation: Police issued to {selectedCase.citationIssued}</div>
                  <div>Target Valuation Demand: ${selectedCase.lastDemand?.toLocaleString()}</div>
                  <div>Active Offer: ${selectedCase.lastOffer?.toLocaleString() || "None"}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Medical Ledger & Treatment specials */}
          <div>
            <h2 className="text-[10px] font-bold uppercase tracking-wider border-b border-gray-350 pb-1 text-gray-800">
              II. Medical Treatment Ledger
            </h2>
            <table className="w-full mt-3 text-left border-collapse font-mono text-[11px]">
              <thead>
                <tr className="border-b-2 border-gray-300 text-gray-600 font-bold uppercase text-[9px]">
                  <th className="py-2">Provider Name</th>
                  <th className="py-2">Treatment Type</th>
                  <th className="py-2 text-right">Raw Billed</th>
                  <th className="py-2 text-right">Negotiated Lien</th>
                  <th className="py-2 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {selectedCase.medicalProviders.map((provider) => (
                  <tr key={provider.id}>
                    <td className="py-2">{provider.providerName}</td>
                    <td className="py-2">{provider.serviceType}</td>
                    <td className="py-2 text-right">${provider.totalBilled?.toLocaleString() || "0"}</td>
                    <td className="py-2 text-right">
                      {provider.lienResolvedAmount !== null ? `$${provider.lienResolvedAmount.toLocaleString()}` : "Pending Review"}
                    </td>
                    <td className="py-2 text-center text-gray-800">
                      ({provider.status.toUpperCase()})
                    </td>
                  </tr>
                ))}
                {selectedCase.medicalProviders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-4 text-center italic text-gray-400">No medical providers registered for this file.</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Totals Summary */}
            <div className="mt-4 flex justify-end gap-6 font-mono text-[11px] border-t border-gray-200 pt-3">
              <div className="text-right">
                <span className="text-gray-500">Gross Specials Billed:</span>{" "}
                <span className="font-bold text-gray-900">
                  ${selectedCase.medicalProviders.reduce((sum, m) => sum + m.totalBilled, 0).toLocaleString()}
                </span>
              </div>
              <div className="text-right">
                <span className="text-gray-500">Lien Resolved Sum:</span>{" "}
                <span className="font-bold text-green-700">
                  ${selectedCase.medicalProviders.reduce((sum, m) => sum + (m.lienResolvedAmount || 0), 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: Sub-Tasks checklist audit */}
          {selectedCase.checklist && selectedCase.checklist.length > 0 && (
            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-wider border-b border-gray-350 pb-1 text-gray-850">
                III. Active Workflow Sub-Tasks Checklist Audit
              </h2>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mt-2.5 font-mono text-[10px]">
                {selectedCase.checklist.map((tk) => (
                  <div key={tk.id} className="flex items-center gap-1.5 py-0.5">
                    <span className="font-bold text-[11.5px]">{tk.completed ? "☑" : "☐"}</span>
                    <span className={tk.completed ? "line-through text-gray-500" : "text-gray-800"}>{tk.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Legal Signatures / Footer */}
        <div className="pt-12 mt-10 border-t border-gray-350 flex justify-between text-gray-500 font-mono text-[9px]">
          <div>Lex-Auto Certified secure print out. Active Case Ledger record.</div>
          <div className="text-right">PRIMARY ATTORNEY APPROVAL: __________________________</div>
        </div>
      </div>
    )}
  </>
  );
}

// Simple legacy wrapper
interface UserSquareProps {
  className?: string;
}
function UserSquare({ className }: UserSquareProps) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2"/>
      <circle cx="12" cy="10" r="3"/>
      <path d="M7 21v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/>
    </svg>
  );
}
