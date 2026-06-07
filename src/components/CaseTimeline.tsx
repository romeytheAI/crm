import React, { useState, useMemo } from "react";
import { CaseRecord, CaseLogPoint, CaseHistoryPoint } from "../types";
import { 
  Clock, Filter, Search, Calendar, MessageSquare, DollarSign, 
  FileText, Plus, CheckCircle, Tag, TrendingUp, ThumbsUp
} from "lucide-react";

interface CaseTimelineProps {
  selectedCase: CaseRecord;
  onUpdateCase: (updated: CaseRecord) => void;
  onLogInteraction: (category: string, type: string, text: string) => void;
}

interface ConsolidatedEvent {
  id: string;
  sortKey: number; // unix timestamp for sorting
  dateStr: string;
  category: "Client Connection" | "Valuation" | "Document" | "System Notes" | "Scheduling" | "Other";
  badgeLabel: string;
  title: string;
  notes: string;
  colorTheme: "amber" | "sky" | "rose" | "purple" | "emerald" | "slate";
}

export default function CaseTimeline({ selectedCase, onUpdateCase, onLogInteraction }: CaseTimelineProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  // State to add a fast instant timeline update note
  const [quickNoteText, setQuickNoteText] = useState("");
  const [quickNoteCategory, setQuickNoteCategory] = useState<"Client Connection" | "System Notes" | "Scheduling">("Client Connection");

  // Compile other structures dynamically into single chronological stream
  const sortedEvents = useMemo(() => {
    const list: ConsolidatedEvent[] = [];

    // 1. Map interactionLogs
    if (selectedCase.interactionLogs) {
      selectedCase.interactionLogs.forEach((log) => {
        let theme: "amber" | "sky" | "rose" | "purple" | "emerald" | "slate" = "slate";
        let normCat: ConsolidatedEvent["category"] = "Other";

        const catLower = log.category.toLowerCase();
        if (catLower.includes("client") || catLower.includes("message") || catLower.includes("comm")) {
          theme = "emerald";
          normCat = "Client Connection";
        } else if (catLower.includes("doc") || catLower.includes("assembly") || catLower.includes("file")) {
          theme = "purple";
          normCat = "Document";
        } else if (catLower.includes("schedule") || catLower.includes("appt") || catLower.includes("calendar")) {
          theme = "sky";
          normCat = "Scheduling";
        } else if (catLower.includes("valuation") || catLower.includes("calc") || catLower.includes("ledger") || catLower.includes("offer") || catLower.includes("demand")) {
          theme = "rose";
          normCat = "Valuation";
        } else {
          theme = "amber";
          normCat = "System Notes";
        }

        // Try parsing timestamp safely
        let parsedTime = Date.now();
        try {
          const t = new Date(log.timestamp);
          if (!isNaN(t.getTime())) {
            parsedTime = t.getTime();
          }
        } catch (_) {}

        list.push({
          id: log.id,
          sortKey: parsedTime,
          dateStr: log.timestamp,
          category: normCat,
          badgeLabel: log.category,
          title: log.type,
          notes: log.notes,
          colorTheme: theme
        });
      });
    }

    // 2. Map finance history points
    if (selectedCase.history) {
      selectedCase.history.forEach((hist, idx) => {
        let parsedTime = Date.now();
        try {
          const t = new Date(hist.date);
          if (!isNaN(t.getTime())) {
            parsedTime = t.getTime();
          }
        } catch (_) {}

        list.push({
          id: `hist-point-${idx}-${hist.date}`,
          sortKey: parsedTime,
          dateStr: hist.date,
          category: "Valuation",
          badgeLabel: "VALUATION RECORD",
          title: "Docket Settlement & Medical Ledger Sync",
          notes: `Master baseline snapshot saved: Cumulative medical specials bills reached $${hist.medicalExpense.toLocaleString()} and insurer compromise offer rose to $${hist.offer?.toLocaleString() || "0"}.`,
          colorTheme: "rose"
        });
      });
    }

    // 3. Status Change Marker based on initial dates
    if (selectedCase.accidentDate) {
      let parsedTime = Date.now();
      try {
        const t = new Date(selectedCase.accidentDate);
        if (!isNaN(t.getTime())) {
          parsedTime = t.getTime();
        }
      } catch (_) {}

      list.push({
        id: `accident-marker-${selectedCase.id}`,
        sortKey: parsedTime,
        dateStr: selectedCase.accidentDate,
        category: "System Notes",
        badgeLabel: "ACCIDENT INCIDENT",
        title: `${selectedCase.accidentType} Collision Trigger Date`,
        notes: `Physical crash collision occurs. Client ${selectedCase.clientName} driving ${selectedCase.vehicleClient} struck by adverse vehicle ${selectedCase.vehicleDefendant}. Case logged on database.`,
        colorTheme: "amber"
      });
    }

    // Sort descending chronologically (newest first)
    return list.sort((a, b) => b.sortKey - a.sortKey);
  }, [selectedCase]);

  // Filtered list
  const filteredEvents = useMemo(() => {
    return sortedEvents.filter((ev) => {
      // Category filter check
      if (categoryFilter !== "All" && ev.category !== categoryFilter) {
        return false;
      }
      // Search search query check
      if (searchTerm.trim() !== "") {
        const s = searchTerm.toLowerCase();
        return (
          ev.title.toLowerCase().includes(s) ||
          ev.notes.toLowerCase().includes(s) ||
          ev.badgeLabel.toLowerCase().includes(s) ||
          ev.dateStr.toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [sortedEvents, categoryFilter, searchTerm]);

  // Handle Quick Timeline Milestone Note Submit
  const handleAddTimelineNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickNoteText.trim()) return;

    const dateFormatted = new Date().toLocaleString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });

    onLogInteraction(
      quickNoteCategory,
      "Manual Log Entry",
      quickNoteText.trim()
    );

    setQuickNoteText("");
    alert("New chronological activity log has been inserted into the CRM historical registry!");
  };

  return (
    <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80 flex flex-col gap-5 mt-4" id="case-historical-timeline-core">
      
      {/* Timeline Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-emerald-500 animate-pulse" />
          <h3 className="text-xs font-serif font-semibold text-slate-100 uppercase tracking-wide">
            Case Chronology & Comprehensive Audits Timeline
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9.5px] text-slate-500 font-mono">
            {sortedEvents.length} chronological tracking milestones
          </span>
        </div>
      </div>

      {/* Interactive Quick Note Board */}
      <form onSubmit={handleAddTimelineNote} className="bg-[#020617]/50 p-4 rounded-xl border border-slate-850 flex flex-col gap-3">
        <span className="text-[10px] text-emerald-500 uppercase font-mono tracking-wider font-bold">Fast-Add Case Activity Log</span>
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={quickNoteCategory}
            onChange={(e) => setQuickNoteCategory(e.target.value as any)}
            className="bg-slate-900 border border-slate-800 rounded-lg text-xs py-1.5 px-3 text-slate-300 font-mono focus:ring-0 focus:border-emerald-500 cursor-pointer"
            id="timeline-note-category-select"
          >
            <option value="Client Connection">Client Outreach</option>
            <option value="Scheduling">Scheduling/Filing</option>
            <option value="System Notes">File Notes & Review</option>
          </select>
          
          <input
            type="text"
            placeholder="Record legal updates (e.g. Received updated billing ledgers from Chiropractic desk)..."
            value={quickNoteText}
            onChange={(e) => setQuickNoteText(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg text-xs py-1.5 px-3.5 text-slate-200 placeholder-slate-550 focus:border-emerald-500 focus:ring-0 focus:outline-none"
            id="timeline-note-text-input"
          />

          <button
            type="submit"
            className="bg-emerald-650 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-1.5 rounded-lg cursor-pointer transition-all border border-emerald-600/10 flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Log Update
          </button>
        </div>
      </form>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-[#020617]/20 p-2.5 rounded-xl border border-slate-850">
        
        {/* Category filters */}
        <div className="flex flex-wrap gap-1.5" id="timeline-filters-grid">
          {["All", "Client Connection", "Valuation", "Document", "Scheduling", "System Notes"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-full text-[9.5px] font-mono border tracking-tight transition-all cursor-pointer uppercase ${
                categoryFilter === cat
                  ? "bg-slate-800 text-amber-400 border-slate-700 font-bold shadow-sm"
                  : "text-slate-500 bg-transparent border-transparent hover:text-slate-350"
              }`}
            >
              {cat === "All" ? "All events" : cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-48 text-[11px]">
          <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-550" />
          <input
            type="text"
            placeholder="Search timeline..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

      </div>

      {/* Actual Chronological Timeline Component */}
      <div className="relative max-h-96 overflow-y-auto pr-2 pl-3 mt-1 scrollbar-thin">
        {/* Vertical Center Lane Connector */}
        <div className="absolute left-4.5 top-2.5 bottom-2.5 w-0.5 bg-slate-800/80 pointer-events-none" />

        {filteredEvents.length === 0 ? (
          <div className="text-center py-10 text-xs italic text-slate-500">
            No matching chronological events found in historic records with selected categories.
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {filteredEvents.map((ev, idx) => {
              // Icon mapping based on categories
              let iconNode = <CheckCircle className="w-3.5 h-3.5" />;
              let themeColor = "amber";

              if (ev.category === "Client Connection") {
                iconNode = <MessageSquare className="w-3.5 h-3.5" />;
                themeColor = "emerald";
              } else if (ev.category === "Valuation") {
                iconNode = <DollarSign className="w-3.5 h-3.5" />;
                themeColor = "rose";
              } else if (ev.category === "Document") {
                iconNode = <FileText className="w-3.5 h-3.5" />;
                themeColor = "purple";
              } else if (ev.category === "Scheduling") {
                iconNode = <Calendar className="w-3.5 h-3.5" />;
                themeColor = "sky";
              }

              // Color rings mappings
              const borderRingMap = {
                amber: "border-amber-500 bg-[#020617] text-amber-500",
                sky: "border-sky-500 bg-[#020617] text-sky-500",
                rose: "border-rose-500 bg-[#020617] text-rose-500",
                purple: "border-purple-500 bg-[#020617] text-purple-500",
                emerald: "border-emerald-500 bg-[#020617] text-emerald-500",
                slate: "border-slate-550 bg-[#020617] text-slate-450"
              };

              const nodeBadgeMap = {
                amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
                sky: "bg-sky-500/10 text-sky-400 border-sky-500/20",
                rose: "bg-rose-500/10 text-rose-450 border-rose-500/20",
                purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
                emerald: "bg-emerald-500/10 text-emerald-450 border-emerald-500/20",
                slate: "bg-slate-500/10 text-slate-400 border-slate-500/20"
              };

              return (
                <div key={ev.id} className="relative flex gap-5 pl-8 text-slate-350" id={`timeline-item-${ev.id}`}>
                  
                  {/* Timeline Point Bullet Node */}
                  <div 
                    className={`absolute left-2.5 top-1.5 w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center z-10 transition-all ${
                      borderRingMap[ev.colorTheme] || borderRingMap.slate
                    }`}
                  >
                    {iconNode}
                  </div>

                  {/* Bubble Container */}
                  <div className="flex-1 bg-[#020617]/55 p-3.5 rounded-xl border border-slate-850 hover:border-slate-850/80 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-slate-900 pb-1.5 mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-[8.5px] uppercase font-mono px-2 py-0.5 rounded border font-bold ${
                          nodeBadgeMap[ev.colorTheme] || nodeBadgeMap.slate
                        }`}>
                          {ev.badgeLabel}
                        </span>
                        <h4 className="text-[11px] font-sans font-bold text-slate-100">
                          {ev.title}
                        </h4>
                      </div>
                      <span className="text-[9.5px] text-slate-500 font-mono flex items-center gap-1 shrink-0">
                        <Clock className="w-3 h-3" /> {ev.dateStr}
                      </span>
                    </div>

                    <p 
                      className="text-xs text-slate-400 font-sans leading-relaxed whitespace-pre-wrap select-all"
                      dangerouslySetInnerHTML={{ __html: ev.notes }}
                    />
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
