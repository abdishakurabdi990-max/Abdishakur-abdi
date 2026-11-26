import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { MARKETPLACE_CATEGORIES } from '../data/categories';
import {
  Gavel,
  Clock,
  TrendingUp,
  FileCheck2,
  Anchor,
  ShieldAlert,
  ArrowUpRight,
  Sparkles,
  Users,
  ChevronRight,
  Volume2,
  VolumeX,
} from 'lucide-react';

export const AuctionHall: React.FC = () => {
  const {
    language,
    currency,
    formatPrice,
    currencyConfigs,
    auctionLots,
    placeBid,
    setSelectedAuction,
    proxyBids,
    setProxyMaxBid,
    searchQuery,
    selectedCategory,
    setSelectedCategory,
  } = useMarketplace();

  const [auctionFilter, setAuctionFilter] = useState<'all' | 'live' | 'upcoming' | 'ended'>('all');
  const [activeBidInput, setActiveBidInput] = useState<number | ''>('');
  const [bidderNameInput, setBidderNameInput] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isEditingProxy, setIsEditingProxy] = useState(false);
  const [proxyCeilingInput, setProxyCeilingInput] = useState<string>('');

  // Synthesized Web Audio Gavel Knock sound
  const playGavelSound = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      const strike = (delayMs: number) => {
        setTimeout(() => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(140, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.1);

          gain.gain.setValueAtTime(0.7, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start();
          osc.stop(ctx.currentTime + 0.12);
        }, delayMs);
      };

      strike(0);
      strike(110);
    } catch {
      // Audio blocked or unsupported
    }
  };

  // Find the primary featured live lot (first live lot)
  const featuredLot = auctionLots.find((l) => l.status === 'live') || auctionLots[0];

  const currentRate = currencyConfigs[currency]?.rateAgainstUSD || 1;
  const currentSymbol = currencyConfigs[currency]?.symbol || '$';

  // Filter lots based on tab, category, and search query
  const filteredLots = auctionLots.filter((lot) => {
    if (auctionFilter !== 'all' && lot.status !== auctionFilter) return false;
    if (selectedCategory !== 'All' && lot.category !== selectedCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = lot.title.toLowerCase().includes(q) || lot.titleSo.toLowerCase().includes(q);
      const matchCat = lot.category.toLowerCase().includes(q) || lot.categorySo.toLowerCase().includes(q);
      const matchDesc = lot.description.toLowerCase().includes(q) || lot.descriptionSo.toLowerCase().includes(q);
      return matchTitle || matchCat || matchDesc;
    }
    return true;
  });

  const formatCountdown = (totalSec: number) => {
    if (totalSec <= 0) return language === 'so' ? 'Wuu Xirmay' : 'Ended';
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleQuickBid = (incrementUSD: number) => {
    if (!featuredLot) return;
    const targetAmountUSD = featuredLot.currentBidUSD + incrementUSD;
    const name = bidderNameInput.trim() || (language === 'so' ? 'Ganacsade_Adiga' : 'Your_Trading_Co');
    playGavelSound();
    placeBid(featuredLot.id, targetAmountUSD, name);
  };

  const handleCustomBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!featuredLot || !activeBidInput) return;
    const rawVal = Number(activeBidInput);
    // Convert to USD if user entered in selected currency
    const amountUSD = currency === 'USD' ? rawVal : rawVal / currentRate;
    const name = bidderNameInput.trim() || (language === 'so' ? 'Ganacsade_Adiga' : 'Your_Trading_Co');
    playGavelSound();
    const result = placeBid(featuredLot.id, Math.round(amountUSD), name);
    if (result.success) {
      setActiveBidInput('');
    }
  };

  return (
    <div className="space-y-12">
      {/* Auction Hall Banner Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1">
            <span>{language === 'so' ? 'Qandaraasyada & Kunteenarrada' : 'Container Lots & Surplus B2B'}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'so' ? 'Xaraash Toos ah oo Furan' : 'Live Transparent Bidding'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {language === 'so' ? 'Hoolka Xaraashka Tooska ah' : 'Live Container Auction Room'}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {language === 'so'
              ? 'Ka qaybgal xaraashka tooska ah ee kunteenarrada iyo xirmooyinka waaweyn ee warshadaha. Qiimaha bilowgu wuxuu 50% - 70% ka jaban yahay suuqa caadiga ah.'
              : 'Bid on live surplus container inventory and factory overstock. Starting bids are 50% to 70% below standard market value with third-party inspection certifications.'}
          </p>
        </div>

        {/* Actions & Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Audio Gavel Toggle */}
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              if (!soundEnabled) playGavelSound();
            }}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              soundEnabled
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-slate-100 border-slate-200 text-slate-500'
            }`}
            title="Toggle Auction Gavel Audio"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-amber-600" />
                <span>{language === 'so' ? 'Dhawaaqa: Shidan' : 'Gavel Sound: ON'}</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span>{language === 'so' ? 'Dhawaaqa: Damisan' : 'Sound: OFF'}</span>
              </>
            )}
          </button>

          {/* Filter Segmented Controls */}
          <div className="flex items-center p-1 bg-slate-100 rounded-lg text-xs font-semibold shrink-0">
            <button
              onClick={() => setAuctionFilter('all')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                auctionFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'so' ? 'Dhammaan' : 'All'}
            </button>
            <button
              onClick={() => setAuctionFilter('live')}
              className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ${
                auctionFilter === 'live' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              {language === 'so' ? 'Toos u Socda' : 'Live Now'}
            </button>
            <button
              onClick={() => setAuctionFilter('upcoming')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                auctionFilter === 'upcoming' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'so' ? 'Dhawaan' : 'Upcoming'}
            </button>
            <button
              onClick={() => setAuctionFilter('ended')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                auctionFilter === 'ended' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'so' ? 'Xirmay' : 'Closed'}
            </button>
          </div>
        </div>
      </div>

      {/* Primary Highlighted Live Auction Cockpit */}
      {featuredLot && (
        <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
          <div className="p-4 sm:p-6 bg-gradient-to-r from-slate-900 to-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-red-600 text-white font-bold text-xs uppercase tracking-wider animate-pulse">
                <span className="w-2 h-2 rounded-full bg-white" />
                {language === 'so' ? 'Xaraash Toos ah' : 'Live Auction Now'}
              </span>
              <span className="text-xs text-slate-400">
                {featuredLot.containerSize}
              </span>
            </div>

            {/* Countdown Urgency Clock */}
            <div className="flex items-center gap-2 bg-slate-800/80 px-4 py-1.5 rounded-lg border border-slate-700">
              <Clock className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-slate-300">
                {language === 'so' ? 'Waqtiga Ka Haray:' : 'Time Left:'}
              </span>
              <span className="font-mono text-base font-extrabold text-amber-400 tabular-nums tracking-wider">
                {formatCountdown(featuredLot.secondsRemaining)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
            {/* Image & Inspection Column */}
            <div className="lg:col-span-5 space-y-4">
              <div className="relative rounded-xl overflow-hidden aspect-[4/3] bg-slate-900 border border-slate-800">
                <img
                  src={featuredLot.image}
                  alt={featuredLot.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-2 left-2 right-2 bg-slate-950/85 backdrop-blur-sm p-2.5 rounded-lg text-xs flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Anchor className="w-3.5 h-3.5 text-amber-400" />
                    <span>{featuredLot.locationPort}</span>
                  </div>
                  <div className="flex items-center gap-1 text-emerald-400 font-semibold">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>SGS/BV Inspected</span>
                  </div>
                </div>
              </div>

              {/* Manifest summary */}
              <div className="bg-slate-900/60 rounded-xl p-3.5 border border-slate-800 text-xs space-y-2">
                <div className="font-semibold text-slate-200">
                  {language === 'so' ? 'Faahfaahinta Kunteenarka:' : 'Container Inventory Contents:'}
                </div>
                <div className="space-y-1">
                  {featuredLot.manifestItems.slice(0, 3).map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-400">
                      <span className="truncate pr-2">• {item.item}</span>
                      <span className="text-slate-200 font-medium shrink-0 tabular-nums">{item.qty}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setSelectedAuction(featuredLot)}
                  className="w-full mt-2 text-center text-amber-400 hover:text-amber-300 font-medium text-xs pt-1 border-t border-slate-800 flex items-center justify-center gap-1"
                >
                  <span>{language === 'so' ? 'Fiiri Shahaadada & Liiska Buuxa' : 'View Full Inspection Certificate & Manifest'}</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Bidding & Pricing Center */}
            <div className="lg:col-span-4 space-y-5">
              <div>
                <h3 className="text-xl font-bold text-white leading-snug">
                  {language === 'so' ? featuredLot.titleSo : featuredLot.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                  {language === 'so' ? featuredLot.descriptionSo : featuredLot.description}
                </p>
              </div>

              {/* Price Metrics Grid */}
              <div className="grid grid-cols-2 gap-3 p-4 bg-slate-900 rounded-xl border border-slate-800">
                <div>
                  <div className="text-[11px] text-slate-400 uppercase tracking-wider">
                    {language === 'so' ? 'Dalabka Hadda ugu Sareeya' : 'Current High Bid'}
                  </div>
                  <div className="text-2xl font-black text-amber-400 tabular-nums mt-0.5">
                    {formatPrice(featuredLot.currentBidUSD)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 truncate">
                    {language === 'so' ? 'Hogaanka: ' : 'Leader: '}
                    <span className="text-slate-200 font-medium">{featuredLot.currentHighBidder}</span>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400 uppercase tracking-wider">
                    {language === 'so' ? 'Qiimaha Suuqa Caadiga' : 'Est. Retail Value'}
                  </div>
                  <div className="text-2xl font-bold text-slate-300 tabular-nums mt-0.5 line-through">
                    {formatPrice(featuredLot.estimatedRetailValueUSD)}
                  </div>
                  <div className="text-[10px] text-emerald-400 font-bold mt-1">
                    {language === 'so' ? 'Dhimis: ~53% Ka jaban' : 'Save ~53% vs Retail'}
                  </div>
                </div>
              </div>

              {/* Interactive Bidding Action Controls */}
              <div className="space-y-3 pt-1">
                <div className="text-xs text-slate-400 flex items-center justify-between">
                  <span>
                    {language === 'so' ? 'Xaddiga Ugu Yar ee Kordhinta:' : 'Min. Bid Increment:'}{' '}
                    <strong className="text-slate-200">{formatPrice(featuredLot.minBidIncrementUSD)}</strong>
                  </span>
                  <span>
                    {language === 'so' ? 'Wadarta Dalabyada:' : 'Total Bids:'}{' '}
                    <strong className="text-amber-400 tabular-nums">{featuredLot.totalBids}</strong>
                  </span>
                </div>

                {/* Nickname/Trader Name field */}
                <input
                  type="text"
                  placeholder={language === 'so' ? 'Magacaaga ama Shirkaddaada (tusaale: Deero Trading)' : 'Your Name or Company (e.g. Deero Trading)'}
                  value={bidderNameInput}
                  onChange={(e) => setBidderNameInput(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />

                {/* Quick Bid Increment Buttons */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleQuickBid(featuredLot.minBidIncrementUSD)}
                    className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs rounded-lg border border-slate-700 transition-colors tabular-nums"
                  >
                    +{formatPrice(featuredLot.minBidIncrementUSD)}
                  </button>
                  <button
                    onClick={() => handleQuickBid(featuredLot.minBidIncrementUSD * 2)}
                    className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs rounded-lg border border-slate-700 transition-colors tabular-nums"
                  >
                    +{formatPrice(featuredLot.minBidIncrementUSD * 2)}
                  </button>
                  <button
                    onClick={() => handleQuickBid(featuredLot.minBidIncrementUSD * 5)}
                    className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs rounded-lg border border-slate-700 transition-colors tabular-nums"
                  >
                    +{formatPrice(featuredLot.minBidIncrementUSD * 5)}
                  </button>
                </div>

                {/* Custom Bid input form */}
                <form onSubmit={handleCustomBid} className="flex gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">
                      {currentSymbol}
                    </span>
                    <input
                      type="number"
                      step={currency === 'SOS' ? '1000000' : '100'}
                      min={Math.round((featuredLot.currentBidUSD + featuredLot.minBidIncrementUSD) * currentRate)}
                      placeholder={String(Math.round((featuredLot.currentBidUSD + featuredLot.minBidIncrementUSD) * currentRate))}
                      value={activeBidInput}
                      onChange={(e) => setActiveBidInput(e.target.value ? Number(e.target.value) : '')}
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-bold text-sm tabular-nums focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-lg shadow transition-colors whitespace-nowrap"
                  >
                    {language === 'so' ? 'Gali Dalabka' : 'Place Bid'}
                  </button>
                </form>

                {/* Auto Proxy Bidding Trigger */}
                <div className="pt-2 space-y-2 text-xs border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-[11px]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {proxyBids[featuredLot.id]
                          ? `${language === 'so' ? 'Proxy Firfircoon:' : 'Active Proxy:'} ${formatPrice(proxyBids[featuredLot.id])}`
                          : language === 'so'
                          ? 'Auto-Proxy Bidding'
                          : 'Auto-Proxy Max Bid'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const defaultCeiling =
                          proxyBids[featuredLot.id] ||
                          featuredLot.currentBidUSD + featuredLot.minBidIncrementUSD * 4;
                        setProxyCeilingInput(String(defaultCeiling));
                        setIsEditingProxy((prev) => !prev);
                      }}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold border border-slate-700 transition-colors cursor-pointer"
                    >
                      {proxyBids[featuredLot.id]
                        ? language === 'so'
                          ? 'Bedel Proxy'
                          : 'Edit Limit'
                        : language === 'so'
                        ? 'Dhig Auto-Bid'
                        : 'Set Auto-Bid'}
                    </button>
                  </div>

                  {isEditingProxy && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const val = Number(proxyCeilingInput);
                        if (val > featuredLot.currentBidUSD) {
                          setProxyMaxBid(featuredLot.id, val);
                          setIsEditingProxy(false);
                        }
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="number"
                        min={featuredLot.currentBidUSD + featuredLot.minBidIncrementUSD}
                        value={proxyCeilingInput}
                        onChange={(e) => setProxyCeilingInput(e.target.value)}
                        placeholder="$USD max"
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-amber-500/50 text-white text-xs focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                      >
                        {language === 'so' ? 'Keydi' : 'Save'}
                      </button>
                    </form>
                  )}
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>
                    {language === 'so'
                      ? 'Dammaanad Lacageed: Hadii aad ku guuleysato, waxaad helaysaa muddo 48 saac ah oo kunteenarka lagugu wareejiyo.'
                      : 'Trade Protection: If you win, you have 48 hours for verified transfer and port gate release.'}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Real-time Bid Feed Column */}
            <div className="lg:col-span-3 bg-slate-900/90 rounded-xl p-4 border border-slate-800 flex flex-col h-[380px]">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs font-semibold text-slate-200">
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                  {language === 'so' ? 'Tariikhda Dalabyada' : 'Live Bids Stream'}
                </span>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  LIVE
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2.5 py-3 pr-1 text-xs">
                {featuredLot.bidsHistory.map((b, idx) => (
                  <div
                    key={b.id || idx}
                    className={`p-2.5 rounded-lg border transition-all ${
                      idx === 0
                        ? 'bg-amber-500/10 border-amber-500/40 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold tabular-nums">
                      <span className="text-amber-400">{formatPrice(b.amountUSD)}</span>
                      <span className="text-[10px] text-slate-400 font-normal">{b.timestamp}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                      <span className="truncate max-w-[120px] font-medium text-slate-200">{b.bidder}</span>
                      <span className="text-[10px] text-slate-500">{b.location}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-800 text-[10px] text-center text-slate-400">
                {language === 'so'
                  ? 'Dalabyadu waxay ku socdaan toos (Real-time). Qiimuhu waa kama dambays.'
                  : 'Bids stream live with automatic anti-sniping protection.'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Other Auction Lots */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-slate-900">
            {language === 'so' ? 'Dhammaan Kunteenarrada Xaraashka ah' : 'All Commercial Auction Lots'}
          </h3>
          <span className="text-xs text-slate-500">
            {filteredLots.length} {language === 'so' ? 'Xaraash oo diyaar ah' : 'lots available'}
          </span>
        </div>

        {/* Auction Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-slate-900 text-amber-400'
                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
            }`}
          >
            {language === 'so' ? 'Dhammaan Qeybaha' : 'All Categories'}
          </button>
          {MARKETPLACE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              {language === 'so' ? cat.shortSo : cat.shortEn}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLots.map((lot) => (
            <div
              key={lot.id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col group"
            >
              <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={lot.image}
                  alt={lot.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  {lot.status === 'live' ? (
                    <span className="bg-red-600 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      LIVE
                    </span>
                  ) : lot.status === 'upcoming' ? (
                    <span className="bg-amber-600 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow">
                      {language === 'so' ? 'DHAB-SOO-SOCDA' : 'UPCOMING'}
                    </span>
                  ) : (
                    <span className="bg-slate-700 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow">
                      {language === 'so' ? 'XIRMAY' : 'CLOSED'}
                    </span>
                  )}
                  <span className="bg-slate-900/80 text-white text-[10px] px-2 py-0.5 rounded backdrop-blur-sm">
                    {lot.containerSize}
                  </span>
                </div>

                <div className="absolute bottom-2 right-2 bg-slate-900/90 text-white font-mono text-xs px-2.5 py-1 rounded backdrop-blur-sm tabular-nums">
                  {formatCountdown(lot.secondsRemaining)}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{language === 'so' ? lot.categorySo : lot.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lot.locationPort}</span>
                  </div>

                  <h4 className="text-base font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-amber-600 transition-colors">
                    {language === 'so' ? lot.titleSo : lot.title}
                  </h4>

                  <p className="text-xs text-slate-600 line-clamp-2">
                    {language === 'so' ? lot.lotBreakdownSo : lot.lotBreakdown}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-[10px] uppercase font-semibold text-slate-400">
                        {language === 'so' ? 'Dalabka Hadda:' : 'Current Bid:'}
                      </div>
                      <div className="text-lg font-black text-slate-900 tabular-nums">
                        {formatPrice(lot.currentBidUSD)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] uppercase font-semibold text-slate-400">
                        {language === 'so' ? 'Dalabyada:' : 'Bids:'}
                      </div>
                      <div className="text-xs font-bold text-amber-600 tabular-nums">
                        {lot.totalBids} {language === 'so' ? 'dalab' : 'bids'}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedAuction(lot)}
                    className="w-full py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Gavel className="w-3.5 h-3.5 text-amber-400" />
                    <span>{language === 'so' ? 'Gali Xaraashka / Daawo Liiska' : 'View Lot & Place Bid'}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
