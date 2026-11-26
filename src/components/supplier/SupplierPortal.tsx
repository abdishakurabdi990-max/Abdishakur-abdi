import React, { useState } from 'react';
import jsPDF from 'jspdf';
import { useMarketplace } from '../../context/MarketplaceContext';
import { WholesaleProduct, AuctionLot } from '../../types';
import {
  Building2,
  Boxes,
  Gavel,
  FileSpreadsheet,
  PlusCircle,
  ShieldCheck,
  Award,
  CheckCircle2,
  DollarSign,
  Truck,
  Ship,
  TrendingUp,
  FileText,
  BadgePercent,
  Clock,
  ArrowRight,
  Sparkles,
  X,
  Ban,
  Percent,
  Landmark,
  Check,
  Star,
  Zap,
  MessageSquare,
  FileDown,
  Send,
  Lock,
  CreditCard,
  ShieldAlert,
  BookOpen,
} from 'lucide-react';
import { downloadUserGuidePDF } from '../../utils/generateUserGuidePDF';
import { MARKETPLACE_CATEGORIES } from '../../data/categories';

export const SupplierPortal: React.FC = () => {
  const {
    language,
    formatPrice,
    currentUser,
    wholesaleProducts,
    auctionLots,
    rfqList,
    suppliersList,
    registerNewCompany,
    adminSettings,
    ownerAdminEmail,
    setIsCreateListingOpen,
    addNewWholesaleProduct,
    showToast,
    getSupplierTrustScore,
    openRatingModalForSupplier,
    supplierReviews,
    ordersList,
    setIsSupplierRegistrationOpen,
    paymentRequests,
    createPaymentRequest,
    openSecurePaymentForInvoice,
    confirmReceiptAndReleaseEscrow,
  } = useMarketplace();

  const [portalTab, setPortalTab] = useState<'inventory' | 'auctions' | 'rfqs' | 'negotiations' | 'audit' | 'trust' | 'invoices'>('inventory');
  const [isExporting, setIsExporting] = useState(false);
  const [showSupplierGuideBanner, setShowSupplierGuideBanner] = useState(true);

  // New Wholesale Product Quick Form state
  const [showAddProductModal, setShowAddProductModal] = useState(false);

  // Supplier Payment Request Dispatch Form state
  const [showCreatePaymentModal, setShowCreatePaymentModal] = useState(false);
  const [invBuyerName, setInvBuyerName] = useState('Axmed Cabdullaahi Cumar');
  const [invBuyerCompany, setInvBuyerCompany] = useState('Bakaara Commercial Importers Ltd');
  const [invBuyerEmail, setInvBuyerEmail] = useState('ahmed@mogadishutrading.so');
  const [invItemTitle, setInvItemTitle] = useState('2x 40ft HQ Containers - Premium Tier 1 Solar Panels & Inverters');
  const [invTotalUSD, setInvTotalUSD] = useState<number>(48500);
  const [invDestinationPort, setInvDestinationPort] = useState('Dekedda Weyn ee Muqdisho');
  const [invIncoterm, setInvIncoterm] = useState('CIF Mogadishu');
  const [invContainerOrQty, setInvContainerOrQty] = useState('2x 40ft HQ High-Cube Containers');
  const [invNotes, setInvNotes] = useState('Lacagtu waxay toos ugu jiri doontaa Pending Escrow ilaa shixnadu ay gaarayso dekedda.');
  const [newTitle, setNewTitle] = useState('');
  const [newTitleSo, setNewTitleSo] = useState('');
  const [newCategory, setNewCategory] = useState('Solar & Renewable Energy');
  const [newMoq, setNewMoq] = useState(100);
  const [newUnitPriceUSD, setNewUnitPriceUSD] = useState(180);
  const [newImage, setNewImage] = useState('https://images.unsplash.com/photo-1509391365360-2e959784a276?w=600&auto=format&fit=crop&q=80');

  // New Company Onboarding Modal for any vendor
  const [showRegisterCompanyModal, setShowRegisterCompanyModal] = useState(false);
  const [regCompanyName, setRegCompanyName] = useState('');
  const [regLocation, setRegLocation] = useState('');
  const [regCityCountry, setRegCityCountry] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regLicense, setRegLicense] = useState('');
  const [regTIN, setRegTIN] = useState('');

  // Find current supplier record in governance database
  const currentSupplierRecord = suppliersList.find(
    (s) =>
      (currentUser.email && s.contactEmail && s.contactEmail.toLowerCase() === currentUser.email.toLowerCase()) ||
      (currentUser.companyName && s.name.toLowerCase().includes(currentUser.companyName.toLowerCase().slice(0, 8))) ||
      s.id === 'sup-1'
  );
  const isClosed = currentSupplierRecord?.status === 'closed';
  const isSuspended = currentSupplierRecord?.status === 'suspended';
  const isBlacklisted = currentSupplierRecord?.status === 'blacklisted';

  const currentSupplierId = currentSupplierRecord?.id || 'sup-1';
  const activeTrustScore = getSupplierTrustScore(currentSupplierId);
  const myReviews = supplierReviews[currentSupplierId] || [];

  const myProducts = wholesaleProducts.filter(
    (p) => p.supplier.name.toLowerCase().includes('solar') || p.supplier.id === 'sup-1'
  );

  const myPaymentRequests = paymentRequests.filter(
    (pr) =>
      pr.supplierId === currentSupplierId ||
      pr.supplierName.toLowerCase().includes('solar') ||
      pr.supplierId === 'sup-1' ||
      currentSupplierRecord?.id === pr.supplierId
  );

  // Generate & Download Comprehensive Supplier Trade & Accounting Statement PDF
  const exportSupplierTradeAccountingPDF = () => {
    try {
      setIsExporting(true);
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;

      // Dark Banner Header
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
      doc.text('SUPPLIER TRADE & TAX ACCOUNTING STATEMENT', pageWidth - margin, 13, { align: 'right' });

      const dateStr = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      const docRef = `SB-ACC-SUP-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(203, 213, 225);
      doc.text(`Doc Ref: ${docRef}  |  Issue Date: ${dateStr}`, pageWidth - margin, 20, { align: 'right' });

      let y = 36;
      // Supplier / Factory Legal Profile Box
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, pageWidth - margin * 2, 25, 2, 2, 'FD');

      const supplierName = currentSupplierRecord?.name || currentUser.companyName || 'Al-Khaleej Solar Technologies FZE';
      const licenseNo = currentSupplierRecord?.businessLicenseNo || 'AE-JAFZA-2026-9041';
      const taxNo = currentSupplierRecord?.taxIdentificationNo || 'TIN-AE-984210';
      const location = currentSupplierRecord?.location || 'Jebel Ali Free Zone, Dubai, UAE';
      const contactEmail = currentSupplierRecord?.contactEmail || currentUser.email;

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('CERTIFIED VENDOR / FACTORY:', margin + 4, y + 6);
      doc.text('AUDIT & TRUST VERIFICATION:', margin + 98, y + 6);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(supplierName, margin + 4, y + 12);
      doc.setTextColor(217, 119, 6);
      doc.text(`Trust Score: ★ ${activeTrustScore.overallAverage.toFixed(2)} / 5.0 (${activeTrustScore.trustTier})`, margin + 98, y + 12);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`License No: ${licenseNo}  |  Tax ID: ${taxNo}`, margin + 4, y + 18);
      doc.text(`Hub / Port: ${location}  |  Email: ${contactEmail}`, margin + 98, y + 18);

      // 4 Financial Summary KPI Cards
      y = 66;
      const cardW = (pageWidth - margin * 2 - 9) / 4;

      // Card 1: Gross Sales Volume
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, cardW, 20, 2, 2, 'FD');
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('GROSS TRADE VOLUME', margin + 3, y + 6);
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(currentSupplierRecord?.totalTransactionsUSD || '$12,400,000+', margin + 3, y + 14);

      // Card 2: Platform Service Charge Rate
      const x2 = margin + cardW + 3;
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(x2, y, cardW, 20, 2, 2, 'FD');
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('PLATFORM SERVICE RATE', x2 + 3, y + 6);
      doc.setFontSize(10);
      doc.setTextColor(217, 119, 6);
      doc.text(`${adminSettings.platformFeePercent}% Fee`, x2 + 3, y + 14);

      // Card 3: Total Service Fees Paid
      const x3 = x2 + cardW + 3;
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(x3, y, cardW, 20, 2, 2, 'FD');
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('SERVICE FEES REMITTED', x3 + 3, y + 6);
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(formatPrice(currentSupplierRecord?.totalServiceFeesPaidUSD || 186000), x3 + 3, y + 14);

      // Card 4: Catalog & Lots
      const x4 = x3 + cardW + 3;
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(x4, y, cardW, 20, 2, 2, 'FD');
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('ACTIVE INVENTORY', x4 + 3, y + 6);
      doc.setFontSize(10);
      doc.setTextColor(5, 150, 105);
      doc.text(`${myProducts.length} Prods | ${auctionLots.length} Lots`, x4 + 3, y + 14);

      // Consignment Sales Ledger Table Title
      y = 93;
      doc.setFontSize(10.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Consignment Sales, Escrow Releases & Service Fee Deductions', margin, y);

      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Official accounting ledger showing gross sales, ${adminSettings.platformFeePercent}% platform service fee, and net escrow payouts`, margin, y + 4.5);

      // Table Header
      y += 8;
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, pageWidth - margin * 2, 7.5, 'F');
      doc.setFontSize(7);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);

      doc.text('ORDER REF', margin + 3, y + 5);
      doc.text('CARGO / LOT SPECIFICATION', margin + 26, y + 5);
      doc.text('DESTINATION PORT', margin + 92, y + 5);
      doc.text('GROSS (USD)', margin + 132, y + 5);
      doc.text(`FEE (${adminSettings.platformFeePercent}%)`, margin + 156, y + 5);
      doc.text('NET ESCROW', pageWidth - margin - 3, y + 5, { align: 'right' });

      y += 7.5;

      let totalGross = 0;
      let totalFees = 0;
      let totalNet = 0;

      ordersList.forEach((ord, index) => {
        const fee = Math.round(ord.totalUSD * (adminSettings.platformFeePercent / 100));
        const net = ord.totalUSD - fee;
        totalGross += ord.totalUSD;
        totalFees += fee;
        totalNet += net;

        if (index % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(margin, y, pageWidth - margin * 2, 16, 'F');
        }

        doc.setDrawColor(241, 245, 249);
        doc.line(margin, y + 16, pageWidth - margin, y + 16);

        // Order ID
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(ord.id, margin + 3, y + 5.5);

        doc.setFontSize(6.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(ord.orderType, margin + 3, y + 10.5);

        // Cargo
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        const splitTitle = doc.splitTextToSize(ord.title, 64);
        doc.text(splitTitle[0] || ord.title, margin + 26, y + 5.5);

        doc.setFontSize(6.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(`Qty: ${ord.containerOrQty} | B/L: ${ord.trackingNumber}`, margin + 26, y + 10.5);

        // Destination Port
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(51, 65, 85);
        doc.text(ord.destinationPort, margin + 92, y + 5.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(ord.vesselName, margin + 92, y + 10.5);

        // Gross
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(formatPrice(ord.totalUSD), margin + 132, y + 5.5);

        // Fee
        doc.setFontSize(7.5);
        doc.setTextColor(217, 119, 6);
        doc.text(`-${formatPrice(fee)}`, margin + 156, y + 5.5);

        // Net
        doc.setFontSize(7.5);
        doc.setTextColor(5, 150, 105);
        doc.text(formatPrice(net), pageWidth - margin - 3, y + 5.5, { align: 'right' });

        doc.setFontSize(6.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text('Escrow Verified', pageWidth - margin - 3, y + 10.5, { align: 'right' });

        y += 16;
      });

      // Totals Row
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, y, pageWidth - margin * 2, 7.5, 'FD');
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('TOTAL RECONCILED CONSIGNMENTS:', margin + 3, y + 5);
      doc.text(formatPrice(totalGross), margin + 132, y + 5);
      doc.setTextColor(217, 119, 6);
      doc.text(`-${formatPrice(totalFees)}`, margin + 156, y + 5);
      doc.setTextColor(5, 150, 105);
      doc.text(formatPrice(totalNet), pageWidth - margin - 3, y + 5, { align: 'right' });

      y += 12;

      // Active Catalog Inventory Snapshot
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Certified Wholesale Products & Stock Inventory', margin, y);

      y += 5;
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, pageWidth - margin * 2, 6.5, 'F');
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text('PRODUCT / LOT TITLE', margin + 3, y + 4.5);
      doc.text('CATEGORY', margin + 92, y + 4.5);
      doc.text('MOQ', margin + 132, y + 4.5);
      doc.text('UNIT PRICE', pageWidth - margin - 3, y + 4.5, { align: 'right' });

      y += 6.5;

      myProducts.slice(0, 3).forEach((p) => {
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        const sTitle = doc.splitTextToSize(p.title, 85);
        doc.text(sTitle[0] || p.title, margin + 3, y + 4.5);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(p.category, margin + 92, y + 4.5);
        doc.text(`${p.moq} ${p.unit}`, margin + 132, y + 4.5);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(217, 119, 6);
        doc.text(formatPrice(p.priceTiers[0].priceUSD), pageWidth - margin - 3, y + 4.5, { align: 'right' });

        doc.setDrawColor(241, 245, 249);
        doc.line(margin, y + 7, pageWidth - margin, y + 7);
        y += 7;
      });

      y += 4;

      // Official Audit & Tax Compliance Certificate
      doc.setFillColor(254, 243, 199);
      doc.setDrawColor(245, 158, 11);
      doc.roundedRect(margin, y, pageWidth - margin * 2, 26, 2, 2, 'FD');

      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(146, 64, 14);
      doc.text('OFFICIAL VENDOR TAX, TRADE COMMISSION & ESCROW COMPLIANCE CERTIFICATE', margin + 4, y + 6);

      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(120, 53, 15);
      doc.text(
        `1. Platform Commission & Service Charges: The automated ${adminSettings.platformFeePercent}% service charge is audited and credited to the Central Platform Administration Vault (Admin: ${ownerAdminEmail}).`,
        margin + 4,
        y + 11.5
      );
      doc.text(
        '2. Escrow Payout Authorization: Net vendor proceeds are remitted via SWIFT / Central Bank wire immediately following destination port inspection and B/L telex clearance.',
        margin + 4,
        y + 16.5
      );
      doc.text(
        '3. Corporate Accounting & Tax Validity: This statement is officially accepted for corporate financial statements, VAT auditing, and trade facility financing.',
        margin + 4,
        y + 21.5
      );

      // Signatures
      y += 31;
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, y + 8, margin + 50, y + 8);
      doc.line(pageWidth - margin - 50, y + 8, pageWidth - margin, y + 8);

      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('Supplier Financial Controller', margin, y + 12);
      doc.text('SuuqBaba Trade Governance Director', pageWidth - margin - 50, y + 12);

      // Footer
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text('SuuqBaba B2B Global Trade · Certified Vendor Accounting Statement', margin, pageHeight - 7);
      doc.text(`Official Ledger Hash: SHA256-${Math.random().toString(36).substring(2, 12).toUpperCase()} · Page 1 of 1`, pageWidth - margin, pageHeight - 7, { align: 'right' });

      doc.save(`SuuqBaba_Supplier_Trade_Accounting_Statement_${new Date().toISOString().slice(0, 10)}.pdf`);

      showToast(
        language === 'so'
          ? 'Warbixinta Ganacsiga & Cashuuraha ee PDF si guul leh ayaa loo soo dajiyay!'
          : 'Supplier Trade & Tax Accounting Statement PDF downloaded successfully!'
      );
    } catch (err) {
      console.error('Error generating supplier accounting PDF:', err);
      showToast(language === 'so' ? 'Khalad ayaa dhacay xilligii PDF la diyaarinayay.' : 'Error generating PDF statement.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedCategory = MARKETPLACE_CATEGORIES.find((c) => c.id === newCategory);
    const product: WholesaleProduct = {
      id: `prod-sup-${Date.now().toString().slice(-4)}`,
      title: newTitle || 'Commercial Industrial Solar Component',
      titleSo: newTitleSo || newTitle || 'Qalabka Cadceedda ee Warshadda',
      category: newCategory,
      categorySo: matchedCategory?.labelSo || 'Cadceedda & Tamarta',
      image: newImage,
      description: 'Factory-direct high performance bulk wholesale lot certified for African arid climates.',
      descriptionSo: 'Badeeco asal ah oo toos uga timid warshadda oo leh shahaado caalami ah.',
      moq: newMoq,
      unit: 'pcs',
      unitSo: 'xabbo',
      priceTiers: [
        { minQty: newMoq, maxQty: newMoq * 4, priceUSD: newUnitPriceUSD },
        { minQty: newMoq * 4 + 1, priceUSD: Math.round(newUnitPriceUSD * 0.9) },
      ],
      samplePriceUSD: Math.round(newUnitPriceUSD * 1.2),
      supplier: {
        id: 'sup-1',
        name: currentUser.companyName || 'Al-Khaleej Solar Technologies FZE',
        location: 'Jebel Ali Free Zone, Dubai, UAE',
        cityCountry: 'Dubai, UAE',
        verified: true,
        isGold: true,
        yearsActive: 8,
        responseRate: '99%',
        tradeAssurance: true,
        rating: 4.9,
        totalTransactionsUSD: '$12,400,000+',
        inspectionPassed: true,
      },
      inStockQty: 5000,
      leadTimeDays: 7,
      portOptions: ['Dekedda Weyn ee Muqdisho (MPA)', 'Dekedda Berbera (DP World)', 'Dekedda Bossaso'],
      specs: [
        { label: 'Warranty', labelSo: 'Dammaanad', value: '10 Years Factory Direct' },
        { label: 'Efficiency', labelSo: 'Tayada', value: '98.8% Peak Output' },
      ],
    };

    addNewWholesaleProduct(product);
    setShowAddProductModal(false);
    showToast(
      language === 'so'
        ? `Badeecada cusub "${product.title}" si toos ah ayaa loogu daray khaanadaada jumlada!`
        : `Wholesale product "${product.title}" published successfully!`
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Business Suspension / Closed / Blacklist Alert Banner */}
      {(isClosed || isSuspended || isBlacklisted) && (
        <div className="p-6 rounded-3xl bg-red-600 text-white shadow-xl space-y-3 border-2 border-red-400 animate-in slide-in-from-top-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <Ban className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-black tracking-wider text-red-200 block">
                {language === 'so' ? 'DIGNIIN RASMI AH · MAAMULKA SARE (ABDISHAKUR ABDI)' : 'ADMIN ENFORCEMENT ACTION · RESTRICTED'}
              </span>
              <h3 className="text-xl font-black">
                {language === 'so'
                  ? isClosed
                    ? 'ACCOUNT-KA SHIRKADDAADA WAA LA XIRAY (PERMANENTLY CLOSED)'
                    : isBlacklisted
                    ? 'GANACSIGA SHIRKADDAADA WAA LA JOOJIYAY (LIISKA MADOW)'
                    : 'GANACSIGA SHIRKADDAADA WAA LA JOOJIYAY KU MEEL GAAR'
                  : isClosed
                  ? 'COMPANY ACCOUNT PERMANENTLY CLOSED BY PLATFORM OWNER'
                  : isBlacklisted
                  ? 'COMPANY BUSINESS PERMANENTLY BLACKLISTED BY PLATFORM ADMIN'
                  : 'COMPANY BUSINESS TEMPORARILY SUSPENDED BY PLATFORM ADMIN'}
              </h3>
            </div>
          </div>
          <div className="bg-slate-950/40 p-4 rounded-2xl text-xs space-y-1">
            <div>
              <strong>Sababta (Reason):</strong>{' '}
              {currentSupplierRecord?.accountClosedReason || currentSupplierRecord?.suspensionReason || 'Xatooyo, khayaano ganacsi, ama xadgudub lagu sameeyay heshiiskii Trade Assurance.'}
            </div>
            <div className="text-[11px] text-red-100">
              Dhammaan badeecooyinkii aad soo gelisay suuqa waa laga saaray, lacagahaaga dhoofintana waa la xannibay ilaa aad kala xiriirto maamulaha sare ee shabakadda: <strong className="underline text-white font-mono">{ownerAdminEmail}</strong>
            </div>
          </div>
        </div>
      )}

      {/* Platform Service Charge & Open Onboarding Card */}
      <div className="bg-gradient-to-r from-amber-500/10 via-amber-50 to-amber-500/10 border border-amber-200/80 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 font-bold">
            <Percent className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <h4 className="text-sm font-black text-slate-900">
              {language === 'so'
                ? `Heshiiska Khidmadda Adeegga ee Shabakadda: ${adminSettings.platformFeePercent}%`
                : `Platform Service Charge Rate: ${adminSettings.platformFeePercent}% Automated`}
            </h4>
            <p className="text-xs text-slate-600 max-w-2xl">
              {language === 'so'
                ? `Shirkad kasta oo caalami ah ama maxalli ah way isticmaali kartaa suuqa. Khidmad dhan ${adminSettings.platformFeePercent}% ayaa si toos ah looga jaraa heshiis kasta oo lagu shubaa Khasnadda Guud ee Abdishakur Abdi.`
                : `Any enterprise or manufacturer can register. A transparent ${adminSettings.platformFeePercent}% platform service charge is deducted upon completed escrow settlements directly to the platform owner.`}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsSupplierRegistrationOpen(true)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shrink-0 flex items-center gap-2 shadow-md hover:scale-[1.02]"
        >
          <Building2 className="w-4 h-4 text-emerald-100" />
          <span>{language === 'so' ? 'Foomka Is-diiwaangelinta Shirkadaha' : 'Vendor Self-Registration Form'}</span>
        </button>
      </div>

      {/* Factory Profile Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-2xl shadow-lg shrink-0">
            <Building2 className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                {language === 'so' ? 'Khadka Warshadaha & Iibiyaha (Vendor Portal)' : 'Verified Factory Supplier Portal'}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold">
                <ShieldCheck className="w-3 h-3" />
                8 Years Gold Verified Supplier
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                <Award className="w-3 h-3" />
                TÜV Rheinland Audited
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">{currentUser.companyName}</h2>
            <div className="text-xs text-slate-300 flex items-center gap-3 flex-wrap">
              <span>{currentUser.name} (Chief Export Manager)</span>
              <span>·</span>
              <span className="font-mono text-slate-400">{currentUser.email}</span>
              <span>·</span>
              <span className="text-emerald-400 font-semibold">99.2% On-Time Sea Dispatch</span>
            </div>
          </div>
        </div>

        {/* Prominent Trust Score Widget */}
        <div
          onClick={() => setPortalTab('trust')}
          className="cursor-pointer bg-slate-950/80 hover:bg-slate-950 p-4 rounded-2xl border border-amber-500/40 flex items-center gap-3.5 transition-all shadow-md shrink-0 hover:border-amber-400"
          title="Click to view detailed Verified Trust Score & Importer Ratings"
        >
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 text-slate-950 flex items-center justify-center font-black text-xl shadow-xs shrink-0">
            ★
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                {language === 'so' ? 'Dhibcaha Aaminaadda' : 'Verified Trust Score'}
              </span>
              <span className="text-[9px] bg-amber-500/20 text-amber-300 font-bold px-1.5 py-0.2 rounded-full border border-amber-500/30">
                {activeTrustScore.trustTier}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-white font-mono">
                {activeTrustScore.overallAverage.toFixed(2)}
              </span>
              <span className="text-xs text-slate-400 font-medium">/ 5.0</span>
              <span className="text-[11px] text-emerald-400 font-bold">
                ({activeTrustScore.recommendationPercent}% Recommends)
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-300 pt-0.5 font-medium">
              <span>Speed: <strong className="text-amber-400">{activeTrustScore.speedAverage.toFixed(1)}</strong></span>
              <span>·</span>
              <span>Quality: <strong className="text-emerald-400">{activeTrustScore.qualityAverage.toFixed(1)}</strong></span>
              <span>·</span>
              <span>Comm: <strong className="text-blue-400">{activeTrustScore.communicationAverage.toFixed(1)}</strong></span>
            </div>
          </div>
        </div>

        {/* Quick Action Button to Launch Container Auction or Product & PDF Export */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={exportSupplierTradeAccountingPDF}
            disabled={isExporting}
            className="px-4 py-2.5 font-bold text-xs rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-amber-400 shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title={language === 'so' ? 'Soo deji warbixinta ganacsiga & cashuuraha (PDF)' : 'Download supplier trade & tax statement (PDF)'}
          >
            <FileDown className="w-4 h-4 text-amber-400" />
            <span>
              {isExporting
                ? (language === 'so' ? 'Waa la diyaarinayaa...' : 'Generating...')
                : (language === 'so' ? 'Warbixinta Ganacsiga (PDF)' : 'Accounting Statement (PDF)')}
            </span>
          </button>

          <button
            onClick={() => {
              downloadUserGuidePDF({
                language,
                authorEmail: ownerAdminEmail,
                role: 'supplier',
                userName: currentUser.companyName || currentUser.name,
              });
              showToast(
                language === 'so'
                  ? 'Buug-gacmeedka shirkadaha (PDF) waa la soo dejiyay!'
                  : 'Supplier Operating Manual (PDF) downloaded!'
              );
            }}
            className="px-4 py-2.5 font-bold text-xs rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            title={language === 'so' ? 'Soo deji Buug-Gacmeedka & Hagaha Shirkadaha (PDF)' : 'Download Supplier Operating Guide (PDF)'}
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>
              {language === 'so' ? 'Buugga Shirkadda (PDF)' : 'Supplier Guide (PDF)'}
            </span>
          </button>

          <button
            disabled={isClosed || isSuspended || isBlacklisted}
            onClick={() => setShowAddProductModal(true)}
            className={`px-4 py-2.5 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5 ${
              isClosed || isSuspended || isBlacklisted
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-amber-500 hover:bg-amber-600 text-slate-950 cursor-pointer'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>{language === 'so' ? 'Ku Dar Alaab Jumlada' : 'Add Wholesale Product'}</span>
          </button>

          <button
            disabled={isClosed || isSuspended || isBlacklisted}
            onClick={() => setIsCreateListingOpen(true)}
            className={`px-4 py-2.5 font-bold text-xs rounded-xl border shadow-sm transition-colors flex items-center gap-1.5 ${
              isClosed || isSuspended || isBlacklisted
                ? 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700 cursor-pointer'
            }`}
          >
            <Gavel className="w-4 h-4 text-amber-400" />
            <span>{language === 'so' ? 'Fur Xaraash Kunteenar' : 'Launch Container Lot'}</span>
          </button>
        </div>
      </div>

      {/* Supplier Registered Section PDF Operating Manual Banner */}
      {showSupplierGuideBanner && (
        <div className="bg-gradient-to-r from-amber-50 via-white to-slate-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center shrink-0 shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {language === 'so'
                    ? 'Buugga PDF-ka ee Hagaha Shirkadda & Warshadda (Supplier Handbook)'
                    : 'Your Company & Supplier Operating Manual (PDF)'}
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider">
                  {language === 'so' ? 'Khadka Shirkadda' : 'Supplier Portal Guide'}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                {language === 'so'
                  ? 'Baro sida loo xaqiijiyo dukumiintiyada shirkadda, loo daabaco alaabta jumlada & xaraashka kunteenarrada, loogu diro biilasha Escrow macaamiisha, loona helo xisaab-celinta 2.5%.'
                  : 'Step-by-step manual covering company verification documents, listing wholesale catalog items & container auctions, sending Escrow invoices, SGS inspection, and 2.5% settlement.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                downloadUserGuidePDF({
                  language,
                  authorEmail: ownerAdminEmail,
                  role: 'supplier',
                  userName: currentUser.companyName || currentUser.name,
                });
                showToast(
                  language === 'so'
                    ? 'Buugga PDF-ka ee Shirkadaha waa la soo dejiyay!'
                    : 'Supplier Portal Handbook (PDF) downloaded!'
                );
              }}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>
                {language === 'so' ? 'Soo Deji Buugga Shirkadda (PDF)' : 'Download Supplier PDF Guide'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowSupplierGuideBanner(false)}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              aria-label="Dismiss supplier guide banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Supplier Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase">{language === 'so' ? 'Wadarta Dakhliga' : 'Total B2B Volume'}</span>
          <div className="text-2xl font-black text-slate-900">$12,400,000+</div>
          <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +28% YoY East Africa Importers
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase">{language === 'so' ? 'Alaabta Khaanadda' : 'Wholesale Listings'}</span>
          <div className="text-2xl font-black text-slate-900">{myProducts.length} Products</div>
          <span className="text-[11px] text-slate-500">100% In-Stock & Ready to Load</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase">{language === 'so' ? 'Kunteenarrada Xaraashka' : 'Live Container Lots'}</span>
          <div className="text-2xl font-black text-amber-600">{auctionLots.length} Active Lots</div>
          <span className="text-[11px] text-slate-500">40ft HQ & 20ft Full Containers</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase">{language === 'so' ? 'Amniga & Escrow' : 'Escrow Payouts'}</span>
          <div className="text-sm font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg inline-block">
            0 Open Escrow Disputes
          </div>
          <p className="text-[10px] text-slate-400">Guaranteed Central Bank Wire</p>
        </div>
      </div>

      {/* Accounting & Settlement Audit Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-amber-600" />
              <span>{language === 'so' ? 'Diiwaanka Xisaabaadka & Dhaqdhaqaaqa Ganacsiga' : 'Certified Trade & Tax Accounting Ledger'}</span>
            </span>
            <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[10px] font-bold">
              {language === 'so' ? `Khidmadda Adeegga: ${adminSettings.platformFeePercent}%` : `Service Fee: ${adminSettings.platformFeePercent}%`}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            {language === 'so'
              ? 'Soo dejiso warbixinta buuxda ee kunteenarrada, dakhliga jumlada, iyo khidmadaha adeegga ee la xisaabiyay si aad ugu isticmaasho diiwaankaaga shirkadda iyo xisaab-xirka cashuuraha.'
              : 'Download audited records of bulk wholesale dispatch, container auction proceeds, and platform fee deductions for your corporate accounting.'}
          </p>
        </div>

        <button
          onClick={exportSupplierTradeAccountingPDF}
          disabled={isExporting}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
        >
          <FileDown className="w-4 h-4" />
          <span>{language === 'so' ? 'Soo Dejiso Xisaab-xirka (PDF)' : 'Download Statement (PDF)'}</span>
        </button>
      </div>

      {/* Portal Tabs */}
      <div className="flex items-center border-b border-slate-200 gap-3 overflow-x-auto pb-1">
        <button
          onClick={() => setPortalTab('inventory')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            portalTab === 'inventory'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>{language === 'so' ? 'Khaanadda Alaabta Jumlada' : 'Wholesale Catalog Inventory'}</span>
          <span className="text-[10px] bg-slate-900 text-white px-1.5 py-0.2 rounded-full">
            {myProducts.length}
          </span>
        </button>

        <button
          onClick={() => setPortalTab('auctions')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            portalTab === 'auctions'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Gavel className="w-4 h-4" />
          <span>{language === 'so' ? 'Kunteenarrada Xaraashka' : 'Container Auctions'}</span>
          <span className="text-[10px] bg-slate-900 text-white px-1.5 py-0.2 rounded-full">
            {auctionLots.length}
          </span>
        </button>

        <button
          onClick={() => setPortalTab('rfqs')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            portalTab === 'rfqs'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>{language === 'so' ? 'Codsiyada RFQ ee Ku Soo Gaaray' : 'Buyer RFQs Inquiries'}</span>
        </button>

        <button
          onClick={() => setPortalTab('audit')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            portalTab === 'audit'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>{language === 'so' ? 'Shahaadooyinka TÜV & ISO' : 'Factory Audit Certification'}</span>
        </button>

        <button
          onClick={() => setPortalTab('trust')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            portalTab === 'trust'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          <span>{language === 'so' ? 'Dhibcaha Aaminaadda (Trust Score)' : 'Verified Trust Score & Ratings'}</span>
          <span className="text-[10px] bg-slate-900 text-amber-300 font-bold px-1.5 py-0.5 rounded-full font-mono flex items-center gap-0.5">
            ★ {activeTrustScore.overallAverage.toFixed(2)}
          </span>
        </button>

        <button
          onClick={() => setPortalTab('invoices')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            portalTab === 'invoices'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>{language === 'so' ? 'Foomamka Lacagta & Escrow' : 'Payment Requests & Escrow'}</span>
          <span className="text-[10px] bg-slate-900 text-amber-300 font-bold px-1.5 py-0.5 rounded-full font-mono">
            {myPaymentRequests.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Inventory */}
      {portalTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              {language === 'so'
                ? 'Alaabta aad u diiwaangelisay ganacsatada Soomaaliya iyo Bariga Afrika'
                : 'Your active wholesale product listings displayed in catalog'}
            </span>
            <button
              onClick={() => setShowAddProductModal(true)}
              className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{language === 'so' ? 'Ku dar alaab cusub' : 'Add new product'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-start gap-4 hover:border-amber-400 transition-all"
              >
                <img
                  src={p.image}
                  alt={p.title}
                  className="w-24 h-24 rounded-xl object-cover bg-slate-100 shrink-0"
                />
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {p.category}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Active
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-sm truncate">{p.title}</h4>

                  <div className="text-xs text-slate-500 flex items-center justify-between pt-1">
                    <span>MOQ: <strong className="text-slate-800">{p.moq} {p.unit}</strong></span>
                    <span className="font-extrabold text-amber-600 text-sm tabular-nums">
                      {formatPrice(p.priceTiers[0].priceUSD)} / {p.unit}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                    <span>In-Stock: <strong className="text-slate-800">{p.inStockQty.toLocaleString()} units</strong></span>
                    <span>·</span>
                    <span>Lead time: {p.leadTimeDays} days</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Auctions */}
      {portalTab === 'auctions' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {auctionLots.map((lot) => (
              <div
                key={lot.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={lot.image}
                    alt={lot.title}
                    className="w-20 h-20 rounded-xl object-cover bg-slate-100 shrink-0"
                  />
                  <div className="space-y-1 flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {lot.containerSize}
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm truncate">{lot.title}</h4>
                    <div className="text-xs text-slate-500">Total Bids: {lot.totalBids} placed</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Current High Bid</span>
                    <span className="font-black text-slate-900 text-base tabular-nums">
                      {formatPrice(lot.currentBidUSD)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Reserve Price</span>
                    <span className="font-bold text-emerald-700 text-base tabular-nums">
                      {formatPrice(lot.reservePriceUSD)} (Met)
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Buyer RFQs */}
      {portalTab === 'rfqs' && (
        <div className="space-y-3">
          {rfqList.map((rfq) => (
            <div
              key={rfq.id}
              className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-slate-400">INQUIRY REF #{rfq.id}</span>
                <h4 className="font-bold text-slate-900 text-sm">{rfq.productRequested}</h4>
                <div className="text-xs text-slate-500 flex items-center gap-3">
                  <span>Buyer: <strong className="text-slate-800">{rfq.buyerCompany}</strong></span>
                  <span>·</span>
                  <span>Volume: <strong className="text-slate-800">{rfq.quantity.toLocaleString()} units</strong></span>
                  <span>·</span>
                  <span>Target Port: <strong className="text-emerald-700">{rfq.destinationPort}</strong></span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    showToast(
                      language === 'so'
                        ? `Waxaad u dirtay qiimeynta warshadda shirkadda ${rfq.buyerCompany}!`
                        : `Factory quotation submitted to ${rfq.buyerCompany}!`
                    );
                  }}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl transition-colors shadow-sm"
                >
                  {language === 'so' ? 'U Dir Qiimeyn (Quote)' : 'Submit Factory Quote'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Audit & Certifications */}
      {portalTab === 'audit' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                TÜV Rheinland & ISO 9001 Factory Audit Verification
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                On-site automated quality control, cleanroom manufacturing, and container bolt seal authorization.
              </p>
            </div>
            <div className="px-3 py-1 bg-amber-100 text-amber-900 text-xs font-bold rounded-lg flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-700" />
              <span>Score: 98.4% (Class-A)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-400 uppercase text-[10px] font-bold block">ISO Quality Standard</span>
              <span className="font-bold text-slate-900 text-sm block">ISO 9001:2015 & ISO 14001</span>
              <span className="text-[10px] text-emerald-600">Valid until 2028 · Annual Audit</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Container Bolt Seal Authority</span>
              <span className="font-bold text-slate-900 text-sm block">ISO 17712 High-Security</span>
              <span className="text-[10px] text-emerald-600">SGS Authorized Sealing Station</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Trade Assurance Trust Score</span>
              <span className="font-bold text-amber-600 text-sm block">100% Escrow Compliance</span>
              <span className="text-[10px] text-slate-500">Zero Unresolved Consignment Claims</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Verified Trust Score & Ratings */}
      {portalTab === 'trust' && (
        <div className="space-y-6">
          {/* Hero Trust Summary Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 text-white rounded-3xl p-6 sm:p-8 border border-amber-500/30 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 flex items-center gap-1.5 shadow-sm">
                    <Award className="w-3.5 h-3.5" />
                    {language === 'so' ? 'Shahaadada Aaminaadda Heerka Koowaad' : 'Diamond Tier Verified Supplier'}
                  </span>
                  <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {language === 'so' ? '100% Baasay Baaritaanka SGS/TÜV' : '100% SGS & TÜV Audited'}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                    <span>{currentSupplierRecord?.name || 'Al-Khaleej Solar Technologies FZE'}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1 leading-relaxed">
                    {language === 'so'
                      ? 'Dhibcaha aaminaadda waxaa si toos ah oo hufan u xisaabiya hab-dhiska ganacsiga iyada oo laga duulayo 3-da tiir ee ugu muhiimsan ganacsatada wax soo dejisa: Xawaaraha Diyaarinta, Tayada Badeecada, iyo Xiriirka Ka-jawaabista.'
                      : 'Verified Trust Score is objectively aggregated from verified cross-border trade transactions across 3 critical pillars: Transaction Speed, Product Quality, and Communication.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <div className="text-xs text-slate-300">
                    <strong className="text-white font-mono text-sm">{activeTrustScore.totalRatingsCount}</strong>{' '}
                    <span>{language === 'so' ? 'Faallooyin Ganacsi oo Xaqiijisan' : 'Verified Importer Reviews'}</span>
                  </div>
                  <span className="text-slate-600">|</span>
                  <div className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{activeTrustScore.recommendationPercent}% {language === 'so' ? 'Kula taliya Ganacsatada kale' : 'Recommend this Supplier'}</span>
                  </div>
                </div>
              </div>

              {/* Big Golden Score Display & Action */}
              <div className="bg-slate-950/80 rounded-2xl p-6 border border-amber-400/30 flex flex-col sm:flex-row lg:flex-col items-center justify-center gap-4 text-center shrink-0 min-w-[240px]">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
                    {language === 'so' ? 'Isku-darka Guud ee Dhibcaha' : 'Overall Trust Score'}
                  </span>
                  <div className="text-4xl sm:text-5xl font-black text-amber-400 font-mono tracking-tight my-1">
                    {activeTrustScore.overallAverage.toFixed(2)}
                    <span className="text-lg text-slate-400 font-normal"> / 5.0</span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-0.5 rounded-full inline-block">
                    ★★★★★ {language === 'so' ? 'Darajada Sare (Excellent)' : 'Grade A Top Performance'}
                  </span>
                </div>

                <button
                  onClick={() => openRatingModalForSupplier(currentSupplierRecord || suppliersList[0])}
                  className="w-full px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Star className="w-4 h-4 fill-slate-950" />
                  <span>{language === 'so' ? 'Tijaabi Qiimeynta (Test Rate)' : 'Submit Rating & Review'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 3 Core Evaluation Dimensions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Dimension 1: Transaction Speed */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 hover:border-amber-400 transition-all">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Zap className="w-5 h-5 text-blue-600" />
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-slate-900 font-mono">
                    {activeTrustScore.speedAverage.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-400 font-normal"> / 5.0</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  {language === 'so' ? '1. Xawaaraha Diyaarinta & Bixinta' : '1. Transaction & Dispatch Speed'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'so'
                    ? 'Xawaaraha kunteenarka loogu raro dekedda dhoofinta iyo xaqiijinta Telex Release-ka.'
                    : 'Turnaround time for container loading, port dispatch, and B/L Telex release.'}
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold text-slate-600">
                  <span>Score Efficiency</span>
                  <span className="font-mono">{Math.round((activeTrustScore.speedAverage / 5) * 100)}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-500"
                    style={{ width: `${(activeTrustScore.speedAverage / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Avg. Dispatch</span>
                  <strong className="text-slate-800">3.8 Days to FOB</strong>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">SGS Sealing</span>
                  <strong className="text-emerald-700">&lt; 24h Verified</strong>
                </div>
              </div>
            </div>

            {/* Dimension 2: Product Quality */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 hover:border-amber-400 transition-all">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <Award className="w-5 h-5 text-amber-600" />
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-slate-900 font-mono">
                    {activeTrustScore.qualityAverage.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-400 font-normal"> / 5.0</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  {language === 'so' ? '2. Tayada Badeecada & Baaritaanka' : '2. Product Quality & Compliance'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'so'
                    ? 'Heerka waafaqsanaanta qeexitaankii la dalbaday iyo natiijada baaritaanka SGS/TÜV.'
                    : 'Strict conformity to sample specifications and pre-shipment inspection pass rate.'}
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold text-slate-600">
                  <span>Quality Assurance</span>
                  <span className="font-mono">{Math.round((activeTrustScore.qualityAverage / 5) * 100)}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${(activeTrustScore.qualityAverage / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">PSI Pass Rate</span>
                  <strong className="text-emerald-700">100% SGS Passed</strong>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Defect Rate</span>
                  <strong className="text-slate-800">&lt; 0.05% ppm</strong>
                </div>
              </div>
            </div>

            {/* Dimension 3: Communication */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 hover:border-amber-400 transition-all">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <MessageSquare className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-slate-900 font-mono">
                    {activeTrustScore.communicationAverage.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-400 font-normal"> / 5.0</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  {language === 'so' ? '3. Xiriirka & Ka-jawaabista' : '3. Communication & Proforma Clarity'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'so'
                    ? 'Dhaqsaha ka-jawaabista su’aalaha ganacsatada iyo cadaynta qaansheegta Proforma.'
                    : 'Response promptness for RFQs, container tracking updates, and transparent invoices.'}
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold text-slate-600">
                  <span>Communication Score</span>
                  <span className="font-mono">{Math.round((activeTrustScore.communicationAverage / 5) * 100)}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${(activeTrustScore.communicationAverage / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Avg Response</span>
                  <strong className="text-slate-800">14 Minutes</strong>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Trade Officer</span>
                  <strong className="text-emerald-700">Dedicated 24/7</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Formula Transparency & Integrity Explanation */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                {language === 'so' ? 'Habka Xisaabinta Dhibcaha Aaminaadda ee Hufan' : 'Transparent Trust Score Formula'}
              </span>
              <p className="text-xs text-slate-600 font-mono">
                Trust Score = (Transaction Speed + Product Quality + Communication) ÷ 3
              </p>
              <p className="text-[11px] text-slate-500">
                {language === 'so'
                  ? 'Kaliya ganacsatada dhammeystiray wareejinta heshiiska Escrow ee Bangiga Dhexe ayaa awood u leh inay dhibco geliyaan.'
                  : 'Only buyers with verified, escrow-settled container orders and SGS inspection logs are eligible to submit reviews.'}
              </p>
            </div>

            <div className="bg-white px-3.5 py-2 rounded-xl border border-slate-200 text-[11px] text-slate-700 font-semibold shrink-0">
              {language === 'so' ? 'Ilaalinta Musuqa: 100% Baaritaan Audit ah' : 'Zero Fake Reviews: Cryptographically Sealed'}
            </div>
          </div>

          {/* Verified Importer Reviews Stream */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span>
                    {language === 'so'
                      ? `Faallooyinka Ganacsatada Xaqiijisan (${myReviews.length})`
                      : `Verified Buyer Reviews & Testimonials (${myReviews.length})`}
                  </span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'so'
                    ? 'Qiimeynta tooska ah ee ay bixiyeen shirkadaha Soomaaliya & Bariga Afrika ee badeecada kala wareegay warshaddan.'
                    : 'Real feedback directly posted by verified importers who completed escrow purchases from this supplier.'}
                </p>
              </div>

              <button
                onClick={() => openRatingModalForSupplier(currentSupplierRecord || suppliersList[0])}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{language === 'so' ? 'Ku dar Qiimeyn Cusub' : 'Rate Supplier'}</span>
              </button>
            </div>

            {myReviews.length === 0 ? (
              <div className="text-center py-10 space-y-3">
                <Star className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-600">
                  {language === 'so' ? 'Weli ma jirto faallo la diiwaangeliyay warshaddan.' : 'No verified buyer reviews logged yet.'}
                </p>
                <button
                  onClick={() => openRatingModalForSupplier(currentSupplierRecord || suppliersList[0])}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl"
                >
                  {language === 'so' ? 'Noqo Qofka Ugu Horreeya ee Qiimeeya' : 'Be the first to rate this supplier'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 hover:border-amber-400 hover:bg-white transition-all shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">{rev.buyerName}</span>
                          {rev.verifiedPurchase && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              {language === 'so' ? 'Xaqiijisan' : 'Verified Order'}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          <span>{rev.buyerCompany}</span>
                          <span className="mx-1.5">·</span>
                          <span className="font-mono text-[11px] text-slate-400">Order: {rev.orderId}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="flex items-center gap-1 text-amber-500 font-mono font-bold text-sm bg-white px-2 py-1 rounded-lg border border-slate-200">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          <span>{rev.overallScore.toFixed(1)}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-1 font-mono">{rev.date}</span>
                      </div>
                    </div>

                    {/* Criteria Star Breakdown */}
                    <div className="grid grid-cols-3 gap-2 py-2 px-3 bg-white rounded-xl border border-slate-200 text-[11px]">
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Speed</span>
                        <div className="flex items-center gap-1 font-bold text-slate-800">
                          <Zap className="w-3 h-3 text-blue-500" />
                          <span>{rev.speedScore} / 5</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Quality</span>
                        <div className="flex items-center gap-1 font-bold text-slate-800">
                          <Award className="w-3 h-3 text-amber-500" />
                          <span>{rev.qualityScore} / 5</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Comm</span>
                        <div className="flex items-center gap-1 font-bold text-slate-800">
                          <MessageSquare className="w-3 h-3 text-emerald-500" />
                          <span>{rev.communicationScore} / 5</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 italic leading-relaxed">
                      "{rev.comment}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Dispatched Payment Forms & Custodial Escrow */}
      {portalTab === 'invoices' && (
        <div className="space-y-6">
          {/* Header Action Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  {language === 'so' ? 'Khasnadda Escrow & Foomamka Lacag-Bixinta' : 'Dispatched Payment Requests & Escrow'}
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  256-Bit Escrow Vault Active
                </span>
              </div>
              <h3 className="text-xl font-black text-white">
                {language === 'so'
                  ? 'Foomamka Lacag-Bixinta Caalamiga ah & Amniga Shixnadaha'
                  : 'Commercial Payment Requests & Pending Escrow Custody'}
              </h3>
              <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                {language === 'so'
                  ? 'Marka aad foomka lacag-bixinta u dirtid macmiilka, wuxuu ku bixin karaa dhamaan hababka caalamiga ah (SWIFT Wire MT103, Documentary L/C, Kaadhadhka 3D Secure, EVC Plus/Zaad/Sahal, iyo Dubai Islamic Escrow). Lacagtu waxay ku jirtaa Pending Escrow ilaa shixnadu ay ka gaarayso dekedda loogu tala-galay.'
                  : 'When you dispatch a payment request, buyers pay through any global or regional method. Funds remain safely in Pending Escrow Custody until container arrival and customs release at Somali discharge ports.'}
              </p>
            </div>

            <button
              disabled={isClosed || isSuspended || isBlacklisted}
              onClick={() => setShowCreatePaymentModal(true)}
              className={`px-5 py-3 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                isClosed || isSuspended || isBlacklisted
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-50'
                  : 'bg-amber-500 hover:bg-amber-600 text-slate-950'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>
                {language === 'so'
                  ? '+ Samee & U Dir Foomka Lacag-Bixinta'
                  : '+ Issue & Send Payment Request'}
              </span>
            </button>
          </div>

          {/* Blacklist / Closed / Theft Alert Banner */}
          {(isClosed || isSuspended || isBlacklisted) && (
            <div className="p-4 bg-red-500/15 border-2 border-red-500/50 rounded-2xl flex items-center gap-3 text-red-300">
              <ShieldAlert className="w-6 h-6 text-red-400 shrink-0" />
              <div className="text-xs">
                <span className="font-bold text-red-200 block text-sm">
                  {language === 'so'
                    ? isClosed
                      ? 'ACCOUNT-KU WAA XIRAN YAHAY: Ganacsiga Shirkaddaada Waa La Xiray'
                      : 'XAYIRAAD MAAMUL: Ganacsiga Shirkaddaada Waa La Joojiyay Xatooyo ama Khayaamo Darteed'
                    : isClosed
                    ? 'ACCOUNT TERMINATED: Company Account Closed by Platform Owner'
                    : 'EXECUTIVE LOCKDOWN: Company Suspended for Security Fraud / Non-Compliance'}
                </span>
                <span>
                  {language === 'so'
                    ? 'Dhamaan heshiisyada iyo lacagihii ku jiray Escrow waa la xayiray. La xiriir Khasnadda Maamulka ee Abdishakur Abdi.'
                    : 'All pending escrow disbursements and payment request dispatches are completely frozen by platform governance.'}
                </span>
              </div>
            </div>
          )}

          {/* 4-Step Escrow Guarantee Walkthrough */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5 shadow-xs">
              <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs">
                1
              </div>
              <h4 className="font-bold text-slate-900">
                {language === 'so' ? '1. Dir Foomka Lacag-Bixinta' : '1. Issue Payment Request'}
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {language === 'so'
                  ? 'Warshaddu waxay macmiilka u diraysaa foomka qiimaha CIF, kunteenarka, iyo dekedda lagu wareejinayo.'
                  : 'Supplier issues formal payment form with CIF port, container specs, and contract terms.'}
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5 shadow-xs">
              <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">
                2
              </div>
              <h4 className="font-bold text-slate-900">
                {language === 'so' ? '2. Lacag Bixin Caalami ah' : '2. Multi-Method Settlement'}
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {language === 'so'
                  ? 'Macmiilku wuxuu ku bixiyaa SWIFT MT103, Letter of Credit L/C, Kaadhka Bangiga, ama EVC/Zaad.'
                  : 'Buyer pays through global wire, documentary L/C, 3D secure cards, or Somali mobile money.'}
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5 shadow-xs">
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs">
                3
              </div>
              <h4 className="font-bold text-slate-900">
                {language === 'so' ? '3. Pending Escrow Custody' : '3. Pending Escrow Custody'}
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {language === 'so'
                  ? 'Lacagtu waxay 100% ku sugnaanaysaa Khasnadda Dhexe inta doontu badda ku jirto (Pending Status).'
                  : '100% of funds are securely held in custody and cannot be withdrawn while cargo is in transit.'}
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5 shadow-xs">
              <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-800 font-bold flex items-center justify-center text-xs">
                4
              </div>
              <h4 className="font-bold text-slate-900">
                {language === 'so' ? '4. Dekedda & Fasixidda' : '4. Port Arrival & Release'}
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {language === 'so'
                  ? 'Marka alaabtu dekedda timaado oo macmiilku hubiyo, lacagta ayaa loo fasaxayaa warshadda, khidmadda 2.5% ayaa laga jarayaa.'
                  : 'Upon port arrival and clearance, net funds are wired to supplier and 2.5% platform fee is deducted.'}
              </p>
            </div>
          </div>

          {/* Payment Requests Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-black text-slate-900 text-sm">
                  {language === 'so' ? 'Diiwaanka Foomamka Lacagta ee Loo Diray Macaamiisha' : 'Dispatched Invoices & Payment Requests'}
                </h4>
                <p className="text-xs text-slate-500">
                  {language === 'so'
                    ? 'La soco xaaladda lacagaha ku jira Khasnadda Dhexe (Pending Escrow) iyo shixnadaha dekedaha u socda.'
                    : 'Track live custody status, escrow codes, and discharge port arrivals.'}
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg">
                {myPaymentRequests.length} Total Requests
              </span>
            </div>

            {myPaymentRequests.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-3">
                <FileText className="w-12 h-12 mx-auto text-slate-300" />
                <p className="text-xs font-semibold">
                  {language === 'so'
                    ? 'Wali wax foom lacag-bixineed ah uma aadan dirin macaamiisha.'
                    : 'No payment requests issued yet.'}
                </p>
                <button
                  onClick={() => setShowCreatePaymentModal(true)}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl"
                >
                  {language === 'so' ? 'Samee Foom Cusub' : 'Create First Payment Form'}
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-4">Invoice / Req ID</th>
                      <th className="p-4">Buyer / Consignee</th>
                      <th className="p-4">Cargo & Discharge Port</th>
                      <th className="p-4">CIF Value & Platform Fee</th>
                      <th className="p-4">Escrow Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {myPaymentRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4">
                          <span className="font-mono font-bold text-slate-900 block">{req.id}</span>
                          <span className="text-[10px] text-slate-400">{req.createdAt}</span>
                          {req.escrowVaultCode && (
                            <span className="text-[9px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 block w-max mt-1">
                              {req.escrowVaultCode}
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          <span className="font-bold text-slate-900 block">{req.buyerCompany}</span>
                          <span className="text-[11px] text-slate-600">{req.buyerName}</span>
                          <span className="text-[10px] text-slate-400 font-mono block">{req.buyerEmail}</span>
                        </td>
                        <td className="p-4">
                          <span className="font-semibold text-slate-900 block max-w-xs truncate">{req.itemTitle}</span>
                          <span className="text-[11px] text-amber-700 font-medium block">
                            {req.incoterm || 'CIF'} · {req.destinationPort}
                          </span>
                          <span className="text-[10px] text-slate-400">{req.containerOrQty}</span>
                        </td>
                        <td className="p-4">
                          <span className="font-black text-slate-900 text-sm block">
                            {formatPrice(req.totalUSD || req.totalAmountUSD || 0)}
                          </span>
                          <span className="text-[10px] text-amber-700 font-medium block">
                            Fee ({adminSettings.platformFeePercent}%): -{formatPrice(req.platformFeeUSD ?? ((req.totalUSD * adminSettings.platformFeePercent) / 100))}
                          </span>
                          <span className="text-[10px] text-emerald-700 font-bold block">
                            Net to You: {formatPrice(req.netSupplierAmountUSD ?? (req.totalUSD - (req.totalUSD * adminSettings.platformFeePercent) / 100))}
                          </span>
                        </td>
                        <td className="p-4">
                          {req.escrowFrozen || req.status === 'disputed' || req.disputeStatus === 'pending' ? (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1 text-[10px] font-black bg-red-100 text-red-800 border border-red-300 px-2 py-0.5 rounded-full">
                                <Ban className="w-3 h-3 text-red-600" />
                                <span>{language === 'so' ? '⚠️ CABASHO MACMIIL (XAYIRAN)' : '⚠️ DISPUTED / FROZEN'}</span>
                              </span>
                              {req.disputeId && (
                                <span className="text-[9px] font-mono text-red-700 block">{req.disputeId}</span>
                              )}
                            </div>
                          ) : req.status === 'refunded' || req.disputeStatus === 'refunded' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3 h-3 text-amber-700" />
                              <span>{language === 'so' ? '✓ Lacagtii Waa La Celiyay' : '✓ Refunded to Buyer'}</span>
                            </span>
                          ) : req.status === 'issued' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>{language === 'so' ? 'Sugaya Bixinta Macmiilka' : 'Awaiting Buyer Payment'}</span>
                            </span>
                          ) : req.status === 'pending_escrow' ? (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1 text-[10px] font-black bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 rounded-full">
                                <Lock className="w-3 h-3 text-emerald-700" />
                                <span>{language === 'so' ? '🔐 PENDING ESCROW CUSTODY' : '🔐 PENDING ESCROW CUSTODY'}</span>
                              </span>
                              <span className="text-[9px] font-mono text-slate-500 block">
                                ⏱️ SLA: {req.agreedReleaseDeadline ? new Date(req.agreedReleaseDeadline).toLocaleDateString() : '14 Maalmood'}
                              </span>
                            </div>
                          ) : req.status === 'goods_in_transit' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-200 px-2 py-0.5 rounded-full">
                              <Ship className="w-3 h-3 text-blue-600" />
                              <span>{language === 'so' ? 'Badda ku Jirta (In Transit)' : 'Vessel in Transit'}</span>
                            </span>
                          ) : req.status === 'arrived_at_port' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-purple-100 text-purple-900 border border-purple-200 px-2 py-0.5 rounded-full">
                              <Ship className="w-3 h-3 text-purple-600" />
                              <span>{language === 'so' ? '⚓ Dekedda Gaartay' : '⚓ Arrived at Port'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>{language === 'so' ? '✓ Lacagtii Waa La Fasaxay' : '✓ Disbursed'}</span>
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2 flex-wrap">
                            <button
                              onClick={() => openSecurePaymentForInvoice(req)}
                              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[11px] transition-colors flex items-center gap-1"
                              title="Preview or test buyer payment modal"
                            >
                              <CreditCard className="w-3 h-3 text-amber-400" />
                              <span>{language === 'so' ? 'Eeg Foomka / Bixi' : 'View Form'}</span>
                            </button>

                            {req.status === 'arrived_at_port' && !req.escrowFrozen && (
                              <button
                                onClick={() => {
                                  const res = confirmReceiptAndReleaseEscrow(req.id);
                                  showToast(res.message);
                                }}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] transition-colors"
                              >
                                {language === 'so' ? 'Fasax Lacagta' : 'Release'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Issue New Payment Request Form to Buyer */}
      {showCreatePaymentModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Send className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {language === 'so'
                      ? 'Samee & U Dir Foomka Lacag-Bixinta Macmiilka'
                      : 'Issue & Dispatch Commercial Payment Request'}
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    {language === 'so'
                      ? 'Lacagtu waxay toos ugu dhacaysaa Pending Escrow ilaa shixnadu ay gaarayso dekedda'
                      : 'Funds remain held in Central Bank pending escrow until container port clearance'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCreatePaymentModal(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = createPaymentRequest({
                  invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
                  supplierId: currentSupplierId,
                  supplierName: currentUser.companyName || 'Apex Industrial Solar Corp',
                  buyerName: invBuyerName,
                  buyerCompany: invBuyerCompany,
                  buyerEmail: invBuyerEmail,
                  itemTitle: invItemTitle,
                  containerOrQty: invContainerOrQty,
                  totalUSD: Number(invTotalUSD),
                  totalAmountUSD: Number(invTotalUSD),
                  platformFeeUSD: (Number(invTotalUSD) * adminSettings.platformFeePercent) / 100,
                  netSupplierAmountUSD: Number(invTotalUSD) - (Number(invTotalUSD) * adminSettings.platformFeePercent) / 100,
                  destinationPort: invDestinationPort,
                  incoterm: invIncoterm,
                  notes: invNotes,
                });
                if (res.success) {
                  showToast(
                    language === 'so'
                      ? `Foomka lacag-bixinta #${res.id} si guul leh ayaa loogu diray ${invBuyerCompany}! Lacagtu waxay ku jirtaa Pending Escrow marka la bixiyo.`
                      : `Payment request #${res.id} dispatched to ${invBuyerCompany}! Held in Pending Escrow upon payment.`
                  );
                  setShowCreatePaymentModal(false);
                } else {
                  showToast(res.message);
                }
              }}
              className="p-6 space-y-4 text-xs text-slate-700"
            >
              {/* Buyer Information */}
              <div className="space-y-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-900 block text-[11px] uppercase tracking-wider">
                  {language === 'so' ? 'Xogta Macmiilka / Iibsadaha (Consignee)' : 'Consignee / Buyer Information'}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      {language === 'so' ? 'Magaca Macmiilka *' : 'Contact Person Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={invBuyerName}
                      onChange={(e) => setInvBuyerName(e.target.value)}
                      placeholder="e.g. Axmed Cabdullaahi Cumar"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      {language === 'so' ? 'Magaca Shirkadda Macmiilka *' : 'Buyer Enterprise / Business *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={invBuyerCompany}
                      onChange={(e) => setInvBuyerCompany(e.target.value)}
                      placeholder="e.g. Bakaara Commercial Importers Ltd"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    {language === 'so' ? 'Email-ka Macmiilka *' : 'Buyer Email Address *'}
                  </label>
                  <input
                    type="email"
                    required
                    value={invBuyerEmail}
                    onChange={(e) => setInvBuyerEmail(e.target.value)}
                    placeholder="e.g. ahmed@mogadishutrading.so"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              {/* Cargo & Shipment Specifications */}
              <div className="space-y-3">
                <div>
                  <label className="font-bold text-slate-900 block mb-1">
                    {language === 'so' ? 'Faahfaahinta Alaabta / Shixnadda *' : 'Commodity & Cargo Description *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={invItemTitle}
                    onChange={(e) => setInvItemTitle(e.target.value)}
                    placeholder="e.g. 2x 40ft HQ Containers - Premium Tier 1 Solar Panels"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500 font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-900 block mb-1">
                      {language === 'so' ? 'Kunteenarka / Tirada' : 'Container Specification / Volume'}
                    </label>
                    <input
                      type="text"
                      value={invContainerOrQty}
                      onChange={(e) => setInvContainerOrQty(e.target.value)}
                      placeholder="e.g. 40ft High-Cube HQ Container"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-900 block mb-1">
                      {language === 'so' ? 'Dekedda Bixinta (Discharge Port) *' : 'Port of Discharge *'}
                    </label>
                    <select
                      value={invDestinationPort}
                      onChange={(e) => setInvDestinationPort(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
                    >
                      <option value="Dekedda Weyn ee Muqdisho">Dekedda Weyn ee Muqdisho (Mogadishu Port)</option>
                      <option value="Dekedda Berbera (DP World)">Dekedda Berbera (DP World Berbera)</option>
                      <option value="Dekedda Bossaso (Puntland)">Dekedda Bossaso (Puntland)</option>
                      <option value="Dekedda Kismaayo (Jubbaland)">Dekedda Kismaayo (Jubbaland)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-900 block mb-1">
                      {language === 'so' ? 'Shuruudaha Rarka (Incoterms)' : 'Incoterms'}
                    </label>
                    <select
                      value={invIncoterm}
                      onChange={(e) => setInvIncoterm(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
                    >
                      <option value="CIF Mogadishu">CIF Mogadishu (Cost, Insurance & Freight)</option>
                      <option value="CIF Berbera">CIF Berbera</option>
                      <option value="CIF Bossaso">CIF Bossaso</option>
                      <option value="FOB Shanghai">FOB Shanghai</option>
                      <option value="EXW Dubai">EXW Dubai</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-900 block mb-1">
                      {language === 'so' ? 'Wadarta Qiimaha ($ USD) *' : 'Total CIF Invoice Value ($ USD) *'}
                    </label>
                    <input
                      type="number"
                      required
                      min={100}
                      step={50}
                      value={invTotalUSD}
                      onChange={(e) => setInvTotalUSD(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500 font-bold text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Automated Service Fee & Escrow Net Breakdown */}
              <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 space-y-1.5 text-xs text-amber-950">
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1.5 text-amber-900">
                    <BadgePercent className="w-4 h-4 text-amber-600" />
                    <span>
                      {language === 'so'
                        ? `Khidmadda Adeegga ee Abdishakur Abdi (${adminSettings.platformFeePercent}%)`
                        : `Platform Administration Service Charge (${adminSettings.platformFeePercent}%)`}
                    </span>
                  </span>
                  <span className="text-red-700 font-bold font-mono">
                    -{formatPrice((invTotalUSD * adminSettings.platformFeePercent) / 100)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-amber-200/80">
                  <span className="font-bold text-slate-900">
                    {language === 'so' ? 'Lacagta Saafiga ah ee Warshaddu Helayso:' : 'Net Vendor Wire Disbursal:'}
                  </span>
                  <span className="font-black text-emerald-700 text-sm font-mono">
                    {formatPrice(invTotalUSD - (invTotalUSD * adminSettings.platformFeePercent) / 100)}
                  </span>
                </div>
                <p className="text-[10px] text-amber-800 leading-tight pt-1">
                  {language === 'so'
                    ? 'Lacagtu waxay ku jirtaa Pending Escrow ilaa macmiilku ka helo alaabta dekedda. Haddii ay jirto xatooyo ama alaab dhuumaalaysi ah, maamulka ayaa xayiraya lacagta.'
                    : 'Held in Pending Escrow Custody until port inspection. Subject to fraud freeze under platform bylaws.'}
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowCreatePaymentModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                >
                  {language === 'so' ? 'Ka Noqo' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{language === 'so' ? 'U Dir Foomka Macmiilka' : 'Dispatch Payment Form to Buyer'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Wholesale Product Modal */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Boxes className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white">
                  {language === 'so' ? 'Ku Dar Badeeco Jumlada ah' : 'Add Wholesale Product Listing'}
                </h3>
              </div>
              <button
                onClick={() => setShowAddProductModal(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="p-6 space-y-4 text-xs text-slate-700">
              <div>
                <label className="font-bold text-slate-900 block mb-1">Product Title (English) *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. 10kW Industrial Three-Phase Hybrid Solar Inverter"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-900 block mb-1">Magaca Badeecada (Af-Soomaali)</label>
                <input
                  type="text"
                  value={newTitleSo}
                  onChange={(e) => setNewTitleSo(e.target.value)}
                  placeholder="e.g. Inverter 10kW oo Warshadeed oo Cadceedda ah"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-900 block mb-1">
                  {language === 'so' ? 'Qeybta Alaabta (Category) *' : 'Product Category *'}
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  {MARKETPLACE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {language === 'so' ? cat.labelSo : cat.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-900 block mb-1">MOQ (Min Order Qty) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newMoq}
                    onChange={(e) => setNewMoq(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-900 block mb-1">Unit Price ($ USD) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newUnitPriceUSD}
                    onChange={(e) => setNewUnitPriceUSD(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-900 block mb-1">Image URL</label>
                <input
                  type="url"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProductModal(false)}
                  className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-xs rounded-xl transition-colors"
                >
                  {language === 'so' ? 'Ka Noqo' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors"
                >
                  {language === 'so' ? 'Daabac Badeecada' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Onboard Any Company Modal */}
      {showRegisterCompanyModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-amber-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 block">
                    {language === 'so' ? 'Diiwaangelinta Shirkad Cusub' : 'Company / Factory Onboarding'}
                  </span>
                  <h3 className="text-lg font-black text-slate-900">
                    {language === 'so' ? 'Rukhsad Siinta Ganacsiga' : 'Merchant Platform Application'}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setShowRegisterCompanyModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!regCompanyName || !regLicense) {
                  showToast(language === 'so' ? 'Fadlan geli magaca shirkadda iyo liisanka!' : 'Please enter company name and license!');
                  return;
                }
                const res = registerNewCompany({
                  name: regCompanyName,
                  location: regLocation || 'Dekedda Weyn ee Muqdisho / Berbera',
                  cityCountry: regCityCountry || 'Somalia',
                  contactEmail: regEmail || `${regCompanyName.toLowerCase().replace(/[^a-z0-9]/g, '')}@trade.com`,
                  businessLicenseNo: regLicense,
                  taxIdentificationNo: regTIN || `TIN-${Math.floor(100000 + Math.random() * 900000)}`,
                });
                showToast(res.message);
                setShowRegisterCompanyModal(false);
                setRegCompanyName('');
                setRegLicense('');
                setRegTIN('');
                setRegEmail('');
                setRegCityCountry('');
                setRegLocation('');
              }}
              className="space-y-4 text-xs"
            >
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">
                  {language === 'so' ? 'Magaca Shirkadda / Warshadda *' : 'Company / Factory Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Som-Gulf Heavy Industrial Equipment Ltd"
                  value={regCompanyName}
                  onChange={(e) => setRegCompanyName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">
                    {language === 'so' ? 'Liisanka Ganacsiga (License No) *' : 'Business License No *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SO-MOC-2026-8819"
                    value={regLicense}
                    onChange={(e) => setRegLicense(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">
                    {language === 'so' ? 'Lambarka Cashuurta (TIN)' : 'Tax ID (TIN)'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. TIN-SO-77120"
                    value={regTIN}
                    onChange={(e) => setRegTIN(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">
                    {language === 'so' ? 'Magaalada & Waddanka' : 'City & Country'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mogadishu, Somalia or Guangzhou, China"
                    value={regCityCountry}
                    onChange={(e) => setRegCityCountry(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">
                    {language === 'so' ? 'Email-ka Shirkadda' : 'Corporate Email'}
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. trade@company.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              {/* Service Fee Agreement Disclosure */}
              <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-950 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Percent className="w-4 h-4 text-amber-600" />
                  <span>
                    {language === 'so'
                      ? `Heshiiska Khidmadda Adeegga ee ${adminSettings.platformFeePercent}%`
                      : `Platform Service Charge Rate: ${adminSettings.platformFeePercent}%`}
                  </span>
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  {language === 'so'
                    ? `Shirkaddaadu waxay oggolaatay in heshiis kasta oo kunteenar ama xaraash ah laga jaro ${adminSettings.platformFeePercent}% oo lagu shubo Khasnadda Maamulka ee Abdishakur Abdi.`
                    : `By onboarding, this company agrees to the automated ${adminSettings.platformFeePercent}% platform service charge upon completed escrow delivery.`}
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowRegisterCompanyModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                >
                  {language === 'so' ? 'Ka Noqo' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>{language === 'so' ? 'Gudbi Diiwaangelinta' : 'Submit Application'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
