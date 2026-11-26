import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { RFQItem } from '../types';
import { RFQQuotesModal } from './RFQQuotesModal';
import {
  FileSpreadsheet,
  PlusCircle,
  Clock,
  Building2,
  CheckCircle,
  Truck,
  Send,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

export const RFQSection: React.FC = () => {
  const { language, formatPrice, rfqList, submitRFQ } = useMarketplace();

  const [buyerName, setBuyerName] = useState('');
  const [buyerCompany, setBuyerCompany] = useState('');
  const [productRequested, setProductRequested] = useState('');
  const [quantity, setQuantity] = useState<number | ''>(500);
  const [targetPrice, setTargetPrice] = useState<number | ''>(45);
  const [destinationPort, setDestinationPort] = useState('Dekedda Muqdisho');
  const [notes, setNotes] = useState('');
  const [selectedRFQForQuotes, setSelectedRFQForQuotes] = useState<RFQItem | null>(null);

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

    // Reset form
    setProductRequested('');
    setNotes('');
  };

  return (
    <div className="space-y-10">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1">
            <span>{language === 'so' ? 'Qandaraasyada & Dalabaadka Gaarka ah' : 'Custom Sourcing & RFQ'}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'so' ? 'Hel Qiimaha Warshadaha 24 Saac Gudahood' : 'Receive Direct Factory Bids in 24h'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {language === 'so' ? 'Xarunta Codsiyada RFQ (Request for Quotation)' : 'RFQ Wholesale Sourcing Desk'}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {language === 'so'
              ? 'Haddii aadan suuqa ka helin alaabta aad rabto ama aad rabto qandaraas weyn oo gaar ah, gali codsi RFQ ah. In ka badan 1,200 warshadood ayaa si toos ah kuugu soo diri doona qiimahooda ugu jaban.'
              : 'Cannot find exact specs in the catalog? Post an RFQ with your volume requirements. Over 1,200 verified factories will submit competitive production and FOB freight quotes.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Post RFQ Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <PlusCircle className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900">
              {language === 'so' ? 'Gali Codsi Qiimo-Dhimis (RFQ Cusub)' : 'Submit a New Sourcing RFQ'}
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                {language === 'so' ? 'Magaca Alaabta Aad Rabto *' : 'Product Required *'}
              </label>
              <input
                type="text"
                required
                placeholder={
                  language === 'so'
                    ? 'Tusaale: Kunteenar Baalayaasha Cadceedda 550W'
                    : 'e.g. 550W Tier-1 Mono Solar Panels'
                }
                value={productRequested}
                onChange={(e) => setProductRequested(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {language === 'so' ? 'Tirada (Xaddiga) *' : 'Quantity Needed *'}
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold tabular-nums focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {language === 'so' ? 'Qiimaha Xabbada ($USD) *' : 'Target Price / Unit ($) *'}
                </label>
                <input
                  type="number"
                  required
                  step="0.5"
                  min="1"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold tabular-nums focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {language === 'so' ? 'Magacaaga' : 'Your Name'}
                </label>
                <input
                  type="text"
                  placeholder="Eng. Cabdi"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {language === 'so' ? 'Shirkaddaada' : 'Company'}
                </label>
                <input
                  type="text"
                  placeholder="Dalsan Trading"
                  value={buyerCompany}
                  onChange={(e) => setBuyerCompany(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                {language === 'so' ? 'Dekedda Imaanshaha' : 'Destination Port'}
              </label>
              <select
                value={destinationPort}
                onChange={(e) => setDestinationPort(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium focus:outline-none focus:border-amber-500"
              >
                <option value="Dekedda Muqdisho">Dekedda Weyn ee Muqdisho (Mogadishu Port)</option>
                <option value="Dekedda Berbera">Dekedda Berbera (DP World Berbera)</option>
                <option value="Dekedda Bossaso">Dekedda Boosaaso (Bossaso Port)</option>
                <option value="Dekedda Kismayo">Dekedda Kismaayo (Kismayo Port)</option>
                <option value="Jebel Ali Port">Jebel Ali (Dubai Free Zone)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                {language === 'so' ? 'Faahfaahin & Shuruudo Dheeri ah' : 'Requirements & Standards'}
              </label>
              <textarea
                rows={3}
                placeholder={
                  language === 'so'
                    ? 'Sharax nooca shahaadada aad rabto, sida baakaynta loo samaynayo, iyo waqtiga aad u baahan tahay.'
                    : 'Specify quality certifications, custom logos, packaging standards, and target delivery timeframe.'
                }
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow transition-colors flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{language === 'so' ? 'Gudbi Codsiga RFQ' : 'Submit RFQ to Factories'}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Active Live RFQs Feed */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-amber-500" />
              <span>{language === 'so' ? 'Codsiyada RFQ ee Hadda Socda' : 'Active Market RFQs'}</span>
            </h3>
            <span className="text-xs text-slate-500">
              {rfqList.length} {language === 'so' ? 'codsi oo furan' : 'open RFQs'}
            </span>
          </div>

          <div className="space-y-3">
            {rfqList.map((rfq) => (
              <div
                key={rfq.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:border-amber-400 transition-all space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-slate-900">{rfq.buyerCompany}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-slate-500">{rfq.buyerName}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-slate-400">{rfq.submittedAt}</span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      rfq.status === 'Quotes Ready'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {rfq.quotesReceived}{' '}
                    {language === 'so' ? 'Qiimo Warshadeed' : 'Quotes Received'}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900">{rfq.productRequested}</h4>
                  {rfq.notes && (
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2 italic">
                      "{rfq.notes}"
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="text-slate-400 text-[10px] block">
                        {language === 'so' ? 'Tirada' : 'Quantity'}
                      </span>
                      <span className="font-extrabold text-slate-900 tabular-nums">
                        {rfq.quantity.toLocaleString()} pcs
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 text-[10px] block">
                        {language === 'so' ? 'Qiimaha Bartilmaameedka' : 'Target Price'}
                      </span>
                      <span className="font-extrabold text-amber-600 tabular-nums">
                        {formatPrice(rfq.targetPricePerUnitUSD)}/pc
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 text-[10px] block">
                        {language === 'so' ? 'Dekedda' : 'Destination'}
                      </span>
                      <span className="font-medium text-slate-700 flex items-center gap-1">
                        <Truck className="w-3 h-3 text-slate-400" />
                        {rfq.destinationPort}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedRFQForQuotes(rfq)}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-sm flex items-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {language === 'so'
                          ? `Daawo Qiimaha (${rfq.quotesReceived})`
                          : `View Quotes (${rfq.quotesReceived})`}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RFQ Competing Quotes Modal */}
      {selectedRFQForQuotes && (
        <RFQQuotesModal
          rfq={selectedRFQForQuotes}
          onClose={() => setSelectedRFQForQuotes(null)}
        />
      )}
    </div>
  );
};
