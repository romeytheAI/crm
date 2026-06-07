import React, { useState, useEffect } from "react";
import { CaseRecord } from "../types";
import { 
  DollarSign, Percent, Calculator, ChevronRight, HelpCircle, 
  ShieldAlert, Sparkles, Scale, Info, PlusCircle, Trash2, ArrowUpRight, FolderPlus
} from "lucide-react";

interface SettlementProjectionProps {
  selectedCase: CaseRecord;
  onUpdateCase: (updated: CaseRecord) => void;
}

export interface SettlementScenario {
  id: string;
  name: string;
  grossSettlement: number;
  contingencyFeePercentage: number;
  lienReductionDiscount: number;
  litigationExpenses: number;
}

export default function SettlementProjection({ selectedCase, onUpdateCase }: SettlementProjectionProps) {
  // Input parameters baseline
  const totalSpecials = selectedCase.medicalProviders.reduce((sum, item) => sum + item.totalBilled, 0);
  
  // Local state for sliding variables
  const [targetSettlement, setTargetSettlement] = useState<number>(0);
  const [contingencyFeePercentage, setContingencyFeePercentage] = useState<number>(33.3);
  const [lienReductionDiscount, setLienReductionDiscount] = useState<number>(30); // e.g. 30% off outstanding bills
  const [litigationExpenses, setLitigationExpenses] = useState<number>(250); // filing fees, records costs, etc.

  // Scenarios compare list
  const [scenarios, setScenarios] = useState<SettlementScenario[]>(() => {
    const local = localStorage.getItem(`scenarios_${selectedCase.id}`);
    if (local) return JSON.parse(local);
    
    // Sensible defaults
    return [
      {
        id: "sc-con",
        name: "Conservative Assessment",
        grossSettlement: Math.min(Math.max(totalSpecials * 1.5, 15000), selectedCase.policyLimitDefendant),
        contingencyFeePercentage: 33.3,
        lienReductionDiscount: 15,
        litigationExpenses: 250
      },
      {
        id: "sc-mod",
        name: "Expected Compromise",
        grossSettlement: Math.min(Math.max(totalSpecials * 3.0, 35000), selectedCase.policyLimitDefendant),
        contingencyFeePercentage: 33.3,
        lienReductionDiscount: 33.3,
        litigationExpenses: 500
      },
      {
        id: "sc-max",
        name: "Limits Policy Demand",
        grossSettlement: selectedCase.policyLimitDefendant,
        contingencyFeePercentage: 40.0,
        lienReductionDiscount: 45,
        litigationExpenses: 1500
      }
    ];
  });

  // State to custom save a new scenario
  const [newScenarioName, setNewScenarioName] = useState("");
  const [showSaveRow, setShowSaveRow] = useState(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(`scenarios_${selectedCase.id}`, JSON.stringify(scenarios));
  }, [scenarios, selectedCase.id]);

  // Set initial sensible target when selectedCase changes
  useEffect(() => {
    const recommendedMid = Math.min(
      Math.max(totalSpecials * 3, selectedCase.lastOffer, 15000), 
      selectedCase.policyLimitDefendant
    );
    setTargetSettlement(recommendedMid);
  }, [selectedCase.id, totalSpecials]);

  // Calculations for current workspace values
  const liabilityMultiplier = selectedCase.liabilitySplit / 100;
  const comparativeNegligenceReduction = targetSettlement * (1 - liabilityMultiplier);
  const grossAdjustedSettlement = targetSettlement * liabilityMultiplier;

  // Attorney fees workspace calculation
  const attorneyFeeAmount = grossAdjustedSettlement * (contingencyFeePercentage / 100);

  // Outstanding medical liens payout
  const resolvedLiensCost = selectedCase.medicalProviders
    .filter(m => m.status === 'Paid' || m.status === 'Negotiated')
    .reduce((sum, m) => sum + (m.lienResolvedAmount ?? m.totalBilled), 0);

  const pendingLiensOriginal = selectedCase.medicalProviders
    .filter(m => m.status === 'Pending')
    .reduce((sum, m) => sum + m.totalBilled, 0);

  const pendingLiensEstimatedPayout = pendingLiensOriginal * (1 - lienReductionDiscount / 100);
  const totalEstimatedMedicalPayback = resolvedLiensCost + pendingLiensEstimatedPayout;

  // Total deductions
  const totalDeductions = attorneyFeeAmount + totalEstimatedMedicalPayback + litigationExpenses;

  // Final Projected Client Pocket Take-home
  const projectedClientTakeHome = Math.max(0, grossAdjustedSettlement - totalDeductions);
  const netClientPercentageOfGross = grossAdjustedSettlement > 0 ? (projectedClientTakeHome / grossAdjustedSettlement) * 100 : 0;

  // Presets injectors
  const presetConservative = Math.min(totalSpecials * 1.5, selectedCase.policyLimitDefendant);
  const presetModerate = Math.min(totalSpecials * 3.0, selectedCase.policyLimitDefendant);
  const presetPolicyLimit = selectedCase.policyLimitDefendant;

  const handleApplyPreset = (amt: number) => {
    setTargetSettlement(Math.round(amt));
  };

  // Saved scenario details calculator hook
  const getScenarioBreakdown = (sc: SettlementScenario) => {
    const lm = selectedCase.liabilitySplit / 100;
    const grossAdjusted = sc.grossSettlement * lm;
    const comparativeRed = sc.grossSettlement * (1 - lm);
    const attyFee = grossAdjusted * (sc.contingencyFeePercentage / 100);
    
    const resLiens = selectedCase.medicalProviders
      .filter(m => m.status === 'Paid' || m.status === 'Negotiated')
      .reduce((sum, m) => sum + (m.lienResolvedAmount ?? m.totalBilled), 0);

    const pendLiensOriginal = selectedCase.medicalProviders
      .filter(m => m.status === 'Pending')
      .reduce((sum, m) => sum + m.totalBilled, 0);

    const pendLiensEst = pendLiensOriginal * (1 - sc.lienReductionDiscount / 100);
    const totMedPayback = resLiens + pendLiensEst;
    
    const deductions = attyFee + totMedPayback + sc.litigationExpenses;
    const netClient = Math.max(0, grossAdjusted - deductions);
    const netPercentage = grossAdjusted > 0 ? (netClient / grossAdjusted) * 100 : 0;

    return {
      comparativeRed,
      grossAdjusted,
      attyFee,
      totMedPayback,
      netClient,
      netPercentage
    };
  };

  // Safe save of custom model scenario
  const handleSaveWorkspaceAsScenario = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScenarioName.trim()) return;

    const newScen: SettlementScenario = {
      id: "sc-" + Date.now(),
      name: newScenarioName.trim(),
      grossSettlement: targetSettlement,
      contingencyFeePercentage: contingencyFeePercentage,
      lienReductionDiscount: lienReductionDiscount,
      litigationExpenses: litigationExpenses
    };

    setScenarios(prev => [...prev, newScen]);
    setNewScenarioName("");
    setShowSaveRow(false);
    alert(`Success: "${newScen.name}" scenario saved and added to comparison table!`);
  };

  // Load saved scenario back into sliding controls
  const handleLoadScenarioIntoControls = (sc: SettlementScenario) => {
    setTargetSettlement(Math.round(sc.grossSettlement));
    setContingencyFeePercentage(sc.contingencyFeePercentage);
    setLienReductionDiscount(sc.lienReductionDiscount);
    setLitigationExpenses(sc.litigationExpenses);
    alert(`Controls populated with settings from scenario: "${sc.name}"!`);
  };

  // Delete scenario
  const handleDeleteScenario = (id: string) => {
    if (confirm("Are you sure you want to delete this custom scenario from comparison?")) {
      setScenarios(prev => prev.filter(sc => sc.id !== id));
    }
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6 shadow-sm animate-fade-in" id="settlement-projector">
      
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5 animate-pulse">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-amber-500" />
          <h2 className="text-sm font-serif font-semibold tracking-normal text-slate-100 uppercase">
            Net Settlement Scenario Modeler & Multi-Outcome Vault
          </h2>
        </div>
        <div className="text-[10px] text-slate-500 font-mono">
          Interactive Ledger Integration • Cap: ${selectedCase.policyLimitDefendant.toLocaleString()}
        </div>
      </div>

      {/* Warning if policy limits exceeded */}
      {targetSettlement > selectedCase.policyLimitDefendant && (
        <div className="bg-rose-950/20 border border-rose-900/40 rounded-xl p-3 text-[11px] text-rose-300 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
          <div>
            <span className="font-bold">Insurance Ceiling Violation:</span> Selected target settlement (${targetSettlement.toLocaleString()}) exceeds the defendant&apos;s carrier policy limit (${selectedCase.policyLimitDefendant.toLocaleString()}). Adjusters cannot approve above policy limits without bad faith exposure.
          </div>
        </div>
      )}

      {/* Main Workspace sliders & ledger breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Parameters Slider Panel (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-5 bg-slate-950/50 p-5 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between border-b border-slate-850 pb-2">
            <span className="text-[10.5px] font-semibold text-amber-500 uppercase font-mono tracking-widest flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5" /> Modeling Sliders
            </span>
            <button
              onClick={() => setShowSaveRow(!showSaveRow)}
              className="text-[10px] bg-slate-900 hover:bg-slate-805 text-amber-400 font-mono font-bold px-2 py-1 rounded border border-slate-800 cursor-pointer flex items-center gap-1 leading-none"
            >
              <FolderPlus className="w-3 h-3" /> Save current settings
            </button>
          </div>

          {/* Inline Save custom name box */}
          {showSaveRow && (
            <form onSubmit={handleSaveWorkspaceAsScenario} className="bg-[#020617]/80 p-3 rounded-xl border border-slate-800 flex flex-col gap-2 transition-all">
              <span className="text-[9.5px] text-slate-400 font-mono uppercase font-semibold">Save Controls Workspace as Scenario</span>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="e.g. Carrier Mediation Offer 1"
                  value={newScenarioName}
                  onChange={(e) => setNewScenarioName(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-850 rounded-lg px-2.5 py-1 text-xs text-slate-200 outline-none focus:border-amber-500"
                  required
                />
                <button
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold font-sans px-3 rounded-lg cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          {/* Preset buttons */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Pre-evaluate Liability Formulas</span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleApplyPreset(presetConservative)}
                className="py-1.5 text-[10px] rounded-full font-mono cursor-pointer transition-all bg-slate-900 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800 text-slate-300"
              >
                <span>Low (1.5x)</span>
                <span className="block text-[9px] text-slate-500">${Math.round(presetConservative).toLocaleString()}</span>
              </button>
              <button
                type="button"
                onClick={() => handleApplyPreset(presetModerate)}
                className="py-1.5 text-[10px] rounded-full font-mono cursor-pointer transition-all bg-slate-900 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800 text-slate-300"
              >
                <span>Medium (3x)</span>
                <span className="block text-[9px] text-emerald-500">${Math.round(presetModerate).toLocaleString()}</span>
              </button>
              <button
                type="button"
                onClick={() => handleApplyPreset(presetPolicyLimit)}
                className="py-1.5 text-[10px] rounded-full font-mono cursor-pointer transition-all bg-slate-900 border border-slate-800 hover:border-sky-500/50 hover:bg-slate-800 text-slate-300"
              >
                <span>Max Limit</span>
                <span className="block text-[9px] text-sky-450">${Math.round(presetPolicyLimit).toLocaleString()}</span>
              </button>
            </div>
          </div>

          {/* Slide 1: General Target Settlement */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-300">
              <span className="uppercase text-[10px] tracking-wider text-slate-400">Target Settlement Goal</span>
              <span className="font-bold text-amber-500 text-sm">${targetSettlement.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={Math.round(totalSpecials)}
              max={Math.round(selectedCase.policyLimitDefendant * 1.2)}
              step="500"
              value={targetSettlement}
              onChange={(e) => setTargetSettlement(Number(e.target.value))}
              className="h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <span className="text-[9.5px] text-slate-500 italic">Pre-loaded with medical treatment bills total baseline (${totalSpecials.toLocaleString()}).</span>
          </div>

          {/* Slide 2: Contingency Fee */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-300">
              <span className="uppercase text-[10px] tracking-wider text-slate-400">Attorney Contingency Fee</span>
              <span className="font-bold text-slate-200">{contingencyFeePercentage}%</span>
            </div>
            <input
              type="range"
              min="25"
              max="45"
              step="0.1"
              value={contingencyFeePercentage}
              onChange={(e) => setContingencyFeePercentage(Number(e.target.value))}
              className="h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <span className="text-[9.5px] text-slate-500 italic">Standard pre-suit rate is 1/3 (33.3%), escalating to 40% in active litigation.</span>
          </div>

          {/* Slide 3: Lien reduction expectation */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-300">
              <span className="uppercase text-[10px] tracking-wider text-slate-400">Medical Lien Reduction Discount</span>
              <span className="font-bold text-emerald-405">-{lienReductionDiscount}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              step="5"
              value={lienReductionDiscount}
              onChange={(e) => setLienReductionDiscount(Number(e.target.value))}
              className="h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <span className="text-[9.5px] text-slate-500 italic">Negotiated discount margin on non-resolved medical bills. Standard targets: 20-40%.</span>
          </div>

          {/* Slide 4: Other litigation litigation expenses */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-300">
              <span className="uppercase text-[10px] tracking-wider text-slate-400">Administrative Docket Cost</span>
              <span className="font-bold text-slate-200">${litigationExpenses}</span>
            </div>
            <input
              type="range"
              min="50"
              max="5000"
              step="250"
              value={litigationExpenses}
              onChange={(e) => setLitigationExpenses(Number(e.target.value))}
              className="h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <span className="text-[9.5px] text-slate-500 italic">Court reporting fees, postage, police record retrievals, filing schedules.</span>
          </div>

        </div>

        {/* Right Side: Projected ledger ledger readout & Net take home (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          
          {/* Main Giant Display of take home cash */}
          <div className="bg-[#020617]/70 p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center text-center gap-1 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 flex flex-col items-end gap-1 font-mono text-[9.5px]">
              <span className="text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md flex items-center gap-1">
                <Percent className="w-3 h-3" /> {netClientPercentageOfGross.toFixed(1)}% NET RATIO
              </span>
            </div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#64748b] font-bold">Projected Net Client Recovery</span>
            <span className="text-4xl font-serif font-black text-amber-500 mt-1">${Math.round(projectedClientTakeHome).toLocaleString()}</span>
            <div className="text-[11px] text-slate-400 font-sans mt-2 max-w-sm">
              Estimated pure net payout to <span className="text-white font-semibold">{selectedCase.clientName}</span> representing <span className="font-semibold text-amber-400">{netClientPercentageOfGross.toFixed(1)}%</span> of adjusted gross settlement after complete deductions.
            </div>
          </div>

          {/* Complete breakdown table with custom layout */}
          <div className="bg-slate-950/40 border border-slate-850 p-4.5 rounded-2xl text-xs font-sans flex flex-col gap-3">
            <span className="text-[10.5px] font-semibold text-slate-400 uppercase font-mono tracking-wider border-b border-slate-850 pb-2">
              Detailed Ledger Accounting Projection
            </span>

            <div className="flex flex-col gap-2.5 font-mono text-[11px]">
              {/* Target Gross */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1"><ChevronRight className="w-3 h-3 text-slate-500" /> Gross Target Verdict/Accord:</span>
                <span className="text-slate-200 font-semibold">${targetSettlement.toLocaleString()}</span>
              </div>

              {/* Negligence Penalty */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1"><ChevronRight className="w-3 h-3 text-slate-500" /> Comparative Negligence Penalty ({100 - selectedCase.liabilitySplit}% client):</span>
                <span className="text-rose-450 font-semibold">-${comparativeNegligenceReduction.toLocaleString()}</span>
              </div>

              {/* Adjusted Gross */}
              <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                <span className="text-slate-300 font-bold flex items-center gap-1"><ChevronRight className="w-3 h-3 text-amber-500" /> Recalculated Gross Allocation:</span>
                <span className="text-slate-105 font-bold">${grossAdjustedSettlement.toLocaleString()}</span>
              </div>

              {/* Attorney Fees */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1"><ChevronRight className="w-3 h-3 text-slate-500" /> Law Practice Contingency Fee ({contingencyFeePercentage}%):</span>
                <span className="text-rose-405 font-semibold">-${Math.round(attorneyFeeAmount).toLocaleString()}</span>
              </div>

              {/* Resolved med providers */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1"><ChevronRight className="w-3 h-3 text-slate-500" /> Paid/Negotiated Medical Specials:</span>
                <span className="text-slate-300 font-semibold">-${resolvedLiensCost.toLocaleString()}</span>
              </div>

              {/* Pending med providers */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1">
                  <ChevronRight className="w-3 h-3 text-slate-500" /> Pending Bills (${pendingLiensOriginal.toLocaleString()} original):
                </span>
                <span className="text-emerald-400 font-semibold">
                  -${Math.round(pendingLiensEstimatedPayout).toLocaleString()} <span className="text-[9px] text-slate-500">(-{lienReductionDiscount}%)</span>
                </span>
              </div>

              {/* Litigation / record expenses */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1"><ChevronRight className="w-3 h-3 text-slate-500" /> Docket Filing & Record Admin Costs:</span>
                <span className="text-rose-450 font-semibold">-${litigationExpenses.toLocaleString()}</span>
              </div>

              {/* Net client formula check */}
              <div className="flex items-center justify-between border-t border-slate-850 pt-2.5">
                <span className="text-slate-200 font-bold uppercase tracking-wider text-[11px] flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5 text-amber-500" /> Final Projected Client Net:
                </span>
                <span className="text-amber-500 font-bold font-serif text-sm">
                  ${Math.round(projectedClientTakeHome).toLocaleString()} <span className="text-[9px] font-mono text-emerald-400">({netClientPercentageOfGross.toFixed(1)}%)</span>
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#020617]/50 border border-slate-800 p-4 rounded-xl flex items-start gap-2.5 text-[11px] leading-relaxed text-slate-400">
            <Info className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-300">Formulas Disclaimer:</span> Legally, attorneys are required to resolve subrogation interests (Medicare/health providers) prior to distributing settlement checks. Comparative negligence of {100 - selectedCase.liabilitySplit}% is drawn directly from the crash mechanics split engine.
            </div>
          </div>

        </div>

      </div>

      {/* Comparison table of custom scenarios - 100% width block requested */}
      <div className="bg-[#020617]/65 rounded-2xl border border-slate-800 p-5 mt-4 flex flex-col gap-4">
        
        {/* Header line */}
        <div className="flex items-center justify-between border-b border-slate-850 pb-2.5">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-emerald-450" />
            <span className="text-xs font-serif font-black tracking-normal text-slate-105 uppercase">
              Settlement SCENARIOS SIDE-BY-SIDE Comparison Table
            </span>
          </div>
          <span className="text-[9.5px] text-slate-500 font-mono italic">
            Dynamic Payout Matrix comparing Net-to-Client recovery ratios of distinct litigation dockets
          </span>
        </div>

        {/* Tabular content */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-[11px] font-mono">
            <thead>
              <tr className="border-b border-slate-805 text-slate-450 uppercase text-[9px] font-bold">
                <th className="py-2.5 px-3">Scenario Title</th>
                <th className="py-2.5 px-3">Gross Offer ($)</th>
                <th className="py-2.5 px-3">Negligence Split</th>
                <th className="py-2.5 px-3">Atty Fee ($ / %)</th>
                <th className="py-2.5 px-3">Med Liens ($ / % Disc)</th>
                <th className="py-2.5 px-3">Expenses</th>
                <th className="py-2.5 px-3 text-emerald-400 font-bold font-sans">Projected Net to Client</th>
                <th className="py-2.5 px-3 text-amber-500 font-bold font-sans">% Payout</th>
                <th className="py-2.5 px-3 text-center">Roster Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850/60 text-slate-300">
              {scenarios.map((sc) => {
                const results = getScenarioBreakdown(sc);
                const isSelectedModel = Math.abs(targetSettlement - sc.grossSettlement) < 50; 
                
                return (
                  <tr 
                    key={sc.id} 
                    className={`hover:bg-slate-900/50 transition-colors ${
                      isSelectedModel ? "bg-amber-500/5 font-semibold text-slate-100" : ""
                    }`}
                  >
                    <td className="py-3 px-3 font-serif pr-4">
                      <div className="flex items-center gap-1.5">
                        {isSelectedModel && <span className="inline-block w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" />}
                        <span className="text-slate-100 block">{sc.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-105">${Math.round(sc.grossSettlement).toLocaleString()}</td>
                    <td className="py-3 px-3 text-slate-400">
                      {selectedCase.liabilitySplit}% Def
                    </td>
                    <td className="py-3 px-3 text-rose-300/90">
                      -${Math.round(results.attyFee).toLocaleString()} <span className="text-[9.5px] text-slate-500">({sc.contingencyFeePercentage}%)</span>
                    </td>
                    <td className="py-3 px-3 text-emerald-300/95">
                      -${Math.round(results.totMedPayback).toLocaleString()} <span className="text-[9.5px] text-slate-500">({sc.lienReductionDiscount}% off)</span>
                    </td>
                    <td className="py-3 px-3 text-rose-300/90">-${sc.litigationExpenses.toLocaleString()}</td>
                    <td className="py-3 px-3 font-serif font-black text-emerald-400 text-xs">${Math.round(results.netClient).toLocaleString()}</td>
                    <td className="py-3 px-3 font-serif font-black text-amber-500 text-xs">
                      {results.netPercentage.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleLoadScenarioIntoControls(sc)}
                          className="bg-slate-900 hover:bg-slate-800 text-[10px] text-amber-500 hover:text-amber-450 border border-slate-800 rounded px-2 py-0.5 font-sans cursor-pointer flex items-center gap-0.5 transition-colors"
                          title="Load parameters into sliding workspace"
                        >
                          Tweak <ArrowUpRight className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteScenario(sc.id)}
                          className="text-slate-500 hover:text-red-400 cursor-pointer p-0.5 transition-colors"
                          title="Delete Custom Scenario"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Empty placeholder */}
        {scenarios.length === 0 && (
          <div className="text-center py-6 text-slate-500 text-xs font-sans italic border border-dashed border-slate-800 rounded-xl">
            No comparative scenarios modeled. Move sliders on the left and click &apos;Save current settings&apos; to start stacking dockets.
          </div>
        )}

      </div>

    </div>
  );
}
