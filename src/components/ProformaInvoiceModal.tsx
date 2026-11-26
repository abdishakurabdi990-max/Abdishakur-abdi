import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ProformaInvoiceData } from '../types';
import {
  X,
  Printer,
  Download,
  ShieldCheck,
  Building2,
  FileText,
  Ship,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import jsPDF from 'jspdf';

interface Props {
  data: ProformaInvoiceData;
  onClose: () => void;
}

export const ProformaInvoiceModal: React.FC<Props> = ({ data, onClose }) => {
  const { language, formatPrice, openSecurePaymentForInvoice } = useMarketplace();

  const handlePaySecureEscrow = () => {
    onClose();
    openSecurePaymentForInvoice({
      id: data.piNumber || `PAY-REQ-${Date.now().toString().slice(-4)}`,
      invoiceNumber: data.piNumber || `PI-${Date.now().toString().slice(-6)}`,
      supplierId: 'sup-1',
      supplierName: data.sellerName,
      buyerName: data.buyerName,
      buyerCompany: data.buyerCompany || data.buyerName,
      buyerEmail: 'buyer@mogadishutrading.so',
      itemTitle: data.items.map((i) => i.description).join(', ') || 'B2B Wholesale Consignment',
      containerOrQty: '1x 40ft HQ Container (Sealed)',
      totalUSD: data.totalAmountUSD,
      totalAmountUSD: data.totalAmountUSD,
      platformFeeUSD: (data.totalAmountUSD * 2.5) / 100,
      netSupplierAmountUSD: data.totalAmountUSD - (data.totalAmountUSD * 2.5) / 100,
      destinationPort: data.buyerPort,
      incoterm: data.incoterm,
      status: 'issued',
      createdAt: 'Hada / Just Now',
    });
  };

  const handleDownloadPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;

      // Dark Navy Header Banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, pageWidth, 32, 'F');

      // Brand Wordmark
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(245, 158, 11); // amber-500
      doc.text('Suuq', margin, 14);

      doc.setTextColor(255, 255, 255);
      doc.text('Baba', margin + 17, 14);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(203, 213, 225);
      doc.text('B2B GLOBAL WHOLESALE & TRADE ASSURANCE PLATFORM', margin + 35, 14);

      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text('PROFORMA INVOICE (P/I)', pageWidth - margin, 14, { align: 'right' });

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text(`P/I No: ${data.piNumber} · Date: ${data.date}`, pageWidth - margin, 24, { align: 'right' });

      // Seller & Buyer Two-Column Grid
      let y = 42;
      doc.setDrawColor(226, 232, 240);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(margin, y, (pageWidth - margin * 2) / 2 - 2, 38, 2, 2, 'FD');
      doc.roundedRect(margin + (pageWidth - margin * 2) / 2 + 2, y, (pageWidth - margin * 2) / 2 - 2, 38, 2, 2, 'FD');

      // Seller
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('EXPORTER / SELLER (Verified Factory):', margin + 4, y + 6);
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      doc.text(data.sellerName, margin + 4, y + 13);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(data.sellerAddress, margin + 4, y + 19);
      doc.text(`Tax / Registration ID: ${data.sellerTaxId}`, margin + 4, y + 25);
      doc.setTextColor(5, 150, 105);
      doc.text('Trade Assurance Escrow Verified · ISO/SGS Certified', margin + 4, y + 31);

      // Buyer
      const col2X = margin + (pageWidth - margin * 2) / 2 + 6;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text('CONSIGNEE / BUYER:', col2X, y + 6);
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      doc.text(data.buyerCompany || data.buyerName, col2X, y + 13);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Contact: ${data.buyerName}`, col2X, y + 19);
      doc.text(`Port of Discharge: ${data.buyerPort}`, col2X, y + 25);
      doc.text(`Incoterms: ${data.incoterm}`, col2X, y + 31);

      // Commercial Terms Strip
      y = 86;
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, pageWidth - margin * 2, 12, 'F');
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text(`HS CODE: ${data.hsCode}`, margin + 3, y + 7);
      doc.text(`PAYMENT: ${data.paymentTerms}`, margin + 55, y + 7);
      doc.text(`VALID UNTIL: ${data.validUntil}`, pageWidth - margin - 3, y + 7, { align: 'right' });

      // Items Table Header
      y = 104;
      doc.setFillColor(15, 23, 42);
      doc.rect(margin, y, pageWidth - margin * 2, 8, 'F');
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text('DESCRIPTION OF GOODS', margin + 3, y + 5.5);
      doc.text('QTY / UNIT', margin + 85, y + 5.5);
      doc.text('CBM / WEIGHT', margin + 115, y + 5.5);
      doc.text('UNIT (USD)', margin + 145, y + 5.5);
      doc.text('TOTAL (USD)', pageWidth - margin - 3, y + 5.5, { align: 'right' });

      // Items Rows
      y += 8;
      doc.setFont('helvetica', 'normal');
      data.items.forEach((item, idx) => {
        doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
        doc.rect(margin, y, pageWidth - margin * 2, 11, 'F');

        doc.setFontSize(8);
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        const splitDesc = doc.splitTextToSize(item.description, 78);
        doc.text(splitDesc[0] || item.description, margin + 3, y + 6);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(71, 85, 105);
        doc.text(`${item.quantity} ${item.unit}`, margin + 85, y + 6);
        doc.text(`${item.cbm} CBM / ${item.grossWeightKg}kg`, margin + 115, y + 6);
        doc.text(`$${item.unitPriceUSD.toFixed(2)}`, margin + 145, y + 6);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(`$${item.totalUSD.toLocaleString()}`, pageWidth - margin - 3, y + 6, { align: 'right' });

        y += 11;
      });

      // Financial Summary Box
      y += 4;
      doc.setDrawColor(226, 232, 240);
      doc.line(margin + 90, y, pageWidth - margin, y);
      y += 5;

      const subtotal = data.items.reduce((acc, i) => acc + i.totalUSD, 0);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('Merchandise Subtotal (FOB):', margin + 90, y);
      doc.text(`$${subtotal.toLocaleString()}`, pageWidth - margin - 3, y, { align: 'right' });
      y += 5;

      doc.text('Container Ocean Freight:', margin + 90, y);
      doc.text(`$${data.oceanFreightUSD.toLocaleString()}`, pageWidth - margin - 3, y, { align: 'right' });
      y += 5;

      doc.text('Marine Cargo Insurance (All Risk):', margin + 90, y);
      doc.text(`$${data.marineInsuranceUSD.toLocaleString()}`, pageWidth - margin - 3, y, { align: 'right' });
      y += 6;

      // Grand Total Highlight
      doc.setFillColor(254, 243, 199);
      doc.rect(margin + 85, y - 4, pageWidth - margin * 2 - 85, 9, 'F');
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(146, 64, 14);
      doc.text('TOTAL CIF CONSIGNMENT VALUE:', margin + 88, y + 2);
      doc.text(`$${data.totalAmountUSD.toLocaleString()}`, pageWidth - margin - 3, y + 2, { align: 'right' });

      // Escrow Banking Details
      y += 16;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, y, pageWidth - margin * 2, 28, 2, 2, 'FD');

      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('BANK ESCROW PAYMENT INSTRUCTIONS (TRADE ASSURANCE GUARANTEE)', margin + 4, y + 6);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(`Beneficiary Escrow Account: SuuqBaba Trade Escrow Ltd (Standard Chartered / Central Bank Hub)`, margin + 4, y + 12);
      doc.text(`SWIFT / BIC: ${data.escrowSwiftCode} · IBAN: ${data.escrowIban}`, margin + 4, y + 17);
      doc.text('Note: Funds are held in neutral escrow and released only after container port inspection pass.', margin + 4, y + 22);

      // Signatures & Stamp
      y += 34;
      doc.setDrawColor(203, 213, 225);
      doc.line(margin + 10, y + 15, margin + 65, y + 15);
      doc.line(pageWidth - margin - 65, y + 15, pageWidth - margin - 10, y + 15);

      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text('Authorized Factory Signature & Seal', margin + 12, y + 19);
      doc.text('SuuqBaba Trade Assurance Escrow Officer', pageWidth - margin - 63, y + 19);

      // Footer
      doc.setFontSize(6.5);
      doc.setTextColor(148, 163, 184);
      doc.text('Official Proforma Invoice valid for banking foreign exchange permit, Form M, and LC processing.', margin, pageHeight - 10);
      doc.text(`Generated: ${new Date().toUTCString()} · Page 1 of 1`, pageWidth - margin, pageHeight - 10, { align: 'right' });

      doc.save(`Proforma_Invoice_${data.piNumber}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
    }
  };

  const subtotal = data.items.reduce((acc, i) => acc + i.totalUSD, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-extrabold text-sm sm:text-base">
                {language === 'so' ? 'Qaansheegta Proforma Invoice (P/I)' : 'Official Proforma Invoice (P/I)'}
              </h3>
              <span className="text-[11px] text-slate-300 font-mono">
                P/I NO: {data.piNumber}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPDF}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-colors shadow-sm"
              title="Download Official PDF"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{language === 'so' ? 'Daji PDF' : 'Download PDF'}</span>
            </button>
            <button
              onClick={() => window.print()}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              title="Print"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body / Paper Preview */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700 bg-white">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-1.5 text-lg font-black text-slate-900">
                <span className="text-amber-500">Suuq</span>
                <span>Baba</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded">
                  B2B
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Global Wholesale & Maritime Consignment Escrow
              </p>
            </div>

            <div className="text-right sm:text-right space-y-0.5">
              <span className="px-2.5 py-1 bg-amber-100 text-amber-900 font-bold text-[11px] rounded-md inline-block">
                TRADE ASSURANCE ESCROWED
              </span>
              <div className="text-[11px] text-slate-500">
                Date: <strong className="text-slate-900">{data.date}</strong>
              </div>
              <div className="text-[11px] text-slate-500">
                Valid Until: <strong className="text-slate-900">{data.validUntil}</strong>
              </div>
            </div>
          </div>

          {/* Seller / Consignee Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                {language === 'so' ? 'Dhoofiyaha / Warshadda (Seller)' : 'Exporter / Seller'}
              </span>
              <h4 className="font-bold text-slate-900 text-sm">{data.sellerName}</h4>
              <p className="text-slate-500 text-[11px]">{data.sellerAddress}</p>
              <div className="text-[11px] text-slate-600 font-mono pt-1">
                Tax ID: {data.sellerTaxId}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-semibold pt-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Audited Factory · 100% Escrow Guarantee</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                {language === 'so' ? 'Iibsadaha / Dekedda (Consignee)' : 'Consignee / Importer'}
              </span>
              <h4 className="font-bold text-slate-900 text-sm">
                {data.buyerCompany || data.buyerName}
              </h4>
              <p className="text-slate-500 text-[11px]">Contact: {data.buyerName}</p>
              <div className="text-[11px] text-slate-600 pt-1">
                Destination Port: <strong className="text-slate-900">{data.buyerPort}</strong>
              </div>
              <div className="text-[11px] text-slate-600">
                Incoterms: <strong className="text-amber-700">{data.incoterm}</strong>
              </div>
            </div>
          </div>

          {/* Specifications Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-slate-100 rounded-lg text-[11px]">
            <div>
              <span className="text-slate-500 block">HS Code:</span>
              <span className="font-mono font-bold text-slate-900">{data.hsCode}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Payment Terms:</span>
              <span className="font-bold text-slate-900">{data.paymentTerms}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Inspection:</span>
              <span className="font-bold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> SGS Pre-Shipment
              </span>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-white text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-center">CBM / Wt</th>
                  <th className="py-2.5 px-3 text-right">Unit Price</th>
                  <th className="py-2.5 px-3 text-right">Total (USD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-semibold text-slate-900">
                      {item.description}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-600">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-500 text-[11px]">
                      {item.cbm} m³ / {item.grossWeightKg} kg
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-slate-700">
                      ${item.unitPriceUSD.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums font-bold text-slate-900">
                      ${item.totalUSD.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pricing Calculation Summary */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pt-2">
            <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200 text-xs text-amber-950 flex-1 space-y-1">
              <span className="font-bold flex items-center gap-1.5 text-amber-800">
                <Lock className="w-4 h-4 text-amber-600" />
                <span>Trade Assurance Escrow Terms</span>
              </span>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Payment is deposited into escrow. Funds are legally released to the seller only after container arrival, SGS seal audit, and buyer portal authorization.
              </p>
              <div className="pt-2 font-mono text-[10px] text-slate-600">
                SWIFT: {data.escrowSwiftCode} | IBAN: {data.escrowIban}
              </div>
            </div>

            <div className="w-full sm:w-64 space-y-2 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal (FOB):</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ${subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Ocean Sea Freight:</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ${data.oceanFreightUSD.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Cargo Insurance:</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ${data.marineInsuranceUSD.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-slate-900">
                <span>Total CIF Value:</span>
                <span className="text-amber-600 tabular-nums">
                  {formatPrice(data.totalAmountUSD)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <Ship className="w-3.5 h-3.5 text-amber-600" />
            <span>Official B2B Document · Valid for Customs & Bank L/C</span>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              {language === 'so' ? 'Xir' : 'Close'}
            </button>
            <button
              onClick={handlePaySecureEscrow}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer uppercase tracking-wider"
            >
              <Lock className="w-3.5 h-3.5 text-amber-300" />
              <span>{language === 'so' ? 'Bixi Lacagta (Secure Escrow)' : 'Pay via Secure Escrow'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
