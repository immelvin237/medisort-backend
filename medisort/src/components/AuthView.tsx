/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Lock, User, Building, UserCheck, ShieldAlert, CheckCircle2,
  Globe, Sun, Moon, Eye, EyeOff, Activity, Info
} from "lucide-react";
import { TRANSLATIONS } from "../translations";
import { User as UserType } from "../types";
import medisortLogo from "../assets/images/medisort_logo_1781417596196.jpg";

interface AuthViewProps {
  onAuthSuccess: (user: UserType) => void;
  lang: 'en' | 'fr';
  setLang: (lang: 'en' | 'fr') => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export default function AuthView({ onAuthSuccess, lang, setLang, theme, setTheme }: AuthViewProps) {
  const t = TRANSLATIONS[lang];
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [operator, setOperator] = useState("Dr. Jean-Pierre");
  const [facility, setFacility] = useState("Hôpital Général de Douala");

  // Feedback states
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validate inputs
    if (!username.trim() || !password.trim()) {
      setError(t.fillAllFields);
      return;
    }

    if (!isLogin && (!operator.trim() || !facility.trim())) {
      setError(t.fillAllFields);
      return;
    }

    // Load existing users
    const usersRaw = localStorage.getItem("medisort_users_v1");
    let users: UserType[] = [];
    if (usersRaw) {
      try {
        users = JSON.parse(usersRaw);
      } catch (err) {
        console.error("Failed to parse local users registry", err);
      }
    }

    const cleanedUsername = username.trim().toLowerCase();

    if (isLogin) {
      // Find matching user
      const user = users.find(u => u.username.toLowerCase() === cleanedUsername);
      if (!user || user.passwordHash !== password) {
        setError(t.invalidCredentials);
        return;
      }

      setSuccess(lang === 'fr' ? `Connexion réussie ! Bienvenue, ${user.operator}` : `Login successful! Welcome, ${user.operator}`);
      setTimeout(() => {
        onAuthSuccess(user);
      }, 1000);
    } else {
      // Sign Up: check username uniqueness
      const userExists = users.some(u => u.username.toLowerCase() === cleanedUsername);
      if (userExists) {
        setError(t.userExists);
        return;
      }

      // Register new user
      const newUser: UserType = {
        username: cleanedUsername,
        passwordHash: password, // For simulation purposes stored as plain string
        operator: operator.trim(),
        facility: facility.trim()
      };

      users.push(newUser);
      localStorage.setItem("medisort_users_v1", JSON.stringify(users));

      setSuccess(lang === 'fr' ? "Compte enregistré avec succès !" : "Account registered successfully!");
      setTimeout(() => {
        onAuthSuccess(newUser);
      }, 1000);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    setSuccess(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-4 md:p-6 transition-colors">
      
      {/* Top Page Language & Theme Bar */}
      <div className="w-full max-w-md flex justify-end gap-2 mb-4">
        <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-gray-150 dark:border-slate-800 transition-colors shadow-sm">
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="p-1.5 text-gray-500 hover:text-medgreen-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-all"
            title={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} className="text-yellow-400" />}
          </button>

          <button
            onClick={() => setLang(lang === 'en' ? 'fr' : 'en')}
            className="p-1.5 text-gray-500 hover:text-medgreen-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-all flex items-center gap-1 text-[10px] font-black"
            title="Toggle Language / Basculer la langue"
          >
            <Globe size={13} />
            <span className="uppercase">{lang}</span>
          </button>
        </div>
      </div>

      {/* Main Authentication Container Card */}
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden transition-all duration-300">
        
        {/* Top visual accent matching MediSort brand */}
        <div className="bg-gradient-to-r from-emerald-600 to-medgreen-600 p-6 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/20 rounded-full blur-xl -mr-6 -mt-6"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-700/20 rounded-full blur-2xl -ml-12 -mb-12"></div>
          
          <div className="relative flex flex-col items-center gap-3">
            <img 
              src={medisortLogo} 
              alt="MediSort Logo" 
              className="w-16 h-16 rounded-2xl object-cover shadow-lg border-2 border-white/20 bg-slate-50"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 className="font-extrabold text-xl tracking-tight uppercase flex items-center justify-center gap-2 leading-none">
                {t.title} <span className="text-lg">🇨🇲</span>
              </h1>
              <p className="text-[10px] text-emerald-100 font-bold uppercase tracking-widest mt-1 block">
                {t.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 md:p-8 space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-tight flex items-center justify-center gap-1.5">
              <Activity size={16} className="text-medgreen-500" />
              {isLogin ? t.authRequired : t.createAccountTitle}
            </h2>
            <p className="text-xs text-gray-400 dark:text-slate-400 leading-normal">
              {isLogin ? t.authRequiredDesc : t.createAccountDesc}
            </p>
          </div>

          {/* Error & Success Badges */}
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-semibold animate-pulse">
              <ShieldAlert size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              <CheckCircle2 size={16} className="shrink-0 mt-0.5 animate-bounce" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Username Field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1">
                <User size={12} /> {t.usernameLabel}
              </label>
              <input
                type="text"
                placeholder={lang === 'fr' ? "ex: dr.kamga" : "e.g. dr.kamga"}
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:border-medgreen-500 text-sm font-semibold text-gray-800 dark:text-slate-100 transition-colors"
                required
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1.5 relative">
              <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1">
                <Lock size={12} /> {t.passwordLabel}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:border-medgreen-500 text-sm font-semibold text-gray-800 dark:text-slate-100 transition-colors font-mono"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-medgreen-500 cursor-pointer transition-colors"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Sign Up Exclusive Fields */}
            {!isLogin && (
              <>
                {/* Operator Name Field */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-550 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1">
                    <UserCheck size={12} /> {t.operatorNameLabel}
                  </label>
                  <input
                    type="text"
                    placeholder="Dr. Jean-Pierre"
                    value={operator}
                    onChange={e => setOperator(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:border-medgreen-500 text-sm font-semibold text-gray-800 dark:text-slate-100 transition-colors"
                    required
                  />
                </div>

                {/* Facility Name Field */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1">
                    <Building size={12} /> {t.facilityLabel}
                  </label>
                  <input
                    type="text"
                    placeholder="Hôpital Général de Douala"
                    value={facility}
                    onChange={e => setFacility(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:border-medgreen-500 text-sm font-semibold text-gray-800 dark:text-slate-100 transition-colors"
                    required
                  />
                </div>
              </>
            )}

            {/* Submit button */}
            <button
              type="submit"
              className="w-full mt-2 bg-gradient-to-r from-emerald-600 to-medgreen-600 hover:from-emerald-700 hover:to-medgreen-700 text-white font-bold text-xs uppercase py-3 rounded-xl transition-all hover:scale-102 shadow-md hover:shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-2"
            >
              <Lock size={13} />
              {isLogin ? t.loginBtn : t.signupBtn}
            </button>
          </form>

          {/* Toggle Tab */}
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={toggleMode}
              className="text-xs font-bold text-emerald-650 dark:text-emerald-400 hover:underline cursor-pointer transition-all"
            >
              {isLogin ? t.noAccount : t.haveAccount}
            </button>
          </div>

          {/* Regulatory footnote banner */}
          <div className="bg-slate-50 dark:bg-slate-955 p-3 rounded-xl border border-gray-150 dark:border-slate-800 text-[10px] text-gray-400 dark:text-slate-500 flex items-start gap-2">
            <Info size={14} className="shrink-0 mt-0.5 text-medgreen-550 dark:text-medgreen-400" />
            <p className="leading-normal">
              {lang === 'fr' 
                ? "MediSort CM stocke les profils d'opérateurs dans le cache du navigateur local. Aucun mot de passe n'est transmis sur internet." 
                : "MediSort CM stores operator profiles inside local browser cache. No passwords are ever transmitted over the network."}
            </p>
          </div>

        </div>
      </div>
      
      {/* Cameroon Ministry of Health compliant footer */}
      <div className="text-center text-[10px] text-gray-400 dark:text-slate-600 font-mono mt-6 max-w-xs leading-normal">
        {lang === 'fr' 
          ? "Réglementation Officielle d'Hygiène Publique du MINSANTE · Douala" 
          : "MINSANTE Official Public Hygiene Regulation · Douala Hub"}
      </div>

    </div>
  );
}
