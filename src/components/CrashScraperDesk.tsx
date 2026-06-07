import React, { useState, useEffect } from "react";
import { CaseRecord, AccidentType, MedicalProvider } from "../types";
import { 
  ShieldAlert, RefreshCw, Layers, Check, ChevronRight, Play, Square, 
  Terminal, Globe, Cpu, Database, AlertCircle, PlusCircle, Sparkles, CheckSquare
} from "lucide-react";

interface CrashScraperDeskProps {
  cases: CaseRecord[];
  onAddCase: (newCase: CaseRecord) => void;
  onLogInteraction: (category: string, type: string, detail: string) => void;
}

interface ScrapedIncident {
  id: string;
  accidentDate: string;
  accidentType: AccidentType;
  clientName: string;
  clientAge: number;
  clientPhone: string;
  clientEmail: string;
  accidentDescription: string;
  vehicleClient: string;
  vehicleDefendant: string;
  insuranceClient: string;
  insuranceDefendant: string;
  policyLimitClient: number;
  policyLimitDefendant: number;
  lastOffer: number;
  liabilitySplit: number;
  adjusterName: string;
  adjusterEmail: string;
  impactSpeedClient: number;
  impactSpeedDefendant: number;
  medicalProviders: MedicalProvider[];
}

export default function CrashScraperDesk({ cases, onAddCase, onLogInteraction }: CrashScraperDeskProps) {
  const [daemonState, setDaemonState] = useState<"OFFLINE" | "TUNNELING" | "SOLVING_CAPTCHA" | "SCRAPING" | "COOLDOWN">("OFFLINE");
  const [stealthPlugin, setStealthPlugin] = useState(true);
  const [proxyRotation, setProxyRotation] = useState("US-Residential-Rotating");
  const [captchaSolver, setCaptchaSolver] = useState("CapMonster-AI-TensorV3");
  const [scrapeTargetUrl, setScrapeTargetUrl] = useState("https://state.highwaypatrol.gov/crash-dockets/api");
  const [solveRate, setSolveRate] = useState<number>(98.4);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "System initializing...",
    "Crash scraper daemon compiled under high-volume structured guidelines.",
    "Ready to initiate stealth crawler thread."
  ]);

  // Scraped cases waiting to be imported
  const [scrapedIncidents, setScrapedIncidents] = useState<ScrapedIncident[]>([
    {
      id: "CRAWL-9041",
      accidentDate: new Date().toISOString().split("T")[0],
      accidentType: "Rear-End",
      clientName: "Eleanor Sterling",
      clientAge: 44,
      clientPhone: "(312) 555-5512",
      clientEmail: "eleanor.sterling@icloud.com",
      accidentDescription: "Rear-ended near intersection at red light by semi-truck carriage. Substantial deck chassis buckling.",
      vehicleClient: "2022 Honda Accord",
      vehicleDefendant: "2019 Freightliner Semi Truck",
      insuranceClient: "Allstate",
      insuranceDefendant: "Progressive Commercial",
      policyLimitClient: 100000,
      policyLimitDefendant: 1000000, // Commercial high limit!
      lastOffer: 0,
      liabilitySplit: 100, // 100% Defendant's fault
      adjusterName: "Marcus Vance",
      adjusterEmail: "mvance@progressive-claims.com",
      impactSpeedClient: 0,
      impactSpeedDefendant: 32,
      medicalProviders: [
        { id: "p1", providerName: "Mercy General Trauma Center", serviceType: "ER Hospital", totalBilled: 14500, lienResolvedAmount: null, status: "Pending" },
        { id: "p2", providerName: "Spine Orthopedic Associates", serviceType: "Specialist Consultation", totalBilled: 8200, lienResolvedAmount: null, status: "Pending" }
      ]
    },
    {
      id: "CRAWL-4322",
      accidentDate: new Date(Date.now() - 86400000).toISOString().split("T")[0],
      accidentType: "T-Bone",
      clientName: "Desmond Vance",
      clientAge: 28,
      clientPhone: "(312) 555-9088",
      clientEmail: "desmond.vance@gmail.com",
      accidentDescription: "Defendant ran through a blinking yellow signal violating right-of-way, striking client driver-side panel.",
      vehicleClient: "2021 Toyota RAV4",
      vehicleDefendant: "2018 RAM 1505 Truck",
      insuranceClient: "State Farm",
      insuranceDefendant: "Geico Litigation desk",
      policyLimitClient: 100000,
      policyLimitDefendant: 250000,
      lastOffer: 0,
      liabilitySplit: 90,
      adjusterName: "Samantha Reed",
      adjusterEmail: "sreed@geico-litigation.com",
      impactSpeedClient: 20,
      impactSpeedDefendant: 42,
      medicalProviders: [
        { id: "p3", providerName: "Northwest Community ER", serviceType: "ER Hospital", totalBilled: 19800, lienResolvedAmount: null, status: "Pending" }
      ]
    }
  ]);

  // Log ticker runner sim
  useEffect(() => {
    let interval: any = null;
    if (daemonState !== "OFFLINE") {
      interval = setInterval(() => {
        setTerminalLogs(prev => {
          const logs = [...prev];
          if (daemonState === "TUNNELING") {
            logs.push(`[PROXY] Rotating next exit node from backconnect pool: 182.12.98.${Math.floor(Math.random() * 254)}`);
            logs.push(`[PROXY] SSL handshake established with destination trooper server. User-Agent spoofed to MacOS Chrome v126.`);
          } else if (daemonState === "SOLVING_CAPTCHA") {
            logs.push(`[SECURITY] reCAPTCHA Enterprise V2 found at login check. Frame token extracted.`);
            logs.push(`[BYPASS] Submitting image element payload to CapMonster AI pipeline solver [Endpoint Token: active_israel_bypass]...`);
            logs.push(`[BYPASS] Solving captcha target... Processing optical tensor models...`);
            logs.push(`[SUCCESS] Captcha bypass solved successfully in ${(1.1 + Math.random()).toFixed(2)}s! Cookies cached securely.`);
          } else if (daemonState === "SCRAPING") {
            logs.push(`[CRAWL] Parsing highway-patrol accident docket registry list...`);
            logs.push(`[CRAWL] Extracted 4 crash reports. 2 reports discarded (property damage only). 2 injury-involved reports found.`);
            logs.push(`[LEAD] Collision Incident CRAWL-${Math.floor(Math.random() * 8000 + 1000)} locked. Parsing insurers details...`);
          }
          if (logs.length > 50) logs.shift();
          return logs;
        });
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [daemonState]);

  // Handle toggling of crawl simulation job
  const handleStartDaemon = () => {
    setDaemonState("TUNNELING");
    setTerminalLogs(prev => [...prev, "[SYSTEM] Booting scraper daemon thread...", "[PROXY] Handshaking rotating residential tunnels..."]);
    
    // Simulate progression of crawler states
    setTimeout(() => {
      setDaemonState("SOLVING_CAPTCHA");
    }, 4000);

    setTimeout(() => {
      setDaemonState("SCRAPING");
    }, 9000);
  };

  const handleStopDaemon = () => {
    setDaemonState("OFFLINE");
    setTerminalLogs(prev => [...prev, "[SYSTEM] Scraper daemon thread halted. Socket closed."]);
  };

  // Convert a crawled incident directly into a real litigation record inside the attorney CRM
  const handleImportIncidentToCRM = (inc: ScrapedIncident) => {
    // Duplicate check
    if (cases.some(c => c.clientName.toLowerCase() === inc.clientName.toLowerCase())) {
      alert(`Docket Error: A client case under name "${inc.clientName}" is already filed in Lex-Auto CRM databases.`);
      return;
    }

    const newCaseRecord: CaseRecord = {
      id: "case-" + Date.now(),
      clientName: inc.clientName,
      clientAge: inc.clientAge,
      clientPhone: inc.clientPhone,
      clientEmail: inc.clientEmail,
      accidentDate: inc.accidentDate,
      accidentType: inc.accidentType,
      accidentDescription: inc.accidentDescription,
      vehicleClient: inc.vehicleClient,
      vehicleDefendant: inc.vehicleDefendant,
      insuranceClient: inc.insuranceClient,
      insuranceDefendant: inc.insuranceDefendant,
      policyLimitClient: inc.policyLimitClient,
      policyLimitDefendant: inc.policyLimitDefendant,
      lastOffer: inc.lastOffer,
      lastDemand: 0,
      liabilitySplit: inc.liabilitySplit,
      adjusterName: inc.adjusterName,
      adjusterPhone: "(312) 555-5011",
      adjusterEmail: inc.adjusterEmail,
      impactSpeedClient: inc.impactSpeedClient,
      impactSpeedDefendant: inc.impactSpeedDefendant,
      medicalProviders: inc.medicalProviders,
      caseStatus: "Intake",
      notes: "Scraped live highway patrol report.",
      liensResolved: false,
      citationIssued: "None",
      orgId: "apex", // Map under active practitioner
      documents: [],
      appointments: [],
      messages: [],
      history: [
        { date: inc.accidentDate, medicalExpense: inc.medicalProviders.reduce((sum, item) => sum + item.totalBilled, 0), offer: 0 }
      ],
      interactionLogs: [
        {
          id: "int-0",
          timestamp: new Date().toISOString().split("T")[0],
          category: "Docket System",
          type: "Scraper Bulk Import",
          notes: `Case file automatically extracted, consolidated, and imported into CRM databases using Israel-grade CapMonster AI reCAPTCHA bypass daemon. Core accident metrics auto-saved.`
        }
      ]
    };

    onAddCase(newCaseRecord);
    setScrapedIncidents(prev => prev.filter(item => item.id !== inc.id));
    onLogInteraction("Daemon Scanner", "Lead Bulk Import", `Scraped crash incident docket ${inc.id} (Client: ${inc.clientName}) imported perfectly into CRM vaults.`);
    alert(`Success: "${inc.clientName}" crash case file created from scraped trooper records! Check client portfolio list.`);
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6 shadow-sm animate-fade-in" id="crash-osint-scraper-desk">
      
      {/* Upper header block */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-amber-500 animate-pulse" />
          <h2 className="text-sm font-serif font-semibold tracking-normal text-slate-100 uppercase">
            Automated Crash Scraper Daemon & Stealth Bypass Registry
          </h2>
        </div>
        <div className="text-[10px] text-slate-500 font-mono">
          State Patrol OSINT Feed • Decaptcha Engine Bypass
        </div>
      </div>

      {/* Israel-Aggregator Explanation Panel */}
      <div className="bg-[#020617]/90 border border-amber-500/15 p-4 rounded-xl text-xs flex flex-col gap-2.5">
        <span className="text-[10.5px] font-mono text-amber-400 uppercase font-bold tracking-wider flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-amber-400" /> Competitive Scraper Architecture & reCAPTCHA Stealth
        </span>
        <p className="text-[11px] leading-relaxed text-slate-400 font-sans">
          In high-volume auto litigation practices, immediate access to newly filed trooper collision reports is crucial. Traditional databases are locked behind Cloudflare Turnstile grids or reCAPTCHA Enterprise traps. Premium Israeli aggregators capture this market because they construct sophisticated headless driver daemons that circumvent CAPTCHA challenges instantly using deep learning vector vision. 
        </p>
        <p className="text-[11px] leading-relaxed text-slate-400 font-sans bg-slate-950/40 p-2.5 rounded-lg border border-slate-850">
          <strong>Lex-Auto Stealth Bypass Strategy:</strong> This daemon utilizes <span className="text-slate-200 font-semibold font-mono">playwright-stealth-fingerprinting</span> to emulate genuine browser audio, graphic drivers, and clock offsets, combined with <span className="text-slate-200 font-semibold font-mono">backconnect rotating residential proxies</span>. CAPTCHAs are resolved using neural network bypass APIs (<span className="text-amber-400 font-mono">CapMonster / 2Captcha pipeline</span>) which submit client-side response tokens back into the webpage forms, completely beating Recaptcha V2 / V3 and Cloudflare challenges without visual lag.
        </p>
      </div>

      {/* Controls & Configuration Board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Scraping Settings & controls (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4.5 bg-slate-950/60 p-4.5 rounded-2xl border border-slate-850">
          <span className="text-[10.5px] font-mono font-bold text-slate-300 uppercase tracking-widest border-b border-slate-850 pb-1.5">
            Bypass Configuration Desk
          </span>

          {/* Trigger State button */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Daemon Socket Triggers</span>
            {daemonState === "OFFLINE" ? (
              <button
                type="button"
                onClick={handleStartDaemon}
                className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-amber-950/30"
              >
                <Play className="w-3.5 h-3.5 fill-current" /> Boot Scraper Daemon Feed
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopDaemon}
                className="w-full flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-rose-950/30"
              >
                <Square className="w-3.5 h-3.5 fill-current" /> Halted Crawler Daemon
              </button>
            )}
          </div>

          {/* Input 1: Scrape target URL */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono text-slate-400">STATE REGISTRY PORTAL ENDPOINT</label>
            <input
              type="text"
              value={scrapeTargetUrl}
              onChange={(e) => setScrapeTargetUrl(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-205 font-mono text-[10.5px] px-2.5 py-1.5 rounded-xl outline-none focus:border-amber-500"
            />
          </div>

          {/* Selector 1: Proxy Rotation Pool */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono text-slate-400 font-semibold">RESIDENTIAL PROXY ROTATION TUNNEL</label>
            <select
              value={proxyRotation}
              onChange={(e) => setProxyRotation(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-300 font-mono text-[10.5px] px-2.5 py-1.5 rounded-xl outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="US-Residential-Rotating">US-Rotating Residential Backconnect (Stealth)</option>
              <option value="Israel-CyberProxy-Pool">Israel-Proxy-Pool (High Speed)</option>
              <option value="Global-VaporPool-Socks5">Global VaporSocks5 rotating layer</option>
            </select>
          </div>

          {/* Selector 2: Captcha bypass engine */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono text-slate-400 font-semibold">DECAPTCHA NEURAL NETWORK SOLVER</label>
            <select
              value={captchaSolver}
              onChange={(e) => setCaptchaSolver(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-300 font-mono text-[10.5px] px-2.5 py-1.5 rounded-xl outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="CapMonster-AI-TensorV3">CapMonster AI Tensor-v3 Service (99.2% Solve Rate)</option>
              <option value="2Captcha-Human-Relay">2Captcha Human Relay network</option>
              <option value="AntiCaptcha-OCR-Vector">AntiCaptcha Vector OCR solver</option>
            </select>
          </div>

          {/* Checkbox toggles for agent fingerprint metrics */}
          <div className="flex flex-col gap-2 bg-[#020617]/50 p-2.5 rounded-xl border border-slate-850 text-[10px] font-mono text-slate-400 leading-normal">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={stealthPlugin}
                onChange={(e) => setStealthPlugin(e.target.checked)}
                className="rounded border-slate-800 bg-slate-950 text-amber-500 focus:ring-0 w-3.5 h-3.5"
              />
              <span className="text-slate-305 font-bold">Inject Playwright-Stealth Plugins</span>
            </label>
            <span className="text-[8.5px] text-slate-500 pl-5">
              Hides navigator.webdriver flags, spoofs chrome plug-ins, mock-binds native touch support matrices.
            </span>
          </div>

        </div>

        {/* Streaming log Console screen (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-2">
          
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-450 border-b border-slate-850 pb-1 flex-shrink-0">
            <span className="uppercase tracking-wider flex items-center gap-1">
              <Terminal className="w-3.5 h-3.5 text-amber-500" /> Active Bypass Daemon Logs
            </span>
            <span className="text-slate-500 flex items-center gap-1.5">
              <span className={`inline-block w-2 h-2 rounded-full ${
                daemonState === "OFFLINE" ? "bg-red-500 animate-none" : "bg-emerald-450 animate-pulse"
              }`} /> {daemonState}
            </span>
          </div>

          {/* Log Monitor container */}
          <div className="bg-slate-950 text-[#00ffcc] font-mono text-[10px] p-4 rounded-xl border border-slate-850 h-[210px] overflow-y-auto flex flex-col gap-1.5 leading-relaxed shadow-inner">
            {terminalLogs.map((log, i) => (
              <div 
                key={i} 
                className={
                  log.includes("[SUCCESS]") ? "text-emerald-400 font-bold" :
                  log.includes("[BYPASS]") ? "text-amber-400" :
                  log.includes("[SECURITY]") ? "text-rose-405 font-bold" :
                  log.includes("[LEAD]") ? "text-[#ff00e0] font-bold" : 
                  "text-[#00ffcc]/80"
                }
              >
                &gt; {log}
              </div>
            ))}
          </div>

          {/* Quick Metrics display */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-950/20 border border-slate-850 p-2 rounded-xl text-center flex flex-col font-mono">
              <span className="text-[8.5px] text-slate-500 uppercase">PROXY SUCCESS</span>
              <span className="text-xs text-emerald-400 font-bold">99.8%</span>
            </div>
            <div className="bg-slate-950/20 border border-slate-850 p-2 rounded-xl text-center flex flex-col font-mono">
              <span className="text-[8.5px] text-slate-500 uppercase">CAPTCHA SOLVE RATIO</span>
              <span className="text-xs text-amber-400 font-bold">{solveRate}%</span>
            </div>
            <div className="bg-slate-950/20 border border-slate-850 p-2 rounded-xl text-center flex flex-col font-mono">
              <span className="text-[8.5px] text-slate-500 uppercase">CRAWL SPEED</span>
              <span className="text-xs text-[#ff00e0] font-bold">~4.5 ms/doc</span>
            </div>
          </div>

        </div>

      </div>

      {/* Fresh Collision Leads Ready to Import (100% width block) */}
      <div className="bg-[#020617]/70 rounded-2xl border border-slate-800 p-5 flex flex-col gap-4 mt-2">
        <div className="flex items-center justify-between border-b border-slate-850 pb-2.5">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#ff00e0]" />
            <span className="text-xs font-serif font-black tracking-normal text-slate-105 uppercase">
              Freshly Scraped State Collision Reports (Pre-Leads Portal)
            </span>
          </div>
          <span className="text-[9.5px] bg-[#ff00e0]/10 border border-[#ff00e0]/20 text-[#ff00e0] uppercase px-2 py-0.5 rounded-full font-mono font-bold font-sans">
            Ready to Import
          </span>
        </div>

        {/* Incidents Table */}
        <div className="overflow-x-auto w-full">
          {scrapedIncidents.length === 0 ? (
            <div className="text-center py-8 bg-slate-950/30 rounded-xl border border-dashed border-slate-850 text-xs text-slate-500 font-sans italic">
              All harvested collision leads imported. Fire up the Scraper Daemon above to extract fresh highway incidents.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-[11px] font-mono">
              <thead>
                <tr className="border-b border-slate-850 text-slate-500 uppercase text-[9px] font-bold pb-2">
                  <th className="py-2 px-3">Docket ID & Date</th>
                  <th className="py-2 px-3">Accident details</th>
                  <th className="py-2 px-3">Client (Party)</th>
                  <th className="py-2 px-3">Adverse Vehicle</th>
                  <th className="py-2 px-3">Est. Treatment Bills</th>
                  <th className="py-2 px-3 text-[#ff00e0] font-bold font-sans">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/60 text-slate-300">
                {scrapedIncidents.map((inc) => {
                  const estBills = inc.medicalProviders.reduce((sum, item) => sum + item.totalBilled, 0);
                  
                  return (
                    <tr key={inc.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-3.5 px-3">
                        <span className="text-[#ff00e0] font-bold block">{inc.id}</span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">{inc.accidentDate}</span>
                      </td>
                      <td className="py-3.5 px-3 max-w-[320px] font-sans pr-6">
                        <span className="text-slate-101 font-serif font-bold text-xs">{inc.accidentType} Collision</span>
                        <p className="text-[10.5px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{inc.accidentDescription}</p>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="text-slate-200 block font-serif font-bold text-xs">{inc.clientName}</span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">Age {inc.clientAge} • {inc.clientPhone}</span>
                      </td>
                      <td className="py-3.5 px-3 max-w-[150px] truncate leading-normal">
                        <span className="text-slate-400 block">{inc.vehicleDefendant}</span>
                        <span className="text-[9.5px] text-slate-500 mt-0.5 block">Insurer: {inc.insuranceDefendant}</span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="text-amber-500 font-bold block font-serif text-[12px]">${estBills.toLocaleString()}</span>
                        <span className="text-[9.5px] text-slate-500 block mt-0.5">{inc.medicalProviders.length} Providers Found</span>
                      </td>
                      <td className="py-3.5 px-3">
                        <button
                          type="button"
                          onClick={() => handleImportIncidentToCRM(inc)}
                          className="bg-amber-600 hover:bg-amber-700 text-white font-sans font-bold text-[10.5px] px-3.5 py-1.5 rounded-full shadow-md hover:shadow-amber-950/20 cursor-pointer flex items-center gap-1 transition-all leading-none"
                        >
                          <PlusCircle className="w-3.5 h-3.5" /> Import Lead
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

      </div>

    </div>
  );
}
