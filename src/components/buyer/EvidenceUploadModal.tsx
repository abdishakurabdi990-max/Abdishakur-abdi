import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { DisputeEvidenceItem, EscrowDispute } from '../../types';
import { DisputeEvidenceUploader } from '../DisputeEvidenceGallery';
import { Camera, Film, ShieldAlert, CheckCircle2, X, UploadCloud } from 'lucide-react';

interface EvidenceUploadModalProps {
  mode: 'attach' | 'draft';
  initialDisputeId?: string;
  draftOrderLabel?: string;
  draftItems?: DisputeEvidenceItem[];
  onSaveDraft?: (items: DisputeEvidenceItem[]) => void;
  onClose: () => void;
}

export const EvidenceUploadModal: React.FC<EvidenceUploadModalProps> = ({
  mode,
  initialDisputeId,
  draftOrderLabel,
  draftItems = [],
  onSaveDraft,
  onClose,
}) => {
  const { language, formatPrice, escrowDisputes, addDisputeEvidence } = useMarketplace();

  const openDisputes: EscrowDispute[] = escrowDisputes.filter(
    (d) => d.status === 'Pending Review' || d.status === 'Inspection Survey Assigned'
  );

  const [selectedDisputeId, setSelectedDisputeId] = useState<string>(
    initialDisputeId || openDisputes[0]?.id || ''
  );
  const [mediaItems, setMediaItems] = useState<DisputeEvidenceItem[]>(
    mode === 'draft' ? draftItems : []
  );
  const [inspectorNote, setInspectorNote] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<{
    disputeId: string;
    count: number;
  } | null>(null);

  const activeDispute = openDisputes.find((d) => d.id === selectedDisputeId) || null;
  const photoCount = mediaItems.filter((i) => i.type === 'photo').length;
  const clipCount = mediaItems.filter((i) => i.type === 'video').length;

  const handleConfirmUpload = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (mediaItems.length === 0) {
      setValidationError(
        language === 'so'
          ? 'Fadlan ku lifaaq ugu yaraan hal sawir ama muuqaal gaaban (clip) ka hor intaadan dirin.'
          : 'Please attach at least one image or short video clip before submitting.'
      );
      return;
    }

    if (mode === 'draft') {
      onSaveDraft?.(mediaItems);
      onClose();
      return;
    }

    if (!activeDispute) {
      setValidationError(
        language === 'so'
          ? 'Fadlan dooro dalabka cabashadu ka furan tahay.'
          : 'Please select a contested order to attach evidence to.'
      );
      return;
    }

    const res = addDisputeEvidence(activeDispute.id, mediaItems, inspectorNote);
    if (res.success) {
      setSubmittedSummary({
        disputeId: activeDispute.id,
        count: mediaItems.length,
      });
    } else {
      setValidationError(res.message);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-6 flex flex-col"
      >
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                {language === 'so'
                  ? 'Soo Gelinta Cadeymaha (Sawirro & Muuqaallo Gaaban)'
                  : 'Evidence Upload — Contested Order'}
              </h3>
              <p className="text-[11px] text-slate-300 truncate">
                {mode === 'draft'
                  ? draftOrderLabel ||
                    (language === 'so'
                      ? 'Ku lifaaq sawirro iyo clips dalabkaaga cabashada'
                      : 'Attach images and short clips to your dispute claim')
                  : language === 'so'
                  ? 'Ku dar sawirro ama clips cusub dalabkaaga si Maamuluhu u hubiyo'
                  : 'Attach additional images or short video clips for Admin escrow review'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'so' ? 'Xir' : 'Close modal'}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Confirmation View */}
        {submittedSummary ? (
          <div className="p-8 text-center space-y-5">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-lg font-bold text-slate-900">
                {language === 'so'
                  ? 'Cadeymaha Waa Loo Gudbiyay Maamulka'
                  : 'Evidence Attached for Admin Review'}
              </h4>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                {language === 'so'
                  ? `${submittedSummary.count} fayl oo caddeyn ah ayaa lagu daray kiiska #${submittedSummary.disputeId}. Maamulaha Sare ayaa hadda ka eegi kara Portal-ka.`
                  : `${submittedSummary.count} evidence item(s) have been attached to contested dispute #${submittedSummary.disputeId} and are now visible in the Admin review queue.`}
              </p>
            </div>
            <div className="flex items-center justify-center pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                {language === 'so' ? 'Laabto Cabashooyinka' : 'Done'}
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleConfirmUpload}
            className="p-6 space-y-5 max-h-[78vh] overflow-y-auto text-xs"
          >
            {/* Target Contested Order Selector (Attach Mode) */}
            {mode === 'attach' && (
              <div className="space-y-3">
                {openDisputes.length === 0 ? (
                  <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-1.5">
                    <ShieldAlert className="w-6 h-6 text-amber-600 mx-auto" />
                    <p className="font-bold text-slate-900">
                      {language === 'so'
                        ? 'Ma jiraan dalabaad dacwad ka furan tahay hadda'
                        : 'No Open Contested Orders Found'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {language === 'so'
                        ? 'Marka hore fur cabasho adigoo isticmaalaya foomka cabashada.'
                        : 'Submit a dispute claim first to open an escrow review case.'}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-900 block">
                        {language === 'so'
                          ? 'Dooro Dalabka Cabashada Furan *'
                          : 'Select Contested Order *'}
                      </label>
                      <select
                        value={selectedDisputeId}
                        onChange={(e) => setSelectedDisputeId(e.target.value)}
                        disabled={Boolean(initialDisputeId)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:outline-none focus:border-amber-500 disabled:opacity-80"
                      >
                        {openDisputes.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.id} · {d.orderId || d.paymentRequestId || 'CONSIGNMENT'} — {d.itemTitle}
                          </option>
                        ))}
                      </select>
                    </div>

                    {activeDispute && (
                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 tabular-nums">
                        <div className="space-y-0.5 min-w-0">
                          <div className="font-bold text-slate-900 truncate">
                            {activeDispute.itemTitle}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {language === 'so' ? 'Sababta:' : 'Reason:'} {activeDispute.reason}
                          </div>
                        </div>
                        <div className="sm:text-right shrink-0">
                          <span className="text-[10px] uppercase font-semibold text-slate-500 block">
                            {language === 'so' ? 'Escrow / Cadeymo' : 'Escrow Hold'}
                          </span>
                          <span className="font-bold text-slate-900">
                            {formatPrice(activeDispute.escrowTotalUSD || activeDispute.claimedAmountUSD)} ·{' '}
                            {(activeDispute.evidenceMedia?.length || activeDispute.evidenceDocuments.length)}{' '}
                            {language === 'so' ? 'horay u jiray' : 'existing'}
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Short Clip & Image Guidance */}
            <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl flex items-start gap-2.5 text-[11px] text-amber-950">
              <Film className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong className="font-bold">
                  {language === 'so'
                    ? 'Tilmaamaha Sawirrada & Muuqaallada Gaaban:'
                    : 'Images & Short Video Clips Supported:'}
                </strong>{' '}
                {language === 'so'
                  ? 'Soo geli sawirrada shaabadda kunteenarka, alaabta waxyeelloobay (JPG/PNG/WEBP), ama muuqaal gaaban oo muujinaya furitaanka kunteenarka (MP4/MOV/WebM ilaa 50MB).'
                  : 'Attach clear photos of broken seals or damaged cargo (JPG, PNG, WEBP) or short inspection clips showing container unloading (MP4, MOV, WebM up to 50MB).'}
              </div>
            </div>

            {/* Interactive Media Dropzone & Preview Grid */}
            <DisputeEvidenceUploader
              language={language}
              items={mediaItems}
              onChange={(next) => {
                setMediaItems(next);
                if (validationError) setValidationError(null);
              }}
            />

            {/* Optional Note for Admin Reviewer */}
            {mode === 'attach' && openDisputes.length > 0 && (
              <div className="space-y-1.5">
                <label className="font-bold text-slate-900 block">
                  {language === 'so'
                    ? 'Faahfaahin Dheeraad ah oo ku socota Maamulaha (Ikhtiyaari)'
                    : 'Note for Admin Reviewer (Optional)'}
                </label>
                <textarea
                  rows={2}
                  value={inspectorNote}
                  onChange={(e) => setInspectorNote(e.target.value)}
                  placeholder={
                    language === 'so'
                      ? 'Tusaale: Muuqaalkan gaaban wuxuu muujinayaa kunteenarka markii laga furay Dekedda Muqdisho...'
                      : 'Example: Short clip recorded during port customs unloading showing missing cartons...'
                  }
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>
            )}

            {validationError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold">
                {validationError}
              </div>
            )}

            {/* Footer Controls */}
            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                {photoCount} {language === 'so' ? 'Sawir' : 'Image(s)'} · {clipCount}{' '}
                {language === 'so' ? 'Clip' : 'Clip(s)'}
              </span>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  {language === 'so' ? 'Ka Noqo' : 'Cancel'}
                </button>

                <button
                  type="submit"
                  disabled={mode === 'attach' && openDisputes.length === 0}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <UploadCloud className="w-4 h-4 text-amber-400" />
                  <span>
                    {mode === 'draft'
                      ? language === 'so'
                        ? `Ku Lifaaq Foomka (${mediaItems.length})`
                        : `Attach to Dispute (${mediaItems.length})`
                      : language === 'so'
                      ? 'U Dir Maamulaha si uu u Eego'
                      : 'Submit Evidence for Admin Review'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
