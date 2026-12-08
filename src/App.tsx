/**
 * Coral Health Checker
 * Based on Google Teachable Machine model: https://teachablemachine.withgoogle.com/models/mOT4z1xRy/
 * Layout faithfully matching notebook design sketch by Team 1 / Jesvin Ruble.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  AlertCircle,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Waves,
} from 'lucide-react';
import {
  AnalysisRecord,
  PredictionResult,
  TeachableMachineModel,
} from './types';
import {
  classifyImage,
  determineStatusType,
  loadModel,
  MODEL_URL,
} from './utils/classifier';
import { isCoralPhoto, loadCoralGate } from './utils/coralGate';
import {
  SketchHeader,
  SketchLeftAnnotation,
  SketchRightAnnotation,
} from './components/SketchAnnotations';
import { UploadDropzone } from './components/UploadDropzone';
import { ResultsDisplay } from './components/ResultsDisplay';
import { HistoryList } from './components/HistoryList';
import { QrCodeModal } from './components/QrCodeModal';

export default function App() {
  // Model state
  const [model, setModel] = useState<TeachableMachineModel | null>(null);
  const [modelStatus, setModelStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [modelErrorMessage, setModelErrorMessage] = useState<string | null>(null);

  // Active analysis state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);

  // Message shown instead of results when a photo is rejected
  const [notice, setNotice] = useState<string | null>(null);
  // Lets a newer upload (or Remove) cancel an older, slower analysis
  const runIdRef = useRef(0);

  // History state (last 5 results, in-memory)
  const [history, setHistory] = useState<AnalysisRecord[]>([]);

  // QR code modal state
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // Ref to hold the active loaded model instance
  const modelRef = useRef<TeachableMachineModel | null>(null);

  // 1. Load Teachable Machine Model on Mount
  const initializeModel = useCallback(async () => {
    setModelStatus('loading');
    setModelErrorMessage(null);

    try {
      const loaded = await loadModel(MODEL_URL);
      modelRef.current = loaded;
      setModel(loaded);
      setModelStatus('ready');
    } catch (err) {
      console.error('Failed to load coral model:', err);
      setModelStatus('error');
      setModelErrorMessage(
        'Unable to load the coral classification model. Please check your internet connection and verify that the hosted model URL is accessible.'
      );
    }
  }, []);

  useEffect(() => {
    initializeModel();
    // Start downloading the coral checker early so the first upload is faster
    loadCoralGate().catch((err) => console.warn('Coral checker not loaded yet:', err));
  }, [initializeModel]);

  // 2. Classify an Image DataURL
  const runClassification = useCallback(
    async (imageUrl: string, fileName?: string) => {
      const activeModel = modelRef.current;
      if (!activeModel) return;

      const runId = ++runIdRef.current;
      setIsAnalyzing(true);
      setNotice(null);
      setPredictions([]);
      try {
        // Load into HTMLImageElement
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = imageUrl;

        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('Failed to render selected image'));
        });

        // Gate: only real coral photos reach the health model
        let isCoral: boolean;
        try {
          isCoral = await isCoralPhoto(imageUrl);
        } catch (err) {
          console.error('Coral checker failed:', err);
          if (runId === runIdRef.current) {
            setNotice('The photo checker could not run. Check your internet connection and upload the photo again.');
          }
          return;
        }
        if (runId !== runIdRef.current) return;
        if (!isCoral) {
          setNotice('This does not look like a coral. Please upload a real coral photo.');
          return;
        }

        const results = await classifyImage(activeModel, img);
        if (runId !== runIdRef.current) return;
        setPredictions(results);

        if (results.length > 0) {
          const topResult = results[0];
          const newRecord: AnalysisRecord = {
            id: `scan-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            timestamp: Date.now(),
            imageUrl,
            topClass: topResult.className,
            topConfidence: topResult.probability,
            predictions: results,
            statusType: determineStatusType(topResult.className),
          };

          // Keep strictly the last 5 scans in-memory
          setHistory((prev) => [newRecord, ...prev].slice(0, 5));
        }
      } catch (err) {
        console.error('Inference error:', err);
        if (runId === runIdRef.current) {
          setNotice('This image could not be opened. Please upload a different photo.');
        }
      } finally {
        if (runId === runIdRef.current) setIsAnalyzing(false);
      }
    },
    []
  );

  // Handle image selected from dropzone/file input
  const handleImageSelected = (dataUrl: string, fileName: string) => {
    setPreviewUrl(dataUrl);
    runClassification(dataUrl, fileName);
  };

  // Clear preview and active predictions
  const handleClearPreview = () => {
    runIdRef.current++;
    setIsAnalyzing(false);
    setNotice(null);
    setPreviewUrl(null);
    setPredictions([]);
  };

  // Select historical record to view
  const handleSelectHistoryRecord = (record: AnalysisRecord) => {
    runIdRef.current++;
    setIsAnalyzing(false);
    setNotice(null);
    setPreviewUrl(record.imageUrl);
    setPredictions(record.predictions);
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  // Clear in-memory history
  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="min-h-screen bg-[#edf4f9] text-slate-800 flex flex-col justify-between selection:bg-sky-200">
      {/* Background notebook paper subtle ruled texture */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: 'linear-gradient(#dbe8f3 1px, transparent 1px)',
          backgroundSize: '100% 32px',
        }}
      />

      {/* Top Left CORALIX Brand Logo & Text */}
      <a
        href="/"
        className="fixed top-3 left-3 sm:top-5 sm:left-6 z-40 flex items-center gap-2.5 sm:gap-3 select-none no-underline transition-opacity hover:opacity-90"
        aria-label="CORALIX Home"
      >
        <img
          src="/bombo.png"
          alt="CORALIX Logo"
          className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full object-cover shrink-0"
        />
        <span
          className="text-xl sm:text-2xl font-black tracking-tight text-black uppercase leading-none"
          style={{
            fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif",
            letterSpacing: '-0.03em',
          }}
        >
          CORALIX
        </span>
      </a>

      {/* Top Right QR Code Button */}
      <button
        type="button"
        onClick={() => setIsQrModalOpen(true)}
        aria-label="Scan or view QR code to share"
        title="View QR Code & shareable link"
        className="fixed top-3.5 right-3.5 sm:top-5 sm:right-5 z-40 bg-[#fefcf8]/95 hover:bg-white text-slate-700 hover:text-sky-700 p-2 sm:px-3 sm:py-2 rounded-2xl border border-[#e2dcd0] shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-2 cursor-pointer group"
      >
        {/* Simple clean SVG of a QR code */}
        <svg
          className="w-5 h-5 text-sky-700 group-hover:scale-105 transition-transform"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <path d="M14 14h2v2h-2z" fill="currentColor" stroke="none" />
          <path d="M19 14h2v5h-2z" fill="currentColor" stroke="none" />
          <path d="M14 19h5v2h-5z" fill="currentColor" stroke="none" />
          <path d="M7 7h.01" strokeWidth="3" />
          <path d="M18 7h.01" strokeWidth="3" />
          <path d="M7 18h.01" strokeWidth="3" />
        </svg>
        <span className="text-xs font-bold text-slate-700 group-hover:text-sky-900 hidden sm:inline">
          QR Code
        </span>
      </button>

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        {/* Model Loading / Error Status Banners */}
        {modelStatus === 'loading' && (
          <div 
            role="status"
            className="mb-4 p-3.5 bg-sky-100/90 border border-sky-300 rounded-2xl flex items-center justify-between shadow-xs text-sky-900 text-xs sm:text-sm font-medium animate-pulse"
          >
            <div className="flex items-center gap-2.5">
              <Loader2 className="w-4 h-4 animate-spin text-sky-700" />
              <span>Loading on-device model from Google Teachable Machine...</span>
            </div>
            <span className="text-[11px] font-mono text-sky-700/80 hidden sm:inline">
              TensorFlow.js 1.3.1
            </span>
          </div>
        )}

        {modelStatus === 'error' && (
          <div 
            role="alert"
            className="mb-4 p-4 bg-rose-50 border-2 border-rose-300 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-rose-900 text-xs sm:text-sm shadow-sm"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Model Loading Failed</p>
                <p className="mt-0.5 text-rose-700">
                  {modelErrorMessage || 'Check your internet connection and the model link.'}
                </p>
                <p className="text-[11px] font-mono mt-1 text-slate-500 break-all">
                  Target: {MODEL_URL}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={initializeModel}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Connection
            </button>
          </div>
        )}

        {/* Paper Sketch Header */}
        <SketchHeader />

        {/* Core Layout: Left annotation + Center Upload & Bar Chart + Right annotation */}
        <main className="mt-4 sm:mt-6">
          <div className="flex flex-col lg:flex-row items-start justify-center gap-1 lg:gap-2">
            {/* Desktop Left Annotation from paper sketch */}
            <div className="hidden lg:flex w-60 shrink-0 pt-8 justify-end">
              <SketchLeftAnnotation />
            </div>

            {/* Center Column: Matches the exact sketch box and capsule bars */}
            <div className="w-full max-w-xl mx-auto flex flex-col items-center">
              {/* Mobile annotations summary */}
              <div className="flex lg:hidden w-full items-center justify-between gap-3 mb-4 px-1">
                <div className="flex-1 bg-[#fefcf8] border border-[#e8e2d5] rounded-xl p-3 shadow-xs text-left relative overflow-hidden">
                  <div className="w-1 h-full absolute left-0 top-0 bg-[#1e5f8a] rounded-r-full" />
                  <span className="text-[10px] font-bold text-[#1e5f8a] tracking-wider uppercase block pl-1">
                    Objective
                  </span>
                  <span 
                    className="font-bold text-[#102a43] text-base leading-tight block pl-1 mt-0.5" 
                    style={{ fontFamily: "'Caveat', cursive, sans-serif" }}
                  >
                    Checks healthy vs bleached
                  </span>
                </div>
                <div className="flex-1 bg-[#fefcf8] border border-[#e8e2d5] rounded-xl p-3 shadow-xs text-left relative overflow-hidden">
                  <div className="w-1 h-full absolute left-0 top-0 bg-[#1e5f8a] rounded-r-full" />
                  <span className="text-[10px] font-bold text-[#1e5f8a] tracking-wider uppercase block pl-1">
                    Project Lead
                  </span>
                  <span 
                    className="font-bold text-[#102a43] text-base leading-tight block pl-1 mt-0.5" 
                    style={{ fontFamily: "'Caveat', cursive, sans-serif" }}
                  >
                    Made by Jesvin Ruble
                  </span>
                </div>
              </div>

              {/* Dashed Upload Box from paper sketch */}
              <UploadDropzone
                onImageSelected={handleImageSelected}
                previewUrl={previewUrl}
                onClearPreview={handleClearPreview}
                isModelReady={modelStatus === 'ready'}
                isAnalyzing={isAnalyzing}
              />

              {/* Horizontal Probability Bars & Top Result from sketch */}
              {notice ? (
                <div
                  role="alert"
                  className="w-full mt-6 p-5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-900 flex items-center gap-3 shadow-sm"
                >
                  <AlertCircle className="w-6 h-6 text-amber-600 shrink-0" />
                  <p className="text-sm md:text-base font-bold">{notice}</p>
                </div>
              ) : isAnalyzing ? (
                <p role="status" className="w-full mt-6 text-center text-sm text-slate-500">
                  Checking your photo... the first time can take a few minutes.
                </p>
              ) : (
                <ResultsDisplay
                  predictions={predictions}
                  isAnalyzing={isAnalyzing}
                />
              )}

              {/* In-memory History of last 5 scans */}
              <HistoryList
                history={history}
                onClearHistory={handleClearHistory}
                onSelectRecord={handleSelectHistoryRecord}
              />
            </div>

            {/* Desktop Right Annotation from paper sketch */}
            <div className="hidden lg:flex w-60 shrink-0 pt-8 justify-start">
              <SketchRightAnnotation />
            </div>
          </div>
        </main>
      </div>

      {/* QR Code Sharing Modal */}
      <QrCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
      />

      {/* Footer Disclaimer as specified */}
      <footer className="relative z-10 w-full mt-12 py-6 border-t border-slate-200/80 bg-white/60 backdrop-blur-xs text-center px-4">
        <div className="max-w-3xl mx-auto space-y-1.5">
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 font-medium">
            <ShieldCheck className="w-4 h-4 text-sky-600" />
            <span>Screening aid only, not a professional diagnosis. Accuracy depends on the photos the model was trained on.</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Coral Health Checker • Created with Teachable Machine by Team 1 / Jesvin Ruble
          </div>
        </div>
      </footer>
    </div>
  );
}
