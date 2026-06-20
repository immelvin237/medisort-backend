/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { WASTE_CATEGORIES } from "../constants";
import { 
  BookOpen, Flame, Compass, HelpCircle, 
  PhoneCall, ShieldAlert, CheckSquare, Award
} from "lucide-react";
import { WasteCategory } from "../types";
import { TRANSLATIONS } from "../translations";

interface GuideViewProps {
  lang: 'en' | 'fr';
  theme: 'light' | 'dark';
}

export default function GuideView({ lang, theme }: GuideViewProps) {
  const t = TRANSLATIONS[lang];
  const [selectedCat, setSelectedCat] = useState<WasteCategory>("sharps");
  const activeMeta = WASTE_CATEGORIES[selectedCat];

  const getLocalizedBinColor = (cat: string) => {
    if (lang === 'en') return WASTE_CATEGORIES[cat as WasteCategory].binColor;
    const mapping: Record<string, string> = {
      sharps: "Jaune (récipient résistant aux perforations avec emblème de risque biologique)",
      infectious: "Sac jaune / conteneur jaune avec sceau de danger biologique",
      pathological: "Conteneur hermétique rouge ou sac anatomique scellé",
      pharmaceutical: "Conteneur rigide brun étiqueté pour les résidus pharmaceutiques",
      chemical: "Conteneur brun ou fûts de rétention pour réactifs chimiques liquides",
      general: "Sac plastique noir standard pour déchets municipaux non dangereux"
    };
    return mapping[cat] || WASTE_CATEGORIES[cat as WasteCategory].binColor;
  };

  const getLocalizedProtocol = (cat: string) => {
    if (lang === 'en') return WASTE_CATEGORIES[cat as WasteCategory].protocol;
    const mapping: Record<string, string> = {
      sharps: "Incinération à haute température (>1000°C) ou autoclavage professionnel avant broyage sécurisé.",
      infectious: "Désinfection par autoclave à vapeur suivie d'un tri contrôlé et décharge municipale.",
      pathological: "Combustion complète à haute température à double chambre dans un incinérateur agréé.",
      pharmaceutical: "Transfert sécurisé vers des filières d'inertage chimique ou renvoi au fournisseur.",
      chemical: "Séquestration sécurisée et transport par des opérateurs d'élimination agréés par le MINSANTE.",
      general: "Collecte municipale conventionnelle par HYSACAM vers la décharge publique locale."
    };
    return mapping[cat] || WASTE_CATEGORIES[cat as WasteCategory].protocol;
  };

  const getLocalizedRisk = (risk: string) => {
    if (lang === 'en') return `${risk} Risk`;
    return risk === 'High' ? 'Risque Élevé' : risk === 'Severe' ? 'Risque Sévère' : 'Risque Modéré';
  };

  const activeCategoryTranslated = lang === 'fr' && TRANSLATIONS.fr.categories[selectedCat]
    ? TRANSLATIONS.fr.categories[selectedCat].label
    : activeMeta.label;

  const activeDescriptionTranslated = lang === 'fr' && TRANSLATIONS.fr.categories[selectedCat]
    ? TRANSLATIONS.fr.categories[selectedCat].description
    : activeMeta.description;

  return (
    <div id="guide-view" className="space-y-6">
      
      {/* Title block */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-2 transition-colors">
        <span className="text-[10px] font-bold text-medgreen-500 tracking-wider uppercase flex items-center gap-1.5">
          <BookOpen size={12} /> {t.nationalReferenceManual}
        </span>
        <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100">
          {t.directorateStandards}
        </h1>
        <p className="text-xs text-gray-400 dark:text-slate-400">
          {t.minsanteGuidelinesDesc}
        </p>
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive categories selector */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-4 transition-colors">
          <h3 className="font-bold text-gray-900 dark:text-slate-100 text-sm">{t.regulatorySortingCategories}</h3>
          <div className="flex flex-col gap-2">
            {Object.keys(WASTE_CATEGORIES).map(key => {
              const item = WASTE_CATEGORIES[key as WasteCategory];
              const isSelected = selectedCat === key;
              const label = lang === 'fr' && TRANSLATIONS.fr.categories[key as WasteCategory]
                ? TRANSLATIONS.fr.categories[key as WasteCategory].label
                : item.label;

              return (
                <button
                  key={key}
                  onClick={() => setSelectedCat(key as WasteCategory)}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected 
                      ? "border-medgreen-500 bg-medgreen-50/30 dark:bg-medgreen-950/20" 
                      : "border-gray-100 dark:border-slate-800 hover:border-gray-300 dark:hover:border-slate-700 bg-slate-50/30 dark:bg-slate-950/20"
                  }`}
                >
                  <span 
                    className="w-3.5 h-3.5 rounded-full ring-2 ring-offset-2 flex-shrink-0"
                    style={{ 
                      backgroundColor: item.color, 
                      borderColor: item.borderColor,
                      boxShadow: isSelected ? `0 0 8px ${item.color}60` : "none"
                    }} 
                  />
                  <div>
                    <span className="text-xs font-bold text-gray-800 dark:text-slate-200 tracking-tight block">
                      {label}
                    </span>
                    <span className="text-[9px] text-gray-400 dark:text-slate-450 uppercase font-bold tracking-wider">
                      {lang === 'fr' ? `Requis : Poubelle ${item.colorCode}` : `Required: ${item.colorCode} container`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Detailed directive parameters for the selected category */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-slate-850">
            <div>
              <span className="text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 bg-red-100 dark:bg-red-950/40 text-red-650 dark:text-red-400 rounded">
                {lang === 'fr' ? "Indice de Risque :" : "Risk Factor:"} {getLocalizedRisk(activeMeta.risk)}
              </span>
              <h2 className="text-base font-extrabold text-slate-800 dark:text-slate-100 mt-2">
                {lang === 'fr' ? `Directives ${activeCategoryTranslated}` : `${activeMeta.label} Directives`}
              </h2>
            </div>
            
            <div 
              className="px-3.5 py-2.5 rounded-lg border text-xs font-black uppercase text-center"
              style={{
                backgroundColor: theme === 'dark' ? 'transparent' : activeMeta.bgBg,
                borderColor: activeMeta.color,
                color: activeMeta.color
              }}
            >
              {lang === 'fr' ? `Poubelle ${activeMeta.colorCode}` : `${activeMeta.colorCode} Container`}
            </div>
          </div>

          {/* Description & Scope */}
          <div className="space-y-2">
            <h4 className="text-xs uppercase font-extrabold text-slate-400 dark:text-slate-500 tracking-wider">{t.scopeAndInclusions}</h4>
            <p className="text-xs text-slate-650 dark:text-slate-300 leading-relaxed font-sans bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-dashed border-gray-200 dark:border-slate-800">
              {activeDescriptionTranslated}
            </p>
          </div>

          {/* Incineration & Autoclave criteria */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-gray-100 dark:border-slate-800 space-y-2">
              <span className="text-[9px] font-extrabold uppercase tracking-wide text-medgreen-700 dark:text-medgreen-400 block">
                {t.requiredSafetyContainer}
              </span>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                {getLocalizedBinColor(selectedCat)}
              </p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-gray-100 dark:border-slate-800 space-y-2">
              <span className="text-[9px] font-extrabold uppercase tracking-wide text-rose-700 dark:text-rose-450 block flex items-center gap-1">
                <Flame size={12} /> {t.destructionProtocol}
              </span>
              <p className="text-xs text-slate-700 dark:text-slate-350 leading-relaxed">
                {getLocalizedProtocol(selectedCat)}
              </p>
            </div>
          </div>

          {/* Cameroon Legislative reference */}
          <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/50 space-y-1">
            <span className="text-[9px] font-extrabold text-amber-800 dark:text-amber-450 uppercase tracking-widest block">
              {lang === 'fr' ? 'Conformité à la Loi N° 96/12' : 'Law No. 96/12 Legislative compliance note'}
            </span>
            <p className="text-xs text-amber-900 dark:text-amber-300 leading-relaxed font-medium">
              {t.minsanteLawDesc}
            </p>
          </div>
        </div>

      </div>

      {/* Cameroon Sanitation Hotlines & Incineration parameters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
        {/* Thermal settings table */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-3 transition-colors">
          <h3 className="font-extrabold text-gray-900 dark:text-slate-100 text-sm flex items-center gap-1.5">
            <Award size={16} className="text-medgreen-500" /> {t.authorizedThermal}
          </h3>
          <p className="text-xs text-gray-450 dark:text-slate-400 leading-relaxed">
            {t.minsanteThermalDesc}
          </p>

          <div className="space-y-2.5">
            {[
              { component: t.thermalChamber1, setting: t.thermalChamber1Desc },
              { component: t.thermalChamber2, setting: t.thermalChamber2Desc },
              { component: t.thermalChamber3, setting: t.thermalChamber3Desc },
            ].map(col => (
              <div key={col.component} className="flex justify-between items-center text-xs p-2 bg-slate-50/50 dark:bg-slate-950/20 rounded-lg border border-slate-100/50 dark:border-slate-800/30 transition-colors">
                <span className="font-semibold text-slate-700 dark:text-slate-350">{col.component}</span>
                <span className="font-mono text-medgreen-600 dark:text-medgreen-400 font-extrabold">{col.setting}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hotlines and contacts support */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-3 transition-colors">
          <h3 className="font-extrabold text-gray-900 dark:text-slate-100 text-sm flex items-center gap-1.5">
            <PhoneCall size={16} className="text-medgreen-500" /> {t.sanitationHotlines}
          </h3>
          <p className="text-xs text-gray-450 dark:text-slate-400 leading-relaxed">
            {t.sanitationHotlinesDesc}
          </p>

          <div className="space-y-3 font-semibold text-xs text-slate-700 dark:text-slate-300">
            <div className="p-2 bg-slate-50/80 dark:bg-slate-950/30 rounded-lg border border-slate-100 dark:border-slate-800 flex justify-between items-center transition-colors">
              <span>{t.minsantePublicHygiene}</span>
              <a href="tel:+23722221345" className="text-medgreen-500 font-bold hover:underline font-mono">
                +237 222 21 34 50
              </a>
            </div>
            <div className="p-2 bg-slate-50/80 dark:bg-slate-950/30 rounded-lg border border-slate-100 dark:border-slate-800 flex justify-between items-center transition-colors">
              <span>{t.doualaWasteUnit}</span>
              <a href="tel:+23733342567" className="text-medgreen-500 font-bold hover:underline font-mono">
                +237 333 42 56 70
              </a>
            </div>
            <div className="p-2 bg-slate-50/80 dark:bg-slate-950/30 rounded-lg border border-slate-100 dark:border-slate-800 flex justify-between items-center transition-colors">
              <span>{t.nationalSanitationCommission}</span>
              <span className="text-gray-450 dark:text-slate-500 font-mono italic text-[11px]">channel_119_VHF</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
