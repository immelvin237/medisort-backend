/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { 
  Activity, ShieldAlert, CheckCircle2, TrendingUp, 
  Menu, X, BookOpen, Settings as SettingsIcon, History as HistoryIcon,
  LogOut, UserCheck, Shield, HelpCircle, ArrowUpRight,
  Sun, Moon, Globe
} from "lucide-react";

import { WasteClassificationResult, ClassificationLog, WasteCategory, User } from "./types";
import { INITIAL_HISTORY } from "./constants";
import { TRANSLATIONS } from "./translations";

// Sub-views
import DashboardView from "./components/DashboardView";
import UploadView from "./components/UploadView";
import ResultView from "./components/ResultView";
import HistoryView from "./components/HistoryView";
import GuideView from "./components/GuideView";
import SettingsView from "./components/SettingsView";
import AuthView from "./components/AuthView";

import medisortLogo from "./assets/images/medisort_logo_1781417596196.jpg";

export default function App() {
  // Theme & language settings state
  const [lang, setLang] = useState<'en' | 'fr'>(() => {
    return (localStorage.getItem("medisort_lang") as 'en' | 'fr') || 'en';
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem("medisort_theme") as 'light' | 'dark') || 'light';
  });

  // Toggle theme class on document element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem("medisort_theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("medisort_lang", lang);
  }, [lang]);

  // Navigation & session state
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("medisort_current_user_v1");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse current user session", e);
      }
    }
    return null;
  });

  const [activePage, setActivePage] = useState<string>("dashboard");
  const [operator, setOperator] = useState<string>(() => {
    const saved = localStorage.getItem("medisort_current_user_v1");
    if (saved) {
      try {
        const user = JSON.parse(saved);
        return user.operator;
      } catch (e) {}
    }
    return "Dr. Jean-Pierre";
  });

  const [facility, setFacility] = useState<string>(() => {
    const saved = localStorage.getItem("medisort_current_user_v1");
    if (saved) {
      try {
        const user = JSON.parse(saved);
        return user.facility;
      } catch (e) {}
    }
    return "Hôpital Général de Douala";
  });
  
  // Stored classifications logs with local persistence
  const [logs, setLogs] = useState<ClassificationLog[]>(() => {
    const cached = localStorage.getItem("medisort_ledger_v1");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (err) {
        console.error("Cache parsing error:", err);
      }
    }
    return INITIAL_HISTORY;
  });

  // Sync logs data to local persistence
  useEffect(() => {
    localStorage.setItem("medisort_ledger_v1", JSON.stringify(logs));
  }, [logs]);

  // Current classification active state
  const [currentResult, setCurrentResult] = useState<WasteClassificationResult | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);

  // Responsive Drawer/Mobile menu toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // State handlers
  const handleLogout = () => {
    localStorage.removeItem("medisort_current_user_v1");
    setCurrentUser(null);
    setActivePage("dashboard");
    setMobileMenuOpen(false);
  };

  const handleSaveSettings = (fac: string, op: string) => {
    setFacility(fac);
    setOperator(op);

    if (currentUser) {
      const updatedUser = { ...currentUser, facility: fac, operator: op };
      setCurrentUser(updatedUser);
      localStorage.setItem("medisort_current_user_v1", JSON.stringify(updatedUser));

      // Update in registry list
      const usersRaw = localStorage.getItem("medisort_users_v1");
      if (usersRaw) {
        try {
          const users: User[] = JSON.parse(usersRaw);
          const updatedUsers = users.map(u => 
            u.username.toLowerCase() === currentUser.username.toLowerCase()
              ? { ...u, facility: fac, operator: op }
              : u
          );
          localStorage.setItem("medisort_users_v1", JSON.stringify(updatedUsers));
        } catch (e) {
          console.error("Failed to update user profile in registry", e);
        }
      }
    }
  };

  const handleClassificationResult = (result: WasteClassificationResult, rawImage: string) => {
    setCurrentResult(result);
    setCurrentImage(rawImage);
    setActivePage("result");
  };

  const handleCommitResult = () => {
    if (currentResult && currentImage) {
      const newLogEntry: ClassificationLog = {
        ...currentResult,
        id: `LOG-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        timestamp: new Date().toLocaleString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true
        }),
        imageUrl: currentImage,
        facility: facility,
        operator: operator,
        status: currentResult.confidence < 0.70 ? "Review Required" : "Approved"
      };

      setLogs(prev => [newLogEntry, ...prev]);
    }
  };

  const handleDeleteLog = (id: string) => {
    setLogs(prev => prev.filter(log => log.id !== id));
  };

  const handleUpdateLogStatus = (
    id: string, 
    newCategory: WasteCategory, 
    newStatus: "Approved" | "Review Required" | "Flagged"
  ) => {
    setLogs(prev => prev.map(log => {
      if (log.id === id) {
        // Look up target category container standard
        const targetContainer = newCategory === "general" ? "Black" 
                   : newCategory === "sharps" || newCategory === "infectious" ? "Yellow"
                   : newCategory === "pathological" ? "Red"
                   : newCategory === "pharmaceutical" ? "Brown" : "Orange";
                   
        return {
          ...log,
          category: newCategory,
          colorCode: targetContainer,
          status: newStatus
        };
      }
      return log;
    }));
  };

  const handleResetLedgerRecords = () => {
    setLogs(INITIAL_HISTORY);
    setActivePage("dashboard");
  };

  const handleNavigate = (page: string) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const t = TRANSLATIONS[lang];

  // Sidebar navigation options list
  const NAV_LINKS = [
    { id: "dashboard", label: t.operationalHub, icon: "📊" },
    { id: "upload", label: t.aiSortingFrame, icon: "🔬" },
    { id: "history", label: t.triageLedgers, icon: "📋" },
    { id: "guide", label: t.sanitaryHandbooks, icon: "📖" },
    { id: "settings", label: t.configsKeys, icon: "⚙️" },
  ];

  if (!currentUser) {
    return (
      <AuthView 
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          setOperator(user.operator);
          setFacility(user.facility);
        }}
        lang={lang}
        setLang={setLang}
        theme={theme}
        setTheme={setTheme}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans text-slate-800 dark:text-slate-100 antialiased selection:bg-medgreen-200 transition-colors">
      
      {/* Upper Global Header Accent (Mobile Responsive) */}
      <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-gray-150 dark:border-slate-800 h-16 px-4 md:px-6 flex items-center justify-between transition-colors">
        <div className="flex items-center gap-3">
          {/* Mobile hamburger selector */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-500 hover:text-medgreen-500 rounded-lg cursor-pointer transition-colors"
            title="Toggle responsive navigation"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="flex items-center gap-3">
            <img 
              src={medisortLogo} 
              alt="MediSort Logo" 
              className="w-10 h-10 rounded-xl object-cover shadow-md border-2 border-emerald-500/30 bg-slate-50 dark:bg-slate-900 transition-all duration-300 hover:scale-110 hover:shadow-emerald-500/20"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-slate-100 uppercase flex items-center gap-1.5 leading-none">
                {t.title} <span className="text-sm">🇨🇲</span>
              </div>
              <div className="text-[9px] text-gray-400 dark:text-slate-400 font-bold uppercase tracking-wider block mt-0.5">
                {t.subtitle}
              </div>
            </div>
          </div>
        </div>

        {/* Theme and Language Selection controls + Operator display */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-955 p-1 rounded-xl border border-gray-150 dark:border-slate-800 transition-colors">
            {/* Theme switch button */}
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="p-1.5 text-gray-500 hover:text-medgreen-500 hover:bg-white dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-all"
              title={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} className="text-yellow-400" />}
            </button>

            {/* Language toggle button */}
            <button
              onClick={() => setLang(lang === 'en' ? 'fr' : 'en')}
              className="p-1.5 text-gray-500 hover:text-medgreen-500 hover:bg-white dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-all flex items-center gap-1 text-[10px] font-black"
              title="Toggle Language / Basculer la langue"
            >
              <Globe size={13} />
              <span className="uppercase">{lang}</span>
            </button>
          </div>

          {/* Desktop Head Operator display details */}
          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <span className="text-[9px] font-bold text-gray-450 dark:text-slate-405 uppercase block">{t.activeSupervisor}</span>
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-205">{operator}</span>
            </div>

            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-medgreen-700 to-medgreen-500 text-white flex items-center justify-center font-bold text-xs shadow-sm select-none uppercase transition-transform hover:scale-105">
              {operator[0]}
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="p-1.5 text-gray-400 hover:text-red-550 dark:text-slate-500 dark:hover:text-red-400 hover:bg-red-50/50 dark:hover:bg-red-950/20 rounded-lg cursor-pointer transition-all flex items-center justify-center border border-transparent hover:border-red-200/40 dark:hover:border-red-900/30"
              title={t.logout}
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative">
        
        {/* Dynamic Nav Sidebar (Desktop Mode only) */}
        <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-gray-150 dark:border-slate-800 p-4 justify-between h-[calc(100vh-4rem)] sticky top-16 transition-colors">
          <div className="space-y-6">
            <div className="bg-slate-50 dark:bg-slate-950 border border-gray-150 dark:border-slate-800 p-3.5 rounded-xl text-xs space-y-1 transition-colors">
              <span className="text-[9px] font-bold text-medgreen-600 dark:text-medgreen-400 uppercase tracking-widest block">{t.nodeAssignment}</span>
              <p className="font-extrabold text-slate-900 dark:text-slate-100 leading-snug">{facility}</p>
              <span className="text-[9px] uppercase font-bold text-gray-400 dark:text-slate-500">{t.minsanteRegistered}</span>
            </div>

            <nav className="space-y-1">
              {NAV_LINKS.map(link => {
                const isActive = activePage === link.id || (link.id === "upload" && activePage === "result");
                return (
                  <button
                    key={link.id}
                    onClick={() => handleNavigate(link.id)}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left group cursor-pointer ${
                      isActive 
                        ? "bg-medgreen-50 dark:bg-medgreen-950/20 text-medgreen-700 dark:text-medgreen-300 border-l-4 border-medgreen-500" 
                        : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950/10 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    <span className="text-sm transition-transform group-hover:scale-110">{link.icon}</span>
                    {link.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="bg-gradient-to-br from-medgreen-900 to-medgreen-991 text-white p-4 rounded-xl relative overflow-hidden">
            <div className="text-xs font-bold mb-1">{t.whoCode}</div>
            <p className="text-[10px] text-medgreen-100 leading-normal">
              {t.whoDesc}
            </p>
            <div className="mt-3 flex justify-between items-center text-[9px] font-bold text-yellow-300">
              <span>{t.republicCameroon}</span>
              <span>{t.minsante}</span>
            </div>
          </div>
        </aside>

        {/* Dynamic Nav Drawer (Mobile Mode with smooth slide-in entry) */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-xs md:hidden" onClick={() => setMobileMenuOpen(false)}>
            <div 
              className="absolute top-0 left-0 bottom-0 bg-white dark:bg-slate-900 w-64 p-4 shadow-xl flex flex-col justify-between"
              onClick={e => e.stopPropagation()}
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-gray-150 dark:border-slate-800">
                  <span className="font-extrabold text-sm uppercase dark:text-slate-100">Navigation Triage</span>
                  <button onClick={() => setMobileMenuOpen(false)} className="text-gray-500 dark:text-slate-400 p-1 cursor-pointer">
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-1 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-gray-100 dark:border-slate-800 transition-colors">
                  <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold block">{t.nodeAssignment}</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">{facility}</span>
                </div>

                <nav className="space-y-1">
                  {NAV_LINKS.map(link => {
                    const isActive = activePage === link.id || (link.id === "upload" && activePage === "result");
                    return (
                      <button
                        key={link.id}
                        onClick={() => handleNavigate(link.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold text-left cursor-pointer ${
                          isActive 
                            ? "bg-medgreen-50 dark:bg-medgreen-950/20 text-medgreen-700 dark:text-medgreen-400 border-l-4 border-medgreen-500" 
                            : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950/10 text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        <span className="text-sm">{link.icon}</span>
                        {link.label}
                      </button>
                    );
                  })}

                  {/* Mobile Logout Button */}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold text-left text-red-650 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/10 cursor-pointer transition-colors mt-2"
                  >
                    <LogOut size={15} />
                    <span>{t.logout}</span>
                  </button>
                </nav>
              </div>

              <div className="p-3 bg-slate-100 dark:bg-slate-950 rounded-xl text-[10px] text-slate-500 dark:text-slate-400 text-center">
                <span>{t.republicCameroon} · {t.minsante}</span>
              </div>
            </div>
          </div>
        )}

        {/* Primary Workspace viewport */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-full overflow-x-hidden">
          {activePage === "dashboard" && (
            <DashboardView 
              history={logs} 
              onNavigate={handleNavigate} 
              lang={lang}
              theme={theme}
              operator={operator}
            />
          )}

          {activePage === "upload" && (
            <UploadView 
              onClassificationComplete={handleClassificationResult} 
              lang={lang}
              theme={theme}
            />
          )}

          {activePage === "result" && currentResult && currentImage && (
            <ResultView 
              result={currentResult} 
              rawImage={currentImage} 
              onSave={handleCommitResult}
              onReclassify={() => handleNavigate("upload")}
              lang={lang}
              theme={theme}
            />
          )}

          {activePage === "history" && (
            <HistoryView 
              logs={logs} 
              onDeleteLog={handleDeleteLog} 
              onUpdateStatus={handleUpdateLogStatus} 
              lang={lang}
              theme={theme}
              facility={facility}
            />
          )}

          {activePage === "guide" && (
            <GuideView 
              lang={lang}
              theme={theme}
            />
          )}

          {activePage === "settings" && (
            <SettingsView 
              key={currentUser.username}
              currentUserUsername={currentUser.username}
              currentFacility={facility}
              currentOperator={operator}
              onSaveSettings={handleSaveSettings}
              onResetLedger={handleResetLedgerRecords}
              lang={lang}
              theme={theme}
            />
          )}
        </main>
      </div>

      {/* Underbar Copyright Compliance line */}
      <footer className="bg-white dark:bg-slate-900 border-t border-gray-150 dark:border-slate-800 h-10 px-4 flex items-center justify-between text-[10px] text-gray-400 dark:text-slate-500 font-mono transition-colors">
        <span>{t.copyright}</span>
        <span className="hidden sm:inline">{t.certifiedSecure}</span>
      </footer>

    </div>
  );
}
