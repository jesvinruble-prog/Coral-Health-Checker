import React, { useState, useEffect } from 'react';
import { QrCode, X, Copy, Check, ExternalLink, Download } from 'lucide-react';

export const SITE_URL = 'https://jescoral.vercel.app/';

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QrCodeModal: React.FC<QrCodeModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [currentUrl] = useState(SITE_URL);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCopyLink = async () => {
    const urlToCopy = currentUrl || SITE_URL;
    try {
      await navigator.clipboard.writeText(urlToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for older browsers / if clipboard permission is restricted
      const textarea = document.createElement('textarea');
      textarea.value = urlToCopy;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[#fefdfa] border border-[#e8e2d5] rounded-3xl max-w-sm w-full p-6 shadow-2xl relative select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Close QR Code dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-1 pr-6">
          <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-200 text-sky-700 flex items-center justify-center mx-auto shadow-2xs">
            <QrCode className="w-5 h-5" />
          </div>
          <h2 id="qr-modal-title" className="text-xl font-bold text-[#0f2b48] tracking-tight">
            Scan QR Code
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Open Coral Health Checker on your phone or tablet
          </p>
        </div>

        {/* QR Code Image Container */}
        <div className="my-5 flex flex-col items-center">
          <div className="p-3 bg-white rounded-2xl border-2 border-dashed border-sky-200 shadow-sm">
            <img
              src="/custom-qr-code.png"
              alt="Coral Health Checker QR Code"
              className="w-52 h-52 object-contain rounded-xl"
            />
          </div>
          <span className="text-[11px] text-slate-400 mt-2 font-medium">
            Point camera at the screen to open
          </span>
        </div>

        {/* Copy Link Section */}
        <div className="space-y-2">
          <label htmlFor="shareable-link" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Shareable Link
          </label>
          <div className="flex items-center gap-2">
            <input
              id="shareable-link"
              type="text"
              readOnly
              value={currentUrl}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-mono truncate focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 shadow-2xs cursor-pointer ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-sky-600 hover:bg-sky-700 text-white'
              }`}
              title="Copy link to clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors shadow-2xs"
              title="Open site in new tab"
              aria-label="Open link in new tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Action footer */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <a
            href="/custom-qr-code.png"
            download="coral-checker-qr.png"
            className="text-sky-700 hover:text-sky-900 font-semibold flex items-center gap-1 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download QR
          </a>
          <button
            type="button"
            onClick={onClose}
            className="font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
