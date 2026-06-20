/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Settings, Building, Hammer, RefreshCw, 
  Check, Lock, Activity, ShieldAlert, UserCheck
} from "lucide-react";
import { TRANSLATIONS } from "../translations";

interface SettingsViewProps {
  currentUserUsername: string;
  currentFacility: string;
  currentOperator: string;
  onSaveSettings: (facility: string, operator: string) => void;
  onResetLedger: () => void;
  lang: 'en' | 'fr';
  theme: 'light' | 'dark';
  key?: string;
}

export default function SettingsView({ currentUserUsername, currentFacility, currentOperator, onSaveSettings, onResetLedger, lang, theme }: SettingsViewProps) {
  const t = TRANSLATIONS[lang];
  const [facility, setFacility] = useState(currentFacility);
  const [operator, setOperator] = useState(currentOperator);
  const [isSaved, setIsSaved] = useState(false);
  const [isResetDone, setIsResetDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(facility, operator);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 2000);
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to reset the clinical ledger back to the default 5 seeds? This will purge all your custom image dockets.")) {
      onResetLedger();
      setIsResetDone(true);
      setTimeout(() => {
        setIsResetDone(false);
      }, 2000);
    }
  };

  return (
    <div id="settings-view" className="space-y-6">
      
      {/* Title Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-1 transition-colors">
        <h1 className="text-xl font-extrabold text-gray-900 dark:text-slate-100 flex items-center gap-2">
          <Settings size={20} className="text-medgreen-500" /> {t.portalConfigs}
        </h1>
        <p className="text-xs text-gray-400 dark:text-gray-400">{t.configsDesc}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Form: Local Variables */}
        <form onSubmit={handleSubmit} className="lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <h3 className="font-bold text-gray-900 dark:text-slate-200 text-sm">{t.institutionIdentity}</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase">{t.hospitalName}</label>
              <input
                type="text"
                value={facility}
                onChange={e => setFacility(e.target.value)}
                placeholder="Hospital Name"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:border-medgreen-500 text-sm font-semibold text-gray-800 dark:text-slate-100 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-555 dark:text-gray-400 uppercase">{t.supervisorName}</label>
              <input
                type="text"
                value={operator}
                onChange={e => setOperator(e.target.value)}
                placeholder="Dr. Kamga"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:border-medgreen-500 text-sm font-semibold text-gray-800 dark:text-slate-100 transition-colors"
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-slate-800">
            <span className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">Changes persist in local session</span>
            <button
              type="submit"
              className="flex items-center gap-1.5 bg-gradient-to-r from-medgreen-500 to-medgreen-600 hover:from-medgreen-600 hover:to-medgreen-700 text-white font-bold text-xs uppercase px-5 py-2.5 rounded-xl transition-all hover:scale-102 cursor-pointer shadow-sm"
            >
              {isSaved ? (
                <>
                  <Check size={14} /> {t.identitySaved}
                </>
              ) : (
                t.saveConfigs
              )}
            </button>
          </div>
        </form>

        {/* Right column: API guidelines and system status */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Active Operator Session Details Card */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-4 transition-colors">
            <h4 className="font-extrabold text-gray-800 dark:text-slate-200 text-xs uppercase tracking-wide flex items-center gap-1.5">
              <UserCheck size={15} className="text-medgreen-550 dark:text-medgreen-400" />
              {lang === 'fr' ? "Session Opérateur" : "Operator Session"}
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between border-b border-gray-100 dark:border-slate-800 pb-2">
                <span className="text-gray-400 dark:text-slate-500">{lang === 'fr' ? "Nom d'utilisateur :" : "Username:"}</span>
                <span className="font-bold text-slate-700 dark:text-slate-350">{currentUserUsername}</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 dark:border-slate-800 pb-2">
                <span className="text-gray-400 dark:text-slate-500">{lang === 'fr' ? "Opérateur :" : "Operator:"}</span>
                <span className="font-bold text-slate-705 dark:text-slate-305">{currentOperator}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 dark:text-slate-500">{lang === 'fr' ? "Nœud Clinique :" : "Clinical Node:"}</span>
                <span className="font-bold text-slate-705 dark:text-slate-305 text-right truncate max-w-[170px]" title={currentFacility}>{currentFacility}</span>
              </div>
            </div>
          </div>

          {/* Security & API Status Container */}
          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-4">
            <h4 className="font-bold text-xs text-medgreen-400 uppercase tracking-widest flex items-center gap-1.5">
              <Lock size={14} /> {t.fullStackSec}
            </h4>
            <p className="text-[11px] text-slate-450 leading-relaxed font-sans">
              {t.fullStackSecDesc}
            </p>
            
            <div className="bg-slate-800 p-3 rounded-lg border border-slate-700 space-y-1 text-[10px] font-mono text-slate-300">
              <div className="flex justify-between">
                <span>Model Alias:</span>
                <span className="text-medgreen-300">gemini-3.5-flash</span>
              </div>
              <div className="flex justify-between">
                <span>Endpoint Node:</span>
                <span>/api/classify</span>
              </div>
              <div className="flex justify-between">
                <span>Host PORT:</span>
                <span className="text-yellow-400">3000</span>
              </div>
            </div>
          </div>

          {/* Destructive state resets */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-3 transition-colors">
            <h4 className="font-extrabold text-gray-800 dark:text-slate-200 text-xs uppercase tracking-wide">{t.maintenanceTools}</h4>
            <p className="text-[11px] text-gray-400 dark:text-gray-400 leading-normal">
              {t.maintenanceToolsDesc}
            </p>

            <button
              onClick={handleReset}
              className="w-full flex items-center justify-center gap-1.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-455 hover:bg-rose-100 dark:hover:bg-rose-955/40 font-bold text-xs uppercase py-2.5 rounded-xl transition-all cursor-pointer"
            >
              <RefreshCw size={12} className={isResetDone ? "animate-spin" : ""} />
              {isResetDone ? t.ledgerCleared : t.factoryReset}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
