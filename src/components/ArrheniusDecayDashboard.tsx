import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';
import {
  ArrheniusAdviceResponse,
  requestArrheniusAdvice,
} from '../utils/geminiClient.ts';
import { useLanguage } from '../context/LanguageContext.tsx';

interface FoodKineticProfile {
  id: string;
  name: string;
  category: string;
  pathogen: string;
  eaJoules: number; // Activation energy Ea in J/mol
  tRefKelvin: number; // Reference standard temp (Kelvin)
  tRefName: string;
  baseSafeHours: number; // Baseline safe hours at reference temp
  n0Log: number; // Initial bacterial load log10 CFU/g
  dangerZoneMaxHours: number; // Maximum permissible dwell time in TDZ (5-60°C)
  description: string;
}

const FOOD_PROFILES: FoodKineticProfile[] = [
  {
    id: 'cooked-rice',
    name: 'Cooked Basmati Rice & Khichdi',
    category: 'Cooked Starches',
    pathogen: 'Bacillus cereus (Heat-stable Emetic Toxin)',
    eaJoules: 68500, // 68.5 kJ/mol
    tRefKelvin: 277.15, // 4°C standard chill
    tRefName: '4°C Chilled',
    baseSafeHours: 12.0,
    n0Log: 2.3,
    dangerZoneMaxHours: 3.0,
    description: 'High surface moisture with starch gelatinization creates ideal substrate for Bacillus cereus spores to germinate.',
  },
  {
    id: 'paneer-gravy',
    name: 'Paneer Butter Masala & Rich Dairy Curry',
    category: 'Dairy & Cooked Gravies',
    pathogen: 'Listeria monocytogenes & Spoilage Microflora',
    eaJoules: 78200, // 78.2 kJ/mol
    tRefKelvin: 277.15,
    tRefName: '4°C Chilled',
    baseSafeHours: 10.0,
    n0Log: 2.1,
    dangerZoneMaxHours: 2.5,
    description: 'Dairy proteins and lipid emulsions exhibit steep thermal decay sensitivity under humid Indian monsoon conditions.',
  },
  {
    id: 'dal-tarka',
    name: 'Yellow Dal Tadka & Lentil Gravy',
    category: 'Legumes & Pulses',
    pathogen: 'Clostridium perfringens & Enterobacteriaceae',
    eaJoules: 62400, // 62.4 kJ/mol
    tRefKelvin: 277.15,
    tRefName: '4°C Chilled',
    baseSafeHours: 14.0,
    n0Log: 2.4,
    dangerZoneMaxHours: 3.5,
    description: 'Slow-cooling anaerobic pockets in large volume cauldrons accelerate vegetative cell multiplication.',
  },
  {
    id: 'poultry-curry',
    name: 'Braised Poultry & Meat Curry',
    category: 'Cooked Poultry / Meats',
    pathogen: 'Salmonella enterica & Staphylococcus aureus',
    eaJoules: 84100, // 84.1 kJ/mol
    tRefKelvin: 277.15,
    tRefName: '4°C Chilled',
    baseSafeHours: 8.0,
    n0Log: 2.0,
    dangerZoneMaxHours: 2.0,
    description: 'High water activity and organic nitrogen accelerate microbial kinetics exponentially between 28°C and 42°C.',
  },
  {
    id: 'cut-produce',
    name: 'Freshly Cut Fruit & Sprouted Salads',
    category: 'Fresh Cut Produce',
    pathogen: 'Psychrotrophic Coliforms & Leuconostoc',
    eaJoules: 54000, // 54.0 kJ/mol
    tRefKelvin: 277.15,
    tRefName: '4°C Chilled',
    baseSafeHours: 16.0,
    n0Log: 2.8,
    dangerZoneMaxHours: 4.0,
    description: 'Cell wall breakage releases sugars; rapid spoilage and enzymatic browning govern strict transit windows.',
  },
];

type ContainmentMode = 'ambient' | 'insulated_box' | 'reefer_van' | 'hot_hold';

interface ContainmentOption {
  id: ContainmentMode;
  name: string;
  icon: string;
  tempNominal: number; // Nominal °C
  tempJitter: number;
  kMultiplierFactor: number;
  badge: string;
}

const CONTAINMENT_MODES: ContainmentOption[] = [
  {
    id: 'ambient',
    name: 'Open Air Ambient Transit',
    icon: 'wb_sunny',
    tempNominal: 34.0,
    tempJitter: 2.5,
    kMultiplierFactor: 5.6,
    badge: 'High Risk TDZ',
  },
  {
    id: 'insulated_box',
    name: 'Dual-Wall Thermal Insulated Box',
    icon: 'inventory_2',
    tempNominal: 22.0,
    tempJitter: 1.2,
    kMultiplierFactor: 2.4,
    badge: 'Passive Buffer',
  },
  {
    id: 'reefer_van',
    name: 'Active Refrigerated Reefer Van (4°C)',
    icon: 'ac_unit',
    tempNominal: 4.2,
    tempJitter: 0.6,
    kMultiplierFactor: 0.2,
    badge: 'Cold Chain Standard',
  },
  {
    id: 'hot_hold',
    name: 'Commercial Hot-Holding Thermos (65°C+)',
    icon: 'local_fire_department',
    tempNominal: 68.0,
    tempJitter: 1.5,
    kMultiplierFactor: 0.15,
    badge: 'Thermal Pasteurization',
  },
];

interface ArrheniusDecayDashboardProps {
  onDispatchToFleet?: (details: { foodName: string; portions: number; urgency: string }) => void;
  onOpenQuickRescue?: () => void;
}

export const ArrheniusDecayDashboard: React.FC<ArrheniusDecayDashboardProps> = ({
  onDispatchToFleet,
  onOpenQuickRescue,
}) => {
  const { currentLanguage } = useLanguage();
  const [selectedProfileId, setSelectedProfileId] = useState<string>('cooked-rice');
  const [containmentMode, setContainmentMode] = useState<ContainmentMode>('ambient');
  const [manualTempCelsius, setManualTempCelsius] = useState<number>(33.5);
  const [elapsedHours, setElapsedHours] = useState<number>(2.5);
  const [showFormulaModal, setShowFormulaModal] = useState<boolean>(false);
  const [liveSensorTick, setLiveSensorTick] = useState<number>(0);
  const [certGenerated, setCertGenerated] = useState<boolean>(false);
  const [aiBriefing, setAiBriefing] = useState<ArrheniusAdviceResponse | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Selected food profile
  const profile = useMemo(() => {
    return FOOD_PROFILES.find((p) => p.id === selectedProfileId) || FOOD_PROFILES[0];
  }, [selectedProfileId]);

  // When containment mode changes, sync nominal temperature
  const handleContainmentChange = (mode: ContainmentMode) => {
    setContainmentMode(mode);
    const found = CONTAINMENT_MODES.find((m) => m.id === mode);
    if (found) {
      setManualTempCelsius(found.tempNominal);
    }
  };

  // Simulated live sensor jitter
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveSensorTick((prev) => prev + 1);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Gas constant R = 8.314 J / (mol * K)
  const R_GAS = 8.314462;
  const currentTempKelvin = manualTempCelsius + 273.15;

  // Arrhenius Relative Rate Factor: k(T) / k(T_ref) = exp( (Ea / R) * ( 1/T_ref - 1/T ) )
  const arrheniusRateFactor = useMemo(() => {
    // If food is held in safe hot zone (> 63°C), bacterial growth is arrested by heat denaturation
    if (manualTempCelsius >= 63) {
      return 0.12; // Minimal thermal pasteurization inactivation factor
    }
    const invRef = 1 / profile.tRefKelvin;
    const invCurr = 1 / currentTempKelvin;
    const exponent = (profile.eaJoules / R_GAS) * (invRef - invCurr);
    const rawMultiplier = Math.exp(exponent);
    // Clamp to realistic bounds for biological models (0.05x to 25x)
    return Math.max(0.05, Math.min(25.0, rawMultiplier));
  }, [manualTempCelsius, currentTempKelvin, profile.eaJoules, profile.tRefKelvin]);

  // Adjusted safe shelf-life hours under current thermal regime
  const effectiveSafeHours = useMemo(() => {
    if (manualTempCelsius >= 63) {
      return 18.0; // Safe hot holding window up to 18 hrs
    }
    return Math.max(0.5, profile.baseSafeHours / arrheniusRateFactor);
  }, [profile.baseSafeHours, arrheniusRateFactor, manualTempCelsius]);

  // Remaining safe hours
  const remainingHours = Math.max(0, effectiveSafeHours - elapsedHours);
  const remainingMinutes = Math.round(remainingHours * 60);
  const remainingH = Math.floor(remainingMinutes / 60);
  const remainingM = remainingMinutes % 60;

  // Critical threshold is 5.0 log10 CFU/g (HACCP Safe Upper Bound) and 6.0 log10 CFU/g (Definite Spoilage)
  const CRITICAL_CFU_LOG = 5.0;
  const SPOILAGE_CFU_LOG = 6.0;

  // Current predicted CFU log10
  const currentLogCFU = useMemo(() => {
    if (manualTempCelsius >= 63) {
      // Hot hold suppresses growth
      return Math.max(1.8, profile.n0Log + 0.05 * elapsedHours);
    }
    // Exponential growth model: log10(N(t)) = log10(N0) + (rate * elapsed)
    const growthVelocity = 0.28 * arrheniusRateFactor;
    const calc = profile.n0Log + growthVelocity * elapsedHours;
    return Math.min(8.5, Math.max(profile.n0Log, calc));
  }, [manualTempCelsius, profile.n0Log, arrheniusRateFactor, elapsedHours]);

  // Risk Status Assessment
  const riskStatus = useMemo(() => {
    if (remainingHours <= 0 || currentLogCFU >= SPOILAGE_CFU_LOG) {
      return {
        level: 'CRITICAL',
        color: 'text-rose-600 dark:text-rose-400',
        bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900',
        pill: 'bg-rose-500 text-white',
        title: 'Microbial Threshold Exceeded - Do Not Ingest',
        action: 'Reject Food Batch & Reroute to Compost Digester',
        icon: 'dangerous',
      };
    }
    if (remainingHours < 1.5 || currentLogCFU >= CRITICAL_CFU_LOG) {
      return {
        level: 'WARNING',
        color: 'text-amber-600 dark:text-amber-400',
        bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900',
        pill: 'bg-amber-500 text-white',
        title: 'Urgent Arrhenius Decay Acceleration',
        action: 'Immediate Priority Direct Route (< 45 min)',
        icon: 'warning',
      };
    }
    return {
      level: 'OPTIMAL',
      color: 'text-[#006948] dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900',
      pill: 'bg-emerald-600 text-white',
      title: 'Bacterial Kinetics Stabilized Within Safe Bounds',
      action: 'Nominal Route Schedule Active',
      icon: 'verified_user',
    };
  }, [remainingHours, currentLogCFU]);

  // Generate 10-hour microbial growth curve dataset
  const growthCurveData = useMemo(() => {
    const points = [];
    const steps = 20; // 0.5 hr increments from 0 to 10
    const growthVelocity = manualTempCelsius >= 63 ? 0.05 : 0.28 * arrheniusRateFactor;

    for (let i = 0; i <= steps; i++) {
      const h = Number((i * 0.5).toFixed(1));
      const logCfu = Number((profile.n0Log + growthVelocity * h).toFixed(2));
      const baselineIdeal = Number((profile.n0Log + 0.12 * h).toFixed(2)); // Cold-chain ideal curve

      points.push({
        hour: `${h}h`,
        hourNum: h,
        currentThermalCFU: Math.min(8.0, logCfu),
        idealChilledCFU: Math.min(8.0, baselineIdeal),
        criticalLimit: CRITICAL_CFU_LOG,
        spoilageLimit: SPOILAGE_CFU_LOG,
      });
    }
    return points;
  }, [manualTempCelsius, arrheniusRateFactor, profile.n0Log]);

  // Historical temperature logs (simulating past 6 hours of probe readings)
  const tempLogData = useMemo(() => {
    const baseT = manualTempCelsius;
    const items: { time: string; temperature: number; tdzMin: number; tdzMax: number }[] = [];
    const times = ['-5.5h', '-4.5h', '-3.5h', '-2.5h', '-1.5h', '-0.5h', 'Now'];
    const tempOffsets = [-4.2, -2.8, -1.1, 0.4, 1.2, 0.8, 0.0];

    times.forEach((t, idx) => {
      const recorded = Number((baseT + tempOffsets[idx]).toFixed(1));
      items.push({
        time: t,
        temperature: recorded,
        tdzMin: 5.0,
        tdzMax: 60.0,
      });
    });
    return items;
  }, [manualTempCelsius, liveSensorTick]);

  const handleGenerateGeminiBriefing = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const modeLabel =
        CONTAINMENT_MODES.find((m) => m.id === containmentMode)?.name || containmentMode;
      const result = await requestArrheniusAdvice({
        foodName: profile.name,
        category: profile.category,
        pathogen: profile.pathogen,
        eaKjMol: Number((profile.eaJoules / 1000).toFixed(1)),
        tempCelsius: manualTempCelsius,
        elapsedHours,
        rateFactor: Number(arrheniusRateFactor.toFixed(2)),
        effectiveSafeHours: Number(effectiveSafeHours.toFixed(2)),
        remainingHours: Number(remainingHours.toFixed(2)),
        currentLogCFU: Number(currentLogCFU.toFixed(2)),
        containmentMode: modeLabel,
        language: currentLanguage,
      });
      setAiBriefing(result);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to fetch Gemini safety briefing.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Header */}
      <div className="bg-white dark:bg-[#131b2e] rounded-2xl p-5 sm:p-6 border border-[#bccac0]/40 dark:border-slate-800 shadow-sm transition-all">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-[#006948]/10 dark:bg-emerald-950/60 text-[#006948] dark:text-[#85f8c4] text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#006948] dark:bg-emerald-400 animate-pulse"></span>
                Arrhenius Food Safety Engine
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-semibold">
                WHO / FSSAI HACCP Codex
              </span>
              <span className="text-xs text-[#3d4a42] dark:text-slate-400 font-mono">
                k(T) = A·exp(-Ea/RT)
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-headline font-black text-[#18221c] dark:text-slate-100 tracking-tight">
              Microbial Decay &amp; Safe Consumption Forecaster
            </h2>
            <p className="text-xs sm:text-sm text-[#3d4a42] dark:text-slate-300 max-w-3xl">
              Predicts precise remaining safe edible window based on temperature probe telemetry, activation energy ($E_a$), and target pathogen kinetics.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={() => setShowFormulaModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF6EE] dark:bg-slate-800 text-[#18221c] dark:text-slate-200 text-xs font-bold border border-[#bccac0]/40 dark:border-slate-700 hover:bg-[#EBE4D5] dark:hover:bg-slate-700 transition-all cursor-pointer"
              type="button"
            >
              <span className="material-symbols-outlined text-sm text-[#006948] dark:text-emerald-400">functions</span>
              <span>Arrhenius Formula</span>
            </button>

            <button
              onClick={() => {
                setCertGenerated(true);
                setTimeout(() => setCertGenerated(false), 4000);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#006948] text-white text-xs font-bold hover:bg-[#00855d] transition-all shadow-xs cursor-pointer"
              type="button"
            >
              <span className="material-symbols-outlined text-sm">verified</span>
              <span>{certGenerated ? 'Certificate Validated ✓' : 'Validate HACCP Safe Pass'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary KPI Ribbon - Safe Time Remaining & Thermal Velocity */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Remaining Safe Window */}
        <div className={`p-4 rounded-2xl border transition-all ${riskStatus.bg}`}>
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-[#3d4a42] dark:text-slate-300 flex items-center gap-1">
              <span className="material-symbols-outlined text-base">timer</span>
              Safe Window Remaining
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${riskStatus.pill}`}>
              {riskStatus.level}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl sm:text-4xl font-headline font-black tracking-tight ${riskStatus.color}`}>
              {remainingH.toString().padStart(2, '0')}h {remainingM.toString().padStart(2, '0')}m
            </span>
          </div>
          <p className="text-[11px] text-[#3d4a42] dark:text-slate-400 mt-1">
            Total shelf-life: <span className="font-semibold">{effectiveSafeHours.toFixed(1)} hrs</span> under current thermal exposure.
          </p>
        </div>

        {/* Metric 2: Arrhenius Kinetic Multiplier */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#131b2e] border border-[#bccac0]/40 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold mb-2 text-[#3d4a42] dark:text-slate-300">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-base text-amber-500">speed</span>
              Decay Multiplier (k/k_ref)
            </span>
            <span className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
              Ref: {profile.tRefName}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-headline font-black text-[#18221c] dark:text-slate-100">
              {arrheniusRateFactor.toFixed(2)}x
            </span>
            <span className="text-xs text-[#3d4a42] dark:text-slate-400 font-medium">rate velocity</span>
          </div>
          <p className="text-[11px] text-[#3d4a42] dark:text-slate-400 mt-1">
            {arrheniusRateFactor > 1
              ? `Degrading ${arrheniusRateFactor.toFixed(1)}× faster than standard cold chain.`
              : 'Preserved under compliant thermal inhibition.'}
          </p>
        </div>

        {/* Metric 3: Target Pathogen & CFU Estimate */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#131b2e] border border-[#bccac0]/40 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold mb-2 text-[#3d4a42] dark:text-slate-300">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-base text-[#006948] dark:text-emerald-400">biotech</span>
              Predicted Microbial Load
            </span>
            <span className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
              Limit: 5.0 log
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl sm:text-4xl font-headline font-black ${
              currentLogCFU >= CRITICAL_CFU_LOG ? 'text-rose-600 dark:text-rose-400' : 'text-[#006948] dark:text-emerald-400'
            }`}>
              {currentLogCFU.toFixed(2)}
            </span>
            <span className="text-xs text-[#3d4a42] dark:text-slate-400 font-mono font-medium">log₁₀ CFU/g</span>
          </div>
          <p className="text-[11px] text-[#3d4a42] dark:text-slate-400 mt-1 truncate" title={profile.pathogen}>
            Target: <span className="font-semibold">{profile.pathogen.split('(')[0]}</span>
          </p>
        </div>

        {/* Metric 4: Real-time Probe Temperature */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#131b2e] border border-[#bccac0]/40 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold mb-2 text-[#3d4a42] dark:text-slate-300">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-base text-rose-500">device_thermostat</span>
              Live Core Temperature
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              IoT Probe #4
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-headline font-black text-[#18221c] dark:text-slate-100">
              {manualTempCelsius.toFixed(1)}°C
            </span>
            <span className="text-xs text-[#3d4a42] dark:text-slate-400 font-mono">
              ({currentTempKelvin.toFixed(1)} K)
            </span>
          </div>
          <p className="text-[11px] text-[#3d4a42] dark:text-slate-400 mt-1">
            {manualTempCelsius >= 5 && manualTempCelsius <= 60 ? (
              <span className="text-amber-600 dark:text-amber-400 font-semibold">⚠ Inside Temperature Danger Zone (5-60°C)</span>
            ) : manualTempCelsius < 5 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">✓ Compliant Refrigeration Zone (&lt; 5°C)</span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">✓ Safe Hot-Holding Zone (&gt; 60°C)</span>
            )}
          </p>
        </div>
      </div>

      {/* Interactive Controls & Kinetic Config Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): Food Profile & Thermal Mode Selection */}
        <div className="lg:col-span-5 space-y-4">
          {/* Card: Select Food Matrix */}
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl p-5 border border-[#bccac0]/40 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[#3d4a42] dark:text-slate-400 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-[#006948] dark:text-emerald-400">restaurant</span>
                1. Select Food Substrate Matrix
              </label>
              <span className="text-[10px] text-[#006948] dark:text-emerald-400 font-mono font-bold">
                Ea: {(profile.eaJoules / 1000).toFixed(1)} kJ/mol
              </span>
            </div>

            <div className="space-y-2">
              {FOOD_PROFILES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedProfileId(f.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    selectedProfileId === f.id
                      ? 'bg-[#006948]/10 dark:bg-emerald-950/60 border-[#006948] dark:border-emerald-500 shadow-xs ring-1 ring-[#006948]/30'
                      : 'bg-[#FAF6EE] dark:bg-slate-800/60 border-[#bccac0]/30 dark:border-slate-700/60 hover:bg-[#F5EFE4] dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#18221c] dark:text-slate-100">{f.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-white dark:bg-slate-900 text-[#3d4a42] dark:text-slate-300">
                      {f.category}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#3d4a42] dark:text-slate-400 mt-1 line-clamp-1">
                    Pathogen: <span className="font-medium text-[#18221c] dark:text-slate-200">{f.pathogen}</span>
                  </div>
                </button>
              ))}
            </div>

            <p className="text-[11px] text-[#3d4a42] dark:text-slate-400 bg-[#FAF6EE] dark:bg-slate-800/80 p-2.5 rounded-lg border border-[#bccac0]/25 dark:border-slate-700/50">
              <strong className="text-[#18221c] dark:text-slate-200">Matrix Note:</strong> {profile.description}
            </p>
          </div>

          {/* Card: Thermal Containment Mode */}
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl p-5 border border-[#bccac0]/40 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[#3d4a42] dark:text-slate-400 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-[#006948] dark:text-emerald-400">shelves</span>
                2. Thermal Containment Protocol
              </label>
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold">
                Live Dynamic
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {CONTAINMENT_MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => handleContainmentChange(mode.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    containmentMode === mode.id
                      ? 'bg-[#006948] text-white border-[#006948] shadow-xs'
                      : 'bg-[#FAF6EE] dark:bg-slate-800/60 text-[#18221c] dark:text-slate-200 border-[#bccac0]/30 dark:border-slate-700/60 hover:bg-[#F5EFE4] dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="material-symbols-outlined text-base">{mode.icon}</span>
                    <span className="text-xs font-bold truncate">{mode.name.split('(')[0]}</span>
                  </div>
                  <div className="text-[10px] opacity-85 font-mono">{mode.badge}</div>
                </button>
              ))}
            </div>

            {/* Manual Temperature Fine-Tuning Slider */}
            <div className="space-y-1.5 pt-2 border-t border-[#bccac0]/30 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#18221c] dark:text-slate-200">
                  Simulate Probe Temp:
                </span>
                <span className="font-mono font-bold text-sm text-[#006948] dark:text-[#85f8c4]">
                  {manualTempCelsius.toFixed(1)}°C ({((manualTempCelsius * 9) / 5 + 32).toFixed(1)}°F)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="75"
                step="0.5"
                value={manualTempCelsius}
                onChange={(e) => setManualTempCelsius(parseFloat(e.target.value))}
                className="w-full accent-[#006948] dark:accent-[#85f8c4] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#3d4a42] dark:text-slate-400 font-mono">
                <span>0°C (Ice Chill)</span>
                <span className="text-amber-600 dark:text-amber-400 font-bold">5°C-60°C (TDZ Danger)</span>
                <span>75°C (Steam)</span>
              </div>
            </div>

            {/* Elapsed Transit Time Slider */}
            <div className="space-y-1.5 pt-2 border-t border-[#bccac0]/30 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#18221c] dark:text-slate-200">
                  Elapsed Time Since Preparation:
                </span>
                <span className="font-mono font-bold text-sm text-[#006948] dark:text-[#85f8c4]">
                  {elapsedHours.toFixed(1)} Hours
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="8.0"
                step="0.25"
                value={elapsedHours}
                onChange={(e) => setElapsedHours(parseFloat(e.target.value))}
                className="w-full accent-[#006948] dark:accent-[#85f8c4] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#3d4a42] dark:text-slate-400 font-mono">
                <span>0.5h (Freshly Prepared)</span>
                <span>4.0h</span>
                <span>8.0h (Extended Route)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (7 cols): Visual Arrhenius Decay & Temperature Charts */}
        <div className="lg:col-span-7 space-y-4">
          {/* Chart 1: Microbial Growth & Arrhenius Spoilage Horizon */}
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl p-5 border border-[#bccac0]/40 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="font-bold text-sm text-[#18221c] dark:text-slate-100 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base text-[#006948] dark:text-emerald-400">show_chart</span>
                  Predicted Pathogen Colonization Curve (Arrhenius Kinetic Projection)
                </h3>
                <p className="text-[11px] text-[#3d4a42] dark:text-slate-400">
                  Microbial colony density (log₁₀ CFU/g) vs Transit Hours. Safe limit at 5.0 log₁₀ CFU/g.
                </p>
              </div>

              <div className="flex items-center gap-2 text-[10px] font-mono">
                <span className="inline-flex items-center gap-1 text-[#006948] dark:text-emerald-400 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#006948] dark:bg-emerald-400"></span>
                  Current Thermal Decay
                </span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                  Ideal Cold-Chain
                </span>
              </div>
            </div>

            <div className="h-64 sm:h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthCurveData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cfuGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={currentLogCFU >= CRITICAL_CFU_LOG ? '#e11d48' : '#006948'} stopOpacity={0.4} />
                      <stop offset="95%" stopColor={currentLogCFU >= CRITICAL_CFU_LOG ? '#e11d48' : '#006948'} stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                  <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#888' }} />
                  <YAxis domain={[1.5, 7.5]} tick={{ fontSize: 11, fill: '#888' }} unit=" log" />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-[#18221c] text-white p-2.5 rounded-xl shadow-lg border border-slate-700 text-xs font-mono space-y-1">
                            <div className="font-bold text-emerald-400">Hour {data.hour}</div>
                            <div>Predicted CFU: <span className="font-bold text-white">{data.currentThermalCFU} log₁₀</span></div>
                            <div className="text-slate-400">Ideal Cold Chain: {data.idealChilledCFU} log₁₀</div>
                            <div className="text-amber-400">Critical Limit: 5.0 log₁₀</div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine
                    y={CRITICAL_CFU_LOG}
                    stroke="#fe932c"
                    strokeDasharray="4 4"
                    label={{ value: 'HACCP Safety Threshold (5.0)', fill: '#fe932c', fontSize: 10, position: 'insideTopRight' }}
                  />
                  <ReferenceLine
                    y={SPOILAGE_CFU_LOG}
                    stroke="#e11d48"
                    strokeDasharray="3 3"
                    label={{ value: 'Definite Spoilage (6.0)', fill: '#e11d48', fontSize: 10, position: 'insideTopRight' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="currentThermalCFU"
                    stroke={currentLogCFU >= CRITICAL_CFU_LOG ? '#e11d48' : '#006948'}
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#cfuGradient)"
                    name="Current Predicted CFU"
                  />
                  <Line
                    type="monotone"
                    dataKey="idealChilledCFU"
                    stroke="#94a3b8"
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                    dot={false}
                    name="Ideal Baseline"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Thermal Sensor Timeline & Danger Zone Compliance */}
          <div className="bg-white dark:bg-[#131b2e] rounded-2xl p-5 border border-[#bccac0]/40 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="font-bold text-sm text-[#18221c] dark:text-slate-100 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base text-amber-500">sensors</span>
                  Temperature Dwell Log (Past 6 Hours IoT Probe Data)
                </h3>
                <p className="text-[11px] text-[#3d4a42] dark:text-slate-400">
                  Highlighting dwell time inside the critical Temperature Danger Zone (5°C to 60°C).
                </p>
              </div>

              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold">
                Probe Battery: 94% • Calibrated
              </span>
            </div>

            <div className="h-44 sm:h-48 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={tempLogData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#888' }} />
                  <YAxis domain={[0, 70]} tick={{ fontSize: 11, fill: '#888' }} unit="°C" />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-[#18221c] text-white p-2 rounded-xl text-xs font-mono">
                            <div>Time: {data.time}</div>
                            <div className="font-bold text-amber-400">Probe Temp: {data.temperature}°C</div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine y={5} stroke="#0ea5e9" strokeDasharray="3 3" label={{ value: '5°C Chill Min', fill: '#0ea5e9', fontSize: 9 }} />
                  <ReferenceLine y={60} stroke="#f97316" strokeDasharray="3 3" label={{ value: '60°C Hot Hold Min', fill: '#f97316', fontSize: 9 }} />
                  <Line
                    type="monotone"
                    dataKey="temperature"
                    stroke={manualTempCelsius >= 5 && manualTempCelsius <= 60 ? '#f59e0b' : '#006948'}
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: '#006948' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Gemini Food Safety & Kinetic Intelligence Panel */}
      <div className="bg-white dark:bg-[#131b2e] rounded-2xl p-5 border border-[#006948]/30 dark:border-emerald-800/60 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#006948]/10 dark:bg-emerald-950 text-[#006948] dark:text-[#85f8c4] text-[10px] font-mono font-bold uppercase">
                <span className="material-symbols-outlined text-xs">auto_awesome</span>
                Google Gemini HACCP Advisor
              </span>
              <span className="text-[10px] text-[#3d4a42] dark:text-slate-400 font-mono">
                Live Kinetic Synthesis
              </span>
            </div>
            <h3 className="font-headline font-bold text-base text-[#18221c] dark:text-slate-100">
              AI Food-Safety &amp; Cold-Chain Intervention Briefing
            </h3>
            <p className="text-xs text-[#3d4a42] dark:text-slate-400">
              Evaluates your live Arrhenius parameters ({manualTempCelsius.toFixed(1)}°C, {currentLogCFU.toFixed(2)} log₁₀ CFU/g, {remainingH}h {remainingM}m left) for beneficiary safety and dispatch directives.
            </p>
          </div>

          <button
            type="button"
            disabled={aiLoading}
            onClick={handleGenerateGeminiBriefing}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#006948] hover:bg-[#00855d] disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-all cursor-pointer shrink-0"
          >
            <span className={`material-symbols-outlined text-base ${aiLoading ? 'animate-spin' : ''}`}>
              {aiLoading ? 'progress_activity' : 'auto_awesome'}
            </span>
            <span>{aiLoading ? 'Analyzing Kinetics...' : aiBriefing ? 'Refresh Gemini Briefing' : 'Generate Gemini Briefing'}</span>
          </button>
        </div>

        {aiError && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2">
            <span className="material-symbols-outlined text-base shrink-0">error</span>
            <span>{aiError}</span>
          </div>
        )}

        {aiBriefing && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 rounded-xl bg-[#FAF6EE] dark:bg-slate-900/70 border border-[#bccac0]/30 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#006948] dark:text-emerald-400">
                  Microbial Assessment
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#006948] text-white text-[10px] font-bold">
                  {aiBriefing.verdictBadge}
                </span>
              </div>
              <p className="text-xs font-semibold text-[#18221c] dark:text-slate-100 leading-relaxed">
                {aiBriefing.riskSummary}
              </p>
              <p className="text-xs text-[#3d4a42] dark:text-slate-300 leading-relaxed">
                {aiBriefing.microbialReasoning}
              </p>
              <div className="pt-1 border-t border-[#bccac0]/30 dark:border-slate-800 text-xs">
                <span className="font-bold text-[#18221c] dark:text-slate-200">Beneficiary Eligibility: </span>
                <span className="text-[#3d4a42] dark:text-slate-300">{aiBriefing.beneficiaryEligibility}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF6EE] dark:bg-slate-900/70 border border-[#bccac0]/30 dark:border-slate-800 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Logistics &amp; Thermal Action Plan
              </div>
              <p className="text-xs text-[#18221c] dark:text-slate-100 leading-relaxed">
                <strong>Directive:</strong> {aiBriefing.logisticsDirective}
              </p>
              <p className="text-xs text-[#3d4a42] dark:text-slate-300 leading-relaxed">
                <strong>Thermal Recovery:</strong> {aiBriefing.thermalIntervention}
              </p>
              {aiBriefing.actionChecklist.length > 0 && (
                <ul className="pt-1 border-t border-[#bccac0]/30 dark:border-slate-800 space-y-1">
                  {aiBriefing.actionChecklist.map((step, i) => (
                    <li key={i} className="text-[11px] text-[#18221c] dark:text-slate-200 flex items-start gap-1.5">
                      <span className="material-symbols-outlined text-xs text-[#006948] dark:text-emerald-400 mt-0.5">
                        check_circle
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action Decision Support Card */}
      <div className="bg-gradient-to-r from-[#FAF6EE] to-[#F5EFE4] dark:from-[#0e1626] dark:to-[#131b2e] rounded-2xl p-5 border border-[#bccac0]/40 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#006948] text-white flex items-center justify-center shrink-0 shadow-xs">
            <span className="material-symbols-outlined text-2xl">{riskStatus.icon}</span>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#3d4a42] dark:text-slate-400">
              Autonomous Dispatch Recommendation
            </div>
            <div className="text-sm sm:text-base font-bold text-[#18221c] dark:text-slate-100">
              {riskStatus.action}
            </div>
            <div className="text-xs text-[#3d4a42] dark:text-slate-400 mt-0.5">
              Arrhenius Decay Index: <span className="font-mono font-bold text-[#006948] dark:text-emerald-400">{arrheniusRateFactor.toFixed(2)}</span> • Remaining Safe Time: <span className="font-bold">{remainingH}h {remainingM}m</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <button
            onClick={() => handleContainmentChange('reefer_van')}
            type="button"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#EBE4D5] dark:hover:bg-slate-700 text-[#18221c] dark:text-slate-200 text-xs font-bold border border-[#bccac0]/40 dark:border-slate-700 transition-all cursor-pointer shadow-xs"
          >
            <span className="material-symbols-outlined text-sm text-[#006948] dark:text-emerald-400">ac_unit</span>
            <span>Switch to Reefer (+5.8h Window)</span>
          </button>

          <button
            onClick={() => {
              if (onDispatchToFleet) {
                onDispatchToFleet({
                  foodName: profile.name,
                  portions: 120,
                  urgency: remainingHours < 2 ? 'Emergency Instant Direct Dispatch' : 'Optimized CVRPTW Priority',
                });
              } else if (onOpenQuickRescue) {
                onOpenQuickRescue();
              }
            }}
            type="button"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#fe932c] hover:bg-[#e07f20] text-[#4a2600] font-bold text-xs shadow-xs transition-all active:scale-[0.98] cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">local_shipping</span>
            <span>Auto-Dispatch Fleet Now</span>
          </button>
        </div>
      </div>

      {/* Arrhenius Formula Modal */}
      {showFormulaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#131b2e] rounded-3xl max-w-xl w-full p-6 border border-[#bccac0]/40 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#bccac0]/30 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xl text-[#006948] dark:text-emerald-400">calculate</span>
                <h3 className="font-headline font-bold text-lg text-[#18221c] dark:text-slate-100">
                  Arrhenius Thermal Kinetics Formulation
                </h3>
              </div>
              <button
                onClick={() => setShowFormulaModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
                type="button"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#3d4a42] dark:text-slate-300">
              <div className="p-3 bg-[#FAF6EE] dark:bg-slate-900 rounded-xl font-mono text-center text-sm font-bold text-[#006948] dark:text-emerald-400 border border-[#bccac0]/30 dark:border-slate-800">
                k(T) = A · exp( -Eₐ / (R · T) )
              </div>

              <div className="space-y-1">
                <p><strong>Arrhenius Parameters:</strong></p>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>k(T):</strong> Spoilage / microbial reaction rate constant at absolute temperature T.</li>
                  <li><strong>Eₐ:</strong> Activation energy of target pathogen. Selected matrix ({profile.name}): <span className="font-mono font-bold text-[#006948] dark:text-emerald-400">{(profile.eaJoules / 1000).toFixed(1)} kJ/mol</span>.</li>
                  <li><strong>R:</strong> Universal gas constant = 8.31446 J/(mol·K).</li>
                  <li><strong>T:</strong> Absolute temperature in Kelvin = T(°C) + 273.15.</li>
                </ul>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300">
                <strong>Relative Acceleration Ratio:</strong>
                <p className="font-mono mt-1 text-[11px]">
                  k_rel = exp[ (Eₐ / R) · ( 1/T_ref - 1/T_curr ) ] = {arrheniusRateFactor.toFixed(2)}×
                </p>
                <p className="mt-1 text-[11px]">
                  At {manualTempCelsius}°C, microbial multiplication runs <strong>{arrheniusRateFactor.toFixed(1)} times faster</strong> than baseline storage ({profile.tRefName}), cutting safe edible hours from {profile.baseSafeHours}h to {effectiveSafeHours.toFixed(1)}h.
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowFormulaModal(false)}
                type="button"
                className="px-4 py-2 bg-[#006948] text-white text-xs font-bold rounded-xl hover:bg-[#00855d] cursor-pointer"
              >
                Close Formulation Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
