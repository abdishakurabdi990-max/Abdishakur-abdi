import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  X,
  PlusCircle,
  FileSpreadsheet,
  Send,
  Building2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export const RFQModal: React.FC = () => {
  const { language, isRFQModalOpen, setIsRFQModalOpen, submitRFQ, showToast } = useMarketplace();

  const [buyerName, setBuyerName] = useState('');
  const [buyerCompany, setBuyerCompany] = useState('');
  const [productRequested, setProductRequested] = useState('');
  const [quantity, setQuantity] = useState<number | ''>(500);
  const [targetPrice, setTargetPrice] = useState<number | ''>(45);
  const [destinationPort, setDestinationPort] = useState('Dekedda Muqdisho');
  const [notes, setNotes] = useState('');

  if (!isRFQModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productRequested || !quantity || !targetPrice) return;

    submitRFQ({
      buyerName: buyerName.trim() || (language === 'so' ? 'Ganacsade Soomaaliyeed' : 'Somali Merchant'),
      buyerCompany: buyerCompany.trim() || 'General Trading Co.',
      productRequested,
      quantity: Number(quantity),
      targetPricePerUnitUSD: Number(targetPrice),
      destinationPort,
      notes,
    });

    setIsRFQModalOpen(false);
    showToast(
      language === 'so'
        ? 'Codsigaaga RFQ waa la gudbiyay! Warshadaha ayaa kuugu soo jawaabi doona 24 saac gudahood.'
        : 'Your RFQ request submitted! Verified factories will submit bids within 24 hours.'
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-extrabold text-sm sm:text-base">
                {language === 'so' ? 'Gali Codsi Qiimo-Dhimis (RFQ Cusub)' : 'Submit New Sourcing RFQ'}
              </h3>
              <span className="text-[11px] text-slate-300">
                Direct Global Factory Tender & Quotes
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsRFQModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              {language === 'so' ? 'Magaca Alaabta Aad Rabto *' : 'Product Required *'}
            </label>
            <input
              type="text"
              required
              value={productRequested}
              onChange={(e) => setProductRequested(e.target.value)}
              placeholder={
                language === 'so'
                  ? 'Tusaale: 550W Mono Solar Panels ama Maro Dirac Chiffon...'
                  : 'e.g. 550W Solar Panels, Heavy Rebar Steel...'
              }
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                {language === 'so' ? 'Tirada (MOQ) *' : 'Quantity *'}
              </label>
              <input
                type="number"
                required
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                {language === 'so' ? 'Qiimaha Xabbaddu Joogto ($USD) *' : 'Target Price/Unit ($) *'}
              </label>
              <input
                type="number"
                required
                min={0.1}
                step="any"
                value={targetPrice}
                onChange={(e) => setTargetPrice(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                {language === 'so' ? 'Magaca Shirkaddaada' : 'Your Company'}
              </label>
              <input
                type="text"
                value={buyerCompany}
                onChange={(e) => setBuyerCompany(e.target.value)}
                placeholder="Somali General Trading"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                {language === 'so' ? 'Dekedda Laguugu Keenayo' : 'Destination Port'}
              </label>
              <select
                value={destinationPort}
                onChange={(e) => setDestinationPort(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                <option value="Dekedda Muqdisho">Dekedda Muqdisho (Mogadishu)</option>
                <option value="Dekedda Berbera">Dekedda Berbera (DP World)</option>
                <option value="Dekedda Bossaso">Dekedda Boosaaso</option>
                <option value="Dekedda Kismayo">Dekedda Kismaayo</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              {language === 'so' ? 'Faahfaahin & Shuruudaha Farsamo' : 'Technical Specifications & Notes'}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                language === 'so'
                  ? 'Ku qor nooca korontada, dhumucda, midabka, ama shahaadooyinka SGS ee aad rabto...'
                  : 'Specify voltage, packaging, drop-test requirements, or SGS audit conditions...'
              }
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>100% Free · Verified Factory Quotes</span>
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsRFQModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:text-slate-900 font-semibold"
              >
                {language === 'so' ? 'Ka Noqo' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg transition-colors shadow-sm flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{language === 'so' ? 'Gudbi RFQ' : 'Submit RFQ'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
