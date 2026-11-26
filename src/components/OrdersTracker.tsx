import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  Package,
  Ship,
  Anchor,
  CheckCircle2,
  Clock,
  Printer,
  ShieldCheck,
  ShieldAlert,
  FileText,
  ChevronRight,
  ExternalLink,
  Download,
  FileDown,
  Sparkles,
} from 'lucide-react';
import { OrderTrackingRecord, ProformaInvoiceData } from '../types';
import { ProformaInvoiceModal } from './ProformaInvoiceModal';
import { EscrowDisputeModal } from './EscrowDisputeModal';
import jsPDF from 'jspdf';

export const OrdersTracker: React.FC = () => {
  const {
    language,
    formatPrice,
    currency,
    currencyConfigs,
    ordersList,
    setActiveTab,
    showToast,
    buyerApproveAndReleaseEscrow,
  } = useMarketplace();
  const [selectedOrder, setSelectedOrder] = useState<OrderTrackingRecord | null>(ordersList[0] || null);
  const [isExporting, setIsExporting] = useState(false);
  const [activePIOrder, setActivePIOrder] = useState<ProformaInvoiceData | null>(null);
  const [disputingOrder, setDisputingOrder] = useState<OrderTrackingRecord | null>(null);

  const generatePIDataForOrder = (order: OrderTrackingRecord): ProformaInvoiceData => {
    return {
      piNumber: `PI-${order.id}`,
      date: order.date.includes('ka hor') || order.date.includes('Hadda') ? new Date().toISOString().slice(0, 10) : order.date,
      validUntil: '30 Days from Issue',
      sellerName: 'Al-Khaleej Energy & Global Trading Hub',
      sellerAddress: 'Jebel Ali Free Zone, South Berth 4, Dubai, UAE',
      sellerTaxId: 'AE-TRN-90214891-B2B',
      buyerName: 'Verified Somali Consignee',
      buyerCompany: 'Horn of Africa Commercial Trading Ltd',
      buyerPort: order.destinationPort,
      incoterm: `CIF ${order.destinationPort}`,
      hsCode: order.title.toLowerCase().includes('solar') ? '8504.40' : order.title.toLowerCase().includes('textil') || order.title.toLowerCase().includes('dirac') ? '5208.52' : '8479.89',
      paymentTerms: '100% Irrevocable Escrow via SuuqBaba Trade Assurance',
      items: [
        {
          description: order.title,
          quantity: 1,
          unit: order.containerOrQty,
          unitPriceUSD: Math.max(100, order.totalUSD - 3200),
          totalUSD: Math.max(100, order.totalUSD - 3200),
          cbm: order.containerOrQty.includes('40ft') ? 68 : 33,
          grossWeightKg: order.containerOrQty.includes('40ft') ? 22000 : 12000,
        },
      ],
      oceanFreightUSD: 3000,
      marineInsuranceUSD: 200,
      totalAmountUSD: order.totalUSD,
      escrowSwiftCode: 'SCBLSO22MOG',
      escrowIban: 'SO88SCBL0000009921488102',
    };
  };

  // Export Full Order History & Shipment Status as PDF
  const exportAllOrdersPDF = () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;

      // Header Banner (Dark Navy)
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, pageWidth, 32, 'F');

      // Brand Wordmark
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(245, 158, 11); // amber-500
      doc.text('Suuq', margin, 14);

      doc.setTextColor(255, 255, 255);
      doc.text('Baba', margin + 18, 14);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(203, 213, 225); // slate-300
      doc.text('B2B WHOLESALE & CONTAINER FREIGHT LOGISTICS', margin + 37, 14);

      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text('Official Consignment & Shipment Status Report', margin, 24);

      const generatedDate = new Date().toLocaleString();
      doc.text(`Generated: ${generatedDate}`, pageWidth - margin, 24, { align: 'right' });

      // Document Sub-Header / Summary Stats Card
      let y = 42;
      doc.setFillColor(248, 250, 252); // slate-50
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.roundedRect(margin, y, pageWidth - margin * 2, 22, 2, 2, 'FD');

      const totalValueUSD = ordersList.reduce((acc, curr) => acc + curr.totalUSD, 0);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text('BUYER ACCOUNT:', margin + 4, y + 7);
      doc.text('ACTIVE CONSIGNMENTS:', margin + 65, y + 7);
      doc.text('TOTAL ESCROW VALUE:', margin + 125, y + 7);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text('Verified Somali Merchant (B2B)', margin + 4, y + 16);
      doc.text(`${ordersList.length} Container Lots`, margin + 65, y + 16);
      doc.setTextColor(217, 119, 6); // amber-600
      doc.text(formatPrice(totalValueUSD), margin + 125, y + 16);

      // Section: Active Consignments Table
      y = 74;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Consignment Manifest & Shipment Progress', margin, y);

      y += 6;
      doc.setFillColor(241, 245, 249); // slate-100
      doc.rect(margin, y, pageWidth - margin * 2, 8, 'F');
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105); // slate-600

      doc.text('ORDER ID', margin + 3, y + 5.5);
      doc.text('LOT TITLE & CARGO', margin + 28, y + 5.5);
      doc.text('PORT & VESSEL', margin + 95, y + 5.5);
      doc.text('STATUS', margin + 138, y + 5.5);
      doc.text('VALUE', pageWidth - margin - 3, y + 5.5, { align: 'right' });

      y += 8;

      ordersList.forEach((ord, index) => {
        // Alternating row background
        if (index % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(margin, y, pageWidth - margin * 2, 18, 'F');
        }

        doc.setDrawColor(241, 245, 249);
        doc.line(margin, y + 18, pageWidth - margin, y + 18);

        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(ord.id, margin + 3, y + 6);

        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(ord.orderType, margin + 3, y + 11);

        // Title and container details
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        const splitTitle = doc.splitTextToSize(ord.title, 62);
        doc.text(splitTitle[0] || ord.title, margin + 28, y + 6);

        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(`Qty: ${ord.containerOrQty} | B/L: ${ord.trackingNumber}`, margin + 28, y + 12);

        // Port & Vessel
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(51, 65, 85);
        doc.text(ord.destinationPort, margin + 95, y + 6);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(ord.vesselName, margin + 95, y + 11);

        // Status badge
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'bold');
        if (ord.status.includes('Arrived') || ord.status.includes('Delivered')) {
          doc.setTextColor(5, 150, 105); // emerald-600
        } else {
          doc.setTextColor(2, 132, 199); // sky-600
        }
        doc.text(`${ord.status} (${ord.progressPercent}%)`, margin + 138, y + 6);

        // Total Value
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(formatPrice(ord.totalUSD), pageWidth - margin - 3, y + 7, { align: 'right' });

        y += 20;
      });

      // Trade Assurance & SGS Inspection Verification Card
      y = Math.max(y + 8, 160);
      doc.setFillColor(254, 243, 199); // amber-100
      doc.setDrawColor(251, 191, 36); // amber-400
      doc.roundedRect(margin, y, pageWidth - margin * 2, 28, 2, 2, 'FD');

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(146, 64, 14); // amber-800
      doc.text('OFFICIAL TRADE ASSURANCE & MARITIME SURVEY PROTECTION', margin + 4, y + 7);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(120, 53, 15);
      doc.text(
        'All orders listed in this document are secured under 100% bank escrow. Container seals are verified by SGS / Bureau Veritas.',
        margin + 4,
        y + 14
      );
      doc.text(
        'Delivery Gate Guarantee applies at Mogadishu Port, Berbera DP World, and Bossaso Port. 30-day full dispute coverage active.',
        margin + 4,
        y + 20
      );

      // Official Footer
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);

      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text('SuuqBaba B2B Global Trade Portal · Mogadishu · Dubai · Guangzhou · Istanbul', margin, pageHeight - 10);
      doc.text('Verification Code: SB-B2B-2026-PDF-VERIFIED · Page 1 of 1', pageWidth - margin, pageHeight - 10, {
        align: 'right',
      });

      // Save PDF file
      doc.save(`SuuqBaba_Order_Shipment_Report_${new Date().toISOString().slice(0, 10)}.pdf`);

      showToast(
        language === 'so'
          ? 'Warbixinta PDF ee dalabaadkaaga iyo xamuulka si guul leh ayaa loo soo dajiyay!'
          : 'Consignment & Shipment Status PDF report downloaded successfully!'
      );
    } catch (err) {
      console.error('PDF export error:', err);
      showToast(language === 'so' ? 'Khalad ayaa dhacay xilligii PDF la samaynayay.' : 'Error generating PDF report.');
    } finally {
      setIsExporting(false);
    }
  };

  // Export Single Selected Order Bill of Lading (B/L) as PDF
  const exportSingleOrderPDF = (order: OrderTrackingRecord) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;

      // Header Banner
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 34, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(245, 158, 11);
      doc.text('SuuqBaba Logistics', margin, 14);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(255, 255, 255);
      doc.text('MARITIME BILL OF LADING & CONSIGNMENT CERTIFICATE', margin, 22);

      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(`Official Document B/L: ${order.trackingNumber}`, margin, 29);
      doc.text(`Issued: ${new Date().toLocaleDateString()}`, pageWidth - margin, 29, { align: 'right' });

      // Consignment Information Matrix
      let y = 44;
      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(margin, y, pageWidth - margin * 2, 42, 2, 2, 'FD');

      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);

      doc.text('ORDER IDENTIFIER:', margin + 4, y + 8);
      doc.text('VESSEL & VOYAGE:', margin + 65, y + 8);
      doc.text('PORT OF DISCHARGE:', margin + 125, y + 8);

      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(`#${order.id} (${order.orderType})`, margin + 4, y + 16);
      doc.text(order.vesselName, margin + 65, y + 16);
      doc.text(order.destinationPort, margin + 125, y + 16);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text('CARGO SPECIFICATION:', margin + 4, y + 26);
      doc.text('ESCROW VALUE:', margin + 65, y + 26);
      doc.text('CURRENT STATUS:', margin + 125, y + 26);

      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(order.containerOrQty, margin + 4, y + 34);
      doc.setTextColor(217, 119, 6);
      doc.text(formatPrice(order.totalUSD), margin + 65, y + 34);
      doc.setTextColor(5, 150, 105);
      doc.text(order.status, margin + 125, y + 34);

      // Title & Lot breakdown
      y = 96;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Merchandise & Cargo Description', margin, y);

      y += 6;
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      const splitDesc = doc.splitTextToSize(order.title, pageWidth - margin * 2);
      doc.text(splitDesc, margin, y);

      // Milestones table
      y += 18;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Shipment & Customs Milestones', margin, y);

      y += 6;
      const milestones = [
        { label: 'Phase 1: Escrow Fund Deposit', status: 'COMPLETED', date: '3 Days Ago' },
        { label: 'Phase 2: SGS Pre-Shipment Inspection & Bolt Seal', status: 'PASSED (ISO 17712)', date: '2 Days Ago' },
        { label: 'Phase 3: Vessel Departure & Ocean Voyage', status: order.progressPercent >= 60 ? 'IN TRANSIT' : 'PENDING', date: 'Active' },
        { label: 'Phase 4: Port Arrival & Customs Clearance', status: order.progressPercent >= 90 ? 'ARRIVED' : 'SCHEDULED', date: 'Estimated 48h' },
        { label: 'Phase 5: Gate Release & Escrow Payout', status: order.progressPercent >= 100 ? 'RELEASED' : 'HOLDING', date: 'Pending Handover' },
      ];

      milestones.forEach((m) => {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, pageWidth - margin * 2, 8, 'F');
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, y + 8, pageWidth - margin, y + 8);

        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 41, 59);
        doc.text(m.label, margin + 3, y + 5.5);

        doc.setFontSize(7.5);
        doc.setTextColor(5, 150, 105);
        doc.text(m.status, margin + 115, y + 5.5);

        doc.setTextColor(100, 116, 139);
        doc.text(m.date, pageWidth - margin - 3, y + 5.5, { align: 'right' });

        y += 10;
      });

      // Security seal box
      y += 10;
      doc.setFillColor(240, 253, 244); // emerald-50
      doc.setDrawColor(187, 247, 208); // emerald-200
      doc.roundedRect(margin, y, pageWidth - margin * 2, 24, 2, 2, 'FD');

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(22, 101, 52); // emerald-800
      doc.text('AUTHENTIC CARGO ESCROW & BILL OF LADING SEAL', margin + 4, y + 7);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(21, 128, 61);
      doc.text(
        `This certified consignment document serves as official gate handover receipt for ${order.trackingNumber}.`,
        margin + 4,
        y + 14
      );
      doc.text(
        'Verified under SuuqBaba Maritime Protocol. Endorsed by Customs Port Authority.',
        margin + 4,
        y + 19
      );

      // Footer
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);

      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text(`SuuqBaba B2B Logistics Desk · Order Reference: #${order.id}`, margin, pageHeight - 10);
      doc.text('Official B/L Copy · Downloaded from SuuqBaba.com', pageWidth - margin, pageHeight - 10, {
        align: 'right',
      });

      doc.save(`SuuqBaba_BillOfLading_${order.id}.pdf`);

      showToast(
        language === 'so'
          ? `Bill of Lading PDF ee dalabka #${order.id} si guul leh ayaa loo soo dajiyay!`
          : `Bill of Lading PDF for order #${order.id} downloaded successfully!`
      );
    } catch (err) {
      console.error('Single order PDF error:', err);
      showToast(language === 'so' ? 'Khalad ayaa dhacay xilligii PDF la samaynayay.' : 'Error generating PDF.');
    }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1">
            <Package className="w-4 h-4" />
            <span>{language === 'so' ? 'Kunteenarrada & Dalabaadkaaga' : 'Consignment Tracking & B/L'}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'so' ? 'La Socod Toos ah oo Badda ah' : 'Live Maritime Vessel Tracking'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {language === 'so' ? 'Dalabaadkayga & Kunteenarrada Badda ku Jira' : 'My Orders & Container Logistics'}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {language === 'so'
              ? 'La soco xaaladda dhoofinta kunteenarrada aad ku guuleysatay xaraashka ama aad jumlad ahaan uga iibsatay warshadaha. Waxaad kaloo PDF ku soo dagsan kartaa dhammaan xogta dalabaadkaaga iyo xaaladdooda.'
              : 'Monitor real-time maritime progress of wholesale orders and container lots won in live auctions. Export full order histories and official Bills of Lading directly as PDF reports.'}
          </p>
        </div>

        {/* Action Buttons: Export PDF & New Sourcing */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={exportAllOrdersPDF}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-sm transition-colors whitespace-nowrap"
            title={language === 'so' ? 'Daji Warbixinta PDF ee Dalabaadka' : 'Download Complete Orders PDF'}
          >
            <FileDown className="w-4 h-4" />
            <span>
              {isExporting
                ? language === 'so'
                  ? 'Waxaa la diyaarinayaa PDF...'
                  : 'Generating PDF...'
                : language === 'so'
                ? 'Daji Warbixinta PDF'
                : 'Export Orders PDF'}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('wholesale')}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors whitespace-nowrap"
          >
            {language === 'so' ? '+ Dalbo Alaab Cusub' : '+ Source New Wholesale'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Orders List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between pb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {language === 'so' ? 'Liiska Dalabaadkaaga (Active Shipments)' : 'Active Consignments'}
            </span>
            <button
              onClick={exportAllOrdersPDF}
              className="text-[11px] text-amber-600 hover:text-amber-700 font-bold flex items-center gap-1"
            >
              <Download className="w-3 h-3" />
              <span>PDF</span>
            </button>
          </div>

          {ordersList.map((ord) => {
            const isSelected = selectedOrder?.id === ord.id;
            return (
              <div
                key={ord.id}
                onClick={() => setSelectedOrder(ord)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-amber-500 bg-amber-50/70 shadow-md ring-1 ring-amber-500'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-slate-900">#{ord.id}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {ord.status}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 mt-1.5 line-clamp-1">{ord.title}</h4>

                <div className="text-xs text-slate-500 flex items-center justify-between pt-2 mt-2 border-t border-slate-100">
                  <span>{ord.containerOrQty}</span>
                  <span className="font-extrabold text-slate-900 tabular-nums">{formatPrice(ord.totalUSD)}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Detailed Tracking Stepper & Bill of Lading (B/L) */}
        {selectedOrder && (
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-mono font-bold text-amber-600 block">
                  ORDER #{selectedOrder.id} · {selectedOrder.orderType}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">{selectedOrder.title}</h3>
              </div>

              {/* PDF & Proforma & Print actions */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setActivePIOrder(generatePIDataForOrder(selectedOrder))}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-colors shadow-sm"
                  title="View & Download Official Proforma Invoice (P/I)"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{language === 'so' ? 'Qaansheegta P/I' : 'Proforma (P/I)'}</span>
                </button>

                <button
                  onClick={() => exportSingleOrderPDF(selectedOrder)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors border border-slate-200"
                  title="Download Official Bill of Lading PDF"
                >
                  <FileDown className="w-3.5 h-3.5 text-slate-600" />
                  <span>{language === 'so' ? 'B/L PDF' : 'B/L PDF'}</span>
                </button>

                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{language === 'so' ? 'Daabaco' : 'Print'}</span>
                </button>
              </div>
            </div>

            {/* Maritime Vessel & Tracking Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] block">
                  {language === 'so' ? 'Markabka Xamuulka' : 'Container Vessel'}
                </span>
                <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                  <Ship className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="truncate">{selectedOrder.vesselName}</span>
                </span>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block">
                  {language === 'so' ? 'Lambarka B/L Tracking' : 'Bill of Lading No.'}
                </span>
                <span className="font-mono font-bold text-slate-900 block mt-0.5">
                  {selectedOrder.trackingNumber}
                </span>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block">
                  {language === 'so' ? 'Dekedda Imaanshaha' : 'Destination Port'}
                </span>
                <span className="font-bold text-emerald-700 flex items-center gap-1 mt-0.5">
                  <Anchor className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{selectedOrder.destinationPort}</span>
                </span>
              </div>
            </div>

            {/* Progress Stepper */}
            <div className="space-y-4 pt-2">
              <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                {language === 'so' ? 'Talaabooyinka Dhoofinta & Imaanshaha' : 'Consignment Progress Milestone'}
              </div>

              <div className="space-y-4">
                {[
                  {
                    step: 1,
                    title: language === 'so' ? 'Lacagta oo lagu shubay Escrow' : 'Payment Deposited in Escrow',
                    sub: language === 'so' ? 'SuuqBaba Trade Assurance Escrow' : 'Verified by Buyer Escrow',
                    done: selectedOrder.progressPercent >= 20,
                  },
                  {
                    step: 2,
                    title: language === 'so' ? 'Baaritaanka SGS & Shaabada Kunteenarka' : 'Pre-Shipment SGS Survey & Container Bolt Seal',
                    sub: language === 'so' ? 'Shahaadada Tayada ee ISO 17712' : 'Quality Certificate Issued',
                    done: selectedOrder.progressPercent >= 40,
                  },
                  {
                    step: 3,
                    title: language === 'so' ? 'Kunteenarku Badda ayuu ku Jiraa (Vessel at Sea)' : 'Ocean Voyage & Vessel Departure',
                    sub: selectedOrder.vesselName,
                    done: selectedOrder.progressPercent >= 60,
                  },
                  {
                    step: 4,
                    title: language === 'so' ? 'Imaanshaha Dekedda & Hubinta Shaabada' : 'Discharge at Somali Port & Seal Audit',
                    sub: selectedOrder.destinationPort,
                    done: selectedOrder.progressPercent >= 90,
                  },
                  {
                    step: 5,
                    title: language === 'so' ? 'Kastamka & Wareejinta Ganacsadaha' : 'Customs Release & Buyer Gate Handover',
                    sub: language === 'so' ? 'Lacagta oo loo fasaxayo warshadda' : 'Escrow Released to Seller',
                    done: selectedOrder.progressPercent >= 100,
                  },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                        item.done
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {item.done ? '✓' : item.step}
                    </div>
                    <div>
                      <div className={`text-xs font-bold ${item.done ? 'text-slate-900' : 'text-slate-400'}`}>
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500">{item.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trade Assurance Escrow Statement & SLA Countdown Clock */}
            <div className="space-y-3 pt-2">
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-slate-900">
                      {language === 'so'
                        ? 'Dammaanadda Khasnadda Escrow-ga (100% Protected Guarantee)'
                        : 'Trade Assurance Escrow Vault Active'}
                    </span>
                    <span className="text-[11px] leading-relaxed block text-slate-600 mt-0.5">
                      {language === 'so'
                        ? `Lacagtaada dhan ${formatPrice(selectedOrder.totalUSD)} waxay ku jirtaa khasnadda website-ka. Warshaddu ma qaadan karto ilaa aad adigu fasaxdo ama waqtiga 14-ka maalmood uu dhaco.`
                        : `Your payment of ${formatPrice(selectedOrder.totalUSD)} is impounded in platform escrow until you authorize release or the 14-day SLA expires.`}
                    </span>
                  </div>
                </div>

                <div className="bg-white px-3 py-2 rounded-xl border border-emerald-200 text-right shrink-0">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    {language === 'so' ? 'Waqtiga Lagu Heshiiyay' : 'Agreed Delivery SLA'}
                  </span>
                  <span className="font-mono text-xs font-black text-amber-700 flex items-center gap-1 justify-end">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>
                      {selectedOrder.escrowReleaseDeadline
                        ? new Date(selectedOrder.escrowReleaseDeadline).toLocaleDateString()
                        : '14 Maalmood (14 Days)'}
                    </span>
                  </span>
                </div>
              </div>

              {/* Status Specific Action Cards */}
              {selectedOrder.disputeStatus === 'refunded' ||
              selectedOrder.disputeStatus === 'partially_refunded' ||
              selectedOrder.status === 'refunded' ||
              selectedOrder.status === 'partially_refunded' ? (
                <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-950 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 font-bold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      {selectedOrder.disputeStatus === 'partially_refunded' ||
                      selectedOrder.status === 'partially_refunded'
                        ? language === 'so'
                          ? 'Celin Qayb Ah (Partial Escrow Refund) Waa La Fuliyay'
                          : 'Partial Escrow Refund Approved & Disbursed'
                        : language === 'so'
                        ? 'Celin Buuxda (Full Escrow Refund) Waa Laguu Celiyay'
                        : 'Full Refund Approved & Disbursed'}
                    </span>
                  </div>
                  <span className="font-extrabold text-emerald-700 text-sm tabular-nums shrink-0">
                    {formatPrice(selectedOrder.refundedAmountUSD || selectedOrder.totalUSD * 0.975)}
                  </span>
                </div>
              ) : selectedOrder.disputeStatus === 'pending' || selectedOrder.status === 'disputed' ? (
                <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950 flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-amber-900">
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                    <span>
                      {language === 'so'
                        ? 'Dacwad ayaa Furan: Lacagta Escrow-ga waa la hakiyay inta Maamuluhu hubinayo'
                        : 'Dispute Open: Escrow Payouts Frozen for Review'}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded">
                    {selectedOrder.disputeId || 'DISP-ACTIVE'}
                  </span>
                </div>
              ) : selectedOrder.buyerConfirmedReceipt ? (
                <div className="p-3.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {language === 'so'
                      ? `✓ Adigaa fasaxay lacagta kunteenarkan (${selectedOrder.buyerConfirmedAt || 'La xaqiijiyay'}). Lacagta waxaa loo xawilay warshadda.`
                      : `✓ Delivery acceptance confirmed by buyer. Escrow disbursed.`}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-1">
                  <button
                    onClick={() => buyerApproveAndReleaseEscrow(selectedOrder.id, true)}
                    className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{language === 'so' ? '✓ Anigaa Fasaxay Lacagta (Release Escrow)' : '✓ Authorize & Release Escrow'}</span>
                  </button>

                  <button
                    onClick={() => setDisputingOrder(selectedOrder)}
                    className="w-full sm:w-auto px-4 py-2.5 bg-white hover:bg-red-50 text-red-600 border border-red-200 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                    <span>{language === 'so' ? '⚠️ Fur Dacwad & Cadeymo' : '⚠️ Open Dispute & Freeze'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Proforma Invoice Modal */}
      {activePIOrder && (
        <ProformaInvoiceModal
          data={activePIOrder}
          onClose={() => setActivePIOrder(null)}
        />
      )}

      {/* Escrow Dispute Modal */}
      {disputingOrder && (
        <EscrowDisputeModal
          order={disputingOrder}
          onClose={() => setDisputingOrder(null)}
        />
      )}
    </div>
  );
};
