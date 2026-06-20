/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { useState } from "react";
import { WasteClassificationResult, WasteCategory } from "../types";
import { WASTE_CATEGORIES } from "../constants";
import { 
  ArrowLeft, CheckCircle2, ShieldAlert, AlertTriangle, 
  Tag, Compass, Download, Save, RefreshCw, FileText, Lock
} from "lucide-react";
import { TRANSLATIONS } from "../translations";

interface ResultViewProps {
  result: WasteClassificationResult;
  rawImage: string;
  onSave: () => void;
  onReclassify: () => void;
  lang: 'en' | 'fr';
  theme: 'light' | 'dark';
}

export default function ResultView({ result, rawImage, onSave, onReclassify, lang, theme }: ResultViewProps) {
  const t = TRANSLATIONS[lang];
  const [isSaved, setIsSaved] = useState(false);
  const matchedMeta = WASTE_CATEGORIES[result.category];
  const localizedMeta = t.categories[result.category];
  
  const pctConfidence = Math.round(result.confidence * 100);
  const isHighConfidence = result.confidence >= 0.82;
  const isActionRequired = result.confidence < 0.70;

  const handleSaveToHistory = () => {
    onSave();
    setIsSaved(true);
  };

  const triggerMockDownload = () => {
    // Generate a beautiful compliance data dump for browser mock printing
    const metadata = `
=== MEDISORT CM - COMPLIANCE DISPOSAL RECORD ===
Date/Time: 2026-06-13 · Hôpital Général de Douala / Douala Node
Audited Item: ${result.objectName}
Identified Category: ${localizedMeta.label} [${localizedMeta.sub}]
Risk Assessment: ${result.riskLevel} Risk Level
Required Container: ${result.colorCode} Bin
Compliance Protocols:
${result.recommendations.map((rec, i) => `  ${i+1}. ${rec}`).join("\n")}
Safety Precautions: ${result.handlingNotes}
    `.trim();

    const blob = new Blob([metadata], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `MediSort_Compliance_${result.objectName.replace(/\s+/g, "_")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="result-view" className="space-y-6">
      {/* Top action layout */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-gray-150 dark:border-slate-800 transition-colors">
        <button
          onClick={onReclassify}
          className="flex items-center gap-2 text-sm text-gray-650 dark:text-slate-350 hover:text-medgreen-500 font-bold transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} /> {t.reclassifyAnother}
        </button>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {!isSaved ? (
            <button
              onClick={handleSaveToHistory}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-medgreen-500 to-medgreen-600 hover:from-medgreen-600 hover:to-medgreen-700 text-white font-bold text-xs uppercase px-4 py-2.5 rounded-lg transition-all shadow-md shadow-medgreen-500/10 w-full sm:w-auto cursor-pointer"
            >
              <Save size={14} /> {t.commitLedger}
            </button>
          ) : (
            <span className="flex items-center gap-1.5 text-xs text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-905 px-4 py-2.5 rounded-lg font-bold w-full sm:w-auto justify-center transition-colors">
              ✓ {t.committedToDb}
            </span>
          )}

          <button
            onClick={triggerMockDownload}
            className="flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase px-4 py-2.5 rounded-lg transition-all w-full sm:w-auto cursor-pointer border border-transparent dark:border-slate-700"
            title="Download audit transcript"
          >
            <Download size={14} /> {t.extractText}
          </button>
        </div>
      </div>

      {/* Critical Caution Notice if confidence is narrow */}
      {isActionRequired && (
        <div id="confidence-alarm" className="bg-amber-50 dark:bg-amber-950/15 border-l-4 border-amber-500 rounded-xl p-4 flex gap-3 text-amber-950 dark:text-amber-200 text-xs shadow-xs transition-colors">
          <AlertTriangle size={18} className="text-amber-550 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-extrabold uppercase tracking-wide text-amber-800 dark:text-amber-400">
              {t.lowConfidenceTitle}
            </span>
            <p className="leading-relaxed">
              {t.lowConfidenceDesc}
            </p>
          </div>
        </div>
      )}

      {/* Two column visual grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left container and image panel */}
        <div className="lg:col-span-5 h-full space-y-6">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-4 transition-colors">
            <h3 className="font-bold text-gray-900 dark:text-slate-100 text-sm">{t.evidenceDocket}</h3>
            <div className="w-full aspect-square md:aspect-video lg:aspect-square bg-slate-950 rounded-xl overflow-hidden relative border border-gray-100 dark:border-slate-800">
              <img 
                src={rawImage} 
                alt="Discarded clinical object" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-xs py-1 px-2.5 rounded-md border border-white/10 flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase text-white">
                <span className={`w-2 h-2 rounded-full ${isHighConfidence ? 'bg-green-500' : 'bg-amber-550'}`} />
                {pctConfidence}% {t.verified}
              </div>
            </div>

            <div className="space-y-1 text-center bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block">{t.auditRecordKey}</span>
              <p className="font-mono text-sm font-extrabold text-slate-800 dark:text-slate-200 tracking-tight select-all">
                {result.objectName}
              </p>
            </div>
          </div>
        </div>

        {/* Right technical analysis panel */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm divide-y divide-gray-100 dark:divide-slate-800 space-y-6 transition-colors font-sans">
            
            {/* Top compliance color alert header */}
            <div className="pb-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-400 rounded-full">
                      {t.minsanteHazardCode}
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-350 rounded-full">
                      {t.whoStandard}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-gray-900 dark:text-slate-100">{localizedMeta.label} {t.sortingDossier}</h2>
                  <p className="text-xs text-gray-450 dark:text-gray-400 uppercase font-semibold">{localizedMeta.sub}</p>
                </div>

                {/* Simulated Cameroonian bin tag */}
                <div 
                  className="px-5 py-4 rounded-xl border flex flex-col items-center justify-center text-center font-extrabold shadow-sm w-full sm:w-auto transition-all"
                  style={{
                    backgroundColor: theme === "dark" ? "#0f172a" : matchedMeta.bgBg,
                    borderColor: matchedMeta.color,
                    color: matchedMeta.color,
                    boxShadow: `0 4px 12px ${matchedMeta.color}15`
                  }}
                >
                  <Tag size={18} className="mb-1" />
                  <span className="text-xs uppercase tracking-widest font-bold text-gray-500 dark:text-slate-400">{t.allocateTo}</span>
                  <span className="text-lg font-black">{result.colorCode} {t.bin}</span>
                </div>
              </div>
            </div>

            {/* AI Diagnosis and Confidence */}
            <div className="py-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors">
                {/* SVG circular confidence scale */}
                <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="40" cy="40" r="34" fill="transparent" stroke={theme === "dark" ? "#1e293b" : "#e2e8f0"} strokeWidth="6" />
                    <circle 
                      cx="40" 
                      cy="40" 
                      r="34" 
                      fill="transparent" 
                      stroke={matchedMeta.color} 
                      strokeWidth="6" 
                      strokeDasharray={2 * Math.PI * 34}
                      strokeDashoffset={2 * Math.PI * 34 - (2 * Math.PI * 34 * result.confidence)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col justify-center items-center">
                    <span className="text-sm font-black text-slate-800 dark:text-slate-100 leading-none">{pctConfidence}%</span>
                    <span className="text-[8px] font-bold text-gray-400 mt-0.5">MATCH</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="font-extrabold text-slate-900 dark:text-slate-200 text-xs uppercase tracking-wide">{t.clinicalJustification}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic">
                    "{result.analysis}"
                  </p>
                </div>
              </div>

              {/* Detail fields table */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50/50 dark:bg-slate-950/20 p-3 rounded-lg border border-gray-100 dark:border-slate-800 transition-colors">
                  <span className="text-[10px] text-gray-450 dark:text-gray-400 uppercase font-bold block">{t.assignedRisk}</span>
                  <span className="text-sm font-extrabold text-red-650 dark:text-red-400 uppercase flex items-center gap-1.5 mt-1">
                    <ShieldAlert size={14} /> {result.riskLevel}
                  </span>
                </div>
                <div className="bg-slate-50/50 dark:bg-slate-950/20 p-3 rounded-lg border border-gray-100 dark:border-slate-800 transition-colors">
                  <span className="text-[10px] text-gray-450 dark:text-gray-400 uppercase font-bold block">{t.disposalContainer}</span>
                  <span className="text-sm font-extrabold text-gray-800 dark:text-slate-200 block truncate mt-1">
                    {result.colorCode} container
                  </span>
                </div>
              </div>
            </div>

            {/* Strict Regulatory Steps */}
            <div className="py-6 space-y-4">
              <h3 className="font-extrabold text-gray-900 dark:text-slate-100 text-sm flex items-center gap-1.5">
                <Compass size={16} className="text-medgreen-500" /> {t.authorizedSteps}
              </h3>
              
              <div className="space-y-3.5">
                {result.recommendations.map((step, idx) => (
                  <div key={idx} className="flex gap-4 items-start bg-slate-50/20 dark:bg-slate-950/20 p-3 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors">
                    <span className="w-6 h-6 rounded-full bg-medgreen-50 dark:bg-medgreen-950/40 text-medgreen-500 border border-medgreen-200 dark:border-medgreen-900/50 flex items-center justify-center text-xs font-black flex-shrink-0 transition-all">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-gray-650 dark:text-gray-300 leading-relaxed pt-0.5">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Personal Safety Alert */}
            <div className="pt-6 space-y-2">
              <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/60 rounded-xl relative overflow-hidden flex gap-3 text-rose-950 dark:text-rose-250 text-xs transition-colors">
                <ShieldAlert size={18} className="text-rose-600 dark:text-rose-400 mt-0.5 flex-shrink-0 animate-bounce" />
                <div className="space-y-0.5">
                  <span className="font-bold text-rose-800 dark:text-rose-400 uppercase text-[10px] tracking-widest block">
                    {t.personalSafetyAlert}
                  </span>
                  <p className="leading-relaxed text-[11px] font-medium font-sans">
                    {result.handlingNotes}
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
