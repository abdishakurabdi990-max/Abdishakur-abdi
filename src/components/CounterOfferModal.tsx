import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { WholesaleProduct } from '../types';
import {
  X,
  BadgePercent,
  Building2,
  DollarSign,
  Truck,
  ShieldCheck,
  Send,
  MessageSquare,
  Sparkles,
  Layers,
  HelpCircle,
} from 'lucide-react';

interface Props {
  product: WholesaleProduct;
  onClose: () => void;
}

export const CounterOfferModal: React.FC<Props> = ({ product, onClose }) => {
  const { language, formatPrice, submitCounterOffer } = useMarketplace();

  const basePriceUSD = product.priceTiers[0].priceUSD;
  const [targetPriceUSD, setTargetPriceUSD] = useState(
    Math.round(basePriceUSD * 0.88) // Default 12% counter-offer discount
  );
  const [quantity, setQuantity] = useState(Math.max(product.moq * 2, 200));
  const [port, setPort] = useState(product.portOptions[0] || 'Dekedda Weyn ee Muqdisho (Mogadishu)');
  const [incoterm, setIncoterm] = useState('CIF Destination Port (Insurance & Freight Included)');
  const [paymentTerms, setPaymentTerms] = useState('100% SuuqBaba Trade Assurance Escrow (Zero Risk)');
  const [notes, setNotes] = useState('');

  // Calculations
  const discountPercent = Math.round(((basePriceUSD - targetPriceUSD) / basePriceUSD) * 100);
  const totalOfferUSD = targetPriceUSD * quantity;
  const standardTotalUSD = basePriceUSD * quantity;
  const potentialSavingsUSD = Math.max(0, standardTotalUSD - totalOfferUSD);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitCounterOffer({
      product,
      targetPriceUSD,
      quantity,
      port,
      paymentTerms: `${incoterm} | ${paymentTerms}`,
      notes: notes.trim() ? notes.trim() : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <BadgePercent className="w-5 h-5 font-black" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                {language === 'so' ? 'Gorgortanka Qiimaha Jumlada (B2B Price Counter)' : 'B2B Price Counter-Offer'}
              </span>
              <h3 className="text-sm font-bold text-white truncate max-w-sm sm:max-w-md">
                {language === 'so' ? product.titleSo : product.title}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
          {/* Supplier & List Price Card */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-slate-900 font-bold">
                <Building2 className="w-4 h-4 text-amber-500" />
                <span>{product.supplier.name}</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {language === 'so' ? 'Qiimaha Caadiga ah ee Warshadda:' : 'Current Factory List Price:'}{' '}
                <strong className="text-slate-800">{formatPrice(basePriceUSD)}</strong> / {product.unit}
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase font-semibold">MOQ Requirement</span>
              <span className="font-bold text-slate-900">{product.moq} {product.unit}</span>
            </div>
          </div>

          {/* Target Price & Quantity Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-900 block flex items-center justify-between">
                <span>{language === 'so' ? 'Qiimaha aad doonayso ($/xabbad) *' : 'Target Unit Price ($/unit) *'}</span>
                {discountPercent > 0 && (
                  <span className="text-emerald-700 bg-emerald-100 font-extrabold px-1.5 py-0.5 rounded text-[10px]">
                    -{discountPercent}% Discount
                  </span>
                )}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-400 font-bold">$</span>
                <input
                  type="number"
                  min={1}
                  required
                  value={targetPriceUSD}
                  onChange={(e) => setTargetPriceUSD(Math.max(1, Number(e.target.value)))}
                  className="w-full pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-900 block flex items-center justify-between">
                <span>{language === 'so' ? 'Tirada aad rabto (Units) *' : 'Proposed Order Quantity *'}</span>
                <span className="text-slate-400 text-[10px]">Min MOQ: {product.moq}</span>
              </label>
              <input
                type="number"
                min={product.moq}
                required
                value={quantity}
                onChange={(e) => setQuantity(Math.max(product.moq, Number(e.target.value)))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 text-sm focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Negotiation Value Summary Banner */}
          <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <span className="text-[10px] text-amber-800 font-semibold uppercase block">
                {language === 'so' ? 'Wadarta Dalabkaaga' : 'Total Offer Value'}
              </span>
              <span className="font-extrabold text-slate-950 text-base tabular-nums">
                {formatPrice(totalOfferUSD)}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-amber-800 font-semibold uppercase block">
                {language === 'so' ? 'Qiimihii Hore' : 'Original List Value'}
              </span>
              <span className="font-semibold text-slate-500 line-through tabular-nums">
                {formatPrice(standardTotalUSD)}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-amber-800 font-semibold uppercase block">
                {language === 'so' ? 'Dhimista La Filayo' : 'Potential Savings'}
              </span>
              <span className="font-bold text-emerald-700 tabular-nums">
                {formatPrice(potentialSavingsUSD)}
              </span>
            </div>
          </div>

          {/* Destination Port Selection */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-900 block flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-amber-500" />
              <span>{language === 'so' ? 'Dekedda Bixinta / Imaanshaha *' : 'Target Destination Port *'}</span>
            </label>
            <select
              value={port}
              onChange={(e) => setPort(e.target.value)}
              className="w-full text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
            >
              {product.portOptions.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Incoterms & Payment Escrow Terms */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-900 block">
                {language === 'so' ? 'Shuruudda Dhoofinta (Incoterm)' : 'Trade Incoterm'}
              </label>
              <select
                value={incoterm}
                onChange={(e) => setIncoterm(e.target.value)}
                className="w-full text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-xl p-2 focus:outline-none focus:border-amber-500"
              >
                <option value="CIF Destination Port (Insurance & Freight Included)">
                  CIF {port.split('(')[0]} (Ocean Freight & Marine Insurance Included)
                </option>
                <option value="FOB Origin Port (Buyer books Sea Freight)">
                  FOB Loading Port (Excludes Ocean Freight)
                </option>
                <option value="DDP Delivered to Warehouse">
                  DDP Delivered to Importer Warehouse (Customs Cleared)
                </option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-900 block">
                {language === 'so' ? 'Nidaamka Lacag-bixinta (Escrow)' : 'Escrow Protection Terms'}
              </label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-xl p-2 focus:outline-none focus:border-amber-500"
              >
                <option value="100% SuuqBaba Trade Assurance Escrow">
                  100% SuuqBaba Escrow (Locked Until Port Gate Pass)
                </option>
                <option value="30% Deposit + 70% against SGS Seal Certificate">
                  30% Deposit + 70% against Pre-Shipment SGS Survey
                </option>
                <option value="Irrevocable Commercial Letter of Credit (L/C)">
                  Irrevocable L/C at Sight (Central Bank of Somalia)
                </option>
              </select>
            </div>
          </div>

          {/* Additional Notes */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-900 block">
              {language === 'so' ? 'Qoraal Dheeraad ah (Calaamad, Baakad, Waqti)' : 'Special Customization or Packaging Notes'}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                language === 'so'
                  ? 'Tusaale: Baakadaha waxaa lagu daabacayaa Af-Soomaali, waxaana la rabaa in la raro ka hor 20 maalmood...'
                  : 'e.g., Requesting custom Somali language bilingual carton printing and fast dispatch within 15 days...'
              }
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Protection Note */}
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-start gap-2.5 text-emerald-900 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              {language === 'so'
                ? 'Gorgortankaagu wuxuu si toos ah u furayaa wada hadalka tooska ah ee warshadda. Qandaraaska lagu heshiiyo waxaa ilaalinaya Trade Assurance Escrow.'
                : 'Submitting opens live B2B TradeManager negotiation. Any mutually agreed counter-order is backed by 100% escrow protection.'}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-xs rounded-xl transition-colors"
            >
              {language === 'so' ? 'Ka Noqo' : 'Cancel'}
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{language === 'so' ? 'Gudbi Gorgortanka' : 'Submit Counter-Offer'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
