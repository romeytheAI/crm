import React, { useState, useEffect } from "react";
import { AccidentType } from "../types";
import { motion } from "motion/react";
import { Shield, Activity, Zap, Info, RotateCcw } from "lucide-react";

interface CollisionSandboxProps {
  initialType: string;
  clientSpeed: number;
  defendantSpeed: number;
  vehicleClient: string;
  vehicleDefendant: string;
}

export default function CollisionSandbox({
  initialType,
  clientSpeed: defaultClientSpeed,
  defendantSpeed: defaultDefendantSpeed,
  vehicleClient,
  vehicleDefendant,
}: CollisionSandboxProps) {
  const [colType, setColType] = useState<string>(initialType);
  const [vClient, setVClient] = useState<number>(defaultClientSpeed);
  const [vDef, setVDef] = useState<number>(defaultDefendantSpeed);
  const [angle, setAngle] = useState<number>(
    initialType === "Rear-End" ? 0 : initialType === "T-Bone" ? 90 : initialType === "Head-On" ? 180 : 45
  );
  
  // Weights of vehicles in lbs
  const clientWeight = vehicleClient.toLowerCase().includes("tesla") ? 4100 : 3500;
  const defWeight = vehicleDefendant.toLowerCase().includes("van") || vehicleDefendant.toLowerCase().includes("truck") ? 5500 : 3800;

  useEffect(() => {
    setColType(initialType);
    setVClient(defaultClientSpeed);
    setVDef(defaultDefendantSpeed);
    setAngle(
      initialType === "Rear-End" ? 0 : initialType === "T-Bone" ? 90 : initialType === "Head-On" ? 180 : 45
    );
  }, [initialType, defaultClientSpeed, defaultDefendantSpeed]);

  // Calculations for kinetic energy and G-force impact
  // Delta V estimation based on weight distribution and coefficient of restitution
  const totalWeight = clientWeight + defWeight;
  const eClient = 0.5 * (clientWeight / 32.2) * Math.pow(vClient * 1.467, 2);
  const eDef = 0.5 * (defWeight / 32.2) * Math.pow(vDef * 1.467, 2);

  // Approximate relative velocity
  const relVelocityX = vDef * Math.cos((angle * Math.PI) / 180) - vClient;
  const relVelocityY = vDef * Math.sin((angle * Math.PI) / 180);
  const relativeVelocity = Math.sqrt(relVelocityX * relVelocityX + relVelocityY * relVelocityY);

  // G-force scale logic
  const deltaVClient = (defWeight / totalWeight) * relativeVelocity * 1.15; // impulse modifier
  const stoppingDistance = 1.8; // average crumple zone depth in feet
  const decelTime = stoppingDistance / (Math.max(deltaVClient, 5) * 1.467 * 0.5 || 0.1); // in seconds
  const gForceRaw = (deltaVClient * 1.467) / (32.2 * Math.max(decelTime, 0.05));
  const gForceClient = isNaN(gForceRaw) ? 0 : parseFloat(gForceRaw.toFixed(1));

  // Injury severity level classification
  const getInjuryRisk = (g: number) => {
    if (g < 4) return { label: "Soft Tissue Whiplash Risk", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" };
    if (g < 10) return { label: "Moderate Cervical/Spinal Strain (Disc Bulge Risk)", color: "text-yellow-500 bg-yellow-500/10 border-yellow-500/20" };
    if (g < 18) return { label: "High Injury Risk: Acute Herniation & Concussion Risk", color: "text-orange-500 bg-orange-500/10 border-orange-500/20" };
    return { label: "Extreme Impact: Axial Lumbar Fracture & Traumatic Organ Force", color: "text-rose-500 bg-rose-500/10 border-rose-500/30" };
  };

  const risk = getInjuryRisk(gForceClient);

  // Position offset vectors for vehicle visual demonstration
  const getVehicleVectors = () => {
    switch (colType) {
      case "Rear-End":
        return { clientX: 20, clientY: 0, defX: -60, defAngle: 0 };
      case "T-Bone":
        return { clientX: 0, clientY: 0, defX: 0, defAngle: -90 };
      case "Head-On":
        return { clientX: 40, clientY: 0, defX: -40, defAngle: 180 };
      default:
        return { clientX: 30, clientY: -10, defX: -30, defAngle: -45 };
    }
  };

  const vectors = getVehicleVectors();

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col gap-5 h-full shadow-sm animate-fade-in">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-500" />
          <h2 className="text-sm font-serif font-semibold tracking-normal text-slate-100">
            Crash Mechanics G-Force Evaluator
          </h2>
        </div>
        <button 
          onClick={() => {
            setVClient(defaultClientSpeed);
            setVDef(defaultDefendantSpeed);
            setAngle(colType === "Rear-End" ? 0 : colType === "T-Bone" ? 90 : colType === "Head-On" ? 180 : 45);
          }}
          className="text-slate-400 hover:text-amber-500 transition-colors p-1.5 rounded-full hover:bg-slate-800/50"
          title="Reset to Case Defaults"
        >
          <RotateCcw className="w-4 h-4 pointer-events-none" />
        </button>
      </div>

      {/* Visual Canvas Demo representing vehicles */}
      <div className="h-44 bg-slate-950/80 rounded-xl relative overflow-hidden flex items-center justify-center border border-slate-800/80 shadow-inner">
        <div className="absolute inset-x-0 h-[1px] bg-slate-800/30 top-1/2"></div>
        <div className="absolute inset-y-0 w-[1px] bg-slate-800/30 left-1/2"></div>
        
        {/* Shockwave effect */}
        {gForceClient > 12 && (
          <motion.div 
            initial={{ scale: 0.5, opacity: 0.8 }}
            animate={{ scale: 4, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeOut" }}
            className="absolute rounded-full w-24 h-24 bg-rose-500/10 border-2 border-rose-500/30"
          />
        )}

        {/* Client Vehicle Representative Box */}
        <motion.div 
          animate={{ x: vectors.clientX, y: vectors.clientY }}
          transition={{ type: "spring", stiffness: 100 }}
          className="w-18 h-12 bg-sky-950/80 rounded-xl border border-sky-400/60 flex flex-col justify-between p-1.5 text-[8.5px] font-mono select-none text-sky-300 absolute"
        >
          <div className="font-bold flex justify-between items-center pb-0.5 border-b border-sky-500/10">
            <span>CLIENT</span>
            <span className="text-[7.5px] text-sky-400">{vClient}mph</span>
          </div>
          <div className="truncate text-sky-400/80 text-[8px]">{vehicleClient.split(" ")[1] || "Tesla"}</div>
        </motion.div>

        {/* Defendant Vehicle Representative Box */}
        <motion.div 
          key={colType}
          animate={{ 
            x: vectors.defX, 
            y: colType === "T-Bone" ? -46 : 0, 
            rotate: vectors.defAngle 
          }}
          transition={{ type: "spring", stiffness: 100 }}
          className="w-18 h-12 bg-amber-950/80 rounded-xl border border-amber-500/60 flex flex-col justify-between p-1.5 text-[8.5px] font-mono select-none text-amber-300 absolute"
        >
          <div className="font-bold flex justify-between items-center pb-0.5 border-b border-amber-500/10">
            <span>DEFENDANT</span>
            <span className="text-[7.5px] text-amber-500">{vDef}mph</span>
          </div>
          <div className="truncate text-amber-400/80 text-[8px]">{vehicleDefendant.split(" ")[1] || "Cargo"}</div>
        </motion.div>

        {/* Kinetic Energy Impact Node */}
        <div className="absolute bg-rose-500/20 backdrop-blur-sm px-2.5 py-0.5 rounded-lg border border-rose-500/30 font-mono text-[9px] text-rose-300 pointer-events-none">
          Impact Vector: {angle}°
        </div>
      </div>

      {/* Physics sliders */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10.5px] font-semibold text-slate-450 font-mono flex justify-between">
            <span>Client Speed ({vClient} mph)</span>
            {vClient === 0 && <span className="text-[9.5px] text-sky-450 font-normal">Stationary Redlight</span>}
          </label>
          <input
            type="range"
            min="0"
            max="85"
            value={vClient}
            onChange={(e) => setVClient(parseInt(e.target.value))}
            className="h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10.5px] font-semibold text-slate-450 font-mono flex justify-between">
            <span>Defendant Speed ({vDef} mph)</span>
          </label>
          <input
            type="range"
            min="0"
            max="85"
            value={vDef}
            onChange={(e) => setVDef(parseInt(e.target.value))}
            className="h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10.5px] font-semibold text-slate-450 font-mono flex justify-between">
            <span>Collision Angle ({angle}°)</span>
          </label>
          <input
            type="range"
            min="0"
            max="180"
            step="15"
            value={angle}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              setAngle(val);
              if (val === 0) setColType("Rear-End");
              else if (val === 90) setColType("T-Bone");
              else if (val === 180) setColType("Head-On");
              else setColType("Sideswipe");
            }}
            className="h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10.5px] font-mono uppercase tracking-wider text-slate-450 font-semibold">Collision Config</label>
          <div className="grid grid-cols-2 gap-1.5">
            {["Rear-End", "T-Bone", "Head-On", "Sideswipe"].map((t) => (
              <button
                key={t}
                onClick={() => {
                  setColType(t);
                  setAngle(t === "Rear-End" ? 0 : t === "T-Bone" ? 90 : t === "Head-On" ? 180 : 45);
                }}
                className={`py-1 rounded-lg text-[10px] font-mono border text-center transition-all cursor-pointer ${
                  colType === t
                    ? "bg-amber-600/15 border-amber-500/40 text-amber-400 font-semibold"
                    : "bg-slate-800/40 border-slate-800/80 hover:border-slate-700 text-slate-400"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scientific Force Metrics Dashboard */}
      <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800/50">
        <div className="flex flex-col items-center justify-center p-1 font-mono">
          <span className="text-[9px] text-slate-500 uppercase">Delta-V Load</span>
          <span className="text-xs font-semibold text-sky-400 font-sans">{deltaVClient.toFixed(1)} mph</span>
        </div>
        <span className="w-[1px] bg-slate-805/30 self-stretch my-1"></span>
        <div className="flex flex-col items-center justify-center p-1 font-mono">
          <span className="text-[9px] text-slate-500 uppercase">Kinetic Mass Ratio</span>
          <span className="text-xs font-semibold text-amber-500 font-sans">
            {(defWeight / clientWeight).toFixed(2)}x
          </span>
        </div>
        <span className="w-[1px] bg-slate-805/30 self-stretch my-1"></span>
        <div className="flex flex-col items-center justify-center p-1">
          <span className="text-[9px] text-slate-500 uppercase font-mono">Peak G-force</span>
          <div className="flex items-center gap-1">
            <Zap className={`w-3.5 h-3.5 ${gForceClient > 10 ? "text-rose-500" : "text-amber-500"}`} />
            <span className={`text-sm font-serif font-bold ${gForceClient > 10 ? "text-rose-400" : "text-amber-400"}`}>
              {gForceClient} Gs
            </span>
          </div>
        </div>
      </div>

      {/* Injury Causation Assessment Advice Box */}
      <div className={`p-4 rounded-xl border flex flex-col gap-2 ${risk.color}`}>
        <div className="flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-amber-550 flex-shrink-0" />
          <span className="text-[11px] font-bold tracking-wide uppercase font-mono">Mechanics of Injury Diagnosis</span>
        </div>
        <p className="text-xs leading-relaxed text-slate-200 font-semibold">{risk.label}</p>
        <div className="text-[10px] text-slate-500 mt-1 flex items-start gap-1 font-sans leading-relaxed">
          <Info className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
          <span>Note: Insurers frequently claim collisions under 5 Gs cannot trigger structural disc damage. Use these delta-V markers to argue crash impact forces beyond baseline biomechanical thresholds.</span>
        </div>
      </div>
    </div>
  );
}
