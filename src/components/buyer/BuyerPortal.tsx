import React, { useState } from 'react';
import jsPDF from 'jspdf';
import { useMarketplace } from '../../context/MarketplaceContext';
import { DisputeEvidenceItem, OrderTrackingRecord } from '../../types';
import { DisputeEvidenceGallery, DisputeEvidenceUploader } from '../DisputeEvidenceGallery';
import { EvidenceUploadModal } from './EvidenceUploadModal';
import {
  Package,
  Ship,
  Anchor,
  ShieldCheck,
  FileText,
  Gavel,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  ArrowRight,
  FileDown,
  Award,
  AlertTriangle,
  X,
  ShieldAlert,
  CreditCard,
  BookOpen,
  Scale,
  Camera,
  Lock,
  UploadCloud,
} from 'lucide-react';
import { downloadUserGuidePDF } from '../../utils/generateUserGuidePDF';
import { SOLAR_AUCTION_IMAGE } from '../../data/mockData';

export const BuyerPortal: React.FC = () => {
  const {
    language,
    formatPrice,
    currentUser,
    ordersList,
    auctionLots,
    rfqList,
    watchlistLots,
    setActiveTab,
    setSelectedAuction,
    openInspectionModalForOrder,
    showToast,
    paymentRequests,
    openSecurePaymentForInvoice,
    confirmReceiptAndReleaseEscrow,
    buyerApproveAndReleaseEscrow,
    submitBuyerDispute,
    escrowDisputes,
  } = useMarketplace();

  const [portalTab, setPortalTab] = useState<'consignments' | 'disputes' | 'invoices' | 'auctions' | 'rfqs' | 'kyc'>('consignments');
  const [isExporting, setIsExporting] = useState(false);
  const [showBuyerGuideBanner, setShowBuyerGuideBanner] = useState(true);

  // Dispute Resolution Tab Form & Filter State
  const [disputeFilter, setDisputeFilter] = useState<'all' | 'Pending Review' | 'Inspection Survey Assigned' | 'Refund Approved' | 'Rejected'>('all');
  const [selectedContestTargetKey, setSelectedContestTargetKey] = useState<string>('');
  const [formDisputeReason, setFormDisputeReason] = useState('Damaged goods / Broken ISO 17712 container seal');
  const [formClaimScope, setFormClaimScope] = useState<'full' | 'partial'>('partial');
  const [formClaimAmount, setFormClaimAmount] = useState<number>(15000);
  const [formDisputeNotes, setFormDisputeNotes] = useState('');
  const [formEvidenceMedia, setFormEvidenceMedia] = useState<DisputeEvidenceItem[]>([]);
  const [formValidationError, setFormValidationError] = useState<string | null>(null);
  const [evidenceUploadModal, setEvidenceUploadModal] = useState<{
    mode: 'attach' | 'draft';
    disputeId?: string;
  } | null>(null);

  // Quick Dispute Modal State (when triggered directly from Consignments or Invoices)
  const [disputeModalTarget, setDisputeModalTarget] = useState<{
    orderId?: string;
    paymentRequestId?: string;
    itemTitle: string;
    amount: number;
    supplierName: string;
    supplierId: string;
  } | null>(null);
  const [disputeReason, setDisputeReason] = useState('Alaab jajaban ama aan waafaqsanayn shaabadda SGS');
  const [modalClaimScope, setModalClaimScope] = useState<'full' | 'partial'>('partial');
  const [modalClaimAmount, setModalClaimAmount] = useState<number>(0);
  const [disputeNotes, setDisputeNotes] = useState('');
  const [disputeEvidenceMedia, setDisputeEvidenceMedia] = useState<DisputeEvidenceItem[]>([
    {
      id: 'ev-quick-1',
      type: 'photo',
      name: 'Port_Customs_Cargo_Inspection.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 1520000,
      url: SOLAR_AUCTION_IMAGE,
      caption: 'Cargo carton & seal inspection at destination port',
      uploadedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    },
  ]);

  // Unified contestable orders/escrowed invoices list
  const contestableItems = [
    ...ordersList.map((ord) => ({
      key: `order:${ord.id}`,
      kind: 'order' as const,
      orderId: ord.id,
      paymentRequestId: undefined as string | undefined,
      label: `Order #${ord.id} · ${ord.title}`,
      itemTitle: ord.title,
      escrowAmountUSD: ord.totalUSD,
      supplierId: ord.supplierId || 'sup-1',
      supplierName: `${ord.vesselName} Merchant / Supplier`,
      port: ord.destinationPort,
      status: ord.status,
      disputeStatus: ord.disputeStatus,
    })),
    ...paymentRequests
      .filter((pr) => pr.status !== 'issued' && !ordersList.some((o) => o.id === pr.orderId))
      .map((pr) => ({
        key: `invoice:${pr.id}`,
        kind: 'invoice' as const,
        orderId: pr.orderId,
        paymentRequestId: pr.id,
        label: `Invoice ${pr.invoiceNumber} · ${pr.itemTitle}`,
        itemTitle: pr.itemTitle,
        escrowAmountUSD: pr.totalUSD,
        supplierId: pr.supplierId,
        supplierName: pr.supplierName,
        port: pr.destinationPort,
        status: pr.status,
        disputeStatus: pr.disputeStatus,
      })),
  ];

  const activeContestTarget =
    contestableItems.find((c) => c.key === selectedContestTargetKey) || contestableItems[0] || null;

  const openModalForDispute = (target: {
    orderId?: string;
    paymentRequestId?: string;
    itemTitle: string;
    amount: number;
    supplierName: string;
    supplierId: string;
  }) => {
    setDisputeModalTarget(target);
    setModalClaimScope('partial');
    setModalClaimAmount(Math.round(target.amount * 0.5));
    setDisputeNotes('');
  };

  const totalEscrowUSD = ordersList.reduce((acc, curr) => acc + curr.totalUSD, 0);
  const activeBidsLots = auctionLots.filter(
    (lot) => lot.bidsHistory.some((b) => b.isUser) || watchlistLots.includes(lot.id)
  );

  // Generate & Download Comprehensive Accounting & Trade Summary PDF
  const exportBuyerAccountingPDF = () => {
    try {
      setIsExporting(true);
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;

      // Dark Brand Header Banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, pageWidth, 28, 'F');

      // Golden Brand Accent Stripe
      doc.setFillColor(245, 158, 11); // amber-500
      doc.rect(0, 28, pageWidth, 2.5, 'F');

      // Header Texts
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(245, 158, 11);
      doc.text('SUUQBABA', margin, 13);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(255, 255, 255);
      doc.text('B2B GLOBAL WHOLESALE & MARITIME TRADE PLATFORM', margin, 20);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text('IMPORTER TRADE & ACCOUNTING STATEMENT', pageWidth - margin, 13, { align: 'right' });

      const dateStr = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      const docRef = `SB-ACC-IMP-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(203, 213, 225);
      doc.text(`Doc Ref: ${docRef}  |  Issue Date: ${dateStr}`, pageWidth - margin, 20, { align: 'right' });

      // Consignee Account Profile Card
      let y = 36;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, pageWidth - margin * 2, 25, 2, 2, 'FD');

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('VERIFIED CONSIGNEE / BUYER:', margin + 4, y + 6);
      doc.text('SOMALI CHAMBER KYC STATUS:', margin + 98, y + 6);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(`${currentUser.name} (${currentUser.companyName})`, margin + 4, y + 12);
      doc.setTextColor(5, 150, 105);
      doc.text('Level-3 Verified Consignee (KYC Passed)', margin + 98, y + 12);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Tax ID (TIN): ${currentUser.taxNumber || 'SO-TIN-892104-MOG'}  |  Tel: ${currentUser.phone}`, margin + 4, y + 18);
      doc.text(`Port Authorization: Mogadishu MPA / Berbera DP World Direct Gate`, margin + 98, y + 18);

      // Financial & Escrow Summary Metrics Cards (3 boxes)
      y = 66;
      const boxWidth = (pageWidth - margin * 2 - 8) / 3;

      // Box 1: Total Cargo Purchases
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, boxWidth, 20, 2, 2, 'FD');
      doc.setFontSize(7);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('TOTAL CARGO PURCHASES', margin + 3, y + 6);
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text(formatPrice(totalEscrowUSD), margin + 3, y + 14);

      // Box 2: Active Protected Escrow
      const x2 = margin + boxWidth + 4;
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(x2, y, boxWidth, 20, 2, 2, 'FD');
      doc.setFontSize(7);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('ESCROW SECURED DEPOSITS', x2 + 3, y + 6);
      doc.setFontSize(11);
      doc.setTextColor(217, 119, 6); // amber-600
      doc.text(formatPrice(totalEscrowUSD), x2 + 3, y + 14);

      // Box 3: Total Orders & Consignments
      const x3 = x2 + boxWidth + 4;
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(x3, y, boxWidth, 20, 2, 2, 'FD');
      doc.setFontSize(7);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('CONSIGNMENTS & CONTAINERS', x3 + 3, y + 6);
      doc.setFontSize(11);
      doc.setTextColor(5, 150, 105);
      doc.text(`${ordersList.length} Sea Lots`, x3 + 3, y + 14);

      // Consignments Table Title
      y = 93;
      doc.setFontSize(10.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Consignment Order History & Customs Manifest', margin, y);

      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('Certified accounting records for corporate tax, audit, and customs declaration', margin, y + 4.5);

      // Table Header Row
      y += 8;
      doc.setFillColor(241, 245, 249); // slate-100
      doc.rect(margin, y, pageWidth - margin * 2, 7.5, 'F');
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);

      doc.text('ORDER REF', margin + 3, y + 5);
      doc.text('PRODUCT / CONTAINER LOT', margin + 28, y + 5);
      doc.text('PORT & VESSEL', margin + 96, y + 5);
      doc.text('ESCROW STATUS', margin + 138, y + 5);
      doc.text('AMOUNT (USD)', pageWidth - margin - 3, y + 5, { align: 'right' });

      y += 7.5;

      // Table Body Rows
      ordersList.forEach((ord, index) => {
        if (index % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(margin, y, pageWidth - margin * 2, 17, 'F');
        }

        doc.setDrawColor(241, 245, 249);
        doc.line(margin, y + 17, pageWidth - margin, y + 17);

        // Order ID & Type
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(ord.id, margin + 3, y + 5.5);

        doc.setFontSize(6.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(ord.orderType, margin + 3, y + 10.5);

        // Product Title & Specs
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        const splitTitle = doc.splitTextToSize(ord.title, 64);
        doc.text(splitTitle[0] || ord.title, margin + 28, y + 5.5);

        doc.setFontSize(6.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(`Qty: ${ord.containerOrQty} | B/L: ${ord.trackingNumber}`, margin + 28, y + 11);

        // Port & Vessel
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(51, 65, 85);
        doc.text(ord.destinationPort, margin + 96, y + 5.5);

        doc.setFontSize(6.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(ord.vesselName, margin + 96, y + 10.5);

        // Status
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        if (ord.status.includes('Arrived') || ord.status.includes('Delivered')) {
          doc.setTextColor(5, 150, 105);
        } else {
          doc.setTextColor(2, 132, 199);
        }
        doc.text(`${ord.status} (${ord.progressPercent}%)`, margin + 138, y + 5.5);

        // Total
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(formatPrice(ord.totalUSD), pageWidth - margin - 3, y + 6.5, { align: 'right' });

        y += 18;
      });

      // Total Ledger Line
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, y, pageWidth - margin * 2, 8, 'FD');
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('TOTAL ACCOUNTING LIABILITIES & ESCROW VALUE:', margin + 3, y + 5.5);
      doc.setTextColor(217, 119, 6);
      doc.text(formatPrice(totalEscrowUSD), pageWidth - margin - 3, y + 5.5, { align: 'right' });

      y += 14;

      // Central Bank Escrow & Official Trade Assurance Seal
      doc.setFillColor(254, 243, 199); // amber-100
      doc.setDrawColor(245, 158, 11); // amber-500
      doc.roundedRect(margin, y, pageWidth - margin * 2, 28, 2, 2, 'FD');

      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(146, 64, 14); // amber-800
      doc.text('OFFICIAL B2B ACCOUNTING, TAX AUDIT & ESCROW RECONCILIATION CERTIFICATE', margin + 4, y + 6.5);

      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(120, 53, 15);
      doc.text(
        '1. Central Bank & Tier-1 Escrow Guarantee: All funds for active consignments are held in irrevocable trade escrow (Central Bank / Dahabshiil / Salaam).',
        margin + 4,
        y + 12.5
      );
      doc.text(
        '2. Maritime Inspection Standard: Containers are inspected by SGS / Bureau Veritas and sealed with ISO 17712 High-Security Bolt Seals prior to departure.',
        margin + 4,
        y + 17.5
      );
      doc.text(
        '3. Official Tax Record: This statement serves as an official accounting receipt for Somali Ministry of Finance and Somaliland customs clearance.',
        margin + 4,
        y + 22.5
      );

      // Signatures and Stamps area
      y += 34;
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, y + 10, margin + 50, y + 10);
      doc.line(pageWidth - margin - 50, y + 10, pageWidth - margin, y + 10);

      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('Consignee Accounting Officer', margin, y + 14);
      doc.text('SuuqBaba Central Escrow Officer', pageWidth - margin - 50, y + 14);

      // Page Footer
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text('SuuqBaba B2B Global Trade · Mogadishu Port · Berbera DP World · Jebel Ali Hub', margin, pageHeight - 7);
      doc.text(`Official Ledger Hash: SHA256-${Math.random().toString(36).substring(2, 12).toUpperCase()} · Page 1 of 1`, pageWidth - margin, pageHeight - 7, { align: 'right' });

      doc.save(`SuuqBaba_Buyer_Accounting_Statement_${new Date().toISOString().slice(0, 10)}.pdf`);

      showToast(
        language === 'so'
          ? 'Warbixinta Xisaabaadka & Dalabaadka PDF si guul leh ayaa loo soo dajiyay!'
          : 'Buyer Accounting & Order History Statement PDF downloaded successfully!'
      );
    } catch (err) {
      console.error('Error generating buyer accounting PDF:', err);
      showToast(language === 'so' ? 'Khalad ayaa dhacay xilligii PDF la diyaarinayay.' : 'Error generating PDF statement.');
    } finally {
      setIsExporting(false);
    }
  };

  // Export Single Order Commercial Invoice PDF
  const exportSingleOrderInvoicePDF = (order: OrderTrackingRecord) => {
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;

      // Dark Banner
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 28, 'F');
      doc.setFillColor(245, 158, 11);
      doc.rect(0, 28, pageWidth, 2.5, 'F');

      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(245, 158, 11);
      doc.text('SUUQBABA', margin, 13);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(255, 255, 255);
      doc.text('COMMERCIAL TRADE INVOICE & CONSIGNMENT DISPATCH', margin, 20);

      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text(`INVOICE #${order.id}`, pageWidth - margin, 13, { align: 'right' });

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(203, 213, 225);
      doc.text(`Tracking / B/L: ${order.trackingNumber}`, pageWidth - margin, 20, { align: 'right' });

      let y = 38;
      // Buyer & Shipment summary
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, pageWidth - margin * 2, 32, 2, 2, 'FD');

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('CONSIGNEE (BUYER):', margin + 4, y + 6);
      doc.text('VESSEL & PORT OF DISCHARGE:', margin + 98, y + 6);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(currentUser.name, margin + 4, y + 12);
      doc.text(order.destinationPort, margin + 98, y + 12);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`${currentUser.companyName} | TIN: ${currentUser.taxNumber || 'SO-TIN-892104-MOG'}`, margin + 4, y + 18);
      doc.text(`Vessel: ${order.vesselName} | Seal: ISO 17712 Verified`, margin + 98, y + 18);
      doc.text(`Tel: ${currentUser.phone} | Email: ${currentUser.email}`, margin + 4, y + 24);
      doc.text(`Status: ${order.status} (${order.progressPercent}% Transit)`, margin + 98, y + 24);

      y = 78;
      // Item Details Table
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, pageWidth - margin * 2, 8, 'F');
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text('CARGO DESCRIPTION', margin + 3, y + 5.5);
      doc.text('CONTAINER / QTY', margin + 98, y + 5.5);
      doc.text('TOTAL AMOUNT', pageWidth - margin - 3, y + 5.5, { align: 'right' });

      y += 8;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      const splitTitle = doc.splitTextToSize(order.title, 85);
      doc.text(splitTitle[0] || order.title, margin + 3, y + 6);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      doc.text(order.containerOrQty, margin + 98, y + 6);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(217, 119, 6);
      doc.text(formatPrice(order.totalUSD), pageWidth - margin - 3, y + 6, { align: 'right' });

      y += 18;
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y, pageWidth - margin, y);

      // Financial Breakdown
      y += 6;
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('Ocean Freight & Marine Insurance:', margin + 98, y);
      doc.setTextColor(15, 23, 42);
      doc.text('Included (CIF Term)', pageWidth - margin - 3, y, { align: 'right' });

      y += 6;
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text('Bank Escrow Handling Fee:', margin + 98, y);
      doc.setTextColor(15, 23, 42);
      doc.text('$0.00 (Waived)', pageWidth - margin - 3, y, { align: 'right' });

      y += 7;
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('TOTAL INVOICE (USD):', margin + 98, y);
      doc.setTextColor(217, 119, 6);
      doc.text(formatPrice(order.totalUSD), pageWidth - margin - 3, y, { align: 'right' });

      // Escrow Legal Clause
      y += 16;
      doc.setFillColor(254, 243, 199);
      doc.setDrawColor(245, 158, 11);
      doc.roundedRect(margin, y, pageWidth - margin * 2, 22, 2, 2, 'FD');

      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(146, 64, 14);
      doc.text('ESCROW PAYMENT & CARGO RELEASE GUARANTEE', margin + 4, y + 6);

      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(120, 53, 15);
      doc.text(
        `Payment for Order #${order.id} is locked in Central Bank of Somalia Trade Escrow. Funds are released only upon container arrival at ${order.destinationPort} and clean SGS bolt seal inspection report.`,
        margin + 4,
        y + 12
      );

      // Footer
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text('SuuqBaba B2B Global Trade · Certified Commercial Invoice', margin, pageHeight - 7);
      doc.text(`Ref: INV-${order.id} · Page 1 of 1`, pageWidth - margin, pageHeight - 7, { align: 'right' });

      doc.save(`SuuqBaba_Invoice_${order.id}.pdf`);
      showToast(
        language === 'so'
          ? `Qaansheegta xisaabta ee Order #${order.id} si guul leh ayaa loo soo dajiyay!`
          : `Invoice for Order #${order.id} downloaded successfully!`
      );
    } catch (err) {
      console.error('Error generating single invoice PDF:', err);
      showToast(language === 'so' ? 'Khalad ayaa dhacay xilligii qaansheegta la soo dejinayay.' : 'Error generating invoice PDF.');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Importer Profile Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-2xl shadow-lg shrink-0">
            {currentUser.name.charAt(0)}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                {language === 'so' ? 'Khadka Macmiilka Jumlada' : 'Verified Importer Account'}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                <CheckCircle2 className="w-3 h-3" />
                {language === 'so' ? 'Ganacsade La Xaqiijiyay' : 'Verified Consignee (KYC Passed)'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">{currentUser.name}</h2>
            <div className="text-xs text-slate-300 flex items-center gap-3 flex-wrap">
              <span>{currentUser.companyName}</span>
              <span>·</span>
              <span className="font-mono text-slate-400">{currentUser.email}</span>
              <span>·</span>
              <span className="text-amber-400 font-semibold">{currentUser.phone}</span>
            </div>
          </div>
        </div>

        {/* Escrow Balance & Trade Assurance Badge & PDF Export */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                {language === 'so' ? 'Dammaanadda Escrow-ga' : 'Active Escrow Deposit'}
              </span>
              <span className="text-xl font-extrabold text-amber-400 tabular-nums block">
                {formatPrice(totalEscrowUSD)}
              </span>
              <span className="text-[10px] text-emerald-400 font-medium">100% Protected Guarantee</span>
            </div>
          </div>

          <button
            onClick={exportBuyerAccountingPDF}
            disabled={isExporting}
            className="px-4 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <FileDown className="w-4 h-4" />
            <span>
              {isExporting
                ? (language === 'so' ? 'Waa la diyaarinayaa...' : 'Generating...')
                : (language === 'so' ? 'Warbixinta Xisaabta (PDF)' : 'Accounting Statement (PDF)')}
            </span>
          </button>

          <button
            onClick={() => {
              downloadUserGuidePDF({
                language,
                authorEmail: 'abdishakurabdi990@gmail.com',
                role: 'buyer',
                userName: currentUser.name,
              });
              showToast(
                language === 'so'
                  ? 'Buug-Gacmeedka & Hagaha Macmiilka (PDF) waa la soo dejiyay!'
                  : 'Buyer Portal Operating Guide (PDF) downloaded!'
              );
            }}
            className="px-4 py-3 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs uppercase tracking-wider rounded-xl border border-slate-700 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            title={language === 'so' ? 'Soo deji Buug-Gacmeedka & Hagaha Macmiilka (PDF)' : 'Download Buyer Operating Manual (PDF)'}
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>
              {language === 'so' ? 'Buugga Macmiilka (PDF)' : 'Buyer Guide (PDF)'}
            </span>
          </button>
        </div>
      </div>

      {/* Buyer Registered Section PDF Operating Manual Banner */}
      {showBuyerGuideBanner && (
        <div className="bg-gradient-to-r from-emerald-50 via-white to-amber-50/70 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {language === 'so'
                    ? 'Buugga PDF-ka ee Hagaha Khadka Macmiilka (Buyer Handbook)'
                    : 'Your Buyer Portal Operating Manual (PDF)'}
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider">
                  {language === 'so' ? 'Khadka Macmiilka' : 'Buyer Portal Guide'}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                {language === 'so'
                  ? 'Baro sida loo iibsado alaabta jumlada, sida loo bixiyo lacagta Escrow-ga ee 14-ka maalmood, sida loo dejiyo Trade Alerts, iyo sida caddeymaha khilaafka loogu diro Maamulaha.'
                  : 'Learn how to order wholesale tiers, fund protected 14-day Escrow invoices, configure category Trade Alerts, join Wadaag pools, and submit dispute evidence.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                downloadUserGuidePDF({
                  language,
                  authorEmail: 'abdishakurabdi990@gmail.com',
                  role: 'buyer',
                  userName: currentUser.name,
                });
                showToast(
                  language === 'so'
                    ? 'Buugga PDF-ka ee Hagaha Macmiilka waa la soo dejiyay!'
                    : 'Buyer Portal Handbook (PDF) downloaded!'
                );
              }}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>
                {language === 'so' ? 'Soo Deji Buugga PDF' : 'Download Buyer PDF Guide'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowBuyerGuideBanner(false)}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              aria-label="Dismiss buyer guide banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">{language === 'so' ? 'Kunteenarrada Badda' : 'Consignments'}</span>
            <Ship className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{ordersList.length}</div>
          <p className="text-[11px] text-slate-500">Mogadishu MPA & Berbera Port</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">{language === 'so' ? 'Xaraashka Tooska ah' : 'Active Bids'}</span>
            <Gavel className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{activeBidsLots.length}</div>
          <p className="text-[11px] text-slate-500">{language === 'so' ? 'Kunteenarro aad u tartamayso' : 'Lots with live user bids'}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">{language === 'so' ? 'Codsiyada RFQ' : 'My RFQs'}</span>
            <FileSpreadsheet className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{rfqList.length}</div>
          <p className="text-[11px] text-slate-500">{language === 'so' ? 'Qiimeyno diyaar ah' : 'Factory quotes ready'}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">{language === 'so' ? 'Amniga Akoonka' : 'Security Status'}</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-sm font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg inline-block">
            2FA Active (High-Security)
          </div>
          <p className="text-[10px] text-slate-400">{currentUser.lastLogin}</p>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center border-b border-slate-200 gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setPortalTab('consignments')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            portalTab === 'consignments'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Ship className="w-4 h-4" />
          <span>{language === 'so' ? 'Kunteenarradayda & B/L' : 'My Sea Consignments (B/L)'}</span>
          <span className="text-[10px] bg-slate-900 text-white px-1.5 py-0.5 rounded-md font-mono tabular-nums">
            {ordersList.length}
          </span>
        </button>

        <button
          onClick={() => setPortalTab('disputes')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            portalTab === 'disputes'
              ? 'bg-red-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>{language === 'so' ? 'Xallinta Cabashooyinka' : 'Dispute Resolution'}</span>
          <span className="text-[10px] bg-slate-900 text-white px-1.5 py-0.5 rounded-md font-mono tabular-nums">
            {escrowDisputes.length}
          </span>
        </button>

        <button
          onClick={() => setPortalTab('invoices')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            portalTab === 'invoices'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>{language === 'so' ? 'Foomamka Lacagta & Escrow' : 'Payment Requests & Invoices'}</span>
          <span className="text-[10px] bg-slate-900 text-white px-1.5 py-0.5 rounded-md font-mono tabular-nums">
            {paymentRequests.length}
          </span>
        </button>

        <button
          onClick={() => setPortalTab('auctions')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            portalTab === 'auctions'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Gavel className="w-4 h-4" />
          <span>{language === 'so' ? 'Dalabaadka Xaraashka' : 'Live Auction Bids'}</span>
          <span className="text-[10px] bg-slate-900 text-white px-1.5 py-0.5 rounded-md font-mono tabular-nums">
            {activeBidsLots.length}
          </span>
        </button>

        <button
          onClick={() => setPortalTab('rfqs')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            portalTab === 'rfqs'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>{language === 'so' ? 'Codsiyada RFQ' : 'My RFQ Quotations'}</span>
        </button>

        <button
          onClick={() => setPortalTab('kyc')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            portalTab === 'kyc'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>{language === 'so' ? 'Shahaadada Ganacsiga (KYC)' : 'Verified Importer KYC'}</span>
        </button>
      </div>

      {/* Tab 1: Consignments */}
      {portalTab === 'consignments' && (
        <div className="space-y-4">
          {/* Accounting Ledger Toolbar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <Ship className="w-4 h-4 text-amber-500" />
                <span>{language === 'so' ? 'Diiwaanka Kunteenarrada & Xisaabaadka' : 'Consignment Ledger & Accounting Audit History'}</span>
              </span>
              <p className="text-[11px] text-slate-500">
                {language === 'so'
                  ? 'Dhammaan dalabaadka waxaa lagu damaanad qaaday heshiis bangi oo escrow ah oo ay weheliso warbixin SGS.'
                  : 'All shipments secured with irrevocable central bank escrow and SGS port inspection.'}
              </p>
            </div>

            <button
              onClick={exportBuyerAccountingPDF}
              disabled={isExporting}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-amber-400 border border-slate-700 font-bold text-xs rounded-xl transition-all flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
            >
              <FileDown className="w-4 h-4 text-amber-400" />
              <span>{language === 'so' ? 'Soo Dejiso Xisaab-xirka (PDF)' : 'Export Full Ledger (PDF)'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ordersList.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm hover:border-amber-400 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                    ORDER #{ord.id}
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {ord.status}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{ord.title}</h4>
                  <div className="text-xs text-slate-500 mt-1 flex items-center justify-between">
                    <span>{ord.containerOrQty}</span>
                    <span className="font-extrabold text-slate-900 tabular-nums">
                      {formatPrice(ord.totalUSD)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Container Vessel</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Ship className="w-3.5 h-3.5 text-amber-500" />
                      <span className="truncate">{ord.vesselName}</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Destination Port</span>
                    <span className="font-bold text-emerald-700 flex items-center gap-1 mt-0.5">
                      <Anchor className="w-3.5 h-3.5" />
                      <span className="truncate">{ord.destinationPort}</span>
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-500 font-semibold">
                    <span>Voyage Progress</span>
                    <span className="text-slate-900 font-bold">{ord.progressPercent}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all"
                      style={{ width: `${ord.progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Custodial Escrow & Buyer Release / Dispute System */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-amber-500" />
                      <span>{language === 'so' ? 'Khasnadda Escrow-ga' : 'Escrow Vault Status'}</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {ord.escrowReleaseDeadline
                        ? `⏱️ Heshiis: ${new Date(ord.escrowReleaseDeadline).toLocaleDateString()}`
                        : '⏱️ Heshiiska: 14 Maalmood'}
                    </span>
                  </div>

                  {ord.disputeStatus === 'refunded' || ord.disputeStatus === 'partially_refunded' || ord.status === 'refunded' || ord.status === 'partially_refunded' ? (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>
                          {ord.disputeStatus === 'partially_refunded' || ord.status === 'partially_refunded'
                            ? (language === 'so' ? 'Celin Qayb ah Waa La Fuliyay (Partial Refund)' : 'Partial Escrow Refund Executed')
                            : (language === 'so' ? 'Lacagtii Oo Dhan Waa Laguu Celiyay (Full Refund)' : 'Full Escrow Refund Executed')}
                        </span>
                      </div>
                      <span className="font-extrabold text-emerald-700 tabular-nums">
                        {formatPrice(ord.refundedAmountUSD || (ord.totalUSD * 0.975))}
                      </span>
                    </div>
                  ) : ord.disputeStatus === 'pending' || ord.status === 'disputed' ? (
                    <div className="p-2.5 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-bold">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{language === 'so' ? 'Cabasho ayaa furan (Under Review)' : 'Dispute Under Review'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setEvidenceUploadModal({
                              mode: 'attach',
                              disputeId: ord.disputeId,
                            })
                          }
                          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold rounded-lg flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <UploadCloud className="w-3 h-3 text-amber-400" />
                          <span>{language === 'so' ? 'Ku Dar Cadeymo' : 'Upload Evidence'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPortalTab('disputes')}
                          className="text-[11px] font-bold text-amber-800 hover:text-amber-950 underline cursor-pointer whitespace-nowrap"
                        >
                          {ord.disputeId || 'View Dispute'}
                        </button>
                      </div>
                    </div>
                  ) : ord.buyerConfirmedReceipt ? (
                    <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        {language === 'so'
                          ? `✓ Waxaad fasaxday lacagta kunteenarkan (${ord.buyerConfirmedAt || 'La xaqiijiyay'}).`
                          : `✓ Escrow confirmed and released by buyer (${ord.buyerConfirmedAt || 'Released'}).`}
                      </span>
                    </div>
                  ) : (
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-2">
                      <div className="text-[11px] text-slate-600 flex items-start gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          {language === 'so'
                            ? 'Lacagtu waxay ku jirtaa Pending Escrow website-ka ilaa aad ka fasaxdo ama waqtiga 14-ka maalmood uu ka dhaco.'
                            : 'Funds stay pending in platform custody until you approve release or 14-day delivery window expires.'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => buyerApproveAndReleaseEscrow(ord.id, true)}
                          className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{language === 'so' ? 'Anigaa Fasaxay Lacagta' : 'Release Escrow'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openModalForDispute({
                              orderId: ord.id,
                              itemTitle: ord.title,
                              amount: ord.totalUSD,
                              supplierName: ord.vesselName + ' Merchant / Supplier',
                              supplierId: ord.supplierId || 'SUPP-DEFAULT',
                            })
                          }
                          className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5 text-red-600" />
                          <span>{language === 'so' ? 'Cabasho & Cadeymo' : 'Contest & Upload Evidence'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    onClick={() => openInspectionModalForOrder(ord)}
                    className="text-xs font-bold text-slate-700 hover:text-amber-600 flex items-center gap-1 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-amber-500" />
                    <span>{language === 'so' ? 'Eeg Shahaadada SGS' : 'SGS Seal Report'}</span>
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => exportSingleOrderInvoicePDF(ord)}
                      className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 transition-colors"
                      title={language === 'so' ? 'Soo deji qaansheegta xisaabta (PDF)' : 'Download accounting invoice (PDF)'}
                    >
                      <FileDown className="w-3.5 h-3.5 text-amber-600" />
                      <span>{language === 'so' ? 'Xisaabta (PDF)' : 'Invoice (PDF)'}</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1"
                    >
                      <span>{language === 'so' ? 'Raac Markabka (B/L)' : 'Track Consignment'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Dispute Resolution Center (Submit Photo/Video Evidence & Track Escrow Refunds) */}
      {portalTab === 'disputes' && (
        <div className="space-y-6">
          {/* Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-semibold text-slate-500 block">
                {language === 'so' ? 'Cabashooyinka Furan' : 'Active Disputes'}
              </span>
              <div className="text-2xl font-black text-slate-900 tabular-nums">
                {escrowDisputes.filter((d) => d.status === 'Pending Review' || d.status === 'Inspection Survey Assigned').length}
              </div>
              <span className="text-[11px] text-slate-500">
                {language === 'so' ? 'Lacagta Escrow-ga waa la hakiyay' : 'Escrowed funds held pending review'}
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-semibold text-slate-500 block">
                {language === 'so' ? 'Qiimaha Dalabaadka La Hayo' : 'Contested Escrow Value'}
              </span>
              <div className="text-2xl font-black text-amber-600 tabular-nums">
                {formatPrice(
                  escrowDisputes
                    .filter((d) => d.status === 'Pending Review' || d.status === 'Inspection Survey Assigned')
                    .reduce((sum, d) => sum + (d.escrowTotalUSD || d.claimedAmountUSD), 0)
                )}
              </div>
              <span className="text-[11px] text-slate-500">
                {language === 'so' ? 'Waxaa ilaalinaya Khasnadda Dhexe' : 'Protected inside Central Escrow Vault'}
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-semibold text-slate-500 block">
                {language === 'so' ? 'Wadarta Lacagta Laguu Celiyay' : 'Total Refunds Executed'}
              </span>
              <div className="text-2xl font-black text-emerald-600 tabular-nums">
                {formatPrice(
                  escrowDisputes
                    .filter((d) => d.status === 'Refund Approved')
                    .reduce((sum, d) => sum + (d.refundedToBuyerUSD || 0), 0)
                )}
              </div>
              <span className="text-[11px] text-slate-500">
                {language === 'so' ? 'Celin buuxda & qayb ah oo la ansixiyay' : 'Partial & full admin refunds remitted'}
              </span>
            </div>
          </div>

          {/* Two-Column Dispute Resolution Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Submit New Dispute with Photo & Video Evidence */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <div className="border-b border-slate-100 pb-4 space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-red-700">
                  <ShieldAlert className="w-4 h-4" />
                  <span>{language === 'so' ? 'Foomka Cabashada & Cadeymaha' : 'Contest an Order'}</span>
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  {language === 'so' ? 'Gudbi Dacwad, Sawirro & Muuqaallo' : 'Submit Evidence for Refund Review'}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {language === 'so'
                    ? 'Dooro dalabka aad cabashada ka qabto, soo geli sawirrada ama muuqaallada video-ga ah si Maamuluhu kuugu celiyo lacagta oo dhan ama qayb ka mid ah.'
                    : 'Select a contested order and upload photos or videos. Platform Admin can execute a partial or full refund directly from the escrowed payment.'}
                </p>
              </div>

              {contestableItems.length === 0 ? (
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-500">
                  {language === 'so'
                    ? 'Ma jiraan dalabaad ama qaansheegyo Escrow ah oo hadda furan.'
                    : 'No escrowed orders available to contest right now.'}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!activeContestTarget) return;
                    if (!formDisputeNotes.trim()) {
                      setFormValidationError(
                        language === 'so'
                          ? 'Fadlan qor faahfaahinta dhibaatada ama waxyeellada soo gaartay dalabka.'
                          : 'Please enter detailed notes describing the issue with the order.'
                      );
                      return;
                    }
                    if (formEvidenceMedia.length === 0) {
                      setFormValidationError(
                        language === 'so'
                          ? 'Fadlan soo geli ugu yaraan hal sawir ama muuqaal video ah oo caddeyn ah.'
                          : 'Please upload at least one photo, video, or inspection document as evidence.'
                      );
                      return;
                    }

                    setFormValidationError(null);
                    const finalClaim =
                      formClaimScope === 'full'
                        ? activeContestTarget.escrowAmountUSD
                        : Math.min(activeContestTarget.escrowAmountUSD, Math.max(1, formClaimAmount));

                    submitBuyerDispute({
                      orderId: activeContestTarget.orderId,
                      paymentRequestId: activeContestTarget.paymentRequestId,
                      itemTitle: activeContestTarget.itemTitle,
                      buyerName: currentUser.name,
                      buyerCompany: currentUser.companyName,
                      buyerEmail: currentUser.email,
                      supplierId: activeContestTarget.supplierId,
                      supplierName: activeContestTarget.supplierName,
                      reason: formDisputeReason,
                      reasonSo: formDisputeReason,
                      escrowTotalUSD: activeContestTarget.escrowAmountUSD,
                      claimedAmountUSD: finalClaim,
                      evidenceNotes: formDisputeNotes.trim(),
                      evidenceDocuments: formEvidenceMedia.map((m) => m.name),
                      evidenceMedia: formEvidenceMedia,
                    });

                    setFormDisputeNotes('');
                    setFormEvidenceMedia([]);
                  }}
                  className="space-y-4 text-xs"
                >
                  {/* Select Order / Escrowed Invoice */}
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-900 block">
                      {language === 'so' ? '1. Dooro Dalabka / Kunteenarka *' : '1. Select Order to Contest *'}
                    </label>
                    <select
                      value={activeContestTarget?.key || ''}
                      onChange={(e) => {
                        setSelectedContestTargetKey(e.target.value);
                        const nextTarget = contestableItems.find((c) => c.key === e.target.value);
                        if (nextTarget) {
                          setFormClaimAmount(Math.round(nextTarget.escrowAmountUSD * 0.5));
                        }
                      }}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:outline-none focus:border-amber-500"
                    >
                      {contestableItems.map((item) => (
                        <option key={item.key} value={item.key}>
                          {item.label} ({formatPrice(item.escrowAmountUSD)})
                        </option>
                      ))}
                    </select>
                    {activeContestTarget && (
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 tabular-nums">
                        <span>{activeContestTarget.port}</span>
                        <span className="font-bold text-slate-900">
                          {language === 'so' ? 'Escrow:' : 'Escrowed:'} {formatPrice(activeContestTarget.escrowAmountUSD)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Reason */}
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-900 block">
                      {language === 'so' ? '2. Sababta Cabashada *' : '2. Dispute Reason *'}
                    </label>
                    <select
                      value={formDisputeReason}
                      onChange={(e) => setFormDisputeReason(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-medium focus:outline-none focus:border-amber-500"
                    >
                      <option value="Damaged goods / Broken ISO 17712 container seal">
                        {language === 'so' ? 'Alaab jajaban ama shaabad la furay (Damaged / Broken Seal)' : 'Damaged goods / Broken ISO 17712 container seal'}
                      </option>
                      <option value="Quality & specification mismatch vs verified sample">
                        {language === 'so' ? 'Tayada alaabta oo ka duwan heshiiskii (Quality Mismatch)' : 'Quality & specification mismatch vs verified sample'}
                      </option>
                      <option value="Missing units / Short-shipped container quantity">
                        {language === 'so' ? 'Tirada alaabta oo dhiman (Short-Shipped Quantity)' : 'Missing units / Short-shipped container quantity'}
                      </option>
                      <option value="Non-delivery / Supplier fraud or severe breach">
                        {language === 'so' ? 'Alaab aan soo gaarin / Xatooyo ama khayaano' : 'Non-delivery / Supplier fraud or severe breach'}
                      </option>
                    </select>
                  </div>

                  {/* Refund Scope (Partial or Full) */}
                  {activeContestTarget && (
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">
                          {language === 'so' ? '3. Lacagta La Dalbanayo' : '3. Requested Refund'}
                        </span>
                        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                          <button
                            type="button"
                            onClick={() => setFormClaimScope('partial')}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              formClaimScope === 'partial' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                            }`}
                          >
                            {language === 'so' ? 'Qayb (Partial)' : 'Partial'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormClaimScope('full');
                              setFormClaimAmount(activeContestTarget.escrowAmountUSD);
                            }}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              formClaimScope === 'full' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                            }`}
                          >
                            {language === 'so' ? 'Dhammaan (Full)' : 'Full (100%)'}
                          </button>
                        </div>
                      </div>

                      {formClaimScope === 'partial' ? (
                        <div className="space-y-2">
                          <div className="relative">
                            <span className="absolute left-3 top-2 text-slate-400 font-bold">$</span>
                            <input
                              type="number"
                              min={1}
                              max={activeContestTarget.escrowAmountUSD}
                              value={formClaimAmount}
                              onChange={(e) => setFormClaimAmount(Number(e.target.value))}
                              className="w-full pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-bold tabular-nums focus:outline-none focus:border-amber-500"
                            />
                          </div>
                          <div className="flex items-center gap-1.5">
                            {[25, 50, 75].map((pct) => (
                              <button
                                key={pct}
                                type="button"
                                onClick={() => setFormClaimAmount(Math.round((activeContestTarget.escrowAmountUSD * pct) / 100))}
                                className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-md text-[11px] font-semibold text-slate-700 tabular-nums cursor-pointer"
                              >
                                {pct}%
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs font-bold text-slate-900 tabular-nums">
                          {language === 'so' ? 'Dalabka Buuxa (100%):' : 'Full Escrow Claim:'}{' '}
                          <span className="text-amber-700">{formatPrice(activeContestTarget.escrowAmountUSD)}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Statement */}
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-900 block">
                      {language === 'so' ? '4. Faahfaahinta Cabashada *' : '4. Detailed Statement *'}
                    </label>
                    <textarea
                      rows={3}
                      value={formDisputeNotes}
                      onChange={(e) => setFormDisputeNotes(e.target.value)}
                      placeholder={
                        language === 'so'
                          ? 'Sharax waxa ka khaldamay alaabta, tirada waxyeelloobay, iyo wixii sawirrada/muuqaalka ka muuqda...'
                          : 'Describe the damaged items, missing quantity, or seal breach shown in your photos/videos...'
                      }
                      className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Real Photo & Video Evidence Uploader + Dedicated Modal Trigger */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-600">
                        {language === 'so'
                          ? 'Ku lifaaq sawirro & clips halkan ama fur foomka gaarka ah:'
                          : 'Attach images/clips inline or use the dedicated upload modal:'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEvidenceUploadModal({ mode: 'draft' })}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <UploadCloud className="w-3.5 h-3.5 text-amber-400" />
                        <span>{language === 'so' ? 'Fur Modal-ka Cadeymaha' : 'Open Evidence Upload Modal'}</span>
                      </button>
                    </div>
                    <DisputeEvidenceUploader
                      language={language}
                      items={formEvidenceMedia}
                      onChange={setFormEvidenceMedia}
                    />
                  </div>

                  {formValidationError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold">
                      {formValidationError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>
                      {language === 'so'
                        ? 'Gudbi Dacwadda & Haki Lacagta Escrow'
                        : 'Submit Dispute & Freeze Escrowed Funds'}
                    </span>
                  </button>
                </form>
              )}
            </div>

            {/* Right: Submitted Disputes & Admin Refund Decisions */}
            <div className="lg:col-span-7 space-y-4">
              {/* Filter Bar */}
              <div className="bg-white p-3 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
                  {(['all', 'Pending Review', 'Inspection Survey Assigned', 'Refund Approved', 'Rejected'] as const).map((statusKey) => (
                    <button
                      key={statusKey}
                      type="button"
                      onClick={() => setDisputeFilter(statusKey)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        disputeFilter === statusKey
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {statusKey === 'all'
                        ? (language === 'so' ? 'Dhammaan' : 'All Disputes')
                        : statusKey}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs text-slate-500 font-mono tabular-nums px-2">
                    {escrowDisputes.filter((d) => disputeFilter === 'all' || d.status === disputeFilter).length}{' '}
                    {language === 'so' ? 'kiis' : 'cases'}
                  </span>
                  {escrowDisputes.some(
                    (d) => d.status === 'Pending Review' || d.status === 'Inspection Survey Assigned'
                  ) && (
                    <button
                      type="button"
                      onClick={() => setEvidenceUploadModal({ mode: 'attach' })}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <UploadCloud className="w-3.5 h-3.5 text-amber-400" />
                      <span>{language === 'so' ? 'Soo Geli Cadeymo' : 'Evidence Upload'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Disputes List */}
              {escrowDisputes.filter((d) => disputeFilter === 'all' || d.status === disputeFilter).length === 0 ? (
                <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center space-y-2">
                  <ShieldCheck className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="font-bold text-slate-900 text-sm">
                    {language === 'so' ? 'Ma jiraan cabashooyin qaybtan ku jira' : 'No Disputes in This Category'}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {language === 'so'
                      ? 'Isticmaal foomka dhinaca bidix si aad u gudbiso cabasho wadata sawirro ama muuqaallo.'
                      : 'Use the form on the left to submit photo or video evidence for any contested order.'}
                  </p>
                </div>
              ) : (
                escrowDisputes
                  .filter((d) => disputeFilter === 'all' || d.status === disputeFilter)
                  .map((disp) => {
                    const escrowTotal = disp.escrowTotalUSD || disp.claimedAmountUSD;
                    return (
                      <div
                        key={disp.id}
                        className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4"
                      >
                        {/* Top Metadata Row (Clean Unboxed Separators) */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 pb-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums flex-wrap">
                              <span className="font-bold text-slate-900">{disp.id}</span>
                              <span aria-hidden="true">·</span>
                              <span>{disp.orderId || disp.paymentRequestId || 'CONSIGNMENT'}</span>
                              <span aria-hidden="true">·</span>
                              <span>{disp.createdAt}</span>
                            </div>
                            <h4 className="text-sm sm:text-base font-bold text-slate-900">{disp.itemTitle}</h4>
                            <p className="text-xs text-slate-600">
                              {language === 'so' ? 'Shirkadda:' : 'Supplier:'}{' '}
                              <span className="font-semibold text-slate-900">{disp.supplierName}</span>
                            </p>
                          </div>

                          {/* Status Indicator (Color + Icon + Text) */}
                          <div className="flex items-center gap-1.5 text-xs font-bold shrink-0">
                            {disp.status === 'Pending Review' && (
                              <span className="text-amber-700 flex items-center gap-1.5">
                                <Clock className="w-4 h-4" />
                                <span>{language === 'so' ? 'Sugaya Go\'aanka Maamulka' : 'Pending Admin Review'}</span>
                              </span>
                            )}
                            {disp.status === 'Inspection Survey Assigned' && (
                              <span className="text-blue-700 flex items-center gap-1.5">
                                <ShieldAlert className="w-4 h-4" />
                                <span>{language === 'so' ? 'Kormeer SGS la Diray' : 'Port Survey Assigned'}</span>
                              </span>
                            )}
                            {disp.status === 'Refund Approved' && (
                              <span className="text-emerald-700 flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>
                                  {disp.refundType === 'partial'
                                    ? (language === 'so' ? 'Celin Qayb ah (Partial Refund)' : 'Partial Refund Approved')
                                    : (language === 'so' ? 'Celin Buuxda (Full Refund)' : 'Full Refund Approved')}
                                </span>
                              </span>
                            )}
                            {disp.status === 'Rejected' && (
                              <span className="text-red-700 flex items-center gap-1.5">
                                <X className="w-4 h-4" />
                                <span>{language === 'so' ? 'Cabashada La Diiday' : 'Dispute Rejected'}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Financial Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs tabular-nums">
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                              {language === 'so' ? 'Lacagta Escrow' : 'Escrowed Total'}
                            </span>
                            <span className="font-bold text-slate-900 text-sm">{formatPrice(escrowTotal)}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                              {language === 'so' ? 'La Codsaday' : 'Buyer Claim'}
                            </span>
                            <span className="font-bold text-amber-700 text-sm">{formatPrice(disp.claimedAmountUSD)}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                              {language === 'so' ? 'La Celiyay' : 'Refunded Net'}
                            </span>
                            <span className="font-bold text-emerald-700 text-sm">
                              {disp.status === 'Refund Approved'
                                ? formatPrice(disp.refundedToBuyerUSD || 0)
                                : '—'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                              {language === 'so' ? 'Khidmad la Reebay' : 'Fee Retained'}
                            </span>
                            <span className="font-bold text-slate-700 text-sm">
                              {disp.status === 'Refund Approved'
                                ? formatPrice(disp.retainedTransactionFeeUSD || 0)
                                : '—'}
                            </span>
                          </div>
                        </div>

                        {/* Reason & Buyer Statement */}
                        <div className="space-y-1 text-xs">
                          <div className="font-bold text-slate-900">
                            {language === 'so' ? 'Sababta:' : 'Reason:'} {disp.reason}
                          </div>
                          <p className="text-slate-600 leading-relaxed">"{disp.evidenceNotes}"</p>
                        </div>

                        {/* Photo & Video Evidence Gallery */}
                        <DisputeEvidenceGallery
                          language={language}
                          evidenceMedia={disp.evidenceMedia}
                          evidenceDocuments={disp.evidenceDocuments}
                          compact
                        />

                        {(disp.status === 'Pending Review' ||
                          disp.status === 'Inspection Survey Assigned') && (
                          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] text-slate-500">
                              {language === 'so'
                                ? 'Ma haysaa sawirro ama muuqaal gaaban (clip) oo dheeraad ah oo Maamuluhu eego?'
                                : 'Have additional images or short clips for the Admin reviewer?'}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setEvidenceUploadModal({
                                  mode: 'attach',
                                  disputeId: disp.id,
                                })
                              }
                              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <UploadCloud className="w-3.5 h-3.5 text-amber-400" />
                              <span>
                                {language === 'so'
                                  ? 'Soo Geli Sawirro / Clips'
                                  : 'Upload Evidence'}
                              </span>
                            </button>
                          </div>
                        )}

                        {/* Resolution Notes */}
                        {disp.resolutionNotes && (
                          <div
                            className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                              disp.status === 'Refund Approved'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                                : disp.status === 'Rejected'
                                ? 'bg-red-50 border-red-200 text-red-900'
                                : 'bg-blue-50 border-blue-200 text-blue-950'
                            }`}
                          >
                            <div className="font-bold flex items-center justify-between gap-2">
                              <span>
                                {language === 'so' ? 'Go\'aanka Maamulka:' : 'Admin Arbitration Decision:'}
                              </span>
                              {disp.resolvedAt && (
                                <span className="font-mono text-[10px] tabular-nums opacity-75">
                                  {disp.resolvedAt}
                                </span>
                              )}
                            </div>
                            <p className="leading-relaxed">{disp.resolutionNotes}</p>
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Invoices & Payment Requests (Pending Escrow Custody) */}
      {portalTab === 'invoices' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Central Bank Escrow Protocol Banner */}
          <div className="p-5 bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 text-white rounded-3xl border border-emerald-500/40 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center font-bold shrink-0 shadow-lg">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-black text-sm sm:text-base text-white">
                    {language === 'so'
                      ? 'Nidaamka Dammaanadda Lacag-Bixinta (Central Bank Custodial Escrow)'
                      : 'Central Bank Custodial Escrow & Buyer Protection'}
                  </h4>
                  <p className="text-xs text-emerald-300">
                    {language === 'so'
                      ? 'Lacagahaagu kuma dhacayaan gacanta warshadda ilaa aad kunteenarka ka hubiso dekedda Soomaaliya.'
                      : 'Funds remain impounded in pending escrow custody until destination port arrival & your acceptance.'}
                  </p>
                </div>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-full font-bold uppercase tracking-wider hidden sm:inline">
                Zero Risk Protocol
              </span>
            </div>

            <div className="p-3 bg-emerald-900/30 rounded-2xl border border-emerald-500/20 text-xs text-emerald-200 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                {language === 'so'
                  ? 'Marka aad bixiso foomka lacagta, lacagtu waxay galaysaa "Pending Escrow". Warshaddu ma taaban karto ilaa aad adigu xaqiijiso shaabadda SGS iyo imaatinka xamuulka. Haddii shirkaddu xatooyo ama khayaano samayso, Maamulaha Sare (Abdishakur Abdi) ayaa si degdeg ah lacagta kuugu soo celinaya!'
                  : 'Upon payment, funds enter "Pending Escrow". The vendor cannot withdraw until you verify the SGS bolt seal at the port. In case of theft or breach, platform owner Abdishakur Abdi automatically executes a full refund.'}
              </span>
            </div>
          </div>

          {/* Invoices List */}
          <div className="space-y-4">
            {paymentRequests.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
                {language === 'so' ? 'Wax foomam lacag-bixin ah laguu soo ma dirin.' : 'No invoices or payment requests received.'}
              </div>
            ) : (
              paymentRequests.map((req) => {
                const isPending = req.status === 'pending_escrow';
                const isIssued = req.status === 'issued';
                const isArrived = req.status === 'arrived_at_port';
                const isReleased = req.status === 'released_to_supplier';
                const isFrozen = req.escrowFrozen;

                return (
                  <div
                    key={req.id}
                    className={`bg-white rounded-2xl border p-5 shadow-xs transition-all space-y-4 ${
                      isFrozen
                        ? 'border-red-300 bg-red-50/20 ring-1 ring-red-400/30'
                        : isPending
                        ? 'border-emerald-300 bg-emerald-50/15'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-black text-slate-900 text-sm">
                            {req.invoiceNumber}
                          </span>
                          <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold">
                            {req.incoterm}
                          </span>

                          {/* Status Badge */}
                          {isIssued && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                              {language === 'so' ? 'Foomka Lacagta waa Diyaar (Awaiting Payment)' : 'Awaiting Payment'}
                            </span>
                          )}
                          {isPending && !isFrozen && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1">
                              <Lock className="w-3 h-3 text-emerald-600" />
                              {language === 'so' ? '🔐 PENDING ESCROW CUSTODY (LACAGTA WAA LA DAMMAANAD-QAADAY)' : '🔐 IN CUSTODIAL PENDING ESCROW'}
                            </span>
                          )}
                          {isArrived && !isFrozen && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-100 text-cyan-900 border border-cyan-300 flex items-center gap-1">
                              <Ship className="w-3 h-3 text-cyan-700" />
                              {language === 'so' ? '⚓ KUNTEENARKU WUXUU SOO GAARAY DEKEDDA' : '⚓ VESSEL ARRIVED AT PORT'}
                            </span>
                          )}
                          {isReleased && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              {language === 'so' ? '✓ Lacagta Waa La Fasaxay' : '✓ Escrow Disbursed'}
                            </span>
                          )}
                          {isFrozen && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-red-600 text-white border border-red-700 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              {language === 'so' ? '⚠️ ESCROW FROZEN: XATOOYO DARTED' : '⚠️ ESCROW FROZEN FOR FRAUD'}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500 block mt-0.5">
                          Beneficiary: <strong className="text-slate-800">{req.supplierName}</strong> ({req.supplierCountry || 'Global Port'})
                        </span>
                      </div>

                      <div className="sm:text-right">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Total CIF Amount
                        </span>
                        <span className="text-lg font-black text-amber-600 tabular-nums">
                          {formatPrice(req.totalUSD)}
                        </span>
                      </div>
                    </div>

                    {/* Consignment Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Cargo Specification:</span>
                        <strong className="text-slate-900 block truncate">{req.itemTitle}</strong>
                        <span className="text-[10px] text-slate-500">{req.containerOrQty}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Destination Seaport:</span>
                        <strong className="text-slate-900 block">{req.destinationPort}</strong>
                        <span className="text-[10px] text-cyan-700 font-medium">Somalia Customs Corridor</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Escrow Vault Code:</span>
                        <strong className="font-mono text-amber-600 block">
                          {req.escrowVaultCode || 'Pending Payment'}
                        </strong>
                        <span className="text-[10px] text-slate-500">
                          {req.paymentMethod ? req.paymentMethod.slice(0, 24) + '...' : 'Global Payment Methods'}
                        </span>
                      </div>
                    </div>

                    {/* Escrow Status Message & Action */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
                      {isIssued && (
                        <>
                          <div className="text-xs text-slate-600">
                            {language === 'so'
                              ? 'Warshaddu waxay kuu soo dirtay foomka lacag-bixinta. Fadlan ku bixi hab ammaan ah oo escrow ku jirta.'
                              : 'Supplier issued proforma payment form. Proceed with 100% secured escrow payment.'}
                          </div>
                          <button
                            type="button"
                            onClick={() => openSecurePaymentForInvoice(req)}
                            className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center gap-2 transition-all shrink-0"
                          >
                            <CreditCard className="w-4 h-4 text-slate-950" />
                            <span>{language === 'so' ? 'Bixi Lacagta (Secure Escrow)' : 'Pay via Secure Escrow'}</span>
                          </button>
                        </>
                      )}

                      {/* Pending Escrow Status & 14-day Countdown SLA */}
                      {(isPending || isArrived) && !isFrozen && req.status !== 'disputed' && req.status !== 'refunded' && (
                        <div className="w-full space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                            <div className="text-xs text-emerald-950 space-y-1">
                              <span className="font-bold flex items-center gap-1.5 text-emerald-900">
                                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                <span>
                                  {language === 'so'
                                    ? 'Lacagtu waxay ku jirtaa Khasnadda Dammaanadda (Pending Escrow)'
                                    : 'Funds Protected in Pending Escrow Vault'}
                                </span>
                              </span>
                              <p className="text-[11px] text-slate-600">
                                {language === 'so'
                                  ? 'Lacagtu waxay dhex taallaa website-ka Suuqa mana bixi karto ilaa aad adigu fasaxdo ama uu dhaco waqtiga heshiiska (14 maalmood).'
                                  : 'Funds are securely locked in website escrow until you authorize release or the 14-day SLA expires.'}
                              </p>
                            </div>

                            <div className="text-right shrink-0 bg-white px-3 py-1.5 rounded-lg border border-emerald-200">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                                {language === 'so' ? 'Waqtiga Lagu Heshiiyay' : 'Agreed Delivery SLA'}
                              </span>
                              <span className="font-mono text-xs font-black text-amber-700 flex items-center gap-1 justify-end">
                                <Clock className="w-3.5 h-3.5 text-amber-600" />
                                <span>
                                  {req.agreedReleaseDeadline
                                    ? new Date(req.agreedReleaseDeadline).toLocaleDateString()
                                    : '14 Maalmood'}
                                </span>
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5">
                            <button
                              type="button"
                              onClick={() => buyerApproveAndReleaseEscrow(req.id, false)}
                              className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>
                                {language === 'so'
                                  ? '✓ Anigaa Fasaxay Lacagta (Release to Supplier)'
                                  : '✓ Authorize & Release Escrow'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                openModalForDispute({
                                  paymentRequestId: req.id,
                                  itemTitle: req.itemTitle,
                                  amount: req.totalUSD,
                                  supplierName: req.supplierName,
                                  supplierId: req.supplierId,
                                })
                              }
                              className="w-full sm:w-auto px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Camera className="w-4 h-4 text-red-600" />
                              <span>
                                {language === 'so'
                                  ? 'Gudbi Cabasho & Cadeymo'
                                  : 'File Dispute & Upload Evidence'}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Disputed State */}
                      {(req.status === 'disputed' || req.disputeStatus === 'pending') && (
                        <div className="w-full p-3.5 bg-amber-50 rounded-xl border border-amber-300 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                            <div>
                              <strong className="block text-amber-900 font-bold">
                                {language === 'so'
                                  ? 'Cabasho ayaa Furan (Dispute Under Review by Abdishakur Abdi)'
                                  : 'Dispute Under Review by Platform Owner'}
                              </strong>
                              <p className="text-[11px] text-amber-800 mt-0.5">
                                {language === 'so'
                                  ? `Cadeymahaaga waxaa hubinaya Maamulaha Sare. Lacagta $${req.totalUSD.toLocaleString()} waa la xanibay.`
                                  : `Evidence submitted. Escrow funds ($${req.totalUSD.toLocaleString()}) frozen pending review.`}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
                            <button
                              type="button"
                              onClick={() =>
                                setEvidenceUploadModal({
                                  mode: 'attach',
                                  disputeId: req.disputeId,
                                })
                              }
                              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <UploadCloud className="w-3.5 h-3.5 text-amber-400" />
                              <span>{language === 'so' ? 'Ku Dar Cadeymo' : 'Upload Evidence'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setPortalTab('disputes')}
                              className="font-mono text-xs font-bold bg-amber-200 hover:bg-amber-300 text-amber-900 px-3 py-1.5 rounded-lg cursor-pointer whitespace-nowrap"
                            >
                              {req.disputeId || 'View Dispute'}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Refunded / Partially Refunded State */}
                      {(req.status === 'refunded' || req.status === 'partially_refunded' || req.disputeStatus === 'refunded' || req.disputeStatus === 'partially_refunded') && (
                        <div className="w-full p-3.5 bg-emerald-50 rounded-xl border border-emerald-300 text-xs text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                            <div>
                              <strong className="block text-emerald-900 font-bold">
                                {req.status === 'partially_refunded' || req.disputeStatus === 'partially_refunded'
                                  ? (language === 'so' ? 'Celin Qayb ah Waa Laguu Soo Diray (Partial Refund)' : 'Partial Escrow Refund Remitted')
                                  : (language === 'so' ? 'Lacagtii Waa Laguugu Soo Celiyay (Full Refund Approved)' : 'Full Escrow Refund Remitted to Buyer')}
                              </strong>
                              <p className="text-[11px] text-emerald-800 mt-0.5 tabular-nums">
                                {language === 'so'
                                  ? `Waxaa laguu celiyay $${(req.refundedAmountUSD || req.totalUSD * 0.975).toLocaleString()} (Khidmad la reebay: $${(req.retainedFeeUSD || 0).toLocaleString()}).`
                                  : `Refund remitted: $${(req.refundedAmountUSD || req.totalUSD * 0.975).toLocaleString()} (Platform fee retained: $${(req.retainedFeeUSD || 0).toLocaleString()}).`}
                              </p>
                            </div>
                          </div>
                          <span className="font-extrabold text-emerald-700 bg-white px-3 py-1.5 rounded-lg border border-emerald-200 text-sm tabular-nums">
                            {formatPrice(req.refundedAmountUSD || req.totalUSD * 0.975)}
                          </span>
                        </div>
                      )}

                      {isFrozen && (
                        <div className="p-3 bg-red-100 rounded-xl text-xs text-red-900 w-full flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                          <span>
                            {req.escrowFreezeReason || 'Lacagaha shirkaddan waa la xayiray baaritaan xatooyo darteed.'}
                          </span>
                        </div>
                      )}

                      {isReleased && (
                        <div className="text-xs text-slate-500 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>
                            {language === 'so'
                              ? `Heshiiska kunteenarka waa la dhammaystiray. Lacagta waxaa loo fasaxay ${req.supplierName}.`
                              : `Consignment completed and settlement released to ${req.supplierName}.`}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
      {portalTab === 'auctions' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeBidsLots.map((lot) => (
              <div
                key={lot.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm flex items-start gap-4"
              >
                <img
                  src={lot.image}
                  alt={lot.title}
                  className="w-20 h-20 rounded-xl object-cover bg-slate-100 shrink-0"
                />
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {lot.containerSize}
                    </span>
                    <span className="text-[10px] font-bold text-red-600 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{lot.secondsRemaining}s</span>
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-xs truncate">{lot.title}</h4>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase">Current High Bid</span>
                      <span className="font-black text-slate-900 tabular-nums">{formatPrice(lot.currentBidUSD)}</span>
                    </div>

                    <button
                      onClick={() => setSelectedAuction(lot)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Gavel className="w-3 h-3 text-amber-400" />
                      <span>{language === 'so' ? 'Gali Dalab' : 'Bid / View'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: RFQs */}
      {portalTab === 'rfqs' && (
        <div className="space-y-3">
          {rfqList.map((rfq) => (
            <div
              key={rfq.id}
              className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-slate-400">RFQ #{rfq.id}</span>
                <h4 className="font-bold text-slate-900 text-sm">{rfq.productRequested}</h4>
                <div className="text-xs text-slate-500 flex items-center gap-3">
                  <span>Tirada: <strong className="text-slate-800">{rfq.quantity.toLocaleString()} units</strong></span>
                  <span>·</span>
                  <span>Target: <strong className="text-slate-800">{formatPrice(rfq.targetPricePerUnitUSD)}/unit</strong></span>
                  <span>·</span>
                  <span className="text-emerald-700 font-semibold">{rfq.destinationPort}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block uppercase font-semibold">Factory Quotes</span>
                  <span className="text-sm font-black text-amber-600">{rfq.quotesReceived} Quotes Ready</span>
                </div>
                <button
                  onClick={() => setActiveTab('rfq')}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl transition-colors"
                >
                  {language === 'so' ? 'Eeg Qiimeynta' : 'View Quotes'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Verified KYC */}
      {portalTab === 'kyc' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {language === 'so' ? 'Shahaadada Ganacsiga ee Somali Chamber of Commerce' : 'Somali Chamber of Commerce Verified Importer'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Government Tax Identification & Port Clearance Authorization
              </p>
            </div>
            <div className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>KYC Level-3 Verified</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Consignee Tax Identification (TIN)</span>
              <span className="font-mono font-bold text-slate-900 text-sm block">{currentUser.taxNumber || 'SO-TIN-892104-MOG'}</span>
              <span className="text-[10px] text-emerald-600">Federal Ministry of Finance Verified</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Mogadishu MPA Port Importer Code</span>
              <span className="font-mono font-bold text-slate-900 text-sm block">MPA-IMP-9021-VIP</span>
              <span className="text-[10px] text-emerald-600">Direct Gate Handover Authorized</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Trade Assurance Credit Limit</span>
              <span className="font-bold text-amber-600 text-sm block">$500,000 USD Escrow Cap</span>
              <span className="text-[10px] text-slate-500">Tier-1 Guaranteed Importer</span>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Escrow Dispute & Refund Claim with Photo/Video Evidence Upload */}
      {disputeModalTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            {/* Header */}
            <div className="bg-slate-900 text-white p-6 border-b border-slate-800 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    {language === 'so'
                      ? 'Gudbi Cabasho & Cadeymo (Sawirro / Video)'
                      : 'Dispute Resolution & Evidence Submission'}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {language === 'so'
                      ? 'Soo geli sawirro ama muuqaallo si Maamuluhu u fuliyo celin buuxda ama qayb ah.'
                      : 'Upload photo/video evidence so Admin can issue a partial or full refund from escrow.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDisputeModalTarget(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Contested Cargo & Financial Breakdown Box */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      {language === 'so' ? 'Badeecada / Kunteenarka' : 'Contested Order'}
                    </span>
                    <h4 className="font-extrabold text-slate-900 text-sm">{disputeModalTarget.itemTitle}</h4>
                    <span className="text-xs text-slate-500">
                      Supplier: <strong className="text-slate-800">{disputeModalTarget.supplierName}</strong>
                    </span>
                  </div>
                  <div className="sm:text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      {language === 'so' ? 'Lacagta Escrow-ga ku Jirta' : 'Escrowed Payment'}
                    </span>
                    <span className="font-black text-amber-600 text-lg tabular-nums">
                      {formatPrice(disputeModalTarget.amount)}
                    </span>
                  </div>
                </div>

                {/* Partial vs Full Claim Scope */}
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-800">
                      {language === 'so' ? 'Xaddiga Celinta La Codsaday:' : 'Requested Refund Scope:'}
                    </span>
                    <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setModalClaimScope('partial')}
                        className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          modalClaimScope === 'partial' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                        }`}
                      >
                        {language === 'so' ? 'Celin Qayb ah (Partial)' : 'Partial Claim'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setModalClaimScope('full');
                          setModalClaimAmount(disputeModalTarget.amount);
                        }}
                        className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          modalClaimScope === 'full' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                        }`}
                      >
                        {language === 'so' ? 'Celin Buuxda (Full 100%)' : 'Full (100%)'}
                      </button>
                    </div>
                  </div>

                  {modalClaimScope === 'partial' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative flex-1 min-w-[160px]">
                        <span className="absolute left-3 top-2 text-slate-400 font-bold">$</span>
                        <input
                          type="number"
                          min={1}
                          max={disputeModalTarget.amount}
                          value={modalClaimAmount}
                          onChange={(e) => setModalClaimAmount(Number(e.target.value))}
                          className="w-full pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-bold tabular-nums focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      {[25, 50, 75].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setModalClaimAmount(Math.round((disputeModalTarget.amount * pct) / 100))}
                          className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 tabular-nums cursor-pointer"
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Form: Select Reason */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 block">
                  {language === 'so' ? 'Sababta Cabashada (Dispute Reason):' : 'Select Claim Reason:'}
                </label>
                <select
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-amber-500"
                >
                  <option value="Alaab jajaban ama aan waafaqsanayn shaabadda SGS">
                    Alaab jajaban ama aan waafaqsanayn shaabadda SGS (Damaged goods / Broken SGS seal)
                  </option>
                  <option value="Shirkadda oo xatooyo sameysay ama alaabtii aan soo dirin">
                    Shirkadda oo xatooyo sameysay ama alaabtii aan soo dirin (Fraud / Non-delivery)
                  </option>
                  <option value="Kunteenarka oo qasaare weyn gaaray xilligii badda">
                    Kunteenarka oo qasaare weyn gaaray xilligii badda (Marine damage / Lost cargo)
                  </option>
                  <option value="Tayada alaabta oo ka duwan heshiiskii qandaraaska">
                    Tayada alaabta oo ka duwan heshiiskii qandaraaska (Quality discrepancy)
                  </option>
                  <option value="Waqtigii heshiiska oo dhacay iyadoon alaabtu soo gaarin">
                    Waqtigii heshiiska oo dhacay iyadoon alaabtu soo gaarin (Breach of Agreed Deadline)
                  </option>
                </select>
              </div>

              {/* Form: Detailed Explanation */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 block">
                  {language === 'so'
                    ? 'Faahfaahinta Cabashada & Xaqiiqda Dhacday:'
                    : 'Detailed Statement & Facts:'}
                </label>
                <textarea
                  rows={3}
                  value={disputeNotes}
                  onChange={(e) => setDisputeNotes(e.target.value)}
                  placeholder={
                    language === 'so'
                      ? 'Faahfaahi xaaladda kunteenarka markii uu soo gaaray dekedda, lambarka shaabadda ee jabtay, ama xatooyada dhacday...'
                      : 'Describe in detail the cargo state at destination port, seal tampering, or contractual breach...'
                  }
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Real Photo & Video Evidence Uploader */}
              <DisputeEvidenceUploader
                language={language}
                items={disputeEvidenceMedia}
                onChange={setDisputeEvidenceMedia}
              />
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDisputeModalTarget(null)}
                className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                {language === 'so' ? 'Ka Noqo' : 'Cancel'}
              </button>

              <button
                type="button"
                onClick={() => {
                  const claimedUSD =
                    modalClaimScope === 'full'
                      ? disputeModalTarget.amount
                      : Math.min(disputeModalTarget.amount, Math.max(1, modalClaimAmount));

                  submitBuyerDispute({
                    orderId: disputeModalTarget.orderId,
                    paymentRequestId: disputeModalTarget.paymentRequestId,
                    itemTitle: disputeModalTarget.itemTitle,
                    buyerName: currentUser.name,
                    buyerCompany: currentUser.companyName,
                    buyerEmail: currentUser.email,
                    supplierId: disputeModalTarget.supplierId,
                    supplierName: disputeModalTarget.supplierName,
                    reason: disputeReason,
                    reasonSo: disputeReason,
                    escrowTotalUSD: disputeModalTarget.amount,
                    claimedAmountUSD: claimedUSD,
                    evidenceNotes:
                      disputeNotes || 'Cadeymaha sawirrada/muuqaalka iyo shahaadada SGS waa lagu lifaaqay.',
                    evidenceDocuments: disputeEvidenceMedia.map((m) => m.name),
                    evidenceMedia: disputeEvidenceMedia,
                  });
                  setDisputeModalTarget(null);
                  setPortalTab('disputes');
                }}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm flex items-center gap-2 transition-all cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>
                  {language === 'so'
                    ? 'Xaqiiji & Gudbi Dacwadda'
                    : 'Submit Dispute & Freeze Escrow'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Evidence Upload Modal for Buyer Portal Dispute Flow */}
      {evidenceUploadModal && (
        <EvidenceUploadModal
          mode={evidenceUploadModal.mode}
          initialDisputeId={evidenceUploadModal.disputeId}
          draftOrderLabel={activeContestTarget?.label}
          draftItems={formEvidenceMedia}
          onSaveDraft={(items) => {
            setFormEvidenceMedia(items);
            setFormValidationError(null);
            showToast(
              language === 'so'
                ? `${items.length} fayl oo caddeyn ah ayaa lagu lifaaqay foomka cabashada.`
                : `${items.length} evidence file(s) attached to your dispute draft.`
            );
          }}
          onClose={() => setEvidenceUploadModal(null)}
        />
      )}
    </div>
  );
};
