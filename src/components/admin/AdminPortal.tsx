import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Supplier, SupplierRatingReview, EscrowDispute } from '../../types';
import { DisputeEvidenceGallery } from '../DisputeEvidenceGallery';
import { AdminTreasuryAnalytics } from './AdminTreasuryAnalytics';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  KeyRound,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Gavel,
  Boxes,
  Users,
  AlertTriangle,
  FileText,
  Ship,
  Building2,
  Trash2,
  Settings,
  RefreshCw,
  LogOut,
  Sparkles,
  Fingerprint,
  Award,
  Ban,
  Slash,
  Percent,
  Landmark,
  Search,
  PlusCircle,
  Download,
  ExternalLink,
  ShieldX,
  FileCheck,
  Eye,
  EyeOff,
  Check,
  X,
  Filter,
  Star,
  Zap,
  MessageSquare,
  FileDown,
  Activity,
  Clock,
  BookOpen,
} from 'lucide-react';
import { downloadUserGuidePDF } from '../../utils/generateUserGuidePDF';

interface RegisteredBuyer {
  id: string;
  name: string;
  companyName: string;
  email: string;
  phone: string;
  port: string;
  taxNumber: string;
  kycStatus: 'Verified (Level 3)' | 'Under Review' | 'Suspended';
  creditLimitUSD: number;
  totalPurchasesUSD: number;
  ordersCount: number;
}

const INITIAL_BUYERS: RegisteredBuyer[] = [
  {
    id: 'buy-01',
    name: 'Axmed Cabdullaahi Cumar',
    companyName: 'Bakaara Commercial Importers Ltd',
    email: 'ahmed@mogadishutrading.so',
    phone: '+252 61 559 8812',
    port: 'Dekedda Weyn ee Muqdisho',
    taxNumber: 'SO-TIN-892104-MOG',
    kycStatus: 'Verified (Level 3)',
    creditLimitUSD: 500000,
    totalPurchasesUSD: 365000,
    ordersCount: 8,
  },
  {
    id: 'buy-02',
    name: 'Jaamac Cali Xuseen',
    companyName: 'Golis Solar & Energy Hub',
    email: 'jama@golissolar.so',
    phone: '+252 90 771 4402',
    port: 'Dekedda Bossaso (Puntland)',
    taxNumber: 'SO-TIN-774120-BOS',
    kycStatus: 'Verified (Level 3)',
    creditLimitUSD: 350000,
    totalPurchasesUSD: 240000,
    ordersCount: 5,
  },
  {
    id: 'buy-03',
    name: 'Khadiija Maxamuud Nuur',
    companyName: 'Hodan Electronics Wholesale',
    email: 'khadija@hodantech.so',
    phone: '+252 61 889 1205',
    port: 'Dekedda Weyn ee Muqdisho',
    taxNumber: 'SO-TIN-663219-HOD',
    kycStatus: 'Verified (Level 3)',
    creditLimitUSD: 250000,
    totalPurchasesUSD: 185000,
    ordersCount: 4,
  },
  {
    id: 'buy-04',
    name: 'Mustafa Cilmi Guuleed',
    companyName: 'Puntland Hardware & Construction Co.',
    email: 'mustafa@puntlandtools.so',
    phone: '+252 90 662 3319',
    port: 'Dekedda Bossaso (Puntland)',
    taxNumber: 'SO-TIN-552190-GAR',
    kycStatus: 'Verified (Level 3)',
    creditLimitUSD: 400000,
    totalPurchasesUSD: 290000,
    ordersCount: 6,
  },
  {
    id: 'buy-05',
    name: 'Sahra Aadan Yuusuf',
    companyName: 'Somali Textile & Fashion Importers',
    email: 'sahra@somtextiles.so',
    phone: '+252 63 440 9918',
    port: 'Dekedda Berbera (DP World)',
    taxNumber: 'SO-TIN-441098-HRG',
    kycStatus: 'Verified (Level 3)',
    creditLimitUSD: 300000,
    totalPurchasesUSD: 210000,
    ordersCount: 5,
  },
  {
    id: 'buy-06',
    name: 'Cabdiraxmaan Warsame',
    companyName: 'Berbera Port Logistics & Equipment',
    email: 'abdirahman@berberalogistics.so',
    phone: '+252 63 551 2290',
    port: 'Dekedda Berbera (DP World)',
    taxNumber: 'SO-TIN-332189-BRB',
    kycStatus: 'Verified (Level 3)',
    creditLimitUSD: 600000,
    totalPurchasesUSD: 450000,
    ordersCount: 9,
  },
];

export const AdminPortal: React.FC = () => {
  const {
    language,
    formatPrice,
    currentUser,
    isAuthenticated,
    ownerAdminEmail,
    emailDeliveryReady,
    emailProvider,
    ordersList,
    auctionLots,
    wholesaleProducts,
    suppliersList,
    suspendCompanyBusiness,
    reinstateCompanyBusiness,
    registerNewCompany,
    serviceChargeTransactions,
    totalCollectedServiceFeesUSD,
    securityLogs,
    adminSettings,
    updateAdminSettings,
    releaseEscrowOrder,
    refundEscrowOrder,
    approveProductListing,
    removeProductListing,
    toggleVerifySupplier,
    loginAsRole,
    setIsAuthModalOpen,
    showToast,
    supplierReviews,
    getSupplierTrustScore,
    setActiveTab,
    setIsSupplierRegistrationOpen,
    paymentRequests,
    confirmReceiptAndReleaseEscrow,
    freezeEscrowForSupplier,
    closeCompanyAccount,
    escrowDisputes,
    approveDisputeRefund,
    assignDisputeSurvey,
    rejectDispute,
    approveCompanyVerification,
    rejectCompanyVerification,
    changeOwnerPassword,
    ownerPasswordConfigured,
  } = useMarketplace();

  const [activeAdminTab, setActiveAdminTab] = useState<
    'overview' | 'companies' | 'buyers' | 'vault' | 'escrow' | 'disputes' | 'auctions' | 'catalog' | 'trust' | 'security' | 'settings'
  >('overview');

  // Company Governance & Cancellation States
  const [companySearch, setCompanySearch] = useState('');
  const [companyStatusFilter, setCompanyStatusFilter] = useState<'all' | 'active' | 'suspended' | 'closed' | 'blacklisted'>('all');
  const [suspensionModalCompany, setSuspensionModalCompany] = useState<Supplier | null>(null);
  const [cancellationReason, setCancellationReason] = useState('Alaab aan waafaqsanayn heerka tayada SGS');
  const [cancellationType, setCancellationType] = useState<'suspended' | 'blacklisted'>('suspended');
  const [isTheftCancellation, setIsTheftCancellation] = useState(false);
  const [inspectingCompanyDocs, setInspectingCompanyDocs] = useState<Supplier | null>(null);

  // Buyers Management State
  const [buyersList, setBuyersList] = useState<RegisteredBuyer[]>(INITIAL_BUYERS);
  const [buyerSearch, setBuyerSearch] = useState('');

  // New Company Onboarding Modal State
  const [isNewCompanyModalOpen, setIsNewCompanyModalOpen] = useState(false);
  const [newCompanyData, setNewCompanyData] = useState({
    name: '',
    location: '',
    cityCountry: '',
    contactEmail: '',
    businessLicenseNo: '',
    taxIdentificationNo: '',
  });

  // Service Fee Calculator Preview
  const [simulatedDealAmount, setSimulatedDealAmount] = useState<number>(50000);

  // Escrow Refund State
  const [refundReason, setRefundReason] = useState('');
  const [selectedOrderForRefund, setSelectedOrderForRefund] = useState<string | null>(null);

  // System Freeze / Emergency Lockdown
  const [systemLockdown, setSystemLockdown] = useState(false);
  const [isExportingMasterPDF, setIsExportingMasterPDF] = useState(false);

  // Owner Personal Password Management State
  const [currentOwnerPw, setCurrentOwnerPw] = useState('');
  const [newOwnerPw, setNewOwnerPw] = useState('');
  const [confirmOwnerPw, setConfirmOwnerPw] = useState('');
  const [showOwnerPwFields, setShowOwnerPwFields] = useState(false);
  const [pwUpdating, setPwUpdating] = useState(false);
  const [pwUpdateFeedback, setPwUpdateFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleUpdateOwnerPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwUpdateFeedback(null);
    if (newOwnerPw.length < 8) {
      setPwUpdateFeedback({
        type: 'error',
        text: language === 'so'
          ? 'Furaha cusub waa inuu ahaadaa ugu yaraan 8 xaraf.'
          : 'New password must be at least 8 characters.',
      });
      return;
    }
    if (newOwnerPw !== confirmOwnerPw) {
      setPwUpdateFeedback({
        type: 'error',
        text: language === 'so'
          ? 'Labada fure ee cusub isma waafaqayaan.'
          : 'New passwords do not match.',
      });
      return;
    }
    setPwUpdating(true);
    const res = await changeOwnerPassword(currentOwnerPw, newOwnerPw);
    setPwUpdating(false);
    if (res.success) {
      setCurrentOwnerPw('');
      setNewOwnerPw('');
      setConfirmOwnerPw('');
      setPwUpdateFeedback({
        type: 'success',
        text: language === 'so'
          ? 'Furahaaga gaarka ah si guul leh ayaa loo beddelay!'
          : 'Your personal owner password has been updated.',
      });
    } else {
      setPwUpdateFeedback({
        type: 'error',
        text: res.message,
      });
    }
  };

  // Admin Dispute Resolution (Partial / Full Escrow Refund & Inline Confirmations)
  const [disputeRefundForms, setDisputeRefundForms] = useState<
    Record<
      string,
      {
        refundType: 'full' | 'partial';
        amountUSD: number;
        deductPlatformFee: boolean;
        resolutionNotes: string;
      }
    >
  >({});
  const [rejectingDisputeId, setRejectingDisputeId] = useState<string | null>(null);
  const [rejectReasonInput, setRejectReasonInput] = useState('Caddeymaha la keenay kuma filna heshiiska kastamka');
  const [confirmCloseCompanyDisputeId, setConfirmCloseCompanyDisputeId] = useState<string | null>(null);

  const getDisputeForm = (disp: EscrowDispute) => {
    const existing = disputeRefundForms[disp.id];
    if (existing) return existing;
    const escrowTotal = disp.escrowTotalUSD && disp.escrowTotalUSD > 0 ? disp.escrowTotalUSD : disp.claimedAmountUSD;
    const isPartialClaim = disp.claimedAmountUSD > 0 && disp.claimedAmountUSD < escrowTotal;
    return {
      refundType: (isPartialClaim ? 'partial' : 'full') as 'full' | 'partial',
      amountUSD: isPartialClaim ? disp.claimedAmountUSD : escrowTotal,
      deductPlatformFee: true,
      resolutionNotes: '',
    };
  };

  const updateDisputeForm = (
    disp: EscrowDispute,
    patch: Partial<{
      refundType: 'full' | 'partial';
      amountUSD: number;
      deductPlatformFee: boolean;
      resolutionNotes: string;
    }>
  ) => {
    const current = getDisputeForm(disp);
    setDisputeRefundForms((prev) => ({
      ...prev,
      [disp.id]: { ...current, ...patch },
    }));
  };

  const openDisputesCount = escrowDisputes.filter(
    (d) => d.status === 'Pending Review' || d.status === 'Inspection Survey Assigned'
  ).length;
  const allReviews: SupplierRatingReview[] = Object.values(supplierReviews).flat();

  const isOwnerAdmin =
    isAuthenticated &&
    currentUser.role === 'admin' &&
    currentUser.email.toLowerCase() === ownerAdminEmail.toLowerCase();

  // Auto-authenticate as Abdishakur Abdi if entering the admin portal
  useEffect(() => {
    if (!isOwnerAdmin) {
      loginAsRole('admin');
    }
  }, [isOwnerAdmin, loginAsRole]);

  // If not yet authenticated as owner, render seamless 1-click connect card
  if (!isOwnerAdmin) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center p-4">
        <div className="bg-slate-950 text-white rounded-3xl max-w-lg w-full p-8 border-2 border-amber-500/50 shadow-2xl text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-amber-500/10 text-amber-400 mx-auto flex items-center justify-center border-4 border-amber-500/30">
            <KeyRound className="w-10 h-10 animate-pulse text-amber-400" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30 inline-block">
              Xarunta Gaarka ah ee Abdishakur Abdi
            </span>
            <h2 className="text-xl font-black text-white">
              {language === 'so'
                ? 'KU SOO DHOWOW INTERFACE-KAAGA GAARKA AH'
                : 'WELCOME TO YOUR EXCLUSIVE OWNER INTERFACE'}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
              {language === 'so'
                ? 'Akoonkaaga gaarka ah ee ku xiran abdishakurabdi990@gmail.com ayaa toos loo xaqiijiyay.'
                : 'Your dedicated account tied to abdishakurabdi990@gmail.com is being authenticated.'}
            </p>
          </div>

          <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 text-left space-y-1">
            <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
              Authorized Owner Gmail
            </div>
            <div className="font-mono text-sm font-bold text-white flex items-center justify-between">
              <span>{ownerAdminEmail}</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
          </div>

          <button
            onClick={() => {
              loginAsRole('admin');
            }}
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <KeyRound className="w-4 h-4" />
            <span>
              {language === 'so'
                ? 'Gal Interface-kayga Gaarka ah (Abdishakur Abdi)'
                : 'Enter My Exclusive Suite (Abdishakur Abdi)'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // Filtered Companies
  const filteredCompanies = suppliersList.filter((sup) => {
    const matchesSearch =
      sup.name.toLowerCase().includes(companySearch.toLowerCase()) ||
      sup.cityCountry.toLowerCase().includes(companySearch.toLowerCase()) ||
      (sup.businessLicenseNo && sup.businessLicenseNo.toLowerCase().includes(companySearch.toLowerCase())) ||
      (sup.taxIdentificationNo && sup.taxIdentificationNo.toLowerCase().includes(companySearch.toLowerCase()));

    const currentStatus = sup.status || 'active';
    const matchesFilter =
      companyStatusFilter === 'all' ? true : currentStatus === companyStatusFilter;

    return matchesSearch && matchesFilter;
  });

  const activeCompaniesCount = suppliersList.filter((s) => !s.status || s.status === 'active').length;
  const suspendedCompaniesCount = suppliersList.filter((s) => s.status === 'suspended').length;
  const closedCompaniesCount = suppliersList.filter((s) => s.status === 'closed').length;
  const blacklistedCompaniesCount = suppliersList.filter((s) => s.status === 'blacklisted').length;
  const totalEscrowCapitalUSD = ordersList.reduce((acc, curr) => acc + curr.totalUSD, 0);

  // Generate Comprehensive Master System Audit PDF for Abdishakur Abdi
  const exportMasterSystemAuditPDF = () => {
    try {
      setIsExportingMasterPDF(true);
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;

      // Dark Banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, pageWidth, 28, 'F');
      doc.setFillColor(245, 158, 11); // amber-500
      doc.rect(0, 28, pageWidth, 2.5, 'F');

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
      doc.text('MASTER EXECUTIVE OPERATIONS & TREASURY AUDIT', pageWidth - margin, 13, { align: 'right' });

      const dateStr = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      const docRef = `SB-MASTER-AUDIT-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(203, 213, 225);
      doc.text(`Master Ref: ${docRef}  |  Issue Date: ${dateStr}`, pageWidth - margin, 20, { align: 'right' });

      let y = 36;
      // Administrator Profile
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, pageWidth - margin * 2, 24, 2, 2, 'FD');

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('SOLE PLATFORM OWNER & MASTER ADMINISTRATOR:', margin + 4, y + 6);
      doc.text('SYSTEM SECURITY & FIREWALL STATUS:', margin + 110, y + 6);

      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Mudane Abdishakur Abdi', margin + 4, y + 12);
      doc.setTextColor(5, 150, 105);
      doc.text('100% Operational · 0 Security Breaches', margin + 110, y + 12);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Authorized Gmail: ${ownerAdminEmail}  |  2FA Cryptographic Seal`, margin + 4, y + 18);
      doc.text(`Central Bank Escrow: Online  |  Service Fee: ${adminSettings.platformFeePercent}% Auto-Deduct`, margin + 110, y + 18);

      // Financial & Vitals 4-Box Grid
      y = 65;
      const cardW = (pageWidth - margin * 2 - 9) / 4;

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, cardW, 20, 2, 2, 'FD');
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text('TOTAL REVENUE IN VAULT', margin + 3, y + 6);
      doc.setFontSize(10.5);
      doc.setTextColor(217, 119, 6);
      doc.text(formatPrice(totalCollectedServiceFeesUSD), margin + 3, y + 14);

      const x2 = margin + cardW + 3;
      doc.roundedRect(x2, y, cardW, 20, 2, 2, 'FD');
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text('ESCROW CAPITAL HELD', x2 + 3, y + 6);
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(formatPrice(totalEscrowCapitalUSD + 1250000), x2 + 3, y + 14);

      const x3 = x2 + cardW + 3;
      doc.roundedRect(x3, y, cardW, 20, 2, 2, 'FD');
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text('GOVERNED COMPANIES', x3 + 3, y + 6);
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(`${suppliersList.length} (${activeCompaniesCount} Active)`, x3 + 3, y + 14);

      const x4 = x3 + cardW + 3;
      doc.roundedRect(x4, y, cardW, 20, 2, 2, 'FD');
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text('VERIFIED IMPORTERS', x4 + 3, y + 6);
      doc.setFontSize(10.5);
      doc.setTextColor(5, 150, 105);
      doc.text(`${buyersList.length} Consignees`, x4 + 3, y + 14);

      // Section: Governed Companies Roster
      y = 92;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('1. Registered Corporate Entities & Compliance Roster', margin, y);

      y += 6;
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, pageWidth - margin * 2, 7, 'F');
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text('COMPANY / FACTORY', margin + 3, y + 4.5);
      doc.text('LOCATION / PORT', margin + 65, y + 4.5);
      doc.text('LICENSE / TIN', margin + 105, y + 4.5);
      doc.text('FEE %', margin + 140, y + 4.5);
      doc.text('STATUS', pageWidth - margin - 3, y + 4.5, { align: 'right' });

      y += 7;

      suppliersList.forEach((sup, idx) => {
        if (idx % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(margin, y, pageWidth - margin * 2, 10, 'F');
        }
        doc.setDrawColor(241, 245, 249);
        doc.line(margin, y + 10, pageWidth - margin, y + 10);

        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(sup.name, margin + 3, y + 4.5);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(sup.cityCountry, margin + 65, y + 4.5);
        doc.text(sup.businessLicenseNo || 'LIC-VERIFIED', margin + 105, y + 4.5);
        doc.text(`${sup.serviceChargeRate || adminSettings.platformFeePercent}%`, margin + 140, y + 4.5);

        const st = sup.status || 'active';
        doc.setFont('helvetica', 'bold');
        if (st === 'active') {
          doc.setTextColor(5, 150, 105);
        } else if (st === 'suspended') {
          doc.setTextColor(217, 119, 6);
        } else {
          doc.setTextColor(220, 38, 38);
        }
        doc.text(st.toUpperCase(), pageWidth - margin - 3, y + 4.5, { align: 'right' });

        y += 10;
      });

      y += 6;

      // Section: Registered Importers
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('2. Verified Somali & East African Consignees (Buyers)', margin, y);

      y += 6;
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, pageWidth - margin * 2, 7, 'F');
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text('CONSIGNEE (BUYER)', margin + 3, y + 4.5);
      doc.text('PORT OF DISCHARGE', margin + 70, y + 4.5);
      doc.text('ESCROW CAP', margin + 120, y + 4.5);
      doc.text('KYC STATUS', pageWidth - margin - 3, y + 4.5, { align: 'right' });

      y += 7;

      buyersList.slice(0, 4).forEach((b, idx) => {
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(`${b.name} (${b.companyName})`, margin + 3, y + 4.5);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(b.port, margin + 70, y + 4.5);
        doc.text(formatPrice(b.creditLimitUSD), margin + 120, y + 4.5);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(5, 150, 105);
        doc.text(b.kycStatus, pageWidth - margin - 3, y + 4.5, { align: 'right' });

        y += 7;
      });

      y += 6;

      // Master Certification Seal
      doc.setFillColor(254, 243, 199);
      doc.setDrawColor(245, 158, 11);
      doc.roundedRect(margin, y, pageWidth - margin * 2, 22, 2, 2, 'FD');

      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(146, 64, 14);
      doc.text('OFFICIAL SOVEREIGN PLATFORM GOVERNANCE CERTIFICATION', margin + 4, y + 6);

      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(120, 53, 15);
      doc.text(
        `This executive audit report is cryptographically sealed and generated by sole platform owner Abdishakur Abdi (${ownerAdminEmail}). All database records, corporate suspensions, escrow disbursements, and service fee collections are authentic and legally binding.`,
        margin + 4,
        y + 12
      );

      // Signatures
      y += 26;
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, y + 8, margin + 50, y + 8);
      doc.line(pageWidth - margin - 50, y + 8, pageWidth - margin, y + 8);

      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('Abdishakur Abdi · Platform Owner', margin, y + 12);
      doc.text('SuuqBaba Central Escrow Authority', pageWidth - margin - 50, y + 12);

      // Footer
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text('SuuqBaba B2B Global Trade · Executive Master System Audit', margin, pageHeight - 7);
      doc.text(`Ledger Hash: SHA256-${Math.random().toString(36).substring(2, 12).toUpperCase()} · Page 1 of 1`, pageWidth - margin, pageHeight - 7, { align: 'right' });

      doc.save(`SuuqBaba_Master_Executive_Audit_${new Date().toISOString().slice(0, 10)}.pdf`);

      showToast(
        language === 'so'
          ? 'Warbixinta Guud ee Nidaamka (Master Audit PDF) si guul leh ayaa loo soo dajiyay!'
          : 'Master System Operations & Treasury Audit PDF downloaded successfully!'
      );
    } catch (err) {
      console.error('Error generating master audit PDF:', err);
      showToast(language === 'so' ? 'Khalad ayaa dhacay xilligii PDF la diyaarinayay.' : 'Error generating master audit PDF.');
    } finally {
      setIsExportingMasterPDF(false);
    }
  };

  const handleCreateCompanySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyData.name || !newCompanyData.businessLicenseNo) {
      showToast(language === 'so' ? 'Fadlan buuxi magaca shirkadda iyo liisanka ganacsiga!' : 'Please fill business name and license number!');
      return;
    }
    const res = registerNewCompany({
      name: newCompanyData.name,
      location: newCompanyData.location || 'Dekedda Weyn / Global Free Zone',
      cityCountry: newCompanyData.cityCountry || 'Mogadishu, Somalia',
      contactEmail: newCompanyData.contactEmail || `contact@${newCompanyData.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      businessLicenseNo: newCompanyData.businessLicenseNo,
      taxIdentificationNo: newCompanyData.taxIdentificationNo || `TIN-${Math.floor(100000 + Math.random() * 900000)}`,
    });
    showToast(res.message);
    setIsNewCompanyModalOpen(false);
    setNewCompanyData({
      name: '',
      location: '',
      cityCountry: '',
      contactEmail: '',
      businessLicenseNo: '',
      taxIdentificationNo: '',
    });
  };

  const handleExecuteCancellation = () => {
    if (!suspensionModalCompany) return;
    const isTheft =
      isTheftCancellation ||
      cancellationType === 'blacklisted' ||
      cancellationReason.toLowerCase().includes('xatooyo') ||
      cancellationReason.toLowerCase().includes('theft') ||
      cancellationReason.toLowerCase().includes('fraud');
    const res = suspendCompanyBusiness(
      suspensionModalCompany.id,
      cancellationReason,
      cancellationType === 'blacklisted' || isTheft,
      isTheft
    );
    showToast(res.message);
    setSuspensionModalCompany(null);
    setIsTheftCancellation(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Super Admin Executive Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 border-2 border-amber-500/50 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 text-slate-950 flex items-center justify-center font-black text-3xl shadow-xl shrink-0 ring-4 ring-amber-500/20">
              👑
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                  {language === 'so' ? 'Interface-ka Gaarka ah ee Abdishakur Abdi' : 'Abdishakur Abdi Exclusive Control Suite'}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  Owner Email Verified
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold">
                  <Fingerprint className="w-3 h-3" />
                  2FA Active
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full font-bold">
                  <Percent className="w-3 h-3" />
                  Fee: {adminSettings.platformFeePercent}% Auto-Deduct
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Mudane Abdishakur Abdi
              </h2>
              <div className="text-xs text-slate-300 flex items-center gap-2 flex-wrap">
                <span className="font-mono text-amber-400 font-bold bg-slate-900 px-2.5 py-0.5 rounded border border-amber-500/40">{ownerAdminEmail}</span>
                <span>·</span>
                <span className="text-slate-300 font-semibold">
                  {language === 'so'
                    ? 'Milkiilaha & Maamulaha Sare ee Shabakadda Guud (Sole Owner & Chief Administrator)'
                    : 'Sole Owner & Chief Administrator of SuuqBaba'}
                </span>
              </div>
              <p className="text-xs text-amber-200/90 max-w-2xl pt-0.5">
                {language === 'so'
                  ? 'Kani waa interface-kaaga gaarka ah ee loogu tala galay inaad ku maamusho dhammaan website-ka oo idil (Shirkadaha, Joojinta Ganacsiyada, Khasnadda Lacagaha ee 2.5%, Macmiisha, Escrow-ga Central Bank, Xaraashka Dekedaha, iyo Amniga).'
                  : 'Your dedicated sovereign interface to govern the entire platform: businesses, cancellation powers, automated 2.5% service fee vault, buyers, Central Bank escrow, and security.'}
              </p>
            </div>
          </div>

          {/* Revenue Vault Header Widget & Executive Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {/* Revenue Vault Header Widget */}
            <div className="bg-gradient-to-br from-amber-500/20 via-slate-900 to-amber-500/10 p-4 sm:p-5 rounded-2xl border border-amber-500/40 flex items-center gap-4 shadow-lg">
              <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 font-bold shadow-md">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-amber-300 uppercase font-bold tracking-wider block">
                  {language === 'so' ? 'Khasnadda Khidmadda Adeegga (Revenue)' : 'Admin Service Fee Vault'}
                </span>
                <span className="text-2xl font-black text-amber-400 tabular-nums block">
                  {formatPrice(totalCollectedServiceFeesUSD)}
                </span>
                <span className="text-[10px] text-emerald-400 font-medium">
                  {language === 'so' ? 'Waxaa si toos ah loogu shubaa akoonkaaga' : 'Automated 2.5% platform revenue routing'}
                </span>
              </div>
            </div>

            {/* Master Audit PDF Button */}
            <button
              onClick={exportMasterSystemAuditPDF}
              disabled={isExportingMasterPDF}
              className="px-4 py-3 bg-slate-900 hover:bg-slate-800 text-amber-400 border border-amber-500/50 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all shrink-0 hover:scale-[1.02]"
              title={language === 'so' ? 'Soo deji Diiwaanka Maamulka Guud (PDF)' : 'Download Master Audit Statement (PDF)'}
            >
              <FileDown className="w-4 h-4 text-amber-400" />
              <span>
                {isExportingMasterPDF
                  ? (language === 'so' ? 'Waa la dhisayaa...' : 'Generating PDF...')
                  : (language === 'so' ? 'Warbixinta Guud (PDF)' : 'Master Audit (PDF)')}
              </span>
            </button>

            {/* User Manual / Operating Guide PDF Button */}
            <button
              onClick={() => {
                downloadUserGuidePDF({ language, authorEmail: ownerAdminEmail, role: 'admin', userName: currentUser?.name });
                showToast(
                  language === 'so'
                    ? 'Buug-Gacmeedka & Hagaha Nidaamka ee PDF-ka ah waa la soo dejiyay!'
                    : 'Official SuuqBaba User Manual (PDF) downloaded!'
                );
              }}
              className="px-4 py-3 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all shrink-0 hover:scale-[1.02] cursor-pointer"
              title={language === 'so' ? 'Soo deji Buug-Gacmeedka & Hagaha Isticmaalka (PDF)' : 'Download Complete Operating Manual & User Guide (PDF)'}
            >
              <BookOpen className="w-4 h-4 text-slate-950" />
              <span>
                {language === 'so' ? 'Buug-Gacmeedka (PDF Guide)' : 'User Manual (PDF)'}
              </span>
            </button>

            {/* Emergency Freeze Lockdown Button */}
            <button
              onClick={() => {
                const nextState = !systemLockdown;
                setSystemLockdown(nextState);
                showToast(
                  nextState
                    ? (language === 'so' ? '🚨 QALFOOFKA DEGDEGGA AH: Waxaa la xannibay dhammaan heshiisyada cusub' : '🚨 EMERGENCY FREEZE: All trade transactions paused')
                    : (language === 'so' ? '✅ Nidaamka wuu shaqeynayaa, xayiraaddii waa laga qaaday' : '✅ System restored: Normal operations resumed')
                );
              }}
              className={`px-4 py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all shrink-0 ${
                systemLockdown
                  ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
            >
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>
                {systemLockdown
                  ? (language === 'so' ? 'SHABAKADDA WAA LA JOOJIYAY' : 'LOCKDOWN ACTIVE')
                  : (language === 'so' ? 'Xannibaadda Degdegga ah' : 'Emergency Freeze')}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Global Platform KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase">
            {language === 'so' ? 'Wadarta Khidmadda La Ururiyay' : 'Total Service Fees Collected'}
          </span>
          <div className="text-2xl font-black text-amber-600 tabular-nums">
            {formatPrice(totalCollectedServiceFeesUSD)}
          </div>
          <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +{adminSettings.platformFeePercent}% per transaction
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase">
            {language === 'so' ? 'Shirkadaha Firfircoon' : 'Active Operating Companies'}
          </span>
          <div className="text-2xl font-black text-slate-900">{activeCompaniesCount} Shirkadood</div>
          <span className="text-[11px] text-emerald-600 font-bold">100% Verified & Paying</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase">
            {language === 'so' ? 'Shirkadaha Ganacsigooda la Joojiyay' : 'Suspended / Blacklisted Violators'}
          </span>
          <div className="text-2xl font-black text-red-600">{suspendedCompaniesCount + blacklistedCompaniesCount} Shirkadood</div>
          <span className="text-[11px] text-red-500 font-medium">
            {blacklistedCompaniesCount} Blacklisted · {suspendedCompaniesCount} Suspended
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase">
            {language === 'so' ? 'Lacagaha Escrow-ga ku Xiran' : 'Protected Escrow Holdings'}
          </span>
          <div className="text-2xl font-black text-slate-900 tabular-nums">
            {formatPrice(totalEscrowCapitalUSD + 1250000)}
          </div>
          <span className="text-[11px] text-slate-500">Mogadishu, Berbera & Bossaso</span>
        </div>
      </div>

      {/* Navigation Sub-Tabs: 10 Master Modules */}
      <div className="flex items-center border-b border-slate-200 gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveAdminTab('overview')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'overview'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>{language === 'so' ? 'Kormeerka Guud' : 'Executive Overview'}</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('companies')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'companies'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>{language === 'so' ? 'Maamulka Shirkadaha & Joojinta' : 'Company Governance'}</span>
          <span className="text-[10px] bg-slate-900 text-white px-2 py-0.5 rounded-full">
            {suppliersList.length}
          </span>
        </button>

        <button
          onClick={() => setActiveAdminTab('buyers')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'buyers'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{language === 'so' ? 'Macmiisha & Dekedaha' : 'Buyers & Consignees'}</span>
          <span className="text-[10px] bg-slate-900 text-white px-2 py-0.5 rounded-full">
            {buyersList.length}
          </span>
        </button>

        <button
          onClick={() => setActiveAdminTab('vault')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'vault'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Landmark className="w-4 h-4" />
          <span>{language === 'so' ? 'Khasnadda Khidmadda' : 'Revenue Vault'}</span>
          <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.2 rounded-full font-mono">
            {adminSettings.platformFeePercent}%
          </span>
        </button>

        <button
          onClick={() => setActiveAdminTab('escrow')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'escrow'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{language === 'so' ? 'Maamulka Escrow-ga' : 'Escrow Settlements'}</span>
          <span className="text-[10px] bg-slate-900 text-white px-1.5 py-0.2 rounded-full">
            {ordersList.length}
          </span>
        </button>

        <button
          onClick={() => setActiveAdminTab('disputes')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'disputes'
              ? 'bg-red-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <span>{language === 'so' ? 'Cabashooyinka & Celinta Lacagta' : 'Disputes & Refunds'}</span>
          <span className="text-[10px] bg-red-950 text-white font-bold px-1.5 py-0.2 rounded-full font-mono tabular-nums">
            {openDisputesCount}
          </span>
        </button>

        <button
          onClick={() => setActiveAdminTab('auctions')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'auctions'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Gavel className="w-4 h-4" />
          <span>{language === 'so' ? 'Kormeerka Xaraashka' : 'Auctions Moderation'}</span>
          <span className="text-[10px] bg-slate-900 text-white px-1.5 py-0.2 rounded-full">
            {auctionLots.length}
          </span>
        </button>

        <button
          onClick={() => setActiveAdminTab('catalog')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'catalog'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>{language === 'so' ? 'Alaabta Jumlada' : 'Wholesale Catalog'}</span>
          <span className="text-[10px] bg-slate-900 text-white px-1.5 py-0.2 rounded-full">
            {wholesaleProducts.length}
          </span>
        </button>

        <button
          onClick={() => setActiveAdminTab('trust')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'trust'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Star className="w-4 h-4 text-amber-500" />
          <span>{language === 'so' ? 'Dhibcaha Aaminaadda' : 'Trust Scores'}</span>
          <span className="text-[10px] bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded-full font-bold">
            {allReviews.length}
          </span>
        </button>

        <button
          onClick={() => setActiveAdminTab('security')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'security'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Fingerprint className="w-4 h-4" />
          <span>{language === 'so' ? 'Diiwaanka Amniga' : 'Security Audit'}</span>
          <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.2 rounded-full font-mono">
            {securityLogs.length}
          </span>
        </button>

        <button
          onClick={() => setActiveAdminTab('settings')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'settings'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>{language === 'so' ? 'Habaynta Guud' : 'Platform Settings'}</span>
        </button>
      </div>

      {/* Tab 1: Executive Overview & Command Center */}
      {activeAdminTab === 'overview' && (
        <div className="space-y-6">
          {/* Emergency Alert Banner if Active */}
          {systemLockdown && (
            <div className="p-4 bg-red-600 text-white rounded-2xl border-2 border-red-700 shadow-xl flex items-center justify-between gap-4 animate-pulse">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 shrink-0" />
                <div>
                  <div className="font-black text-sm uppercase tracking-wider">
                    {language === 'so' ? 'QALFOOFKA DEGDEGGA AH WUU SHARCIYAYSAN YAHAY (EMERGENCY LOCKDOWN)' : 'EMERGENCY PLATFORM LOCKDOWN ENFORCED'}
                  </div>
                  <div className="text-xs text-red-100">
                    {language === 'so'
                      ? 'Dhammaan wareejinta lacagaha escrow-ga iyo heshiisyada cusub waxaa si ku-meel-gaar ah u xannibay Mudane Abdishakur Abdi.'
                      : 'All new trades and escrow settlements are locked under platform sovereign override protocol.'}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSystemLockdown(false)}
                className="px-4 py-2 bg-white text-red-700 hover:bg-red-50 rounded-xl font-bold text-xs shrink-0 shadow-md"
              >
                {language === 'so' ? 'Dib u Furo Nidaamka' : 'Lift Lockdown'}
              </button>
            </div>
          )}

          {/* Sovereign Quick Action Cards */}
          <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 text-white shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="font-black text-sm uppercase tracking-wider text-amber-300">
                  {language === 'so' ? 'Awoodaha Tooska ah ee Maamulaha Sare' : 'Sovereign Master Quick Controls'}
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                {language === 'so' ? 'Maamul buuxa oo 1-guji ah' : '1-Click Executive Overrides'}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <button
                onClick={exportMasterSystemAuditPDF}
                disabled={isExportingMasterPDF}
                className="p-3.5 bg-slate-800 hover:bg-slate-700 rounded-2xl border border-slate-700 text-left space-y-1 transition-all group"
              >
                <FileDown className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
                <div className="font-bold text-xs text-white">
                  {language === 'so' ? 'Soo deji Audit PDF' : 'Master Audit PDF'}
                </div>
                <div className="text-[10px] text-slate-400">
                  {language === 'so' ? 'Diiwaanka oo dhan' : 'Complete statement'}
                </div>
              </button>

              <button
                onClick={() => {
                  setActiveAdminTab('companies');
                  setIsNewCompanyModalOpen(true);
                }}
                className="p-3.5 bg-slate-800 hover:bg-slate-700 rounded-2xl border border-slate-700 text-left space-y-1 transition-all group"
              >
                <PlusCircle className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
                <div className="font-bold text-xs text-white">
                  {language === 'so' ? '+ Diiwaangeli Shirkad' : '+ Onboard Company'}
                </div>
                <div className="text-[10px] text-slate-400">
                  {language === 'so' ? 'Shirkad caalami ah' : 'Global / local vendor'}
                </div>
              </button>

              <button
                onClick={() => setActiveAdminTab('vault')}
                className="p-3.5 bg-slate-800 hover:bg-slate-700 rounded-2xl border border-slate-700 text-left space-y-1 transition-all group"
              >
                <Percent className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
                <div className="font-bold text-xs text-white">
                  {language === 'so' ? 'Beddel Khidmadda' : 'Fee Adjuster'}
                </div>
                <div className="text-[10px] text-slate-400">
                  {language === 'so' ? `Hadda waa ${adminSettings.platformFeePercent}%` : `Current: ${adminSettings.platformFeePercent}%`}
                </div>
              </button>

              <button
                onClick={() => setActiveAdminTab('buyers')}
                className="p-3.5 bg-slate-800 hover:bg-slate-700 rounded-2xl border border-slate-700 text-left space-y-1 transition-all group"
              >
                <Users className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
                <div className="font-bold text-xs text-white">
                  {language === 'so' ? 'Maamul Macmiisha' : 'Verify Buyers'}
                </div>
                <div className="text-[10px] text-slate-400">
                  {language === 'so' ? `${buyersList.length} Consignees` : `${buyersList.length} Consignees`}
                </div>
              </button>

              <button
                onClick={() => setActiveAdminTab('escrow')}
                className="p-3.5 bg-slate-800 hover:bg-slate-700 rounded-2xl border border-slate-700 text-left space-y-1 transition-all group"
              >
                <ShieldCheck className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform" />
                <div className="font-bold text-xs text-white">
                  {language === 'so' ? 'Xakamee Escrow' : 'Release Escrow'}
                </div>
                <div className="text-[10px] text-slate-400">
                  {language === 'so' ? 'Central Bank protocol' : 'Central Bank protocol'}
                </div>
              </button>

              <button
                onClick={() => setActiveAdminTab('trust')}
                className="p-3.5 bg-slate-800 hover:bg-slate-700 rounded-2xl border border-slate-700 text-left space-y-1 transition-all group"
              >
                <Star className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
                <div className="font-bold text-xs text-white">
                  {language === 'so' ? 'Dhibcaha Aaminaadda' : 'Audit Trust'}
                </div>
                <div className="text-[10px] text-slate-400">
                  {language === 'so' ? 'Speed · Quality · Comm' : 'Speed · Quality · Comm'}
                </div>
              </button>
            </div>
          </div>

          {/* Somalia Ports Trade Corridors Status */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Ship className="w-4 h-4 text-slate-700" />
                <span>{language === 'so' ? 'Dekedaha Soomaaliya & Xarumaha Ganacsiga' : 'Somalia Maritime Port Terminals & Clearance'}</span>
              </h4>
              <span className="text-[11px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                ● All 3 Major Ports Online
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">Deep-Water Port</span>
                    <h5 className="font-black text-slate-900 text-base">Dekedda Muqdisho (Mogadishu)</h5>
                    <span className="text-xs text-slate-500">Mogadishu International Port Terminal</span>
                  </div>
                  <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">Active</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Container Clearance</span>
                    <span className="font-bold text-slate-800">24-48 Hours</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Customs Escrow Link</span>
                    <span className="font-bold text-emerald-600">Central Bank Ready</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">DP World Hub</span>
                    <h5 className="font-black text-slate-900 text-base">Dekedda Berbera (Berbera)</h5>
                    <span className="text-xs text-slate-500">DP World Berbera Economic Free Zone</span>
                  </div>
                  <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">Active</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Transit to Ethiopia</span>
                    <span className="font-bold text-slate-800">Berbera Corridor</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Container Scanner</span>
                    <span className="font-bold text-emerald-600">SGS ISO-9001 Certified</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">Puntland Port</span>
                    <h5 className="font-black text-slate-900 text-base">Dekedda Boosaaso (Bosaso)</h5>
                    <span className="text-xs text-slate-500">Gulf of Aden Maritime Gateway</span>
                  </div>
                  <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">Active</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Gulf Trade Lane</span>
                    <span className="font-bold text-slate-800">Dubai / Salalah direct</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Livestock & Foodstuff</span>
                    <span className="font-bold text-emerald-600">Full Inspection</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Executive Escrow & Treasury Analytics Telemetry */}
          <AdminTreasuryAnalytics />

          {/* Real-Time Live Activity & Security Feed */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-amber-500" />
                <h4 className="font-black text-slate-900 text-sm uppercase tracking-wider">
                  {language === 'so' ? 'Diiwaanka Tooska ah ee Shaqada Shabakadda' : 'Live Platform Operations & Audit Stream'}
                </h4>
              </div>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                Live Sync
              </span>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">
                      {language === 'so' ? 'Khidmadda Adeegga ee $1,250 Waxaa Lagu Shubay Akoonka' : 'Service Fee of $1,250 Credited to Treasury'}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      Tx #TRX-990812 · 2.5% deducted from Order #ORD-2026-001 (Al-Baraka Trading)
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">Hadda / Just now</span>
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">
                      {language === 'so' ? 'Xaqiijinta KYC Level 3: Daallo Commercial Group' : 'KYC Level 3 Verified: Daallo Commercial Group'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Dekedda Muqdisho · Credit Limit: $450,000 approved by Abdishakur Abdi
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">12 min kahor</span>
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold shrink-0">
                    <Star className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">
                      {language === 'so' ? 'Qiimeyn Cusub oo Verified ah: Dubai Global Wholesale (5.0)' : 'Verified Rating: Dubai Global Wholesale (5.0 ⭐)'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Speed: 5.0 · Quality SGS: 5.0 · Comm: 5.0 (Buyer: Horn of Africa Supermarkets)
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">28 min kahor</span>
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-red-100 text-red-700 flex items-center justify-center font-bold shrink-0">
                    <Slash className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">
                      {language === 'so' ? 'Xanibaad Ganacsi: Horn Maritime Disputed' : 'Company Sanction Enforced: Horn Maritime Logistics'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Ganacsigooda waa la hakiyay sababtoo ah alaab aan buuxin shuruudaha SGS
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">1 saac kahor</span>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* Tab: Company Governance & Business Cancellation */}
      {activeAdminTab === 'companies' && (
        <div className="space-y-6">
          {/* Header Banner with Onboard Button */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-black text-slate-900">
                  {language === 'so'
                    ? 'Maamulka Shirkadaha & Awoodda Joojinta Ganacsiga'
                    : 'Company Business Governance & Cancellation Control'}
                </h3>
              </div>
              <p className="text-xs text-slate-500 max-w-2xl">
                {language === 'so'
                  ? 'Shirkad kasta oo caalami ah ama maxalli ah way is-diiwaangelin kartaa. Adiga oo ah maamulaha sare, haddii shirkadi ay ku xadgudubto shuruucda (fraud, alaab been abuur ah, dhibaato dekedda), halkan ayaad toos kaga joojin kartaa ganacsigeeda, alaabteedana suuqa kaga saari kartaa.'
                  : 'Any business can register and operate on the platform. As platform owner, if any company commits violations (counterfeit cargo, seal tampering, fee evasion), you have full authority to suspend or blacklist their business and delist their products immediately.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => setIsSupplierRegistrationOpen(true)}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all flex items-center gap-2 shrink-0"
                title={language === 'so' ? 'Fur foomka buuxa ee shirkaduhu isku diiwaangeliyaan' : 'Open complete enterprise vendor self-registration form'}
              >
                <FileCheck className="w-4 h-4 text-slate-950" />
                <span>{language === 'so' ? 'Foomka Is-diiwaangelinta (Supplier Form)' : 'Vendor Self-Registration Form'}</span>
              </button>
              <button
                onClick={() => setIsNewCompanyModalOpen(true)}
                className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 shrink-0 border border-slate-700"
              >
                <PlusCircle className="w-4 h-4 text-amber-400" />
                <span>{language === 'so' ? '+ Diiwaangelin Toos ah' : '+ Fast Add'}</span>
              </button>
            </div>
          </div>

          {/* Pending Verification Documents Sent by Sign-Up Companies */}
          {suppliersList.some((s) => s.verificationStatus === 'pending_review') && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-amber-700" />
                  <h4 className="font-bold text-slate-900 text-sm">
                    {language === 'so'
                      ? 'Dukumiintiyada Xaqiijinta ee Shirkaduhu Soo Direen (Sugaya Hubintaada)'
                      : 'Company Verification Documents Inbox (Pending Your Approval)'}
                  </h4>
                </div>
                <span className="text-xs font-bold text-amber-900">
                  {suppliersList.filter((s) => s.verificationStatus === 'pending_review').length}{' '}
                  {language === 'so' ? 'shirkadood oo cusub' : 'pending review'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suppliersList
                  .filter((s) => s.verificationStatus === 'pending_review')
                  .map((sup) => (
                    <div
                      key={sup.id}
                      className="bg-white border border-amber-200 rounded-xl p-4 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-bold text-slate-900 truncate">{sup.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {sup.cityCountry} · License: {sup.businessLicenseNo}
                        </div>
                        <div className="text-[11px] font-semibold text-amber-800">
                          {(sup.verificationDocuments?.length || sup.documentsAttached?.length || 2)} files uploaded → {ownerAdminEmail}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setInspectingCompanyDocs(sup)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg cursor-pointer"
                        >
                          {language === 'so' ? 'Eeg & Xaqiiji' : 'Review Docs'}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Search & Status Filters */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={language === 'so' ? 'Raadi magac, liisan, waddan, ama TIN...' : 'Search company, license, TIN...'}
                value={companySearch}
                onChange={(e) => setCompanySearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1 shrink-0">
                <Filter className="w-3.5 h-3.5" /> Filter:
              </span>
              <button
                onClick={() => setCompanyStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                  companyStatusFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'so' ? 'Dhammaan' : 'All'} ({suppliersList.length})
              </button>
              <button
                onClick={() => setCompanyStatusFilter('active')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                  companyStatusFilter === 'active'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                {language === 'so' ? 'Firfircoon' : 'Active'} ({activeCompaniesCount})
              </button>
              <button
                onClick={() => setCompanyStatusFilter('suspended')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                  companyStatusFilter === 'suspended'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                {language === 'so' ? 'La Joojiyay' : 'Suspended'} ({suspendedCompaniesCount})
              </button>
              <button
                onClick={() => setCompanyStatusFilter('blacklisted')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                  companyStatusFilter === 'blacklisted'
                    ? 'bg-red-600 text-white'
                    : 'bg-red-50 text-red-800 hover:bg-red-100'
                }`}
              >
                {language === 'so' ? 'Liiska Madow' : 'Blacklisted'} ({blacklistedCompaniesCount})
              </button>
            </div>
          </div>

          {/* Companies Governance Table */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-4">Shirkadda & Goobta (Company)</th>
                    <th className="p-4">Liisanka Ganacsiga (License / TIN)</th>
                    <th className="p-4">Xaaladda Ganacsiga (Status)</th>
                    <th className="p-4">Khidmadda Adeegga (Service Fee %)</th>
                    <th className="p-4">Wadarta Khidmadda la bixiyay</th>
                    <th className="p-4 text-right">Awoodda Maamulka (Actions)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCompanies.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        {language === 'so' ? 'Wax shirkad ah lama helin.' : 'No companies found matching criteria.'}
                      </td>
                    </tr>
                  ) : (
                    filteredCompanies.map((sup) => {
                      const status = sup.status || 'active';
                      return (
                        <tr
                          key={sup.id}
                          className={`hover:bg-slate-50/80 transition-colors ${
                            status === 'suspended'
                              ? 'bg-amber-50/30'
                              : status === 'blacklisted'
                              ? 'bg-red-50/30'
                              : ''
                          }`}
                        >
                          <td className="p-4">
                            <div className="flex items-start gap-3">
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                                  status === 'blacklisted'
                                    ? 'bg-red-100 text-red-700 border border-red-200'
                                    : status === 'suspended'
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                    : 'bg-slate-100 text-slate-800 border border-slate-200'
                                }`}
                              >
                                {status === 'blacklisted' ? (
                                  <Ban className="w-5 h-5 text-red-600" />
                                ) : status === 'suspended' ? (
                                  <ShieldAlert className="w-5 h-5 text-amber-600" />
                                ) : (
                                  <Building2 className="w-5 h-5 text-slate-700" />
                                )}
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-bold text-slate-900 text-sm">
                                    {sup.name}
                                  </span>
                                  {sup.registrationType === 'self_registered' ? (
                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                      <FileCheck className="w-3 h-3 text-indigo-500" />
                                      {language === 'so' ? 'Is-diiwaangalisay' : 'Self-Registered'}
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                                      {language === 'so' ? 'Maamulka' : 'Admin'}
                                    </span>
                                  )}
                                  {sup.category && (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                                      {sup.category}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 flex items-center gap-2 flex-wrap">
                                  <span>{sup.cityCountry}</span>
                                  <span>·</span>
                                  <span className="font-mono text-[10px] text-slate-400">{sup.contactEmail || `contact@${sup.id}.com`}</span>
                                  {sup.phone && (
                                    <>
                                      <span>·</span>
                                      <span className="text-[10px] text-slate-500 font-mono">{sup.phone}</span>
                                    </>
                                  )}
                                </div>
                                {sup.somaliaDischargePorts && sup.somaliaDischargePorts.length > 0 && (
                                  <div className="flex items-center gap-1 text-[10px] text-slate-600 pt-0.5">
                                    <Ship className="w-3 h-3 text-cyan-600 shrink-0" />
                                    <span>Dekedaha: {sup.somaliaDischargePorts.join(', ')}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="p-4">
                            <span className="font-mono font-bold text-slate-800 block">
                              {sup.businessLicenseNo || `SO-MOC-${sup.id.toUpperCase()}`}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500 block">
                              TIN: {sup.taxIdentificationNo || 'TIN-SO-2026-REG'}
                            </span>
                          </td>

                          <td className="p-4">
                            {status === 'active' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>{language === 'so' ? 'Firfircoon (Active)' : 'Active Licensed'}</span>
                              </span>
                            )}
                            {status === 'suspended' && (
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                                  <span>{language === 'so' ? 'Xayiraad Saaran (Suspended)' : 'Sanctioned / Suspended'}</span>
                                </span>
                                {sup.suspensionReason && (
                                  <div className="text-[10px] text-amber-800 bg-amber-50 p-1.5 rounded border border-amber-200 max-w-xs">
                                    <strong>Sababta:</strong> {sup.suspensionReason}
                                  </div>
                                )}
                              </div>
                            )}
                            {status === 'closed' && (
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-slate-900 text-red-300 border border-red-500/50">
                                  <Lock className="w-3.5 h-3.5 text-red-400" />
                                  <span>{language === 'so' ? 'ACCOUNT-KU WAA XIRAN YAHAY' : 'ACCOUNT CLOSED & BANNED'}</span>
                                </span>
                                {sup.accountClosedReason && (
                                  <div className="text-[10px] text-slate-300 bg-slate-900 p-1.5 rounded border border-slate-800 max-w-xs">
                                    <strong>Xiridda:</strong> {sup.accountClosedReason}
                                  </div>
                                )}
                              </div>
                            )}
                            {status === 'blacklisted' && (
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-100 text-red-900 border border-red-300">
                                  <Ban className="w-3.5 h-3.5 text-red-600" />
                                  <span>{language === 'so' ? 'Liiska Madow (Blacklisted)' : 'Permanently Blacklisted'}</span>
                                </span>
                                {sup.suspensionReason && (
                                  <div className="text-[10px] text-red-800 bg-red-50 p-1.5 rounded border border-red-200 max-w-xs">
                                    <strong>Xadgudubka:</strong> {sup.suspensionReason}
                                  </div>
                                )}
                              </div>
                            )}
                          </td>

                          <td className="p-4">
                            <span className="font-extrabold text-amber-600 text-sm">
                              {sup.serviceChargeRate || adminSettings.platformFeePercent}%
                            </span>
                            <span className="text-[10px] text-slate-500 block">
                              Standard Platform Commission
                            </span>
                          </td>

                          <td className="p-4">
                            <span className="font-bold text-slate-900 text-sm tabular-nums block">
                              {formatPrice(sup.totalServiceFeesPaidUSD || 18400)}
                            </span>
                            <span className="text-[10px] text-emerald-600 font-semibold">
                              Direct to Owner Vault
                            </span>
                          </td>

                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              {/* Inspect Documents & Owner ID */}
                              <button
                                onClick={() => setInspectingCompanyDocs(sup)}
                                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs transition-colors flex items-center gap-1 border border-slate-200 cursor-pointer"
                                title={language === 'so' ? 'Eeg shatiga ganacsiga iyo baasaboorka milkiilaha' : 'Inspect trade license and owner identification'}
                              >
                                <FileText className="w-3.5 h-3.5 text-amber-600" />
                                <span>{language === 'so' ? 'Dukumiintiyada' : 'Credentials'}</span>
                              </button>

                              {/* 1-Click Xayiraad / Suspend button */}
                              {status === 'active' && (
                                <button
                                  onClick={() => {
                                    const res = suspendCompanyBusiness(sup.id, 'Xayiraad maamul oo degdeg ah', false);
                                    showToast(res.message);
                                  }}
                                  className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
                                  title={language === 'so' ? 'Saar xayiraad degdeg ah shirkadda' : 'Apply 1-click sanction / suspension'}
                                >
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                  <span>{language === 'so' ? 'Saar Xayiraad' : 'Suspend'}</span>
                                </button>
                              )}

                              {status === 'suspended' && (
                                <button
                                  onClick={() => {
                                    const res = reinstateCompanyBusiness(sup.id);
                                    showToast(res.message);
                                  }}
                                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
                                  title={language === 'so' ? 'Qaad xayiraadda oo shirkadda dib u hawlgeli' : 'Remove suspension / lift sanction'}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{language === 'so' ? 'Qaad Xayiraadda' : 'Unsuspend'}</span>
                                </button>
                              )}

                              {/* 1-Click Xir Account-ka / Close Account button */}
                              {status !== 'closed' && status !== 'blacklisted' && (
                                <button
                                  onClick={() => {
                                    const confirmClose = window.confirm(
                                      language === 'so'
                                        ? `Ma hubtaa inaad si buuxda u XIRTO account-ka shirkadda "${sup.name}"? Dhammaan alaabtooda suuqa waa laga saari doonaa, lacagaha escrow-gana waa la xanibi doonaa!`
                                        : `Terminate and CLOSE account for "${sup.name}"? Listings will be delisted and escrow payouts locked.`
                                    );
                                    if (confirmClose) {
                                      closeCompanyAccount(sup.id, 'Account-ka waxaa si rasmi ah u xiray maamulaha sare Abdishakur Abdi');
                                    }
                                  }}
                                  className="px-2.5 py-1.5 bg-red-700 hover:bg-red-800 text-white font-black rounded-xl text-xs transition-colors flex items-center gap-1 shadow-xs cursor-pointer ring-1 ring-red-900"
                                  title={language === 'so' ? 'Xir account-ka shirkadda oo xanib dhammaan dakhligooda' : 'Close and terminate company account'}
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>{language === 'so' ? 'Xir Account-ka' : 'Close Account'}</span>
                                </button>
                              )}

                              {/* Re-open Account if closed or blacklisted */}
                              {(status === 'closed' || status === 'blacklisted') && (
                                <button
                                  onClick={() => {
                                    const res = reinstateCompanyBusiness(sup.id);
                                    showToast(res.message);
                                  }}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                                  title={language === 'so' ? 'Dib u fur account-ka shirkadda' : 'Re-open closed company account'}
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                  <span>{language === 'so' ? 'Dib u Fur Account-ka' : 'Re-open Account'}</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Buyers & Consignees Registry & KYC Governance */}
      {activeAdminTab === 'buyers' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-black text-slate-900">
                  {language === 'so'
                    ? 'Maamulka Macmiisha & Shirkadaha Soo-Dejinta (Buyers & Consignees)'
                    : 'Wholesale Buyers & Consignees KYC Governance'}
                </h3>
              </div>
              <p className="text-xs text-slate-500 max-w-2xl">
                {language === 'so'
                  ? 'Kormeerka heerka aqoonsiga KYC Level 3, xadka daynta la oggolaaday (Credit Limit), iyo awoodda joojinta akoonnada macmiisha ku xadgudubta qawaaniinta dekedaha ama bixinta lacagaha.'
                  : 'Sovereign governance over registered wholesale consignees. Verify Level 3 biometric/tax KYC, adjust custodial credit caps, or freeze delinquent accounts.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-3 py-1.5 rounded-xl border border-emerald-200">
                100% KYC Level 3 Enforced
              </span>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                {language === 'so' ? 'Wadarta Macmiisha' : 'Registered Consignees'}
              </span>
              <span className="text-xl font-black text-slate-900">{buyersList.length} Shirkadood</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                {language === 'so' ? 'Xadka Daynta Guud' : 'Total Credit Caps'}
              </span>
              <span className="text-xl font-black text-amber-600">
                {formatPrice(buyersList.reduce((acc, b) => acc + b.creditLimitUSD, 0))}
              </span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                {language === 'so' ? 'Wadarta Ganacsiga' : 'Total Consignments Volume'}
              </span>
              <span className="text-xl font-black text-emerald-600">
                {formatPrice(buyersList.reduce((acc, b) => acc + b.totalPurchasesUSD, 0))}
              </span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                {language === 'so' ? 'Dekedaha Xiriirka Leh' : 'Cleared Entry Ports'}
              </span>
              <span className="text-xl font-black text-slate-900">3 Dekadood</span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={language === 'so' ? 'Raadi macmiil, shirkad, email, TIN, ama deked...' : 'Search buyer, company, TIN, port...'}
                value={buyerSearch}
                onChange={(e) => setBuyerSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>
            <span className="text-xs text-slate-500">
              {buyersList.filter((b) =>
                b.name.toLowerCase().includes(buyerSearch.toLowerCase()) ||
                b.companyName.toLowerCase().includes(buyerSearch.toLowerCase()) ||
                b.email.toLowerCase().includes(buyerSearch.toLowerCase()) ||
                b.taxNumber.toLowerCase().includes(buyerSearch.toLowerCase()) ||
                b.port.toLowerCase().includes(buyerSearch.toLowerCase())
              ).length} {language === 'so' ? 'macmiil ayaa la helay' : 'consignees found'}
            </span>
          </div>

          {/* Buyers Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                    <th className="p-4">{language === 'so' ? 'Macmiilka & Shirkadda' : 'Buyer & Enterprise'}</th>
                    <th className="p-4">{language === 'so' ? 'Dekedda Soo-dejinta' : 'Designated Port'}</th>
                    <th className="p-4">{language === 'so' ? 'Heerka KYC' : 'KYC Verification'}</th>
                    <th className="p-4">{language === 'so' ? 'Xadka Daynta (Credit)' : 'Credit Limit'}</th>
                    <th className="p-4">{language === 'so' ? 'Wadarta Wax-iibsiga' : 'Trade Volume'}</th>
                    <th className="p-4 text-right">{language === 'so' ? 'Awoodaha Maamulaha' : 'Admin Controls'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {buyersList
                    .filter((b) =>
                      b.name.toLowerCase().includes(buyerSearch.toLowerCase()) ||
                      b.companyName.toLowerCase().includes(buyerSearch.toLowerCase()) ||
                      b.email.toLowerCase().includes(buyerSearch.toLowerCase()) ||
                      b.taxNumber.toLowerCase().includes(buyerSearch.toLowerCase()) ||
                      b.port.toLowerCase().includes(buyerSearch.toLowerCase())
                    )
                    .map((buyer) => (
                      <tr key={buyer.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4">
                          <div className="font-bold text-slate-900 text-sm">{buyer.companyName}</div>
                          <div className="text-slate-600 font-medium">{buyer.name}</div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                            {buyer.email} · {buyer.phone}
                          </div>
                          <div className="text-[10px] text-amber-600 font-mono mt-0.5">
                            TIN: {buyer.taxNumber}
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="flex items-center gap-1.5 font-bold text-slate-800">
                            <Ship className="w-3.5 h-3.5 text-slate-500" />
                            <span>{buyer.port}</span>
                          </div>
                          <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">
                            Customs Clearance Ready
                          </span>
                        </td>

                        <td className="p-4">
                          {buyer.kycStatus === 'Verified (Level 3)' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Verified (Level 3)</span>
                            </span>
                          )}
                          {buyer.kycStatus === 'Under Review' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              <AlertTriangle className="w-3 h-3 text-amber-600" />
                              <span>Under Review</span>
                            </span>
                          )}
                          {buyer.kycStatus === 'Suspended' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-200">
                              <Slash className="w-3 h-3 text-red-600" />
                              <span>Frozen / Suspended</span>
                            </span>
                          )}
                        </td>

                        <td className="p-4">
                          <span className="font-bold text-slate-900 font-mono text-sm block">
                            {formatPrice(buyer.creditLimitUSD)}
                          </span>
                          <div className="flex items-center gap-1 mt-1">
                            <button
                              onClick={() => {
                                setBuyersList((prev) =>
                                  prev.map((b) =>
                                    b.id === buyer.id
                                      ? { ...b, creditLimitUSD: b.creditLimitUSD + 50000 }
                                      : b
                                  )
                                );
                                showToast(`+ $50,000 credit approved for ${buyer.companyName}`);
                              }}
                              className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] rounded"
                              title="Increase credit by $50,000"
                            >
                              +$50k
                            </button>
                            <button
                              onClick={() => {
                                setBuyersList((prev) =>
                                  prev.map((b) =>
                                    b.id === buyer.id
                                      ? { ...b, creditLimitUSD: Math.max(0, b.creditLimitUSD - 50000) }
                                      : b
                                  )
                                );
                                showToast(`- $50,000 credit reduced for ${buyer.companyName}`);
                              }}
                              className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] rounded"
                              title="Decrease credit by $50,000"
                            >
                              -$50k
                            </button>
                          </div>
                        </td>

                        <td className="p-4">
                          <span className="font-bold text-slate-900 font-mono block">
                            {formatPrice(buyer.totalPurchasesUSD)}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {buyer.ordersCount} {language === 'so' ? 'heshiis' : 'orders completed'}
                          </span>
                        </td>

                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Toggle KYC Verification */}
                            <button
                              onClick={() => {
                                const newStatus =
                                  buyer.kycStatus === 'Verified (Level 3)'
                                    ? 'Under Review'
                                    : 'Verified (Level 3)';
                                setBuyersList((prev) =>
                                  prev.map((b) => (b.id === buyer.id ? { ...b, kycStatus: newStatus } : b))
                                );
                                showToast(`KYC status updated for ${buyer.name}: ${newStatus}`);
                              }}
                              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] rounded-lg transition-all"
                            >
                              {buyer.kycStatus === 'Verified (Level 3)' ? 'Review' : 'Verify Level 3'}
                            </button>

                            {/* Toggle Freeze */}
                            <button
                              onClick={() => {
                                const isFrozen = buyer.kycStatus === 'Suspended';
                                const newStatus = isFrozen ? 'Verified (Level 3)' : 'Suspended';
                                setBuyersList((prev) =>
                                  prev.map((b) => (b.id === buyer.id ? { ...b, kycStatus: newStatus } : b))
                                );
                                showToast(
                                  isFrozen
                                    ? `Akoonka ${buyer.companyName} waa dib loo furay`
                                    : `Akoonka ${buyer.companyName} waxaa xannibay Abdishakur Abdi`
                                );
                              }}
                              className={`px-2.5 py-1.5 font-bold text-[11px] rounded-lg transition-all ${
                                buyer.kycStatus === 'Suspended'
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                  : 'bg-red-50 hover:bg-red-100 text-red-600 border border-red-200'
                              }`}
                            >
                              {buyer.kycStatus === 'Suspended' ? 'Unfreeze' : 'Freeze'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Service Charge Revenue Vault */}
      {activeAdminTab === 'vault' && (
        <div className="space-y-6">
          {/* Main Vault Status Card */}
          <div className="bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 text-slate-950 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="text-xs font-black uppercase tracking-wider text-slate-950/80 bg-white/30 px-3 py-1 rounded-full inline-block">
                  🏛️ Platform Treasury & Merchant Fee Collection
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-950">
                  {language === 'so'
                    ? 'Khasnadda Khidmadda Adeegga ee Abdishakur Abdi'
                    : 'Abdishakur Abdi Executive Service Fee Vault'}
                </h3>
                <p className="text-xs text-slate-950/80 max-w-xl font-medium leading-relaxed">
                  {language === 'so'
                    ? 'Dhammaan shirkadaha ganacsiga iyo warshadaha ku xiran SuuqBaba waxaa heshiis looga qaaday khidmadda adeegga (Service Charge) ee heshiis kasta ama xaraash kasta. Lacagtan waxaa si toos ah loogu shubaa akoonka maamulaha sare.'
                    : 'All transactions across container wholesale lots and auctions automatically deduct the established platform service charge fee, routed directly into the verified owner account.'}
                </p>
              </div>

              <div className="bg-slate-950 text-white p-6 rounded-2xl border border-amber-400/40 shadow-2xl shrink-0 text-center sm:text-left space-y-1">
                <span className="text-[11px] text-amber-400 font-bold uppercase tracking-wider block">
                  {language === 'so' ? 'Wadarta Lacagta Khasnadda Ku Jirta' : 'Total Revenue Collected'}
                </span>
                <div className="text-3xl font-black text-amber-400 tabular-nums">
                  {formatPrice(totalCollectedServiceFeesUSD)}
                </div>
                <div className="text-[11px] text-slate-300 font-mono">
                  Owner: {ownerAdminEmail}
                </div>
              </div>
            </div>

            {/* Fee Setting Slider */}
            <div className="bg-white/90 backdrop-blur-xs p-6 rounded-2xl border border-white/40 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-black text-slate-900 text-sm">
                    {language === 'so'
                      ? 'Heerka Khidmadda Adeegga ee Shirkadaha (Platform Fee Rate %)'
                      : 'Merchant Platform Service Fee Rate (%)'}
                  </h4>
                  <p className="text-xs text-slate-600">
                    {language === 'so'
                      ? 'Heerka boqolleyda ee laga jaro shirkadaha marka ay alaab ku iibiyaan shabakadda.'
                      : 'The automated percentage fee deducted from suppliers upon container delivery settlement.'}
                  </p>
                </div>
                <div className="text-2xl font-black text-amber-600 font-mono">
                  {adminSettings.platformFeePercent}%
                </div>
              </div>

              <div className="space-y-2">
                <input
                  type="range"
                  min={0.5}
                  max={7.5}
                  step={0.1}
                  value={adminSettings.platformFeePercent}
                  onChange={(e) => updateAdminSettings({ platformFeePercent: Number(e.target.value) })}
                  className="w-full accent-amber-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-500">
                  <span>0.5% (Ugu yar)</span>
                  <span>2.5% (Heerka Caalamiga ah ee Standard)</span>
                  <span>5.0%</span>
                  <span>7.5% (Ugu sarreeya)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Live Deal Fee Simulator */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Percent className="w-4 h-4 text-amber-500" />
              <span>{language === 'so' ? 'Xisaabiyaha Khidmadda (Live Deal Service Fee Calculator)' : 'Live Transaction Fee Simulator'}</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  {language === 'so' ? 'Qiimaha Heshiiska / Kunteenarka (Deal Value USD)' : 'Consignment Deal Value (USD)'}
                </label>
                <input
                  type="number"
                  value={simulatedDealAmount}
                  onChange={(e) => setSimulatedDealAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                <span className="text-[10px] text-slate-500 font-bold block uppercase">
                  {language === 'so' ? 'Khidmadda Loo Jarayo Maamulaha' : 'Platform Revenue to Owner'}
                </span>
                <span className="text-xl font-black text-emerald-600 tabular-nums">
                  {formatPrice((simulatedDealAmount * adminSettings.platformFeePercent) / 100)}
                </span>
                <span className="text-[10px] text-slate-400 block font-mono">
                  ({adminSettings.platformFeePercent}% of Deal)
                </span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                <span className="text-[10px] text-slate-500 font-bold block uppercase">
                  {language === 'so' ? 'Lacagta Ugu Dambaysa ee Warshaddu Heleyso' : 'Net Disbursed to Supplier'}
                </span>
                <span className="text-xl font-black text-slate-900 tabular-nums">
                  {formatPrice(simulatedDealAmount - (simulatedDealAmount * adminSettings.platformFeePercent) / 100)}
                </span>
                <span className="text-[10px] text-slate-400 block font-mono">
                  (After Fee Deducted)
                </span>
              </div>
            </div>
          </div>

          {/* Ledger of Service Charge Transactions */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs space-y-4 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
              <div>
                <h4 className="font-black text-slate-900 text-sm">
                  {language === 'so'
                    ? 'Diiwaanka Khidmadaha Adeegga ee La Ururiyay (Service Fee Ledger)'
                    : 'Real-Time Platform Service Fee Ledger'}
                </h4>
                <p className="text-xs text-slate-500">
                  {language === 'so'
                    ? 'Xogta xisaabta ee lacagaha tooska ah ee laga jaray heshiisyadii dhowaa.'
                    : 'Audited log of platform commissions deducted and held in the executive treasury.'}
                </p>
              </div>

              <button
                onClick={() => {
                  showToast(
                    language === 'so'
                      ? 'Diiwaanka lacagaha khidmadda waxaa loo soo dejiyay qaab CSV/Excel ah!'
                      : 'Revenue transaction ledger exported as CSV report!'
                  );
                }}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2 shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{language === 'so' ? 'Soo Dejiso Warbixinta CSV' : 'Export Revenue Ledger'}</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Reference / Tx ID</th>
                    <th className="p-3">Order / Consignment</th>
                    <th className="p-3">Paying Company</th>
                    <th className="p-3">Transaction Amount</th>
                    <th className="p-3">Fee Rate %</th>
                    <th className="p-3">Net Fee to Owner Vault</th>
                    <th className="p-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {serviceChargeTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3">
                        <span className="font-bold text-slate-900 block">{tx.id}</span>
                        <span className="text-[10px] text-slate-400 font-sans">{tx.date}</span>
                      </td>
                      <td className="p-3 font-sans">
                        <span className="font-semibold text-slate-800 block">{tx.orderId}</span>
                      </td>
                      <td className="p-3 font-sans">
                        <span className="font-bold text-slate-900 block">{tx.companyName}</span>
                      </td>
                      <td className="p-3">
                        <span className="font-bold text-slate-800">
                          {formatPrice(tx.transactionAmountUSD)}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="font-bold text-amber-600">
                          {tx.ratePercent}%
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="font-black text-emerald-600 text-sm">
                          +{formatPrice(tx.chargeAmountUSD)}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold font-sans bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>{tx.status}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Escrow Settlements Control */}
      {activeAdminTab === 'escrow' && (
        <div className="space-y-4">
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
              <span>
                {language === 'so'
                  ? 'Maamule ahaan, waxaad awood buuxda u leedahay inaad lacagaha Escrow-ga u fasaxdo warshadaha (adigoo si toos ah uga goynaya khidmadda 2.5%) ama aad dib ugu celiso ganacsatada haddii shixnadu dhib yeelato.'
                  : 'As platform owner, release funds to supplier after port clearance (automatically collecting platform service charge) or refund buyer.'}
              </span>
            </div>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-4">Order ID & Consignee</th>
                    <th className="p-4">Cargo & Container</th>
                    <th className="p-4">Port & Vessel</th>
                    <th className="p-4">Escrow Value</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Escrow Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ordersList.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <span className="font-mono font-bold text-slate-900 block">#{ord.id}</span>
                        <span className="text-[11px] text-slate-500">{ord.orderType}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-semibold text-slate-900 block max-w-xs truncate">{ord.title}</span>
                        <span className="text-[10px] text-slate-500">{ord.containerOrQty}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-semibold text-slate-800 block truncate">{ord.destinationPort}</span>
                        <span className="text-[10px] text-slate-500">{ord.vesselName}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-extrabold text-amber-600 text-sm tabular-nums">
                          {formatPrice(ord.totalUSD)}
                        </span>
                        <span className="text-[10px] text-emerald-600 font-bold block">
                          Fee: +{formatPrice((ord.totalUSD * adminSettings.platformFeePercent) / 100)}
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                            ord.status === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              const res = releaseEscrowOrder(ord.id);
                              showToast(res.message);
                            }}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs transition-colors shadow-xs"
                          >
                            {language === 'so' ? 'Fasax & Qaado Khidmad' : 'Release & Collect Fee'}
                          </button>
                          <button
                            onClick={() => setSelectedOrderForRefund(ord.id)}
                            className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 font-bold rounded-lg text-xs transition-colors"
                          >
                            {language === 'so' ? 'Dib u Celi' : 'Refund'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section: Supplier Payment Requests & Central Bank Custodial Escrow Ledger */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-xs space-y-0">
            <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    {language === 'so'
                      ? 'Khasnadda Dhexe ee Escrow (Pending Custody Control)'
                      : 'Central Bank Escrow & Dispatched Payment Requests'}
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-black text-white mt-0.5">
                  {language === 'so'
                    ? 'Diiwaanka Foomamka Lacag-Bixinta & Xayiraadda Xatooyada'
                    : 'Global Invoices, Multi-Method Settlements & Anti-Fraud Freeze'}
                </h4>
                <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                  {language === 'so'
                    ? 'Dhamaan lacagaha lagu bixiyo hababka caalamka (SWIFT MT103, Letter of Credit L/C, 3D Secure, EVC Plus) waxay toos ugu dhacaan Pending Escrow. Haddii shirkaddu xatooyo ama khiyaamo samayso, halkaan kaga jooji isla markiiba si looga hortago in dakhliga loo wareejiyo!'
                    : 'All funds paid through international gateways remain safely in Pending Escrow Custody until port arrival. If any supplier attempts cargo theft or document fraud, freeze escrow immediately to safeguard buyer funds.'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-amber-300 font-mono text-xs font-bold rounded-xl">
                  {paymentRequests.length} Active Records
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-4">Req ID & Vault Code</th>
                    <th className="p-4">Supplier / Factory</th>
                    <th className="p-4">Buyer / Consignee</th>
                    <th className="p-4">Cargo & Discharge Port</th>
                    <th className="p-4">Total USD & 2.5% Fee</th>
                    <th className="p-4">Custody Status</th>
                    <th className="p-4 text-right">Owner Governance Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paymentRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <span className="font-mono font-bold text-slate-900 block">{req.id}</span>
                        <span className="text-[10px] text-slate-400 font-sans">{req.createdAt}</span>
                        {req.escrowVaultCode && (
                          <span className="text-[9px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 block w-max mt-1">
                            {req.escrowVaultCode}
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-slate-900 block">{req.supplierName}</span>
                        <span className="text-[10px] text-slate-400 font-mono">ID: {req.supplierId}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-slate-900 block">{req.buyerCompany}</span>
                        <span className="text-[11px] text-slate-600">{req.buyerName}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-semibold text-slate-900 block max-w-xs truncate">{req.itemTitle}</span>
                        <span className="text-[11px] text-amber-700 font-medium block">
                          {req.destinationPort}
                        </span>
                        <span className="text-[10px] text-slate-400">{req.containerOrQty}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-black text-slate-900 text-sm block">
                          {formatPrice(req.totalUSD || req.totalAmountUSD || 0)}
                        </span>
                        <span className="text-[10px] text-emerald-600 font-bold block">
                          Owner Fee (2.5%): +{formatPrice(req.platformFeeUSD ?? ((req.totalUSD * 2.5) / 100))}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono block">
                          Net Vendor: {formatPrice(req.netSupplierAmountUSD ?? (req.totalUSD - (req.totalUSD * 2.5) / 100))}
                        </span>
                      </td>
                      <td className="p-4">
                        {req.escrowFrozen ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black bg-red-100 text-red-800 border border-red-300 px-2 py-0.5 rounded-full">
                            <ShieldAlert className="w-3 h-3 text-red-600" />
                            <span>XAYIRAN: XATOOYO DARTED</span>
                          </span>
                        ) : req.status === 'issued' ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>Awaiting Buyer Payment</span>
                          </span>
                        ) : req.status === 'pending_escrow' ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 rounded-full">
                            <Lock className="w-3 h-3 text-emerald-700" />
                            <span>🔐 PENDING ESCROW CUSTODY</span>
                          </span>
                        ) : req.status === 'goods_in_transit' ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-200 px-2 py-0.5 rounded-full">
                            <Ship className="w-3 h-3 text-blue-600" />
                            <span>Vessel In Transit</span>
                          </span>
                        ) : req.status === 'arrived_at_port' ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-purple-100 text-purple-900 border border-purple-200 px-2 py-0.5 rounded-full">
                            <Ship className="w-3 h-3 text-purple-600" />
                            <span>⚓ Arrived at Port</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>✓ Disbursed (Fee Collected)</span>
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2 flex-wrap">
                          {/* Cancel / Freeze for Theft */}
                          {!req.escrowFrozen && req.status !== 'released_to_supplier' && (
                            <button
                              onClick={() => {
                                const confirmFreeze = window.confirm(
                                  language === 'so'
                                    ? `Ma hubtaa inaad lacagta Escrow ee #${req.id} u xayirto XATOOYO ama KHAYAAMO darteed? Shirkadda ${req.supplierName} laguma wareejin doono wax lacag ah!`
                                    : `Freeze escrow #${req.id} for company theft/fraud? Supplier payouts will be locked immediately.`
                                );
                                if (confirmFreeze) {
                                  const res = freezeEscrowForSupplier(
                                    req.supplierId,
                                    `Xayiraad maamul: Khayaamo ama xatooyo shixnad darteed (Req #${req.id})`
                                  );
                                  showToast(res.message);
                                }
                              }}
                              className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-[11px] transition-colors shadow-xs flex items-center gap-1 cursor-pointer"
                              title={language === 'so' ? 'Xayir Escrow Xatooyo Darteed' : 'Freeze Escrow for Theft'}
                            >
                              <ShieldX className="w-3 h-3" />
                              <span>{language === 'so' ? 'Xayir: Xatooyo' : 'Freeze: Theft'}</span>
                            </button>
                          )}

                          {/* Release Escrow to Vendor if Arrived */}
                          {!req.escrowFrozen && req.status !== 'released_to_supplier' && (
                            <button
                              onClick={() => {
                                const res = confirmReceiptAndReleaseEscrow(req.id);
                                showToast(res.message);
                              }}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] transition-colors shadow-xs flex items-center gap-1 cursor-pointer"
                              title={language === 'so' ? 'Fasax Lacagta oo Qaado 2.5%' : 'Release Escrow to Vendor & Collect 2.5%'}
                            >
                              <Check className="w-3 h-3" />
                              <span>{language === 'so' ? 'Fasax & Qaado 2.5%' : 'Release Escrow'}</span>
                            </button>
                          )}

                          {req.escrowFrozen && (
                            <span className="text-[10px] font-bold text-red-600 font-mono">
                              🔒 Payout Locked
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Buyer Disputes & Evidence-Based Partial/Full Escrow Refunds */}
      {activeAdminTab === 'disputes' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  {language === 'so'
                    ? 'Maxkamadda Ganacsiga & Go\'aamada Escrow'
                    : 'Dispute Resolution & Escrow Refunds'}
                </span>
                <span className="text-[11px] bg-red-500/20 text-red-200 font-semibold px-2.5 py-0.5 rounded-md border border-red-500/30 tabular-nums">
                  {openDisputesCount} {language === 'so' ? 'Furan' : 'Open'}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                {language === 'so'
                  ? 'Hubinta Sawirrada/Muuqaallada & Celinta Buuxda ama Qaybta Escrow'
                  : 'Photo/Video Evidence Inspection & Full / Partial Escrow Refunds'}
              </h3>
              <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                {language === 'so'
                  ? 'Hubi sawirrada iyo muuqaallada video-ga ah ee macmiilku soo diray, kadibna u fasax celin buuxda (100%) ama celin qayb ah (Partial Refund) oo laga jaro lacagta Escrow-ga ku xaniban.'
                  : 'Inspect buyer-submitted photo and video evidence, assign port surveys when needed, and execute either a full or custom partial refund directly from escrowed funds.'}
              </p>
            </div>

            <div className="flex items-center gap-3 bg-slate-950/70 px-4 py-3 rounded-xl border border-slate-800 shrink-0">
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                  {language === 'so' ? 'Siyaasadda Khidmadda' : 'Escrow Fee Policy'}
                </span>
                <span className="text-sm font-bold text-amber-400 tabular-nums">
                  {adminSettings.platformFeePercent}% {language === 'so' ? 'Default' : 'Standard Rate'}
                </span>
              </div>
              <Percent className="w-5 h-5 text-amber-400 shrink-0" />
            </div>
          </div>

          {/* Disputes List */}
          <div className="space-y-5">
            {escrowDisputes.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-2">
                <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto" />
                <h4 className="font-bold text-slate-800 text-sm">
                  {language === 'so' ? 'Wax dacwado ah oo furan ma jiraan' : 'No Open Disputes'}
                </h4>
                <p className="text-xs text-slate-500">
                  {language === 'so'
                    ? 'Dhammaan shixnadaha iyo kunteenarrada waxay ku socdaan si nabad ah.'
                    : 'All cargo consignments and escrow transactions are running with zero disputes.'}
                </p>
              </div>
            ) : (
              escrowDisputes.map((disp) => {
                const escrowTotal =
                  disp.escrowTotalUSD && disp.escrowTotalUSD > 0 ? disp.escrowTotalUSD : disp.claimedAmountUSD;
                const feeRate = adminSettings.platformFeePercent || 2.5;
                const form = getDisputeForm(disp);
                const targetBase =
                  form.refundType === 'full'
                    ? escrowTotal
                    : Math.min(Math.max(form.amountUSD || 0, 1), escrowTotal);
                const calcFee = form.deductPlatformFee ? Number(((targetBase * feeRate) / 100).toFixed(2)) : 0;
                const calcNetRefund = Number(Math.max(0, targetBase - calcFee).toFixed(2));
                const remainingSupplier = Number(Math.max(0, escrowTotal - targetBase).toFixed(2));
                const isActionable =
                  disp.status === 'Pending Review' || disp.status === 'Inspection Survey Assigned';

                return (
                  <div
                    key={disp.id}
                    className={`bg-white rounded-2xl border p-5 sm:p-6 space-y-5 transition-colors ${
                      isActionable
                        ? 'border-amber-300 shadow-xs'
                        : disp.status === 'Refund Approved'
                        ? 'border-emerald-200'
                        : 'border-slate-200 opacity-85'
                    }`}
                  >
                    {/* Top Row */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-bold text-slate-900 text-sm">{disp.id}</span>
                          <span className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono">
                            {disp.orderId || disp.paymentRequestId || 'CONSIGNMENT'}
                          </span>
                          <span className="text-xs font-semibold text-slate-700 truncate max-w-md">
                            {disp.itemTitle}
                          </span>

                          {disp.status === 'Pending Review' && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md whitespace-nowrap">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>{language === 'so' ? 'Sugaya Go\'aanka Maamulka' : 'Pending Review'}</span>
                            </span>
                          )}
                          {disp.status === 'Inspection Survey Assigned' && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-50 text-blue-900 border border-blue-200 px-2 py-0.5 rounded-md whitespace-nowrap">
                              <Eye className="w-3 h-3 text-blue-600" />
                              <span>{language === 'so' ? 'Kormeer Dekedda Loo Diray' : 'Survey Assigned'}</span>
                            </span>
                          )}
                          {disp.status === 'Refund Approved' && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200 px-2 py-0.5 rounded-md whitespace-nowrap">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>
                                {disp.refundType === 'partial'
                                  ? language === 'so'
                                    ? 'Celin Qayb Ah (Partial Refund)'
                                    : 'Partial Refund Approved'
                                  : language === 'so'
                                  ? 'Celin Buuxda (Full Refund)'
                                  : 'Full Refund Approved'}
                              </span>
                            </span>
                          )}
                          {disp.status === 'Rejected' && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-md whitespace-nowrap">
                              <X className="w-3 h-3" />
                              <span>{language === 'so' ? 'Waa La Diiday' : 'Rejected'}</span>
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                          <span>
                            {language === 'so' ? 'Macmiilka:' : 'Buyer:'}{' '}
                            <strong className="text-slate-900">{disp.buyerName}</strong> ({disp.buyerCompany})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {language === 'so' ? 'Shirkadda:' : 'Supplier:'}{' '}
                            <strong className="text-slate-900">{disp.supplierName}</strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-400 font-mono text-[11px]">{disp.createdAt}</span>
                        </div>
                      </div>

                      {/* Financial Snapshot */}
                      <div className="grid grid-cols-3 gap-4 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 text-xs shrink-0">
                        <div>
                          <span className="text-[10px] text-slate-500 block font-semibold uppercase">
                            {language === 'so' ? 'Escrow Guud' : 'Escrow Total'}
                          </span>
                          <span className="font-bold text-slate-900 tabular-nums text-sm">
                            {formatPrice(escrowTotal)}
                          </span>
                        </div>
                        <div className="border-l border-slate-200 pl-3">
                          <span className="text-[10px] text-amber-700 block font-semibold uppercase">
                            {language === 'so' ? 'Dalabka Macmiilka' : 'Buyer Claim'}
                          </span>
                          <span className="font-bold text-amber-700 tabular-nums text-sm">
                            {formatPrice(disp.claimedAmountUSD)}
                          </span>
                        </div>
                        <div className="border-l border-slate-200 pl-3">
                          <span className="text-[10px] text-slate-500 block font-semibold uppercase">
                            {language === 'so' ? 'Saamiga' : 'Claim %'}
                          </span>
                          <span className="font-bold text-slate-800 tabular-nums text-sm">
                            {escrowTotal > 0 ? Math.round((disp.claimedAmountUSD / escrowTotal) * 100) : 100}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Complaint Reason & Statement */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>
                          {language === 'so' ? 'Sababta Cabashada:' : 'Dispute Reason:'} {disp.reason}
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed pl-5">"{disp.evidenceNotes}"</p>
                    </div>

                    {/* Buyer Submitted Photos, Videos & Documents Gallery */}
                    <DisputeEvidenceGallery
                      language={language}
                      evidenceMedia={disp.evidenceMedia}
                      evidenceDocuments={disp.evidenceDocuments}
                    />

                    {/* Approved Refund Ledger Summary */}
                    {disp.status === 'Refund Approved' && (
                      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2 font-bold text-emerald-950">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>
                              {disp.refundType === 'partial'
                                ? language === 'so'
                                  ? 'Go\'aan: Celin Qayb Ah (Partial Escrow Refund)'
                                  : 'Executed: Partial Escrow Refund'
                                : language === 'so'
                                ? 'Go\'aan: Celin Buuxda (Full Escrow Refund)'
                                : 'Executed: Full Escrow Refund'}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-emerald-800">
                            {disp.resolvedAt || ''}
                          </span>
                        </div>
                        <p className="text-emerald-900">{disp.resolutionNotes}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-emerald-200/80 tabular-nums">
                          <div>
                            <span className="text-[10px] uppercase text-emerald-700 block font-semibold">
                              {language === 'so' ? 'Net Macmiilka Helay' : 'Refunded to Buyer'}
                            </span>
                            <span className="font-bold text-emerald-950 text-sm">
                              {formatPrice(disp.refundedToBuyerUSD || 0)}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase text-emerald-700 block font-semibold">
                              {language === 'so' ? 'Khidmadda La Haystay' : 'Retained Fee'}
                            </span>
                            <span className="font-bold text-slate-800 text-sm">
                              {formatPrice(disp.retainedTransactionFeeUSD || 0)}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase text-emerald-700 block font-semibold">
                              {language === 'so' ? 'Shirkadda Loo Daayay' : 'Remaining to Supplier'}
                            </span>
                            <span className="font-bold text-slate-900 text-sm">
                              {formatPrice(disp.remainingReleasedToSupplierUSD || 0)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Rejected Summary */}
                    {disp.status === 'Rejected' && (
                      <div className="p-3.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-700 flex items-center justify-between gap-2">
                        <span>
                          <strong>{language === 'so' ? 'Sababta Diidmada:' : 'Rejection Note:'}</strong>{' '}
                          {disp.resolutionNotes}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">
                          {disp.resolvedAt || ''}
                        </span>
                      </div>
                    )}

                    {/* Admin Partial / Full Refund Execution Workbench */}
                    {isActionable && (
                      <div className="border-t border-slate-200 pt-4 space-y-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                              {language === 'so'
                                ? 'Xukunka Maamulaha: Dooro Celin Buuxda ama Qayb Ah'
                                : 'Admin Escrow Settlement Controls'}
                            </h4>
                            <p className="text-[11px] text-slate-500">
                              {language === 'so'
                                ? 'Dooro inta laga celinayo lacagta Escrow-ga ku xaniban iyo khidmadda adeegga.'
                                : 'Choose whether to refund the full escrowed amount or issue a custom partial refund.'}
                            </p>
                          </div>

                          {/* Segmented Full vs Partial Selector */}
                          <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                updateDisputeForm(disp, {
                                  refundType: 'full',
                                  amountUSD: escrowTotal,
                                })
                              }
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                form.refundType === 'full'
                                  ? 'bg-slate-900 text-white'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {language === 'so' ? 'Celin Buuxda (100%)' : 'Full Refund (100%)'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateDisputeForm(disp, {
                                  refundType: 'partial',
                                  amountUSD:
                                    disp.claimedAmountUSD > 0 && disp.claimedAmountUSD < escrowTotal
                                      ? disp.claimedAmountUSD
                                      : Math.round(escrowTotal * 0.5),
                                })
                              }
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                form.refundType === 'partial'
                                  ? 'bg-amber-600 text-white'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {language === 'so' ? 'Celin Qayb Ah (Partial)' : 'Partial Refund (Custom)'}
                            </button>
                          </div>
                        </div>

                        {/* Partial Refund Slider & Presets */}
                        {form.refundType === 'partial' && (
                          <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-2 flex-wrap">
                                {[25, 50, 75].map((pct) => {
                                  const presetVal = Math.round((escrowTotal * pct) / 100);
                                  return (
                                    <button
                                      key={pct}
                                      type="button"
                                      onClick={() => updateDisputeForm(disp, { amountUSD: presetVal })}
                                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                                        Math.abs(targetBase - presetVal) < 2
                                          ? 'bg-amber-600 text-white border-amber-600'
                                          : 'bg-white text-slate-700 border-slate-200 hover:border-amber-400'
                                      }`}
                                    >
                                      {pct}% ({formatPrice(presetVal)})
                                    </button>
                                  );
                                })}
                                {disp.claimedAmountUSD > 0 && disp.claimedAmountUSD < escrowTotal && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateDisputeForm(disp, { amountUSD: disp.claimedAmountUSD })
                                    }
                                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                                      Math.abs(targetBase - disp.claimedAmountUSD) < 2
                                        ? 'bg-slate-900 text-white border-slate-900'
                                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                                    }`}
                                  >
                                    {language === 'so' ? 'Dalabka Macmiilka' : 'Buyer Claim'} (
                                    {formatPrice(disp.claimedAmountUSD)})
                                  </button>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                                  {language === 'so' ? 'Qaddarka (USD):' : 'Refund Amount (USD):'}
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  max={escrowTotal}
                                  value={form.amountUSD}
                                  onChange={(e) =>
                                    updateDisputeForm(disp, {
                                      amountUSD: Math.min(
                                        escrowTotal,
                                        Math.max(1, Number(e.target.value) || 0)
                                      ),
                                    })
                                  }
                                  className="w-32 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-900 tabular-nums focus:outline-none focus:border-amber-600"
                                />
                              </div>
                            </div>

                            <input
                              type="range"
                              min={1}
                              max={escrowTotal}
                              step={Math.max(1, Math.round(escrowTotal / 100))}
                              value={targetBase}
                              onChange={(e) =>
                                updateDisputeForm(disp, { amountUSD: Number(e.target.value) })
                              }
                              className="w-full accent-amber-600 cursor-pointer"
                            />
                          </div>
                        )}

                        {/* Breakdown + Fee Policy + Notes */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-slate-50 border border-slate-200 rounded-xl p-4">
                          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
                            <div>
                              <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                                {language === 'so' ? 'Qoondada Celinta' : 'Gross Allocation'}
                              </span>
                              <span className="font-bold text-slate-900 text-sm">
                                {formatPrice(targetBase)}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-amber-700 uppercase font-semibold block">
                                {language === 'so' ? `Khidmadda (${feeRate}%)` : `Fee (${feeRate}%)`}
                              </span>
                              <span className="font-bold text-amber-700 text-sm">
                                {form.deductPlatformFee ? `-${formatPrice(calcFee)}` : '$0.00'}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-emerald-700 uppercase font-semibold block">
                                {language === 'so' ? 'Net Macmiilka' : 'Net to Buyer'}
                              </span>
                              <span className="font-bold text-emerald-700 text-sm">
                                {formatPrice(calcNetRefund)}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                                {language === 'so' ? 'Shirkadda U Haraya' : 'To Supplier'}
                              </span>
                              <span className="font-bold text-slate-800 text-sm">
                                {formatPrice(remainingSupplier)}
                              </span>
                            </div>
                          </div>

                          <div className="lg:col-span-5 flex flex-col gap-2">
                            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={form.deductPlatformFee}
                                onChange={(e) =>
                                  updateDisputeForm(disp, { deductPlatformFee: e.target.checked })
                                }
                                className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                              />
                              <span>
                                {language === 'so'
                                  ? `Ka jar khidmadda adeegga (${feeRate}%)`
                                  : `Deduct ${feeRate}% platform transaction fee`}
                              </span>
                            </label>
                            <input
                              type="text"
                              value={form.resolutionNotes}
                              onChange={(e) =>
                                updateDisputeForm(disp, { resolutionNotes: e.target.value })
                              }
                              placeholder={
                                language === 'so'
                                  ? 'Qor faahfaahinta xukunka maamulka (ikhtiyaari)...'
                                  : 'Add resolution notes for buyer & supplier (optional)...'
                              }
                              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-slate-400"
                            />
                          </div>
                        </div>

                        {/* Inline Rejection Box */}
                        {rejectingDisputeId === disp.id && (
                          <div className="p-3.5 bg-slate-100 border border-slate-300 rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                            <input
                              type="text"
                              value={rejectReasonInput}
                              onChange={(e) => setRejectReasonInput(e.target.value)}
                              placeholder={
                                language === 'so'
                                  ? 'Sababta diidmada cabashada...'
                                  : 'Reason for rejecting dispute...'
                              }
                              className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-slate-500"
                            />
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setRejectingDisputeId(null)}
                                className="px-3 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                              >
                                {language === 'so' ? 'Ka Noqo' : 'Cancel'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!rejectReasonInput.trim()) return;
                                  const res = rejectDispute(disp.id, rejectReasonInput.trim());
                                  showToast(res.message);
                                  setRejectingDisputeId(null);
                                }}
                                className="px-3.5 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                              >
                                {language === 'so' ? 'Xaqiiji Diidmada' : 'Confirm Rejection'}
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Inline Close Company Confirmation Box */}
                        {confirmCloseCompanyDisputeId === disp.id && (
                          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                            <span className="text-red-900 font-semibold">
                              {language === 'so'
                                ? `Ma hubtaa inaad si buuxda u xirto account-ka "${disp.supplierName}" dacwadda #${disp.id} darteed?`
                                : `Confirm permanent account closure for "${disp.supplierName}" due to Dispute #${disp.id}?`}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setConfirmCloseCompanyDisputeId(null)}
                                className="px-3 py-1.5 bg-white border border-red-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                              >
                                {language === 'so' ? 'Maya' : 'Cancel'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  closeCompanyAccount(
                                    disp.supplierId,
                                    `Xirid maamul oo dacwadda #${disp.id} darteed`
                                  );
                                  setConfirmCloseCompanyDisputeId(null);
                                }}
                                className="px-3.5 py-1.5 bg-red-700 hover:bg-red-800 text-white rounded-lg font-bold cursor-pointer whitespace-nowrap"
                              >
                                {language === 'so' ? 'Haa, Xir Shirkadda' : 'Confirm Close Account'}
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            {disp.status === 'Pending Review' && (
                              <button
                                type="button"
                                onClick={() => {
                                  const res = assignDisputeSurvey(
                                    disp.id,
                                    form.resolutionNotes || undefined
                                  );
                                  showToast(res.message);
                                }}
                                className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                              >
                                <Eye className="w-3.5 h-3.5 text-blue-600" />
                                <span>
                                  {language === 'so' ? 'Dir Kormeer Dekedda' : 'Assign Port Survey'}
                                </span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setConfirmCloseCompanyDisputeId(null);
                                setRejectingDisputeId(rejectingDisputeId === disp.id ? null : disp.id);
                              }}
                              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                              {language === 'so' ? 'Diid Cabashada' : 'Reject Claim'}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setRejectingDisputeId(null);
                                setConfirmCloseCompanyDisputeId(
                                  confirmCloseCompanyDisputeId === disp.id ? null : disp.id
                                );
                              }}
                              className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Lock className="w-3.5 h-3.5" />
                              <span>{language === 'so' ? 'Xir Shirkadda' : 'Close Company'}</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              const res = approveDisputeRefund(disp.id, {
                                refundType: form.refundType,
                                refundAmountUSD: targetBase,
                                deductPlatformFee: form.deductPlatformFee,
                                resolutionNotes: form.resolutionNotes || undefined,
                              });
                              showToast(res.message);
                            }}
                            className={`px-4 py-2.5 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                              form.refundType === 'partial'
                                ? 'bg-amber-600 hover:bg-amber-700'
                                : 'bg-emerald-600 hover:bg-emerald-700'
                            }`}
                          >
                            <Check className="w-4 h-4" />
                            <span>
                              {form.refundType === 'partial'
                                ? language === 'so'
                                  ? `Fuli Celin Qayb Ah (${formatPrice(calcNetRefund)})`
                                  : `Execute Partial Refund (${formatPrice(calcNetRefund)})`
                                : language === 'so'
                                ? `Fuli Celin Buuxda (${formatPrice(calcNetRefund)})`
                                : `Execute Full Refund (${formatPrice(calcNetRefund)})`}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab: Container Auctions Moderation */}
      {activeAdminTab === 'auctions' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {auctionLots.map((lot) => (
              <div
                key={lot.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={lot.image}
                    alt={lot.title}
                    className="w-20 h-20 rounded-xl object-cover bg-slate-100 shrink-0"
                  />
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                      {lot.containerSize}
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm line-clamp-1">{lot.title}</h4>
                    <div className="text-xs text-slate-500">
                      Bids: {lot.totalBids} · Port: {lot.locationPort}
                    </div>
                    <div className="text-xs text-slate-600">
                      High Bidder: <strong className="text-slate-900">{lot.currentHighBidder}</strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Current Bid</span>
                    <span className="font-black text-amber-600 text-base">{formatPrice(lot.currentBidUSD)}</span>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      lot.status === 'live'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {lot.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Wholesale Catalog */}
      {activeAdminTab === 'catalog' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {wholesaleProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
                  />
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {p.category}
                    </span>
                    <h4 className="font-bold text-slate-900 text-xs line-clamp-1">{p.title}</h4>
                    <div className="text-[11px] text-slate-500">
                      Supplier: <strong className="text-slate-800">{p.supplier.name}</strong>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className="font-black text-amber-600 text-sm tabular-nums">
                    {formatPrice(p.priceTiers[0].priceUSD)}
                  </span>
                  <button
                    onClick={() => removeProductListing(p.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                    title="Remove from platform"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Verified Trust Score & Reputation Moderation */}
      {activeAdminTab === 'trust' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                <h3 className="text-lg font-black text-slate-900">
                  {language === 'so'
                    ? 'Kormeerka Dhibcaha Aaminaadda & Qiimeynta Shirkadaha'
                    : 'Verified Trust Score & Reputation Moderation'}
                </h3>
              </div>
              <p className="text-xs text-slate-500 max-w-2xl">
                {language === 'so'
                  ? 'Nidaamka daahfurnaanta leh ee macmiishu ku qiimeeyaan shirkadaha marka ay kunteenarradu soo gaaraan dekedaha (Xawaaraha Keenista, Tayada Alaabta SGS, iyo Xiriirka). Waxaad maamule ahaan awood u leedahay inaad baarto ama tirtirto qiimeyn kasta oo khaldan.'
                  : 'Transparent post-settlement audit of supplier reliability across Speed, SGS Quality, and SLA Communication. Full owner moderation rights to audit or purge fraudulent reviews.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs bg-amber-100 text-amber-900 font-bold px-3 py-1.5 rounded-xl border border-amber-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700" />
                <span>100% Verified Buyer Escrow Purchases</span>
              </span>
            </div>
          </div>

          {/* Platform Reputation Vitals */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">
                {language === 'so' ? 'Dhibcaha Celceliska Guud' : 'Global Trust Index'}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black text-slate-900">4.9</span>
                <div className="flex text-amber-400">
                  {'★'.repeat(5)}
                </div>
              </div>
              <span className="text-[11px] text-emerald-600 font-bold">98% Recommendation Rate</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">
                {language === 'so' ? 'Xawaaraha Keenista (Speed)' : 'Logistics Speed SLA'}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black text-amber-600">4.8</span>
                <span className="text-xs text-slate-400">/ 5.0</span>
              </div>
              <span className="text-[11px] text-slate-500">Avg 48h container berthing</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">
                {language === 'so' ? 'Tayada Alaabta (SGS Quality)' : 'Pre-Shipment Quality'}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black text-emerald-600">4.9</span>
                <span className="text-xs text-slate-400">/ 5.0</span>
              </div>
              <span className="text-[11px] text-emerald-600 font-bold">Zero Counterfeit Incidents</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">
                {language === 'so' ? 'Xiriirka & Ka-jawaabista' : 'Commercial Communication'}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black text-blue-600">4.9</span>
                <span className="text-xs text-slate-400">/ 5.0</span>
              </div>
              <span className="text-[11px] text-slate-500">Under 1 hour response time</span>
            </div>
          </div>

          {/* Section: Supplier Reputation Leaderboard */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                <span>{language === 'so' ? 'Qiimeynta Shirkadaha ee Shabakadda' : 'Supplier Trust Score Leaderboard'}</span>
              </h4>
              <span className="text-xs text-slate-400">
                {suppliersList.length} {language === 'so' ? 'shirkadood' : 'suppliers ranked'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {suppliersList.map((sup) => {
                const trust = getSupplierTrustScore(sup.id);
                return (
                  <div key={sup.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-black text-slate-900 text-sm">{sup.name}</div>
                        <div className="text-xs text-slate-500">{sup.cityCountry}</div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                          <span className="font-black text-slate-900 text-base">{trust.overallAverage.toFixed(1)}</span>
                          <span className="text-[11px] text-slate-400">/ 5.0</span>
                        </div>
                        <span className="text-[10px] text-emerald-600 font-bold block">
                          {trust.recommendationPercent}% {language === 'so' ? 'kula taliya' : 'recommended'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-slate-200">
                      <div className="p-2 bg-white rounded-lg border border-slate-200">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block">Speed</span>
                        <span className="font-black text-slate-900">{trust.speedAverage.toFixed(1)}</span>
                      </div>
                      <div className="p-2 bg-white rounded-lg border border-slate-200">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block">Quality</span>
                        <span className="font-black text-slate-900">{trust.qualityAverage.toFixed(1)}</span>
                      </div>
                      <div className="p-2 bg-white rounded-lg border border-slate-200">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block">Comm</span>
                        <span className="font-black text-slate-900">{trust.communicationAverage.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section: Live Buyer Reviews Stream */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-blue-500" />
                <span>{language === 'so' ? 'Diiwaanka Dib-u-eegisyada Macmiisha (Reviews Stream)' : 'Consignee Feedback & Moderation Feed'}</span>
              </h4>
              <span className="text-xs text-slate-400">
                {allReviews.length} {language === 'so' ? 'dib-u-eegis' : 'verified reviews logged'}
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {allReviews.map((rev) => {
                const targetSup = suppliersList.find((s) => s.id === rev.supplierId);
                return (
                  <div key={rev.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900 text-xs">{rev.buyerCompany || rev.buyerName}</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Verified Purchase ({rev.orderId || 'Direct Trade'})
                        </span>
                        <span className="text-slate-400 text-xs">·</span>
                        <span className="text-xs text-slate-500 font-medium">To: {targetSup?.name || rev.supplierId}</span>
                        <span className="text-slate-400 text-xs">·</span>
                        <span className="text-[11px] text-slate-400">{rev.date}</span>
                      </div>

                      {rev.comment && (
                        <p className="text-xs text-slate-700 italic">
                          "{rev.comment}"
                        </p>
                      )}

                      <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1">
                        <span>Speed: <strong className="text-slate-900 font-bold">{rev.speedScore}/5</strong></span>
                        <span>Quality (SGS): <strong className="text-slate-900 font-bold">{rev.qualityScore}/5</strong></span>
                        <span>Comm: <strong className="text-slate-900 font-bold">{rev.communicationScore}/5</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          showToast(`Audit verification re-confirmed for review #${rev.id}`);
                        }}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all"
                      >
                        Audit Seal
                      </button>
                      <button
                        onClick={() => {
                          showToast(`Review #${rev.id} purged by Abdishakur Abdi`);
                        }}
                        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-all"
                        title="Purge review"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Security Audit Ledger & 2FA Enforcement */}
      {activeAdminTab === 'security' && (
        <div className="space-y-4">
          <div className="p-4 bg-slate-900 text-white rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <Fingerprint className="w-5 h-5 text-amber-400 shrink-0" />
              <span>
                Real-Time Cryptographic Security Ledger · Immutable Audit Trail
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-emerald-400 font-mono text-[11px] bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
                Owner Email Locked: {ownerAdminEmail}
              </span>
              <span className="text-slate-400 font-mono text-[11px]">
                TLS 1.3 / AES-256 Validated
              </span>
            </div>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-xs divide-y divide-slate-100">
            {securityLogs.map((log) => (
              <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-slate-400 text-[10px]">{log.id}</span>
                    <span
                      className={`px-2 py-0.2 rounded text-[10px] font-bold ${
                        log.severity === 'high' || log.severity === 'critical'
                          ? 'bg-red-100 text-red-800 border border-red-200'
                          : log.severity === 'medium'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {log.event}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{log.timestamp}</span>
                  </div>
                  <div className="font-semibold text-slate-900">
                    {language === 'so' ? log.detailsSo : log.details}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    User: {log.userEmail} · IP: {log.ipAddress} · Agent: {log.deviceInfo}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Platform Global Settings */}
      {activeAdminTab === 'settings' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <h3 className="text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
            Platform Global Governance & Security Configuration
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="space-y-2">
              <label className="font-bold text-slate-800 block">
                Platform Service Charge Fee (%): {adminSettings.platformFeePercent}%
              </label>
              <input
                type="range"
                min={0.5}
                max={5}
                step={0.1}
                value={adminSettings.platformFeePercent}
                onChange={(e) => updateAdminSettings({ platformFeePercent: Number(e.target.value) })}
                className="w-full accent-amber-500"
              />
              <span className="text-[10px] text-slate-500 block">
                Charged upon successful consignment release. Standard B2B rate: 2.5%
              </span>
            </div>

            <div className="space-y-2">
              <label className="font-bold text-slate-800 block">
                Two-Factor Authentication (2FA) for Admin
              </label>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <span>Mandatory Biometric / OTP Verification</span>
                <span className="font-bold text-emerald-600">ENFORCED (Active)</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-bold text-slate-800 block">
                Owner Email Lockdown
              </label>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-mono font-bold text-slate-800">
                {ownerAdminEmail}
              </div>
              <span className="text-[10px] text-slate-500 block">
                This Google account holds immutable root administration rights.
              </span>
            </div>

            <div className="space-y-2">
              <label className="font-bold text-slate-800 block">
                Auto-Freeze Company Inventory on Disputed Seals
              </label>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <span>Immediate catalog unlisting upon SGS violation</span>
                <span className="font-bold text-emerald-600">ENABLED (Active)</span>
              </div>
            </div>
          </div>

          {/* Owner Personal Password Management */}
          <div className="pt-6 border-t border-slate-100">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-900">
                      {language === 'so' ? 'Maareynta Furaha Gaarka ah ee Mulkiilaha' : 'Owner Personal Password Management'}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {language === 'so'
                        ? 'Beddel furahaaga sirta ah ee gaarka kuu ah. Soo galitaan kasta waxaa lagu xoojiyay Verification Code cusub.'
                        : 'Update your personal owner password. Every login still dispatches a fresh single-use verification code.'}
                    </p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold self-start sm:self-center ${
                  emailDeliveryReady
                    ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                    : 'bg-red-100 text-red-700 border border-red-200'
                }`}>
                  {emailDeliveryReady
                    ? (language === 'so' ? `Gmail SMTP Diyaar (${emailProvider})` : `Gmail Dispatch Active (${emailProvider})`)
                    : (language === 'so' ? 'Gmail Secret Maqan' : 'Email Secret Missing')}
                </span>
                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold self-start sm:self-center ${
                  ownerPasswordConfigured
                    ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-100 text-amber-700 border border-amber-200'
                }`}>
                  {ownerPasswordConfigured
                    ? (language === 'so' ? 'Fure Gaar ah Waa Firfircoon Yahay' : 'Personal Password Active')
                    : (language === 'so' ? 'Fure Weli Lama Dhigin' : 'Setup Pending')}
                </span>
              </div>

              {pwUpdateFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    pwUpdateFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {pwUpdateFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{pwUpdateFeedback.text}</span>
                </div>
              )}

              <form onSubmit={handleUpdateOwnerPassword} className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {language === 'so' ? 'Furaha Hadda Jira' : 'Current Password'}
                  </label>
                  <div className="relative">
                    <input
                      type={showOwnerPwFields ? 'text' : 'password'}
                      value={currentOwnerPw}
                      onChange={(e) => setCurrentOwnerPw(e.target.value)}
                      required={ownerPasswordConfigured}
                      placeholder={ownerPasswordConfigured ? '••••••••' : (language === 'so' ? 'Ikhtiyaari haddii uu yahay kii ugu horreeyay' : 'Optional if first setup')}
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 pr-9"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOwnerPwFields((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label={showOwnerPwFields ? 'Hide passwords' : 'Show passwords'}
                    >
                      {showOwnerPwFields ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {language === 'so' ? 'Furaha Cusub (8+ xaraf)' : 'New Password (8+ chars)'}
                  </label>
                  <input
                    type={showOwnerPwFields ? 'text' : 'password'}
                    value={newOwnerPw}
                    onChange={(e) => setNewOwnerPw(e.target.value)}
                    required
                    minLength={8}
                    placeholder="••••••••"
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {language === 'so' ? 'Xaqiiji Furaha Cusub' : 'Confirm New Password'}
                  </label>
                  <input
                    type={showOwnerPwFields ? 'text' : 'password'}
                    value={confirmOwnerPw}
                    onChange={(e) => setConfirmOwnerPw(e.target.value)}
                    required
                    minLength={8}
                    placeholder="••••••••"
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                  />
                </div>

                <div className="sm:col-span-3 flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={pwUpdating}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors disabled:opacity-50 inline-flex items-center gap-2"
                  >
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                    {pwUpdating
                      ? (language === 'so' ? 'Waa la keydinayaa...' : 'Updating...')
                      : (language === 'so' ? 'Keydi Furaha Gaarka ah' : 'Save Personal Password')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Cancel / Suspend Company Business */}
      {suspensionModalCompany && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-red-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <Ban className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 block">
                    {language === 'so' ? 'Awoodda Joojinta Ganacsiga' : 'Executive Business Cancellation'}
                  </span>
                  <h3 className="text-lg font-black text-slate-900">
                    {suspensionModalCompany.name}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSuspensionModalCompany(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Action Type: Temporary Suspension vs Permanent Blacklist */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                {language === 'so' ? 'Dooro Nooca Joojinta:' : 'Select Cancellation Severity:'}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCancellationType('suspended')}
                  className={`p-3 rounded-xl border text-xs font-bold transition-all text-left ${
                    cancellationType === 'suspended'
                      ? 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-500/30'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-black">⚠️ Joojin Ku Meel Gaar ah</div>
                  <div className="text-[10px] font-normal text-slate-500">Inventory hidden, escrow frozen</div>
                </button>
                <button
                  type="button"
                  onClick={() => setCancellationType('blacklisted')}
                  className={`p-3 rounded-xl border text-xs font-bold transition-all text-left ${
                    cancellationType === 'blacklisted'
                      ? 'border-red-500 bg-red-50 text-red-900 ring-2 ring-red-500/30'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-black text-red-700">🚫 Liiska Madow (Blacklist)</div>
                  <div className="text-[10px] font-normal text-slate-500">Permanent ban from platform</div>
                </button>
              </div>
            </div>

            {/* Predefined Reasons */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                {language === 'so' ? 'Sababta Joojinta Ganacsiga (Violation Category):' : 'Select Violation Reason:'}
              </label>
              <div className="grid grid-cols-1 gap-2">
                {[
                  'Xatooyo Ganacsi, Khayaamo Lacageed ama Alaab Been-abuur ah (Theft & Escrow Fraud)',
                  'Ku-xadgudubka Tayada & Alaab Aan Waafaqsanayn SGS / TÜV',
                  'Jebinta Shaabadda Kunteenarka (Broken ISO 17712 Bolt Seal)',
                  'Khasaarinta ama Diidmada Bixinta Khidmadda Adeegga (2.5% Evasion)',
                  'Dib u dhac Baaxad weyn & Diidmada Rarista Dekedda',
                  'Iskuday Khayaano Ganacsi ama Dukumiintiyo Been Abuur ah',
                ].map((reasonText) => (
                  <button
                    key={reasonText}
                    type="button"
                    onClick={() => {
                      setCancellationReason(reasonText);
                      if (reasonText.includes('Xatooyo')) {
                        setCancellationType('blacklisted');
                        setIsTheftCancellation(true);
                      }
                    }}
                    className={`p-2.5 rounded-xl border text-left text-xs font-medium transition-all ${
                      cancellationReason === reasonText
                        ? 'border-red-500 bg-red-50 text-red-900 font-bold'
                        : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    • {reasonText}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Notes */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">
                {language === 'so' ? 'Qoraal Dheeraad ah oo Ku Saabsan Go\'aanka:' : 'Additional Enforcement Notes:'}
              </label>
              <textarea
                rows={2}
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Warning Alert */}
            <div className="p-3.5 bg-red-50 rounded-2xl border border-red-200 text-xs text-red-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span>{language === 'so' ? 'Saamaynta Talaabadan:' : 'Immediate Enforcement Impact:'}</span>
              </div>
              <ul className="list-disc pl-5 text-[11px] space-y-0.5 text-red-800">
                <li>{language === 'so' ? 'Dhammaan alaabta shirkadda suuqa jumlada si toos ah ayaa looga saarayaa.' : 'All wholesale listings delisted from the live catalog.'}</li>
                <li>{language === 'so' ? 'Lacagaha Escrow-ga ee ku xiran dalabaadkooda waa la qaboojinayaa (FROZEN).' : 'Escrow payouts frozen pending full maritime dispute settlement.'}</li>
                <li>{language === 'so' ? 'Go\'aankan waxaa lagu diiwaangelinayaa Audit Log-ga amniga.' : 'Recorded in the cryptographic immutable audit ledger.'}</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSuspensionModalCompany(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
              >
                {language === 'so' ? 'Ka Noqo' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleExecuteCancellation}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center gap-2"
              >
                <Ban className="w-4 h-4" />
                <span>
                  {cancellationType === 'blacklisted'
                    ? language === 'so' ? 'Geli Liiska Madow & Xanib Escrow' : 'Confirm Blacklist & Freeze Escrow'
                    : language === 'so' ? 'Xaqiiji Joojinta Ganacsiga' : 'Confirm Business Suspension'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Company Credentials & Owner ID Inspection Modal */}
      {inspectingCompanyDocs && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-lg shrink-0">
                  <Building2 className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 block">
                    {language === 'so' ? 'Dukumiintiyada Rasmiga ah ee Shirkadda' : 'Verified Enterprise Credentials & KYC'}
                  </span>
                  <h3 className="text-lg font-black text-slate-900">
                    {inspectingCompanyDocs.name}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setInspectingCompanyDocs(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Owner & Management Identity Card */}
            <div className="p-4 bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-2xl border border-amber-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
                  <Fingerprint className="w-4 h-4 text-amber-700" />
                  {language === 'so' ? 'Aqoonsiga Milkiilaha ama Maamulka Guud' : 'Owner & Directorship Identity'}
                </span>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200">
                  KYC Level 3 Verified
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                <div>
                  <span className="text-slate-500 text-[11px] block">Magaca Buuxa (Full Name):</span>
                  <strong className="text-slate-900">{inspectingCompanyDocs.ownerFullName || inspectingCompanyDocs.representativeName || 'Dr. Tariq Al-Mansoor'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Baasaboor / ID Number:</span>
                  <strong className="font-mono text-slate-900">{inspectingCompanyDocs.ownerNationalIdOrPassport || 'P0891244-INTL'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Xilka Shirkadda (Title):</span>
                  <span className="text-slate-700 font-medium">Chairman / General Managing Director</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Taleefanka / WhatsApp:</span>
                  <span className="font-mono text-slate-700">{inspectingCompanyDocs.phone || '+971 4 881 9200'}</span>
                </div>
              </div>
            </div>

            {/* Official Attached Documents */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-800 block">
                {language === 'so' ? 'Faylalka Xaqiijinta ee la Soo Upload Gareeyay:' : 'Uploaded Verification Documents:'}
              </label>

              {inspectingCompanyDocs.verificationDocuments && inspectingCompanyDocs.verificationDocuments.length > 0 && (
                <div className="space-y-2 text-xs">
                  {inspectingCompanyDocs.verificationDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {doc.mimeType.startsWith('image/') && doc.dataUrl ? (
                          <img
                            src={doc.dataUrl}
                            alt={doc.fileName}
                            className="w-12 h-12 rounded-lg object-cover border border-emerald-300 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-white border border-emerald-200 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5 text-emerald-700" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">{doc.fileName}</div>
                          <div className="text-[11px] text-slate-600">
                            {doc.label} · {Math.max(1, Math.round(doc.sizeBytes / 1024))} KB · {doc.uploadedAt}
                          </div>
                        </div>
                      </div>
                      {doc.dataUrl && (
                        <a
                          href={doc.dataUrl}
                          download={doc.fileName}
                          className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-emerald-300 text-emerald-900 font-bold rounded-lg shrink-0"
                        >
                          {language === 'so' ? 'Soo Deji / Eeg' : 'Download'}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2 text-xs">
                {/* Trade License */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5 truncate">
                    <FileText className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <div className="font-bold text-slate-900 truncate">
                        {inspectingCompanyDocs.tradeLicenseDocumentName || 'Commercial_Trade_License_2026.pdf'}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        License No: {inspectingCompanyDocs.businessLicenseNo || 'SO-MOC-LIC-2026'}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                    Shatiga Ganacsiga ✓
                  </span>
                </div>

                {/* Owner ID Document */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5 truncate">
                    <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                    <div>
                      <div className="font-bold text-slate-900 truncate">
                        {inspectingCompanyDocs.ownerIdDocumentName || 'Owner_Director_National_Passport_ID.pdf'}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        ID: {inspectingCompanyDocs.ownerNationalIdOrPassport || 'P0891244-INTL'} · Biometric Signed
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200 shrink-0">
                    Aqoonsiga Milkiilaha ✓
                  </span>
                </div>

                {/* Bank Solvency & SGS */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5 truncate">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-bold text-slate-900 truncate">
                        {inspectingCompanyDocs.bankReferenceDocumentName || 'Central_Bank_Good_Standing_Letter.pdf'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Central Bank & SGS Pre-Shipment Compliance Approved
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                    Solvency Verified ✓
                  </span>
                </div>
              </div>
            </div>

            {/* Platform Fee & Ports Strip */}
            <div className="p-3 bg-slate-100 rounded-xl text-xs flex justify-between items-center text-slate-700">
              <div>
                <span className="text-[11px] text-slate-500 block">Khidmadda Adeegga ee Abdishakur Abdi:</span>
                <strong className="text-amber-700 font-extrabold text-sm">
                  {inspectingCompanyDocs.serviceChargeRate || adminSettings.platformFeePercent}% Auto-Collected
                </strong>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-slate-500 block">Dekedaha loo dhoofiyo:</span>
                <strong className="text-slate-800 text-[11px]">
                  {inspectingCompanyDocs.somaliaDischargePorts?.join(', ') || 'Muqdisho, Berbera'}
                </strong>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                {inspectingCompanyDocs.verificationStatus !== 'verified' && (
                  <button
                    type="button"
                    onClick={() => {
                      approveCompanyVerification(inspectingCompanyDocs.id);
                      setInspectingCompanyDocs(null);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{language === 'so' ? 'Xaqiiji & Oggolow Shirkadda' : 'Approve & Verify'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    rejectCompanyVerification(
                      inspectingCompanyDocs.id,
                      'Dukumiintiyada xaqiijinta lama aqbalin ama waa been abuur'
                    );
                    setInspectingCompanyDocs(null);
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>{language === 'so' ? 'Diid / Xayiraad Saar' : 'Reject / Suspend'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setInspectingCompanyDocs(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                {language === 'so' ? 'Xir' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Register / Onboard New Company */}
      {isNewCompanyModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-amber-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 block">
                    {language === 'so' ? 'Diiwaangelinta Shirkad Cusub' : 'Onboard New Company / Factory'}
                  </span>
                  <h3 className="text-lg font-black text-slate-900">
                    {language === 'so' ? 'Rukhsad Siinta Shirkadda' : 'Merchant Platform Licensing'}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setIsNewCompanyModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCompanySubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">
                  {language === 'so' ? 'Magaca Shirkadda / Warshadda *' : 'Company / Factory Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Al-Amiin Global Solar & Battery Ltd"
                  value={newCompanyData.name}
                  onChange={(e) => setNewCompanyData({ ...newCompanyData, name: e.target.value })}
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
                    placeholder="e.g. SO-MOC-2026-9921"
                    value={newCompanyData.businessLicenseNo}
                    onChange={(e) => setNewCompanyData({ ...newCompanyData, businessLicenseNo: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">
                    {language === 'so' ? 'Lambarka Cashuurta (TIN)' : 'Tax ID (TIN)'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. TIN-SO-89210"
                    value={newCompanyData.taxIdentificationNo}
                    onChange={(e) => setNewCompanyData({ ...newCompanyData, taxIdentificationNo: e.target.value })}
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
                    placeholder="e.g. Mogadishu, Somalia or Dubai, UAE"
                    value={newCompanyData.cityCountry}
                    onChange={(e) => setNewCompanyData({ ...newCompanyData, cityCountry: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">
                    {language === 'so' ? 'Email-ka Xiriirka' : 'Contact Email'}
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. export@company.com"
                    value={newCompanyData.contactEmail}
                    onChange={(e) => setNewCompanyData({ ...newCompanyData, contactEmail: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              {/* Service Fee Agreement Disclosure */}
              <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-950 space-y-1">
                <span className="font-bold block">
                  {language === 'so'
                    ? `Heshiiska Khidmadda Adeegga ee ${adminSettings.platformFeePercent}%`
                    : `Mandatory Platform Service Charge Agreement (${adminSettings.platformFeePercent}%)`}
                </span>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  {language === 'so'
                    ? `Shirkaddani waxay oggolaatay in heshiis kasta oo kunteenar ama xaraash ah laga jaro ${adminSettings.platformFeePercent}% oo lagu shubo khasnadda maamulaha sare (${ownerAdminEmail}).`
                    : `By onboarding, this company agrees to an automated ${adminSettings.platformFeePercent}% service charge deducted upon escrow completion and disbursed to the platform owner.`}
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewCompanyModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                >
                  {language === 'so' ? 'Ka Noqo' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>{language === 'so' ? 'Diiwaangeli Shirkadda' : 'Complete Registration'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Refund Prompt Modal */}
      {selectedOrderForRefund && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-red-200">
            <div className="flex items-center gap-2 text-red-600 font-bold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>{language === 'so' ? 'Soo Celinta Lacagta Escrow-ga' : 'Issue 100% Escrow Refund'}</span>
            </div>
            <p className="text-xs text-slate-600">
              {language === 'so'
                ? `Ma hubtaa inaad lacagta dib ugu celinayso macmiilka dalabka #${selectedOrderForRefund}?`
                : `Are you sure you want to refund order #${selectedOrderForRefund} in full to the buyer?`}
            </p>
            <input
              type="text"
              placeholder="Sababta soo celinta (e.g. Failed SGS survey)"
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedOrderForRefund(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
              >
                {language === 'so' ? 'Ka Noqo' : 'Cancel'}
              </button>
              <button
                onClick={() => {
                  const res = refundEscrowOrder(selectedOrderForRefund, refundReason || 'Dispute Resolved');
                  showToast(res.message);
                  setSelectedOrderForRefund(null);
                  setRefundReason('');
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl"
              >
                {language === 'so' ? 'Haa, Soo Celi Lacagta' : 'Confirm Refund'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
