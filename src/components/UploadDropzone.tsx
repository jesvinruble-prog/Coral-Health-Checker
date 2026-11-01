import React, { useRef, useState, DragEvent, ChangeEvent } from 'react';
import { Camera, Image as ImageIcon, RefreshCw, X, AlertCircle } from 'lucide-react';

interface UploadDropzoneProps {
  onImageSelected: (dataUrl: string, fileName: string) => void;
  previewUrl: string | null;
  onClearPreview: () => void;
  isModelReady: boolean;
  isAnalyzing: boolean;
  onOpenCamera: () => void;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({
  onImageSelected,
  previewUrl,
  onClearPreview,
  isModelReady,
  isAnalyzing,
  onOpenCamera,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    setUploadError(null);

    // Validate mime type
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, WEBP).');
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
        onImageSelected(result, file.name);
      }
    };
    reader.onerror = () => {
      setUploadError('Unable to read this file. Please try another image.');
    };
    reader.readAsDataURL(file);
  };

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

            {/* Quick Action buttons */}
            <div className="mt-3.5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                disabled={!isModelReady}
                className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white font-semibold text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Browse Photo
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenCamera();
                }}
                disabled={!isModelReady}
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 disabled:bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
              >
                <Camera className="w-3.5 h-3.5 text-sky-600" />
                Use Camera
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
