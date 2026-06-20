import React, { useState, useRef, useEffect } from "react";
import { Upload, Camera, Trash2, Shield, Eye, HelpCircle, AlertCircle, RefreshCw } from "lucide-react";
import { WasteClassificationResult } from "../types";
import { TRANSLATIONS } from "../translations";

interface UploadViewProps {
  onClassificationComplete: (result: WasteClassificationResult, rawImage: string) => void;
  lang: 'en' | 'fr';
  theme: 'light' | 'dark';
}

export default function UploadView({ onClassificationComplete, lang, theme }: UploadViewProps) {
  const t = TRANSLATIONS[lang];

  // Preset assets for quick simulation / instant evaluation with translation support
  const QUICK_SAMPLE_PRESETS = [
    {
      name: t.presets.syringe,
      desc: t.presets.syringeDesc,
      category: "sharps",
      url: "https://images.unsplash.com/photo-1579684389782-64d84b5e905d?auto=format&fit=crop&q=80&w=600",
    },
    {
      name: t.presets.bandages,
      desc: t.presets.bandagesDesc,
      category: "infectious",
      url: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&q=80&w=600",
    },
    {
      name: t.presets.vials,
      desc: t.presets.vialsDesc,
      category: "pharmaceutical",
      url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=600",
    },
    {
      name: t.presets.soda,
      desc: t.presets.sodaDesc,
      category: "general",
      url: "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&q=80&w=600",
    }
  ];

  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState("");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Webcam integration state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Stop camera stream safely when destroying component
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    setImageSrc(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError(lang === "fr" ? "Accès à la caméra refusé ou périphérique occupé." : "Camera access denied or device is currently occupied by another app.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        setImageSrc(dataUrl);
        stopCamera();
      }
    }
  };

  // Convert File to Base64 easily
  const processUploadedFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMessage(lang === "fr" ? "Type de fichier non pris en charge. Veuillez charger une image standard (PNG, JPG, WEBP)." : "Unsupported file type. Please upload a standard image file (PNG, JPG, WEBP).");
      return;
    }
    setErrorMessage(null);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageSrc(reader.result);
      }
    };
    reader.onerror = () => {
      setErrorMessage(lang === "fr" ? "Erreur de lecture du cliché." : "Error reading image file catalog.");
    };
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DropEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processUploadedFile(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processUploadedFile(files[0]);
    }
  };

  // Preset evaluator - loads preset image to dataUrl safely by converting
  const selectPresetSample = async (presetUrl: string) => {
    setLoading(true);
    setErrorMessage(null);
    setLoadingStage(lang === "fr" ? "Téléchargement de l'échantillon..." : "Downloading sample template...");
    setLoadingProgress(15);
    try {
      const response = await fetch(presetUrl);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setImageSrc(reader.result);
          setLoading(false);
        }
      };
    } catch (err) {
      console.error("Preset capture issue:", err);
      // Fallback directly to using the online URL as image source
      setImageSrc(presetUrl);
      setLoading(false);
    }
  };

  const triggerAnalysis = async () => {
    if (!imageSrc) return;
    setLoading(true);
    setErrorMessage(null);
    setLoadingProgress(5);

    // Staged diagnostic messages to provide clinical user feedback
    const stagesEN = [
      { prg: 10, msg: "Aligning sensor boundaries..." },
      { prg: 25, msg: "Analyzing physical density and shape characteristics..." },
      { prg: 45, msg: "Transmitting image payload context to server proxy..." },
      { prg: 65, msg: "Consulting Gemini AI clinical diagnostics engine..." },
      { prg: 82, msg: "Compiling Cameroun MINSANTE & WHO segregation protocol..." },
      { prg: 95, msg: "Structuring final waste sorting directive..." }
    ];

    const stagesFR = [
      { prg: 10, msg: "Alignement des objectifs des capteurs..." },
      { prg: 25, msg: "Analyse des propriétés géométriques et physiques..." },
      { prg: 45, msg: "Envoi des données compressées au serveur proxy..." },
      { prg: 65, msg: "Consultation du moteur de diagnostic IA Gemini..." },
      { prg: 82, msg: "Génération des protocoles de tri MINSANTE & OMS..." },
      { prg: 95, msg: "Mise en forme des directives d'élimination clinique..." }
    ];

    const stages = lang === "fr" ? stagesFR : stagesEN;

    let stageIdx = 0;
    const interval = setInterval(() => {
      if (stageIdx < stages.length) {
        setLoadingStage(stages[stageIdx].msg);
        setLoadingProgress(stages[stageIdx].prg);
        stageIdx++;
      }
    }, 450);

    try {
      const apiResponse = await fetch("/api/classify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: imageSrc, lang }),
      });

      clearInterval(interval);

      if (!apiResponse.ok) {
        const errorData = await apiResponse.json();
        throw new Error(errorData.error || `Server responded with standard exit protocol: ${apiResponse.status}`);
      }

      const classificationData: WasteClassificationResult = await apiResponse.json();
      setLoadingProgress(100);
      setLoadingStage(lang === "fr" ? "Analyse terminée d'audit !" : "Analysis complete!");
      
      // Delay briefly to allow complete state rendering
      setTimeout(() => {
        setLoading(false);
        onClassificationComplete(classificationData, imageSrc);
      }, 300);

    } catch (err: any) {
      clearInterval(interval);
      console.error("Classification stream crashed:", err);
      setErrorMessage(err.message || (lang === "fr" ? "Une erreur est survenue lors de l'analyse. Assurez-vous que votre clé d'API est configurée." : "An unexpected error occurred during classification. Ensure your Gemini API Key is correctly set."));
      setLoading(false);
    }
  };

  const clearSelection = () => {
    setImageSrc(null);
    setErrorMessage(null);
    stopCamera();
  };

  return (
    <div id="upload-view" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Simulation load screen */}
      {loading && (
        <div id="analysis-modal" className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex flex-col justify-center items-center p-6 text-white text-center">
          <div className="w-full max-w-md bg-slate-800 rounded-2xl border border-slate-705 p-8 shadow-2xl space-y-6">
            <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-medgreen-500/10 border-t-medgreen-500 animate-spin" />
              <span className="text-3xl animate-pulse">🔬</span>
            </div>
            
            <div className="space-y-2">
              <p className="text-medgreen-200 font-extrabold uppercase text-xs tracking-widest">{lang === "fr" ? "Cœur Intelligent de Tri" : "MediSort Smart Core"}</p>
              <h3 className="text-xl font-bold text-white">{lang === "fr" ? "Classification IA en Cours" : "AI Classification in Progress"}</h3>
              <p className="text-sm text-slate-400 font-mono italic animate-pulse h-10 mt-1">{loadingStage}</p>
            </div>

            {/* Simulated Clinical Progress Bar */}
            <div className="space-y-1 text-left">
              <div className="flex justify-between text-xs text-slate-400 font-mono">
                <span>{lang === "fr" ? "Télémétrie de l'IA" : "Core Engine Telemetry"}</span>
                <span>{loadingProgress}%</span>
              </div>
              <div className="w-full h-3 bg-slate-700/80 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-medgreen-500 to-medgreen-100 transition-all duration-300"
                  style={{ width: `${loadingProgress}%` }}
                />
              </div>
            </div>

            <p className="text-[10px] text-slate-500 leading-normal">
              {lang === "fr" ? "Traitement aligné de tri clinique sécurisé." : "Operating under strict automated clinical container alignment rules. Secure payload transmission active."}
            </p>
          </div>
        </div>
      )}

      {/* Left panel - Main workspace: Webcam and Files */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">{t.wasteCaptureTitle}</h2>
            <p className="text-xs text-gray-400">{t.wasteCaptureDesc}</p>
          </div>

          {errorMessage && (
            <div id="error-banner" className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-xl p-4 flex gap-3 text-red-750 dark:text-red-400 text-xs transition-colors">
              <AlertCircle size={18} className="flex-shrink-0 text-red-650 mt-0.5" />
              <div>
                <span className="font-bold uppercase tracking-wider block mb-1">{t.diagnosticException}</span>
                <p className="leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Interactive Capture Frame */}
          <div className="relative">
            {cameraActive ? (
              /* Camera Active Screen */
              <div className="w-full h-80 rounded-2xl bg-black overflow-hidden relative border border-gray-200 dark:border-slate-800 flex flex-col justify-center items-center shadow-inner">
                <video 
                  ref={videoRef} 
                  playsInline 
                  className="w-full h-full object-cover"
                />
                
                <div className="absolute top-4 left-4 right-4 flex justify-between items-center bg-black/60 backdrop-blur-xs py-2 px-3 rounded-lg border border-white/10">
                  <span className="text-[10px] text-yellow-300 uppercase font-mono tracking-widest flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-red-600 animate-ping inline-block" />
                    {t.cameraStreamActive}
                  </span>
                  <button 
                    onClick={stopCamera}
                    className="text-white text-xs bg-red-700/80 hover:bg-red-700 px-3 py-1 rounded-md font-semibold cursor-pointer"
                  >
                    {t.shutOff}
                  </button>
                </div>

                <div className="absolute bottom-6 inset-x-0 flex justify-center">
                  <button
                    onClick={capturePhoto}
                    className="w-16 h-16 rounded-full bg-white text-slate-900 flex items-center justify-center font-bold text-lg hover:scale-105 active:scale-95 transition-all shadow-xl shadow-black/40 border-4 border-medgreen-500 cursor-pointer"
                    title="Snap classification scan"
                  >
                    <span className="text-xl">📸</span>
                  </button>
                </div>
              </div>
            ) : imageSrc ? (
              /* Image Loaded / Pre-visualized Screen */
              <div className="w-full rounded-2xl bg-slate-900 overflow-hidden border border-gray-200 dark:border-slate-850 relative flex flex-col items-center justify-center group h-80 shadow-md">
                <img 
                  src={imageSrc} 
                  alt="Candidate for classification" 
                  className="w-full h-full object-contain"
                />

                <div className="absolute top-4 left-4 right-4 flex justify-between items-center bg-black/60 backdrop-blur-xs py-2 px-3 rounded-lg border border-white/10 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-[10px] text-medgreen-400 font-mono uppercase font-bold tracking-widest">
                    {t.selectedImage}
                  </span>
                  <button 
                    onClick={clearSelection}
                    className="text-white bg-slate-800 hover:bg-red-700/80 p-1.5 rounded-lg transition-colors cursor-pointer"
                    title="Delete and reload"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="absolute bottom-4 inset-x-0 flex justify-center gap-3">
                  <button
                    id="btn-trigger-ai"
                    onClick={triggerAnalysis}
                    className="flex items-center gap-2 bg-gradient-to-r from-medgreen-500 to-medgreen-600 text-white hover:from-medgreen-600 hover:to-medgreen-700 font-extrabold text-sm px-6 py-3 rounded-xl shadow-lg shadow-black/80 transition-all cursor-pointer"
                  >
                    <span>⚡</span> {t.triggerAnalysis}
                  </button>
                </div>
              </div>
            ) : (
              /* Drag and Drop Zone */
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full min-h-80 rounded-2xl border-2 border-dashed flex flex-col justify-center items-center p-8 text-center cursor-pointer transition-all ${
                  isDragging 
                    ? "border-medgreen-500 bg-medgreen-50/50 dark:bg-slate-800" 
                    : "border-gray-200 dark:border-slate-800 hover:border-medgreen-500 hover:bg-gray-50/50 dark:hover:bg-slate-800 bg-slate-50/20"
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  accept="image/*" 
                />

                <div className="w-14 h-14 rounded-full bg-medgreen-50 dark:bg-medgreen-950/30 text-medgreen-500 flex items-center justify-center mb-4 ring-8 ring-medgreen-50/30">
                  <Upload size={24} />
                </div>

                <h4 className="font-extrabold text-gray-800 dark:text-slate-200 text-base mb-1">{t.dragDropTitle}</h4>
                <p className="text-xs text-gray-400 mb-6">{t.dragDropDesc}</p>
                
                <div className="flex items-center gap-3">
                  <button 
                    type="button"
                    className="bg-white dark:bg-slate-800 border border-gray-205 dark:border-slate-700 hover:border-medgreen-500 dark:hover:border-medgreen-500 hover:text-medgreen-500 font-bold text-xs text-gray-750 dark:text-slate-300 px-4 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    {t.browseFiles}
                  </button>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">{t.or}</span>
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      startCamera();
                    }}
                    className="bg-slate-100 dark:bg-slate-800 border border-transparent dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Camera size={14} /> {t.openLiveCamera}
                  </button>
                </div>

                {cameraError && (
                  <p className="text-[10px] text-red-500 font-semibold mt-3 max-w-sm">{cameraError}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Cameroon Hospital Triage instructions */}
        <div className="bg-slate-550/20 hover:bg-slate-100 dark:hover:bg-slate-850/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex gap-3 text-xs text-slate-650 dark:text-slate-400 items-start transition-colors">
          <Shield size={18} className="text-medgreen-500 mt-0.5 flex-shrink-0" />
          <div className="space-y-1">
            <span className="font-bold text-slate-850 dark:text-slate-200 block">{t.minsanteMandateTitle}</span>
            <p className="leading-relaxed">
              {t.minsanteMandateDesc}
            </p>
          </div>
        </div>
      </div>

      {/* Right panel - Presets sandbox for easy simulation */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm space-y-4 transition-colors">
          <div className="space-y-1">
            <h3 className="font-bold text-gray-900 dark:text-slate-100 text-sm flex items-center gap-2">
              <span>🗂️</span> {t.sandboxPresets}
            </h3>
            <p className="text-[11px] text-gray-400 leading-normal">
              {t.sandboxPresetsDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {QUICK_SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => selectPresetSample(preset.url)}
                className="group flex gap-3 p-2.5 rounded-xl border border-gray-100 dark:border-slate-800 hover:border-medgreen-500 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-medgreen-50/20 dark:hover:bg-medgreen-950/20 text-left transition-all cursor-pointer"
              >
                <div className="w-16 h-16 rounded-lg bg-gray-100 dark:bg-slate-800 overflow-hidden flex-shrink-0 relative">
                  <img 
                    src={preset.url} 
                    alt={preset.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white text-xs">✨</span>
                  </div>
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <div className="font-extrabold text-xs text-gray-850 dark:text-slate-200 truncate">{preset.name}</div>
                  <div className="text-[10px] text-gray-450 dark:text-gray-450 line-clamp-2 mt-0.5">{preset.desc}</div>
                  <span className="text-[8px] font-bold text-medgreen-600 uppercase mt-1 tracking-wider block">
                    Type: {preset.category}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="border-t border-gray-100 dark:border-slate-800 pt-3 text-center">
            <span className="text-[10px] text-gray-400 font-mono block">
              {t.imagesRetrieved}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
