import React, { useState } from "react";
import { CaseRecord, MedicalProvider } from "../types";
import { Plus, Check, DollarSign, Percent, TrendingDown, Users, ShieldAlert, FileText, Sparkles } from "lucide-react";

interface MedicalLedgerProps {
  selectedCase: CaseRecord;
  onUpdateCase: (updated: CaseRecord) => void;
}

export default function MedicalLedger({ selectedCase, onUpdateCase }: MedicalLedgerProps) {
  // New provider inputs
  const [newProvider, setNewProvider] = useState("");
  const [newType, setNewType] = useState<any>("Chiropractic");
  const [newBilled, setNewBilled] = useState("");

  // Settlement sheet inputs
  const [settlementOverride, setSettlementOverride] = useState<number | null>(null);
  const [feeRate, setFeeRate] = useState<0.3333 | 0.40>(selectedCase.caseStatus === "Litigation" ? 0.40 : 0.3333);
  const [reimbursementReductionMultiplier, setReimbursementReductionMultiplier] = useState<number>(33.3); // average provider reduction %

  // Total initial billed
  const totalBilled = selectedCase.medicalProviders.reduce((sum, item) => sum + item.totalBilled, 0);

  // Total payoffs (either negotiated lien, or bill if no negotiated lien, or 0 if paid)
  const totalLienPayoff = selectedCase.medicalProviders.reduce((sum, item) => {
    if (item.status === "Paid") return sum + (item.lienResolvedAmount ?? item.totalBilled);
    if (item.status === "Negotiated") return sum + (item.lienResolvedAmount ?? item.totalBilled);
    // If pending, calculate expected discounted payout based on the reduction slider
    const discountFactor = (100 - reimbursementReductionMultiplier) / 100;
    return sum + (item.lienResolvedAmount ?? Math.round(item.totalBilled * discountFactor));
  }, 0);

  // Suggested settlement value (3x bills as a benchmark baseline, capped at defendant policy limit)
  const suggestedSettlementValue = Math.min(
    totalBilled * 3,
    selectedCase.policyLimitDefendant
  );

  const activeSettlementValue = settlementOverride !== null ? settlementOverride : suggestedSettlementValue;

  // Attorney fees
  const attorneyFees = activeSettlementValue * feeRate;

  // Estimated client take-home payout
  const clientNetProceeds = Math.max(0, activeSettlementValue - attorneyFees - totalLienPayoff);

  // Save/add new medical provider bill
  const handleAddBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProvider || !newBilled) return;

    const billedNum = parseFloat(newBilled);
    if (isNaN(billedNum) || billedNum <= 0) return;

    const newBillItem: MedicalProvider = {
      id: "med-" + Date.now(),
      providerName: newProvider,
      serviceType: newType,
      totalBilled: billedNum,
      lienResolvedAmount: null,
      status: "Pending",
    };

    const updatedProviders = [...selectedCase.medicalProviders, newBillItem];
    onUpdateCase({
      ...selectedCase,
      medicalProviders: updatedProviders,
    });

    setNewProvider("");
    setNewBilled("");
  };

  // Toggle provider status or input negotiated amount
  const handleUpdateLienAmount = (id: string, amountStr: string) => {
    const amountVal = amountStr === "" ? null : parseFloat(amountStr);
    const updatedProviders = selectedCase.medicalProviders.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          lienResolvedAmount: isNaN(amountVal as number) ? null : amountVal,
          status: amountVal !== null ? "Negotiated" as const : "Pending" as const,
        };
      }
      return item;
    });

    onUpdateCase({
      ...selectedCase,
      medicalProviders: updatedProviders,
    });
  };

  // Quick action: Reduce all pending liens immediately to standard reduction percentages
  const applyStandardReductions = () => {
    const updatedProviders = selectedCase.medicalProviders.map((item) => {
      if (item.status === "Pending") {
        const reductionPct = reimbursementReductionMultiplier / 100;
        const reducedAmount = Math.round(item.totalBilled * (1 - reductionPct));
        return {
          ...item,
          lienResolvedAmount: reducedAmount,
          status: "Negotiated" as const,
        };
      }
      return item;
    });

    onUpdateCase({
      ...selectedCase,
      medicalProviders: updatedProviders,
    });
  };

  const setProviderPaid = (id: string) => {
    const updatedProviders = selectedCase.medicalProviders.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          status: "Paid" as const,
        };
      }
      return item;
    });
    onUpdateCase({
      ...selectedCase,
      medicalProviders: updatedProviders,
    });
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6 shadow-sm animate-fade-in">
      
      {/* Title block */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-emerald-500" />
          <h2 className="text-sm font-serif font-semibold tracking-normal text-slate-100">
            Medical Specials Ledger & Payout Worksheet
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-md">
            Total Bills: ${totalBilled.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Bill Ledger Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[10.5px] uppercase tracking-wider text-slate-400 font-mono">
              <th className="pb-2.5 font-semibold">Provider Name</th>
              <th className="pb-2.5 font-semibold">Treatment Type</th>
              <th className="pb-2.5 font-semibold text-right">Billed Invoice</th>
              <th className="pb-2.5 font-semibold text-right">Negotiated Lien</th>
              <th className="pb-2.5 font-semibold text-center">Lien Status</th>
              <th className="pb-2.5 font-semibold text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50 text-xs">
            {selectedCase.medicalProviders.map((item) => (
              <tr key={item.id} className="hover:bg-slate-800/15 text-slate-300">
                <td className="py-3 font-medium text-slate-200">{item.providerName}</td>
                <td className="py-3 text-slate-400">{item.serviceType}</td>
                <td className="py-3 text-right font-mono font-medium">${item.totalBilled.toLocaleString()}</td>
                <td className="py-3 text-right font-mono pl-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="text-slate-550 text-[10px]">$</span>
                    <input
                      type="number"
                      placeholder="Enter resolution"
                      value={item.lienResolvedAmount !== null ? item.lienResolvedAmount : ""}
                      onChange={(e) => handleUpdateLienAmount(item.id, e.target.value)}
                      className="w-24 bg-slate-950/60 border border-slate-800 rounded-lg px-2 py-1 text-right font-mono text-xs focus:border-emerald-500 focus:outline-none text-emerald-400"
                    />
                  </div>
                </td>
                <td className="py-3 text-center">
                  <span
                    className={`inline-block text-[9.5px] uppercase font-semibold font-mono px-2 py-0.5 rounded-full ${
                      item.status === "Paid"
                        ? "bg-sky-500/10 text-sky-400 border border-sky-500/25"
                        : item.status === "Negotiated"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25"
                        : "bg-amber-500/10 text-amber-500 border border-amber-500/25"
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="py-3 text-center">
                  {item.status !== "Paid" && (
                    <button
                      onClick={() => setProviderPaid(item.id)}
                      className="text-[10px] font-semibold text-sky-450 hover:text-sky-300 hover:bg-sky-950/40 border border-sky-900/35 px-2.5 py-0.5 rounded-full transition-all cursor-pointer"
                    >
                      Mark Paid
                    </button>
                  )}
                  {item.status === "Paid" && <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1"><Check className="w-3 h-3 text-emerald-500" /> Settled</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Bill Form */}
      <form onSubmit={handleAddBill} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-950/40 p-4 rounded-xl border border-slate-800/60">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-400 font-mono uppercase tracking-widest font-semibold">Provider / Clinic Name</label>
          <input
            type="text"
            placeholder="e.g. Stanford MRI Clinic"
            value={newProvider}
            onChange={(e) => setNewProvider(e.target.value)}
            className="bg-[#020617]/50 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:border-amber-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-400 font-mono uppercase tracking-widest font-semibold">Service Type</label>
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            className="bg-[#020617]/50 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:border-amber-500 focus:outline-none cursor-pointer"
          >
            <option value="Chiropractic">Chiropractic</option>
            <option value="ER Hospital">ER Hospital</option>
            <option value="MRI Diagnostics">MRI Diagnostics</option>
            <option value="Orthopedic Surgery">Orthopedic Surgery</option>
            <option value="Physical Therapy">Physical Therapy</option>
            <option value="Specialist Consultation">Specialist Consultation</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-400 font-mono uppercase tracking-widest font-semibold">Billed Invoice Amount ($)</label>
          <input
            type="number"
            placeholder="Amount"
            value={newBilled}
            onChange={(e) => setNewBilled(e.target.value)}
            className="bg-[#020617]/50 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 font-mono focus:border-amber-500 focus:outline-none"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-700 transition-all font-bold text-white py-2 rounded-full text-xs flex items-center justify-center gap-1 cursor-pointer border border-amber-600/10 shadow-sm"
          >
            <Plus className="w-4 h-4 ml-1" /> Add Bill Record
          </button>
        </div>
      </form>

      {/* Reduction Tool Belt & Calculations Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-1">
        
        {/* Settlement Net Profit Worksheet */}
        <div className="lg:col-span-7 bg-[#020617]/70 p-5 rounded-2xl border border-slate-800/80 flex flex-col gap-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
            <span className="text-xs font-semibold tracking-wider text-amber-500 uppercase flex items-center gap-1 font-mono">
              <Plus className="w-3.5 h-3.5" /> Distribution & Take-Home Analysis
            </span>
            <span className="text-[10px] text-slate-450 font-mono">Attorney Fee Bracket: {(feeRate * 100).toFixed(1)}%</span>
          </div>
 
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-300 font-mono flex flex-col">
                <span>Active Negotiation Recovery</span>
                <span className="text-[10px] text-slate-500 font-sans">Slide or edit manually to model different offers</span>
              </label>
              <div className="flex items-center gap-1.5 font-mono">
                <span className="text-emerald-400">$</span>
                <input
                  type="number"
                  value={activeSettlementValue}
                  onChange={(e) => setSettlementOverride(parseFloat(e.target.value) || 0)}
                  className="w-28 bg-[#020617]/50 border border-slate-800 rounded-lg px-2 py-1 text-right font-medium text-emerald-400 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
 
            <input
              type="range"
              min="0"
              max={selectedCase.policyLimitDefendant}
              step="5000"
              value={activeSettlementValue}
              onChange={(e) => setSettlementOverride(parseInt(e.target.value))}
              className="h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
 
            <div className="flex justify-between items-center text-[10px] text-slate-550 font-mono">
              <span>$0</span>
              <span>Suggested (3x Bills): ${suggestedSettlementValue.toLocaleString()}</span>
              <span>Policy Max: ${selectedCase.policyLimitDefendant.toLocaleString()}</span>
            </div>
          </div>
 
          {/* Breakdown lists */}
          <div className="flex flex-col gap-2.5 border-t border-slate-800/40 pt-3 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">Total Settlement Ingress:</span>
              <span className="text-slate-200 font-medium">${activeSettlementValue.toLocaleString()}</span>
            </div>
            
            <div className="flex justify-between items-center bg-slate-900/10 p-1.5 rounded-lg border border-slate-800/30">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Minus Attorney Fees:</span>
                <div className="flex rounded-full border border-slate-800 overflow-hidden text-[9px] bg-slate-950">
                  <button
                    onClick={() => setFeeRate(0.3333)}
                    type="button"
                    className={`px-2 py-0.5 font-mono transition-all uppercase ${feeRate === 0.3333 ? "bg-amber-600/20 text-amber-400 font-bold" : "text-slate-500"}`}
                  >
                    33.3%
                  </button>
                  <button
                    onClick={() => setFeeRate(0.40)}
                    type="button"
                    className={`px-2 py-0.5 font-mono transition-all uppercase ${feeRate === 0.40 ? "bg-amber-600/20 text-amber-400 font-bold" : "text-slate-500"}`}
                  >
                    40%
                  </button>
                </div>
              </div>
              <span className="text-rose-400">-${Math.round(attorneyFees).toLocaleString()}</span>
            </div>
 
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Minus Total Medical Payoffs:</span>
              <span className="text-rose-405 font-medium">-${Math.round(totalLienPayoff).toLocaleString()}</span>
            </div>
 
            <div className="bg-[#020617]/55 p-3 rounded-xl border border-slate-800/80 flex justify-between items-center mt-1 text-sm font-sans font-bold">
              <span className="text-emerald-400 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-500" /> Client Net Payout:
              </span>
              <span className="text-emerald-300 text-base font-serif font-semibold">
                ${Math.round(clientNetProceeds).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
 
        {/* Lien Reduction Workspace Column */}
        <div className="lg:col-span-5 bg-[#020617]/70 p-5 rounded-2xl border border-slate-800/80 flex flex-col gap-4 shadow-sm">
          <div className="flex items-center gap-1.5 border-b border-slate-800/60 pb-2">
            <TrendingDown className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-semibold tracking-wider text-amber-400 uppercase font-mono">Lien Reduction Engine</span>
          </div>
 
          <div className="flex flex-col gap-4 text-xs">
            <p className="text-slate-300 leading-relaxed text-[11px]">
              Attorneys regularly negotiate provider bills down so that the client does not exhaust their recovery on hospital bills.
            </p>
 
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 font-mono flex justify-between">
                <span>Negotiation Discount Target</span>
                <span className="text-amber-500 font-semibold">{reimbursementReductionMultiplier}% Reduction</span>
              </label>
              <input
                type="range"
                min="10"
                max="60"
                value={reimbursementReductionMultiplier}
                onChange={(e) => setReimbursementReductionMultiplier(parseInt(e.target.value))}
                className="h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>
 
            <div className="flex flex-col gap-2 bg-[#020617]/50 p-3 rounded-xl border border-slate-800 font-mono text-[11px]">
              <div className="flex justify-between text-slate-400">
                <span>Gross Medical Bills:</span>
                <span>${totalBilled.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-amber-400 font-semibold">
                <span>Discount Saved for Client:</span>
                <span>-${Math.round(totalBilled * (reimbursementReductionMultiplier/100)).toLocaleString()}</span>
              </div>
              <div className="border-t border-slate-800 pt-1.5 flex justify-between font-bold text-emerald-400">
                <span>Lien Payout Ceiling:</span>
                <span>${Math.round(totalBilled * ((100 - reimbursementReductionMultiplier)/100)).toLocaleString()}</span>
              </div>
            </div>
 
            <button
              onClick={applyStandardReductions}
              type="button"
              className="w-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-450 hover:text-amber-400 transition-all font-semibold font-mono py-2.5 rounded-full text-[11px] flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" /> Apply target discounts to pending bills
            </button>
          </div>
        </div>
 
      </div>
 
    </div>
  );
}
