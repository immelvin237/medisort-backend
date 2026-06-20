/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { ClassificationLog, WasteCategory } from "../types";
import { WASTE_CATEGORIES } from "../constants";
import { 
  Search, ShieldAlert, CheckCircle2, AlertTriangle, 
  Trash2, Filter, Edit, Eye, Database, HelpCircle, Printer
} from "lucide-react";
import { TRANSLATIONS } from "../translations";

interface HistoryViewProps {
  logs: ClassificationLog[];
  onDeleteLog: (id: string) => void;
  onUpdateStatus: (id: string, newCategory: WasteCategory, status: "Approved" | "Review Required" | "Flagged") => void;
  lang: 'en' | 'fr';
  theme: 'light' | 'dark';
  facility?: string;
}

export default function HistoryView({ logs, onDeleteLog, onUpdateStatus, lang, theme, facility }: HistoryViewProps) {
  const t = TRANSLATIONS[lang];
  const [searchTerm, setSearchTerm] = useState("");
  const [activePrintLog, setActivePrintLog] = useState<ClassificationLog | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Selection state for overriding categorization inline
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [tempCategory, setTempCategory] = useState<WasteCategory | null>(null);

  // Filter computation
  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.objectName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          log.operator.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          log.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === "all" || log.category === categoryFilter;
    const matchesStatus = statusFilter === "all" || log.status === statusFilter;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const triggerOverrideSave = (id: string) => {
    if (tempCategory) {
      onUpdateStatus(id, tempCategory, "Approved");
      setEditingLogId(null);
      setTempCategory(null);
    }
  };

  const handleQuickApprove = (id: string, currentCat: WasteCategory) => {
    onUpdateStatus(id, currentCat, "Approved");
  };

  return (
    <div id="history-view" className="space-y-6">
      
      {/* Top Search bar tools */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center transition-colors">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:border-medgreen-500 text-gray-800 dark:text-slate-100 placeholder-gray-400 dark:placeholder-gray-500 transition-colors"
          />
        </div>

        {/* Filter Selection Controls */}
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 px-3 py-2 rounded-xl text-xs font-semibold text-gray-500 dark:text-slate-400 transition-colors">
            <Filter size={14} /> {t.triageSegment}
          </div>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="bg-white dark:bg-slate-950 dark:text-slate-200 border border-gray-200 dark:border-slate-800 px-3 py-2 rounded-xl text-xs font-medium focus:outline-none focus:border-medgreen-500 transition-colors"
          >
            <option value="all">{t.allCategories}</option>
            {Object.keys(WASTE_CATEGORIES).map(key => (
              <option key={key} value={key}>
                {lang === 'fr' && TRANSLATIONS.fr.categories[key as WasteCategory]
                  ? TRANSLATIONS.fr.categories[key as WasteCategory].label
                  : WASTE_CATEGORIES[key as WasteCategory].label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-white dark:bg-slate-950 dark:text-slate-200 border border-gray-200 dark:border-slate-800 px-3 py-2 rounded-xl text-xs font-medium focus:outline-none focus:border-medgreen-500 transition-colors"
          >
            <option value="all">{t.allStatutes}</option>
            <option value="Approved">{lang === 'fr' ? "Approuvé" : "Approved"}</option>
            <option value="Review Required">{lang === 'fr' ? "Revue Requise" : "Review Required"}</option>
            <option value="Flagged">{lang === 'fr' ? "Signalé" : "Flagged"}</option>
          </select>
        </div>
      </div>

      {/* Main Table / Mobile Cards representation */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
        <div className="p-5 border-b border-gray-100 dark:border-slate-850 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950/20 transition-colors">
          <div>
            <h2 className="font-bold text-gray-900 dark:text-slate-100 text-base">{t.catalogLedger}</h2>
            <p className="text-xs text-gray-400 dark:text-gray-400">Auditable transactions processed at facility workspace</p>
          </div>
          <span className="text-xs font-mono font-bold bg-medgreen-50 dark:bg-medgreen-950/20 border border-medgreen-200 dark:border-medgreen-900/50 text-medgreen-700 dark:text-medgreen-300 px-3 py-1 rounded-full transition-colors">
            {filteredLogs.length} {t.recordsCatalogued}
          </span>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="text-4xl">📁</div>
            <h4 className="font-bold text-gray-700 dark:text-slate-300">{t.noTransactionsMatching}</h4>
            <p className="text-xs text-gray-400 dark:text-gray-500 max-w-sm mx-auto">
              {t.clearSearches}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* Desktop Table View */}
            <table className="w-full text-left border-collapse hidden md:table">
              <thead>
                <tr className="border-b border-gray-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-[10px] font-bold text-gray-400 dark:text-slate-400 tracking-wider uppercase transition-colors">
                  <th className="py-3 px-5">{t.idCode}</th>
                  <th className="py-3 px-5">{t.identifiedWaste}</th>
                  <th className="py-3 px-5">{t.regulatedContainer}</th>
                  <th className="py-3 px-5">{t.accuracy}</th>
                  <th className="py-3 px-5 text-center">{t.facilityAudit}</th>
                  <th className="py-3 px-5">{t.operatorLabel}</th>
                  <th className="py-3 px-5 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {filteredLogs.map(log => {
                  const meta = WASTE_CATEGORIES[log.category];
                  const prgPct = Math.round(log.confidence * 100);
                  const isEditing = editingLogId === log.id;
                  const localizedLabel = lang === 'fr' && TRANSLATIONS.fr.categories[log.category]
                    ? TRANSLATIONS.fr.categories[log.category].label
                    : meta.label;

                  return (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 divide-y divide-gray-150 dark:divide-slate-800 transition-colors">
                      {/* ID Docket code */}
                      <td className="py-4 px-5 font-mono font-bold text-gray-400 dark:text-slate-500">
                        {log.id}
                      </td>

                      {/* Object and analysis */}
                      <td className="py-4 px-5 max-w-xs">
                        <div className="font-extrabold text-slate-800 dark:text-slate-200 text-xs">{log.objectName}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5 truncate" title={log.analysis}>
                          {log.analysis}
                        </div>
                        <div className="text-[9px] text-slate-500 font-mono mt-1">🕒 {log.timestamp}</div>
                      </td>

                      {/* Sorting category label with customized colors */}
                      <td className="py-4 px-5">
                        {isEditing ? (
                          <select
                            value={tempCategory || log.category}
                            onChange={e => setTempCategory(e.target.value as WasteCategory)}
                            className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 border border-gray-200 dark:border-slate-800 px-2 py-1 rounded text-xs focus:outline-none focus:border-medgreen-500 transition-colors"
                          >
                            {Object.keys(WASTE_CATEGORIES).map(key => (
                              <option key={key} value={key}>
                                {lang === 'fr' && TRANSLATIONS.fr.categories[key as WasteCategory]
                                  ? TRANSLATIONS.fr.categories[key as WasteCategory].label
                                  : WASTE_CATEGORIES[key as WasteCategory].label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span 
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-[10px] uppercase"
                            style={{ 
                              backgroundColor: theme === "dark" ? "#0f172a" : meta.bgBg, 
                              color: meta.color,
                              border: theme === "dark" ? `1px solid ${meta.color}50` : "none"
                            }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                            {localizedLabel} ({log.colorCode} {t.bin})
                          </span>
                        )}
                      </td>

                      {/* Confidence Level with text color triggers */}
                      <td className="py-4 px-5 font-bold font-mono">
                        <span className={log.confidence >= 0.82 ? "text-green-650" : log.confidence >= 0.70 ? "text-yellow-605" : "text-rose-650"}>
                          {prgPct}%
                        </span>
                      </td>

                      {/* Review state status badge */}
                      <td className="py-4 px-5 text-center">
                        <span className={`inline-block font-bold text-[9px] uppercase px-2 py-0.5 rounded-md ${
                          log.status === "Approved" 
                            ? "bg-green-50 dark:bg-green-950/20 text-green-750 dark:text-green-300 border border-green-200 dark:border-green-900" 
                            : log.status === "Review Required"
                            ? "bg-amber-50 dark:bg-amber-950/20 text-text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900 animate-pulse"
                            : "bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900"
                        }`}>
                          {log.status === "Approved" ? (lang === "fr" ? "APPROUVÉ" : "Approved") : (lang === "fr" ? "REVUE REQUISE" : log.status)}
                        </span>
                      </td>

                      {/* Hospital staff label */}
                      <td className="py-4 px-5 font-semibold text-gray-600 dark:text-slate-350">
                        {log.operator}
                      </td>

                      {/* Operations buttons */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex gap-2 justify-end items-center">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => triggerOverrideSave(log.id)}
                                className="bg-medgreen-500 hover:bg-medgreen-600 text-white font-bold px-2 py-1 rounded text-[10px] cursor-pointer"
                              >
                                {t.save}
                              </button>
                              <button
                                onClick={() => { setEditingLogId(null); setTempCategory(null); }}
                                className="bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold px-2 py-1 rounded text-[10px] cursor-pointer"
                              >
                                {t.cancel}
                              </button>
                            </>
                          ) : (
                            <>
                              {log.status !== "Approved" && (
                                <button
                                  onClick={() => handleQuickApprove(log.id, log.category)}
                                  className="text-green-700 dark:text-green-400 hover:bg-green-51 dark:hover:bg-green-950/30 border border-green-200/55 dark:border-green-900/50 p-1 rounded-lg hover:scale-105 transition-all cursor-pointer text-[10px] font-bold"
                                  title="Validate sorting decision"
                                >
                                  ✔ {t.approve}
                                </button>
                              )}
                              <button
                                onClick={() => setActivePrintLog(log)}
                                className="text-blue-500 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 p-1.5 rounded-lg transition-colors cursor-pointer"
                                title={t.printReport}
                              >
                                <Printer size={14} />
                              </button>
                              <button
                                onClick={() => { setEditingLogId(log.id); setTempCategory(log.category); }}
                                className="text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 p-1.5 rounded-lg transition-colors cursor-pointer"
                                title={t.overrideClassification}
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                onClick={() => onDeleteLog(log.id)}
                                className="text-gray-400 hover:text-red-650 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 p-1.5 rounded-lg transition-colors cursor-pointer"
                                title={t.removeTransaction}
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Mobile Cards Mode */}
            <div className="grid grid-cols-1 gap-4 p-4 md:hidden">
              {filteredLogs.map(log => {
                const meta = WASTE_CATEGORIES[log.category];
                const pct = Math.round(log.confidence * 100);
                const localizedLabel = lang === 'fr' && TRANSLATIONS.fr.categories[log.category]
                  ? TRANSLATIONS.fr.categories[log.category].label
                  : meta.label;
                return (
                  <div key={log.id} className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-gray-150 dark:border-slate-800 space-y-3 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-mono text-[9px] text-gray-450 dark:text-slate-550 block">{log.id}</span>
                        <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">{log.objectName}</h4>
                      </div>
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded uppercase ${
                        log.status === "Approved" ? "bg-green-105 dark:bg-green-950/20 text-green-700 dark:text-green-300" : "bg-yellow-105 dark:bg-amber-950/20 text-yellow-805 dark:text-amber-300"
                      }`}>
                        {log.status === "Approved" ? (lang === "fr" ? "APPROUVÉ" : "Approved") : (lang === "fr" ? "REVUE REQUISE" : log.status)}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 italic">
                      "{log.analysis}"
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-[10px] bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-gray-200 dark:border-slate-800 transition-colors">
                      <div>
                        <span className="text-gray-400 dark:text-gray-500 font-bold block uppercase text-[8px]">{t.regulatedContainer}</span>
                        <span className="font-extrabold" style={{ color: meta.color }}>
                          {localizedLabel} ({log.colorCode} {t.bin})
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 dark:text-gray-500 font-bold block uppercase text-[8px]">{t.operatorLabel}</span>
                        <span className="font-semibold text-gray-700 dark:text-slate-350">{log.operator}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <span className="text-[9px] text-gray-400 dark:text-gray-500">{log.timestamp}</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setActivePrintLog(log)}
                          className="text-[10px] text-blue-600 dark:text-blue-400 font-bold flex items-center gap-1 cursor-pointer bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 px-2.5 py-1 rounded transition-colors"
                        >
                          <Printer size={12} /> {t.printReport}
                        </button>
                        <button
                          onClick={() => onDeleteLog(log.id)}
                          className="text-[10px] text-red-650 dark:text-red-400 font-bold flex items-center gap-1 cursor-pointer bg-red-50 dark:bg-red-950/10 hover:bg-red-100 dark:hover:bg-red-900/20 px-2 py-1 rounded transition-colors"
                        >
                          <Trash2 size={12} /> {t.purge}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {activePrintLog && (
        <div id="printable-container" className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 print:p-0 print:absolute print:inset-0 print:bg-white print:backdrop-blur-none transition-colors">
          {/* Clean Modal Body */}
          <div className="bg-white dark:bg-slate-900 max-w-2xl w-full rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-800 overflow-hidden relative print:border-none print:shadow-none print:rounded-none transition-colors">
            
            {/* Interactive Toolbar for Modal (Hidden on Print) */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-b border-gray-150 dark:border-slate-800 flex justify-between items-center print:hidden transition-colors">
              <div className="flex items-center gap-2">
                <Printer size={16} className="text-medgreen-500" />
                <span className="font-extrabold text-xs tracking-tight text-slate-850 dark:text-slate-200 uppercase">
                  {t.printCertificate}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="bg-medgreen-500 hover:bg-medgreen-600 text-white font-extrabold px-3 py-1.5 rounded-lg text-xs cursor-pointer flex items-center gap-1.5 transition-all hover:scale-102"
                >
                  <Printer size={14} /> {t.printReport}
                </button>
                <button
                  onClick={() => setActivePrintLog(null)}
                  className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold px-3 py-1.5 rounded-lg text-xs cursor-pointer transition-all hover:scale-102"
                >
                  {t.close}
                </button>
              </div>
            </div>

            {/* Info Notice (Hidden on Print) */}
            <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-[10px] text-amber-800 dark:text-amber-300 font-medium border-b border-amber-100 dark:border-amber-900/40 px-6 print:hidden">
              💡 {t.printFriendlyExplanation}
            </div>

            {/* Actual Certificate Area - TO BE PRINTED */}
            <div id="printable-report-area" className="p-8 md:p-12 space-y-6 bg-white text-slate-900 print:p-0 print:text-black">
              
              {/* Certificate Border decoration */}
              <div className="border-4 border-double border-slate-800 p-6 md:p-8 space-y-6">
                
                {/* Official Headers */}
                <div className="text-center space-y-1">
                  <div className="font-sans font-black text-xs tracking-widest text-slate-950">
                    {t.republicOfCameroonLabel}
                  </div>
                  <div className="font-mono text-[9px] text-slate-500 italic">
                    {t.peaceWorkFatherland}
                  </div>
                  <div className="font-sans font-bold text-xs text-slate-800 border-t border-b border-dashed border-slate-300 py-1 max-w-xs mx-auto my-1.5">
                    {t.ministryOfPublicHealth}
                  </div>
                  <div className="text-[10px] font-sans font-semibold text-slate-500 uppercase tracking-widest mt-1">
                    {facility || "Hôpital Général de Douala"}
                  </div>
                </div>

                {/* Title Banner */}
                <div className="space-y-1.5 text-center pt-2">
                  <h2 className="text-base md:text-lg font-black tracking-tight text-slate-900 uppercase">
                    {t.medicalWasteReportTitle}
                  </h2>
                  <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">
                    {t.auditCertificateSub}
                  </p>
                </div>

                {/* Barcode Mock Component */}
                <div className="flex flex-col items-center justify-center pt-2 pb-4 border-b border-slate-200">
                  <div className="bg-slate-100 p-2 rounded border border-slate-200">
                    <div className="flex items-center gap-[1px] h-6">
                      {[1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 4, 2, 1, 3, 2, 1, 4].map((width, i) => (
                        <div key={i} className="bg-slate-950" style={{ width: `${width}px`, height: '100%' }} />
                      ))}
                    </div>
                    <div className="text-[7px] font-mono font-bold text-slate-500 text-center tracking-widest mt-1">
                      {activePrintLog.id}-{t.barCodePlaceholder}
                    </div>
                  </div>
                </div>

                {/* Detailed Audited Parameters */}
                <div className="grid grid-cols-2 gap-4 text-xs pt-2">
                  <div className="space-y-1.5 text-left">
                    <div>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">{t.docketIdCode}</span>
                      <span className="font-mono font-bold text-slate-800 text-[11px]">{activePrintLog.id}</span>
                    </div>
                    <div>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">{t.facilityAuditLocation}</span>
                      <span className="font-sans font-bold text-slate-800">{facility || "Hôpital Général de Douala"}</span>
                    </div>
                    <div>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">{t.operatorLabel}</span>
                      <span className="font-sans font-bold text-slate-800">{activePrintLog.operator}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <div>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">{t.processingDate}</span>
                      <span className="font-mono font-bold text-slate-800 text-[11px]">{activePrintLog.timestamp}</span>
                    </div>
                    <div>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">{t.facilityAudit}</span>
                      <span className="font-sans font-bold text-slate-800">
                        {activePrintLog.status === "Approved" ? (lang === "fr" ? "APPROUVÉ" : "Approved") : activePrintLog.status}
                      </span>
                    </div>
                    <div>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">{t.accuracy}</span>
                      <span className="font-mono font-bold text-slate-800">{Math.round(activePrintLog.confidence * 100)}%</span>
                    </div>
                  </div>
                </div>

                {/* Waste analysis and result classification */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-left">
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">{t.identifiedWaste}</span>
                      <span className="text-xs font-bold text-slate-850 block mt-1">{activePrintLog.objectName}</span>
                      <p className="text-[10px] text-slate-500 italic leading-snug mt-1">
                        "{activePrintLog.analysis}"
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-left flex flex-col justify-between">
                      <div>
                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">{t.disposalContainer}</span>
                        <span className="text-xs font-bold block mt-1" style={{ color: WASTE_CATEGORIES[activePrintLog.category].color }}>
                          {lang === 'fr' && TRANSLATIONS.fr.categories[activePrintLog.category]
                            ? TRANSLATIONS.fr.categories[activePrintLog.category].label
                            : WASTE_CATEGORIES[activePrintLog.category].label} ({activePrintLog.colorCode} {t.bin})
                        </span>
                      </div>
                      <div className="text-[8px] text-slate-500 font-bold uppercase mt-1">
                        {lang === 'fr' ? 'COULEUR EXIGÉE :' : 'REQUIRED COLOR :'} {lang === 'fr' ? (
                          activePrintLog.category === 'sharps' ? 'JAUNE' : activePrintLog.category === 'infectious' ? 'JAUNE' : activePrintLog.category === 'pathological' ? 'ROUGE' : activePrintLog.category === 'pharmaceutical' ? 'BRUN' : activePrintLog.category === 'chemical' ? 'BRUN' : 'NOIR'
                        ) : WASTE_CATEGORIES[activePrintLog.category].binColor.split(' ')[0]}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Processing Steps */}
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg text-left text-[9px] space-y-1">
                  <span className="font-extrabold text-slate-800 uppercase tracking-wider block">
                    {lang === 'fr' ? 'DIRECTIVES DE TRAITEMENT ET DESTRUCTION :' : 'CLINICAL DISPOSAL PROTOCOL DIRECTION :'}
                  </span>
                  <p className="text-slate-650 leading-snug">
                    {lang === 'fr' ? (
                      activePrintLog.category === 'sharps' ? "Incinération à haute température (>1000°C) ou autoclavage professionnel avant broyage."
                      : activePrintLog.category === 'infectious' ? "Désinfection par autoclave à vapeur suivie d'un tri et décharge municipale."
                      : activePrintLog.category === 'pathological' ? "Combustion complète à haute température à double chambre dans un incinérateur agréé."
                      : activePrintLog.category === 'pharmaceutical' ? "Transfert vers des filières d'inertage chimique ou renvoi au fournisseur."
                      : activePrintLog.category === 'chemical' ? "Séquestration sécurisée et transport par des opérateurs d'élimination agréés."
                      : "Collecte municipale conventionnelle par HYSACAM vers la décharge publique locale."
                    ) : WASTE_CATEGORIES[activePrintLog.category].protocol}
                  </p>
                </div>

                {/* Signature and Hand-off area */}
                <div className="pt-6 border-t border-slate-200">
                  <div className="grid grid-cols-2 gap-8 text-[9px] text-slate-400 pt-2">
                    <div className="text-left space-y-8">
                      <span>{t.operatorSignatureSignoff}</span>
                      <div className="border-b border-solid border-slate-400 w-44 pt-2">
                        <span className="font-mono text-[10px] text-slate-800 font-bold block pb-1">{activePrintLog.operator}</span>
                      </div>
                    </div>
                    <div className="text-right space-y-8 flex flex-col items-end">
                      <span>{t.authorizedByMinsante}</span>
                      <div className="border-b border-solid border-slate-400 w-44 pt-2 text-right">
                        <span className="font-mono text-[9px] text-slate-500 block pb-1">Douala Node, Security Hub</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Foot note with Law 96/12 */}
                <div className="text-center text-[7px] text-slate-400 pt-4 font-bold border-t border-dashed border-slate-200">
                  {lang === 'fr' ? 'DISPOSITIF CONFORME AUX DIRECTIVES D’HYGIÈNE ET CONTRÔLE SANITAIRE DE LA RÉPUBLIQUE DU CAMEROUN — LOI N° 96/12' : 'VERIFIED ACCORDING TO HEALTH HYGIENE AND SANITATION DIRECTIVES OF REPUBLIC OF CAMEROON — LAW NO. 96/12'}
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
