import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext.tsx';
import { LanguageInfo } from '../utils/languageData.ts';

export const LanguageSelectorModal: React.FC = () => {
  const {
    currentLanguage,
    setLanguage,
    indianLanguages,
    foreignLanguages,
    isLanguageModalOpen,
    closeLanguageModal,
    t,
  } = useLanguage();

  const [activeTab, setActiveTab] = useState<'indian' | 'foreign'>('indian');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isLanguageModalOpen) return null;

  const currentList = activeTab === 'indian' ? indianLanguages : foreignLanguages;

  const filteredList = currentList.filter(
    (lang: LanguageInfo) =>
      lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lang.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lang.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
    >
      <div
        className="w-full max-w-2xl bg-[#FAF6EE] dark:bg-[#131b2e] rounded-2xl shadow-2xl border border-[#bccac0]/40 overflow-hidden flex flex-col max-h-[85vh] animate-scale-up"
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-[#bccac0]/25 bg-white/70 dark:bg-black/20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#e2f7ec] text-[#006948] dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl">language</span>
            </div>
            <div>
              <h2 className="font-headline font-bold text-lg text-[#131b2e] dark:text-white">
                {t('languagesModalTitle')}
              </h2>
              <p className="text-xs text-[#3d4a42] dark:text-gray-300">
                Choose from 20 Indian constitutional languages and 20 major world languages
              </p>
            </div>
          </div>

          <button
            onClick={closeLanguageModal}
            type="button"
            className="p-2 rounded-xl text-[#3d4a42] dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close language selector"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Tab Switcher & Search Bar */}
        <div className="p-4 border-b border-[#bccac0]/20 bg-white/40 dark:bg-black/10 space-y-3">
          {/* Tabs */}
          <div className="flex items-center p-1 bg-[#EBE4D5] dark:bg-gray-800 rounded-xl border border-[#bccac0]/30 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('indian')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'indian'
                  ? 'bg-[#006948] text-white shadow-sm'
                  : 'text-[#3d4a42] dark:text-gray-300 hover:bg-white/60 dark:hover:bg-gray-700'
              }`}
            >
              <span>🇮🇳 {t('indianLanguagesTab')}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  activeTab === 'indian' ? 'bg-white/20' : 'bg-[#bccac0]/30'
                }`}
              >
                20
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('foreign')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'foreign'
                  ? 'bg-[#006948] text-white shadow-sm'
                  : 'text-[#3d4a42] dark:text-gray-300 hover:bg-white/60 dark:hover:bg-gray-700'
              }`}
            >
              <span>🌐 {t('foreignLanguagesTab')}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  activeTab === 'foreign' ? 'bg-white/20' : 'bg-[#bccac0]/30'
                }`}
              >
                20
              </span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#3d4a42] dark:text-gray-400">
              search
            </span>
            <input
              type="text"
              placeholder={`Search ${activeTab === 'indian' ? 'Indian' : 'Global'} languages or scripts...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 text-xs font-semibold text-[#131b2e] dark:text-white rounded-xl border border-[#bccac0]/30 focus:outline-none focus:ring-2 focus:ring-[#006948]"
            />
          </div>
        </div>

        {/* Language Grid */}
        <div className="p-4 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {filteredList.map((lang: LanguageInfo) => {
            const isSelected = currentLanguage === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#006948] text-white border-[#006948] shadow-md scale-[1.01]'
                    : 'bg-white dark:bg-gray-800/80 border-[#bccac0]/30 text-[#131b2e] dark:text-white hover:border-[#006948] hover:bg-white/90'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span className="text-xl shrink-0">{lang.flag}</span>
                  <div className="truncate">
                    <div className="font-bold text-xs truncate flex items-center gap-1.5">
                      <span>{lang.nativeName}</span>
                      <span className={`text-[10px] font-normal ${isSelected ? 'text-emerald-100' : 'text-[#3d4a42] dark:text-gray-400'}`}>
                        ({lang.name})
                      </span>
                    </div>
                    <div className={`text-[10px] truncate ${isSelected ? 'text-emerald-100' : 'text-[#3d4a42]/80 dark:text-gray-400'}`}>
                      {lang.region}
                    </div>
                  </div>
                </div>

                {isSelected ? (
                  <span className="material-symbols-outlined text-base text-[#85f8c4] shrink-0 ml-2">
                    check_circle
                  </span>
                ) : (
                  <span className="material-symbols-outlined text-base text-[#bccac0] opacity-40 shrink-0 ml-2">
                    radio_button_unchecked
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 border-t border-[#bccac0]/25 bg-white/70 dark:bg-black/20 flex items-center justify-between text-xs text-[#3d4a42] dark:text-gray-300">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Worldwide Coverage: 40 Supported Languages (20 Indian + 20 Global)</span>
          </div>
          <button
            type="button"
            onClick={closeLanguageModal}
            className="px-4 py-1.5 rounded-lg bg-[#006948] text-white font-bold text-xs hover:bg-[#00855d] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
