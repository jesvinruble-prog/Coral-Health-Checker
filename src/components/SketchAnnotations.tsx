import React from 'react';

export const SketchHeader: React.FC = () => {
  return (
    <header className="text-center pt-20 sm:pt-10 pb-4 relative z-10">
      <div className="inline-block relative">
        <h1 
          className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#0f2b48]"
          style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
        >
          Coral Health Check
        </h1>
        <div className="flex items-center justify-center gap-2 mt-1">
          <span 
            className="text-2xl md:text-3xl text-sky-800 font-bold"
            style={{ fontFamily: "'Caveat', cursive, sans-serif" }}
          >
            By Team 1
          </span>
          <span className="w-16 h-0.5 bg-sky-600/40 rounded-full inline-block mt-1"></span>
        </div>
      </div>
    </header>
  );
};

export const SketchLeftAnnotation: React.FC = () => {
  return (
    <div className="flex flex-col items-center text-left max-w-[230px] select-none text-slate-700">
      {/* Left text card - Creamy off-white, beautiful, left-aligned with gentle float animation */}
      <div 
        className="w-full text-left bg-[#fefcf8] border border-[#e8e2d5] rounded-2xl p-4 shadow-[0_8px_24px_-4px_rgba(20,45,70,0.08),0_2px_8px_-1px_rgba(20,45,70,0.04)] relative overflow-hidden transform -rotate-1 transition-all duration-300 hover:rotate-0 hover:scale-[1.02] hover:shadow-xl animate-float cursor-default"
      >
        {/* Subtle decorative masking tape */}
        <div 
          className="w-10 h-2.5 bg-[#eeddbb]/70 border-x border-[#dfcca4] absolute -top-1 left-1/2 -translate-x-1/2 rounded-[1px] shadow-2xs" 
          aria-hidden="true"
        />

        {/* Delicate left marker bar */}
        <div className="w-1 h-7 rounded-full bg-[#1e5f8a]/50 absolute left-2.5 top-4" />

        <div className="pl-3">
          <div className="inline-flex items-center text-[10px] font-bold tracking-wider uppercase text-[#1e5f8a] bg-[#eaf3f9] px-2 py-0.5 rounded-full mb-1.5 font-sans">
            Objective
          </div>
          <p 
            className="text-2xl leading-snug font-bold text-[#102a43]"
            style={{ fontFamily: "'Caveat', cursive, sans-serif" }}
          >
            It checks whether if a coral is healthy or bleached!
          </p>
        </div>
      </div>

      {/* Left arrow: starts at the center below the note text, curves across in one clear, graceful sweep and points directly into the box */}
      <div className="mt-4 w-full flex justify-end pl-8">
        <svg 
          className="w-36 h-14 text-[#2b6cb0] drop-shadow-xs transition-transform duration-300 animate-pulse-subtle" 
          viewBox="0 0 140 70" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="3.2" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {/* One clear, smooth curve starting at the horizontal center below the note and ending at the box */}
          <path d="M 22 10 Q 55 58, 130 52" />
          {/* Arrowhead pointed directly at the upload box */}
          <path d="M 112 40 L 130 52 L 114 62" />
        </svg>
      </div>
    </div>
  );
};

export const SketchRightAnnotation: React.FC = () => {
  return (
    <div className="flex flex-col items-center text-left max-w-[230px] select-none text-slate-700">
      {/* Right text card - Creamy off-white, beautiful, left-aligned with gentle delayed float animation */}
      <div 
        className="w-full text-left bg-[#fefcf8] border border-[#e8e2d5] rounded-2xl p-4 shadow-[0_8px_24px_-4px_rgba(20,45,70,0.08),0_2px_8px_-1px_rgba(20,45,70,0.04)] relative overflow-hidden transform rotate-1 transition-all duration-300 hover:rotate-0 hover:scale-[1.02] hover:shadow-xl animate-float-delayed cursor-default"
      >
        {/* Subtle decorative masking tape */}
        <div 
          className="w-10 h-2.5 bg-[#eeddbb]/70 border-x border-[#dfcca4] absolute -top-1 left-1/2 -translate-x-1/2 rounded-[1px] shadow-2xs" 
          aria-hidden="true"
        />

        {/* Delicate left marker bar */}
        <div className="w-1 h-7 rounded-full bg-[#1e5f8a]/50 absolute left-2.5 top-4" />

        <div className="pl-3">
          <div className="inline-flex items-center text-[10px] font-bold tracking-wider uppercase text-[#1e5f8a] bg-[#eaf3f9] px-2 py-0.5 rounded-full mb-1.5 font-sans">
            Project Lead
          </div>
          <div 
            className="text-2xl leading-snug font-bold text-slate-700"
            style={{ fontFamily: "'Caveat', cursive, sans-serif" }}
          >
            <div>Made by</div>
            <div className="text-3xl font-extrabold text-[#102a43] mt-0.5">Jesvin Ruble</div>
          </div>
        </div>
      </div>

      {/* Right arrow: starts at the center below the note text, curves across in one clear, graceful sweep and points directly into the box */}
      <div className="mt-4 w-full flex justify-start pr-8">
        <svg 
          className="w-36 h-14 text-[#2b6cb0] drop-shadow-xs transition-transform duration-300 animate-pulse-subtle" 
          viewBox="0 0 140 70" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="3.2" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {/* One clear, smooth curve starting at the horizontal center below the note and ending at the box */}
          <path d="M 118 10 Q 85 58, 10 52" />
          {/* Arrowhead pointed directly at the upload box */}
          <path d="M 28 40 L 10 52 L 26 62" />
        </svg>
      </div>
    </div>
  );
};
