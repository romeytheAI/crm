import React, { useState } from "react";
import { CaseRecord, SecureMessage, ClientAppointment } from "../types";
import { 
  MessageSquare, Calendar, PhoneCall, Mail, User, ShieldCheck, Sparkles, 
  Send, Trash2, Plus, CheckCircle, Clock, Video, FileCode, Check, Image
} from "lucide-react";

interface CommunicationHubProps {
  selectedCase: CaseRecord;
  onUpdateCase: (updated: CaseRecord) => void;
  onLogInteraction: (category: string, type: string, text: string) => void;
}

export default function CommunicationHub({ selectedCase, onUpdateCase, onLogInteraction }: CommunicationHubProps) {
  // Messages, Appointments, Logs are stored under CaseRecord
  const [msgInput, setMsgInput] = useState("");
  
  // Appt scheduling form inputs
  const [apptTitle, setApptTitle] = useState("");
  const [apptDate, setApptDate] = useState("");
  const [apptTime, setApptTime] = useState("");
  const [apptType, setApptType] = useState<"In-person" | "Zoom" | "Phone Call">("Zoom");

  // Interaction logging form inputs
  const [logCategory, setLogCategory] = useState<string>("Client Connection");
  const [logType, setLogType] = useState<string>("Email");
  const [logContentHTML, setLogContentHTML] = useState<string>("");

  // Handler to post secure message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim()) return;

    const newMsg: SecureMessage = {
      id: "msg-" + Date.now(),
      sender: "Attorney",
      text: msgInput,
      timestamp: new Date().toLocaleString()
    };

    const updated = {
      ...selectedCase,
      messages: [...(selectedCase.messages || []), newMsg]
    };
    onUpdateCase(updated);
    
    // Log the message in the timeline too
    onLogInteraction("Client Connection", "Secure Portal Msg Sent", `[SECURE ATTORNEY MESSAGE]: ${msgInput}`);
    setMsgInput("");
  };

  // Handler to clear a message
  const handleDeleteMessage = (id: string) => {
    const updated = {
      ...selectedCase,
      messages: (selectedCase.messages || []).filter(m => m.id !== id)
    };
    onUpdateCase(updated);
  };

  // Handler to schedule appointment
  const handleScheduleAppt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apptTitle || !apptDate || !apptTime) {
      alert("Please specify a title, date, and appointment time.");
      return;
    }

    const newAppt: ClientAppointment = {
      id: "appt-" + Date.now(),
      title: apptTitle,
      date: apptDate,
      time: apptTime,
      type: apptType,
      status: "Scheduled"
    };

    const updated = {
      ...selectedCase,
      appointments: [...(selectedCase.appointments || []), newAppt]
    };
    onUpdateCase(updated);

    onLogInteraction("Scheduling", "Appointment Logged", `Attorney scheduled a new ${apptType} appointment: "${apptTitle}" for ${apptDate} at ${apptTime}.`);
    
    // Reset form
    setApptTitle("");
    setApptDate("");
    setApptTime("");
  };

  // Change Appointment Status
  const handleUpdateApptStatus = (apptId: string, status: "Scheduled" | "Completed" | "Cancelled") => {
    const modifiedList = (selectedCase.appointments || []).map((appt) => {
      if (appt.id === apptId) {
        return { ...appt, status };
      }
      return appt;
    });

    const updated = {
      ...selectedCase,
      appointments: modifiedList
    };
    onUpdateCase(updated);

    const apptItem = (selectedCase.appointments || []).find(a => a.id === apptId);
    if (apptItem) {
      onLogInteraction("Scheduling", "Appt Status Updated", `Appointment "${apptItem.title}" marked as ${status}.`);
    }
  };

  // Preset snippets for hotlinking images in raw HTML
  const applyHTMLPreset = (presetType: 'impact' | 'mri') => {
    if (presetType === 'impact') {
      setLogContentHTML(prev => prev + `<div className="flex flex-col gap-1 py-1">
  <span className="font-bold text-amber-500 text-[11px] font-mono">EXHIBIT A: CRASH IMPACT VEHICLE ANALYSIS</span>
  <img referrerPolicy="no-referrer" src="https://images.unsplash.com/photo-1617469767053-d3b508a0d825?w=500&auto=format&fit=crop" alt="Impact vehicle chassis deformation" class="w-full max-w-sm rounded-lg border border-slate-800" />
  <p class="text-[10px] text-slate-400 mt-1 italic">Severe structural compliance crumple on local frame. Bumper compression exceeds 22% limits.</p>
</div>`);
    } else {
      setLogContentHTML(prev => prev + `<div className="flex flex-col gap-1 py-1">
  <span className="font-bold text-sky-400 text-[11px] font-mono">EXHIBIT B: AXIAL SAGITTAL NEURORADIOLOGY SCANS</span>
  <img referrerPolicy="no-referrer" src="https://images.unsplash.com/photo-1559757175-5700dde675bc?w=500&auto=format&fit=crop" alt="MRI spinal vertebrae pathology scan" class="w-full max-w-sm rounded-lg border border-slate-800" />
  <p class="text-[10px] text-slate-400 mt-1 italic">Herniation focal segment identified contacting left ascending nerve track at level L4-L5.</p>
</div>`);
    }
  };

  // Submit custom log which might contain HTML and hotlinked images
  const handlePostHTMLLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logContentHTML.trim()) return;

    onLogInteraction(logCategory, logType, logContentHTML);
    setLogContentHTML("");
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6 shadow-sm animate-fade-in" id="crm-comm-hub">
      
      {/* Header element */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-amber-500 animate-pulse" />
          <h2 className="text-sm font-serif font-semibold text-slate-100 uppercase tracking-normal">
            Secure Client Communications & Scheduler
          </h2>
        </div>
        <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5 bg-slate-950/80 px-2.5 py-1 rounded-full border border-slate-850">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> 256-Bit SSL Client Encryption Live
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Row 1, Col A: Secure Client Messenger (6 cols) */}
        <div className="lg:col-span-6 bg-slate-950/40 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between h-[450px]">
          <div>
            <div className="flex items-center justify-between border-b border-slate-850 pb-2 mb-3">
              <span className="text-[10.5px] font-semibold text-amber-400 uppercase font-mono tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" /> Client Portal Message Exchange
              </span>
              <span className="text-[9.5px] text-emerald-450 font-mono">Online</span>
            </div>

            {/* Message Stream */}
            <div className="flex flex-col gap-3 overflow-y-auto max-h-[300px] text-xs pr-1">
              {(selectedCase.messages || []).length === 0 ? (
                <div className="text-center py-10 text-slate-500">No portal messages. Launch a greeting below.</div>
              ) : (
                (selectedCase.messages || []).map((m) => {
                  const isAtt = m.sender === "Attorney";
                  return (
                    <div 
                      key={m.id} 
                      className={`max-w-[85%] p-3 rounded-xl flex flex-col gap-1 transition-all ${
                        isAtt 
                          ? "bg-slate-855 border border-slate-800 self-end ml-auto" 
                          : "bg-amber-600/10 border border-amber-555/15 text-amber-100 self-start mr-auto"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-6 text-[9.5px] font-mono font-semibold text-slate-400">
                        <span>{isAtt ? "YOU (ATTORNEY)" : selectedCase.clientName}</span>
                        <div className="flex items-center gap-1.5">
                          <span>{m.timestamp}</span>
                          <button 
                            type="button"
                            onClick={() => handleDeleteMessage(m.id)}
                            className="hover:text-rose-400 cursor-pointer"
                            title="Delete message"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                      <p className="leading-relaxed mt-0.5 whitespace-pre-wrap">{m.text}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Message input */}
          <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-slate-850 pt-3 mt-3">
            <input
              type="text"
              placeholder="Draft secure message to client portal..."
              value={msgInput}
              onChange={(e) => setMsgInput(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/10 transition-all font-sans"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-all cursor-pointer border border-amber-555/10 flex items-center justify-center shadow-sm"
              title="Encrypt and dispatch message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Row 1, Col B: Secure Scheduling (6 cols) */}
        <div className="lg:col-span-6 bg-slate-950/40 p-5 rounded-2xl border border-slate-800 flex flex-col h-[450px]">
          <div className="flex items-center justify-between border-b border-slate-850 pb-2 mb-3">
            <span className="text-[10.5px] font-semibold text-amber-400 uppercase font-mono tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Appointments Calendar Docket
            </span>
            <span className="text-[10px] text-slate-550 font-mono italic">Client Synced</span>
          </div>

          {/* Appointments list */}
          <div className="flex-1 overflow-y-auto max-h-[220px] flex flex-col gap-2 pr-1">
            {(selectedCase.appointments || []).length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-xs">No Scheduled Meetings.</div>
            ) : (
              (selectedCase.appointments || []).map((appt) => {
                const isScheduled = appt.status === "Scheduled";
                const isCompleted = appt.status === "Completed";
                const isCancelled = appt.status === "Cancelled";

                return (
                  <div key={appt.id} className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-start gap-2.5">
                      <div className="p-2 rounded-lg bg-slate-950 text-slate-400 mt-0.5">
                        {appt.type === "Zoom" ? <Video className="w-3.5 h-3.5 text-sky-400" /> : <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />}
                      </div>
                      <div>
                        <span className="font-bold text-slate-200 block">{appt.title}</span>
                        <span className="text-[10px] text-slate-450 font-mono block mt-1">
                          {appt.date} • {appt.time} <span className="text-slate-500">({appt.type})</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <span className={`text-[9px] uppercase font-mono px-2 py-0.5 rounded-full font-bold border ${
                        isScheduled ? "bg-sky-500/10 text-sky-400 border-sky-500/20" :
                        isCompleted ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                        "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      }`}>
                        {appt.status}
                      </span>
                      
                      {isScheduled && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleUpdateApptStatus(appt.id, "Completed")}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white p-1 rounded-md text-[9px] cursor-pointer"
                            title="Mark as Completed"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleUpdateApptStatus(appt.id, "Cancelled")}
                            className="bg-rose-600 hover:bg-rose-700 text-white p-1 rounded-md text-[9px] cursor-pointer"
                            title="Cancel Appointment"
                          >
                            ✕
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick Scheduler form */}
          <form onSubmit={handleScheduleAppt} className="mt-auto border-t border-slate-850 pt-3 flex flex-col gap-2">
            <span className="text-[10px] text-slate-400 uppercase font-mono font-semibold">Book New Engagement</span>
            
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Appointment Title (e.g. Med Roster Review)"
                value={apptTitle}
                onChange={(e) => setApptTitle(e.target.value)}
                className="col-span-2 bg-slate-950 border border-slate-850 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="date"
                value={apptDate}
                onChange={(e) => setApptDate(e.target.value)}
                className="bg-slate-950 border border-slate-850 rounded-xl px-2 py-1 text-xs text-slate-200 focus:border-amber-500 focus:outline-none font-mono"
              />
              <input
                type="time"
                value={apptTime}
                onChange={(e) => setApptTime(e.target.value)}
                className="bg-slate-950 border border-slate-850 rounded-xl px-2 py-1 text-xs text-slate-200 focus:border-amber-500 focus:outline-none font-mono"
              />
            </div>

            <div className="flex items-center justify-between gap-4 mt-1.5">
              <div className="flex gap-2">
                {["Zoom", "Phone Call", "In-person"].map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => setApptType(tp as any)}
                    className={`px-3 py-1 text-[10px] font-semibold rounded-full border cursor-pointer transition-all ${
                      apptType === tp 
                        ? "bg-slate-800 text-amber-400 border-slate-700 font-bold" 
                        : "bg-slate-950 text-slate-500 border-slate-900"
                    }`}
                  >
                    {tp}
                  </button>
                ))}
              </div>
              
              <button
                type="submit"
                className="bg-[#1e293b] hover:bg-slate-800 text-amber-500 font-bold font-sans text-[11px] px-3.5 py-1.5 rounded-full flex items-center gap-1 cursor-pointer border border-amber-500/10 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Book Session
              </button>
            </div>
          </form>
        </div>

      </div>

      {/* Row 2: Rich Interaction Logger & HTML Image Hotlinker preset panel */}
      <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-800/80 flex flex-col gap-4">
        
        <div className="flex items-center justify-between border-b border-slate-850 pb-2">
          <span className="text-[10.5px] font-semibold text-amber-405 uppercase font-mono tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Hotlink Rich HTML Interaction Logger
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Exhibit Templates:</span>
            <button
              type="button"
              onClick={() => applyHTMLPreset('impact')}
              className="bg-slate-900 hover:bg-slate-800 text-amber-400 font-mono text-[9.5px] px-2.5 py-1 rounded-full border border-slate-800 cursor-pointer flex items-center gap-1.5 transition-all"
            >
              <Image className="w-3 h-3 text-amber-500" /> + Accident Vehicle IMG
            </button>
            <button
              type="button"
              onClick={() => applyHTMLPreset('mri')}
              className="bg-slate-900 hover:bg-slate-800 text-sky-400 font-mono text-[9.5px] px-2.5 py-1 rounded-full border border-slate-800 cursor-pointer flex items-center gap-1.5 transition-all"
            >
              <FileCode className="w-3 h-3 text-sky-400" /> + MRI Scan Pathology IMG
            </button>
          </div>
        </div>

        <form onSubmit={handlePostHTMLLog} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 font-mono uppercase tracking-widest font-semibold">Ledger Category</label>
              <select
                value={logCategory}
                onChange={(e) => setLogCategory(e.target.value)}
                className="bg-slate-955 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 font-mono cursor-pointer"
              >
                <option value="Client Connection">Client Connection</option>
                <option value="Adjuster Outreach">Adjuster Outreach</option>
                <option value="Hospital Billing Dept">Hospital Billing Dept</option>
                <option value="Investigative Discovery">Investigative Discovery</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 font-mono uppercase tracking-widest font-semibold">Medium Channel</label>
              <select
                value={logType}
                onChange={(e) => setLogType(e.target.value)}
                className="bg-slate-955 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 font-mono cursor-pointer"
              >
                <option value="Phone Call Log">Phone Call Log</option>
                <option value="Email Memo">Email Memo</option>
                <option value="In-person meeting">In-person Meeting</option>
                <option value="Custom HTML Packet">Custom HTML Case Ledger</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 font-mono uppercase tracking-widest font-semibold">Channel Dispatch Action</label>
              <button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold font-sans tracking-wide text-xs py-2 rounded-full cursor-pointer border border-amber-600/30 transition-all shadow-sm"
              >
                Commit Logs and Mount Assets
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 mt-1">
            <label className="text-[10px] text-slate-400 font-mono uppercase tracking-widest font-semibold flex items-center gap-1">
              Focal Discussion Details & Custom HTML Payload <span className="font-normal text-slate-500 lowercase">(Accepts HTML, allowing safe hotlinked image embeds)</span>
            </label>
            <textarea
              rows={4}
              placeholder="e.g. Attorney finalized initial subrogation calculations... Use the templates above to test hotlinked accident scene or axial MRI photo inserts!"
              value={logContentHTML}
              onChange={(e) => setLogContentHTML(e.target.value)}
              className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3.5 text-slate-305 font-mono text-[11.5px] leading-relaxed focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/10 transition-all"
              required
            />
          </div>
        </form>

      </div>

    </div>
  );
}
