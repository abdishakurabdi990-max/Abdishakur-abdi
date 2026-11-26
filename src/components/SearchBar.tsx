import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { MARKETPLACE_CATEGORIES } from '../data/categories';
import { Search, ShieldCheck, PlusCircle } from 'lucide-react';

export const SearchBar: React.FC = () => {
  const {
    language,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    activeTab,
    setActiveTab,
    setIsRFQModalOpen,
  } = useMarketplace();

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (activeTab !== 'wholesale' && activeTab !== 'auctions' && activeTab !== 'suppliers') {
      setActiveTab('wholesale');
    }
    window.setTimeout(() => {
      document.getElementById('marketplace-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <div className="bg-slate-900 text-white border-b border-slate-800 py-3 px-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Functional Search Form + Category Selector */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex-1 flex items-center bg-white rounded-xl p-1 text-slate-800 shadow-sm max-w-3xl"
        >
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              if (activeTab !== 'wholesale' && activeTab !== 'auctions') {
                setActiveTab('wholesale');
              }
            }}
            aria-label={language === 'so' ? 'Dooro Qeybta Alaabta' : 'Select Category'}
            className="hidden sm:block text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg px-3 py-2 border-r border-slate-200 outline-none max-w-[180px] cursor-pointer"
          >
            <option value="All">
              {language === 'so' ? 'Dhammaan Qeybaha' : 'All Categories'}
            </option>
            {MARKETPLACE_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {language === 'so' ? c.shortSo : c.shortEn}
              </option>
            ))}
          </select>

          <div className="flex items-center flex-1 px-3">
            <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'so'
                  ? 'Raadi alaab jumlad ah, kunteenar, ama warshad...'
                  : 'Search wholesale products, container lots, or suppliers...'
              }
              className="w-full text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none bg-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-slate-400 hover:text-slate-700 px-1.5 cursor-pointer"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <button
            type="submit"
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-5 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {language === 'so' ? 'Raadi' : 'Search'}
          </button>
        </form>

        {/* Quick RFQ & Trade Assurance */}
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setIsRFQModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold transition-colors border border-slate-700 whitespace-nowrap cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{language === 'so' ? 'Codso RFQ (Qiimo Warshadeed)' : 'Submit RFQ'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('trade-assurance')}
            className="hidden lg:flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors text-xs px-2.5 border-l border-slate-800 whitespace-nowrap cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{language === 'so' ? 'Dammaanad Ganacsi' : 'Escrow Protected'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
