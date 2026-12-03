import React, { useState, useEffect } from 'react';

export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(progress);
      setVisible(scrollTop > 300);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!visible) return null;

  return (
    <button
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
      className="fixed bottom-6 right-20 sm:right-24 z-40 w-10 h-10 rounded-full bg-white dark:bg-[#131b2e] text-[#006948] dark:text-[#85f8c4] shadow-lg border border-[#bccac0]/30 hover:shadow-xl hover:scale-110 active:scale-95 transition-all flex items-center justify-center cursor-pointer group"
    >
      <svg className="absolute w-full h-full -rotate-90 pointer-events-none p-0.5">
        <circle
          cx="18"
          cy="18"
          r="16"
          className="text-gray-200 dark:text-gray-800"
          strokeWidth="2"
          stroke="currentColor"
          fill="transparent"
        />
        <circle
          cx="18"
          cy="18"
          r="16"
          className="text-[#006948] dark:text-[#85f8c4] transition-all duration-150"
          strokeWidth="2"
          strokeDasharray={100}
          strokeDashoffset={100 - scrollProgress}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
        />
      </svg>
      <span className="material-symbols-outlined text-lg group-hover:-translate-y-0.5 transition-transform">
        arrow_upward
      </span>
    </button>
  );
};
