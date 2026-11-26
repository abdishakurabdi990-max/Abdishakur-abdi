import React from 'react';
import { WholesaleProduct } from '../types';
import { useMarketplace } from '../context/MarketplaceContext';
import { X, Star, ShieldCheck, CheckCircle2, Truck, Layers, ArrowRight } from 'lucide-react';

interface ProductCompareModalProps {
  products: WholesaleProduct[];
  onRemoveProduct: (id: string) => void;
  onClose: () => void;
}

export const ProductCompareModal: React.FC<ProductCompareModalProps> = ({
  products,
  onRemoveProduct,
  onClose,
}) => {
  const { language, formatPrice, getSupplierTrustScore, addToCart, setIsRFQModalOpen } = useMarketplace();

  if (products.length === 0) return null;

  const lowestBulkPrice = Math.min(
    ...products.map((p) => p.priceTiers[p.priceTiers.length - 1].priceUSD)
  );
  const highestTrust = Math.max(...products.map((p) => getSupplierTrustScore(p.supplier.id).overallAverage));

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-5xl w-full border border-slate-200 shadow-2xl overflow-hidden my-6 flex flex-col"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {language === 'so'
                  ? 'Isbarbardhigga Alaabta Warshadaha & Qiimaha Jumlada'
                  : 'Side-by-Side Wholesale Sourcing Comparison'}
              </h3>
              <p className="text-[11px] text-slate-300">
                {language === 'so'
                  ? 'Isbarbardhig tayada, dhibcaha aaminaadda, MOQ iyo qiimaha CIF ee ilaa 3 alaabood.'
                  : `Comparing ${products.length} factory listings across trust metrics, MOQ, volume pricing tiers, and lead times.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto p-6 max-h-[78vh] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-3 pr-4 font-bold text-slate-500 uppercase text-[11px] w-44 align-top">
                  {language === 'so' ? 'Halbeegga' : 'Metric'}
                </th>
                {products.map((product) => {
                  const trust = getSupplierTrustScore(product.supplier.id);
                  const bestBulk = product.priceTiers[product.priceTiers.length - 1].priceUSD;
                  const isLowestBulk = bestBulk === lowestBulkPrice;
                  const isHighestTrust = trust.overallAverage === highestTrust;

                  return (
                    <th key={product.id} className="py-3 px-4 align-top min-w-[210px]">
                      <div className="space-y-2.5">
                        <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                          <img
                            src={product.image}
                            alt={product.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => onRemoveProduct(product.id)}
                            className="absolute top-2 right-2 p-1 rounded-md bg-slate-950/75 text-white hover:bg-red-600 transition-colors cursor-pointer"
                            title="Remove from comparison"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {isLowestBulk && (
                              <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">
                                {language === 'so' ? 'Qiimo Ugu Jaban' : 'Best Bulk Rate'}
                              </span>
                            )}
                            {isHighestTrust && (
                              <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md">
                                {language === 'so' ? 'Aaminaad Sare' : 'Top Trust Score'}
                              </span>
                            )}
                          </div>
                          <h4 className="font-bold text-slate-900 text-xs leading-snug line-clamp-2">
                            {language === 'so' ? product.titleSo : product.title}
                          </h4>
                          <span className="text-[11px] text-slate-500 font-normal block">
                            {product.supplier.name}
                          </span>
                        </div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 tabular-nums">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-600">
                  {language === 'so' ? 'Qiimaha Bilowga (MOQ)' : 'Entry Tier Price'}
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3.5 px-4 font-bold text-slate-900 text-sm">
                    {formatPrice(p.priceTiers[0].priceUSD)}{' '}
                    <span className="text-[11px] font-normal text-slate-500">
                      /{language === 'so' ? p.unitSo : p.unit}
                    </span>
                  </td>
                ))}
              </tr>

              <tr className="bg-slate-50/70">
                <td className="py-3.5 pr-4 font-semibold text-slate-600">
                  {language === 'so' ? 'Qiimaha Ugu Jaban (Bulk)' : 'Max Bulk Tier Price'}
                </td>
                {products.map((p) => {
                  const lastTier = p.priceTiers[p.priceTiers.length - 1];
                  return (
                    <td key={p.id} className="py-3.5 px-4">
                      <span className="font-black text-emerald-700 text-sm">
                        {formatPrice(lastTier.priceUSD)}
                      </span>
                      <span className="block text-[10px] text-slate-500">
                        @ {lastTier.minQty}+ {language === 'so' ? p.unitSo : p.unit}
                      </span>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-600">
                  {language === 'so' ? 'Dalabka Ugu Yar (MOQ)' : 'Minimum Order (MOQ)'}
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3.5 px-4 font-semibold text-slate-900">
                    {p.moq.toLocaleString()} {language === 'so' ? p.unitSo : p.unit}
                  </td>
                ))}
              </tr>

              <tr className="bg-slate-50/70">
                <td className="py-3.5 pr-4 font-semibold text-slate-600">
                  {language === 'so' ? 'Dhibcaha Aaminaadda' : 'Verified Trust Score'}
                </td>
                {products.map((p) => {
                  const t = getSupplierTrustScore(p.supplier.id);
                  return (
                    <td key={p.id} className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>{t.overallAverage.toFixed(2)}</span>
                        <span className="text-[10px] font-normal text-slate-500">
                          ({t.totalRatingsCount} reviews)
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        Spd {t.speedAverage.toFixed(1)} · Qlt {t.qualityAverage.toFixed(1)} · Com {t.communicationAverage.toFixed(1)}
                      </span>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-600">
                  {language === 'so' ? 'Waqtiga Dhoofinta' : 'Factory Lead Time'}
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3.5 px-4 font-semibold text-slate-800">
                    <span className="inline-flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-amber-600" />
                      {p.leadTimeDays} {language === 'so' ? 'maalmood' : 'days'}
                    </span>
                  </td>
                ))}
              </tr>

              <tr className="bg-slate-50/70">
                <td className="py-3.5 pr-4 font-semibold text-slate-600">
                  {language === 'so' ? 'Baaritaanka & Escrow' : 'Inspection & Escrow'}
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {p.supplier.inspectionPassed ? 'SGS + Trade Assurance' : 'Trade Assurance Escrow'}
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-4 pr-4 font-semibold text-slate-600">
                  {language === 'so' ? 'Tallaabooyinka' : 'Quick Action'}
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-4 px-4">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(p, p.moq, p.portOptions[0], false);
                        onClose();
                      }}
                      className="w-full py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                      <span>{language === 'so' ? 'Ku Dar Gaariga (MOQ)' : 'Add MOQ to Cart'}</span>
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-600">
            {language === 'so'
              ? 'Ma doonaysaa qiimo gaar ah dhammaan warshadahan?'
              : 'Need custom consolidated pricing across these factories?'}
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              setIsRFQModalOpen(true);
            }}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>{language === 'so' ? 'Dir Codsi RFQ Guud' : 'Request Consolidated RFQ'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
