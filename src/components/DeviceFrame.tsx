import React from 'react';

interface DeviceFrameProps {
  children: React.ReactNode;
}

export const DeviceFrame: React.FC<DeviceFrameProps> = ({ children }) => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#FAF8F4] dark:bg-[#0C0C0E] flex flex-col transition-colors duration-200 font-sans text-stone-900 dark:text-zinc-100 selection:bg-orange-200 selection:text-stone-950 dark:selection:bg-orange-900/60 dark:selection:text-white">
      {/* WCAG 2.2 Skip to Main Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-orange-600 focus:text-white focus:rounded-xl focus:font-bold focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to main content
      </a>

      {/* Full-Width Responsive Application Shell */}
      <div className="w-full flex-1 flex flex-col min-h-screen relative">
        {children}
      </div>
    </div>
  );
};
