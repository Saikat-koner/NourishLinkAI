import React from 'react';

interface NotFoundViewProps {
  onGoHome: () => void;
  onGoLiveHub: () => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onGoHome, onGoLiveHub }) => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 rounded-2xl bg-[#006948]/10 dark:bg-white/10 text-[#006948] dark:text-[#85f8c4] flex items-center justify-center mb-4">
        <span className="material-symbols-outlined text-4xl">wrong_location</span>
      </div>

      <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#904d00] dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-3 py-1 rounded-full border border-amber-200/50 mb-2">
        Error 404: Corridor Route Not Found
      </span>

      <h1 className="text-2xl sm:text-3xl font-headline font-extrabold text-[#131b2e] dark:text-white mt-1">
        This Food Rescue Coordinate Does Not Exist
      </h1>

      <p className="max-w-md text-xs sm:text-sm text-[#6d7a72] dark:text-[#94a3b8] mt-2 mb-6 leading-relaxed">
        The dispatch node or portal link you followed is not mapped in our active GT Road spatial corridor grid. Our fleet is rerouting!
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold">
        <button
          onClick={onGoHome}
          className="px-5 py-2.5 bg-[#006948] hover:bg-[#005137] text-white rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-base">home</span>
          <span>Return to Home</span>
        </button>

        <button
          onClick={onGoLiveHub}
          className="px-5 py-2.5 bg-[#eaedff] dark:bg-[#1e293b] text-[#131b2e] dark:text-white rounded-xl hover:bg-[#d2d9f4] transition-all cursor-pointer flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-base">monitoring</span>
          <span>Open Live Operations Hub</span>
        </button>
      </div>
    </div>
  );
};
