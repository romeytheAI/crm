import React, { useState } from "react";
import { CaseRecord } from "../types";
import { Phone, MessageSquare, Mail, Play, Check, Send, PhoneCall, Trash2, ShieldAlert } from "lucide-react";

interface DialerDeskProps {
  selectedCase: CaseRecord;
  onUpdateCase: (updated: CaseRecord) => void;
}

interface CallLog {
  id: string;
  timestamp: string;
  category: "Client" | "Adjuster" | "Medical Provider";
  type: "Phone Call" | "SMS Alert" | "Email notice";
  notes: string;
}

export default function DialerDesk({ selectedCase, onUpdateCase }: DialerDeskProps) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [dialing, setDialing] = useState(false);
  const [callStatus, setCallStatus] = useState("");
  const [callDuration, setCallDuration] = useState(0);
  const [durationTimer, setDurationTimer] = useState<any>(null);
  
  // Custom call history log list state (saved inside local component, initial mockup data loaded)
  const [logs, setLogs] = useState<CallLog[]>([
    {
      id: "l1",
      timestamp: "May 12, 2026 - 02:40 PM",
      category: "Adjuster",
      type: "Phone Call",
      notes: "Called Sofia Delgado. Left voicemail demanding policy disclosure package. No callback yet."
    },
    {
      id: "l2",
      timestamp: "May 10, 2026 - 11:15 AM",
      category: "Client",
      type: "SMS Alert",
      notes: "Sms sent reminding client of upcoming Stanford Spine MRI scan appointment."
    }
  ]);

  // SMS / Email outreach templates
  const [activeTemplate, setActiveTemplate] = useState<"treatment" | "bill" | "offer">("treatment");
  const [customSms, setCustomSms] = useState("");

  const templates = {
    treatment: {
      sms: `Hi ${selectedCase.clientName.split(" ")[0]}, hope you're recovering well! Just a quick reminder from Law Group to check in on your chiropractic/medical appointments this week. Consistent treating is vital for your health and claim value!`,
      subject: "Important Treatment Continuity Notice",
      email: `Dear ${selectedCase.clientName},\n\nHope you are recovering well from your injuries.\n\nWe wanted to touch base regarding your medical treatment status. To ensure the insurance carrier does not accuse us of a 'gap in medical care' (which hurts case valuation), please ensure you do not skip any doctor or chiropractic sessions. If you have been discharged by your physician, please notify us immediately so we can compile your medical special list and underwrite the demand draft.\n\nBest regards,\nPersonal Injury Legal team`
    },
    bill: {
      sms: `Hi ${selectedCase.clientName.split(" ")[0]}, this is your lawyer's team. Could you please send us screenshots of any new medical invoices or health bills you received in the mail? Thanks!`,
      subject: "Urgent Medical Invoices requested",
      email: `Dear ${selectedCase.clientName},\n\nWe are currently compiling your medical bills for the settlement demand packet to ${selectedCase.insuranceDefendant}.\n\nPlease review any physical mail you received from emergency rooms, ambulance services, or radiologists. If you have received any invoices, subrogation alerts, or health statements, please scan/email them to our intake office so we can negotiate maximum reductions on your behalf.\n\nBest regards,\nClaims Coordinator`
    },
    offer: {
      sms: `Hi ${selectedCase.clientName.split(" ")[0]}, we received a settlement offer of $${selectedCase.lastOffer.toLocaleString()} from ${selectedCase.adjusterName}. Please call us at your custom priority line to discuss strategy.`,
      subject: "Review of insurance settlement offer",
      email: `Dear ${selectedCase.clientName},\n\nOur litigation team has received an initial settlement proposal from ${selectedCase.insuranceDefendant} in the amount of $${selectedCase.lastOffer.toLocaleString()}.\n\nThis offer is highly conservative and does not fully account for your pain, suffering, and potential future therapies. We intend to counter-propose shortly. Please schedule a brief call so we can authorize our next negotiation stance.\n\nBest regards,\nLitigation Attorney`
    }
  };

  // Pre-fill fields
  const handleAutofillClient = () => {
    setPhoneNumber(selectedCase.clientPhone);
  };

  const handleAutofillAdjuster = () => {
    setPhoneNumber(selectedCase.adjusterPhone.split(" ")[0]);
  };

  // Dial Simulator
  const handleDial = () => {
    if (!phoneNumber) return;
    setDialing(true);
    setCallStatus("Dialing routing node...");
    
    setTimeout(() => {
      setCallStatus("Active Connection Established");
      // Simulate duration counting
      let seconds = 0;
      const timer = setInterval(() => {
        seconds += 1;
        setCallDuration(seconds);
      }, 1000);
      setDurationTimer(timer);
    }, 1500);
  };

  const handleHangup = (save = true) => {
    if (durationTimer) {
      clearInterval(durationTimer);
    }
    setDialing(false);
    setCallStatus("");
    
    if (save && callDuration > 0) {
      const isClient = phoneNumber === selectedCase.clientPhone;
      const categoryName = isClient ? "Client" : "Adjuster";
      const formatTime = (t: number) => {
        const mins = Math.floor(t / 60);
        const secs = t % 60;
        return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
      };

      const newLog: CallLog = {
        id: "l-" + Date.now(),
        timestamp: "Today - " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        category: categoryName,
        type: "Phone Call",
        notes: `Simulated telephone contact to ${phoneNumber}. Status: Answered. Duration: ${formatTime(callDuration)}. Practitioner logged coordination notes.`
      };

      setLogs([newLog, ...logs]);
    }
    
    setCallDuration(0);
    setPhoneNumber("");
  };

  // Send templates
  const handleSendSms = (text: string) => {
    const isClient = activeTemplate !== "offer"; // offer might be both
    const newLog: CallLog = {
      id: "sms-" + Date.now(),
      timestamp: "Today - " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      category: isClient ? "Client" : "Adjuster",
      type: "SMS Alert",
      notes: `Sms outbound: "${text.substring(0, 65)}..." delivered securely.`
    };
    setLogs([newLog, ...logs]);
    alert("Outbound alert dispatched. Simulated transaction logged!");
  };

  const handleSendEmail = () => {
    const isClient = activeTemplate !== "offer";
    const newLog: CallLog = {
      id: "mail-" + Date.now(),
      timestamp: "Today - " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      category: isClient ? "Client" : "Adjuster",
      type: "Email notice",
      notes: `Outbound email dispatched to: ${isClient ? selectedCase.clientEmail : selectedCase.adjusterEmail}. Subject: ${templates[activeTemplate].subject}`
    };
    setLogs([newLog, ...logs]);
    alert(`Email generated and dispatched to: ${isClient ? selectedCase.clientEmail : selectedCase.adjusterEmail}`);
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6 shadow-sm animate-fade-in">
      
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
        <div className="flex items-center gap-2">
          <Phone className="w-5 h-5 text-amber-500 animate-pulse" />
          <h2 className="text-sm font-serif font-semibold tracking-normal text-slate-100">
            Outreach Desk & Dial Railroad
          </h2>
        </div>
        <span className="text-[10px] text-slate-500 font-mono">CRM Dial Console</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Call Dialer Frame */}
        <div className="lg:col-span-4 bg-[#020617]/70 p-5 rounded-2xl border border-slate-800 flex flex-col gap-3.5 shadow-sm">
          <span className="text-[10.5px] font-semibold text-amber-500 uppercase font-mono flex items-center gap-1.5 border-b border-slate-850 pb-2">
            <PhoneCall className="w-3.5 h-3.5" /> Fast Connect Dialer
          </span>

          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleAutofillClient}
                className="py-1.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-sky-505 hover:bg-slate-850 text-sky-400 font-mono font-semibold rounded-full cursor-pointer transition-all uppercase"
              >
                Pre-fill Client
              </button>
              <button
                onClick={handleAutofillAdjuster}
                className="py-1.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-amber-505 hover:bg-slate-850 text-amber-400 font-mono font-semibold rounded-full cursor-pointer transition-all uppercase"
              >
                Pre-fill Adjuster
              </button>
            </div>

            <div className="relative mt-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-xs">+1</span>
              <input
                type="text"
                placeholder="(000) 000-0000"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-805 rounded-xl pl-8 pr-2.5 py-2 font-mono text-xs text-slate-200 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/10 transition-all"
              />
            </div>
          </div>

          {!dialing ? (
            <button
              onClick={handleDial}
              disabled={!phoneNumber}
              className={`w-full py-2.5 rounded-full text-xs font-bold font-sans tracking-wide uppercase flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                phoneNumber
                  ? "bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-555 shadow-md"
                  : "bg-slate-800/40 text-slate-500 border-slate-800/80 cursor-not-allowed"
              }`}
            >
              <Phone className="w-4 h-4 fill-current" /> Dial Number
            </button>
          ) : (
            <div className="bg-emerald-950/10 border border-emerald-500/30 rounded-2xl p-3 flex flex-col gap-2 sound-call items-center text-center">
              <span className="text-[10px] font-mono uppercase text-emerald-450 animate-pulse">{callStatus}</span>
              <div className="text-sm font-bold font-mono text-slate-100 flex items-center gap-1 py-1">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping mr-1"></span>
                {Math.floor(callDuration / 60)}:{(callDuration % 60) < 10 ? "0" : ""}{callDuration % 60}
              </div>
              <button
                onClick={() => handleHangup(true)}
                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold font-mono text-xs py-2 rounded-full cursor-pointer mt-1 border border-rose-500/10 shadow-sm"
              >
                Hang up (Log Action)
              </button>
            </div>
          )}

          {/* Quick interactive keypad design strictly visual */}
          <div className="grid grid-cols-3 gap-1 bg-slate-950/40 p-2 rounded-2xl text-center text-xs text-slate-400 font-mono select-none border border-slate-850/60 mt-1">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, "*", 0, "#"].map((k) => (
              <button 
                key={k} 
                onClick={() => setPhoneNumber(prev => prev + k)}
                className="py-1.5 rounded-xl hover:bg-slate-900 hover:text-slate-200 cursor-pointer transition-all font-semibold"
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        {/* Templates and logs columns */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          
          {/* Quick Communication templates */}
          <div className="bg-[#020617]/70 p-5 rounded-2xl border border-slate-800 flex flex-col gap-3 shadow-sm">
            <div className="flex gap-2 border-b border-slate-850 pb-2 text-[10.5px] uppercase tracking-wider font-semibold font-mono">
              <button
                onClick={() => setActiveTemplate("treatment")}
                className={`pb-1 px-1 transition-all border-b-2 cursor-pointer ${
                  activeTemplate === "treatment" ? "border-amber-500 text-amber-400 font-bold" : "border-transparent text-slate-500"
                }`}
              >
                Sms Check-in
              </button>
              <button
                onClick={() => setActiveTemplate("bill")}
                className={`pb-1 px-1 transition-all border-b-2 cursor-pointer ${
                  activeTemplate === "bill" ? "border-amber-500 text-amber-400 font-bold" : "border-transparent text-slate-500"
                }`}
              >
                Missing Invoices Request
              </button>
              <button
                onClick={() => setActiveTemplate("offer")}
                className={`pb-1 px-1 transition-all border-b-2 cursor-pointer ${
                  activeTemplate === "offer" ? "border-amber-500 text-amber-400 font-bold" : "border-transparent text-slate-500"
                }`}
              >
                Insurance Offer Audit Notice
              </button>
            </div>

            {/* Display message block */}
            <div className="flex flex-col gap-2.5 text-xs text-slate-300">
              <div className="bg-slate-950/50 border border-slate-850 p-3 rounded-xl font-mono text-[11px] text-slate-400 leading-relaxed italic">
                {templates[activeTemplate].sms}
              </div>

              <div className="flex items-center gap-2 mt-1.5">
                <button
                  onClick={() => handleSendSms(templates[activeTemplate].sms)}
                  className="bg-amber-600 hover:bg-amber-700 transition-all text-white font-bold font-sans tracking-wide text-xs px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer border border-amber-555/10 shadow-sm"
                >
                  <MessageSquare className="w-3.5 h-3.5 fill-current" /> Dispense SMS Template
                </button>
                
                <button
                  onClick={handleSendEmail}
                  className="bg-slate-905 hover:bg-slate-800 transition-all border border-slate-800 text-slate-200 font-bold font-sans text-xs px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Mail className="w-3.5 h-3.5" /> Compose Email Template
                </button>
              </div>
            </div>
          </div>

          {/* Activity Log ledger */}
          <div className="flex flex-col gap-2 mt-1">
            <span className="text-[10.5px] font-semibold text-slate-450 uppercase font-mono tracking-widest">
              Communication Timeline Logs ({logs.length})
            </span>
            
            <div className="flex flex-col gap-1.5 select-none overflow-y-auto max-h-48 pr-1">
              {logs.map((log) => (
                <div key={log.id} className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/60 text-[11px] leading-relaxed flex flex-col gap-1.5 hover:border-slate-800 transition-all shadow-inner">
                  <div className="flex justify-between items-center text-slate-500 font-mono text-[10px] border-b border-slate-850 pb-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`inline-block w-1.5 h-1.5 rounded-full ${log.category === "Client" ? "bg-sky-400" : log.category === "Adjuster" ? "bg-amber-400" : "bg-emerald-400"}`} />
                      <span className="text-slate-350 font-bold">{log.category}</span>
                      <span className="text-slate-500 font-normal">[{log.type}]</span>
                    </div>
                    <span>{log.timestamp}</span>
                  </div>
                  <p className="text-slate-400">{log.notes}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
