import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { WholesaleProduct, ProformaInvoiceData } from '../types';
import { ProformaInvoiceModal } from './ProformaInvoiceModal';
import {
  X,
  ShieldCheck,
  Building2,
  Check,
  Truck,
  Package,
  Layers,
  FileText,
  MessageSquare,
  HelpCircle,
  Download,
  Bookmark,
  BadgePercent,
  Award,
  Star,
  Zap,
  CheckCircle2,
} from 'lucide-react';

interface Props {
  product: WholesaleProduct;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<Props> = ({ product, onClose }) => {
  const {
    language,
    formatPrice,
    addToCart,
    setSelectedSupplier,
    setIsRFQModalOpen,
    setCounterOfferProduct,
    openInspectionModalForSupplier,
    toggleSaveProduct,
    isProductSaved,
    setChatSupplier,
    setIsChatOpen,
    getSupplierTrustScore,
    openRatingModalForSupplier,
    supplierReviews,
  } = useMarketplace();

  const isSaved = isProductSaved(product.id);
  const [orderQuantity, setOrderQuantity] = useState(product.moq);
  const [selectedPort, setSelectedPort] = useState(product.portOptions[0]);
  const [isSampleMode, setIsSampleMode] = useState(false);
  const [showPIModal, setShowPIModal] = useState(false);

  // Determine active tier based on quantity
  let currentUnitPrice = product.priceTiers[0].priceUSD;
  let activeTierIndex = 0;
  if (!isSampleMode) {
    product.priceTiers.forEach((tier, index) => {
      if (orderQuantity >= tier.minQty && (!tier.maxQty || orderQuantity <= tier.maxQty)) {
        currentUnitPrice = tier.priceUSD;
        activeTierIndex = index;
      }
    });
  } else {
    currentUnitPrice = product.samplePriceUSD;
  }

  const effectiveQty = isSampleMode ? 1 : orderQuantity;
  const subtotalUSD = currentUnitPrice * effectiveQty;
  // Estimated sea freight per unit ~$4
  const estimatedFreightUSD = isSampleMode ? 25 : effectiveQty * 3.5;
  const grandTotalUSD = subtotalUSD + estimatedFreightUSD;

  const handleAddToCart = () => {
    addToCart(product, effectiveQty, selectedPort, isSampleMode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>{language === 'so' ? product.categorySo : product.category}</span>
            <span aria-hidden="true">·</span>
            <span>ID: {product.id}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleSaveProduct(product.id)}
              className={`p-1.5 rounded-lg transition-colors ${
                isSaved
                  ? 'text-amber-500 bg-amber-50 hover:bg-amber-100'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200'
              }`}
              title={isSaved ? 'Remove from saved' : 'Save to bookmarks'}
            >
              <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-amber-500' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-8 max-h-[80vh] overflow-y-auto">
          {/* Left Column: Image & Specifications */}
          <div className="md:col-span-6 space-y-6">
            <div className="rounded-xl overflow-hidden aspect-[4/3] bg-slate-100 border border-slate-200">
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Product Specifications Table */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                {language === 'so' ? 'Qeexitaanka Farsamo ee Alaabta' : 'Technical Specifications'}
              </h4>
              <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                {product.specs.map((spec, i) => (
                  <div
                    key={i}
                    className={`flex justify-between p-2.5 ${i % 2 === 0 ? 'bg-slate-50' : 'bg-white'}`}
                  >
                    <span className="text-slate-500 font-medium">
                      {language === 'so' ? spec.labelSo : spec.label}
                    </span>
                    <span className="text-slate-900 font-semibold">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Supplier Verification & Verified Trust Score Card */}
            {(() => {
              const trust = getSupplierTrustScore(product.supplier.id);
              const reviews = supplierReviews[product.supplier.id] || [];

              return (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-amber-500" />
                        <span>{product.supplier.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{product.supplier.cityCountry}</div>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full">
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                        <span>{trust.trustTier}</span>
                      </span>
                    </div>
                  </div>

                  {/* Prominent Trust Score Gauge Header */}
                  <div className="p-3.5 bg-gradient-to-r from-amber-500/10 via-amber-100/70 to-amber-500/10 rounded-xl border border-amber-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                        {language === 'so' ? 'Dhibcaha Aaminaadda La Xaqiijiyay' : 'Verified Trust Score'}
                      </span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-2xl font-black text-slate-900 font-mono">
                          {trust.overallAverage.toFixed(2)}
                        </span>
                        <div className="flex items-center text-amber-400">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= Math.round(trust.overallAverage)
                                  ? 'text-amber-500 fill-amber-500'
                                  : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-black text-emerald-700 bg-emerald-100/90 px-2 py-0.5 rounded-full block mb-0.5">
                        {trust.recommendationPercent}% Recommends
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">
                        {trust.totalRatingsCount} {language === 'so' ? 'Qiimeyn Importers' : 'Buyer Ratings'}
                      </span>
                    </div>
                  </div>

                  {/* 3 Core Trust Criteria Breakdown Bars */}
                  <div className="space-y-2.5 pt-1 text-xs">
                    {/* 1. Transaction Speed */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-700 flex items-center gap-1">
                          <Zap className="w-3 h-3 text-amber-500" />
                          <span>{language === 'so' ? 'Xawaaraha Dhoofinta' : 'Transaction Speed'}</span>
                        </span>
                        <span className="font-bold text-slate-900 font-mono">
                          {trust.speedAverage.toFixed(1)} / 5.0
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-amber-500 h-1.5 rounded-full"
                          style={{ width: `${(trust.speedAverage / 5) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* 2. Product Quality */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-700 flex items-center gap-1">
                          <Award className="w-3 h-3 text-emerald-600" />
                          <span>{language === 'so' ? 'Tayada Badeecada (SGS)' : 'Product Quality (SGS)'}</span>
                        </span>
                        <span className="font-bold text-slate-900 font-mono">
                          {trust.qualityAverage.toFixed(1)} / 5.0
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-1.5 rounded-full"
                          style={{ width: `${(trust.qualityAverage / 5) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* 3. Communication */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-700 flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 text-blue-500" />
                          <span>{language === 'so' ? 'Xiriirka & Ka-jawaabista' : 'Communication'}</span>
                        </span>
                        <span className="font-bold text-slate-900 font-mono">
                          {trust.communicationAverage.toFixed(1)} / 5.0
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-blue-500 h-1.5 rounded-full"
                          style={{ width: `${(trust.communicationAverage / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Recent Verified Reviews Excerpt */}
                  {reviews.length > 0 && (
                    <div className="pt-2 border-t border-slate-200 space-y-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase block">
                        {language === 'so' ? 'Faallooyinkii Ganacsatada Dhowaa' : 'Recent Verified Buyer Reviews'}
                      </span>
                      <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-1 text-[11px]">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{reviews[0].buyerName}</span>
                          <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" />
                            Verified Consignee
                          </span>
                        </div>
                        <p className="text-slate-600 line-clamp-2 italic">
                          "{reviews[0].comment || 'Kunteenarku wuxuu ku yimid dekedda Muqdisho si nabad ah, tayada inverter-yada aad ayaan ugu qancay.'}"
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Actions: Rate Supplier & View Certificate */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openRatingModalForSupplier(product.supplier)}
                      className="py-2 px-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1 shadow-xs"
                    >
                      <Star className="w-3.5 h-3.5 fill-slate-950" />
                      <span>{language === 'so' ? 'Qiimee Warshadda' : 'Rate Supplier'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openInspectionModalForSupplier(product.supplier)}
                      className="py-2 px-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1"
                    >
                      <Award className="w-3.5 h-3.5 text-amber-500" />
                      <span>{language === 'so' ? 'Shahaadada TÜV' : 'TÜV Audit'}</span>
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Right Column: Wholesale Pricing & Quantity Calculator */}
          <div className="md:col-span-6 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 leading-snug">
                {language === 'so' ? product.titleSo : product.title}
              </h2>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {language === 'so' ? product.descriptionSo : product.description}
              </p>
            </div>

            {/* Tiered Wholesale Pricing Matrix */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                <span>{language === 'so' ? 'Qiimaha Kala Sareeya ee Jumlada' : 'Wholesale Volume Pricing'}</span>
                <span className="text-slate-500 text-[11px]">
                  MOQ: {product.moq} {language === 'so' ? product.unitSo : product.unit}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {product.priceTiers.map((tier, idx) => {
                  const isCurrent = !isSampleMode && activeTierIndex === idx;
                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        isCurrent
                          ? 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-500/20'
                          : 'border-slate-200 bg-slate-50/50'
                      }`}
                    >
                      <div className="text-[11px] font-medium text-slate-500">
                        {tier.maxQty ? `${tier.minQty} - ${tier.maxQty}` : `${tier.minQty}+`}{' '}
                        {language === 'so' ? product.unitSo : product.unit}
                      </div>
                      <div className="text-base font-black text-slate-900 tabular-nums mt-0.5">
                        {formatPrice(tier.priceUSD)}
                      </div>
                      {isCurrent && (
                        <div className="text-[10px] font-bold text-amber-600 mt-1">
                          {language === 'so' ? 'Qiimahaaga' : 'Your Tier'}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Order Mode Switch: Wholesale Bulk vs Sample Order */}
            <div className="p-1 bg-slate-100 rounded-lg flex text-xs font-medium">
              <button
                type="button"
                onClick={() => setIsSampleMode(false)}
                className={`flex-1 py-1.5 rounded-md transition-colors ${
                  !isSampleMode ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {language === 'so' ? 'Dalab Jumlad ah (Bulk Order)' : 'Wholesale Bulk Order'}
              </button>
              <button
                type="button"
                onClick={() => setIsSampleMode(true)}
                className={`flex-1 py-1.5 rounded-md transition-colors ${
                  isSampleMode ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {language === 'so' ? 'Dalbo Tijaabo (Sample)' : 'Order Sample Unit'}
              </button>
            </div>

            {/* Bulk Quantity Inputs */}
            {!isSampleMode ? (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 flex justify-between">
                  <span>
                    {language === 'so' ? 'Xaddiga Aad Rabto (Tirada)' : 'Order Quantity (Units)'}
                  </span>
                  <span className="text-slate-500 font-normal">
                    {language === 'so' ? 'Kaydka Warshadda:' : 'In Stock:'} {product.inStockQty.toLocaleString()}
                  </span>
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-white">
                    <button
                      type="button"
                      onClick={() => setOrderQuantity(Math.max(product.moq, orderQuantity - 10))}
                      className="px-3 py-2 text-slate-600 hover:bg-slate-100 font-bold"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={product.moq}
                      max={product.inStockQty}
                      value={orderQuantity}
                      onChange={(e) => setOrderQuantity(Math.max(product.moq, Number(e.target.value)))}
                      className="w-24 text-center font-bold text-slate-900 py-2 focus:outline-none tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => setOrderQuantity(orderQuantity + 10)}
                      className="px-3 py-2 text-slate-600 hover:bg-slate-100 font-bold"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-slate-500">
                    {language === 'so' ? product.unitSo : product.unit}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-900">
                <strong>{language === 'so' ? 'Dalabka Tijaabada:' : 'Sample Order:'}</strong>{' '}
                {language === 'so'
                  ? 'Waxaad dalban kartaa 1 xabbo si aad u qiimeyso tayada ka hor inta aadan kunteenar ama xirmo weyn dalban.'
                  : 'Order a single sample piece to inspect build quality before placing a large volume order.'}
              </div>
            )}

            {/* Destination Port Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-slate-500" />
                <span>{language === 'so' ? 'Dekedda / Goobta Imaanshaha:' : 'Destination Port / Terminal:'}</span>
              </label>
              <select
                value={selectedPort}
                onChange={(e) => setSelectedPort(e.target.value)}
                className="w-full text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:border-amber-500"
              >
                {product.portOptions.map((port) => (
                  <option key={port} value={port}>
                    {port}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Breakdown Calculation */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>
                  {language === 'so' ? 'Qiimaha Xabbada' : 'Unit Price'}:
                </span>
                <span className="font-bold text-slate-800 tabular-nums">{formatPrice(currentUnitPrice)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>
                  {language === 'so' ? 'Wadarta Alaabta' : 'Subtotal'}:
                </span>
                <span className="font-bold text-slate-800 tabular-nums">{formatPrice(subtotalUSD)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>
                  {language === 'so' ? 'Qiyaasta Xamuulka Badda' : 'Estimated Sea Freight'}:
                </span>
                <span className="font-bold text-slate-800 tabular-nums">{formatPrice(estimatedFreightUSD)}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline text-slate-900">
                <span className="font-bold text-sm">
                  {language === 'so' ? 'Wadarta Guud' : 'Grand Total'}:
                </span>
                <span className="font-extrabold text-xl text-amber-600 tabular-nums">
                  {formatPrice(grandTotalUSD)}
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-sm rounded-xl shadow transition-colors flex items-center justify-center gap-2"
              >
                <Package className="w-4 h-4" />
                <span>
                  {isSampleMode
                    ? language === 'so'
                      ? 'Kudar Dalabka Tijaabada'
                      : 'Add Sample to Cart'
                    : language === 'so'
                    ? `Dalbo ${effectiveQty} ${product.unitSo}`
                    : `Order ${effectiveQty} ${product.unit}`}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCounterOfferProduct(product);
                  }}
                  className="py-2.5 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <BadgePercent className="w-4 h-4 text-slate-950" />
                  <span>{language === 'so' ? 'Gorgortan Qiimo' : 'Counter-Offer'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setChatSupplier(product.supplier);
                    setIsChatOpen(true);
                  }}
                  className="py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                  <span>{language === 'so' ? 'Wadahadal (Chat)' : 'Supplier Chat'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPIModal(true)}
                  className="py-2 px-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-600" />
                  <span>{language === 'so' ? 'Qaansheegta P/I' : 'Proforma (P/I)'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setIsRFQModalOpen(true);
                  }}
                  className="py-2 px-3 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  <span>{language === 'so' ? 'Gali RFQ' : 'Post RFQ'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Proforma Invoice Modal */}
      {showPIModal && (
        <ProformaInvoiceModal
          data={{
            piNumber: `PI-${product.id}-${Date.now().toString().slice(-4)}`,
            date: new Date().toISOString().slice(0, 10),
            validUntil: '30 Days from Issue',
            sellerName: product.supplier.name,
            sellerAddress: product.supplier.location,
            sellerTaxId: 'AE-TRN-90214891-B2B',
            buyerName: 'Verified Somali Consignee',
            buyerCompany: 'Horn of Africa Commercial Trading Ltd',
            buyerPort: selectedPort,
            incoterm: `CIF ${selectedPort}`,
            hsCode: product.id.includes('solar') ? '8504.40' : product.id.includes('textil') ? '5208.52' : '8479.89',
            paymentTerms: '100% Irrevocable Escrow via SuuqBaba Trade Assurance',
            items: [
              {
                description: `${product.title} ${isSampleMode ? '(Sample Unit)' : ''}`,
                quantity: effectiveQty,
                unit: isSampleMode ? 'sample' : product.unit || 'pcs',
                unitPriceUSD: currentUnitPrice,
                totalUSD: subtotalUSD,
                cbm: Math.max(0.2, Number((effectiveQty * 0.05).toFixed(1))),
                grossWeightKg: Math.max(2, effectiveQty * 1.8),
              },
            ],
            oceanFreightUSD: estimatedFreightUSD,
            marineInsuranceUSD: isSampleMode ? 10 : 80,
            totalAmountUSD: grandTotalUSD + (isSampleMode ? 10 : 80),
            escrowSwiftCode: 'SCBLSO22MOG',
            escrowIban: 'SO88SCBL0000009921488102',
          }}
          onClose={() => setShowPIModal(false)}
        />
      )}
    </div>
  );
};
