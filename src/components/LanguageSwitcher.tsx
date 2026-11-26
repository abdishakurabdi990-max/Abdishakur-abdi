import React, { useState, useRef, useEffect } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { WorldRegion } from '../data/worldLanguages';
import { Search, ChevronDown, Check, Globe } from 'lucide-react';

const REGIONS: ('All' | WorldRegion)[] = [
  'All',
  'Global',
  'Africa',
  'Middle East',
  'Asia Pacific',
  'Europe',
  'Americas',
];

export const LanguageSwitcher: React.FC = () => {
  const {
    language,
    worldLanguageCode,
    activeWorldLanguage,
    worldLanguages,
    setWorldLanguage,
    showToast,
  } = useMarketplace();

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<'All' | WorldRegion>('All');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectLanguage = (code: string) => {
    const target = worldLanguages.find((l) => l.code === code);
    setWorldLanguage(code);
    setIsOpen(false);
    if (target) {
      if (code === 'so') {
        showToast('Luqadda bogga waxaa loo beddelay: Af-Soomaali (SO)');
      } else if (code === 'en') {
        showToast('Platform language set to: English (EN)');
      } else {
        showToast(`Language switched to: ${target.nativeName} (${target.nameEn})`);
      }
    }
  };

  const filteredLanguages = worldLanguages.filter((langItem) => {
    if (selectedRegion !== 'All' && langItem.region !== selectedRegion) {
      return false;
    }
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      return (
        langItem.nameEn.toLowerCase().includes(q) ||
        langItem.nativeName.toLowerCase().includes(q) ||
        langItem.code.toLowerCase().includes(q) ||
        langItem.region.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const isCustomWorldLang = worldLanguageCode !== 'en' && worldLanguageCode !== 'so';

  return (
    <div className="relative flex items-center shrink-0" ref={dropdownRef} data-no-translate="true">
      <div
        role="group"
        aria-label={language === 'so' ? 'Dooro Luqadda Caalamka' : 'Select World Language'}
        className="flex items-center bg-slate-100 hover:bg-slate-200/70 border border-slate-200 rounded-xl p-0.5 text-xs transition-colors"
      >
        {/* Fast 1-click Standard English & Somali toggles */}
        <button
          type="button"
          aria-pressed={worldLanguageCode === 'en'}
          onClick={() => handleSelectLanguage('en')}
          className={`px-2 py-1 rounded-lg font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            worldLanguageCode === 'en'
              ? 'bg-slate-900 text-amber-400 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="English (Standard)"
        >
          EN
        </button>
        <button
          type="button"
          aria-pressed={worldLanguageCode === 'so'}
          onClick={() => handleSelectLanguage('so')}
          className={`px-2 py-1 rounded-lg font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            worldLanguageCode === 'so'
              ? 'bg-slate-900 text-amber-400 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="Af-Soomaali"
        >
          SO
        </button>

        {/* All World Languages Dropdown Trigger */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-haspopup="true"
          title={
            language === 'so'
              ? `Dhammaan Luqadaha Caalamka (${worldLanguages.length}+)`
              : `All World Languages (${worldLanguages.length}+)`
          }
          className={`flex items-center gap-1 pl-1.5 pr-2 py-1 rounded-lg font-bold transition-colors border-l border-slate-200 ml-0.5 whitespace-nowrap shrink-0 cursor-pointer ${
            isCustomWorldLang
              ? 'bg-slate-900 text-amber-400'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {isCustomWorldLang ? (
            <span className="flex items-center gap-1 text-[11px]">
              <span>{activeWorldLanguage.flag}</span>
              <span className="uppercase">{activeWorldLanguage.code}</span>
            </span>
          ) : (
            <Globe className="w-3.5 h-3.5 text-slate-500" />
          )}
          <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* World Languages Selector Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-4 pb-2.5 border-b border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-900">
              <span className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-amber-500" />
                <span>
                  {language === 'so'
                    ? `Luqadaha Caalamka (${worldLanguages.length})`
                    : `All World Languages (${worldLanguages.length})`}
                </span>
              </span>
              <span className="text-[10px] font-semibold text-slate-500">
                {activeWorldLanguage.flag} {activeWorldLanguage.code.toUpperCase()} · {activeWorldLanguage.dir.toUpperCase()}
              </span>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  language === 'so'
                    ? 'Raadi luuqad: Arabic, Chinese, French, Swahili...'
                    : 'Search any language: Arabic, Chinese, Spanish, Swahili...'
                }
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
                autoFocus
              />
            </div>

            {/* Region Filters */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none text-[10px]">
              {REGIONS.map((reg) => (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setSelectedRegion(reg)}
                  className={`px-2 py-0.5 rounded font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedRegion === reg
                      ? 'bg-slate-900 text-amber-400'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>

          {/* Languages List */}
          <div className="max-h-72 overflow-y-auto py-1 divide-y divide-slate-50">
            {filteredLanguages.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                {language === 'so' ? 'Luuqaddan lama helin' : 'No matching world language found'}
              </div>
            ) : (
              filteredLanguages.map((langItem) => {
                const isSelected = worldLanguageCode.toLowerCase() === langItem.code.toLowerCase();
                return (
                  <button
                    key={langItem.code}
                    type="button"
                    onClick={() => handleSelectLanguage(langItem.code)}
                    className={`w-full px-4 py-2 text-left text-xs flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer ${
                      isSelected ? 'bg-amber-50/70 text-slate-900 font-bold' : 'text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <span className="text-base shrink-0">{langItem.flag}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900 truncate" dir={langItem.dir}>
                            {langItem.nativeName}
                          </span>
                          <span className="text-[10px] font-mono uppercase text-slate-400 shrink-0">
                            {langItem.code}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {langItem.nameEn} · {langItem.region}
                        </div>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-amber-600 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-4 pt-2 border-t border-slate-100 text-[10px] text-slate-500 flex items-center justify-between">
            <span>
              {language === 'so' ? 'Luqadda rasmiga ah: English (EN)' : 'Standard default: English (EN)'}
            </span>
            <span className="font-semibold text-slate-700 tabular-nums">
              {worldLanguages.length} Languages
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
