import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { InspectionCertificateData } from '../types';
import jsPDF from 'jspdf';
import {
  X,
  ShieldCheck,
  Award,
  CheckCircle2,
  Download,
  Printer,
  FileCheck2,
  Anchor,
  Ship,
  Sparkles,
  Lock,
  Building2,
  Calendar,
  Layers,
} from 'lucide-react';

interface Props {
  data: InspectionCertificateData;
  onClose: () => void;
}

export const InspectionCertificateModal: React.FC<Props> = ({ data, onClose }) => {
  const { language, showToast } = useMarketplace();
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const handleDownloadPDF = () => {
    setIsGeneratingPDF(true);
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 14;

      // Header Band
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, pageWidth, 26, 'F');

      // Gold Accent Strip
      doc.setFillColor(245, 158, 11); // amber-500
      doc.rect(0, 26, pageWidth, 3, 'F');

      // Title & Agency
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(255, 255, 255);
      doc.text(`${data.agency} PRE-SHIPMENT INSPECTION & CONTAINER SEAL CERTIFICATE`, margin, 14);

      doc.setFontSize(9);
      doc.setTextColor(245, 158, 11);
      doc.text(`CERTIFICATE REF: ${data.certificateNumber}  |  ISO 17712 HIGH-SECURITY VERIFIED`, margin, 20);

      // Certificate Meta Summary Box
      let y = 35;
      doc.setFillColor(248, 250, 252); // slate-50
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.roundedRect(margin, y, pageWidth - margin * 2, 34, 2, 2, 'FD');

      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139); // slate-500
      doc.setFont('helvetica', 'bold');
      doc.text('MANUFACTURER / SUPPLIER:', margin + 4, y + 6);
      doc.text('SURVEY DATE:', margin + 70, y + 6);
      doc.text('PORT OF LOADING (POL):', margin + 120, y + 6);

      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text(data.supplierName, margin + 4, y + 12);
      doc.text(data.inspectionDate, margin + 70, y + 12);
      doc.text(data.loadingPort, margin + 120, y + 12);

      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('CONTAINER NUMBER:', margin + 4, y + 20);
      doc.text('HIGH-SECURITY BOLT SEAL:', margin + 70, y + 20);
      doc.text('DESTINATION PORT (POD):', margin + 120, y + 20);

      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(data.containerNumber, margin + 4, y + 26);
      doc.setTextColor(217, 119, 6); // amber-600
      doc.text(data.sealNumber, margin + 70, y + 26);
      doc.setTextColor(15, 23, 42);
      doc.text(data.destinationPort, margin + 120, y + 26);

      // Section: Survey Inspection Checklist Table
      y = 76;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Physical Cargo Survey & Technical Conformity Checklist', margin, y);

      y += 5;
      doc.setFillColor(241, 245, 249); // slate-100
      doc.rect(margin, y, pageWidth - margin * 2, 7, 'F');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text('INSPECTION PARAMETER', margin + 3, y + 4.8);
      doc.text('APPLIED STANDARD', margin + 75, y + 4.8);
      doc.text('VERDICT', margin + 125, y + 4.8);
      doc.text('SURVEYOR REMARKS', margin + 145, y + 4.8);

      y += 7;
      data.checklist.forEach((item, index) => {
        if (index % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(margin, y, pageWidth - margin * 2, 13, 'F');
        }

        doc.setDrawColor(241, 245, 249);
        doc.line(margin, y + 13, pageWidth - margin, y + 13);

        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(item.item.slice(0, 38), margin + 3, y + 5);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(71, 85, 105);
        doc.text(item.standard, margin + 75, y + 5);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(16, 185, 129); // emerald-500
        doc.text(`[✓] ${item.status}`, margin + 125, y + 5);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(item.remarks.slice(0, 34), margin + 145, y + 5);

        y += 13;
      });

      // Sealing & Cargo Specifications Summary
      y += 6;
      doc.setFillColor(254, 243, 199); // amber-100
      doc.setDrawColor(251, 191, 36); // amber-400
      doc.roundedRect(margin, y, pageWidth - margin * 2, 24, 2, 2, 'FD');

      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(120, 53, 15); // amber-900
      doc.text('CERTIFICATION VERDICT & CONTAINER BOLT SEAL CONDITION:', margin + 4, y + 6);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(69, 26, 3);
      doc.text(`SEAL CONDITION: ${data.sealCondition}`, margin + 4, y + 12);
      doc.text(`GROSS WEIGHT: ${data.grossWeightKg > 0 ? `${data.grossWeightKg.toLocaleString()} KG` : 'Audited Facility'} | VOLUME: ${data.totalCbm > 0 ? `${data.totalCbm} CBM` : 'Audited Facility'}`, margin + 4, y + 17);
      doc.text(`SURVEYOR CONCLUSION: ${data.conclusion.slice(0, 110)}...`, margin + 4, y + 22);

      // Signatures and Official Seals Footer
      y += 32;
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, y, pageWidth - margin, y);

      y += 8;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('CHIEF MARITIME SURVEYOR:', margin, y);
      doc.text('SUUQBABA TRADE ASSURANCE ESCROW OFFICER:', margin + 95, y);

      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(data.inspectedBy, margin, y);
      doc.text('Director of East Africa Logistics & Escrow Settlement', margin + 95, y);

      y += 8;
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text('This digital certificate is cryptographically anchored to SuuqBaba Trade Assurance Escrow. Verification: https://suuqbaba.so/verify', margin, y);

      // Save PDF
      doc.save(`Inspection-Report-${data.certificateNumber}.pdf`);
      showToast(
        language === 'so'
          ? `Shahaadada Baaritaanka SGS/PSI (${data.certificateNumber}) waa la soo degsaday!`
          : `Inspection Certificate ${data.certificateNumber} downloaded successfully!`
      );
    } catch (err) {
      console.error('PDF generation error', err);
      showToast('Error generating PDF report.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 font-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  {data.agency} Verified Certificate
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">
                  ISO 17712 High-Security
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white truncate max-w-lg mt-0.5">
                {data.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPDF}
              disabled={isGeneratingPDF}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-colors shadow-sm"
              title="Download Official Inspection Certificate PDF"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isGeneratingPDF ? 'Generating...' : 'PDF Download'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700">
          {/* Certificate Identification Band */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                {language === 'so' ? 'Lambar Shahaadada' : 'Certificate No.'}
              </span>
              <span className="font-mono font-bold text-slate-900 block mt-0.5">{data.certificateNumber}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                {language === 'so' ? 'Shaabada Kunteenarka' : 'Container Bolt Seal'}
              </span>
              <span className="font-mono font-bold text-amber-600 block mt-0.5">{data.sealNumber}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                {language === 'so' ? 'Kunteenarka / Tracking' : 'Container No.'}
              </span>
              <span className="font-mono font-bold text-slate-900 block mt-0.5">{data.containerNumber}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                {language === 'so' ? 'Taariikhda Baaritaanka' : 'Survey Date'}
              </span>
              <span className="font-semibold text-slate-900 block mt-0.5">{data.inspectionDate}</span>
            </div>
          </div>

          {/* Logistics Corridor Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-amber-500" />
                <span>{language === 'so' ? 'Warshadda / Dhoofiyaha' : 'Shipper / Manufacturer'}</span>
              </span>
              <div className="font-bold text-slate-900 text-sm">{data.supplierName}</div>
              <div className="text-[11px] text-slate-500">{data.cargoDescription}</div>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                <Ship className="w-3.5 h-3.5 text-amber-500" />
                <span>{language === 'so' ? 'Khadka Badda & Dekedda' : 'Vessel & Maritime Corridor'}</span>
              </span>
              <div className="font-bold text-slate-900 text-sm">{data.vesselName}</div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                <span>{data.loadingPort}</span>
                <span>→</span>
                <span className="font-semibold text-emerald-700">{data.destinationPort}</span>
              </div>
            </div>
          </div>

          {/* Checklist of 5 Inspection Criteria */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-xs flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-emerald-600" />
                <span>
                  {language === 'so'
                    ? 'Hubinta Farsamada & Badqabka Kunteenarka (Survey Items)'
                    : 'Survey Checkpoints & Quality Verification'}
                </span>
              </h4>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                100% Passed & Verified
              </span>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              {data.checklist.map((item, idx) => (
                <div key={idx} className="p-3.5 bg-white hover:bg-slate-50/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{language === 'so' ? item.itemSo : item.item}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 pl-5">
                      Standard: <span className="font-semibold text-slate-700">{item.standard}</span> · {item.remarks}
                    </div>
                  </div>

                  <span className="self-start sm:self-center font-bold text-[10px] text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded shrink-0">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Surveyor Seal Verdict Card */}
          <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-950 flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-amber-600" />
                <span>{language === 'so' ? 'Xaaladda Shaabada (Container Seal Verdict)' : 'Container Seal Verdict'}</span>
              </span>
              <span className="font-mono font-bold text-amber-800 bg-amber-200/60 px-2 py-0.5 rounded text-[11px]">
                {data.sealCondition}
              </span>
            </div>
            <p className="text-xs text-amber-900 leading-relaxed">
              {language === 'so' ? data.conclusionSo : data.conclusion}
            </p>
          </div>

          {/* Inspector Signature Stamp */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">
                {language === 'so' ? 'Kormeeraha Badqabka ee SGS' : 'Lead Maritime Surveyor'}
              </span>
              <span className="font-bold text-slate-900 block mt-0.5">{data.inspectedBy}</span>
              <span className="text-[11px] text-slate-500">Bureau Veritas & SGS Joint Surveyor Authorization</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-14 h-14 rounded-full border-2 border-emerald-600/40 border-dashed flex flex-col items-center justify-center text-center p-1 bg-emerald-50 text-[8px] font-black text-emerald-800 rotate-6 shrink-0">
                <span>SGS PASSED</span>
                <span className="text-[7px] text-emerald-600">SEALED</span>
              </div>
              <div className="w-14 h-14 rounded-full border-2 border-amber-600/40 border-dashed flex flex-col items-center justify-center text-center p-1 bg-amber-50 text-[8px] font-black text-amber-800 -rotate-6 shrink-0">
                <span>TRADE</span>
                <span>ASSURANCE</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>
              {language === 'so'
                ? 'Shahaadadani waxay u xilsaaran tahay fasaxa lacagta Escrow-ga SuuqBaba.'
                : 'Cryptographically certified for SuuqBaba Trade Assurance Escrow release.'}
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={isGeneratingPDF}
              className="flex-1 sm:flex-none px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{language === 'so' ? 'Degso Shahaadada PDF' : 'Download Report PDF'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-xs rounded-xl transition-colors"
            >
              {language === 'so' ? 'Xir' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
