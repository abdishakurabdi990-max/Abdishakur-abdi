import React, { useState, useRef, useEffect } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Currency } from '../types';
import { Search, ChevronDown, Check, Globe, Info, Sparkles } from 'lucide-react';

export const CurrencySwitcher: React.FC = () => {
  const { language, currency, setCurrency, currencyConfigs, showToast } = useMarketplace();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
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

  const handleSelect = (currCode: Currency) => {
    setCurrency(currCode);
    setIsOpen(false);
    const config = currencyConfigs[currCode];
    const rateText =
      currCode === 'USD'
        ? 'Base Rate ($USD)'
        : `1 USD = ${config.rateAgainstUSD.toLocaleString()} ${config.code}`;
    showToast(
      language === 'so'
        ? `Lacagta: ${config.nameSo} (${rateText})`
        : `Currency: ${config.nameEn} (${rateText})`
    );
  };

  const allCurrencyCodes = Object.keys(currencyConfigs) as Currency[];

  // Filter currencies by search and region
  const filteredCurrencies = allCurrencyCodes.filter((code) => {
    const conf = currencyConfigs[code];
    if (selectedRegion !== 'All' && !conf.region.toLowerCase().includes(selectedRegion.toLowerCase())) {
      return false;
    }
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchCode = conf.code.toLowerCase().includes(q);
      const matchEn = conf.nameEn.toLowerCase().includes(q);
      const matchSo = conf.nameSo.toLowerCase().includes(q);
      return matchCode || matchEn || matchSo;
    }
    return true;
  });

  const regions = ['All', 'East Africa', 'Middle East', 'Europe', 'Asia Pacific'];

  return (
    <div className="relative flex items-center" ref={dropdownRef}>
      {/* Quick 1-Click USD / SOS Toggle + All Currencies Dropdown Trigger */}
      <div className="flex items-center bg-slate-100 hover:bg-slate-200/80 border border-slate-200 rounded-lg p-0.5 transition-colors">
        {/* Fast toggle between USD and SOS */}
        <div className="flex items-center text-xs font-bold">
          <button
            type="button"
            onClick={() => handleSelect('USD')}
            className={`px-2 py-1 rounded-md transition-all ${
              currency === 'USD'
                ? 'bg-white text-slate-950 shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            title="US Dollar ($)"
          >
            USD
          </button>
          <button
            type="button"
            onClick={() => handleSelect('SOS')}
            className={`px-2 py-1 rounded-md transition-all ${
              currency === 'SOS'
                ? 'bg-amber-500 text-white shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Shilin Soomaali (1 USD = 26,000 SOS)"
          >
            SOS
          </button>
        </div>

        {/* Dropdown trigger showing active currency if not USD/SOS, with full world currencies */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-1 pl-1.5 pr-2 py-1 text-xs font-semibold rounded-md transition-colors border-l border-slate-200/80 ml-0.5 ${
            currency !== 'USD' && currency !== 'SOS'
              ? 'bg-slate-900 text-white font-bold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title={language === 'so' ? 'Dhammaan Lacagaha Caalamka' : 'All World Currencies'}
          aria-expanded={isOpen}
          aria-haspopup="true"
        >
          {currency !== 'USD' && currency !== 'SOS' && (
            <span className="text-[11px] font-bold flex items-center gap-1">
              <span>{currencyConfigs[currency]?.flag}</span>
              <span>{currency}</span>
            </span>
          )}
          <Globe className="w-3.5 h-3.5 text-slate-500" />
          <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Comprehensive World Currencies Modal / Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-4 pb-2 border-b border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-900">
              <span className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-amber-500" />
                {language === 'so' ? 'Lacagaha Caalamka (22+ Lacag)' : 'Global Currencies (22+)'}
              </span>
              <span className="text-[10px] text-slate-400 font-normal">Real-time Mock Rates</span>
            </div>

            {/* Live Search Field */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  language === 'so'
                    ? 'Raadi lacag: KES, SAR, EUR, GBP, SOS...'
                    : 'Search currency code or country...'
                }
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
                autoFocus
              />
            </div>

            {/* Region Filter Buttons */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none text-[10px]">
              {regions.map((reg) => (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setSelectedRegion(reg)}
                  className={`px-2 py-0.5 rounded font-medium whitespace-nowrap transition-colors ${
                    selectedRegion === reg
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>

          {/* Currencies Scrollable List */}
          <div className="max-h-64 overflow-y-auto py-1 divide-y divide-slate-50">
            {filteredCurrencies.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                {language === 'so' ? 'Lacagtan lama helin' : 'No currencies matching criteria'}
              </div>
            ) : (
              filteredCurrencies.map((code) => {
                const conf = currencyConfigs[code];
                const isSelected = currency === code;

                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSelect(code)}
                    className={`w-full px-4 py-2 text-left text-xs flex items-center justify-between hover:bg-slate-50 transition-colors ${
                      isSelected ? 'bg-amber-50/70 text-slate-900 font-bold' : 'text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate pr-2">
                      <span className="text-base shrink-0">{conf.flag}</span>
                      <div className="truncate">
                        <div className="flex items-center gap-1.5 font-bold">
                          <span>{conf.code}</span>
                          <span className="text-slate-400 font-normal">({conf.symbol})</span>
                          <span className="text-[11px] text-slate-600 font-medium truncate">
                            - {language === 'so' ? conf.nameSo : conf.nameEn}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 tabular-nums">
                          {conf.code === 'USD'
                            ? 'Base Benchmark Currency'
                            : `1 USD = ${conf.rateAgainstUSD.toLocaleString()} ${conf.code}`}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <Check className="w-4 h-4 text-amber-600 shrink-0 ml-2" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Footer Note */}
          <div className="px-4 pt-2.5 pb-1 border-t border-slate-100 text-[10px] text-slate-500 flex items-center justify-between">
            <span className="flex items-center gap-1 text-emerald-700 font-semibold">
              <Sparkles className="w-3 h-3 text-emerald-600" />
              <span>{language === 'so' ? 'Dhammaan qiimaha si toos ah ayaa loo sarifayaa' : 'Live multi-currency conversion active'}</span>
            </span>
            <span className="text-slate-400">22 Currencies</span>
          </div>
        </div>
      )}
    </div>
  );
};
