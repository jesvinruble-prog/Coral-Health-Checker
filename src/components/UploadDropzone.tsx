import React, { useRef, useState, useEffect, DragEvent, ChangeEvent } from 'react';
import { Image as ImageIcon, RefreshCw, X, AlertCircle, ClipboardPaste } from 'lucide-react';

interface UploadDropzoneProps {
  onImageSelected: (dataUrl: string, fileName: string) => void;
  previewUrl: string | null;
  onClearPreview: () => void;
  isModelReady: boolean;
  isAnalyzing: boolean;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({
  onImageSelected,
  previewUrl,
  onClearPreview,
  isModelReady,
  isAnalyzing,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isAwaitingPaste, setIsAwaitingPaste] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [pastedUrl, setPastedUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pasteCaptureRef = useRef<HTMLDivElement>(null);

  // Detect mobile/tablet/touch device for tailored guidance
  useEffect(() => {
    const checkMobile = () => {
      const isTouch = typeof window !== 'undefined' && (('ontouchstart' in window) || (navigator.maxTouchPoints > 0));
      const isSmallOrTablet = typeof window !== 'undefined' && window.innerWidth <= 1024;
      setIsMobileDevice(Boolean(isTouch || isSmallOrTablet));
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const processFile = (file: File) => {
    setUploadError(null);
    setIsAwaitingPaste(false);

    // Validate mime type
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select or paste a valid image file (JPG, PNG, WEBP).');
      return;
    }

    // Size limit check (warn on > 25MB)
    if (file.size > 25 * 1024 * 1024) {
      setUploadError('Image is very large (>25MB). Please choose a smaller photo for optimal in-browser inference.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        onImageSelected(result, file.name || 'Pasted Image');
      }
    };
    reader.onerror = () => {
      setUploadError('Unable to read this file. Please try another image.');
    };
    reader.readAsDataURL(file);
  };

  // Helper to extract image file or URL from ClipboardEvent
  const extractImageFromClipboard = (e: ClipboardEvent): { file?: File; url?: string } | null => {
    const clipboardData = e.clipboardData;
    if (!clipboardData) return null;

    // 1. Check for files
    if (clipboardData.files && clipboardData.files.length > 0) {
      for (let i = 0; i < clipboardData.files.length; i++) {
        const file = clipboardData.files[i];
        if (file.type.startsWith('image/')) {
          return { file };
        }
      }
    }

    // 2. Check items for image blobs
    if (clipboardData.items && clipboardData.items.length > 0) {
      for (let i = 0; i < clipboardData.items.length; i++) {
        const item = clipboardData.items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) return { file };
        }
      }
    }

    // 3. Check HTML for <img> tags (common when copying from web pages)
    const html = clipboardData.getData('text/html');
    if (html) {
      const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (match && match[1]) {
        return { url: match[1] };
      }
    }

    // 4. Check plain text for image URLs or base64 data URIs
    const text = clipboardData.getData('text/plain')?.trim();
    if (text) {
      if (text.startsWith('data:image/') || /^https?:\/\/.*\.(jpe?g|png|webp|gif|bmp)(\?.*)?$/i.test(text)) {
        return { url: text };
      }
    }

    return null;
  };

  // Zero-permission button click handler
  const handlePasteFromClipboard = async (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    if (!isModelReady || isAnalyzing) return;
    setUploadError(null);

    // 1. Silently attempt async clipboard read if supported and permitted
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imageType = item.types.find((type) => type.startsWith('image/'));
          if (imageType) {
            const blob = await item.getType(imageType);
            const file = new File([blob], 'pasted-coral-image.png', { type: imageType });
            processFile(file);
            return;
          }
        }
      }
    } catch {
      // Browser permissions policy or iframe blocked direct read; fallback seamlessly below
    }

    // 2. Silently attempt reading clipboard text for image URLs
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.readText) {
        const text = (await navigator.clipboard.readText()).trim();
        if (text.startsWith('data:image/') || /^https?:\/\/.*\.(jpe?g|png|webp|gif|bmp)(\?.*)?$/i.test(text)) {
          onImageSelected(text, 'pasted-coral-image');
          setIsAwaitingPaste(false);
          return;
        }
      }
    } catch {
      // Ignore
    }

    // 3. Instead of displaying a permissions error, activate instant paste capture
    setIsAwaitingPaste(true);
    setTimeout(() => {
      pasteCaptureRef.current?.focus();
    }, 50);
  };

  // Submit manual image URL (common on mobile copying image address)
  const handleUrlSubmit = () => {
    const url = pastedUrl.trim();
    if (!url) return;
    setUploadError(null);

    if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('data:image/')) {
      setUploadError('Please enter a valid image web address (starting with http:// or https://)');
      return;
    }

    setIsAwaitingPaste(false);
    setPastedUrl('');
    onImageSelected(url, 'Linked Coral Image');
  };

  // Global & component paste listener (Ctrl+V / Cmd+V / touch paste)
  useEffect(() => {
    const handleNativePaste = (e: ClipboardEvent) => {
      if (!isModelReady || isAnalyzing) return;

      const extracted = extractImageFromClipboard(e);
      if (extracted) {
        e.preventDefault();
        setUploadError(null);
        setIsAwaitingPaste(false);
        if (extracted.file) {
          processFile(extracted.file);
        } else if (extracted.url) {
          onImageSelected(extracted.url, 'pasted-coral-image');
        }
      } else if (isAwaitingPaste) {
        setUploadError('No image detected in clipboard. Please copy an image first.');
      }
    };

    window.addEventListener('paste', handleNativePaste);
    return () => {
      window.removeEventListener('paste', handleNativePaste);
    };
  }, [isModelReady, isAnalyzing, isAwaitingPaste]);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isModelReady || isAnalyzing) return;
    setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (!isModelReady || isAnalyzing) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
    // reset input value so re-selecting same file fires change event
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleBoxClick = () => {
    if (!isModelReady || isAnalyzing || previewUrl) return;
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      {/* Hidden native input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
        id="coral-file-input"
        aria-label="Upload coral picture"
        disabled={!isModelReady || isAnalyzing}
      />

      {/* Main Dashed Box matching the drawing */}
      <div
        role="button"
        tabIndex={!previewUrl && isModelReady && !isAnalyzing ? 0 : -1}
        onClick={handleBoxClick}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !previewUrl && isModelReady && !isAnalyzing) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{ height: '345px' }}
        className={`relative w-full h-[345px] rounded-3xl border-3 border-dashed transition-all duration-300 flex flex-col items-center justify-center p-5 text-center shadow-sm overflow-hidden select-none outline-none ${
          previewUrl
            ? 'border-sky-300 bg-sky-50/50'
            : isDragOver
            ? 'border-sky-500 bg-sky-100/70 scale-[1.01]'
            : isModelReady
            ? 'border-slate-400/80 bg-white/80 hover:border-sky-600 hover:bg-sky-50/60 cursor-pointer shadow-md'
            : 'border-slate-300 bg-slate-100/60 cursor-not-allowed opacity-80'
        }`}
      >
        {/* If Image Preview is Active */}
        {previewUrl ? (
          <div className="relative w-full h-full flex flex-col items-center justify-center">
            <img
              src={previewUrl}
              alt="Selected Coral Preview"
              id="active-coral-image"
              className="w-full h-full object-contain rounded-2xl max-h-[305px]"
            />

            {/* Overlaid Actions */}
            <div className="absolute top-2 right-2 flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="bg-white/95 hover:bg-white text-slate-800 px-3 py-1.5 rounded-full text-xs font-semibold shadow-md border border-slate-200/80 flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Choose different photo"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Change
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClearPreview();
                }}
                className="bg-white/95 hover:bg-rose-50 text-rose-600 p-1.5 rounded-full shadow-md border border-slate-200/80 transition-colors cursor-pointer"
                aria-label="Remove image"
                title="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* In-flight analysis spinner */}
            {isAnalyzing && (
              <div className="absolute inset-0 bg-sky-950/40 backdrop-blur-xs rounded-2xl flex flex-col items-center justify-center text-white p-4">
                <div className="w-10 h-10 border-3 border-white border-t-transparent rounded-full animate-spin mb-3"></div>
                <p className="font-semibold text-lg drop-shadow-sm">Analyzing coral...</p>
                <p className="text-xs text-sky-100">Running on-device neural network</p>
              </div>
            )}
          </div>
        ) : isAwaitingPaste ? (
          /* Zero-Permission Instant Paste Capture State (Optimized for Mobile/Tablet & Desktop) */
          <div className="flex flex-col items-center justify-center py-2 px-3 w-full max-w-sm text-center">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 border-2 border-sky-300 flex items-center justify-center text-sky-700 mb-1.5 shadow-inner">
              <ClipboardPaste className="w-6 h-6 text-sky-600 animate-pulse" />
            </div>

            <div 
              className="text-xl sm:text-2xl font-extrabold text-[#0f2b48] tracking-tight leading-none"
              style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
            >
              {isMobileDevice ? 'Paste on Phone or Tablet' : 'Ready to Paste!'}
            </div>

            <p className="mt-1.5 text-xs text-slate-600 font-medium">
              {isMobileDevice
                ? 'Tap the box below and choose "Paste" from your phone menu'
                : (
                  <span>
                    Press <kbd className="px-2 py-0.5 bg-white border border-slate-300 rounded font-mono font-bold text-slate-800 shadow-xs">Ctrl + V</kbd> or <kbd className="px-2 py-0.5 bg-white border border-slate-300 rounded font-mono font-bold text-slate-800 shadow-xs">⌘V</kbd> to paste
                  </span>
                )}
            </p>

            {/* Clickable / touch paste capture target */}
            <div
              ref={pasteCaptureRef}
              tabIndex={0}
              role="textbox"
              aria-label="Paste image target"
              onClick={(e) => e.stopPropagation()}
              className="mt-2.5 w-full py-2.5 px-3 bg-sky-50 border-2 border-dashed border-sky-400 rounded-xl text-xs text-sky-900 font-semibold cursor-text focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-xs select-all touch-manipulation active:bg-sky-100"
            >
              <div className="flex items-center justify-center gap-1.5">
                <ClipboardPaste className="w-4 h-4 text-sky-600 shrink-0" />
                <span>{isMobileDevice ? 'Tap & hold here → select "Paste"' : 'Click here & press Paste'}</span>
              </div>
              <span className="block text-[10px] text-slate-500 font-normal mt-0.5">
                Works with copied photos & screenshots
              </span>
            </div>

            {/* Link input for images copied as URLs */}
            <div 
              className="mt-2 w-full flex items-center gap-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              <input
                type="url"
                value={pastedUrl}
                onChange={(e) => setPastedUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleUrlSubmit();
                  }
                }}
                placeholder="Or paste coral image URL (http...)"
                className="flex-1 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 min-w-0"
              />
              <button
                type="button"
                onClick={handleUrlSubmit}
                disabled={!pastedUrl.trim()}
                className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 text-white disabled:text-slate-400 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                Analyze
              </button>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsAwaitingPaste(false);
                setPastedUrl('');
              }}
              className="mt-2 text-xs text-slate-500 hover:text-slate-800 font-bold underline underline-offset-2 cursor-pointer transition-colors"
            >
              Back to Browse
            </button>
          </div>
        ) : (
          /* Empty / Upload Prompt State matching paper drawing exactly */
          <div className="flex flex-col items-center justify-center py-2 px-2 max-w-sm">
            {/* The icon from the drawing: box with downward pointing arrow */}
            <div className="mb-2.5 relative">
              <div className="w-16 h-16 rounded-2xl border-2 border-slate-700/80 flex items-center justify-center bg-sky-50 shadow-inner text-slate-800">
                <svg
                  className="w-8 h-8 text-slate-800 transform translate-y-0.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {/* Tray container */}
                  <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-4" />
                  {/* Downward arrow */}
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
            </div>

            {/* The 3-line text from the drawing */}
            <div className="space-y-0">
              <div 
                className="text-2xl md:text-3xl font-extrabold text-[#0f2b48] tracking-tight leading-none"
                style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
              >
                Upload
              </div>
              <div 
                className="text-2xl md:text-3xl font-extrabold text-[#0f2b48] tracking-tight leading-none mt-1"
                style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
              >
                Coral
              </div>
              <div 
                className="text-2xl md:text-3xl font-extrabold text-[#0f2b48] tracking-tight leading-none mt-1"
                style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
              >
                Picture
              </div>
            </div>

            <p className="mt-2 text-xs text-slate-500 font-medium">
              Drag & drop photo here or tap to select
            </p>

            {/* Action Buttons: Browse Photo & Paste Image From Clipboard */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                disabled={!isModelReady || isAnalyzing}
                className="px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white font-bold text-xs shadow-sm hover:shadow transition-all flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed touch-manipulation min-h-[40px]"
              >
                <ImageIcon className="w-4 h-4" />
                Browse Photo
              </button>

              <button
                type="button"
                onClick={handlePasteFromClipboard}
                disabled={!isModelReady || isAnalyzing}
                title="Paste image directly from clipboard (or press Ctrl+V)"
                className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 disabled:bg-slate-100 text-[#0f2b48] border border-slate-300 hover:border-sky-500 font-bold text-xs shadow-xs hover:shadow transition-all flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed touch-manipulation min-h-[40px]"
              >
                <ClipboardPaste className="w-4 h-4 text-sky-600" />
                Paste Image From Clipboard
              </button>
            </div>
          </div>
        )}
      </div>


      {/* Error message if file reading failed */}
      {uploadError && (
        <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}
    </div>
  );
};
