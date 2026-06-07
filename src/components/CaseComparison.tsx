import React, { useState } from "react";
import { CaseRecord } from "../types";
import { 
  Scale, ArrowLeftRight, DollarSign, Activity, FileText, Check, 
  TrendingUp, User, Gauge, Car, AlertCircle, TrendingDown, Layers
} from "lucide-react";

interface CaseComparisonProps {
  cases: CaseRecord[];
  activeCaseId?: string;
  onSelectCase?: (caseId: string) => void;
}

export default function CaseComparison({ cases, activeCaseId, onSelectCase }: CaseComparisonProps) {
  // Select state for side-by-side comparison
  const [caseAId, setCaseAId] = useState<string>(activeCaseId || cases[0]?.id || "");
  const [caseBId, setCaseBId] = useState<string>(
    cases.find(c => c.id !== (activeCaseId || cases[0]?.id))?.id || cases[1]?.id || cases[0]?.id || ""
  );

  const caseA = cases.find((c) => c.id === caseAId);
  const caseB = cases.find((c) => c.id === caseBId);

  // Helper calculations
  const calculateTotalMedicalSpecials = (c?: CaseRecord) => {
    if (!c || !c.medicalProviders) return 0;
    return c.medicalProviders.reduce((sum, p) => sum + p.totalBilled, 0);
  };

  const calculateSettlementRatio = (c?: CaseRecord) => {
    if (!c || !c.lastDemand) return 0;
    return (c.lastOffer / c.lastDemand) * 100;
  };

  const calculateLeverageScore = (c?: CaseRecord) => {
    if (!c) return 0;
    // Score out of 100 based on liability, citations, speed diff, and medical bills
    let score = 0;
    
    // Liability contributions
    score += (c.liabilitySplit || 0) * 0.4; // up to 40 pts
    
    // Citation
    if (c.citationIssued === "Defendant") score += 20;
    else if (c.citationIssued === "None") score += 10;
    
    // Medical Treatment severity
    const medSpec = calculateTotalMedicalSpecials(c);
    if (medSpec > 100000) score += 30;
    else if (medSpec > 50000) score += 20;
    else if (medSpec > 15000) score += 10;
    else score += 5;

    // Policy limit ratio
    if (c.policyLimitDefendant > 150000) score += 10;
    else score += 5;

    return Math.min(100, Math.max(10, Math.round(score)));
  };

  const totalSpecialsA = calculateTotalMedicalSpecials(caseA);
  const totalSpecialsB = calculateTotalMedicalSpecials(caseB);

  const leverageA = calculateLeverageScore(caseA);
  const leverageB = calculateLeverageScore(caseB);

  const ratioA = calculateSettlementRatio(caseA);
  const ratioB = calculateSettlementRatio(caseB);

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6 shadow-sm animate-fade-in" id="case-comparison-desk">
      {/* Tab Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
        <div className="flex items-center gap-2.5">
          <ArrowLeftRight className="w-5 h-5 text-amber-500 animate-pulse" />
          <h2 className="text-sm font-serif font-semibold tracking-normal text-slate-100 uppercase">
            Negotiation & Case Strategy Comparison Tool
          </h2>
        </div>
        <div className="text-[10px] text-slate-500 font-mono">
          Side-By-Side Liability, Specials, and Offer Analysis
        </div>
      </div>

      {/* Case Selectors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-850">
        {/* Selector A */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-450 font-mono uppercase tracking-widest font-bold">Case Docket Alpha (Primary)</label>
          <select
            value={caseAId}
            onChange={(e) => setCaseAId(e.target.value)}
            className="w-full bg-[#020617] text-amber-400 font-mono text-xs border border-slate-800 rounded-lg px-3 py-2 focus:ring-0 focus:outline-none focus:border-amber-500 cursor-pointer"
            id="compare-select-case-a"
          >
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id} - {c.clientName} ({c.accidentType})
              </option>
            ))}
          </select>
        </div>

        {/* Selector B */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-450 font-mono uppercase tracking-widest font-bold">Case Docket Beta (Secondary Compare)</label>
          <select
            value={caseBId}
            onChange={(e) => setCaseBId(e.target.value)}
            className="w-full bg-[#020617] text-teal-450 font-mono text-xs border border-slate-800 rounded-lg px-3 py-2 focus:ring-0 focus:outline-none focus:border-amber-500 cursor-pointer"
            id="compare-select-case-b"
          >
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id} - {c.clientName} ({c.accidentType})
              </option>
            ))}
          </select>
        </div>
      </div>

      {(!caseA || !caseB) ? (
        <div className="text-center py-12 text-slate-500 text-xs italic">
          Please select two valid cases above to begin calibration comparison metrics.
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Main Visual Side-by-Side Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Case A Deck */}
            <div className="bg-[#020617]/40 border border-slate-800/85 p-5 rounded-2xl flex flex-col gap-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex justify-between items-start border-b border-slate-850 pb-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] bg-amber-500/10 text-amber-500 font-mono px-2 py-0.5 rounded border border-amber-500/20 font-bold">ALPHA</span>
                    <span className="text-xs text-slate-400 font-mono">#{caseA.id}</span>
                  </div>
                  <h3 className="text-base font-serif font-bold text-slate-100 mt-1">{caseA.clientName}</h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono block">Milestone</span>
                  <span className="text-xs font-semibold text-amber-550 font-mono">{caseA.caseStatus}</span>
                </div>
              </div>

              {/* Strategy Parameters Stack */}
              <div className="flex flex-col gap-3 text-xs">
                
                {/* Liability Parameter */}
                <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850/80">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] text-slate-450 font-mono uppercase tracking-wider flex items-center gap-1">
                      <Gauge className="w-3.5 h-3.5 text-amber-500" /> Liability allocation
                    </span>
                    <span className="text-sm font-bold text-slate-200">{caseA.liabilitySplit}% Defendant</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${caseA.liabilitySplit}%` }} />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1 font-mono">
                    <span>Officer Citation: {caseA.citationIssued || "None"}</span>
                    <span>Shared Negligence: {100 - caseA.liabilitySplit}%</span>
                  </div>
                </div>

                {/* Medical Specials Parameter */}
                <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850/80">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] text-slate-450 font-mono uppercase tracking-wider flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5 text-rose-500" /> Medical Specials Ledger
                    </span>
                    <span className="text-sm font-extrabold text-rose-400 font-serif">${totalSpecialsA.toLocaleString()}</span>
                  </div>
                  <div className="text-[10px] text-slate-450 font-sans leading-relaxed mt-1 border-t border-slate-850/40 pt-1.5">
                    <div className="font-mono text-slate-500 uppercase text-[8.5px] tracking-wider mb-1">Itemized Healthcare Providers:</div>
                    <ul className="flex flex-col gap-1 max-h-[100px] overflow-y-auto">
                      {caseA.medicalProviders.map((p) => (
                        <li key={p.id} className="flex justify-between py-0.5 border-b border-slate-855/35">
                          <span>{p.providerName} ({p.serviceType})</span>
                          <span className="font-mono font-bold text-slate-350">${p.totalBilled.toLocaleString()}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Settlement Offers Parameter */}
                <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850/80 flex flex-col gap-2">
                  <span className="text-[10px] text-slate-450 font-mono uppercase tracking-wider flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-500" /> Negotiation Spread Gap
                  </span>
                  
                  <div className="grid grid-cols-2 gap-3 text-center border-b border-slate-850/40 pb-2">
                    <div className="bg-[#020617] p-2 rounded-lg border border-slate-850">
                      <span className="text-[9px] text-slate-500 uppercase block font-mono">Active Demand</span>
                      <span className="text-xs font-bold text-rose-450 font-mono">${caseA.lastDemand?.toLocaleString() || "0"}</span>
                    </div>
                    <div className="bg-[#020617] p-2 rounded-lg border border-slate-850">
                      <span className="text-[9px] text-slate-500 uppercase block font-mono">Carrier Offer</span>
                      <span className="text-xs font-bold text-emerald-450 font-mono">${caseA.lastOffer?.toLocaleString() || "0"}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1 font-mono">
                    <span>Demand ratio: {ratioA.toFixed(1)}% offered</span>
                    <span className="text-amber-500 font-bold">Unresolved: ${(caseA.lastDemand - caseA.lastOffer).toLocaleString()}</span>
                  </div>
                </div>

              </div>
            </div>

            {/* Case B Deck */}
            <div className="bg-[#020617]/40 border border-slate-800/85 p-5 rounded-2xl flex flex-col gap-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex justify-between items-start border-b border-slate-850 pb-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] bg-teal-500/10 text-teal-400 font-mono px-2 py-0.5 rounded border border-teal-500/20 font-bold">BETA</span>
                    <span className="text-xs text-slate-400 font-mono">#{caseB.id}</span>
                  </div>
                  <h3 className="text-base font-serif font-bold text-slate-100 mt-1">{caseB.clientName}</h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono block">Milestone</span>
                  <span className="text-xs font-semibold text-teal-450 font-mono">{caseB.caseStatus}</span>
                </div>
              </div>

              {/* Strategy Parameters Stack */}
              <div className="flex flex-col gap-3 text-xs">
                
                {/* Liability Parameter */}
                <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850/80">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] text-slate-450 font-mono uppercase tracking-wider flex items-center gap-1">
                      <Gauge className="w-3.5 h-3.5 text-teal-400" /> Liability allocation
                    </span>
                    <span className="text-sm font-bold text-slate-200">{caseB.liabilitySplit}% Defendant</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                    <div className="bg-teal-400 h-full rounded-full" style={{ width: `${caseB.liabilitySplit}%` }} />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1 font-mono">
                    <span>Officer Citation: {caseB.citationIssued || "None"}</span>
                    <span>Shared Negligence: {100 - caseB.liabilitySplit}%</span>
                  </div>
                </div>

                {/* Medical Specials Parameter */}
                <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850/80">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] text-slate-450 font-mono uppercase tracking-wider flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5 text-rose-500" /> Medical Specials Ledger
                    </span>
                    <span className="text-sm font-extrabold text-rose-400 font-serif">${totalSpecialsB.toLocaleString()}</span>
                  </div>
                  <div className="text-[10px] text-slate-450 font-sans leading-relaxed mt-1 border-t border-slate-850/40 pt-1.5">
                    <div className="font-mono text-slate-500 uppercase text-[8.5px] tracking-wider mb-1">Itemized Healthcare Providers:</div>
                    <ul className="flex flex-col gap-1 max-h-[100px] overflow-y-auto">
                      {caseB.medicalProviders.map((p) => (
                        <li key={p.id} className="flex justify-between py-0.5 border-b border-slate-855/35">
                          <span>{p.providerName} ({p.serviceType})</span>
                          <span className="font-mono font-bold text-slate-350">${p.totalBilled.toLocaleString()}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Settlement Offers Parameter */}
                <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850/80 flex flex-col gap-2">
                  <span className="text-[10px] text-slate-450 font-mono uppercase tracking-wider flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-500" /> Negotiation Spread Gap
                  </span>
                  
                  <div className="grid grid-cols-2 gap-3 text-center border-b border-slate-850/40 pb-2">
                    <div className="bg-[#020617] p-2 rounded-lg border border-slate-850">
                      <span className="text-[9px] text-slate-500 uppercase block font-mono">Active Demand</span>
                      <span className="text-xs font-bold text-rose-450 font-mono">${caseB.lastDemand?.toLocaleString() || "0"}</span>
                    </div>
                    <div className="bg-[#020617] p-2 rounded-lg border border-slate-850">
                      <span className="text-[9px] text-slate-500 uppercase block font-mono">Carrier Offer</span>
                      <span className="text-xs font-bold text-emerald-450 font-mono">${caseB.lastOffer?.toLocaleString() || "0"}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1 font-mono">
                    <span>Demand ratio: {ratioB.toFixed(1)}% offered</span>
                    <span className="text-teal-400 font-bold">Unresolved: ${(caseB.lastDemand - caseB.lastOffer).toLocaleString()}</span>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Analytical Calibration Matrix */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800/80 flex flex-col gap-4">
            <span className="text-[10.5px] font-semibold text-amber-500 uppercase font-mono tracking-widest flex items-center gap-1.5 border-b border-slate-900 pb-2">
              <TrendingUp className="w-3.5 h-3.5 text-amber-550" /> Strategic Negotiation Strength Analysis
            </span>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Leverage Scoring Card */}
              <div className="bg-[#020617]/50 p-4 rounded-xl border border-slate-850 flex flex-col gap-2.5">
                <span className="text-[9.5px] text-slate-500 font-mono uppercase">Negotiation Leverage Rating</span>
                <div className="flex items-end justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400">Alpha leverage:</span>
                    <span className="text-xl font-extrabold text-amber-500 font-mono">{leverageA} <span className="text-xs font-normal text-slate-500">/ 100</span></span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-[10px] text-slate-400">Beta leverage:</span>
                    <span className="text-xl font-extrabold text-teal-400 font-mono">{leverageB} <span className="text-xs font-normal text-slate-500">/ 100</span></span>
                  </div>
                </div>
                <div className="text-[10.5px] text-slate-400 mt-1 italic leading-tight">
                  {leverageA > leverageB ? (
                    <span><strong>Docket Alpha</strong> possesses superior tactical leverage due to stronger liability profiles and substantial medical billing parameters.</span>
                  ) : leverageB > leverageA ? (
                    <span><strong>Docket Beta</strong> has superior factual leverage. This justifies asserting higher settlement thresholds against carriers.</span>
                  ) : (
                    <span>Both cases hold equitable factual negotiation weight. Proceed under standard multiplier guidelines.</span>
                  )}
                </div>
              </div>

              {/* Valuation multiplier index */}
              <div className="bg-[#020617]/50 p-4 rounded-xl border border-slate-850 flex flex-col gap-2.5">
                <span className="text-[9.5px] text-slate-500 font-mono uppercase">Case Valuation Multiplier</span>
                <div className="flex justify-between items-center font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Alpha:</span>
                    <span className="text-sm font-bold text-slate-200">
                      {totalSpecialsA > 0 ? (caseA.lastDemand / totalSpecialsA).toFixed(1) : "0"}x specials
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Beta:</span>
                    <span className="text-sm font-bold text-slate-200">
                      {totalSpecialsB > 0 ? (caseB.lastDemand / totalSpecialsB).toFixed(1) : "0"}x specials
                    </span>
                  </div>
                </div>
                <p className="text-[10.5px] text-slate-400 italic leading-tight mt-1">
                  Comparing current demands to cumulative medical outlays helps identify if demands require upward scaling to maximize contingency collections.
                </p>
              </div>

              {/* Strategic Compromise Suggestion */}
              <div className="bg-[#020617]/50 p-4 rounded-xl border border-slate-850 flex flex-col gap-2.5">
                <span className="text-[9.5px] text-slate-500 font-mono uppercase">Negotiation Compromise Range</span>
                <div className="flex flex-col gap-1 font-mono text-[11px] text-slate-350">
                  <div className="flex justify-between">
                    <span>Alpha settlement mid-point:</span>
                    <strong className="text-amber-450">${Math.round((caseA.lastOffer + caseA.lastDemand) / 2).toLocaleString()}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Beta settlement mid-point:</span>
                    <strong className="text-teal-400">${Math.round((caseB.lastOffer + caseB.lastDemand) / 2).toLocaleString()}</strong>
                  </div>
                </div>
                <p className="text-[10.5px] text-slate-400 italic leading-tight">
                  Mid-points define the primary target settling range representing healthy compromises for each case prior to filings inside advanced courts or arbitration.
                </p>
              </div>

            </div>

            {/* Quick-action redirect */}
            <div className="flex justify-end gap-3 border-t border-slate-900 pt-3">
              {onSelectCase && (
                <>
                  <button
                    onClick={() => onSelectCase(caseA.id)}
                    className="p-1 px-3 bg-amber-600/10 hover:bg-amber-600/20 text-amber-400 text-[10.5px] font-semibold font-mono rounded border border-amber-600/20 cursor-pointer"
                  >
                    Select Case A as Canvas Active
                  </button>
                  <button
                    onClick={() => onSelectCase(caseB.id)}
                    className="p-1 px-3 bg-teal-552/10 hover:bg-teal-500/20 text-teal-450 text-[10.5px] font-semibold font-mono rounded border border-teal-500/20 cursor-pointer"
                  >
                    Select Case B as Canvas Active
                  </button>
                </>
              )}
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
