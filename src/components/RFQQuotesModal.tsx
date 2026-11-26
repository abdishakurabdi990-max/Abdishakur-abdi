import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { RFQItem, FactoryQuote } from '../types';
import { MOCK_FACTORY_QUOTES } from '../data/mockData';
import {
  X,
  Building2,
  Award,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  MessageSquare,
} from 'lucide-react';

interface Props {
  rfq: RFQItem;
  onClose: () => void;
}

export const RFQQuotesModal: React.FC<Props> = ({ rfq, onClose }) => {
  const { language, formatPrice, suppliers, setSelectedSupplier, showToast, addOrderRecord } =
    useMarketplace();

  // Find quotes matching this RFQ or provide fallback verified quotes
  let quotes = MOCK_FACTORY_QUOTES.filter((q) => q.rfqId === rfq.id);
  if (quotes.length === 0) {
    // Generate contextual bids if new RFQ
    quotes = [
      {
        id: `fq-gen-1`,
        rfqId: rfq.id,
        supplierId: 'sup-1',
        supplierName: 'Al-Khaleej Energy & Solar Ltd',
        supplierLocation: 'Jebel Ali Free Zone, Dubai, UAE',
        unitPriceUSD: Number((rfq.targetPricePerUnitUSD * 0.96).toFixed(2)),
        moq: Math.min(rfq.quantity, 500),
        leadTimeDays: 7,
        incoterm: `CIF ${rfq.destinationPort}`,
        message: 'Direct warehouse stock ready for ocean container loading. Full warranty included.',
        messageSo: 'Alaab diyaar ah oo ku jirta bakhaarka Jebel Ali. Kunteenarka degdeg ayaa loo rarayaa.',
        rating: 4.95,
      },
      {
        id: `fq-gen-2`,
        rfqId: rfq.id,
        supplierId: 'sup-2',
        supplierName: 'Guangzhou Orient Electronics Hub',
        supplierLocation: 'Guangzhou, China',
        unitPriceUSD: Number((rfq.targetPricePerUnitUSD * 0.92).toFixed(2)),
        moq: rfq.quantity,
        leadTimeDays: 16,
        incoterm: 'FOB Guangzhou',
        message: 'OEM certified factory production run with customized packaging and SGS inspection.',
        messageSo: 'Wax soo saar toos ah oo warshadeed oo leh baakayn gaar ah iyo baaritaanka SGS.',
        rating: 4.9,
      },
    ];
  }

  const handleAcceptQuote = (quote: FactoryQuote) => {
    const totalUSD = quote.unitPriceUSD * rfq.quantity;
    const newOrderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;

    addOrderRecord({
      id: newOrderId,
      orderType: 'Wholesale',
      title: `${rfq.productRequested} (RFQ Bid Accepted)`,
      containerOrQty: `${rfq.quantity.toLocaleString()} xirmo (${quote.incoterm})`,
      totalUSD,
      destinationPort: rfq.destinationPort,
      date: 'Hadda (Just now)',
      status: 'Payment Escrowed',
      progressPercent: 20,
      trackingNumber: `B2B-RFQ-${newOrderId}-TS`,
      vesselName: 'Allocating Container Slot (Trade Assurance)',
    });

    showToast(
      language === 'so'
        ? `Waxaad aqbashay dalabka ${quote.supplierName}! Dalabka cusub #${newOrderId} ayaa la abuuray.`
        : `Accepted quote from ${quote.supplierName}! Order #${newOrderId} created with Trade Assurance.`
    );
    onClose();
  };

  const handleChat = (quote: FactoryQuote) => {
    const sup = suppliers.find((s) => s.id === quote.supplierId) || suppliers[0];
    setSelectedSupplier(sup);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-extrabold text-sm sm:text-base">
                {language === 'so' ? 'Qiimaha Warshadaha ee RFQ-gaaga' : 'Factory Bids & Quotations'}
              </h3>
              <span className="text-[11px] text-slate-300">
                RFQ ID: #{rfq.id} · {rfq.productRequested}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          {/* RFQ Target Summary */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-600">
            <div>
              <span className="text-slate-400 text-[10px] block">
                {language === 'so' ? 'Tirada la Codsaday' : 'Requested Qty'}
              </span>
              <span className="font-bold text-slate-900">{rfq.quantity.toLocaleString()} units</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">
                {language === 'so' ? 'Qiimaha Bartilmaameedka' : 'Target Price'}
              </span>
              <span className="font-bold text-slate-900">{formatPrice(rfq.targetPricePerUnitUSD)}/unit</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">
                {language === 'so' ? 'Dekedda Imaanshaha' : 'Destination Port'}
              </span>
              <span className="font-bold text-emerald-700">{rfq.destinationPort}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">
                {language === 'so' ? 'Dalabaadka Diyaar ah' : 'Bids Received'}
              </span>
              <span className="font-bold text-amber-600 font-mono">{quotes.length} Quotes</span>
            </div>
          </div>

          {/* Quotes List */}
          <div className="space-y-4">
            <h4 className="font-bold text-slate-900 text-sm">
              {language === 'so' ? 'Isbarbardhiga Qiimaha Warshadaha' : 'Compare Factory Offers'}
            </h4>

            {quotes.map((q) => {
              const isLower = q.unitPriceUSD <= rfq.targetPricePerUnitUSD;
              return (
                <div
                  key={q.id}
                  className="p-5 bg-white rounded-xl border border-slate-200 hover:border-amber-400 shadow-sm transition-all space-y-4 group"
                >
                  <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-slate-500" />
                        <span className="font-bold text-slate-900 text-sm">{q.supplierName}</span>
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-800 font-bold text-[10px] rounded">
                          ★ {q.rating}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">{q.supplierLocation}</div>
                    </div>

                    <div className="text-right sm:text-right">
                      <div className="text-lg font-black text-slate-900 tabular-nums">
                        {formatPrice(q.unitPriceUSD)} <span className="text-xs font-normal text-slate-500">/unit</span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded inline-block ${
                          isLower ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isLower
                          ? language === 'so'
                            ? 'Qiime ka Jaban Bartilmaameedka'
                            : 'Below Target Budget'
                          : 'Counter Offer'}
                      </span>
                    </div>
                  </div>

                  {/* Message & Terms */}
                  <p className="text-slate-600 text-[11px] bg-slate-50 p-3 rounded-lg border border-slate-100 italic">
                    "{language === 'so' ? q.messageSo : q.message}"
                  </p>

                  <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
                    <div className="text-slate-500">
                      Incoterms: <strong className="text-slate-900">{q.incoterm}</strong>
                    </div>
                    <div className="text-slate-500">
                      Lead Time: <strong className="text-slate-900">{q.leadTimeDays} {language === 'so' ? 'Maalmood' : 'Days'}</strong>
                    </div>
                    <div className="text-slate-500">
                      MOQ: <strong className="text-slate-900">{q.moq} pcs</strong>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <button
                      onClick={() => handleChat(q)}
                      className="text-xs font-bold text-slate-700 hover:text-amber-600 flex items-center gap-1.5 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                      <span>{language === 'so' ? 'Kala Hadal Gorgortanka' : 'Negotiate / Chat'}</span>
                    </button>

                    <button
                      onClick={() => handleAcceptQuote(q)}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-sm flex items-center gap-1.5"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{language === 'so' ? 'Aqbal Qiimahan & Bilow Heshiis' : 'Accept Quote & Order'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>All accepted RFQ contracts covered under 100% Trade Assurance Escrow</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg transition-colors"
          >
            {language === 'so' ? 'Xir' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
