import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  X,
  Star,
  ShieldCheck,
  Building2,
  CheckCircle2,
  Zap,
  Award,
  MessageSquare,
  Sparkles,
  Check,
  TrendingUp,
} from 'lucide-react';

export const RateSupplierModal: React.FC = () => {
  const {
    language,
    isRateSupplierModalOpen,
    setIsRateSupplierModalOpen,
    ratingTargetSupplier,
    setRatingTargetSupplier,
    ratingTargetOrderId,
    setRatingTargetOrderId,
    rateSupplier,
    currentUser,
  } = useMarketplace();

  const [speedScore, setSpeedScore] = useState<number>(5);
  const [qualityScore, setQualityScore] = useState<number>(5);
  const [communicationScore, setCommunicationScore] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [buyerName, setBuyerName] = useState<string>(currentUser.name || 'Ganacsade Soomaaliyeed');
  const [buyerCompany, setBuyerCompany] = useState<string>(
    currentUser.companyName || 'Bakaara Commercial Importers Ltd'
  );

  if (!isRateSupplierModalOpen || !ratingTargetSupplier) return null;

  const currentAverage = Number(((speedScore + qualityScore + communicationScore) / 3).toFixed(2));

  const handleClose = () => {
    setIsRateSupplierModalOpen(false);
    setRatingTargetSupplier(null);
    setRatingTargetOrderId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    rateSupplier(ratingTargetSupplier.id, {
      speedScore,
      qualityScore,
      communicationScore,
      comment: comment.trim() || undefined,
      orderId: ratingTargetOrderId || undefined,
      buyerName: buyerName.trim() || undefined,
      buyerCompany: buyerCompany.trim() || undefined,
    });
    handleClose();
  };

  const renderStarSelector = (
    labelEn: string,
    labelSo: string,
    currentVal: number,
    setter: (val: number) => void,
    icon: React.ReactNode,
    subtextEn: string,
    subtextSo: string
  ) => {
    return (
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600">{icon}</span>
            <div>
              <span className="text-xs font-bold text-slate-900 block">
                {language === 'so' ? labelSo : labelEn}
              </span>
              <span className="text-[10px] text-slate-500">
                {language === 'so' ? subtextSo : subtextEn}
              </span>
            </div>
          </div>
          <span className="text-sm font-black text-amber-600 tabular-nums">
            {currentVal}.0 / 5.0
          </span>
        </div>

        <div className="flex items-center gap-2 pt-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setter(star)}
              className="p-1 transition-transform hover:scale-125 focus:outline-none"
              title={`${star} Stars`}
            >
              <Star
                className={`w-6 h-6 ${
                  star <= currentVal
                    ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                    : 'text-slate-300 hover:text-slate-400'
                }`}
              />
            </button>
          ))}
          <span className="text-[11px] font-semibold text-slate-600 ml-2">
            {currentVal === 5 && (language === 'so' ? 'Aad u Fiican (Excellent)' : 'Flawless')}
            {currentVal === 4 && (language === 'so' ? 'Wanaagsan (Very Good)' : 'High Grade')}
            {currentVal === 3 && (language === 'so' ? 'Dhexdhexaad (Average)' : 'Standard')}
            {currentVal === 2 && (language === 'so' ? 'Liita (Subpar)' : 'Below Average')}
            {currentVal === 1 && (language === 'so' ? 'Aad u Liita (Poor)' : 'Unsatisfactory')}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  {language === 'so' ? 'Qiimeynta Aaminaadda Rasmiga ah' : 'Verified Buyer Trust Score'}
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.2 rounded font-bold">
                  SGS Audited
                </span>
              </div>
              <h3 className="text-base font-black text-white">{ratingTargetSupplier.name}</h3>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs max-h-[80vh] overflow-y-auto">
          {/* Order reference banner if linked to an order */}
          {ratingTargetOrderId && (
            <div className="p-3 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl flex items-center justify-between font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {language === 'so'
                    ? `Qiimeyn ku xiran dalabka rasmiga ah: #${ratingTargetOrderId}`
                    : `Verified review linked to Purchase Order: #${ratingTargetOrderId}`}
                </span>
              </div>
              <span className="text-[10px] bg-emerald-200/60 text-emerald-950 font-bold px-2 py-0.5 rounded">
                Verified Consignee
              </span>
            </div>
          )}

          {/* Real-Time Trust Score Preview Gauge */}
          <div className="p-4 bg-gradient-to-r from-amber-500/10 via-amber-100/60 to-amber-500/10 border border-amber-200 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase block">
                {language === 'so' ? 'Isku-celceliska Dhibcaha Aaminaadda' : 'Calculated Trust Rating'}
              </span>
              <span className="text-xs text-slate-600">
                {language === 'so' ? 'Xawaare + Tayo + Xiriir' : 'Speed + Quality + Communication'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= Math.round(currentAverage)
                        ? 'text-amber-500 fill-amber-500'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-2xl font-black text-amber-600 tabular-nums font-mono">
                {currentAverage.toFixed(2)}
              </span>
            </div>
          </div>

          {/* 3 Core Rating Criteria */}
          <div className="space-y-3">
            {renderStarSelector(
              '1. Transaction & Shipping Speed',
              '1. Xawaaraha Dhoofinta & Bixinta Kunteenarka',
              speedScore,
              setSpeedScore,
              <Zap className="w-4 h-4" />,
              'Fulfillment time from factory packaging to container vessel loading.',
              'Waqtiga ay ku qaadatay warshadda rarista iyo xiridda kunteenarka.'
            )}

            {renderStarSelector(
              '2. Product Quality & Inspection',
              '2. Tayada Badeecada & Baaritaanka SGS / TÜV',
              qualityScore,
              setQualityScore,
              <Award className="w-4 h-4" />,
              'Physical build quality, intact bolt seals, and zero defective units.',
              'Tayada rasmiga ah, badqabka shaabadaha, iyo u hoggaansanaanta qandaraaska.'
            )}

            {renderStarSelector(
              '3. Communication & Service',
              '3. Xiriirka & Ka-jawaabista Su\'aalaha',
              communicationScore,
              setCommunicationScore,
              <MessageSquare className="w-4 h-4" />,
              'Response time, RFQ clarity, and proforma invoice accuracy.',
              'Degdegga ka-jawaabista su\'aalaha, sharaxaadda RFQ, iyo cadaynta Proforma.'
            )}
          </div>

          {/* Comment / Review */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">
              {language === 'so'
                ? 'Faalladaada ama Khibradaada (Qoraal Xor ah):'
                : 'Buyer Written Review & Feedback (Optional):'}
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                language === 'so'
                  ? 'Kunteenarku wuxuu ku yimid dekedda Muqdisho si nabad ah, tayada inverter-yada aad ayaan ugu qancay...'
                  : 'Container arrived at port in excellent condition. High build quality and fast customs processing...'
              }
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Importer / Reviewer Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label className="font-bold text-slate-600 block text-[11px]">
                {language === 'so' ? 'Magacaaga' : 'Your Name'}
              </label>
              <input
                type="text"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 block text-[11px]">
                {language === 'so' ? 'Shirkaddaada' : 'Company Name'}
              </label>
              <input
                type="text"
                value={buyerCompany}
                onChange={(e) => setBuyerCompany(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
            >
              {language === 'so' ? 'Ka Noqo' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>{language === 'so' ? 'Gudbi Qiimeynta' : 'Submit Trust Score'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
