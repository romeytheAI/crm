import { CaseRecord } from "./types";

export const INITIAL_CASES: CaseRecord[] = [
  {
    id: "PI-1092",
    orgId: "apex",
    clientName: "Michael R. Chen",
    clientAge: 34,
    clientPhone: "(312) 555-0198",
    clientEmail: "m.chen@example.com",
    accidentDate: "2025-11-14",
    accidentType: "Rear-End",
    accidentDescription: "Struck at red light on Interstate 95 Exit Ramp by a commercial delivery van. Defendant was traveling at around 45 mph and failed to brake, causing severe bumper compression and launching client's car into the intersection. Airbags deployed. Car was declared a total loss.",
    impactSpeedClient: 0,
    impactSpeedDefendant: 45,
    vehicleClient: "2022 Tesla Model 3",
    vehicleDefendant: "2021 Ford Transit Cargo Van",
    insuranceClient: "Progressive Insurance",
    insuranceDefendant: "Liberty Mutual Commercial Group",
    policyLimitClient: 100000,
    policyLimitDefendant: 1000000,
    adjusterName: "Sofia Delgado",
    adjusterPhone: "(800) 555-0192 (Ext 301)",
    adjusterEmail: "sdelgado@libertymutual.com",
    caseStatus: "Medical Treatment",
    medicalProviders: [
      {
        id: "m1",
        providerName: "Mercy General ER",
        serviceType: "ER Hospital",
        totalBilled: 12800,
        lienResolvedAmount: 12800,
        status: "Paid"
      },
      {
        id: "m2",
        providerName: "Metro Advanced MRI",
        serviceType: "MRI Diagnostics",
        totalBilled: 4200,
        lienResolvedAmount: 2800,
        status: "Negotiated"
      },
      {
        id: "m3",
        providerName: "Downtown Spine Chiropractic",
        serviceType: "Chiropractic",
        totalBilled: 14500,
        lienResolvedAmount: null,
        status: "Pending"
      },
      {
        id: "m4",
        providerName: "Advanced Pain Specialist",
        serviceType: "Physical Therapy",
        totalBilled: 6000,
        lienResolvedAmount: null,
        status: "Pending"
      }
    ],
    lastOffer: 15000,
    lastDemand: 95000,
    notes: "MRI confirms 4mm focal herniation at L4-L5 contacting the left nerve root. Pre-existing minor degenerative disc disease identified by defense radiologist. Client is a software engineer and missed 2 weeks of work ($6,500 lost wage package supported by check stubs). Defense offered a tiny $15,000 settlement to dismiss early.",
    liensResolved: false,
    citationIssued: "Defendant",
    liabilitySplit: 100,
    officerName: "Officer J. Martinez (Badge #482)",
    officerPhone: "(312) 555-9051",
    history: [
      { date: "2025-11-15", medicalExpense: 12800, offer: 0 },
      { date: "2025-12-10", medicalExpense: 17000, offer: 5000 },
      { date: "2026-01-20", medicalExpense: 31500, offer: 10000 },
      { date: "2026-03-05", medicalExpense: 37500, offer: 15000 }
    ],
    documents: [
      {
        id: "doc-101",
        title: "Medical Representation Notice & HIPAA Consent",
        category: "HIPAA Release",
        dateCreated: "2025-11-16",
        status: "Executed",
        htmlContent: "<h1>HIPAA Authorization Release Form</h1><p>Authorizing Mercy General and Metro Advanced MRI to supply all radiological imaging discs, reports, and diagnosis notes to Apex Injury Law, LLP.</p>"
      },
      {
        id: "doc-102",
        title: "Incident Liability Narrative & Demand Draft v1",
        category: "Demand Letter",
        dateCreated: "2026-02-12",
        status: "Draft",
        htmlContent: "<h1>POLICY INSURANCE CEILING DEMAND PACKAGE</h1><p>To Sofia Delgado at Liberty MutualCommercial. RE: Passenger vehicle loss stemming from gross negligence at Interstate 95 Exit Ramp on 2025-11-14...</p>"
      }
    ],
    appointments: [
      {
        id: "app-1",
        title: "Orthopedic Evaluation & Strategy Runthrough",
        date: "2026-06-08",
        time: "10:30 AM",
        status: "Scheduled",
        type: "Zoom"
      },
      {
        id: "app-2",
        title: "Initial Medical Assessment Debrief",
        date: "2025-11-18",
        time: "02:00 PM",
        status: "Completed",
        type: "In-person"
      }
    ],
    messages: [
      {
        id: "msg-1",
        sender: "Attorney",
        text: "Hi Michael, we got the reports back from Advanced Pain Specialist. The lumbar herniation diagnostic is highly compelling.",
        timestamp: "2026-06-05 09:14 AM"
      },
      {
        id: "msg-2",
        sender: "Client",
        text: "Thanks for tracking this down. I'm feeling localized nerve throbbing in my leg. Will the policy limit cover my next block of chiropractic sessions?",
        timestamp: "2026-06-05 10:22 AM"
      }
    ],
    interactionLogs: [
      {
        id: "l1",
        timestamp: "Today - 02:40 PM",
        category: "Client Connection",
        type: "Custom HTML Case Ledger",
        notes: `<div class="flex flex-col gap-1.5 py-1">
          <span class="font-semibold text-amber-500 font-mono text-[10.5px]">EXHIBIT A: PHYSICAL CAR DEFORMATION EVIDENCE</span>
          <img referrerPolicy="no-referrer" src="https://images.unsplash.com/photo-1617469767053-d3b508a0d825?w=500&auto=format&fit=crop" class="w-full max-w-xs rounded-xl border border-slate-800 shadow-lg mt-1" alt="Impact vehicle chassis deformation" />
          <p class="text-[10px] text-slate-400 mt-1 italic">Photogrammetry demonstrates primary energy displacement focused on rear support crossbeams. Calculated force threshold: extreme.</p>
        </div>`
      },
      {
        id: "l2",
        timestamp: "Yesterday - 11:15 AM",
        category: "Adjuster Outreach",
        type: "Phone Call Log",
        notes: "Called Sofia Delgado. Left voicemail demanding policy disclosure package. Highlighting L4-L5 diagnostic details. No counteroffer received yet."
      }
    ],
    priority: "High",
    checklist: [
      { id: "1092-t1", text: "Retrieve medical bill statement from Mercy General ER", completed: true },
      { id: "1092-t2", text: "Obtain L4-L5 lumbar diagnostic disc files", completed: true },
      { id: "1092-t3", text: "Prepare formal policy limit demand package", completed: false },
      { id: "1092-t4", text: "Client follow-up regarding rehabilitation progression", completed: false }
    ]
  },
  {
    id: "PI-2281",
    orgId: "apex",
    clientName: "Amanda Rodriguez",
    clientAge: 29,
    clientPhone: "(415) 555-4091",
    clientEmail: "amanda.rod29@example.com",
    accidentDate: "2025-12-02",
    accidentType: "T-Bone",
    accidentDescription: "Other driver failed to stop at a two-way stop sign, attempting to dart across state Route 12. Struck the driver side door of client's Outback, folding the door frame inward by 9 lines. Client sustained an impact blow to the leg and head, and required jaws-of-life rescue extraction.",
    impactSpeedClient: 35,
    impactSpeedDefendant: 30,
    vehicleClient: "2019 Subaru Outback",
    vehicleDefendant: "2011 Chevrolet Silverado",
    insuranceClient: "Geico Insurance",
    insuranceDefendant: "State Farm Insurance",
    policyLimitClient: 250000,
    policyLimitDefendant: 100000,
    adjusterName: "David Vance",
    adjusterPhone: "(888) 555-0143 (Ext 4)",
    adjusterEmail: "dvance@statefarm.com",
    caseStatus: "Demand Letter Draft",
    medicalProviders: [
      {
        id: "m5",
        providerName: "Valley Trauma Center ER",
        serviceType: "ER Hospital",
        totalBilled: 32500,
        lienResolvedAmount: 19500,
        status: "Negotiated"
      },
      {
        id: "m6",
        providerName: "Precision Ortho Joint MRI",
        serviceType: "MRI Diagnostics",
        totalBilled: 3800,
        lienResolvedAmount: 3800,
        status: "Paid"
      },
      {
        id: "m7",
        providerName: "Golden Gate Physical Therapy",
        serviceType: "Physical Therapy",
        totalBilled: 12000,
        lienResolvedAmount: null,
        status: "Pending"
      }
    ],
    lastOffer: 35000,
    lastDemand: 100000,
    notes: "Left AC shoulder joint MRI shows a high-grade partial tear of supraspinatus tendon. Moderate concussion with post-concussive headaches resolved in 4 weeks. State Farm is holding back review, requesting visual property damage evidence. Subrogation health lien from Blue Shield is $14,200. Filed policy limit demand for $100,000.",
    liensResolved: false,
    citationIssued: "Defendant",
    liabilitySplit: 100,
    officerName: "Officer G. Vance (Badge #112)",
    officerPhone: "(415) 555-8811",
    history: [
      { date: "2025-12-03", medicalExpense: 32500, offer: 0 },
      { date: "2026-02-15", medicalExpense: 36300, offer: 20000 },
      { date: "2026-04-10", medicalExpense: 48300, offer: 35000 }
    ],
    documents: [
      {
        id: "doc-103",
        title: "Initial State Farm Coverage Disclosures",
        category: "Investigation Report",
        dateCreated: "2025-12-15",
        status: "Sent",
        htmlContent: "<h1>Policy Limit Authentication</h1><p>Confirming State Farm liability limits of $100,000.00 maximum coverage for policyholder Silverado driver.</p>"
      }
    ],
    appointments: [
      {
        id: "app-3",
        title: "Settlement Strategy Consultation",
        date: "2026-06-20",
        time: "03:00 PM",
        status: "Scheduled",
        type: "Phone Call"
      }
    ],
    messages: [
      {
        id: "msg-3",
        sender: "Attorney",
        text: "Hi Amanda, State Farm responded with a $35,005 initial offer because of their claims formula. We have rejected this and demand the full $100k limits.",
        timestamp: "2026-06-03 11:30 AM"
      }
    ],
    interactionLogs: [
      {
        id: "l3",
        timestamp: "2 Weeks Ago",
        category: "Client Connection",
        type: "Email Memo",
        notes: "Emailed client regarding State Farm coverage disclosures. Confirmed adverse driver policies limits maxed out at $100,000."
      }
    ],
    priority: "High",
    checklist: [
      { id: "2281-t1", text: "Verify liability limits of State Farm Silverado coverage", completed: true },
      { id: "2281-t2", text: "Gather visual property damage photographs for Outback", completed: false },
      { id: "2281-t3", text: "Lien verification from Blue Shield", completed: false }
    ]
  },
  {
    id: "PI-0994",
    orgId: "vanguard",
    clientName: "Jonathan Brooks",
    clientAge: 51,
    clientPhone: "(213) 555-9011",
    clientEmail: "jbrooks.construction@example.com",
    accidentDate: "2024-09-08",
    accidentType: "Head-On",
    accidentDescription: "Defendant fell asleep at the wheel around 11:30 PM, crossing double yellow lines on Valley Boulevard and smashing head-on into client's sedan. The velocity force was intense; car wreckage debris field spanned 80 feet limit. Both cars totaled immediately.",
    impactSpeedClient: 40,
    impactSpeedDefendant: 50,
    vehicleClient: "2020 Honda Accord",
    vehicleDefendant: "2015 Jeep Cherokee",
    insuranceClient: "State Farm Insurance",
    insuranceDefendant: "Farmers Insurance",
    policyLimitClient: 300000,
    policyLimitDefendant: 250000,
    adjusterName: "Melanie Thorne",
    adjusterPhone: "(877) 555-0111 (Ext 12)",
    adjusterEmail: "mthorne@farmersinsurance.com",
    caseStatus: "Litigation",
    medicalProviders: [
      {
        id: "m8",
        providerName: "St. Jude Surgical Emergency",
        serviceType: "ER Hospital",
        totalBilled: 45200,
        lienResolvedAmount: 45200,
        status: "Paid"
      },
      {
        id: "m9",
        providerName: "Metro Orthopedic Group",
        serviceType: "Orthopedic Surgery",
        totalBilled: 52000,
        lienResolvedAmount: 38000,
        status: "Negotiated"
      },
      {
        id: "m10",
        providerName: "Valley Restorative Physical Therapy",
        serviceType: "Physical Therapy",
        totalBilled: 18500,
        lienResolvedAmount: 18500,
        status: "Paid"
      }
    ],
    lastOffer: 180000,
    lastDemand: 250000,
    notes: "Client required immediate orthopedic surgery with internal fixation (hardware screws/plates) for fractures of the tibia/fibula. Currently undergoing long physical rehab. Farmers insurance offered $180,000, insisting client had time to swerve. Lawsuit filed in Superior County; trial scheduled for June 2026. General damages claim is high.",
    liensResolved: true,
    citationIssued: "Defendant",
    liabilitySplit: 100,
    officerName: "Officer W. Scott (Badge #92)",
    officerPhone: "(213) 555-0112",
    history: [
      { date: "2024-09-10", medicalExpense: 45200, offer: 0 },
      { date: "2024-12-05", medicalExpense: 97200, offer: 80000 },
      { date: "2025-06-20", medicalExpense: 115700, offer: 150000 },
      { date: "2026-02-18", medicalExpense: 115700, offer: 180000 }
    ],
    documents: [
      {
        id: "doc-104",
        title: "Complaint in Intervention & Negligence Filings",
        category: "Investigation Report",
        dateCreated: "2025-01-20",
        status: "Executed",
        htmlContent: "<h1>COUNTY SUPERIOR COURT COMPLAINT</h1><p>Civil Docket #994-LA-2025. Jonathan Brooks Plaintiff vs Thomas Miller Defendant. Demand for trial of twelve jurors.</p>"
      }
    ],
    appointments: [
      {
        id: "app-4",
        title: "Deposition Coaching and Defense Mock Q&A",
        date: "2026-06-09",
        time: "09:00 AM",
        status: "Scheduled",
        type: "In-person"
      }
    ],
    messages: [
      {
        id: "msg-4",
        sender: "Attorney",
        text: "Jonathan, our medical exhibit demonstrating the metal rods inside your tibia is extremely persuasive. We are locked for trial next month.",
        timestamp: "2026-06-06 01:22 PM"
      }
    ],
    interactionLogs: [],
    priority: "High",
    checklist: [
      { id: "0994-t1", text: "Prepare mock deposition coaching questions", completed: false },
      { id: "0994-t2", text: "Confirm trial schedule with Clerk of the Court", completed: true },
      { id: "0994-t3", text: "Subpoena commercial black box telemetry records", completed: true }
    ]
  },
  {
    id: "PI-3204",
    orgId: "vanguard",
    clientName: "Elena Rostova",
    clientAge: 27,
    clientPhone: "(650) 555-3810",
    clientEmail: "elena.r@example.com",
    accidentDate: "2026-02-10",
    accidentType: "Sideswipe",
    accidentDescription: "Client was traveling in the center lane of Highway 101 when the defendant (driving a commercial semi-trailer) initiated an unsafe lane shift without signaling. Scraped passenger side and forced client's car into concrete freeway divider.",
    impactSpeedClient: 65,
    impactSpeedDefendant: 60,
    vehicleClient: "2023 Audi Q5",
    vehicleDefendant: "Peterbilt Commercial Semi-Truck",
    insuranceClient: "Allstate Insurance",
    insuranceDefendant: "Great West Casualty Commercial",
    policyLimitClient: 250000,
    policyLimitDefendant: 5000000,
    adjusterName: "Greg McAllister",
    adjusterPhone: "(800) 555-4011",
    adjusterEmail: "gmcallister@greatwest.com",
    caseStatus: "Intake",
    medicalProviders: [
      {
        id: "m11",
        providerName: "Stanford Injury ER Clinic",
        serviceType: "ER Hospital",
        totalBilled: 9500,
        lienResolvedAmount: 9500,
        status: "Paid"
      },
      {
        id: "m12",
        providerName: "Peninsula Chiro Health",
        serviceType: "Chiropractic",
        totalBilled: 6400,
        lienResolvedAmount: null,
        status: "Pending"
      }
    ],
    lastOffer: 0,
    lastDemand: 0,
    notes: "New intake case. Requesting truck driver logs and GPS data to prove reckless commercial operations. Passenger door was entirely shredded by truck tires. Health checks indicate soft tissue whiplash with neck soreness; MRI scheduled soon. No loss of wages yet reported.",
    liensResolved: false,
    citationIssued: "Defendant",
    liabilitySplit: 100,
    officerName: "Officer T. Brady (Badge #742)",
    officerPhone: "(650) 555-0155",
    history: [
      { date: "2026-02-11", medicalExpense: 9500, offer: 0 },
      { date: "2026-03-01", medicalExpense: 15900, offer: 0 }
    ],
    documents: [],
    appointments: [
      {
        id: "app-5",
        title: "New Intake Consultation and Retainer Signature",
        date: "2026-02-12",
        time: "11:00 AM",
        status: "Completed",
        type: "In-person"
      }
    ],
    messages: [
      {
        id: "msg-5",
        sender: "Attorney",
        text: "Welcome to Vanguard, Elena. We have officially requested the DMV telemetry packet for the Peterbilt commercial truck driver.",
        timestamp: "2026-02-13 10:00 AM"
      }
    ],
    interactionLogs: [],
    priority: "Medium",
    checklist: [
      { id: "3204-t1", text: "Execute retainer signature and HIPAA authorizations", completed: true },
      { id: "3204-t2", text: "Request Peterbilt truck driver logs from DMV", completed: false },
      { id: "3204-t3", text: "Schedule orthopedic MRI consultation", completed: false }
    ]
  }
];
