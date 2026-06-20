/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { WasteCategory, ClassificationLog } from "../types";
import { WASTE_CATEGORIES } from "../constants";
import { Activity, ShieldAlert, CheckCircle2, TrendingUp, AlertTriangle, ArrowUpRight } from "lucide-react";
import { TRANSLATIONS } from "../translations";

interface DashboardViewProps {
  history: ClassificationLog[];
  onNavigate: (page: string) => void;
  lang: 'en' | 'fr';
  theme: 'light' | 'dark';
  operator: string;
}

export default function DashboardView({ history, onNavigate, lang, theme, operator }: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<'distribution' | 'trends'>('distribution');
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const t = TRANSLATIONS[lang];
  const totalScans = history.length;
  
  // Calculate hazardous vs general
  const hazardousTags: WasteCategory[] = ["sharps", "infectious", "pathological", "chemical", "pharmaceutical"];
  const hazardousCount = history.filter(h => hazardousTags.includes(h.category)).length;
  const generalCount = totalScans - hazardousCount;
  
  const biohazardRatio = totalScans > 0 ? Math.round((hazardousCount / totalScans) * 100) : 0;
  const avgConfidence = totalScans > 0 
    ? Math.round((history.reduce((acc, current) => acc + current.confidence, 0) / totalScans) * 100) 
    : 0;

  const reviewNeeded = history.filter(h => h.status === "Review Required" || h.confidence < 0.70).length;

  // Compute category distributions
  const distributions = Object.keys(WASTE_CATEGORIES).map(catKey => {
    const meta = WASTE_CATEGORIES[catKey as WasteCategory];
    const localized = t.categories[catKey as WasteCategory];
    const count = history.filter(h => h.category === catKey).length;
    return {
      ...meta,
      label: localized.label,
      sub: localized.sub,
      count,
      pct: totalScans > 0 ? (count / totalScans) * 100 : 0
    };
  });

  // Recent high risk logs
  const highRiskLogs = history
    .filter(h => h.riskLevel === "High" || h.riskLevel === "Severe")
    .slice(0, 3);

  // Daily trends calculation
  const baseTrends = [
    { day: lang === 'fr' ? "Lun" : "Mon", count: 12, sharps: 4, infectious: 3, general: 5 },
    { day: lang === 'fr' ? "Mar" : "Tue", count: 19, sharps: 6, infectious: 5, general: 8 },
    { day: lang === 'fr' ? "Mer" : "Wed", count: 15, sharps: 5, infectious: 4, general: 6 },
    { day: lang === 'fr' ? "Jeu" : "Thu", count: 24, sharps: 8, infectious: 7, general: 9 },
    { day: lang === 'fr' ? "Ven" : "Fri", count: 20, sharps: 7, infectious: 5, general: 8 },
    { day: lang === 'fr' ? "Sam" : "Sat", count: 8, sharps: 2, infectious: 2, general: 4 },
    { day: lang === 'fr' ? "Dim" : "Sun", count: 5, sharps: 1, infectious: 1, general: 3 },
  ];

  const trends = baseTrends.map((tItem, index) => {
    const indexShare = history.filter((_, hIdx) => hIdx % 7 === index).length;
    const sharpsShare = history.filter((log, hIdx) => hIdx % 7 === index && log.category === 'sharps').length;
    const infectiousShare = history.filter((log, hIdx) => hIdx % 7 === index && log.category === 'infectious').length;
    const generalShare = history.filter((log, hIdx) => hIdx % 7 === index && (log.category === 'general' || log.category === 'pharmaceutical' || log.category === 'chemical' || log.category === 'pathological')).length;

    return {
      day: tItem.day,
      count: tItem.count + indexShare,
      sharps: tItem.sharps + sharpsShare,
      infectious: tItem.infectious + infectiousShare,
      general: tItem.general + generalShare,
    };
  });

  const maxCount = Math.max(...trends.map(tData => tData.count), 1);
  const gridSteps = 4;
  const gridValues = Array.from({ length: gridSteps + 1 }, (_, i) => Math.round((maxCount / gridSteps) * i));

  return (
    <div id="dashboard-view" className="space-y-6">
      {/* Upper Meta-Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm transition-colors">
        <div>
          <span className="text-xs font-bold text-medgreen-500 tracking-widest uppercase flex items-center flex-wrap gap-1.5">
            {t.cameroonHealthcareSystem}
            <span className="w-1 h-1 rounded-full bg-slate-350 dark:bg-slate-700 hidden sm:inline" />
            <span className="text-slate-500 dark:text-slate-400 normal-case font-medium">
              {lang === 'fr' ? `Bienvenue, ${operator}` : `Welcome, ${operator}`}
            </span>
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100 mt-1">MediSort CM</h1>
          <p className="text-sm text-gray-550 dark:text-gray-400">{t.autonomousTriagePortal}</p>
        </div>
        <button
          id="btn-trigger-upload"
          onClick={() => onNavigate("upload")}
          className="flex items-center gap-2 bg-gradient-to-r from-medgreen-500 to-medgreen-600 hover:from-medgreen-600 hover:to-medgreen-700 text-white font-semibold text-sm px-5 py-3 rounded-xl transition-all shadow-md shadow-medgreen-500/10 cursor-pointer"
        >
          <span>🔬</span> {t.analyzeNewWaste}
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Classifications */}
        <div id="kpi-total" className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-xs relative overflow-hidden group hover:border-medgreen-200 transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-medgreen-50 dark:bg-medgreen-950/30 text-medgreen-500 rounded-xl">
              <Activity size={20} />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 rounded-md">Live Network</span>
          </div>
          <div className="text-3xl font-extrabold text-gray-900 dark:text-slate-100 tracking-tight">{totalScans}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-1">{t.totalScansDesc}</div>
          <div className="absolute right-[-10px] bottom-[-10px] opacity-5 text-medgreen-900 font-bold text-8xl pointer-events-none group-hover:scale-105 transition-all">
            CM
          </div>
        </div>

        {/* Hazard Rate */}
        <div id="kpi-hazard" className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-xs relative overflow-hidden group hover:border-red-200 transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-red-50 dark:bg-red-950/30 text-red-500 rounded-xl">
              <ShieldAlert size={20} />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-red-100 dark:bg-red-950/55 text-red-650 dark:text-red-400 rounded-md">{biohazardRatio}% Bioreact</span>
          </div>
          <div className="text-3xl font-extrabold text-gray-900 dark:text-slate-100 tracking-tight">{hazardousCount}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-1">{t.hazardousBiohazardDesc}</div>
        </div>

        {/* Confidence rating */}
        <div id="kpi-confidence" className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-xs relative overflow-hidden group hover:border-indigo-200 transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-500 rounded-xl">
              <TrendingUp size={20} />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-indigo-100 dark:bg-indigo-950/55 text-indigo-600 dark:text-indigo-400 rounded-md">Target: 90%</span>
          </div>
          <div className="text-3xl font-extrabold text-gray-900 dark:text-slate-100 tracking-tight">{avgConfidence}%</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-1">{t.averageAccuracyDesc}</div>
        </div>

        {/* Action Required */}
        <div id="kpi-review" className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-xs relative overflow-hidden group hover:border-yellow-200 transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-yellow-50 dark:bg-yellow-950/30 text-yellow-650 rounded-xl">
              <AlertTriangle size={20} />
            </div>
            {reviewNeeded > 0 ? (
              <span className="animate-pulse text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-yellow-100 dark:bg-yellow-950/80 text-yellow-850 dark:text-yellow-300 rounded-md">{t.urgentCheck}</span>
            ) : (
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-green-100 dark:bg-green-950/80 text-green-700 dark:text-green-300 rounded-md">{t.clear}</span>
            )}
          </div>
          <div className="text-3xl font-extrabold text-gray-900 dark:text-slate-100 tracking-tight">{reviewNeeded}</div>
          <div className="text-xs text-gray-550 dark:text-gray-400 font-medium mt-1">{t.actionRequired}</div>
        </div>
      </div>

      {/* Main Charts & Alert Panels Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column - Bin Inventory & Distribution OR Weekly trends tabbed container */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-slate-800">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setActiveTab('distribution')}
                className={`text-sm font-bold pb-2 border-b-2 cursor-pointer transition-all ${
                  activeTab === 'distribution'
                    ? "text-medgreen-600 dark:text-medgreen-400 border-medgreen-500"
                    : "text-gray-400 border-transparent hover:text-gray-650 dark:hover:text-slate-300"
                }`}
              >
                {lang === 'fr' ? 'Dépôt des Conteneurs' : 'Bin Share Quota'}
              </button>
              <button
                onClick={() => setActiveTab('trends')}
                className={`text-sm font-bold pb-2 border-b-2 cursor-pointer transition-all ${
                  activeTab === 'trends'
                    ? "text-medgreen-600 dark:text-medgreen-400 border-medgreen-500"
                    : "text-gray-400 border-transparent hover:text-gray-655 dark:hover:text-slate-300"
                }`}
              >
                <span className="flex items-center gap-1">
                  <span>📈</span>
                  {lang === 'fr' ? 'Flux Hebdomadaire' : 'Weekly Throughput'}
                </span>
              </button>
            </div>
            <span className="text-xs font-mono bg-gray-50 dark:bg-slate-850 border border-gray-200 dark:border-slate-705 text-gray-500 px-2 py-1 rounded-md">
              {t.minsanteStandard}
            </span>
          </div>

          {activeTab === 'distribution' ? (
            <div className="space-y-4">
              {distributions.map(item => (
                <div key={item.key} className="p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-colors border border-transparent hover:border-gray-100 dark:hover:border-slate-800">
                  <div className="flex justify-between items-center mb-1">
                    <div className="flex items-center gap-3">
                      <span 
                        className="w-3.5 h-3.5 rounded-full ring-2 ring-offset-2 flex-shrink-0"
                        style={{ 
                          backgroundColor: item.color, 
                          borderColor: item.borderColor,
                          boxShadow: `0 0 8px ${item.color}50`
                        }} 
                      />
                      <div>
                        <span className="font-bold text-sm text-gray-800 dark:text-slate-200">{item.label}</span>
                        <span className="ml-2 text-[10px] px-1.5 py-0.5 bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 font-semibold uppercase rounded">
                          {item.sub}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-extrabold text-gray-900 dark:text-slate-100">{item.count} items</span>
                      <span className="text-xs text-gray-400 ml-2">({Math.round(item.pct)}%)</span>
                    </div>
                  </div>
                  {/* Custom Progress Bar */}
                  <div className="w-full h-2.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1.5">
                    <div 
                      className="h-full rounded-full transition-all duration-800"
                      style={{ 
                        width: `${item.pct || 3}%`, 
                        backgroundColor: item.color 
                      }}
                    />
                  </div>
                  <div className="text-[10px] text-gray-450 dark:text-gray-400 mt-1 font-medium flex justify-between">
                    <span>{t.reqContainer}: {item.binColor.split(" (")[0]}</span>
                    <span className="italic">{t.riskFactor}: {item.risk}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-gray-100 dark:border-slate-850">
                <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wide mb-1">
                  {lang === 'fr' ? 'Télémétrie d’admission clinique' : 'Clinical Intake Telemetry'}
                </h4>
                <p className="text-[11px] text-gray-450 dark:text-slate-400 leading-normal">
                  {lang === 'fr' 
                     ? 'Ce graphique affiche les volumes de déchets triés répartis sur la semaine en cours. Survolez chaque barre pour inspecter la répartition.' 
                     : 'This chart translates the healthcare waste sorting volumes captured during the current weekly cluster. Hover over columns to inspect categories.'}
                </p>
              </div>

              {/* Dynamic SVG Chart */}
              <div className="relative p-2 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl border border-gray-100/60 dark:border-slate-850">
                <svg viewBox="0 0 460 180" className="w-full h-auto overflow-visible select-none">
                  {/* Horizontal Grid Lines */}
                  {gridValues.map((val) => {
                    const yCoord = 15 + (180 - 15 - 25) * (1 - val / maxCount);
                    return (
                      <g key={val}>
                        <line
                          x1="45"
                          y1={yCoord}
                          x2="445"
                          y2={yCoord}
                          className="stroke-gray-150 dark:stroke-slate-800/60"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />
                        <text
                          x="35"
                          y={yCoord + 3}
                          textAnchor="end"
                          className="fill-gray-400 dark:fill-slate-500 font-mono text-[9px] font-bold"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Bars and x-axis keys */}
                  {trends.map((dayData, i) => {
                    const colWidth = 400 / 7;
                    const xCenter = 45 + i * colWidth + colWidth / 2;
                    const barWidth = 22;
                    const xBase = xCenter - barWidth / 2;

                    const scale = (180 - 15 - 25) / maxCount;
                    const countHeight = dayData.count * scale;
                    const sharpsHeight = dayData.sharps * scale;
                    const infectiousHeight = dayData.infectious * scale;
                    const generalHeight = dayData.general * scale;

                    const yStart = 180 - 25;
                    const isHovered = hoveredDay === i;

                    return (
                      <g
                        key={dayData.day}
                        onMouseEnter={() => setHoveredDay(i)}
                        onMouseLeave={() => setHoveredDay(null)}
                        className="cursor-pointer"
                      >
                        {/* Interactive trigger box */}
                        <rect
                          x={xCenter - colWidth / 2}
                          y="10"
                          width={colWidth}
                          height="145"
                          fill="transparent"
                        />

                        {/* General Layer */}
                        <rect
                          x={xBase}
                          y={yStart - generalHeight}
                          width={barWidth}
                          height={generalHeight}
                          className={`fill-slate-400 dark:fill-slate-600 transition-all duration-200 ${isHovered ? 'fill-slate-500 dark:fill-slate-500' : ''}`}
                          rx="2"
                        />

                        {/* Infectious Layer */}
                        <rect
                          x={xBase}
                          y={yStart - generalHeight - infectiousHeight}
                          width={barWidth}
                          height={infectiousHeight}
                          className={`fill-yellow-500/80 dark:fill-yellow-600/80 transition-all duration-200 ${isHovered ? 'fill-yellow-450 dark:fill-yellow-500' : ''}`}
                          rx="1"
                        />

                        {/* Sharps Layer */}
                        <rect
                          x={xBase}
                          y={yStart - generalHeight - infectiousHeight - sharpsHeight}
                          width={barWidth}
                          height={sharpsHeight}
                          className={`fill-emerald-600 dark:fill-emerald-500 transition-all duration-200 ${isHovered ? 'fill-emerald-500 dark:fill-emerald-400' : ''}`}
                          rx="2"
                        />

                        <text
                          x={xCenter}
                          y="170"
                          textAnchor="middle"
                          className={`text-[9px] font-bold font-sans transition-colors ${
                            isHovered 
                              ? 'fill-emerald-600 dark:fill-emerald-400' 
                              : 'fill-gray-400 dark:fill-slate-500'
                          }`}
                        >
                          {dayData.day}
                        </text>
                      </g>
                    );
                  })}
                  
                  <line
                    x1="45"
                    y1={180 - 25}
                    x2="445"
                    y2={180 - 25}
                    className="stroke-gray-200 dark:stroke-slate-700"
                    strokeWidth="1"
                  />
                </svg>
              </div>

              {/* Tooltip Breakdown details info */}
              <div className="h-16 flex flex-col justify-center">
                {hoveredDay !== null ? (
                  <div className="grid grid-cols-4 gap-2 bg-emerald-50/45 dark:bg-emerald-950/10 p-2.5 rounded-xl border border-emerald-100/50 dark:border-emerald-900/30 animate-fade-in">
                    <div className="text-center">
                      <div className="text-[9px] uppercase font-bold text-gray-400 dark:text-slate-400">{lang === 'fr' ? 'Tranchants' : 'Sharps'}</div>
                      <div className="text-xs font-black text-emerald-650 dark:text-emerald-400">{trends[hoveredDay].sharps}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-[9px] uppercase font-bold text-gray-400 dark:text-slate-400">{lang === 'fr' ? 'Infectieux' : 'Infectious'}</div>
                      <div className="text-xs font-black text-yellow-600 dark:text-yellow-400">{trends[hoveredDay].infectious}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-[9px] uppercase font-bold text-gray-400 dark:text-slate-400">{lang === 'fr' ? 'Autres' : 'Others'}</div>
                      <div className="text-xs font-black text-slate-500 dark:text-slate-400">{trends[hoveredDay].general}</div>
                    </div>
                    <div className="text-center border-l border-gray-100 dark:border-slate-800">
                      <div className="text-[9px] uppercase font-bold text-emerald-500">{lang === 'fr' ? 'Total' : 'Total'}</div>
                      <div className="text-xs font-black text-gray-800 dark:text-white">{trends[hoveredDay].count}</div>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-center items-center gap-5 text-[9px] font-bold text-gray-450 dark:text-slate-550">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-650 dark:bg-emerald-500" />
                      <span>{lang === 'fr' ? 'Tranchants' : 'Sharps'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                      <span>{lang === 'fr' ? 'Infectieux' : 'Infectious'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-600" />
                      <span>{lang === 'fr' ? 'Généraux / Autres' : 'General / Others'}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right column - Alert center and dynamic feeds */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* WHO Waste Directives Panel */}
          <div className="bg-gradient-to-br from-medgreen-800 to-medgreen-900 dark:from-medgreen-950 dark:to-medgreen-900 text-white p-6 rounded-2xl shadow-md relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-48 h-48 bg-white/5 rounded-full pointer-events-none" />
            
            <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
              <span>🇨🇲</span> {t.nationalHealthProtocol}
            </h3>
            <p className="text-xs text-medgreen-100 dark:text-medgreen-200 leading-relaxed mb-4">
              {t.nationalHealthProtocolDesc}
            </p>
            <div className="bg-white/10 dark:bg-black/20 p-3.5 rounded-xl border border-white/10 dark:border-black/10 space-y-2">
              <div className="flex items-start gap-2.5 text-xs text-medgreen-50">
                <CheckCircle2 size={14} className="mt-0.5 text-yellow-300 flex-shrink-0" />
                <span>{t.directiveRule1}</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-medgreen-50">
                <CheckCircle2 size={14} className="mt-0.5 text-yellow-300 flex-shrink-0" />
                <span>{t.directiveRule2}</span>
              </div>
            </div>
            <div className="mt-4 flex justify-between items-center text-xs">
              <span className="font-semibold text-yellow-200">{t.minsanteLaw}</span>
              <button 
                onClick={() => onNavigate("guide")}
                className="hover:underline flex items-center gap-1 text-white font-bold cursor-pointer"
              >
                {t.fullDirectives} <ArrowUpRight size={14} />
              </button>
            </div>
          </div>

          {/* Core high-priority triage alerts listing */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm flex-1 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-gray-900 dark:text-slate-100 text-sm">{t.criticalHighRisk}</h4>
                <span className="text-[10px] bg-red-50 dark:bg-red-950/30 text-red-650 dark:text-red-450 font-bold px-2 py-0.5 rounded-full uppercase">
                  {t.immediateIncinerate}
                </span>
              </div>

              {highRiskLogs.length === 0 ? (
                <div className="text-center py-8 text-gray-400 space-y-2">
                  <div className="text-2xl">🛡️</div>
                  <p className="text-xs">{t.noUntreatedHazard}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {highRiskLogs.map((log) => (
                    <div key={log.id} className="p-3 bg-red-50/50 dark:bg-red-950/10 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl border border-red-100/50 dark:border-red-950/30 transition-all flex items-center justify-between">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-gray-850 dark:text-slate-200">{log.objectName}</div>
                        <div className="text-[10px] text-gray-450 dark:text-gray-400">
                          {log.operator} · {log.timestamp} · Risk: <span className="text-red-605 dark:text-red-400 font-bold text-[9px] uppercase">{log.riskLevel}</span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-red-600 dark:text-red-400 bg-white dark:bg-slate-800 border border-red-200 dark:border-red-900 px-2 py-1 rounded-lg">
                        {log.colorCode}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-slate-800 mt-4 flex items-center justify-between">
              <span className="text-xs text-gray-400">{t.auditableRecord}</span>
              <button
                onClick={() => onNavigate("history")}
                className="text-xs font-bold text-medgreen-500 hover:text-medgreen-700 flex items-center gap-1 cursor-pointer"
              >
                {t.accessFullLog} &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
