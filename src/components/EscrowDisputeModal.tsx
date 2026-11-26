import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { DisputeEvidenceItem, OrderTrackingRecord } from '../types';
import { DisputeEvidenceUploader } from './DisputeEvidenceGallery';
import { SOLAR_AUCTION_IMAGE } from '../data/mockData';
import {
  X,
  ShieldAlert,
  CheckCircle2,
  Lock,
} from 'lucide-react';

interface Props {
  order: OrderTrackingRecord;
  onClose: () => void;
}

export const EscrowDisputeModal: React.FC<Props> = ({ order, onClose }) => {
  const { language, formatPrice, submitBuyerDispute, currentUser } = useMarketplace();

  const [disputeReason, setDisputeReason] = useState<string>('damage');
  const [claimScope, setClaimScope] = useState<'full' | 'partial'>('partial');
  const [claimAmount, setClaimAmount] = useState<number>(Math.round(order.totalUSD * 0.5));
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [generatedDisputeId, setGeneratedDisputeId] = useState('');
  const [evidenceMedia, setEvidenceMedia] = useState<DisputeEvidenceItem[]>([
    {
      id: 'ev-modal-1',
      type: 'photo',
      name: 'Port_Discharge_Inspection_Photo.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 1245000,
      url: SOLAR_AUCTION_IMAGE,
      caption: 'Cargo inspection evidence upon arrival at port',
      uploadedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    },
  ]);

  const effectiveClaimUSD = claimScope === 'full' ? order.totalUSD : Math.min(order.totalUSD, Math.max(1, claimAmount));

  const reasons = [
    {
      id: 'damage',
      labelEn: 'Damaged Merchandise / Packaging Failure',
      labelSo: 'Alaab Dhaawacday ama Baakayntii oo Jabtay',
      descEn: 'Goods crushed, water damaged, or container breached during ocean transit.',
      descSo: 'Alaabtu biyaha badda ayay gashay, way burburtay, ama xirmada ayaa dillaacday.',
    },
    {
      id: 'seal_breach',
      labelEn: 'Tampered or Broken Container High-Security Bolt Seal',
      labelSo: 'Shaabada Kunteenarka (Bolt Seal) oo La Furay ama Jabtay',
      descEn: 'The ISO 17712 bolt seal does not match the Bill of Lading (B/L) number.',
      descSo: 'Shaabada birta ah ee kunteenarka kuma qorna nambarkii sharciga ahaa ee B/L.',
    },
    {
      id: 'spec_mismatch',
      labelEn: 'Specification & Quality Mismatch vs SGS Pre-Shipment Audit',
      labelSo: 'Tayada Alaabta oo ka Duwan Heshiiskii SGS & Muunadii',
      descEn: 'Voltage, model, or material grade does not match verified factory sample.',
      descSo: 'Awoodda korontada, nooca birta, ama cabbirka ayaa ka duwan sidii lagu heshiiyay.',
    },
    {
      id: 'severe_delay',
      labelEn: 'Ocean Freight Delay Over 30 Days (Guaranteed Lead Time Breach)',
      labelSo: 'Kunteenar Daahay In Ka Badan 30 Maalmood (Xad-gudub Waqti)',
      descEn: 'Vessel departure or discharge missed contract deadline without force majeure.',
      descSo: 'Markabku ma uusan soo bixin xilligii loo asteeyay mana jiro cudurdaar sharci ah.',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const reasonObj = reasons.find((r) => r.id === disputeReason);
    const chosenReasonEn = reasonObj?.labelEn || 'Damaged goods or breached seal';
    const chosenReasonSo = reasonObj?.labelSo || 'Alaab dhaawacday ama shaabad jabtay';

    const res = submitBuyerDispute({
      orderId: order.id,
      itemTitle: order.title,
      buyerName: currentUser.name || 'Ganacsade Soomaaliyeed',
      buyerCompany: currentUser.companyName || 'Bakaara Commercial Traders',
      buyerEmail: currentUser.email,
      supplierId: order.supplierId || 'sup-1',
      supplierName: order.vesselName + ' Merchant / Supplier',
      reason: chosenReasonEn,
      reasonSo: chosenReasonSo,
      escrowTotalUSD: order.totalUSD,
      claimedAmountUSD: effectiveClaimUSD,
      evidenceNotes: evidenceNotes || 'Dacwadda kunteenarka iyo caddeymaha sawirrada/muuqaalka waa la soo gudbiyay.',
      evidenceDocuments: evidenceMedia.map((m) => m.name),
      evidenceMedia,
    });

    setGeneratedDisputeId(res.disputeId || `DSP-${Date.now().toString().slice(-4)}`);
    setHasSubmitted(true);
  };

  const retainedFeeUSD = effectiveClaimUSD * 0.025;
  const netRefundUSD = effectiveClaimUSD * 0.975;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col my-6">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-extrabold text-sm sm:text-base">
                {language === 'so' ? 'Dacwada Escrow & Xallinta Cabashooyinka' : 'Dispute Resolution & Evidence Submission'}
              </h3>
              <span className="text-[11px] text-slate-300 font-mono tabular-nums">
                Order #{order.id} · Escrowed: {formatPrice(order.totalUSD)}
              </span>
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

        {hasSubmitted ? (
          <div className="p-8 text-center space-y-5">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {language === 'so' ? 'Dacwadaada Waa La Furay & Lacagtii Waa La Hakiyay' : 'Dispute Claim Registered & Escrow Frozen'}
              </h3>
              <p className="text-xs text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
                {language === 'so'
                  ? `Dacwaddaada #${generatedDisputeId} oo wadata ${evidenceMedia.length} cadeymo ah waxay gaartay Maamulaha Sare. Lacagta Escrow-ga waa la xanibay.`
                  : `Your claim #${generatedDisputeId} with ${evidenceMedia.length} evidence file(s) has been sent to Platform Admin for partial or full refund arbitration.`}
              </p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl max-w-md mx-auto text-left text-xs space-y-2.5 tabular-nums">
              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <span className="text-slate-500 font-medium">Dispute ID</span>
                <span className="font-mono font-bold text-slate-900">{generatedDisputeId}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <span className="text-slate-500 font-medium">Claimed Refund Scope</span>
                <span className="font-mono font-bold text-slate-900">
                  {claimScope === 'full' ? 'Full Escrow' : 'Partial Claim'} · {formatPrice(effectiveClaimUSD)}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <span className="text-slate-500 font-medium">Estimated Fee (2.5%)</span>
                <span className="font-mono font-bold text-slate-700">{formatPrice(retainedFeeUSD)}</span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-emerald-800 font-bold">Estimated Net Refund</span>
                <span className="font-mono font-extrabold text-emerald-700 text-sm">{formatPrice(netRefundUSD)}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                {language === 'so' ? 'Xir Dacwadda' : 'Done'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs text-slate-700 max-h-[80vh] overflow-y-auto">
            {/* Protection Banner */}
            <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed text-amber-950">
                <strong className="block font-bold">Escrow Dispute Hold & Arbitration</strong>
                {language === 'so'
                  ? 'Soo geli sawirro iyo muuqaallo caddeyn ah. Maamulaha ayaa go\'aaminaya celin buuxda (Full) ama qayb ah (Partial) oo laga bixinayo lacagta Escrow-ga.'
                  : 'Upload photo or video evidence of the contested shipment. The Admin can issue either a partial or full refund directly from the escrowed payment.'}
              </div>
            </div>

            {/* Reason Selection */}
            <div className="space-y-2">
              <label className="font-bold text-slate-900 block">
                {language === 'so' ? 'Dooro Sababta Cabashadaada *' : 'Select Dispute Reason *'}
              </label>

              <div className="space-y-2">
                {reasons.map((r) => (
                  <label
                    key={r.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      disputeReason === r.id
                        ? 'border-amber-500 bg-amber-50/60'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="disputeReason"
                      value={r.id}
                      checked={disputeReason === r.id}
                      onChange={(e) => setDisputeReason(e.target.value)}
                      className="mt-1 text-amber-600 focus:ring-amber-500"
                    />
                    <div>
                      <div className="font-bold text-slate-900">
                        {language === 'so' ? r.labelSo : r.labelEn}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {language === 'so' ? r.descSo : r.descEn}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Claim Scope & Amount */}
            <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="font-bold text-slate-900">
                  {language === 'so' ? 'Nooca Celinta Lacagta (Full vs Partial)' : 'Requested Refund Scope'}
                </label>
                <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setClaimScope('partial')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      claimScope === 'partial' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {language === 'so' ? 'Celin Qayb ah (Partial)' : 'Partial Claim'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setClaimScope('full');
                      setClaimAmount(order.totalUSD);
                    }}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      claimScope === 'full' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {language === 'so' ? 'Celin Buuxda (Full 100%)' : 'Full Refund (100%)'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {language === 'so' ? 'Xaddiga La Codsanayo (USD)' : 'Requested Amount (USD)'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      min={1}
                      max={order.totalUSD}
                      disabled={claimScope === 'full'}
                      value={effectiveClaimUSD}
                      onChange={(e) => setClaimAmount(Number(e.target.value))}
                      className="w-full pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-bold tabular-nums focus:outline-none focus:border-amber-500 disabled:bg-slate-100"
                      required
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1 tabular-nums">
                    Escrowed payment: {formatPrice(order.totalUSD)}
                  </span>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {language === 'so' ? 'B/L Tracking & Dekedda' : 'B/L Tracking & Port'}
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={`${order.trackingNumber} · ${order.destinationPort}`}
                    className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Evidence Notes */}
            <div>
              <label className="font-bold text-slate-900 block mb-1">
                {language === 'so' ? 'Sharaxaad & Faahfaahinta Dhibaatada *' : 'Dispute Statement & Damage Notes *'}
              </label>
              <textarea
                rows={3}
                value={evidenceNotes}
                onChange={(e) => setEvidenceNotes(e.target.value)}
                placeholder={
                  language === 'so'
                    ? 'Qor faahfaahinta kunteenarka, wixii waxyeello ah, ama farqiga u dhexeeya baaritaankii SGS...'
                    : 'Describe damaged items, seal number discrepancy, or cargo shortage observed...'
                }
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            {/* Real Photo & Video Evidence Uploader */}
            <DisputeEvidenceUploader
              language={language}
              items={evidenceMedia}
              onChange={setEvidenceMedia}
            />

            {/* Actions */}
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
              >
                {language === 'so' ? 'Ka Noqo' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-2 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>{language === 'so' ? 'Gali Dacwada & Haki Escrow' : 'Submit Dispute & Freeze Escrow'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
