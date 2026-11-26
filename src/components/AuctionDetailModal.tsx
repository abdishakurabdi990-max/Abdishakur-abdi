import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { AuctionLot } from '../types';
import {
  X,
  Clock,
  Gavel,
  ShieldCheck,
  FileText,
  Anchor,
  TrendingUp,
  AlertCircle,
  Building2,
  CheckCircle2,
} from 'lucide-react';

interface Props {
  lot: AuctionLot;
  onClose: () => void;
}

export const AuctionDetailModal: React.FC<Props> = ({ lot, onClose }) => {
  const { language, currency, currencyConfigs, formatPrice, placeBid } = useMarketplace();

  const [customBidAmount, setCustomBidAmount] = useState<number | ''>('');
  const [traderName, setTraderName] = useState('');

  const currentRate = currencyConfigs[currency]?.rateAgainstUSD || 1;
  const currentSymbol = currencyConfigs[currency]?.symbol || '$';
  const minRequiredBid = lot.currentBidUSD + lot.minBidIncrementUSD;

  const formatCountdown = (totalSec: number) => {
    if (totalSec <= 0) return language === 'so' ? 'Wuu Xirmay' : 'Closed';
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleBidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customBidAmount) return;
    const rawAmount = Number(customBidAmount);
    const amountUSD = currency === 'USD' ? rawAmount : rawAmount / currentRate;
    const name = traderName.trim() || (language === 'so' ? 'Ganacsade_Adiga' : 'Your_Company');
    const res = placeBid(lot.id, Math.round(amountUSD), name);
    if (res.success) {
      setCustomBidAmount('');
    }
  };

  const handleQuickIncrement = (incrementUSD: number) => {
    const amountUSD = lot.currentBidUSD + incrementUSD;
    const name = traderName.trim() || (language === 'so' ? 'Ganacsade_Adiga' : 'Your_Company');
    placeBid(lot.id, amountUSD, name);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-slate-900 text-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-700 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded bg-red-600 text-white font-bold text-xs uppercase tracking-wider animate-pulse flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              {lot.status === 'live'
                ? language === 'so'
                  ? 'Xaraashka Kunteenarka'
                  : 'Live Container Auction'
                : lot.status}
            </span>
            <span className="text-xs text-slate-400">{lot.containerSize}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1 rounded-lg text-xs font-mono text-amber-400 font-bold tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatCountdown(lot.secondsRemaining)}</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-8 max-h-[80vh] overflow-y-auto">
          {/* Left Column: Image, Inspection & Manifest */}
          <div className="md:col-span-6 space-y-6">
            <div className="rounded-xl overflow-hidden aspect-[4/3] bg-slate-800 border border-slate-700">
              <img
                src={lot.image}
                alt={lot.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Inspection & Customs Info */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                  <Anchor className="w-4 h-4" />
                  {lot.locationPort}
                </span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {lot.inspectionCertificate}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                {language === 'so'
                  ? 'Kunteenarkan waxaa hubiyay hay’ad caalami ah (SGS/Bureau Veritas). Dhammaan alaabtu waa sidii lagu heshiiyay, shaabaduna waa mid asal ah.'
                  : 'Pre-shipment inspection certified. Sealed and verified by international quality survey agency.'}
              </p>
            </div>

            {/* Container Packing List / Manifest */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'so' ? 'Liiska Alaabta Kunteenarka (Packing Manifest)' : 'Container Manifest'}</span>
              </h4>
              <div className="border border-slate-800 rounded-lg overflow-hidden text-xs bg-slate-950">
                {lot.manifestItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 border-b border-slate-800/80 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-slate-200">{item.item}</div>
                      <div className="text-[10px] text-slate-400">{item.condition}</div>
                    </div>
                    <span className="text-amber-400 font-bold tabular-nums shrink-0">{item.qty}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Bid Station & Real-Time Feed */}
          <div className="md:col-span-6 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white leading-snug">
                {language === 'so' ? lot.titleSo : lot.title}
              </h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                {language === 'so' ? lot.descriptionSo : lot.description}
              </p>
            </div>

            {/* Pricing Comparison Grid */}
            <div className="grid grid-cols-2 gap-3 p-4 bg-slate-950 rounded-xl border border-slate-800">
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">
                  {language === 'so' ? 'Dalabka Hadda ugu Sareeya' : 'Current High Bid'}
                </div>
                <div className="text-2xl font-black text-amber-400 tabular-nums mt-0.5">
                  {formatPrice(lot.currentBidUSD)}
                </div>
                <div className="text-[11px] text-slate-400 mt-1 truncate">
                  {language === 'so' ? 'Hogaanka: ' : 'Leader: '}
                  <span className="text-slate-200 font-semibold">{lot.currentHighBidder}</span>
                </div>
              </div>

              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">
                  {language === 'so' ? 'Qiimaha Suuqa Caadiga' : 'Est. Retail Value'}
                </div>
                <div className="text-xl font-bold text-slate-400 line-through tabular-nums mt-0.5">
                  {formatPrice(lot.estimatedRetailValueUSD)}
                </div>
                <div className="text-[10px] font-bold text-emerald-400 mt-1">
                  {language === 'so' ? 'Faa\'iido Wanaagsan Ganacsadaha' : 'High Wholesale Margin'}
                </div>
              </div>
            </div>

            {/* Interactive Bid Station */}
            <div className="space-y-3 p-4 bg-slate-950 rounded-xl border border-slate-800">
              <div className="text-xs text-slate-300 font-semibold flex items-center justify-between">
                <span>{language === 'so' ? 'Gali Dalab Xaraash' : 'Place Your Bid'}</span>
                <span className="text-slate-400 text-[11px]">
                  {language === 'so' ? 'Ugu yar:' : 'Min Next Bid:'}{' '}
                  <strong className="text-amber-400 tabular-nums">{formatPrice(minRequiredBid)}</strong>
                </span>
              </div>

              <input
                type="text"
                placeholder={language === 'so' ? 'Magacaaga ama Shirkaddaada' : 'Your Trading Company Name'}
                value={traderName}
                onChange={(e) => setTraderName(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />

              {/* Quick Increment Buttons */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickIncrement(lot.minBidIncrementUSD)}
                  className="py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold rounded-lg border border-slate-700 tabular-nums transition-colors"
                >
                  +{formatPrice(lot.minBidIncrementUSD)}
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickIncrement(lot.minBidIncrementUSD * 2)}
                  className="py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold rounded-lg border border-slate-700 tabular-nums transition-colors"
                >
                  +{formatPrice(lot.minBidIncrementUSD * 2)}
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickIncrement(lot.minBidIncrementUSD * 5)}
                  className="py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold rounded-lg border border-slate-700 tabular-nums transition-colors"
                >
                  +{formatPrice(lot.minBidIncrementUSD * 5)}
                </button>
              </div>

              {/* Custom Bid form */}
              <form onSubmit={handleBidSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">
                    {currentSymbol}
                  </span>
                  <input
                    type="number"
                    step={currency === 'SOS' ? '1000000' : '100'}
                    min={Math.round(minRequiredBid * currentRate)}
                    placeholder={String(Math.round(minRequiredBid * currentRate))}
                    value={customBidAmount}
                    onChange={(e) => setCustomBidAmount(e.target.value ? Number(e.target.value) : '')}
                    className="w-full pl-8 pr-3 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-bold text-sm tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs uppercase rounded-lg transition-colors whitespace-nowrap"
                >
                  {language === 'so' ? 'Gali Dalabka' : 'Submit Bid'}
                </button>
              </form>
            </div>

            {/* Bids Log */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-300 font-semibold">
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                  {language === 'so' ? 'Dalabyadii Ugu Dambeeyay' : 'Bid History'}
                </span>
                <span className="text-[10px] text-slate-400 tabular-nums">
                  {lot.bidsHistory.length} {language === 'so' ? 'dalab' : 'bids'}
                </span>
              </div>

              <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                {lot.bidsHistory.map((bid, i) => (
                  <div
                    key={bid.id || i}
                    className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-200">{bid.bidder}</span>
                      <span className="text-[10px] text-slate-500 ml-2">{bid.location}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-amber-400 tabular-nums">{formatPrice(bid.amountUSD)}</span>
                      <div className="text-[10px] text-slate-500">{bid.timestamp}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
