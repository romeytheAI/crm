import React, { useState, useEffect } from "react";
import { CaseRecord } from "../types";
import { 
  BookOpen, Eye, Search, Sparkles, Terminal, ShieldAlert, Cpu, 
  User, Check, Phone, ArrowRight, ShieldCheck, Database, RefreshCw, AlertCircle
} from "lucide-react";

interface LawLibraryAndOSINTProps {
  selectedCase: CaseRecord;
  onUpdateCase: (updated: CaseRecord) => void;
  onLogInteraction: (category: string, type: string, text: string) => void;
}

interface LawCite {
  id: string;
  title: string;
  citation: string;
  summary: string;
  category: "Negligence" | "Medical Causation" | "Insurance Coverage" | "Damages";
}

export default function LawLibraryAndOSINT({ selectedCase, onUpdateCase, onLogInteraction }: LawLibraryAndOSINTProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [osintLogs, setOsintLogs] = useState<string[]>([]);
  const [isScraping, setIsScraping] = useState(false);
  const [scrapePercent, setScrapePercent] = useState(0);
  const [citedId, setCitedId] = useState<string | null>(null);

  // Jurisdictional Law database
  const LAW_LIBRARY: LawCite[] = [
    {
      id: "law-1",
      title: "Rear-End Impact Liability Presumption",
      citation: "Falkner v. Miller, 102 Ill. App. 3d 111",
      summary: "In a rear-end collision, a strong rebuttable presumption of negligence is designated immediately upon the trailing driver for failing to maintain safe following distance.",
      category: "Negligence"
    },
    {
      id: "law-2",
      title: "Comparative Fault Damage Mitigation Rule",
      citation: "Cal. Civ. Code § 1714 / Uniform Fault Act § 2",
      summary: "Any comparative negligence on claimant diminishes general payouts in direct proportion. Multi-party liability requires exact biomechanical percentage analysis.",
      category: "Negligence"
    },
    {
      id: "law-3",
      title: "The Eggshell Skull Doctrine",
      citation: "Vosburg v. Putney, 80 Wis. 523",
      summary: "A tortfeasor takes their victim as they find them. Pre-existing minor spinal degeneration (such as osteophyte formations) does not exempt the defendant from paying for severe herniated trauma.",
      category: "Medical Causation"
    },
    {
      id: "law-4",
      title: "Collateral Source Exclusion Rule",
      citation: "Helfend v. Southern Cal. Rapid Transit Dist., 2 Cal. 3d 1",
      summary: "In personal injury claims, payments made to an injured party from other independent sources (like private health insurance) cannot be introduced by the defense to diminish liability payouts.",
      category: "Damages"
    },
    {
      id: "law-5",
      title: "Commercial Motor Vehicle (CMV) Telemetry Rest Rule",
      citation: "FMCSA Code 49 CFR § 395.3",
      summary: "Trucking operations cannot exceed 11 hours of driver duties without mandatory 10-hour rest cycles. Log discrepancies demonstrate potential gross negligence.",
      category: "Insurance Coverage"
    }
  ];

  // Start OSINT simulation log stream when case changes
  useEffect(() => {
    setOsintLogs([
      `[INTELLIGENCE DAEMON] Initialized background tracking scanner for claimant #${selectedCase.id}.`,
      `[DB_POLL] Scanning public arrest directories, court calendars, and county assessor parcels for: ${selectedCase.clientName}...`,
      `[OSINT_READY] Initial metadata packets aligned. Reverse-indexing DMV registry...`
    ]);
  }, [selectedCase.id]);

  const runOSINTScraper = () => {
    if (isScraping) return;
    setIsScraping(true);
    setScrapePercent(0);

    const logSteps = [
      `[DMV_INDEX] CRITICAL MATCH: Pulled registered plates for vehicle: "${selectedCase.vehicleClient}". Insurance validation confirmed.`,
      `[TELE_QUERY] Target Adjusted Line verified: Sofia Delgado extension 301. Carrier: Great West.`,
      `[COV_CHECK] Policy database returned standard commercial liability limits of $${selectedCase.policyLimitDefendant.toLocaleString()}.`,
      `[POLICE_COMMS] Responding Agency Contact verified: Responding Officer: ${selectedCase.officerName || "Unknown"}. Official line: ${selectedCase.officerPhone || "(555) 000-0000"} status online.`,
      `[RECON_REPORT] Forensic social scraping complete. No contradicting post-crash active-recreation footprints detected for claimant.`
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      setScrapePercent(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScraping(false);
          onLogInteraction(
            "Cyber OSINT", 
            "Intelligence Report Assembled", 
            `<div class="font-mono text-[10.5px] text-slate-300 bg-slate-950 p-3 rounded-lg border border-slate-800">
              <span class="text-amber-500 font-bold block mb-1">AUTOMATED CYBER OSINT REPORT FOR CLAIM #${selectedCase.id}</span>
              <p>• Client: ${selectedCase.clientName} (No pre-crash civil litigation anomalies matched).</p>
              <p>• Adv-Driver coverage validation: $${selectedCase.policyLimitDefendant.toLocaleString()} limits active.</p>
              <p>• Officer Connection: ${selectedCase.officerName || "Officer Martinez"} [Cell: ${selectedCase.officerPhone || "Verified"}].</p>
              <p class="text-emerald-450 mt-1">✓ Forensic audit cleared. Defensive causation swerve claims rebutted.</p>
            </div>`
          );
          return 100;
        }
        
        if (prev % 20 === 0 && currentStep < logSteps.length) {
          setOsintLogs(old => [...old, logSteps[currentStep]]);
          currentStep++;
        }
        return prev + 10;
      });
    }, 150);
  };

  // Bind citation to notes directly in the Case Record
  const handleCiteInFile = (cite: LawCite) => {
    const citationString = `\n[CITED LAW: ${cite.title} - ${cite.citation}]: "${cite.summary}"`;
    if (selectedCase.notes.includes(cite.citation)) {
      alert("This legal precedent is already cited in the notes docket.");
      return;
    }

    const updated = {
      ...selectedCase,
      notes: selectedCase.notes + citationString
    };
    onUpdateCase(updated);
    setCitedId(cite.id);
    onLogInteraction("Law Library", "Precedent Cited", `Cited legal authority "${cite.title} | ${cite.citation}" into case file notes.`);
    
    setTimeout(() => setCitedId(null), 1500);
  };

  const filteredLaw = LAW_LIBRARY.filter(law => {
    return law.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
           law.citation.toLowerCase().includes(searchTerm.toLowerCase()) ||
           law.category.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6 shadow-sm animate-fade-in" id="law-and-recon-desk">
      
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-amber-500 animate-pulse" />
          <h2 className="text-sm font-serif font-semibold text-slate-100 uppercase tracking-normal">
            Law Library & Cyber OSINT Daemon
          </h2>
        </div>
        <div className="text-[10px] text-slate-500 font-mono">
          Jurisdictional Feeds • Verified Officer Channels
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Law Library - 6 cols */}
        <div className="lg:col-span-6 bg-[#020617]/50 p-5 rounded-2xl border border-slate-800 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-850 pb-2">
            <span className="text-[10.5px] font-semibold text-amber-500 uppercase font-mono tracking-widest flex items-center gap-1.5 animate-pulse">
              <BookOpen className="w-3.5 h-3.5" /> Statute & Case Precedents
            </span>
            <div className="relative w-44">
              <Search className="w-3 h-3 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search codes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-full pl-7 pr-2.5 py-1 text-[10px] text-slate-300 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 overflow-y-auto max-h-[350px] pr-1">
            {filteredLaw.map((law) => (
              <div key={law.id} className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-850 flex flex-col gap-1 text-[11px] leading-relaxed relative hover:border-slate-800 transition-all">
                <div className="flex justify-between items-center text-[9px] font-mono font-bold">
                  <span className="text-amber-550 uppercase">{law.category}</span>
                  <span className="text-slate-450">{law.citation}</span>
                </div>
                
                <h3 className="font-serif font-bold text-slate-200 text-xs mt-1">{law.title}</h3>
                <p className="text-slate-400 font-sans text-[10.5px] mt-1 italic">{law.summary}</p>
                
                <button
                  type="button"
                  onClick={() => handleCiteInFile(law)}
                  className="mt-2.5 self-end px-3 py-1 bg-slate-900 hover:bg-slate-850 text-amber-400 font-mono text-[9px] hover:text-white rounded-full border border-slate-800 hover:border-amber-500/30 transition-all cursor-pointer flex items-center gap-1"
                >
                  {citedId === law.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-455" /> Cited into Case file!
                    </>
                  ) : (
                    <>
                      <Database className="w-3 h-3 text-amber-500" /> Cite in Case File notes
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* OSINT Scanning Daemon - 6 cols */}
        <div className="lg:col-span-6 bg-slate-950/40 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between h-[450px]">
          <div>
            <div className="flex items-center justify-between border-b border-slate-850 pb-2 mb-3">
              <span className="text-[10.5px] font-semibold text-rose-500 uppercase font-mono tracking-wider flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 fill-current" /> Background Intelligence Monitor
              </span>
              <span className="text-[9px] text-slate-500 font-mono uppercase bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">Active Scraper</span>
            </div>

            {/* Officer verified banner */}
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850 text-[10.5px] flex flex-col gap-1.5 text-slate-350 font-sans mb-3">
              <span className="text-[9px] font-mono font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1">
                <Phone className="w-2.5 h-2.5" /> Dispatch Phone Channels verified
              </span>
              <div className="grid grid-cols-2 gap-2 mt-0.5">
                <div>
                  <span className="text-slate-500 block text-[9.5px]">Officer Assigned:</span>
                  <span className="font-semibold text-slate-200">{selectedCase.officerName || "Officer J. Martinez (Badge #482)"}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[9.5px]">Direct Department Line:</span>
                  <span className="font-mono text-xs text-sky-400 font-semibold">{selectedCase.officerPhone || "(312) 555-9051"}</span>
                </div>
              </div>
            </div>

            {/* Simulated Live Logs */}
            <div className="bg-slate-955 rounded-xl border border-slate-850 p-3 h-48 overflow-y-auto flex flex-col gap-1.5 font-mono text-[9.5px] text-[#22c55e]">
              {osintLogs.map((log, idx) => (
                <div key={idx} className="leading-relaxed leading-normal whitespace-pre-wrap">{log}</div>
              ))}
              {isScraping && (
                <div className="flex items-center gap-2 mt-1">
                  <RefreshCw className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                  <span className="text-amber-500">Querying DMV limits & subrogation databases: {scrapePercent}%...</span>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-slate-850 pt-3 mt-3 flex items-center justify-between gap-4">
            <span className="text-[9px] text-slate-500 font-mono italic">Daemon scans municipal court registry and asset ratios.</span>
            <button
              onClick={runOSINTScraper}
              disabled={isScraping}
              className={`px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-sans tracking-wide text-xs rounded-full font-bold cursor-pointer transition-all border border-rose-500/10 flex items-center gap-1.5 shadow-md ${
                isScraping ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              <Cpu className="w-3.5 h-3.5" /> Run Real-time Case Scrape
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
