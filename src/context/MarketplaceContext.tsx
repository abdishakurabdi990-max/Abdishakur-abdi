import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { HERO_IMAGE, MOCK_AUCTION_LOTS, MOCK_RFQS, MOCK_SUPPLIERS, MOCK_WHOLESALE_PRODUCTS, SOLAR_AUCTION_IMAGE } from '../data/mockData';
import {
  ActiveTab,
  AuctionLot,
  CartItem,
  ChatMessage,
  Currency,
  CurrencyConfig,
  Language,
  OrderTrackingRecord,
  RFQItem,
  Supplier,
  WholesaleProduct,
  InspectionCertificateData,
  UserAccount,
  UserRole,
  SecurityAuditLog,
  AdminSettings,
  ServiceChargeTransaction,
  SupplierRatingReview,
  VerifiedTrustScoreSummary,
  PaymentRequest,
  EscrowDispute,
  DisputeEvidenceItem,
  ContainerPool,
  RegisteredAccountRecord,
  RegisterAccountInput,
  UploadedVerificationDoc,
  TradeAlertConfig,
  TradeAlertHistoryItem,
} from '../types';
import { WORLD_LANGUAGES, WorldLanguage, getWorldLanguageByCode } from '../data/worldLanguages';

export const CURRENCY_CONFIGS: Record<Currency, CurrencyConfig> = {
  USD: {
    code: 'USD',
    nameEn: 'US Dollar',
    nameSo: 'Doolarka Mareykanka',
    symbol: '$',
    rateAgainstUSD: 1,
    region: 'North America',
    flag: '🇺🇸',
  },
  SOS: {
    code: 'SOS',
    nameEn: 'Somali Shilling',
    nameSo: 'Shilin Soomaali',
    symbol: 'SOS',
    rateAgainstUSD: 26000,
    region: 'East Africa',
    flag: '🇸🇴',
  },
  AED: {
    code: 'AED',
    nameEn: 'UAE Dirham',
    nameSo: 'Dirhamka Imaaraadka',
    symbol: 'AED',
    rateAgainstUSD: 3.67,
    region: 'Middle East',
    flag: '🇦🇪',
  },
  SAR: {
    code: 'SAR',
    nameEn: 'Saudi Riyal',
    nameSo: 'Riyaalka Sacuudiga',
    symbol: 'SAR',
    rateAgainstUSD: 3.75,
    region: 'Middle East',
    flag: '🇸🇦',
  },
  QAR: {
    code: 'QAR',
    nameEn: 'Qatari Riyal',
    nameSo: 'Riyaalka Qadar',
    symbol: 'QAR',
    rateAgainstUSD: 3.64,
    region: 'Middle East',
    flag: '🇶🇦',
  },
  KES: {
    code: 'KES',
    nameEn: 'Kenyan Shilling',
    nameSo: 'Shilinka Kenya',
    symbol: 'KSh',
    rateAgainstUSD: 129.5,
    region: 'East Africa',
    flag: '🇰🇪',
  },
  ETB: {
    code: 'ETB',
    nameEn: 'Ethiopian Birr',
    nameSo: 'Birka Itoobiya',
    symbol: 'ETB',
    rateAgainstUSD: 124.0,
    region: 'East Africa',
    flag: '🇪🇹',
  },
  DJF: {
    code: 'DJF',
    nameEn: 'Djiboutian Franc',
    nameSo: 'Faranka Jabuuti',
    symbol: 'DJF',
    rateAgainstUSD: 178.0,
    region: 'East Africa',
    flag: '🇩🇯',
  },
  TRY: {
    code: 'TRY',
    nameEn: 'Turkish Lira',
    nameSo: 'Liirada Turkiga',
    symbol: '₺',
    rateAgainstUSD: 34.2,
    region: 'Europe / Middle East',
    flag: '🇹🇷',
  },
  CNY: {
    code: 'CNY',
    nameEn: 'Chinese Yuan',
    nameSo: 'Yuan-ka Shiinaha',
    symbol: '¥',
    rateAgainstUSD: 7.24,
    region: 'Asia Pacific',
    flag: '🇨🇳',
  },
  EUR: {
    code: 'EUR',
    nameEn: 'Euro',
    nameSo: 'Yuuro Yurub',
    symbol: '€',
    rateAgainstUSD: 0.92,
    region: 'Europe',
    flag: '🇪🇺',
  },
  GBP: {
    code: 'GBP',
    nameEn: 'British Pound',
    nameSo: 'Baawonka Ingiriiska',
    symbol: '£',
    rateAgainstUSD: 0.78,
    region: 'Europe',
    flag: '🇬🇧',
  },
  JPY: {
    code: 'JPY',
    nameEn: 'Japanese Yen',
    nameSo: 'Yenka Japan',
    symbol: '¥',
    rateAgainstUSD: 152.0,
    region: 'Asia Pacific',
    flag: '🇯🇵',
  },
  INR: {
    code: 'INR',
    nameEn: 'Indian Rupee',
    nameSo: 'Rubiga Hindiya',
    symbol: '₹',
    rateAgainstUSD: 84.3,
    region: 'Asia Pacific',
    flag: '🇮🇳',
  },
  CAD: {
    code: 'CAD',
    nameEn: 'Canadian Dollar',
    nameSo: 'Doolarka Kanada',
    symbol: 'C$',
    rateAgainstUSD: 1.39,
    region: 'North America',
    flag: '🇨🇦',
  },
  AUD: {
    code: 'AUD',
    nameEn: 'Australian Dollar',
    nameSo: 'Doolarka Australia',
    symbol: 'A$',
    rateAgainstUSD: 1.52,
    region: 'Asia Pacific',
    flag: '🇦🇺',
  },
  CHF: {
    code: 'CHF',
    nameEn: 'Swiss Franc',
    nameSo: 'Faranka Switzerland',
    symbol: 'CHF',
    rateAgainstUSD: 0.87,
    region: 'Europe',
    flag: '🇨🇭',
  },
  EGP: {
    code: 'EGP',
    nameEn: 'Egyptian Pound',
    nameSo: 'Gineexa Masar',
    symbol: 'E£',
    rateAgainstUSD: 49.1,
    region: 'North Africa',
    flag: '🇪🇬',
  },
  ZAR: {
    code: 'ZAR',
    nameEn: 'South African Rand',
    nameSo: 'Ranka Koonfur Afrika',
    symbol: 'R',
    rateAgainstUSD: 17.6,
    region: 'Africa',
    flag: '🇿🇦',
  },
  SGD: {
    code: 'SGD',
    nameEn: 'Singapore Dollar',
    nameSo: 'Doolarka Singapore',
    symbol: 'S$',
    rateAgainstUSD: 1.32,
    region: 'Asia Pacific',
    flag: '🇸🇬',
  },
  MYR: {
    code: 'MYR',
    nameEn: 'Malaysian Ringgit',
    nameSo: 'Ringitka Malaysia',
    symbol: 'RM',
    rateAgainstUSD: 4.38,
    region: 'Asia Pacific',
    flag: '🇲🇾',
  },
  BRL: {
    code: 'BRL',
    nameEn: 'Brazilian Real',
    nameSo: 'Riyaalka Brazil',
    symbol: 'R$',
    rateAgainstUSD: 5.75,
    region: 'Latin America',
    flag: '🇧🇷',
  },
};

const INITIAL_ORDERS: OrderTrackingRecord[] = [
  {
    id: 'ORD-98214',
    orderType: 'Wholesale',
    title: '5kW Hybrid Solar Inverter with MPPT (Tier-2 Bulk)',
    containerOrQty: '100 xirmo (Palletized)',
    totalUSD: 36500,
    destinationPort: 'Dekedda Weyn ee Muqdisho',
    date: '3 Maalmood ka hor',
    status: 'Vessel at Sea',
    progressPercent: 65,
    trackingNumber: 'MSCU-SO-892104',
    vesselName: 'MSC KALLIOPE (Voyage 2026/04)',
  },
  {
    id: 'ORD-97450',
    orderType: 'Auction Lot',
    title: 'Lot #104: 40ft High-Cube Container of Solar Systems',
    containerOrQty: '40ft HQ Container (Sealed)',
    totalUSD: 38500,
    destinationPort: 'Dekedda Berbera (DP World)',
    date: '1 Usbuuc ka hor',
    status: 'Arrived at Port',
    progressPercent: 90,
    trackingNumber: 'MRKU-BRB-44109',
    vesselName: 'MAERSK BERBERA V.88',
  },
];

interface MarketplaceContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  worldLanguageCode: string;
  activeWorldLanguage: WorldLanguage;
  worldLanguages: WorldLanguage[];
  setWorldLanguage: (code: string) => void;
  currency: Currency;
  setCurrency: (curr: Currency) => void;
  toggleUsdSos: () => void;
  currencyConfigs: Record<Currency, CurrencyConfig>;
  formatPrice: (amountUSD: number) => string;
  convertFromUSD: (amountUSD: number) => number;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  wholesaleProducts: WholesaleProduct[];
  auctionLots: AuctionLot[];
  rfqList: RFQItem[];
  suppliers: Supplier[];
  cart: CartItem[];
  addToCart: (product: WholesaleProduct, quantity: number, destinationPort: string, isSample?: boolean) => void;
  removeFromCart: (index: number) => void;
  updateCartQuantity: (index: number, quantity: number) => void;
  clearCart: () => void;
  cartTotalUSD: number;
  placeBid: (lotId: string, amountUSD: number, bidderName?: string) => { success: boolean; message: string };
  proxyBids: Record<string, number>;
  setProxyMaxBid: (lotId: string, maxUSD: number) => void;
  submitRFQ: (rfq: Omit<RFQItem, 'id' | 'submittedAt' | 'quotesReceived' | 'status'>) => void;
  addNewWholesaleProduct: (product: WholesaleProduct) => void;
  addNewAuctionLot: (lot: AuctionLot) => void;
  // Modals & Drawers
  selectedProduct: WholesaleProduct | null;
  setSelectedProduct: (p: WholesaleProduct | null) => void;
  selectedAuction: AuctionLot | null;
  setSelectedAuction: (a: AuctionLot | null) => void;
  selectedSupplier: Supplier | null;
  setSelectedSupplier: (s: Supplier | null) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isRFQModalOpen: boolean;
  setIsRFQModalOpen: (open: boolean) => void;
  isCreateListingOpen: boolean;
  setIsCreateListingOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  // Live Supplier Messenger
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  chatSupplier: Supplier;
  setChatSupplier: (sup: Supplier) => void;
  chatMessages: ChatMessage[];
  sendChatMessage: (text: string) => void;
  // Order Tracking
  ordersList: OrderTrackingRecord[];
  addOrderRecord: (order: OrderTrackingRecord) => void;
  // Watchlist & Bookmarks
  watchlistLots: string[];
  savedProducts: string[];
  toggleWatchlistLot: (id: string) => void;
  toggleSaveProduct: (id: string) => void;
  isLotWatched: (id: string) => boolean;
  isProductSaved: (id: string) => boolean;
  isSavedItemsOpen: boolean;
  setIsSavedItemsOpen: (open: boolean) => void;
  // Inspection & Certification Modal
  activeInspectionCert: InspectionCertificateData | null;
  setActiveInspectionCert: (cert: InspectionCertificateData | null) => void;
  openInspectionModalForLot: (lot: AuctionLot) => void;
  openInspectionModalForOrder: (order: OrderTrackingRecord) => void;
  openInspectionModalForSupplier: (supplier: Supplier) => void;
  // B2B Price Counter-Offer
  counterOfferProduct: WholesaleProduct | null;
  setCounterOfferProduct: (p: WholesaleProduct | null) => void;
  submitCounterOffer: (params: {
    product: WholesaleProduct;
    targetPriceUSD: number;
    quantity: number;
    port: string;
    paymentTerms: string;
    notes?: string;
  }) => void;
  // Auth & Multi-Role RBAC Security
  currentUser: UserAccount;
  setCurrentUser: (user: UserAccount) => void;
  isAuthenticated: boolean;
  registeredAccounts: RegisteredAccountRecord[];
  ownerPasswordConfigured: boolean;
  emailDeliveryReady: boolean;
  emailProvider: 'gmail_smtp' | 'custom_smtp' | 'resend' | 'unconfigured';
  ownerVerificationNotice: {
    maskedEmail: string;
    expiresInSeconds: number;
    deliveryChannel: 'email';
    provider?: string;
    sentAt: string;
  } | null;
  loginAsRole: (role: UserRole) => void;
  loginWithEmail: (
    email: string,
    password?: string
  ) => Promise<{ success: boolean; requires2FA?: boolean; needsPasswordSetup?: boolean; emailNotConfigured?: boolean; message: string }>;
  setupOwnerPassword: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; requires2FA?: boolean; emailNotConfigured?: boolean; message: string }>;
  sendLoginOtp: (
    identifier: string
  ) => Promise<{
    success: boolean;
    requires2FA?: boolean;
    needsPasswordSetup?: boolean;
    emailNotConfigured?: boolean;
    maskedEmail?: string;
    message: string;
  }>;
  loginWithOtp: (
    identifier: string,
    otpCode: string
  ) => Promise<{ success: boolean; message: string; user?: UserAccount }>;
  registerAccount: (input: RegisterAccountInput) => { success: boolean; message: string; user?: UserAccount };
  sendSignupVerificationCode: (
    email: string
  ) => Promise<{ success: boolean; maskedEmail?: string; emailNotConfigured?: boolean; message: string }>;
  verifySignupAndRegister: (
    input: RegisterAccountInput,
    code: string
  ) => Promise<{ success: boolean; message: string; user?: UserAccount }>;
  sendResetOtp: (
    email: string
  ) => Promise<{ success: boolean; emailNotConfigured?: boolean; maskedEmail?: string; message: string }>;
  resetAccountPassword: (
    email: string,
    code: string,
    newPassword: string
  ) => Promise<{ success: boolean; message: string }>;
  changeOwnerPassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ success: boolean; message: string }>;
  verify2FA: (code: string) => Promise<{ success: boolean; message: string }>;
  resendOwnerVerificationCode: (
    purpose?: 'login' | 'reset' | 'signup',
    targetEmail?: string
  ) => Promise<{ success: boolean; emailNotConfigured?: boolean; message: string }>;
  pending2FAEmail: string | null;
  setPending2FAEmail: (email: string | null) => void;
  logout: () => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalMode: 'login' | 'register' | 'switch-role';
  setAuthModalMode: (mode: 'login' | 'register' | 'switch-role') => void;
  securityLogs: SecurityAuditLog[];
  addSecurityLog: (
    event: SecurityAuditLog['event'],
    severity: SecurityAuditLog['severity'],
    details: string,
    detailsSo: string
  ) => void;
  adminSettings: AdminSettings;
  updateAdminSettings: (settings: Partial<AdminSettings>) => void;
  releaseEscrowOrder: (orderId: string) => { success: boolean; message: string };
  refundEscrowOrder: (orderId: string, reason: string) => { success: boolean; message: string };
  approveProductListing: (productId: string) => void;
  removeProductListing: (productId: string) => void;
  toggleVerifySupplier: (supplierId: string) => void;
  ownerAdminEmail: string;
  // Business Governance & Service Charge Commission
  suppliersList: Supplier[];
  suspendCompanyBusiness: (companyId: string, reason: string, permanentBlacklist?: boolean, isFraudTheft?: boolean) => { success: boolean; message: string };
  reinstateCompanyBusiness: (companyId: string) => { success: boolean; message: string };
  isSupplierRegistrationOpen: boolean;
  setIsSupplierRegistrationOpen: (open: boolean) => void;
  registerNewCompany: (companyData: {
    name: string;
    location: string;
    cityCountry: string;
    contactEmail: string;
    businessLicenseNo: string;
    taxIdentificationNo: string;
    category?: string;
    representativeName?: string;
    phone?: string;
    website?: string;
    exportPorts?: string[];
    somaliaDischargePorts?: string[];
    moqDescription?: string;
    sgsInspectionAgreed?: boolean;
    platformFeeAgreed?: boolean;
    documentsAttached?: string[];
    registrationType?: 'self_registered' | 'admin_onboarded';
    ownerFullName?: string;
    ownerNationalIdOrPassport?: string;
    ownerIdDocumentName?: string;
    tradeLicenseDocumentName?: string;
    bankReferenceDocumentName?: string;
    verificationStatus?: 'pending_review' | 'verified' | 'rejected';
    verificationSubmittedTo?: string;
    verificationDocuments?: UploadedVerificationDoc[];
  }) => { success: boolean; message: string; supplierId?: string };
  approveCompanyVerification: (supplierId: string) => void;
  rejectCompanyVerification: (supplierId: string, reason?: string) => void;
  serviceChargeTransactions: ServiceChargeTransaction[];
  totalCollectedServiceFeesUSD: number;
  // Payment Invoices & Custodial Pending Escrow
  paymentRequests: PaymentRequest[];
  createPaymentRequest: (req: Omit<PaymentRequest, 'id' | 'createdAt' | 'status'>) => { success: boolean; message: string; id: string };
  payPaymentRequest: (requestId: string, method: string, referenceData?: any) => { success: boolean; message: string; escrowVaultCode: string };
  confirmReceiptAndReleaseEscrow: (requestId: string) => { success: boolean; message: string };
  freezeEscrowForSupplier: (supplierId: string, reason: string) => { success: boolean; message: string };
  isSecurePaymentModalOpen: boolean;
  setIsSecurePaymentModalOpen: (open: boolean) => void;
  paymentTargetInvoice: PaymentRequest | null;
  setPaymentTargetInvoice: (inv: PaymentRequest | null) => void;
  openSecurePaymentForInvoice: (inv: PaymentRequest) => void;
  // Verified Trust Score & Buyer Ratings
  supplierReviews: Record<string, SupplierRatingReview[]>;
  rateSupplier: (
    supplierId: string,
    ratingData: {
      speedScore: number;
      qualityScore: number;
      communicationScore: number;
      comment?: string;
      orderId?: string;
      buyerName?: string;
      buyerCompany?: string;
    }
  ) => { success: boolean; message: string; newTrustScore: VerifiedTrustScoreSummary };
  getSupplierTrustScore: (supplierId: string) => VerifiedTrustScoreSummary;
  isRateSupplierModalOpen: boolean;
  setIsRateSupplierModalOpen: (open: boolean) => void;
  ratingTargetSupplier: Supplier | null;
  setRatingTargetSupplier: (sup: Supplier | null) => void;
  ratingTargetOrderId: string | null;
  setRatingTargetOrderId: (orderId: string | null) => void;
  openRatingModalForSupplier: (supplier: Supplier, orderId?: string) => void;
  // 1-Click Company Governance & Account Termination
  closeCompanyAccount: (supplierId: string, reason: string) => { success: boolean; message: string };
  // Buyer Escrow Release & SLA Expiry
  buyerApproveAndReleaseEscrow: (id: string, isOrder?: boolean) => { success: boolean; message: string };
  // Disputes & Evidence Refund (Partial & Full from Escrowed Payment)
  escrowDisputes: EscrowDispute[];
  submitBuyerDispute: (params: {
    orderId?: string;
    paymentRequestId?: string;
    itemTitle: string;
    buyerName: string;
    buyerCompany?: string;
    buyerEmail?: string;
    supplierId: string;
    supplierName: string;
    reason: string;
    reasonSo: string;
    escrowTotalUSD?: number;
    claimedAmountUSD: number;
    evidenceNotes: string;
    evidenceDocuments?: string[];
    evidenceMedia?: DisputeEvidenceItem[];
  }) => { success: boolean; message: string; disputeId: string };
  approveDisputeRefund: (
    disputeId: string,
    options?:
      | string
      | {
          refundType: 'full' | 'partial';
          refundAmountUSD?: number;
          deductPlatformFee?: boolean;
          resolutionNotes?: string;
        }
  ) => {
    success: boolean;
    message: string;
    refundedAmount: number;
    retainedFee: number;
    refundType: 'full' | 'partial';
  };
  assignDisputeSurvey: (disputeId: string, surveyorNote?: string) => { success: boolean; message: string };
  addDisputeEvidence: (
    disputeId: string,
    newMediaItems: DisputeEvidenceItem[],
    additionalNote?: string
  ) => { success: boolean; message: string };
  rejectDispute: (disputeId: string, reason: string) => { success: boolean; message: string };
  // Shared Container Consolidation Pools & Digital Trade Finance e-LC
  containerPools: ContainerPool[];
  reservePoolCbm: (poolId: string, cbmAmount: number, cargoDescription?: string) => { success: boolean; message: string };
  issueDigitalLC: (params: {
    dealTitle: string;
    amountUSD: number;
    bankName: string;
    structure: 'split_30_70' | 'murabaha_60d';
  }) => { lcRef: string };
  // User-Configurable Trade Alerts
  tradeAlerts: TradeAlertConfig;
  toggleFollowCategory: (category: string) => void;
  updateTradeAlertConfig: (updates: Partial<TradeAlertConfig>) => void;
  markTradeAlertsRead: () => void;
  clearTradeAlertHistory: () => void;
  isTradeAlertModalOpen: boolean;
  setIsTradeAlertModalOpen: (open: boolean) => void;
}

export const OWNER_ADMIN_EMAIL = 'abdishakurabdi990@gmail.com';

interface AuthApiPayload {
  success?: boolean;
  message?: string;
  needsPasswordSetup?: boolean;
  requiresVerificationCode?: boolean;
  emailDeliveryFailed?: boolean;
  emailNotConfigured?: boolean;
  maskedEmail?: string;
  expiresInSeconds?: number;
  provider?: string;
}

async function safePostJson(
  url: string,
  body: unknown,
  language: Language
): Promise<{
  networkError: boolean;
  ok: boolean;
  status: number;
  data: AuthApiPayload;
  fallbackMessage?: string;
}> {
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    });
    const rawText = await resp.text();
    let parsed: AuthApiPayload = {};
    let parsedIsJson = false;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText) as AuthApiPayload;
        parsedIsJson = true;
      } catch {
        parsedIsJson = false;
      }
    }
    if (!parsedIsJson && !resp.ok) {
      const proxyHint =
        resp.status === 502 || resp.status === 504
          ? language === 'so'
            ? `Adeegga server-ka wuu ka jawaabi waayay (${resp.status}). Fadlan mar kale isku day ama hubi server-ka.`
            : `Auth server gateway timeout or restart (${resp.status}). Please retry in a moment.`
          : language === 'so'
          ? `Server-ka wuxuu soo celiyay jawaab aan JSON ahayn (HTTP ${resp.status}).`
          : `Unexpected non-JSON server response (HTTP ${resp.status}).`;
      return {
        networkError: false,
        ok: false,
        status: resp.status,
        data: {},
        fallbackMessage: proxyHint,
      };
    }
    if (!parsedIsJson && resp.ok) {
      return {
        networkError: false,
        ok: false,
        status: resp.status,
        data: {},
        fallbackMessage:
          language === 'so'
            ? 'Boggan waxaa laga yaabaa inuusan ku xirnayn backend-ka cusub. Fadlan dib u fur Preview-ga ama dib u daabac app-ka.'
            : 'Auth API route is unavailable on this preview snapshot. Please refresh the preview or republish the app.',
      };
    }
    return {
      networkError: false,
      ok: resp.ok,
      status: resp.status,
      data: parsed,
    };
  } catch (err) {
    const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
    return {
      networkError: true,
      ok: false,
      status: 0,
      data: {},
      fallbackMessage:
        language === 'so'
          ? `Cilad xiriirka server-ka ah${detail}. Hubi internet-ka ama in server-ka uu shaqeynayo.`
          : `Unable to connect to verification server${detail}. Please retry in a moment.`,
    };
  }
}

export const PRESET_USERS: Record<UserRole, UserAccount> = {
  admin: {
    id: 'usr-admin-01',
    name: 'Abdishakur Abdi',
    email: OWNER_ADMIN_EMAIL,
    role: 'admin',
    companyName: 'SuuqBaba Global Executive & Maritime Escrow',
    phone: '+252 61 990 0000',
    isVerified: true,
    twoFactorEnabled: true,
    lastLogin: 'Hadda (Just now) · TLS 1.3 256-bit AES',
    taxNumber: 'SO-MIN-FIN-ADM-001',
    balanceUSD: 2450000,
  },
  buyer: {
    id: 'usr-buyer-01',
    name: 'Axmed Cabdullaahi Cumar',
    email: 'ahmed@mogadishutrading.so',
    role: 'buyer',
    companyName: 'Bakaara Commercial Importers Ltd',
    phone: '+252 61 588 4421',
    isVerified: true,
    twoFactorEnabled: true,
    lastLogin: '10 daqiiqo ka hor · Muqdisho Optical',
    taxNumber: 'SO-TIN-892104-MOG',
    balanceUSD: 125000,
  },
  supplier: {
    id: 'usr-supplier-01',
    name: 'Eng. Tariq Al-Mansoor',
    email: 'export@alkhaleejsolar.ae',
    role: 'supplier',
    companyName: 'Al-Khaleej Solar Technologies FZE',
    phone: '+971 4 881 9200',
    isVerified: true,
    twoFactorEnabled: true,
    lastLogin: '1 saac ka hor · Jebel Ali Free Zone',
    taxNumber: 'AE-TRN-100293847200003',
    balanceUSD: 480000,
    cityCountry: 'Jebel Ali, Dubai (UAE)',
    primaryPort: 'Dekedda Weyn ee Muqdisho',
    kycTier: 'Enterprise Gold',
  },
};

const INITIAL_REGISTERED_ACCOUNTS: RegisteredAccountRecord[] = [
  { user: PRESET_USERS.buyer, password: 'Buyer@2026', createdAt: '2025-03-14' },
  { user: PRESET_USERS.supplier, password: 'Factory@2026', createdAt: '2025-02-22' },
];

const INITIAL_SECURITY_LOGS: SecurityAuditLog[] = [
  {
    id: 'SEC-LOG-9021',
    timestamp: '2026-11-05 09:14:22',
    event: '2FA_VERIFIED',
    severity: 'low',
    userEmail: OWNER_ADMIN_EMAIL,
    ipAddress: '197.234.112.44 (Mogadishu Subsea Fiber)',
    deviceInfo: 'Chrome 130 / macOS Arm64',
    details: 'Super Admin biometric hardware key / 2FA OTP validated successfully.',
    detailsSo: 'Furaha 2FA ee maamulaha sare (abdishakurabdi990@gmail.com) waa la xaqiijiyay.',
  },
  {
    id: 'SEC-LOG-9020',
    timestamp: '2026-11-05 08:30:11',
    event: 'ESCROW_RELEASE',
    severity: 'medium',
    userEmail: OWNER_ADMIN_EMAIL,
    ipAddress: '197.234.112.44',
    deviceInfo: 'Chrome 130 / macOS Arm64',
    details: 'Released $36,500 from Trade Assurance Escrow for Order #ORD-98214 after SGS seal verification.',
    detailsSo: 'Lacag dhan $36,500 oo escrow ku jirtay ayaa loo fasaxay warshadda kadib hubintii shaabada SGS.',
  },
  {
    id: 'SEC-LOG-9019',
    timestamp: '2026-11-05 07:12:05',
    event: 'LOGIN_SUCCESS',
    severity: 'low',
    userEmail: 'ahmed@mogadishutrading.so',
    ipAddress: '197.234.98.12 (Hormuud Telecom Fiber)',
    deviceInfo: 'Firefox 128 / Windows 11 Pro',
    details: 'Verified Somali Consignee logged in with multi-factor authentication.',
    detailsSo: 'Macmiilka Axmed Cabdullaahi ayaa si guul leh u soo galay bogga.',
  },
  {
    id: 'SEC-LOG-9018',
    timestamp: '2026-11-04 22:45:10',
    event: 'SECURITY_ALERT',
    severity: 'high',
    userEmail: 'unauthorized_probe@tor.exit',
    ipAddress: '185.220.101.4 (TOR Node)',
    deviceInfo: 'Automated Bot Scanner',
    details: 'Blocked unauthorized privilege escalation attempt on Super Admin control plane.',
    detailsSo: 'Iskuday aan sharci ahayn oo lagu doonayay in lagu galo maamulka sare ayaa laga hortagay.',
  },
];

const INITIAL_SERVICE_CHARGE_TRANSACTIONS: ServiceChargeTransaction[] = [
  {
    id: 'SVC-CHG-8910',
    date: '2026-11-04 16:20',
    orderId: 'ORD-98214',
    companyName: 'Al-Khaleej Solar Technologies FZE',
    transactionAmountUSD: 36500,
    ratePercent: 2.5,
    chargeAmountUSD: 912.5,
    status: 'Collected in Vault',
  },
  {
    id: 'SVC-CHG-8909',
    date: '2026-11-03 11:45',
    orderId: 'ORD-97450',
    companyName: 'Sinoma Heavy Machinery Group',
    transactionAmountUSD: 38500,
    ratePercent: 2.5,
    chargeAmountUSD: 962.5,
    status: 'Collected in Vault',
  },
  {
    id: 'SVC-CHG-8908',
    date: '2026-11-02 09:30',
    orderId: 'ORD-96120',
    companyName: 'Istanbul Tekstil Sanayi Ltd',
    transactionAmountUSD: 42000,
    ratePercent: 2.5,
    chargeAmountUSD: 1050.0,
    status: 'Collected in Vault',
  },
];

const INITIAL_CONTAINER_POOLS: ContainerPool[] = [
  {
    id: 'pool-nbg-mog',
    code: 'WADAAG-40HQ-904',
    routeTitle: 'Ningbo-Zhoushan → Mogadishu MPA',
    originPort: 'Ningbo-Zhoushan Port, China',
    destinationPort: 'Dekedda Weyn ee Muqdisho',
    departureDate: '2026-12-02',
    containerSize: '40ft HQ',
    totalCbm: 68,
    reservedCbm: 48,
    ratePerCbmUSD: 68,
    standardLclPerCbmUSD: 112,
    merchantsCount: 6,
    status: 'Filling Now',
    categoryFocus: 'Solar Inverters, Lithium Batteries & LED',
    yourReservedCbm: 0,
  },
  {
    id: 'pool-dxb-brb',
    code: 'WADAAG-40HQ-911',
    routeTitle: 'Jebel Ali Dubai → Berbera DP World',
    originPort: 'Jebel Ali Free Zone, UAE',
    destinationPort: 'Dekedda Berbera (DP World)',
    departureDate: '2026-11-29',
    containerSize: '40ft HQ',
    totalCbm: 68,
    reservedCbm: 58,
    ratePerCbmUSD: 44,
    standardLclPerCbmUSD: 78,
    merchantsCount: 8,
    status: 'Closing Soon',
    categoryFocus: 'Smartphones, IT Hardware & Power Tools',
    yourReservedCbm: 0,
  },
  {
    id: 'pool-ist-bos',
    code: 'WADAAG-40HQ-918',
    routeTitle: 'Istanbul Ambarli → Bossaso Port',
    originPort: 'Istanbul Ambarli, Turkey',
    destinationPort: 'Dekedda Bossaso (Puntland)',
    departureDate: '2026-12-06',
    containerSize: '40ft HQ',
    totalCbm: 68,
    reservedCbm: 36,
    ratePerCbmUSD: 59,
    standardLclPerCbmUSD: 98,
    merchantsCount: 4,
    status: 'Filling Now',
    categoryFocus: 'Turkish Apparel, Dirac Textiles & Packaging',
    yourReservedCbm: 0,
  },
];

export const INITIAL_SUPPLIER_REVIEWS: Record<string, SupplierRatingReview[]> = {
  'sup-1': [
    {
      id: 'rev-101',
      supplierId: 'sup-1',
      buyerName: 'Axmed Cabdullaahi Cumar',
      buyerCompany: 'Bakaara Commercial Importers Ltd',
      buyerEmail: 'ahmed@mogadishutrading.so',
      orderId: 'ORD-98214',
      date: '2 maalmood ka hor',
      speedScore: 5,
      qualityScore: 5,
      communicationScore: 5,
      overallScore: 5.0,
      comment: 'Kunteenarku wuxuu ku yimid Dekedda Muqdisho 4 maalmood gudahood! Inverter-yada cadceedda waxay ahaayeen kuwo tayo sare leh, SGS baaritaankooduna wuxuu ahaa 100%. Aad ayaan ugu qanacnay.',
      verifiedPurchase: true,
    },
    {
      id: 'rev-102',
      supplierId: 'sup-1',
      buyerName: 'Jaamac Cali Xuseen',
      buyerCompany: 'Golis Solar & Energy Hub',
      buyerEmail: 'jama@golissolar.so',
      orderId: 'ORD-97102',
      date: '1 usbuuc ka hor',
      speedScore: 4.8,
      qualityScore: 5,
      communicationScore: 4.8,
      overallScore: 4.87,
      comment: 'Waxay leeyihiin xiriir aad u degdeg ah, qiimo jaban oo jumlad ah, iyo badqab buuxa oo xagga lacagaha Escrow-ga ah.',
      verifiedPurchase: true,
    },
  ],
  'sup-2': [
    {
      id: 'rev-201',
      supplierId: 'sup-2',
      buyerName: 'Khadiija Maxamuud Nuur',
      buyerCompany: 'Hodan Electronics Wholesale',
      buyerEmail: 'khadija@hodantech.so',
      orderId: 'ORD-96541',
      date: '5 maalmood ka hor',
      speedScore: 4.7,
      qualityScore: 4.9,
      communicationScore: 4.8,
      overallScore: 4.8,
      comment: 'Telefoonada iyo qalabyada elektaroonigga ah waxay ahaayeen kuwo asal ah oo tayo leh. Dhoofinta Guangzhou ilaa Berbera waxay qaadatay waqti macquul ah.',
      verifiedPurchase: true,
    },
  ],
  'sup-3': [
    {
      id: 'rev-301',
      supplierId: 'sup-3',
      buyerName: 'Mustafa Cilmi Guuleed',
      buyerCompany: 'Puntland Hardware & Construction Co.',
      buyerEmail: 'mustafa@puntlandtools.so',
      orderId: 'ORD-95882',
      date: '2 toddobaad ka hor',
      speedScore: 4.9,
      qualityScore: 4.8,
      communicationScore: 4.9,
      overallScore: 4.87,
      comment: 'Qalabka dhismaha ee 20V brushless leyrarka waa kuwo aad u adag. Macaamiisheena Bakaara aad ayay u jecleysteen.',
      verifiedPurchase: true,
    },
  ],
  'sup-4': [
    {
      id: 'rev-401',
      supplierId: 'sup-4',
      buyerName: 'Sahra Aadan Yuusuf',
      buyerCompany: 'Somali Textile & Fashion Importers',
      buyerEmail: 'sahra@somtextiles.so',
      orderId: 'ORD-94910',
      date: '3 maalmood ka hor',
      speedScore: 5,
      qualityScore: 5,
      communicationScore: 4.8,
      overallScore: 4.93,
      comment: 'Duubabka marada xariirta iyo linenka ah ee Istanbul waxay ahaayeen heerka ugu sarreeya. Xawaaraha dhoofinta Istanbul ilaa Muqdisho wuxuu ahaa mid aad u fiican.',
      verifiedPurchase: true,
    },
  ],
  'sup-5': [
    {
      id: 'rev-501',
      supplierId: 'sup-5',
      buyerName: 'Cabdiraxmaan Warsame',
      buyerCompany: 'Berbera Port Logistics & Equipment',
      buyerEmail: 'abdirahman@berberalogistics.so',
      orderId: 'ORD-93821',
      date: '1 bil ka hor',
      speedScore: 4.8,
      qualityScore: 4.8,
      communicationScore: 4.7,
      overallScore: 4.77,
      comment: 'Mishiinnada iyo qalabka culusi waxay ku yimaadeen xaalad aad u wanaagsan oo shaabadaysan.',
      verifiedPurchase: true,
    },
  ],
};

export const getInitialTrustScore = (supId: string, baseRating = 4.9): VerifiedTrustScoreSummary => {
  const reviews = INITIAL_SUPPLIER_REVIEWS[supId] || [];
  if (reviews.length > 0) {
    const totalSpeed = reviews.reduce((sum, r) => sum + r.speedScore, 0);
    const totalQuality = reviews.reduce((sum, r) => sum + r.qualityScore, 0);
    const totalComm = reviews.reduce((sum, r) => sum + r.communicationScore, 0);
    const count = reviews.length;
    const speedAvg = Number((totalSpeed / count).toFixed(2));
    const qualAvg = Number((totalQuality / count).toFixed(2));
    const commAvg = Number((totalComm / count).toFixed(2));
    const overall = Number(((speedAvg + qualAvg + commAvg) / 3).toFixed(2));
    return {
      overallAverage: overall,
      speedAverage: speedAvg,
      qualityAverage: qualAvg,
      communicationAverage: commAvg,
      totalRatingsCount: count * 48 + 32,
      recommendationPercent: Math.min(100, Math.round((overall / 5) * 100)),
      trustTier: overall >= 4.9 ? 'Diamond Trust' : 'Gold Trust',
    };
  }
  return {
    overallAverage: baseRating,
    speedAverage: Number((baseRating - 0.05).toFixed(2)),
    qualityAverage: baseRating,
    communicationAverage: Number((baseRating - 0.02).toFixed(2)),
    totalRatingsCount: 78,
    recommendationPercent: 98,
    trustTier: 'Gold Trust',
  };
};

export const INITIAL_SUPPLIERS: Supplier[] = MOCK_SUPPLIERS.map((s, idx) => {
  const initialScore = getInitialTrustScore(s.id, s.rating);
  const ownerNames = [
    'Dr. Tariq Al-Mansoor',
    'Kemal Demir',
    'Zhang Wei',
    'Kofi Mensah',
    'Rajesh Patel',
    'Chen Guangming',
  ];
  return {
    ...s,
    status: 'active' as const,
    serviceChargeRate: 2.5,
    totalServiceFeesPaidUSD: (idx + 1) * 18400,
    businessLicenseNo: `SO-MOC-LIC-2026-${idx + 101}`,
    taxIdentificationNo: `TIN-MOG-${idx + 94002}`,
    registeredAt: '2025-06-15',
    contactEmail: idx === 0 ? 'export@alkhaleejsolar.ae' : `compliance@supplier-${s.id}.com`,
    trustScore: initialScore,
    reviewsCount: initialScore.totalRatingsCount,
    registrationType: idx % 2 === 0 ? 'self_registered' : 'admin_onboarded',
    ownerFullName: ownerNames[idx % ownerNames.length],
    ownerNationalIdOrPassport: `P0${idx + 821940}-INTL`,
    ownerIdDocumentName: `Passport_Director_${ownerNames[idx % ownerNames.length].replace(/\s+/g, '_')}.pdf`,
    tradeLicenseDocumentName: `Trade_License_${s.id.toUpperCase()}_Certified.pdf`,
    bankReferenceDocumentName: `Central_Bank_Solvency_Letter_2026.pdf`,
    documentsAttached: [
      `Trade_License_${s.id.toUpperCase()}_Certified.pdf`,
      `Passport_Director_${ownerNames[idx % ownerNames.length].replace(/\s+/g, '_')}.pdf`,
      `Central_Bank_Solvency_Letter_2026.pdf`,
    ],
  };
});

export const INITIAL_PAYMENT_REQUESTS: PaymentRequest[] = [
  {
    id: 'PAY-REQ-8891',
    invoiceNumber: 'PI-2026-MOG-091',
    orderId: 'ORD-98214',
    supplierId: 'sup-1',
    supplierName: 'Al-Khaleej Solar Technologies FZE',
    supplierCountry: 'Dubai, UAE',
    buyerName: 'Axmed Cabdullaahi Cumar',
    buyerCompany: 'Bakaara Commercial Importers Ltd',
    buyerEmail: 'ahmed@mogadishutrading.so',
    buyerPhone: '+252 61 559 8812',
    itemTitle: '5kW Hybrid Solar Inverter with MPPT (Tier-2 Bulk)',
    containerOrQty: '100 xirmo (Palletized) / 20ft Container',
    totalUSD: 36500,
    destinationPort: 'Dekedda Weyn ee Muqdisho',
    incoterm: 'CIF Mogadishu Port',
    status: 'pending_escrow',
    paymentMethod: 'Central Bank of Somalia SWIFT Wire (MT103 Escrow Custody)',
    paymentReference: 'SWIFT-CBS-992140-ESCROW',
    escrowVaultCode: 'ESC-CB-2026-99214',
    sgsCertificateNumber: 'SGS-SO-MOG-8821',
    paidAt: '2026-11-04 14:30',
    createdAt: '2026-11-03 10:15',
  },
  {
    id: 'PAY-REQ-8892',
    invoiceNumber: 'PI-2026-BRB-044',
    orderId: 'ORD-97450',
    supplierId: 'sup-3',
    supplierName: 'Sinoma Heavy Machinery Group',
    supplierCountry: 'Ningbo, China',
    buyerName: 'Jaamac Cali Xuseen',
    buyerCompany: 'Golis Solar & Energy Hub',
    buyerEmail: 'jama@golissolar.so',
    buyerPhone: '+252 90 771 4402',
    itemTitle: 'Lot #104: 40ft High-Cube Container of Solar Systems',
    containerOrQty: '40ft HQ Container (Sealed)',
    totalUSD: 38500,
    destinationPort: 'Dekedda Berbera (DP World)',
    incoterm: 'CIF Berbera DP World Port',
    status: 'arrived_at_port',
    paymentMethod: 'Documentary Letter of Credit (L/C at Sight)',
    paymentReference: 'LC-AMB-2026-44109',
    escrowVaultCode: 'ESC-CB-2026-44109',
    sgsCertificateNumber: 'SGS-TUV-2026-BRB-88',
    paidAt: '2026-10-31 09:20',
    createdAt: '2026-10-29 16:00',
  },
  {
    id: 'PAY-REQ-8893',
    invoiceNumber: 'PI-2026-MOG-112',
    supplierId: 'sup-2',
    supplierName: 'Istanbul Tekstil Sanayi Ltd',
    supplierCountry: 'Istanbul, Turkey',
    buyerName: 'Sahra Aadan Yuusuf',
    buyerCompany: 'Somali Textile & Fashion Importers',
    buyerEmail: 'sahra@somtextiles.so',
    buyerPhone: '+252 63 440 9918',
    itemTitle: 'Commercial Cotton Fabrics & Bedding Rolls (40ft FCL)',
    containerOrQty: '1 x 40ft High Cube Container (850 Bales)',
    totalUSD: 42000,
    destinationPort: 'Dekedda Weyn ee Muqdisho',
    incoterm: 'CIF Mogadishu Port',
    status: 'issued',
    createdAt: '2026-11-07 08:30',
  },
];

export const INITIAL_DISPUTES: EscrowDispute[] = [
  {
    id: 'DISP-8801',
    orderId: 'ORD-98214',
    paymentRequestId: 'PAY-REQ-8891',
    itemTitle: '5kW Hybrid Solar Inverter with MPPT (Tier-2 Bulk)',
    buyerName: 'Axmed Cabdullaahi Cumar',
    buyerCompany: 'Bakaara Commercial Importers Ltd',
    buyerEmail: 'ahmed@mogadishutrading.so',
    supplierId: 'sup-3',
    supplierName: 'Sinoma Heavy Machinery Group',
    reason: 'Kunteenarka waxaa ka yimid qalab waxyeelo gaartay oo shaabadda la jebiyay',
    reasonSo: 'Kunteenarka waxaa ka yimid qalab waxyeelo gaartay oo shaabadda la jebiyay',
    escrowTotalUSD: 36500,
    claimedAmountUSD: 14600,
    evidenceNotes: 'Kormeerka kastamka Dekedda Muqdisho iyo SGS waxay muujiyeen in shaabaddii rarka la jabiyay oo 40% inverters-ku burbureen badda dhexdeeda.',
    evidenceDocuments: [
      'SGS_Failed_Seal_Report_MOG_2026.pdf',
      'Mogadishu_Port_Customs_Damage_Inspection.jpg',
      'Terminal_Unloading_Evidence_Photo.jpg',
    ],
    evidenceMedia: [
      {
        id: 'ev-init-1',
        type: 'photo',
        name: 'Mogadishu_Port_Customs_Damage_Inspection.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 1842300,
        url: SOLAR_AUCTION_IMAGE,
        caption: 'Damaged solar inverter pallet cartons inspected at Mogadishu Port Berth 3',
        uploadedAt: '2026-11-18 11:20',
      },
      {
        id: 'ev-init-2',
        type: 'photo',
        name: 'Terminal_Container_Seal_Check.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 1420500,
        url: HERO_IMAGE,
        caption: 'Container yard discharge & broken ISO 17712 bolt seal verification',
        uploadedAt: '2026-11-18 11:24',
      },
      {
        id: 'ev-init-3',
        type: 'document',
        name: 'SGS_Failed_Seal_Report_MOG_2026.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 428100,
        url: '',
        caption: 'Official SGS Maritime Surveyor Damage Assessment (40% unit impairment)',
        uploadedAt: '2026-11-18 11:30',
      },
    ],
    status: 'Pending Review',
    createdAt: '1 maalin ka hor',
  },
];

const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  adminEmail: OWNER_ADMIN_EMAIL,
  platformFeePercent: 2.5,
  autoApproveVerifiedSuppliers: false,
  requireInspectionBeforeEscrowRelease: true,
  securityLockoutThreshold: 3,
  twoFactorMandatoryForAdmin: true,
  totalPlatformServiceRevenueUSD: 148500,
  autoFreezeOnDispute: true,
};

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [worldLanguageCode, setWorldLanguageCodeState] = useState<string>(() => {
    try {
      const migrated = localStorage.getItem('suuqbaba_std_en_v1');
      if (!migrated) {
        localStorage.setItem('suuqbaba_std_en_v1', '1');
        localStorage.setItem('suuqbaba_language', 'en');
        localStorage.setItem('suuqbaba_world_language', 'en');
        return 'en';
      }
      const savedWorld = localStorage.getItem('suuqbaba_world_language');
      if (savedWorld) return getWorldLanguageByCode(savedWorld).code;
      const saved = localStorage.getItem('suuqbaba_language');
      return saved === 'so' ? 'so' : 'en';
    } catch {
      return 'en';
    }
  });

  const activeWorldLanguage = getWorldLanguageByCode(worldLanguageCode);
  const language: Language = activeWorldLanguage.code === 'so' ? 'so' : 'en';

  const [currency, setCurrency] = useState<Currency>('USD');
  const [activeTab, setActiveTab] = useState<ActiveTab>('wholesale');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    try {
      localStorage.setItem('suuqbaba_world_language', activeWorldLanguage.code);
      localStorage.setItem('suuqbaba_language', language);
    } catch {
      // Ignore storage errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = activeWorldLanguage.bcp47;
      document.documentElement.dir = activeWorldLanguage.dir;
    }
  }, [activeWorldLanguage, language]);

  const setWorldLanguage = (code: string) => {
    const resolved = getWorldLanguageByCode(code);
    setWorldLanguageCodeState(resolved.code);
    try {
      localStorage.setItem('suuqbaba_world_language', resolved.code);
      localStorage.setItem('suuqbaba_language', resolved.code === 'so' ? 'so' : 'en');
    } catch {
      // Ignore storage errors
    }
  };

  const setLanguage = (nextLang: Language) => {
    setWorldLanguage(nextLang);
  };

  const toggleLanguage = () => {
    const nextLang: Language = language === 'so' ? 'en' : 'so';
    setWorldLanguage(nextLang);
    showToast(
      nextLang === 'so'
        ? 'Luqadda bogga waxaa loo beddelay: Af-Soomaali (SO)'
        : 'Platform language switched to: English (EN)'
    );
  };

  const [wholesaleProducts, setWholesaleProducts] = useState<WholesaleProduct[]>(() => {
    const saved = localStorage.getItem('suuqbaba_wholesale');
    return saved ? JSON.parse(saved) : MOCK_WHOLESALE_PRODUCTS;
  });

  const [auctionLots, setAuctionLots] = useState<AuctionLot[]>(() => {
    const saved = localStorage.getItem('suuqbaba_auctions');
    return saved ? JSON.parse(saved) : MOCK_AUCTION_LOTS;
  });

  const [rfqList, setRfqList] = useState<RFQItem[]>(() => {
    const saved = localStorage.getItem('suuqbaba_rfqs');
    return saved ? JSON.parse(saved) : MOCK_RFQS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('suuqbaba_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [ordersList, setOrdersList] = useState<OrderTrackingRecord[]>(() => {
    const saved = localStorage.getItem('suuqbaba_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  const [proxyBids, setProxyBids] = useState<Record<string, number>>({});

  const [selectedProduct, setSelectedProduct] = useState<WholesaleProduct | null>(null);
  const [selectedAuction, setSelectedAuction] = useState<AuctionLot | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isRFQModalOpen, setIsRFQModalOpen] = useState(false);
  const [isCreateListingOpen, setIsCreateListingOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Watchlist & Bookmarked Products
  const [watchlistLots, setWatchlistLots] = useState<string[]>(() => {
    const saved = localStorage.getItem('suuqbaba_watchlist_lots');
    return saved ? JSON.parse(saved) : ['lot-1', 'lot-3'];
  });

  const [savedProducts, setSavedProducts] = useState<string[]>(() => {
    const saved = localStorage.getItem('suuqbaba_saved_products');
    return saved ? JSON.parse(saved) : ['prod-1', 'prod-4'];
  });

  const [isSavedItemsOpen, setIsSavedItemsOpen] = useState(false);

  // Inspection Certificate modal state
  const [activeInspectionCert, setActiveInspectionCert] = useState<InspectionCertificateData | null>(null);

  // Counter-offer state
  const [counterOfferProduct, setCounterOfferProduct] = useState<WholesaleProduct | null>(null);

  // Supplier self-registration modal state
  const [isSupplierRegistrationOpen, setIsSupplierRegistrationOpen] = useState(false);

  // User Authentication & RBAC Security State
  const [currentUser, setCurrentUser] = useState<UserAccount>(() => {
    const saved = localStorage.getItem('suuqbaba_current_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.email) {
          return parsed;
        }
      } catch {
        // fallback
      }
    }
    return PRESET_USERS.buyer;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'switch-role'>('login');
  const [pending2FAEmail, setPending2FAEmail] = useState<string | null>(null);
  const [ownerPasswordConfigured, setOwnerPasswordConfigured] = useState<boolean>(false);
  const [emailDeliveryReady, setEmailDeliveryReady] = useState<boolean>(false);
  const [emailProvider, setEmailProvider] = useState<'gmail_smtp' | 'custom_smtp' | 'resend' | 'unconfigured'>('unconfigured');
  const [ownerVerificationNotice, setOwnerVerificationNotice] = useState<{
    maskedEmail: string;
    expiresInSeconds: number;
    deliveryChannel: 'email';
    provider?: string;
    sentAt: string;
  } | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem('suuqbaba_is_authenticated');
    return saved === 'true';
  });
  const [registeredAccounts, setRegisteredAccounts] = useState<RegisteredAccountRecord[]>(() => {
    try {
      const saved = localStorage.getItem('suuqbaba_registered_accounts');
      if (saved) {
        const parsed = JSON.parse(saved) as RegisteredAccountRecord[];
        return parsed.filter((r) => r.user.email.toLowerCase() !== OWNER_ADMIN_EMAIL.toLowerCase());
      }
      return INITIAL_REGISTERED_ACCOUNTS;
    } catch {
      return INITIAL_REGISTERED_ACCOUNTS;
    }
  });

  useEffect(() => {
    let active = true;
    const syncOwnerStatus = async () => {
      try {
        const [statusRes, meRes] = await Promise.all([
          fetch('/api/auth/owner/status', { credentials: 'include' }),
          fetch('/api/auth/me', { credentials: 'include' }),
        ]);
        if (!active) return;
        if (statusRes.ok) {
          const statusData = (await statusRes.json()) as {
            passwordConfigured?: boolean;
            emailDeliveryReady?: boolean;
            emailProvider?: 'gmail_smtp' | 'custom_smtp' | 'resend' | 'unconfigured';
          };
          setOwnerPasswordConfigured(Boolean(statusData.passwordConfigured));
          setEmailDeliveryReady(Boolean(statusData.emailDeliveryReady));
          setEmailProvider(statusData.emailProvider || 'unconfigured');
        }
        if (meRes.ok) {
          const meData = (await meRes.json()) as { authenticated?: boolean; email?: string };
          if (meData.authenticated && meData.email?.toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase()) {
            setCurrentUser(PRESET_USERS.admin);
            setIsAuthenticated(true);
          } else {
            // If cached currentUser claimed admin without a valid server session cookie, force re-authentication
            const cachedUser = localStorage.getItem('suuqbaba_current_user');
            if (cachedUser) {
              try {
                const parsed = JSON.parse(cachedUser) as UserAccount;
                if (parsed.email?.toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase()) {
                  setIsAuthenticated(false);
                  setCurrentUser(PRESET_USERS.buyer);
                }
              } catch {
                // ignore
              }
            }
          }
        }
      } catch {
        // ignore network issues on initial mount
      }
    };
    syncOwnerStatus();
    return () => {
      active = false;
    };
  }, []);

  const [securityLogs, setSecurityLogs] = useState<SecurityAuditLog[]>(() => {
    const saved = localStorage.getItem('suuqbaba_security_logs');
    return saved ? JSON.parse(saved) : INITIAL_SECURITY_LOGS;
  });

  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => {
    const saved = localStorage.getItem('suuqbaba_admin_settings');
    return saved ? JSON.parse(saved) : DEFAULT_ADMIN_SETTINGS;
  });

  const [suppliersList, setSuppliersList] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem('suuqbaba_suppliers');
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
  });

  const [serviceChargeTransactions, setServiceChargeTransactions] = useState<ServiceChargeTransaction[]>(() => {
    const saved = localStorage.getItem('suuqbaba_service_charges');
    return saved ? JSON.parse(saved) : INITIAL_SERVICE_CHARGE_TRANSACTIONS;
  });

  useEffect(() => {
    localStorage.setItem('suuqbaba_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('suuqbaba_is_authenticated', String(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem('suuqbaba_registered_accounts', JSON.stringify(registeredAccounts));
    } catch {
      // Ignore storage quota errors
    }
  }, [registeredAccounts]);

  useEffect(() => {
    localStorage.setItem('suuqbaba_security_logs', JSON.stringify(securityLogs));
  }, [securityLogs]);

  useEffect(() => {
    localStorage.setItem('suuqbaba_admin_settings', JSON.stringify(adminSettings));
  }, [adminSettings]);

  useEffect(() => {
    localStorage.setItem('suuqbaba_suppliers', JSON.stringify(suppliersList));
  }, [suppliersList]);

  useEffect(() => {
    localStorage.setItem('suuqbaba_service_charges', JSON.stringify(serviceChargeTransactions));
  }, [serviceChargeTransactions]);

  const [supplierReviews, setSupplierReviews] = useState<Record<string, SupplierRatingReview[]>>(() => {
    const saved = localStorage.getItem('suuqbaba_supplier_reviews');
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIER_REVIEWS;
  });

  const [isRateSupplierModalOpen, setIsRateSupplierModalOpen] = useState(false);
  const [ratingTargetSupplier, setRatingTargetSupplier] = useState<Supplier | null>(null);
  const [ratingTargetOrderId, setRatingTargetOrderId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('suuqbaba_supplier_reviews', JSON.stringify(supplierReviews));
  }, [supplierReviews]);

  // Payment Requests & Custodial Pending Escrow
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>(() => {
    const saved = localStorage.getItem('suuqbaba_payment_requests');
    return saved ? JSON.parse(saved) : INITIAL_PAYMENT_REQUESTS;
  });

  const [isSecurePaymentModalOpen, setIsSecurePaymentModalOpen] = useState(false);
  const [paymentTargetInvoice, setPaymentTargetInvoice] = useState<PaymentRequest | null>(null);

  useEffect(() => {
    localStorage.setItem('suuqbaba_payment_requests', JSON.stringify(paymentRequests));
  }, [paymentRequests]);

  const [escrowDisputes, setEscrowDisputes] = useState<EscrowDispute[]>(() => {
    try {
      const saved = localStorage.getItem('suuqbaba_escrow_disputes');
      return saved ? JSON.parse(saved) : INITIAL_DISPUTES;
    } catch {
      return INITIAL_DISPUTES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('suuqbaba_escrow_disputes', JSON.stringify(escrowDisputes));
    } catch {
      // Ignore quota exceeded for large binary video/photo previews in browser storage
    }
  }, [escrowDisputes]);

  const [containerPools, setContainerPools] = useState<ContainerPool[]>(() => {
    try {
      const saved = localStorage.getItem('suuqbaba_container_pools');
      return saved ? JSON.parse(saved) : INITIAL_CONTAINER_POOLS;
    } catch {
      return INITIAL_CONTAINER_POOLS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('suuqbaba_container_pools', JSON.stringify(containerPools));
    } catch {
      // Ignore quota errors
    }
  }, [containerPools]);

  // Trade Alerts State
  const DEFAULT_TRADE_ALERTS: TradeAlertConfig = {
    enabled: true,
    followedCategories: ['Solar & Renewable Energy'],
    triggeredHistory: [],
  };

  const [tradeAlerts, setTradeAlerts] = useState<TradeAlertConfig>(() => {
    try {
      const saved = localStorage.getItem('suuqbaba_trade_alerts');
      return saved ? JSON.parse(saved) : DEFAULT_TRADE_ALERTS;
    } catch {
      return DEFAULT_TRADE_ALERTS;
    }
  });
  const [isTradeAlertModalOpen, setIsTradeAlertModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('suuqbaba_trade_alerts', JSON.stringify(tradeAlerts));
    } catch {
      // Ignore quota errors
    }
  }, [tradeAlerts]);

  const openSecurePaymentForInvoice = (inv: PaymentRequest) => {
    setPaymentTargetInvoice(inv);
    setIsSecurePaymentModalOpen(true);
  };

  const totalCollectedServiceFeesUSD = serviceChargeTransactions.reduce(
    (acc, curr) => acc + curr.chargeAmountUSD,
    adminSettings.totalPlatformServiceRevenueUSD || 148500
  );

  const addSecurityLog = (
    event: SecurityAuditLog['event'],
    severity: SecurityAuditLog['severity'],
    details: string,
    detailsSo: string
  ) => {
    const newLog: SecurityAuditLog = {
      id: `SEC-LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      event,
      severity,
      userEmail: currentUser.email,
      ipAddress: '197.234.112.44 (Encrypted TLS 1.3)',
      deviceInfo: navigator.userAgent.slice(0, 32),
      details,
      detailsSo,
    };
    setSecurityLogs((prev) => [newLog, ...prev]);
  };

  const loginAsRole = (role: UserRole) => {
    if (role === 'admin') {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    const targetUser = PRESET_USERS[role];
    setCurrentUser(targetUser);
    setIsAuthenticated(true);
    addSecurityLog(
      'ROLE_SWITCH',
      'low',
      `Switched session role to ${role.toUpperCase()} (${targetUser.name})`,
      `Waxaa loo wareegay doorka ${role === 'buyer' ? 'Macmiilka' : 'Warshadda'} (${targetUser.name})`
    );
    showToast(
      language === 'so'
        ? `Waxaad hadda ku jirtaa doorka: ${role === 'buyer' ? 'Macmiilka (Importer)' : 'Warshadda (Supplier)'}`
        : `Switched profile to: ${role.toUpperCase()}`
    );
  };

  const setupOwnerPassword = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const result = await safePostJson('/api/auth/owner/setup-password', { email: cleanEmail, password }, language);
    if (result.networkError || !result.ok || !result.data.success) {
      return {
        success: false,
        emailNotConfigured: result.data.emailNotConfigured,
        message:
          result.data.message ||
          result.fallbackMessage ||
          (language === 'so' ? 'Dejinta furaha sirta ah wey fashilantay.' : 'Could not set owner password.'),
      };
    }
    setOwnerPasswordConfigured(true);
    setPending2FAEmail(OWNER_ADMIN_EMAIL);
    setOwnerVerificationNotice({
      maskedEmail: result.data.maskedEmail || OWNER_ADMIN_EMAIL,
      expiresInSeconds: result.data.expiresInSeconds || 300,
      deliveryChannel: 'email',
      provider: result.data.provider,
      sentAt: new Date().toLocaleTimeString(),
    });
    addSecurityLog(
      'PASSWORD_RESET',
      'medium',
      `Owner personal password initialized & verification code emailed to ${OWNER_ADMIN_EMAIL}`,
      `Furaha gaarka ah ee maamulaha waa la dejiyay, lambar xaqiijin cusubna waxaa loo diray Gmail-ka ${OWNER_ADMIN_EMAIL}`
    );
    showToast(
      language === 'so'
        ? `Furahaaga waa la keydiyay! Hubi Gmail-kaaga (${OWNER_ADMIN_EMAIL}) koodhka xaqiijinta.`
        : `Personal password saved! Check your Gmail (${OWNER_ADMIN_EMAIL}) for your verification code.`
    );
    return {
      success: true,
      requires2FA: true,
      message:
        language === 'so'
          ? 'Furahaaga waa la sameeyay. Fadlan geli koodhka loo diray Gmail-kaaga.'
          : 'Owner password saved. Enter the verification code sent to your Gmail.',
    };
  };

  const loginWithEmail = async (email: string, password?: string) => {
    const cleanEmail = email.trim().toLowerCase();

    if (cleanEmail === OWNER_ADMIN_EMAIL.toLowerCase()) {
      const result = await safePostJson('/api/auth/owner/login', { email: cleanEmail, password }, language);

      if (result.data.needsPasswordSetup) {
        setOwnerPasswordConfigured(false);
        return {
          success: false,
          needsPasswordSetup: true,
          message:
            language === 'so'
              ? 'Wali ma aadan samaysan furahaaga sirta ah. Fadlan hoos ka dejiso furahaaga gaarka ah.'
              : 'No personal owner password is set yet. Create your personal password below.',
        };
      }

      if (result.networkError || !result.ok || !result.data.success) {
        addSecurityLog(
          'LOGIN_FAILURE',
          'high',
          `Login blocked/failed on Owner Admin account (${OWNER_ADMIN_EMAIL})`,
          `Iskuday galitaan fashilmay oo lagu sameeyay akoonka Maamulaha Sare (${OWNER_ADMIN_EMAIL})`
        );
        const isMailOrServerError = Boolean(
          result.networkError ||
            result.data.emailNotConfigured ||
            result.data.emailDeliveryFailed ||
            result.status >= 500 ||
            result.fallbackMessage
        );
        return {
          success: false,
          emailNotConfigured: result.data.emailNotConfigured,
          message: isMailOrServerError
            ? result.data.message ||
              result.fallbackMessage ||
              (language === 'so'
                ? 'Dirista koodhka Gmail way fashilantay. Hubi in GMAIL_APP_PASSWORD uu yahay App Password 16-xaraf ah.'
                : 'Gmail delivery failed. Verify GMAIL_APP_PASSWORD is a valid 16-character Google App Password.')
            : language === 'so'
            ? 'Furaha sirta ah ee maamulaha waa khalad. Haddii aad ilowday guji "Furaha Ma Illowday?".'
            : 'Incorrect owner password. Use Forgot Password if you need a recovery code.',
        };
      }

      setOwnerPasswordConfigured(true);
      setPending2FAEmail(OWNER_ADMIN_EMAIL);
      setOwnerVerificationNotice({
        maskedEmail: result.data.maskedEmail || OWNER_ADMIN_EMAIL,
        expiresInSeconds: result.data.expiresInSeconds || 300,
        deliveryChannel: 'email',
        provider: result.data.provider,
        sentAt: new Date().toLocaleTimeString(),
      });
      showToast(
        language === 'so'
          ? `Lambar xaqiijin cusub oo 6-god ah ayaa loo diray Gmail-kaaga (${OWNER_ADMIN_EMAIL})!`
          : `Fresh 6-digit verification code emailed to ${OWNER_ADMIN_EMAIL}!`
      );
      return {
        success: true,
        requires2FA: true,
        message:
          language === 'so'
            ? 'Hubi Gmail-kaaga oo geli 6-da lambar ee xaqiijinta.'
            : 'Check your Gmail inbox and enter the 6-digit verification code.',
      };
    }

    const matchedRecord = registeredAccounts.find(
      (r) => r.user.email.toLowerCase() === cleanEmail
    );

    if (!matchedRecord) {
      addSecurityLog(
        'LOGIN_FAILURE',
        'medium',
        `Login attempt for unregistered email: ${cleanEmail}`,
        `Iskuday galitaan email aan diiwaangashanayn: ${cleanEmail}`
      );
      return {
        success: false,
        message:
          language === 'so'
            ? 'Email-kan kama diiwaangashana SuuqBaba. Fadlan guji "Is-diiwaangeli" si aad akoon u furato.'
            : 'Account not found. Please switch to Sign Up to create your account.',
      };
    }

    if (password && matchedRecord.password !== password) {
      addSecurityLog(
        'LOGIN_FAILURE',
        'medium',
        `Wrong password for account: ${cleanEmail}`,
        `Fure sir ah oo khaldan ayaa loo geliyay akoonka: ${cleanEmail}`
      );
      return {
        success: false,
        message:
          language === 'so'
            ? 'Furaha sirta ah waa khalad. Haddii aad ilowday guji "Furaha Ma Illowday?".'
            : 'Incorrect password. Use Forgot Password if you need a reset.',
      };
    }

    const result = await safePostJson('/api/auth/user/send-code', { email: cleanEmail, purpose: 'login' }, language);
    if (result.networkError || !result.ok || !result.data.success) {
      return {
        success: false,
        emailNotConfigured: result.data.emailNotConfigured,
        message:
          result.data.message ||
          result.fallbackMessage ||
          (language === 'so'
            ? 'Dirista koodhka xaqiijinta ee email-ka way fashilantay.'
            : 'Unable to send email verification code.'),
      };
    }
    setPending2FAEmail(cleanEmail);
    setOwnerVerificationNotice({
      maskedEmail: result.data.maskedEmail || cleanEmail,
      expiresInSeconds: result.data.expiresInSeconds || 300,
      deliveryChannel: 'email',
      sentAt: new Date().toLocaleTimeString(),
    });
    showToast(
      language === 'so'
        ? `Lambar xaqiijin 6-god ah ayaa loo diray email-kaaga (${result.data.maskedEmail || cleanEmail})!`
        : `Fresh 6-digit verification code sent to ${result.data.maskedEmail || cleanEmail}!`
    );
    return {
      success: true,
      requires2FA: true,
      message:
        language === 'so'
          ? 'Hubi email-kaaga oo geli 6-da lambar ee xaqiijinta.'
          : 'Check your email inbox and enter the 6-digit verification code.',
    };
  };

  const sendLoginOtp = async (identifier: string) => {
    const clean = identifier.trim().toLowerCase();
    if (clean === OWNER_ADMIN_EMAIL.toLowerCase()) {
      const result = await safePostJson('/api/auth/owner/send-code', { email: clean, purpose: 'login' }, language);

      if (result.data.needsPasswordSetup) {
        setOwnerPasswordConfigured(false);
        return {
          success: false,
          needsPasswordSetup: true,
          message:
            language === 'so'
              ? 'Marka hore sameyso furahaaga sirta ah ee maamulaha.'
              : 'Please create your personal owner password first.',
        };
      }

      if (result.networkError || !result.ok || !result.data.success) {
        return {
          success: false,
          emailNotConfigured: result.data.emailNotConfigured,
          message:
            result.data.message ||
            result.fallbackMessage ||
            'Unable to dispatch verification code to Gmail.',
        };
      }

      setPending2FAEmail(OWNER_ADMIN_EMAIL);
      setOwnerVerificationNotice({
        maskedEmail: result.data.maskedEmail || OWNER_ADMIN_EMAIL,
        expiresInSeconds: result.data.expiresInSeconds || 300,
        deliveryChannel: 'email',
        provider: result.data.provider,
        sentAt: new Date().toLocaleTimeString(),
      });
      showToast(
        language === 'so'
          ? `Lambar xaqiijin cusub ayaa loo diray Gmail-kaaga (${OWNER_ADMIN_EMAIL})`
          : `Fresh verification code emailed to ${OWNER_ADMIN_EMAIL}`
      );
      return {
        success: true,
        requires2FA: true,
        maskedEmail: result.data.maskedEmail,
        message:
          language === 'so'
            ? 'Lambarka xaqiijinta cusub waxaa loo diray Gmail-kaaga!'
            : 'Fresh verification code sent to your Gmail!',
      };
    }

    const matched = registeredAccounts.find(
      (r) =>
        r.user.email.toLowerCase() === clean ||
        r.user.phone.replace(/\s+/g, '').toLowerCase() === clean.replace(/\s+/g, '')
    );
    if (!matched) {
      return {
        success: false,
        message:
          language === 'so'
            ? 'Email-kan ama lambarka telefoonka lama helin. Fadlan marka hore is-diiwaangeli.'
            : 'No registered account matches this email or phone number.',
      };
    }

    const result = await safePostJson(
      '/api/auth/user/send-code',
      { email: matched.user.email, purpose: 'login' },
      language
    );
    if (result.networkError || !result.ok || !result.data.success) {
      return {
        success: false,
        emailNotConfigured: result.data.emailNotConfigured,
        message:
          result.data.message ||
          result.fallbackMessage ||
          (language === 'so'
            ? 'Dirista email-ka OTP weli lama diyaarin. Fadlan ku gal Password-kaaga.'
            : 'Email OTP delivery is not configured yet. Please sign in using your password.'),
      };
    }
    return {
      success: true,
      maskedEmail: result.data.maskedEmail || matched.user.email,
      message:
        language === 'so'
          ? `Koodhka xaqiijinta cusub waxaa loo diray email-kaaga (${result.data.maskedEmail || matched.user.email})!`
          : `Fresh 6-digit verification code emailed to ${result.data.maskedEmail || matched.user.email}!`,
    };
  };

  const loginWithOtp = async (identifier: string, otpCode: string) => {
    const clean = identifier.trim().toLowerCase();
    if (clean === OWNER_ADMIN_EMAIL.toLowerCase()) {
      const res = await verify2FA(otpCode);
      return res.success
        ? { success: true, message: res.message, user: PRESET_USERS.admin }
        : { success: false, message: res.message };
    }

    const matched = registeredAccounts.find(
      (r) =>
        r.user.email.toLowerCase() === clean ||
        r.user.phone.replace(/\s+/g, '').toLowerCase() === clean.replace(/\s+/g, '')
    );

    if (!matched) {
      return {
        success: false,
        message:
          language === 'so'
            ? 'Email-kan ama lambarka telefoonka lama helin. Fadlan marka hore is-diiwaangeli.'
            : 'No registered account matches this email or phone number.',
      };
    }

    const result = await safePostJson(
      '/api/auth/user/verify-code',
      { email: matched.user.email, code: otpCode.trim(), purpose: 'login' },
      language
    );
    if (result.networkError || !result.ok || !result.data.success) {
      return {
        success: false,
        message:
          result.data.message ||
          result.fallbackMessage ||
          (language === 'so' ? 'Lambarka OTP waa khalad ama wuu dhacay.' : 'Invalid or expired verification OTP code.'),
      };
    }

    const updatedUser: UserAccount = {
      ...matched.user,
      lastLogin: `${new Date().toISOString().slice(0, 16).replace('T', ' ')} · OTP Verified`,
    };
    setCurrentUser(updatedUser);
    setIsAuthenticated(true);
    setIsAuthModalOpen(false);
    addSecurityLog(
      '2FA_VERIFIED',
      'low',
      `Passwordless OTP login completed for ${updatedUser.email}`,
      `Galitaanka OTP ee ${updatedUser.email} si guul leh ayaa loo xaqiijiyay.`
    );
    showToast(
      language === 'so'
        ? `Ku soo dhawoow ${updatedUser.name} (OTP la xaqiijiyay)!`
        : `Welcome ${updatedUser.name} (OTP Verified)!`
    );
    return { success: true, message: 'OTP verified', user: updatedUser };
  };

  const registerAccount = (input: RegisterAccountInput) => {
    const cleanEmail = input.email.trim().toLowerCase();
    const alreadyExists = registeredAccounts.some(
      (r) => r.user.email.toLowerCase() === cleanEmail
    );

    if (alreadyExists) {
      return {
        success: false,
        message:
          language === 'so'
            ? 'Email-kan horey ayuu ugu diiwaangashan yahay SuuqBaba. Fadlan gal akoonkaaga.'
            : 'An account with this email already exists. Please sign in instead.',
      };
    }

    const isSupplier = input.role === 'supplier';

    const newUser: UserAccount = {
      id: `usr-${input.role}-${Date.now().toString().slice(-5)}`,
      name: input.name.trim(),
      email: cleanEmail,
      role: input.role,
      companyName: isSupplier
        ? (input.companyName || input.name).trim()
        : input.name.trim(),
      phone: input.phone.trim(),
      isVerified: true,
      twoFactorEnabled: input.enableTwoFactor ?? true,
      lastLogin: 'Hadda · Verified Session',
      taxNumber: isSupplier ? input.taxNumber?.trim() || `SO-TIN-${Date.now().toString().slice(-6)}` : undefined,
      licenseNumber: isSupplier ? input.licenseNumber?.trim() : undefined,
      cityCountry: input.cityCountry?.trim() || 'Mogadishu, Somalia',
      primaryPort: input.primaryPort || 'Dekedda Weyn ee Muqdisho',
      kycDocument: isSupplier
        ? input.tradeLicenseDocumentName || input.ownerIdDocumentName || 'Company_Verification_Docs.pdf'
        : undefined,
      kycTier: isSupplier ? 'Verified KYC' : 'Standard',
      balanceUSD: isSupplier ? 0 : 25000,
    };

    const newRecord: RegisteredAccountRecord = {
      user: newUser,
      password: input.password,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setRegisteredAccounts((prev) => [newRecord, ...prev]);

    if (isSupplier) {
      registerNewCompany({
        name: (input.companyName || input.name).trim(),
        location: (input.cityCountry || 'Mogadishu, Somalia').trim(),
        cityCountry: (input.cityCountry || 'Mogadishu, Somalia').trim(),
        contactEmail: cleanEmail,
        businessLicenseNo: input.licenseNumber?.trim() || `SO-MOC-${Date.now().toString().slice(-4)}`,
        taxIdentificationNo: newUser.taxNumber || `TIN-${Date.now().toString().slice(-5)}`,
        representativeName: input.name.trim(),
        phone: input.phone.trim(),
        somaliaDischargePorts: [input.primaryPort || 'Dekedda Weyn ee Muqdisho'],
        ownerFullName: input.name.trim(),
        ownerNationalIdOrPassport: input.ownerNationalIdOrPassport || 'NID-SO-VERIFIED',
        ownerIdDocumentName: input.ownerIdDocumentName || 'Owner_Passport_ID.pdf',
        tradeLicenseDocumentName: input.tradeLicenseDocumentName || 'Commercial_Trade_License.pdf',
        bankReferenceDocumentName: input.bankReferenceDocumentName || 'Bank_Reference_Letter.pdf',
        verificationStatus: 'pending_review',
        verificationSubmittedTo: OWNER_ADMIN_EMAIL,
        verificationDocuments: input.verificationDocuments || [],
      });
    }

    setCurrentUser(newUser);
    setIsAuthenticated(true);
    addSecurityLog(
      'ACCOUNT_REGISTERED',
      'low',
      isSupplier
        ? `New COMPANY account registered & verification docs sent to ${OWNER_ADMIN_EMAIL}: ${newUser.companyName} (${cleanEmail})`
        : `New BUYER personal account registered (no docs required): ${newUser.name} (${cleanEmail})`,
      isSupplier
        ? `Shirkad cusub (${newUser.companyName}) way is-diiwaangelisay, dukumiintiyada xaqiijintana waxaa loo diray ${OWNER_ADMIN_EMAIL}.`
        : `Macmiil cusub (${newUser.name}) ayaa is-diiwaangeliyay isagoo buuxiyay macluumaadkiisa shaqsiga ah oo keliya.`
    );

    showToast(
      language === 'so'
        ? isSupplier
          ? `Shirkadda "${newUser.companyName}" waa la diiwaangeliyay! Dukumiintiyada xaqiijinta waxaa loo diray ${OWNER_ADMIN_EMAIL}.`
          : `Hambalyo ${newUser.name}! Akoonkaaga macmiilka waa diyaar.`
        : isSupplier
        ? `Company "${newUser.companyName}" registered! Verification documents dispatched to ${OWNER_ADMIN_EMAIL}.`
        : `Welcome ${newUser.name}! Your personal buyer account is ready.`
    );

    return {
      success: true,
      message: language === 'so' ? 'Akoonkaaga waa la diiwaangeliyay!' : 'Account registered successfully!',
      user: newUser,
    };
  };

  const sendSignupVerificationCode = async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return {
        success: false,
        message:
          language === 'so'
            ? 'Fadlan geli email sax ah.'
            : 'Please enter a valid email address.',
      };
    }
    if (cleanEmail === OWNER_ADMIN_EMAIL.toLowerCase()) {
      return {
        success: false,
        message:
          language === 'so'
            ? 'Email-kan waxaa u gaar ah maamulka sare.'
            : 'This email is reserved for the owner admin account.',
      };
    }
    if (registeredAccounts.some((r) => r.user.email.toLowerCase() === cleanEmail)) {
      return {
        success: false,
        message:
          language === 'so'
            ? 'Email-kan horey ayuu ugu diiwaangashan yahay SuuqBaba. Fadlan gal akoonkaaga.'
            : 'An account with this email already exists. Please sign in instead.',
      };
    }

    const result = await safePostJson('/api/auth/user/send-code', { email: cleanEmail, purpose: 'signup' }, language);
    if (result.networkError || !result.ok || !result.data.success) {
      return {
        success: false,
        emailNotConfigured: result.data.emailNotConfigured,
        message:
          result.data.message ||
          result.fallbackMessage ||
          (language === 'so'
            ? 'Dirista koodhka xaqiijinta ee email-ka way fashilantay.'
            : 'Could not dispatch email verification code.'),
      };
    }
    showToast(
      language === 'so'
        ? `Koodhka xaqiijinta 6-god ah waxaa loo diray ${result.data.maskedEmail || cleanEmail}`
        : `6-digit verification code emailed to ${result.data.maskedEmail || cleanEmail}`
    );
    return {
      success: true,
      maskedEmail: result.data.maskedEmail || cleanEmail,
      message:
        language === 'so'
          ? `Fadlan ka eeg email-kaaga (${result.data.maskedEmail || cleanEmail}) 6-da lambar ee xaqiijinta.`
          : `Check your email inbox (${result.data.maskedEmail || cleanEmail}) for your 6-digit verification code.`,
    };
  };

  const verifySignupAndRegister = async (input: RegisterAccountInput, code: string) => {
    const cleanEmail = input.email.trim().toLowerCase();
    const result = await safePostJson(
      '/api/auth/user/verify-code',
      { email: cleanEmail, code: code.trim(), purpose: 'signup' },
      language
    );
    if (result.networkError || !result.ok || !result.data.success) {
      return {
        success: false,
        message:
          result.data.message ||
          result.fallbackMessage ||
          (language === 'so'
            ? 'Lambarka xaqiijinta waa khalad ama wuu dhacay.'
            : 'Invalid or expired verification code.'),
      };
    }

    return registerAccount(input);
  };

  const sendResetOtp = async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === OWNER_ADMIN_EMAIL.toLowerCase()) {
      const result = await safePostJson('/api/auth/owner/send-code', { email: cleanEmail, purpose: 'reset' }, language);
      if (result.networkError || !result.ok || !result.data.success) {
        return {
          success: false,
          emailNotConfigured: result.data.emailNotConfigured,
          message: result.data.message || result.fallbackMessage || 'Could not dispatch recovery code to Gmail.',
        };
      }
      setOwnerVerificationNotice({
        maskedEmail: result.data.maskedEmail || OWNER_ADMIN_EMAIL,
        expiresInSeconds: result.data.expiresInSeconds || 300,
        deliveryChannel: 'email',
        provider: result.data.provider,
        sentAt: new Date().toLocaleTimeString(),
      });
      return {
        success: true,
        maskedEmail: result.data.maskedEmail,
        message:
          language === 'so'
            ? `Lambarka dib-u-dejinta furaha waxaa loo diray Gmail-kaaga (${OWNER_ADMIN_EMAIL})`
            : `Recovery verification code emailed to ${OWNER_ADMIN_EMAIL}`,
      };
    }

    const exists = registeredAccounts.some((r) => r.user.email.toLowerCase() === cleanEmail);
    if (!exists) {
      return {
        success: false,
        message:
          language === 'so'
            ? 'Email-kan lama helin diiwaanka SuuqBaba.'
            : 'No account found with that email address.',
      };
    }

    const result = await safePostJson('/api/auth/user/send-code', { email: cleanEmail, purpose: 'reset' }, language);
    if (result.networkError || !result.ok || !result.data.success) {
      return {
        success: false,
        emailNotConfigured: result.data.emailNotConfigured,
        message:
          result.data.message ||
          result.fallbackMessage ||
          (language === 'so'
            ? 'Dirista email-ka dib-u-dejinta weli lama diyaarin.'
            : 'Email recovery delivery is not configured yet.'),
      };
    }
    return {
      success: true,
      maskedEmail: result.data.maskedEmail || cleanEmail,
      message:
        language === 'so'
          ? `Lambarka dib-u-dejinta furaha waxaa loo diray email-kaaga (${result.data.maskedEmail || cleanEmail})!`
          : `Password recovery code sent to ${result.data.maskedEmail || cleanEmail}!`,
    };
  };

  const resetAccountPassword = async (email: string, code: string, newPassword: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === OWNER_ADMIN_EMAIL.toLowerCase()) {
      const result = await safePostJson(
        '/api/auth/owner/reset-password',
        { email: cleanEmail, code: code.trim(), newPassword },
        language
      );
      if (result.networkError || !result.ok || !result.data.success) {
        return {
          success: false,
          message: result.data.message || result.fallbackMessage || 'Recovery code is invalid or expired.',
        };
      }
      setOwnerPasswordConfigured(true);
      setOwnerVerificationNotice(null);
      addSecurityLog(
        'PASSWORD_RESET',
        'medium',
        `Owner password updated via 6-digit Gmail recovery verification for ${OWNER_ADMIN_EMAIL}`,
        `Furaha sirta ah ee maamulaha waxaa lagu cusbooneysiiyay xaqiijinta Gmail (${OWNER_ADMIN_EMAIL})`
      );
      showToast(
        language === 'so'
          ? 'Furahaaga maamulaha waa la cusbooneysiiyay! Hadda waad soo geli kartaa.'
          : 'Owner password updated! Sign in with your new password.'
      );
      return { success: true, message: 'Password updated' };
    }

    const exists = registeredAccounts.some((r) => r.user.email.toLowerCase() === cleanEmail);
    if (!exists) {
      return {
        success: false,
        message:
          language === 'so'
            ? 'Email-kan lama helin diiwaanka.'
            : 'No registered account found for that email address.',
      };
    }

    const result = await safePostJson(
      '/api/auth/user/verify-code',
      { email: cleanEmail, code: code.trim(), purpose: 'reset' },
      language
    );
    if (result.networkError || !result.ok || !result.data.success) {
      return {
        success: false,
        message:
          result.data.message ||
          result.fallbackMessage ||
          (language === 'so' ? 'Lambarka xaqiijinta waa khalad ama wuu dhacay.' : 'Invalid or expired recovery code.'),
      };
    }

    setRegisteredAccounts((prev) =>
      prev.map((r) =>
        r.user.email.toLowerCase() === cleanEmail ? { ...r, password: newPassword } : r
      )
    );
    addSecurityLog(
      'PASSWORD_RESET',
      'medium',
      `Password reset completed for ${cleanEmail}`,
      `Furaha sirta ah waxaa loo cusbooneysiiyay ${cleanEmail}`
    );
    showToast(
      language === 'so'
        ? 'Furahaaga sirta ah waa la beddelay! Hadda waad soo geli kartaa.'
        : 'Password updated! You can now sign in with your new password.'
    );
    return { success: true, message: 'Password updated' };
  };

  const changeOwnerPassword = async (currentPassword: string, newPassword: string) => {
    const result = await safePostJson(
      '/api/auth/owner/change-password',
      { currentPassword, newPassword },
      language
    );
    if (result.networkError || !result.ok || !result.data.success) {
      return {
        success: false,
        message:
          result.data.message ||
          result.fallbackMessage ||
          (language === 'so' ? 'Beddelista furaha wey fashilantay.' : 'Could not update password.'),
      };
    }
    setOwnerPasswordConfigured(true);
    addSecurityLog(
      'PASSWORD_RESET',
      'medium',
      `Owner updated personal admin password from Admin Security Console`,
      `Maamulaha sare wuxuu cusbooneysiiyay furahiisa sirta ah`
    );
    showToast(
      language === 'so'
        ? 'Furahaaga gaarka ah si guul leh ayaa loo beddelay!'
        : 'Your personal owner password has been updated!'
    );
    return { success: true, message: 'Owner password updated' };
  };

  const resendOwnerVerificationCode = async (
    purpose: 'login' | 'reset' | 'signup' = 'login',
    targetEmail?: string
  ) => {
    const resolvedEmail = (targetEmail || pending2FAEmail || OWNER_ADMIN_EMAIL).trim().toLowerCase();
    const isOwnerTarget = resolvedEmail === OWNER_ADMIN_EMAIL.toLowerCase();

    const result = await safePostJson(
      isOwnerTarget ? '/api/auth/owner/send-code' : '/api/auth/user/send-code',
      { email: resolvedEmail, purpose },
      language
    );
    if (result.networkError || !result.ok || !result.data.success) {
      return {
        success: false,
        emailNotConfigured: result.data.emailNotConfigured,
        message: result.data.message || result.fallbackMessage || 'Failed to dispatch verification code to email.',
      };
    }
    setOwnerVerificationNotice({
      maskedEmail: result.data.maskedEmail || resolvedEmail,
      expiresInSeconds: result.data.expiresInSeconds || 300,
      deliveryChannel: 'email',
      provider: result.data.provider,
      sentAt: new Date().toLocaleTimeString(),
    });
    showToast(
      language === 'so'
        ? `Lambar xaqiijin cusub oo 6-god ah ayaa loo diray ${result.data.maskedEmail || resolvedEmail}`
        : `New 6-digit verification code emailed to ${result.data.maskedEmail || resolvedEmail}`
    );
    return {
      success: true,
      message:
        language === 'so'
          ? `Lambar cusub waa loo diray email-kaaga (${result.data.maskedEmail || resolvedEmail}).`
          : `New verification code emailed to ${result.data.maskedEmail || resolvedEmail}.`,
    };
  };

  const verify2FA = async (code: string) => {
    const activeTargetEmail = (pending2FAEmail || OWNER_ADMIN_EMAIL).trim().toLowerCase();
    const isOwnerTarget = activeTargetEmail === OWNER_ADMIN_EMAIL.toLowerCase();

    if (!isOwnerTarget) {
      const matchedRecord = registeredAccounts.find(
        (r) => r.user.email.toLowerCase() === activeTargetEmail
      );
      if (!matchedRecord) {
        return {
          success: false,
          message: language === 'so' ? 'Akoonka lama helin.' : 'Account not found.',
        };
      }
      const result = await safePostJson(
        '/api/auth/user/verify-code',
        { email: activeTargetEmail, code: code.trim(), purpose: 'login' },
        language
      );
      if (result.networkError || !result.ok || !result.data.success) {
        addSecurityLog(
          'LOGIN_FAILURE',
          'medium',
          `Failed email verification code attempt on ${activeTargetEmail}`,
          `Iskuday khaldan oo koodhka xaqiijinta email-ka ah (${activeTargetEmail})`
        );
        return {
          success: false,
          message:
            result.data.message ||
            result.fallbackMessage ||
            (language === 'so'
              ? 'Lambarka xaqiijinta waa khalad ama wuu dhacay.'
              : 'Invalid or expired verification code.'),
        };
      }

      const updatedUser: UserAccount = {
        ...matchedRecord.user,
        isVerified: true,
        lastLogin: `${new Date().toISOString().slice(0, 16).replace('T', ' ')} · Email 2FA Verified`,
      };
      setRegisteredAccounts((prev) =>
        prev.map((r) => (r.user.email.toLowerCase() === activeTargetEmail ? { ...r, user: updatedUser } : r))
      );
      setCurrentUser(updatedUser);
      setIsAuthenticated(true);
      setPending2FAEmail(null);
      setOwnerVerificationNotice(null);
      setIsAuthModalOpen(false);
      addSecurityLog(
        '2FA_VERIFIED',
        'low',
        `Email 2FA login verified for ${activeTargetEmail} (${updatedUser.role})`,
        `Xaqiijinta koodhka email-ka ee ${updatedUser.name} (${activeTargetEmail}) waa la dhammeystiray.`
      );
      showToast(
        language === 'so'
          ? `Ku soo dhawoow ${updatedUser.name}! (Email Verified)`
          : `Welcome back, ${updatedUser.name}! (Email Verified)`
      );
      return { success: true, message: 'Email verification code confirmed!' };
    }

    const result = await safePostJson(
      '/api/auth/owner/verify-code',
      { email: OWNER_ADMIN_EMAIL, code: code.trim() },
      language
    );
    if (result.networkError || !result.ok || !result.data.success) {
      addSecurityLog(
        'LOGIN_FAILURE',
        'high',
        `Failed 2FA code attempt on ${OWNER_ADMIN_EMAIL}`,
        `Iskuday khaldan oo furaha 2FA ah oo lagu sameeyay ${OWNER_ADMIN_EMAIL}`
      );
      return {
        success: false,
        message:
          result.data.message ||
          result.fallbackMessage ||
          (language === 'so'
            ? 'Lambarka xaqiijinta waa khalad ama wuu dhacay.'
            : 'Invalid or expired verification code.'),
      };
    }

    setCurrentUser({
      ...PRESET_USERS.admin,
      lastLogin: `${new Date().toISOString().slice(0, 16).replace('T', ' ')} · Verified 2FA`,
    });
    setIsAuthenticated(true);
    setPending2FAEmail(null);
    setOwnerVerificationNotice(null);
    setIsAuthModalOpen(false);
    addSecurityLog(
      '2FA_VERIFIED',
      'low',
      `Super Admin 2FA authenticated for ${OWNER_ADMIN_EMAIL}`,
      `Furaha 2FA ee maamulaha sare (${OWNER_ADMIN_EMAIL}) si guul leh ayaa loo xaqiijiyay.`
    );
    showToast(
      language === 'so'
        ? `Ku soo dhawoow Maamulka Sare, Mudane Abdishakur! (2FA Secured)`
        : `Welcome Super Admin, Abdishakur! (2FA Authenticated)`
    );
    return { success: true, message: '2FA Verified successfully' };
  };

  const logout = () => {
    addSecurityLog('ROLE_SWITCH', 'low', `Logged out from ${currentUser.role}`, `Waa laga baxay akoonka ${currentUser.name}`);
    void fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => undefined);
    setIsAuthenticated(false);
    setPending2FAEmail(null);
    setOwnerVerificationNotice(null);
    setCurrentUser(PRESET_USERS.buyer);
    setActiveTab('wholesale');
    showToast(language === 'so' ? 'Waad ka baxday nidaamka.' : 'Signed out successfully.');
  };

  const updateAdminSettings = (settings: Partial<AdminSettings>) => {
    setAdminSettings((prev) => ({ ...prev, ...settings }));
    addSecurityLog('PRODUCT_APPROVED', 'low', `Updated admin platform settings`, `Waxaa la cusbooneysiiyay habaynta shabakadda`);
    showToast(language === 'so' ? 'Habaynta maamulka waa la keydiyay!' : 'Admin settings updated!');
  };

  const releaseEscrowOrder = (orderId: string) => {
    const targetOrder = ordersList.find((o) => o.id === orderId);
    const orderTotal = targetOrder ? targetOrder.totalUSD : 35000;
    const feeRate = adminSettings.platformFeePercent || 2.5;
    const feeAmount = (orderTotal * feeRate) / 100;
    const companyTitle = targetOrder ? targetOrder.title : 'Wholesale Supplier';

    setOrdersList((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'Delivered', progressPercent: 100 } : o))
    );

    // Record platform service charge into Abdishakur's vault ledger
    const newTx: ServiceChargeTransaction = {
      id: `SVC-CHG-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      orderId,
      companyName: companyTitle,
      transactionAmountUSD: orderTotal,
      ratePercent: feeRate,
      chargeAmountUSD: feeAmount,
      status: 'Collected in Vault',
    };
    setServiceChargeTransactions((prev) => [newTx, ...prev]);

    addSecurityLog(
      'ESCROW_RELEASE',
      'medium',
      `Released escrow funds for Order #${orderId} ($${orderTotal.toLocaleString()}). Retained ${feeRate}% platform service charge ($${feeAmount.toFixed(2)}) into Admin Vault.`,
      `Lacagtii Escrow-ga ee dalabka #${orderId} ($${orderTotal.toLocaleString()}) waxaa loo fasaxay warshadda. Waxaa laga jaray khidmadda adeegga ee ${feeRate}% ($${feeAmount.toFixed(2)}) oo lagu shubay khasnadda maamulaha.`
    );

    addSecurityLog(
      'SERVICE_CHARGE_COLLECTED',
      'low',
      `Collected $${feeAmount.toFixed(2)} service fee on Order #${orderId} for owner ${OWNER_ADMIN_EMAIL}`,
      `Waxaa khasnadda maamulaha lagu shubay $${feeAmount.toFixed(2)} oo khidmadda adeegga ah.`
    );

    return {
      success: true,
      message:
        language === 'so'
          ? `Lacagta dalabka #${orderId} waxaa loo fasaxay warshadda. Khidmadda adeegga (${feeRate}% = $${feeAmount.toFixed(2)}) waxaa lagu shubay khasnaddaada!`
          : `Escrow funds for #${orderId} released to supplier! Platform fee (${feeRate}% = $${feeAmount.toFixed(2)}) deposited to your vault.`,
    };
  };

  const suspendCompanyBusiness = (
    companyId: string,
    reason: string,
    permanentBlacklist = false,
    isFraudTheft = false
  ) => {
    const isTheft =
      isFraudTheft ||
      reason.toLowerCase().includes('xatooyo') ||
      reason.toLowerCase().includes('theft') ||
      reason.toLowerCase().includes('fraud') ||
      reason.toLowerCase().includes('been abuur') ||
      reason.toLowerCase().includes('khayaano');
    const targetStatus = permanentBlacklist || isTheft ? 'blacklisted' : 'suspended';
    let companyName = 'Shirkad';

    setSuppliersList((prev) =>
      prev.map((s) => {
        if (s.id === companyId) {
          companyName = s.name;
          return {
            ...s,
            status: targetStatus,
            suspensionReason: reason,
            suspendedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
            blacklistedReasonCategory: isTheft ? 'theft_fraud' : 'other',
          };
        }
        return s;
      })
    );

    // Immediately delist active wholesale products belonging to this company
    setWholesaleProducts((prev) =>
      prev.map((p) => {
        if (p.supplier.id === companyId) {
          return { ...p, inStockQty: 0 };
        }
        return p;
      })
    );

    // If company commits theft or fraud, immediately FREEZE all pending escrow disbursements
    if (isTheft || permanentBlacklist) {
      setOrdersList((prev) =>
        prev.map((ord) => {
          if (
            ord.supplierId === companyId ||
            ord.title.toLowerCase().includes(companyName.toLowerCase().slice(0, 5))
          ) {
            return {
              ...ord,
              escrowFrozen: true,
              escrowFreezeReason: `FROZEN BY ADMIN (Abdishakur Abdi): Company blacklisted for financial crime/theft (${reason})`,
            };
          }
          return ord;
        })
      );

      setPaymentRequests((prev) =>
        prev.map((pr) => {
          if (pr.supplierId === companyId) {
            return {
              ...pr,
              escrowFrozen: true,
              escrowFreezeReason: `ESCROW PAYOUT FROZEN: Company banned for theft/fraud: ${reason}`,
            };
          }
          return pr;
        })
      );
    }

    addSecurityLog(
      isTheft ? 'COMPANY_FRAUD_BLACKLIST' : 'COMPANY_SUSPENDED',
      isTheft ? 'critical' : 'high',
      `Admin CANCELLED / BLACKLISTED business for company "${companyName}" (${companyId}). Severity: ${targetStatus.toUpperCase()}. Reason: ${reason}. Escrow payout status: ${isTheft ? 'FROZEN IN VAULT' : 'NORMAL'}.`,
      `MAAMULAHA AYAA JOOJIYAY GANACSIGA shirkadda "${companyName}". Xaaladda: ${targetStatus === 'blacklisted' ? 'LIISKA MADOW (Fraud & Theft Blacklist)' : 'JOOJIN KU MEEL GAAR AH'}. Sababta: ${reason}. ${isTheft ? 'Dhammaan lacagaha escrow-ga waa la xayiray si macmiilku uusan u khasaarin.' : ''}`
    );

    showToast(
      language === 'so'
        ? `Ganacsigii shirkadda "${companyName}" waa la joojiyay! ${isTheft ? '⚠️ Dhammaan lacagihii Escrow-gana waa la xanibay xatooyo darteed.' : 'Alaabtoodiina suuqa waa laga saaray.'}`
        : `Company "${companyName}" banned! ${isTheft ? '⚠️ All escrow funds frozen for theft/fraud.' : 'Products delisted.'}`
    );

    return {
      success: true,
      message:
        language === 'so'
          ? `Ganacsiga shirkadda "${companyName}" si guul leh ayaa loo joojiyay.`
          : `Company business suspended successfully.`,
    };
  };

  const freezeEscrowForSupplier = (supplierId: string, reason: string) => {
    setPaymentRequests((prev) =>
      prev.map((pr) =>
        pr.supplierId === supplierId
          ? { ...pr, escrowFrozen: true, escrowFreezeReason: reason }
          : pr
      )
    );
    setOrdersList((prev) =>
      prev.map((ord) =>
        ord.supplierId === supplierId
          ? { ...ord, escrowFrozen: true, escrowFreezeReason: reason }
          : ord
      )
    );
    addSecurityLog(
      'ESCROW_FROZEN_FRAUD',
      'critical',
      `All pending escrow payouts frozen for supplier ID ${supplierId}. Reason: ${reason}`,
      `Dhammaan lacagaha dammaanadda (escrow) ee shirkadda ${supplierId} waa la xanibay. Sabab: ${reason}`
    );
    return {
      success: true,
      message: language === 'so' ? 'Lacagaha escrow-ga waa la xanibay.' : 'Escrow payouts frozen.',
    };
  };

  const createPaymentRequest = (req: Omit<PaymentRequest, 'id' | 'createdAt' | 'status'>) => {
    const id = `PAY-REQ-${Date.now().toString().slice(-4)}`;
    const newReq: PaymentRequest = {
      ...req,
      id,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      status: 'issued',
    };
    setPaymentRequests((prev) => [newReq, ...prev]);
    showToast(
      language === 'so'
        ? `Foomka lacag-bixinta #${newReq.invoiceNumber} waxaa loo diray macmiilka (${req.buyerName})!`
        : `Payment invoice #${newReq.invoiceNumber} dispatched to buyer (${req.buyerName})!`
    );
    return { success: true, message: 'Invoice dispatched to buyer', id };
  };

  const payPaymentRequest = (requestId: string, method: string, referenceData?: any) => {
    const escrowVaultCode = `ESC-CB-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    let reqTitle = 'Cargo Consignment';
    let reqAmount = 0;
    let suppName = 'Verified Supplier';

    const agreedDeadline = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

    setPaymentRequests((prev) =>
      prev.map((pr) => {
        if (pr.id === requestId) {
          reqTitle = pr.itemTitle;
          reqAmount = pr.totalUSD;
          suppName = pr.supplierName;
          return {
            ...pr,
            status: 'pending_escrow',
            paymentMethod: method,
            paymentReference: referenceData?.ref || `REF-${Date.now().toString().slice(-6)}`,
            escrowVaultCode,
            paidAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
            escrowReleaseDeadline: agreedDeadline,
          };
        }
        return pr;
      })
    );

    // Also add to active orders tracker so buyer can track the consignment
    const newOrderRecord: OrderTrackingRecord = {
      id: `ORD-${Date.now().toString().slice(-5)}`,
      orderType: 'Wholesale',
      title: reqTitle,
      containerOrQty: '1 x 40ft HQ Container (Sealed)',
      totalUSD: reqAmount,
      destinationPort: referenceData?.port || 'Dekedda Weyn ee Muqdisho',
      date: 'Hadda (Just now)',
      status: 'Payment Escrowed',
      progressPercent: 25,
      trackingNumber: `MSCU-SO-${Math.floor(100000 + Math.random() * 900000)}`,
      vesselName: 'MSC KALLIOPE / MAERSK EAST AFRICA',
      escrowVaultCode,
      agreedReleaseDeadline: agreedDeadline,
    };
    setOrdersList((prev) => [newOrderRecord, ...prev]);

    addSecurityLog(
      'ESCROW_PAYMENT_PENDING',
      'medium',
      `Buyer completed secure payment of $${reqAmount.toLocaleString()} via ${method} for supplier "${suppName}". Vault Code: ${escrowVaultCode}. CUSTODIAL STATUS: PENDING UNTIL PORT ARRIVAL.`,
      `Macmiilku wuxuu bixiyay $${reqAmount.toLocaleString()} isagoo isticmaalaya ${method}. Lacagtu waxay ku jirtaa Khasnadda Dammaanadda (Pending Escrow Code: ${escrowVaultCode}) ilaa alaabtu dekedda ka timaado.`
    );

    showToast(
      language === 'so'
        ? `Lacagta ($${reqAmount.toLocaleString()}) waxay gashay Khasnadda Dammaanadda (Pending Escrow)! Warshaddu ma qaadan karto ilaa aad alaabta qabato.`
        : `Payment ($${reqAmount.toLocaleString()}) secured in Central Bank Custody (Pending Escrow)! Supplier cannot withdraw until delivery.`
    );

    return {
      success: true,
      message:
        language === 'so'
          ? 'Lacagtu waxay gashay khasnadda dammaanadda (Pending Escrow)'
          : 'Funds secured in pending escrow',
      escrowVaultCode,
    };
  };

  const confirmReceiptAndReleaseEscrow = (requestId: string) => {
    let releasedAmount = 0;
    let suppName = 'Warshad';

    setPaymentRequests((prev) =>
      prev.map((pr) => {
        if (pr.id === requestId) {
          releasedAmount = pr.totalUSD;
          suppName = pr.supplierName;
          return {
            ...pr,
            status: 'released_to_supplier',
            releasedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
          };
        }
        return pr;
      })
    );

    const feeRate = adminSettings.platformFeePercent || 2.5;
    const feeAmount = (releasedAmount * feeRate) / 100;
    const netSupplierPayout = releasedAmount - feeAmount;

    // Credit platform service fee to Abdishakur Abdi's vault via ledger
    setServiceChargeTransactions((prev) => [
      {
        id: `SVC-CHG-${Date.now().toString().slice(-4)}`,
        date: new Date().toISOString().replace('T', ' ').slice(0, 16),
        orderId: requestId,
        companyName: suppName,
        transactionAmountUSD: releasedAmount,
        ratePercent: feeRate,
        chargeAmountUSD: feeAmount,
        status: 'Collected in Vault',
      },
      ...prev,
    ]);

    addSecurityLog(
      'GOODS_RECEIPT_CONFIRMED',
      'medium',
      `Buyer confirmed arrival and accepted container seal for #${requestId}. Released $${netSupplierPayout.toFixed(2)} to supplier "${suppName}". Platform fee ($${feeAmount.toFixed(2)}) transferred to Abdishakur Abdi (${OWNER_ADMIN_EMAIL}).`,
      `Macmiilka ayaa xaqiijiyay imaatinka iyo qabashada alaabta #${requestId}. Lacagta $${netSupplierPayout.toFixed(2)} waxaa loo fasaxay warshadda "${suppName}". Khidmadda ${feeRate}% ($${feeAmount.toFixed(2)}) waxaa lagu shubay khasnadda Abdishakur Abdi.`
    );

    showToast(
      language === 'so'
        ? `Qabashada alaabta waa la xaqiijiyay! Lacagta waxaa loo fasaxay warshadda, khidmadda ${feeRate}% ($${feeAmount.toFixed(2)}) waxaa lagu shubay khasnadda Abdishakur Abdi.`
        : `Goods receipt confirmed! Escrow released to supplier and ${feeRate}% service fee deposited to Abdishakur Abdi's vault.`
    );

    return {
      success: true,
      message:
        language === 'so'
          ? `Lacagta si guul leh ayaa loogu fasaxay ${suppName}.`
          : `Escrow released successfully to ${suppName}.`,
    };
  };

  const reinstateCompanyBusiness = (companyId: string) => {
    let companyName = 'Shirkad';
    setSuppliersList((prev) =>
      prev.map((s) => {
        if (s.id === companyId) {
          companyName = s.name;
          return {
            ...s,
            status: 'active',
            suspensionReason: undefined,
            suspendedAt: undefined,
          };
        }
        return s;
      })
    );

    // Restore stock for the products
    setWholesaleProducts((prev) =>
      prev.map((p) => {
        if (p.supplier.id === companyId && p.inStockQty === 0) {
          return { ...p, inStockQty: 1500 };
        }
        return p;
      })
    );

    addSecurityLog(
      'COMPANY_REINSTATED',
      'medium',
      `Admin REINSTATED business for company "${companyName}" (${companyId}). Company is now ACTIVE.`,
      `Maamulaha ayaa dib u hawlgeliyay ganacsiga shirkadda "${companyName}". Xaaladdu hadda waa Firfircoon.`
    );

    showToast(
      language === 'so'
        ? `Shirkadda "${companyName}" dib ayaa loo hawlgeliyay, alaabteediina suuqa ayay ku soo noqotay!`
        : `Company "${companyName}" business reinstated and inventory relisted!`
    );

    return {
      success: true,
      message:
        language === 'so'
          ? `Shirkadda "${companyName}" dib ayaa loo hawlgeliyay.`
          : `Company reinstated successfully.`,
    };
  };

  const closeCompanyAccount = (companyId: string, reason: string) => {
    let companyName = 'Shirkad';
    setSuppliersList((prev) =>
      prev.map((s) => {
        if (s.id === companyId) {
          companyName = s.name;
          return {
            ...s,
            status: 'closed',
            accountClosedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
            accountClosedReason: reason,
          };
        }
        return s;
      })
    );

    // Delist all products from marketplace immediately
    setWholesaleProducts((prev) =>
      prev.map((p) => (p.supplier.id === companyId ? { ...p, inStockQty: 0 } : p))
    );

    // Freeze all associated escrow disbursements
    freezeEscrowForSupplier(
      companyId,
      `ACCOUNT TERMINATED & CLOSED BY ADMIN (Abdishakur Abdi): ${reason}`
    );

    addSecurityLog(
      'COMPANY_CLOSED',
      'critical',
      `Admin PERMANENTLY CLOSED company account "${companyName}" (ID: ${companyId}). Reason: ${reason}. All escrow disbursements locked.`,
      `MAAMULAHU WUXUU SI RASMI AH U XIRAY ACCOUNT-KA shirkadda "${companyName}". Dhammaan alaabtii suuqa waa laga saaray, dakhliga escrow-gana waa la xanibay. Sabab: ${reason}`
    );

    showToast(
      language === 'so'
        ? `Account-ka shirkadda "${companyName}" si rasmi ah ayaa loo xiray! Dhammaan dakhligoodiina waa la xayiray.`
        : `Company account for "${companyName}" has been permanently closed and escrow frozen.`
    );

    return {
      success: true,
      message:
        language === 'so'
          ? `Account-ka "${companyName}" si guul leh ayaa loo xiray.`
          : `Account closed successfully.`,
    };
  };

  const buyerApproveAndReleaseEscrow = (id: string, isOrder: boolean = false) => {
    if (!isOrder) {
      // Payment Request
      const res = confirmReceiptAndReleaseEscrow(id);
      addSecurityLog(
        'GOODS_RECEIPT_CONFIRMED',
        'low',
        `Buyer officially confirmed cargo inspection and approved release of escrow for Invoice #${id}.`,
        `Macmiilku wuxuu si rasmi ah u xaqiijiyay imaatinka badeecada wuxuuna fasaxay lacagta Escrow-ga #${id}.`
      );
      showToast(
        language === 'so'
          ? 'Mahadsanid! Waxaad xaqiijisay helitaanka alaabta, lacagtiina waxaa loo fasaxay warshadda.'
          : 'Thank you! Cargo arrival confirmed and funds released to supplier.'
      );
      return res;
    } else {
      // Order
      const res = releaseEscrowOrder(id);
      setOrdersList((prev) =>
        prev.map((ord) =>
          ord.id === id
            ? {
                ...ord,
                buyerConfirmedReceipt: true,
                buyerConfirmedAt: new Date().toISOString(),
                status: 'Delivered',
              }
            : ord
        )
      );
      addSecurityLog(
        'GOODS_RECEIPT_CONFIRMED',
        'low',
        `Buyer confirmed receipt of order #${id} and released escrow payout to seller.`,
        `Macmiilku wuxuu xaqiijiyay helitaanka dalabka #${id} lacagtiina waa loo fasaxay warshadda.`
      );
      return res;
    }
  };

  const submitBuyerDispute = (params: {
    orderId?: string;
    paymentRequestId?: string;
    itemTitle: string;
    buyerName: string;
    buyerCompany?: string;
    buyerEmail?: string;
    supplierId: string;
    supplierName: string;
    reason: string;
    reasonSo: string;
    escrowTotalUSD?: number;
    claimedAmountUSD: number;
    evidenceNotes: string;
    evidenceDocuments?: string[];
    evidenceMedia?: DisputeEvidenceItem[];
  }) => {
    const disputeId = `DISP-${Date.now().toString().slice(-4)}`;
    const matchedOrder = params.orderId ? ordersList.find((o) => o.id === params.orderId) : undefined;
    const matchedPayment = params.paymentRequestId
      ? paymentRequests.find((p) => p.id === params.paymentRequestId)
      : undefined;
    const escrowTotalUSD =
      params.escrowTotalUSD || matchedOrder?.totalUSD || matchedPayment?.totalUSD || params.claimedAmountUSD;
    const clampedClaim = Math.min(escrowTotalUSD, Math.max(1, params.claimedAmountUSD));

    const mediaItems = params.evidenceMedia || [];
    const docNames =
      params.evidenceDocuments && params.evidenceDocuments.length > 0
        ? params.evidenceDocuments
        : mediaItems.map((m) => m.name);

    const newDispute: EscrowDispute = {
      id: disputeId,
      orderId: params.orderId,
      paymentRequestId: params.paymentRequestId,
      itemTitle: params.itemTitle,
      buyerName: params.buyerName,
      buyerCompany: params.buyerCompany,
      buyerEmail: params.buyerEmail,
      supplierId: params.supplierId,
      supplierName: params.supplierName,
      reason: params.reason,
      reasonSo: params.reasonSo,
      escrowTotalUSD,
      claimedAmountUSD: clampedClaim,
      evidenceNotes: params.evidenceNotes,
      evidenceDocuments:
        docNames.length > 0
          ? docNames
          : ['SGS_Failed_Seal_Report_MOG_2026.pdf', 'Mogadishu_Port_Customs_Damage_Inspection.jpg'],
      evidenceMedia: mediaItems,
      status: 'Pending Review',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };

    setEscrowDisputes((prev) => [newDispute, ...prev]);

    // Freeze the escrow immediately so funds are safely held
    if (params.paymentRequestId) {
      setPaymentRequests((prev) =>
        prev.map((pr) =>
          pr.id === params.paymentRequestId
            ? {
                ...pr,
                status: 'disputed',
                escrowFrozen: true,
                disputeId,
                disputeStatus: 'pending',
                escrowFreezeReason: `DISPUTED BY BUYER: ${params.reason}`,
              }
            : pr
        )
      );
    }
    if (params.orderId) {
      setOrdersList((prev) =>
        prev.map((ord) =>
          ord.id === params.orderId
            ? {
                ...ord,
                status: 'disputed',
                escrowFrozen: true,
                disputeId,
                disputeStatus: 'pending',
                escrowFreezeReason: `DISPUTED BY BUYER: ${params.reason}`,
              }
            : ord
        )
      );
    }

    const mediaSummary = `${mediaItems.filter((m) => m.type === 'photo').length} photo(s), ${mediaItems.filter((m) => m.type === 'video').length} video(s)`;

    addSecurityLog(
      'DISPUTE_SUBMITTED',
      'high',
      `Buyer "${params.buyerName}" filed dispute #${disputeId} ($${clampedClaim.toLocaleString()} of $${escrowTotalUSD.toLocaleString()} escrow) with ${mediaSummary} against "${params.supplierName}". Escrow FROZEN.`,
      `Macmiilka "${params.buyerName}" ayaa gudbiyay dacwad #${disputeId} ($${clampedClaim.toLocaleString()} / $${escrowTotalUSD.toLocaleString()}) oo wadata caddeymo (${mediaSummary}). Lacagta escrow-ga waa la xayiray.`
    );

    showToast(
      language === 'so'
        ? `Dacwaddaada #${disputeId} iyo cadeymahaaga waa la gudbiyay! Lacagtii escrow-ga waa la xanibay.`
        : `Dispute #${disputeId} and evidence submitted! Escrowed funds frozen pending admin review.`
    );

    return {
      success: true,
      message:
        language === 'so'
          ? 'Cabashada si rasmi ah ayaa loo gudbiyay'
          : 'Dispute submitted successfully',
      disputeId,
    };
  };

  const approveDisputeRefund = (
    disputeId: string,
    options?:
      | string
      | {
          refundType: 'full' | 'partial';
          refundAmountUSD?: number;
          deductPlatformFee?: boolean;
          resolutionNotes?: string;
        }
  ) => {
    const dispute = escrowDisputes.find((d) => d.id === disputeId);
    if (!dispute) {
      return {
        success: false,
        message: 'Dispute not found',
        refundedAmount: 0,
        retainedFee: 0,
        refundType: 'full' as const,
      };
    }

    const opts = typeof options === 'string' ? { refundType: 'full' as const, resolutionNotes: options } : options || { refundType: 'full' as const };
    const escrowTotal = dispute.escrowTotalUSD || dispute.claimedAmountUSD;
    const requestedType: 'full' | 'partial' = opts.refundType || 'full';
    const rawRefundAmount =
      requestedType === 'full'
        ? escrowTotal
        : Math.min(escrowTotal, Math.max(1, opts.refundAmountUSD ?? dispute.claimedAmountUSD));
    const effectiveType: 'full' | 'partial' = rawRefundAmount >= escrowTotal ? 'full' : 'partial';

    const deductFee = opts.deductPlatformFee !== undefined ? opts.deductPlatformFee : true;
    const feeRate = adminSettings.platformFeePercent || 2.5;
    const retainedFee = deductFee ? Number(((rawRefundAmount * feeRate) / 100).toFixed(2)) : 0;
    const refundedAmount = Number((rawRefundAmount - retainedFee).toFixed(2));
    const remainingToSupplier = Number(Math.max(0, escrowTotal - rawRefundAmount).toFixed(2));

    // Retain transaction fee in platform vault ledger if applicable
    if (retainedFee > 0) {
      setServiceChargeTransactions((prev) => [
        {
          id: `SVC-CHG-${Date.now().toString().slice(-4)}`,
          date: new Date().toISOString().replace('T', ' ').slice(0, 16),
          orderId: dispute.orderId || dispute.paymentRequestId || dispute.id,
          companyName: dispute.supplierName,
          transactionAmountUSD: rawRefundAmount,
          ratePercent: feeRate,
          chargeAmountUSD: retainedFee,
          status: 'Collected in Vault',
        },
        ...prev,
      ]);
    }

    const defaultNote =
      effectiveType === 'full'
        ? `Full refund authorized from $${escrowTotal.toLocaleString()} escrow.${deductFee ? ` Retained ${feeRate}% platform fee ($${retainedFee.toLocaleString()}).` : ' 100% penalty-free refund.'}`
        : `Partial refund of $${rawRefundAmount.toLocaleString()} authorized from $${escrowTotal.toLocaleString()} escrow.${deductFee ? ` Retained ${feeRate}% fee ($${retainedFee.toLocaleString()}).` : ''} Remaining $${remainingToSupplier.toLocaleString()} settled per inspection.`;

    const finalNotes = opts.resolutionNotes?.trim() || defaultNote;

    // Update dispute record
    setEscrowDisputes((prev) =>
      prev.map((d) =>
        d.id === disputeId
          ? {
              ...d,
              status: 'Refund Approved',
              resolvedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
              refundType: effectiveType,
              feeDeducted: deductFee,
              retainedTransactionFeeUSD: retainedFee,
              refundedToBuyerUSD: refundedAmount,
              remainingReleasedToSupplierUSD: remainingToSupplier,
              resolutionNotes: finalNotes,
            }
          : d
      )
    );

    const newRecordStatus = effectiveType === 'full' ? 'refunded' : 'partially_refunded';

    // Update payment request or order
    if (dispute.paymentRequestId) {
      setPaymentRequests((prev) =>
        prev.map((pr) =>
          pr.id === dispute.paymentRequestId
            ? {
                ...pr,
                status: newRecordStatus,
                escrowFrozen: effectiveType === 'full',
                disputeStatus: newRecordStatus,
                refundedAmountUSD: refundedAmount,
                retainedFeeUSD: retainedFee,
                escrowFreezeReason: `${effectiveType.toUpperCase()} REFUND TO BUYER: $${refundedAmount.toLocaleString()} refunded (Fee $${retainedFee.toLocaleString()} retained).`,
              }
            : pr
        )
      );
    }

    if (dispute.orderId) {
      setOrdersList((prev) =>
        prev.map((ord) =>
          ord.id === dispute.orderId
            ? {
                ...ord,
                status: newRecordStatus,
                escrowFrozen: effectiveType === 'full',
                disputeStatus: newRecordStatus,
                refundedAmountUSD: refundedAmount,
                retainedFeeUSD: retainedFee,
                escrowFreezeReason: `${effectiveType.toUpperCase()} REFUND APPROVED: $${refundedAmount.toLocaleString()} refunded to buyer (Fee $${retainedFee.toLocaleString()} retained).`,
              }
            : ord
        )
      );
    }

    addSecurityLog(
      'DISPUTE_REFUND_APPROVED',
      'high',
      `Admin (${OWNER_ADMIN_EMAIL}) triggered ${effectiveType.toUpperCase()} REFUND for dispute #${disputeId}. Buyer refunded $${refundedAmount.toLocaleString()} from $${escrowTotal.toLocaleString()} escrow (Fee retained: $${retainedFee.toLocaleString()}, Supplier balance: $${remainingToSupplier.toLocaleString()}).`,
      `Maamulaha ayaa ansixiyay CELIN ${effectiveType === 'full' ? 'BUUXDA (Full)' : 'QAYB AH (Partial)'} ee dacwadda #${disputeId}. Macmiilka waxaa loo celiyay $${refundedAmount.toLocaleString()} (Khidmad: $${retainedFee.toLocaleString()}).`
    );

    showToast(
      language === 'so'
        ? `Celin ${effectiveType === 'full' ? 'Buuxda' : 'Qayb ah'} waa la fuliyay! $${refundedAmount.toLocaleString()} ayaa loo celiyay macmiilka.`
        : `${effectiveType === 'full' ? 'Full' : 'Partial'} refund executed! $${refundedAmount.toLocaleString()} disbursed to buyer from escrow.`
    );

    return {
      success: true,
      message:
        language === 'so'
          ? `Lacagtii ($${refundedAmount.toLocaleString()}) waa loo celiyay macmiilka`
          : `${effectiveType === 'full' ? 'Full' : 'Partial'} refund ($${refundedAmount.toLocaleString()}) executed successfully`,
      refundedAmount,
      retainedFee,
      refundType: effectiveType,
    };
  };

  const assignDisputeSurvey = (disputeId: string, surveyorNote?: string) => {
    setEscrowDisputes((prev) =>
      prev.map((d) =>
        d.id === disputeId
          ? {
              ...d,
              status: 'Inspection Survey Assigned',
              resolutionNotes:
                surveyorNote ||
                'SGS / Port Authority surveyor assigned to verify submitted photo & video cargo evidence.',
            }
          : d
      )
    );
    addSecurityLog(
      'DISPUTE_SUBMITTED',
      'medium',
      `Admin assigned SGS/Port inspection survey for dispute #${disputeId}.`,
      `Maamulaha ayaa u diray kormeeraha SGS inuu hubiyo cadeymaha dacwadda #${disputeId}.`
    );
    showToast(
      language === 'so'
        ? `Kormeerka SGS/Dekedda ayaa loo xilsaaray dacwadda #${disputeId}.`
        : `Port inspection survey assigned to dispute #${disputeId}.`
    );
    return {
      success: true,
      message: language === 'so' ? 'Kormeerka waa la xilsaaray' : 'Survey assigned',
    };
  };

  const rejectDispute = (disputeId: string, reason: string) => {
    const dispute = escrowDisputes.find((d) => d.id === disputeId);
    setEscrowDisputes((prev) =>
      prev.map((d) =>
        d.id === disputeId
          ? {
              ...d,
              status: 'Rejected',
              resolvedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
              resolutionNotes: reason,
            }
          : d
      )
    );

    if (dispute?.orderId) {
      setOrdersList((prev) =>
        prev.map((ord) =>
          ord.id === dispute.orderId
            ? { ...ord, status: 'Arrived at Port', escrowFrozen: false, disputeStatus: 'rejected' }
            : ord
        )
      );
    }
    if (dispute?.paymentRequestId) {
      setPaymentRequests((prev) =>
        prev.map((pr) =>
          pr.id === dispute.paymentRequestId
            ? { ...pr, status: 'arrived_at_port', escrowFrozen: false, disputeStatus: 'rejected' }
            : pr
        )
      );
    }

    addSecurityLog(
      'DISPUTE_REJECTED',
      'medium',
      `Admin rejected dispute #${disputeId}. Reason: ${reason}`,
      `Maamulaha ayaa diiday dacwadda #${disputeId}. Sababta: ${reason}`
    );
    showToast(
      language === 'so'
        ? `Dacwaddii #${disputeId} waa la diiday maadaama cadeymaha la keenay aysan ku filnayn.`
        : `Dispute #${disputeId} rejected.`
    );
    return {
      success: true,
      message: language === 'so' ? 'Dacwadda waa la diiday' : 'Dispute rejected',
    };
  };

  const addDisputeEvidence = (
    disputeId: string,
    newMediaItems: DisputeEvidenceItem[],
    additionalNote?: string
  ) => {
    const dispute = escrowDisputes.find((d) => d.id === disputeId);
    if (!dispute) {
      return {
        success: false,
        message: language === 'so' ? 'Dacwadda lama helin.' : 'Contested order dispute not found.',
      };
    }
    if (!newMediaItems || newMediaItems.length === 0) {
      return {
        success: false,
        message: language === 'so'
          ? 'Fadlan dooro ugu yaraan hal sawir ama muuqaal gaaban.'
          : 'Please attach at least one image or short clip.',
      };
    }

    setEscrowDisputes((prev) =>
      prev.map((d) => {
        if (d.id !== disputeId) return d;
        const mergedMedia = [...(d.evidenceMedia || []), ...newMediaItems];
        const mergedDocs = Array.from(
          new Set([...(d.evidenceDocuments || []), ...newMediaItems.map((m) => m.name)])
        );
        const trimmedNote = additionalNote?.trim();
        const updatedNotes = trimmedNote
          ? `${d.evidenceNotes}\n[Evidence Addendum]: ${trimmedNote}`
          : d.evidenceNotes;
        return {
          ...d,
          evidenceMedia: mergedMedia,
          evidenceDocuments: mergedDocs,
          evidenceNotes: updatedNotes,
        };
      })
    );

    const photoCount = newMediaItems.filter((m) => m.type === 'photo').length;
    const videoCount = newMediaItems.filter((m) => m.type === 'video').length;

    addSecurityLog(
      'EVIDENCE_UPLOADED',
      'medium',
      `Buyer attached ${photoCount} photo(s) and ${videoCount} clip(s) to contested dispute #${disputeId} for Admin review.`,
      `Macmiilka ayaa ku daray ${photoCount} sawir iyo ${videoCount} muuqaal dacwadda #${disputeId} si Maamuluhu u hubiyo.`
    );

    const msg =
      language === 'so'
        ? `✓ ${newMediaItems.length} caddeynood oo cusub ayaa lagu daray dacwadda #${disputeId} si Maamuluhu u eego.`
        : `✓ Attached ${newMediaItems.length} evidence file(s) to #${disputeId} for Admin review.`;
    showToast(msg);

    return {
      success: true,
      message: msg,
    };
  };

  const reservePoolCbm = (poolId: string, cbmAmount: number, cargoDescription?: string) => {
    const pool = containerPools.find((p) => p.id === poolId);
    if (!pool) {
      return { success: false, message: 'Consolidation pool not found.' };
    }
    const remaining = Math.max(0, pool.totalCbm - pool.reservedCbm);
    if (cbmAmount <= 0 || cbmAmount > remaining) {
      return {
        success: false,
        message:
          language === 'so'
            ? `Waxaa bannaan oo keliya ${remaining} CBM kunteenarkan.`
            : `Only ${remaining} CBM remaining in ${pool.code}.`,
      };
    }

    setContainerPools((prev) =>
      prev.map((p) => {
        if (p.id !== poolId) return p;
        const nextReserved = p.reservedCbm + cbmAmount;
        const nextStatus: ContainerPool['status'] =
          nextReserved >= p.totalCbm
            ? 'Sealed & Sailing'
            : nextReserved >= p.totalCbm * 0.8
            ? 'Closing Soon'
            : 'Filling Now';
        return {
          ...p,
          reservedCbm: nextReserved,
          merchantsCount: (p.yourReservedCbm || 0) === 0 ? p.merchantsCount + 1 : p.merchantsCount,
          yourReservedCbm: (p.yourReservedCbm || 0) + cbmAmount,
          status: nextStatus,
        };
      })
    );

    const savedCostUSD = (pool.standardLclPerCbmUSD - pool.ratePerCbmUSD) * cbmAmount;
    addSecurityLog(
      'POOL_SLOT_RESERVED',
      'low',
      `Reserved ${cbmAmount} CBM in shared 40ft HQ pool ${pool.code} (${pool.routeTitle})${cargoDescription ? ` for ${cargoDescription}` : ''}. Saved $${savedCostUSD.toLocaleString()} vs LCL.`,
      `Waxaa laga qabsaday ${cbmAmount} CBM kunteenarka wadaagga ah ee ${pool.code} (${pool.routeTitle}). Waxaad badbaadisay $${savedCostUSD.toLocaleString()}.`
    );

    const msg =
      language === 'so'
        ? `✓ Waxaad qabsatay ${cbmAmount} CBM gudaha ${pool.code}! Waxaad badbaadisay $${savedCostUSD.toLocaleString()} marka la barbardhigo LCL caadi ah.`
        : `✓ Reserved ${cbmAmount} CBM in shared pool ${pool.code}! Saved $${savedCostUSD.toLocaleString()} vs standard LCL.`;
    showToast(msg);
    return { success: true, message: msg };
  };

  const issueDigitalLC = (params: {
    dealTitle: string;
    amountUSD: number;
    bankName: string;
    structure: 'split_30_70' | 'murabaha_60d';
  }) => {
    const lcRef = `ELC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
    addSecurityLog(
      'ELC_ISSUED',
      'medium',
      `Issued Digital Trade Assurance e-LC #${lcRef} ($${params.amountUSD.toLocaleString()}) via ${params.bankName} [${params.structure}] for "${params.dealTitle}".`,
      `Waxaa la soo saaray Dammaanadda Bangiga Digital-ka ah #${lcRef} ($${params.amountUSD.toLocaleString()}) oo la marsiiyay ${params.bankName}.`
    );
    showToast(
      language === 'so'
        ? `✓ Dammaanadda Digital e-LC #${lcRef} waa la diyaariyay (${params.bankName})!`
        : `✓ Digital e-LC #${lcRef} issued & registered with ${params.bankName}!`
    );
    return { lcRef };
  };

  const registerNewCompany = (companyData: {
    name: string;
    location: string;
    cityCountry: string;
    contactEmail: string;
    businessLicenseNo: string;
    taxIdentificationNo: string;
    category?: string;
    representativeName?: string;
    phone?: string;
    website?: string;
    exportPorts?: string[];
    somaliaDischargePorts?: string[];
    moqDescription?: string;
    sgsInspectionAgreed?: boolean;
    platformFeeAgreed?: boolean;
    documentsAttached?: string[];
    registrationType?: 'self_registered' | 'admin_onboarded';
    ownerFullName?: string;
    ownerNationalIdOrPassport?: string;
    ownerIdDocumentName?: string;
    tradeLicenseDocumentName?: string;
    bankReferenceDocumentName?: string;
    verificationStatus?: 'pending_review' | 'verified' | 'rejected';
    verificationSubmittedTo?: string;
    verificationDocuments?: UploadedVerificationDoc[];
  }) => {
    const feeRate = adminSettings.platformFeePercent || 2.5;
    const generatedId = `sup-${Date.now()}`;
    const verifStatus = companyData.verificationStatus || 'pending_review';
    const newCompany: Supplier = {
      id: generatedId,
      name: companyData.name,
      location: companyData.location || companyData.cityCountry,
      cityCountry: companyData.cityCountry,
      verified: verifStatus === 'verified',
      isGold: false,
      yearsActive: 1,
      responseRate: '100%',
      tradeAssurance: true,
      rating: 5.0,
      totalTransactionsUSD: '$0',
      inspectionPassed: true,
      status: 'active',
      serviceChargeRate: feeRate,
      totalServiceFeesPaidUSD: 0,
      businessLicenseNo: companyData.businessLicenseNo,
      taxIdentificationNo: companyData.taxIdentificationNo,
      registeredAt: new Date().toISOString().split('T')[0],
      contactEmail: companyData.contactEmail,
      category: companyData.category || 'General Wholesale & Maritime Cargo',
      representativeName: companyData.representativeName || '',
      phone: companyData.phone || '',
      website: companyData.website || '',
      exportPorts: companyData.exportPorts || ['Port of Jebel Ali (Dubai)'],
      somaliaDischargePorts: companyData.somaliaDischargePorts || ['Dekedda Muqdisho (Mogadishu)', 'Dekedda Berbera (DP World)'],
      moqDescription: companyData.moqDescription || '1 x 20ft Full Container Load (FCL)',
      sgsInspectionAgreed: companyData.sgsInspectionAgreed ?? true,
      platformFeeAgreed: companyData.platformFeeAgreed ?? true,
      ownerFullName: companyData.ownerFullName || companyData.representativeName || 'Maamulka Guud',
      ownerNationalIdOrPassport: companyData.ownerNationalIdOrPassport || 'NID-SO-2026-REG',
      ownerIdDocumentName: companyData.ownerIdDocumentName || 'Owner_Passport_National_ID.pdf',
      tradeLicenseDocumentName: companyData.tradeLicenseDocumentName || 'Ministry_Commerce_Trade_License_2026.pdf',
      bankReferenceDocumentName: companyData.bankReferenceDocumentName || 'Central_Bank_Good_Standing_Letter.pdf',
      documentsAttached: companyData.documentsAttached || [
        companyData.tradeLicenseDocumentName || 'Ministry_Commerce_Trade_License_2026.pdf',
        companyData.ownerIdDocumentName || 'Owner_Passport_National_ID.pdf',
        companyData.bankReferenceDocumentName || 'Central_Bank_Good_Standing_Letter.pdf',
      ],
      verificationStatus: verifStatus,
      verificationSubmittedTo: companyData.verificationSubmittedTo || OWNER_ADMIN_EMAIL,
      verificationDocuments: companyData.verificationDocuments || [],
      registrationType: companyData.registrationType || 'self_registered',
      trustScore: {
        overallAverage: 5.0,
        speedAverage: 5.0,
        qualityAverage: 5.0,
        communicationAverage: 5.0,
        totalRatingsCount: 1,
        recommendationPercent: 100,
        trustTier: 'Gold Trust',
      },
      reviewsCount: 0,
    };

    setSuppliersList((prev) => [newCompany, ...prev]);

    addSecurityLog(
      'COMPANY_REGISTERED',
      'low',
      `New enterprise self-registered on platform: "${companyData.name}" (ID: ${generatedId}, Docs Sent To: ${OWNER_ADMIN_EMAIL}, License: ${companyData.businessLicenseNo}).`,
      `Shirkad cusub ayaa is-diiwaangelisay: "${companyData.name}" — dukumiintiyada xaqiijinta waxaa loo diray ${OWNER_ADMIN_EMAIL}.`
    );

    showToast(
      language === 'so'
        ? `Shirkadda "${companyData.name}" dukumiintiyadeeda xaqiijinta waxaa loo diray Maamulaha (${OWNER_ADMIN_EMAIL})!`
        : `Company "${companyData.name}" registered & verification documents sent to ${OWNER_ADMIN_EMAIL}!`
    );

    return {
      success: true,
      message:
        language === 'so'
          ? `Shirkadda "${companyData.name}" si guul leh ayaa loo diiwaangeliyay.`
          : `Company registered successfully.`,
      supplierId: generatedId,
    };
  };

  const approveCompanyVerification = (supplierId: string) => {
    const target = suppliersList.find((s) => s.id === supplierId);
    setSuppliersList((prev) =>
      prev.map((s) =>
        s.id === supplierId
          ? { ...s, verified: true, verificationStatus: 'verified', status: 'active' }
          : s
      )
    );
    addSecurityLog(
      'COMPANY_VERIFICATION_APPROVED',
      'low',
      `Owner Admin (${OWNER_ADMIN_EMAIL}) verified documents and approved company "${target?.name || supplierId}".`,
      `Maamulaha Sare (${OWNER_ADMIN_EMAIL}) wuxuu xaqiijiyay dukumiintiyada wuxuuna ansixiyay shirkadda "${target?.name || supplierId}".`
    );
    showToast(
      language === 'so'
        ? `✓ Shirkadda "${target?.name || ''}" waa la xaqiijiyay (Verified) waaana la furay!`
        : `✓ Company "${target?.name || ''}" verification approved!`
    );
  };

  const rejectCompanyVerification = (supplierId: string, reason = 'Dukumiintiyadu ma buuxiyaan shuruudaha xaqiijinta') => {
    const target = suppliersList.find((s) => s.id === supplierId);
    setSuppliersList((prev) =>
      prev.map((s) =>
        s.id === supplierId
          ? {
              ...s,
              verified: false,
              verificationStatus: 'rejected',
              status: 'suspended',
              suspensionReason: reason,
            }
          : s
      )
    );
    addSecurityLog(
      'COMPANY_VERIFICATION_REJECTED',
      'high',
      `Owner Admin (${OWNER_ADMIN_EMAIL}) rejected verification docs for "${target?.name || supplierId}": ${reason}`,
      `Maamulaha Sare wuxuu diiday dukumiintiyada shirkadda "${target?.name || supplierId}": ${reason}`
    );
    showToast(
      language === 'so'
        ? `Dukumiintiyada shirkadda "${target?.name || ''}" waa la diiday shirkaddana waa la hakiyay.`
        : `Verification rejected for "${target?.name || ''}".`
    );
  };

  const getSupplierTrustScore = (supplierId: string): VerifiedTrustScoreSummary => {
    const reviews = supplierReviews[supplierId] || [];
    if (reviews.length > 0) {
      const totalSpeed = reviews.reduce((sum, r) => sum + r.speedScore, 0);
      const totalQuality = reviews.reduce((sum, r) => sum + r.qualityScore, 0);
      const totalComm = reviews.reduce((sum, r) => sum + r.communicationScore, 0);
      const count = reviews.length;
      const speedAvg = Number((totalSpeed / count).toFixed(2));
      const qualAvg = Number((totalQuality / count).toFixed(2));
      const commAvg = Number((totalComm / count).toFixed(2));
      const overall = Number(((speedAvg + qualAvg + commAvg) / 3).toFixed(2));
      return {
        overallAverage: overall,
        speedAverage: speedAvg,
        qualityAverage: qualAvg,
        communicationAverage: commAvg,
        totalRatingsCount: count * 48 + 32,
        recommendationPercent: Math.min(100, Math.round((overall / 5) * 100)),
        trustTier: overall >= 4.9 ? 'Diamond Trust' : 'Gold Trust',
      };
    }
    const sup = suppliersList.find((s) => s.id === supplierId);
    return getInitialTrustScore(supplierId, sup?.rating || 4.9);
  };

  const openRatingModalForSupplier = (supplier: Supplier, orderId?: string) => {
    setRatingTargetSupplier(supplier);
    setRatingTargetOrderId(orderId || null);
    setIsRateSupplierModalOpen(true);
  };

  const rateSupplier = (
    supplierId: string,
    ratingData: {
      speedScore: number;
      qualityScore: number;
      communicationScore: number;
      comment?: string;
      orderId?: string;
      buyerName?: string;
      buyerCompany?: string;
    }
  ) => {
    const overallScore = Number(
      ((ratingData.speedScore + ratingData.qualityScore + ratingData.communicationScore) / 3).toFixed(2)
    );

    const newReview: SupplierRatingReview = {
      id: `rev-${Date.now()}`,
      supplierId,
      buyerName: ratingData.buyerName || currentUser.name || 'Ganacsade Soomaaliyeed',
      buyerCompany: ratingData.buyerCompany || currentUser.companyName || 'Bakaara Commercial Traders',
      buyerEmail: currentUser.email,
      orderId: ratingData.orderId,
      date: language === 'so' ? 'Hadda uun' : 'Just now',
      speedScore: ratingData.speedScore,
      qualityScore: ratingData.qualityScore,
      communicationScore: ratingData.communicationScore,
      overallScore,
      comment: ratingData.comment,
      verifiedPurchase: true,
    };

    const existingReviews = supplierReviews[supplierId] || [];
    const updatedReviews = [newReview, ...existingReviews];
    setSupplierReviews((prev) => ({
      ...prev,
      [supplierId]: updatedReviews,
    }));

    // Recalculate trust score
    const totalSpeed = updatedReviews.reduce((sum, r) => sum + r.speedScore, 0);
    const totalQuality = updatedReviews.reduce((sum, r) => sum + r.qualityScore, 0);
    const totalComm = updatedReviews.reduce((sum, r) => sum + r.communicationScore, 0);
    const count = updatedReviews.length;
    const speedAvg = Number((totalSpeed / count).toFixed(2));
    const qualAvg = Number((totalQuality / count).toFixed(2));
    const commAvg = Number((totalComm / count).toFixed(2));
    const newOverall = Number(((speedAvg + qualAvg + commAvg) / 3).toFixed(2));

    const newSummary: VerifiedTrustScoreSummary = {
      overallAverage: newOverall,
      speedAverage: speedAvg,
      qualityAverage: qualAvg,
      communicationAverage: commAvg,
      totalRatingsCount: count * 48 + 33,
      recommendationPercent: Math.min(100, Math.round((newOverall / 5) * 100)),
      trustTier: newOverall >= 4.9 ? 'Diamond Trust' : 'Gold Trust',
    };

    // Update in suppliersList
    setSuppliersList((prev) =>
      prev.map((s) => {
        if (s.id === supplierId) {
          return {
            ...s,
            rating: newOverall,
            trustScore: newSummary,
            reviewsCount: newSummary.totalRatingsCount,
          };
        }
        return s;
      })
    );

    // Update in wholesaleProducts
    setWholesaleProducts((prev) =>
      prev.map((p) => {
        if (p.supplier.id === supplierId) {
          return {
            ...p,
            supplier: {
              ...p.supplier,
              rating: newOverall,
              trustScore: newSummary,
              reviewsCount: newSummary.totalRatingsCount,
            },
          };
        }
        return p;
      })
    );

    addSecurityLog(
      'TRUST_RATING_SUBMITTED',
      'low',
      `Buyer rated supplier ${supplierId}: ${overallScore}★ (Speed: ${ratingData.speedScore}★, Quality: ${ratingData.qualityScore}★, Comm: ${ratingData.communicationScore}★).`,
      `Macmiil ayaa qiimeeyay warshadda ${supplierId}: Isku-celcelis ${overallScore}★ (Xawaare: ${ratingData.speedScore}★, Tayo: ${ratingData.qualityScore}★, Xiriir: ${ratingData.communicationScore}★).`
    );

    showToast(
      language === 'so'
        ? `Waad ku mahadsan tahay qiimeyntaada! Dhibcaha aaminaadda ee warshadda waxaa loo cusbooneysiiyay ${newOverall}★.`
        : `Thank you for your rating! Verified Trust Score updated to ${newOverall}★.`
    );

    return {
      success: true,
      message: 'Rating recorded successfully',
      newTrustScore: newSummary,
    };
  };

  const refundEscrowOrder = (orderId: string, reason: string) => {
    setOrdersList((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'Payment Escrowed', progressPercent: 0 } : o))
    );
    addSecurityLog(
      'ESCROW_REFUND',
      'high',
      `Issued 100% Escrow Refund for Order #${orderId}. Reason: ${reason}`,
      `Dib u celin 100% ah oo lacagtii Escrow ah ee dalabka #${orderId}. Sababta: ${reason}`
    );
    return {
      success: true,
      message:
        language === 'so'
          ? `Lacagtii dalabka #${orderId} waxaa dib loogu celiyay jeebka macmiilka!`
          : `Full escrow refund issued to buyer account!`,
    };
  };

  const approveProductListing = (productId: string) => {
    addSecurityLog(
      'PRODUCT_APPROVED',
      'low',
      `Approved wholesale product listing ID: ${productId}`,
      `La ansixiyay badeecada ID: ${productId}`
    );
    showToast(
      language === 'so'
        ? 'Badeecada waa la ansixiyay oo lagu daray liiska rasmiga ah!'
        : 'Wholesale listing approved!'
    );
  };

  const removeProductListing = (productId: string) => {
    setWholesaleProducts((prev) => prev.filter((p) => p.id !== productId));
    addSecurityLog(
      'AUCTION_MODERATED',
      'medium',
      `Admin removed product ID: ${productId}`,
      `Maamulku wuxuu masaxay badeecada ID: ${productId}`
    );
    showToast(language === 'so' ? 'Badeecada waa laga saaray shabakadda!' : 'Product listing removed by admin.');
  };

  const toggleVerifySupplier = (supplierId: string) => {
    addSecurityLog(
      'PRODUCT_APPROVED',
      'low',
      `Toggled verification for supplier ID: ${supplierId}`,
      `Waxaa la cusbooneysiiyay shahaadada warshadda: ${supplierId}`
    );
    showToast(
      language === 'so'
        ? 'Xaaladda xaqiijinta warshadda waa la cusbooneysiiyay!'
        : 'Supplier verification status updated!'
    );
  };

  // Live Chat state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatSupplier, setChatSupplier] = useState<Supplier>(MOCK_SUPPLIERS[0]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      supplierId: MOCK_SUPPLIERS[0].id,
      supplierName: MOCK_SUPPLIERS[0].name,
      sender: 'supplier',
      text: 'Salaam calaykum! Waxaan nahay warshadda Al-Khaleej Solar (Dubai). Sideen kuugu caawinaa kunteenarrada cadceedda iyo qiimaha jumlada?',
      timestamp: '10:30 AM',
    },
  ]);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string, durationMs = 4500) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, durationMs);
  };

  useEffect(() => {
    localStorage.setItem('suuqbaba_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('suuqbaba_auctions', JSON.stringify(auctionLots));
  }, [auctionLots]);

  useEffect(() => {
    localStorage.setItem('suuqbaba_wholesale', JSON.stringify(wholesaleProducts));
  }, [wholesaleProducts]);

  useEffect(() => {
    localStorage.setItem('suuqbaba_rfqs', JSON.stringify(rfqList));
  }, [rfqList]);

  useEffect(() => {
    localStorage.setItem('suuqbaba_orders', JSON.stringify(ordersList));
  }, [ordersList]);

  // Live Auction countdown tick
  useEffect(() => {
    const timer = setInterval(() => {
      setAuctionLots((prevLots) =>
        prevLots.map((lot) => {
          if (lot.status !== 'live' || lot.secondsRemaining <= 0) return lot;
          const nextSec = lot.secondsRemaining - 1;
          if (nextSec <= 0) {
            return { ...lot, secondsRemaining: 0, status: 'ended' };
          }
          return { ...lot, secondsRemaining: nextSec };
        })
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Periodic competitor bids & Auto Proxy bidding response
  useEffect(() => {
    const rivalTimer = setInterval(() => {
      setAuctionLots((prevLots) => {
        const liveLots = prevLots.filter((l) => l.status === 'live' && l.secondsRemaining > 30);
        if (liveLots.length === 0) return prevLots;
        if (Math.random() > 0.45) return prevLots;

        const targetLot = liveLots[Math.floor(Math.random() * liveLots.length)];
        const competitors = [
          { name: 'Golis_Telecom_Import', city: 'Hargeisa' },
          { name: 'Banaadir_Wholesale_Hub', city: 'Mogadishu' },
          { name: 'Kismayo_Trading_Est', city: 'Kismayo' },
          { name: 'Dubai_Export_Syndicate', city: 'Dubai' },
          { name: 'Puntland_Logistics_Ltd', city: 'Bossaso' },
        ];
        const chosen = competitors[Math.floor(Math.random() * competitors.length)];
        const inc = targetLot.minBidIncrementUSD;
        let newBidAmount = targetLot.currentBidUSD + inc;

        // Check if user set a proxy bid that can outbid this
        const userProxyLimit = proxyBids[targetLot.id];
        let finalHighBidder = chosen.name;
        let recordsToAdd: { id: string; bidder: string; amountUSD: number; timestamp: string; location: string; isUser?: boolean }[] = [
          {
            id: `b-sim-${Date.now()}`,
            bidder: chosen.name,
            amountUSD: newBidAmount,
            timestamp: language === 'so' ? 'Hadda uun' : 'Just now',
            location: chosen.city,
            isUser: false,
          },
        ];

        if (userProxyLimit && userProxyLimit >= newBidAmount + inc) {
          // Auto Proxy Bid immediately outbids competitor!
          newBidAmount = newBidAmount + inc;
          finalHighBidder = 'Ganacsade_Adiga (Auto-Proxy)';
          recordsToAdd = [
            {
              id: `b-proxy-${Date.now()}`,
              bidder: 'Ganacsade_Adiga (Auto-Proxy)',
              amountUSD: newBidAmount,
              timestamp: language === 'so' ? 'Toos (Proxy)' : 'Auto-Proxy Bid',
              location: 'Soomaaliya',
              isUser: true,
            },
            ...recordsToAdd,
          ];
        }

        return prevLots.map((lot) => {
          if (lot.id !== targetLot.id) return lot;
          return {
            ...lot,
            currentBidUSD: newBidAmount,
            totalBids: lot.totalBids + recordsToAdd.length,
            currentHighBidder: finalHighBidder,
            bidsHistory: [...recordsToAdd, ...lot.bidsHistory],
          };
        });
      });
    }, 28000);

    return () => clearInterval(rivalTimer);
  }, [language, proxyBids]);

  const toggleUsdSos = () => {
    setCurrency((prev) => (prev === 'USD' ? 'SOS' : 'USD'));
  };

  const convertFromUSD = (amountUSD: number): number => {
    const config = CURRENCY_CONFIGS[currency] || CURRENCY_CONFIGS.USD;
    return amountUSD * config.rateAgainstUSD;
  };

  // Price Formatter according to selected currency
  const formatPrice = (amountUSD: number): string => {
    const config = CURRENCY_CONFIGS[currency] || CURRENCY_CONFIGS.USD;
    const converted = amountUSD * config.rateAgainstUSD;

    if (currency === 'SOS') {
      const rounded = Math.round(converted);
      return `${rounded.toLocaleString()} SOS`;
    }
    if (currency === 'KES' || currency === 'ETB' || currency === 'DJF' || currency === 'SAR' || currency === 'QAR' || currency === 'AED' || currency === 'EGP' || currency === 'ZAR' || currency === 'MYR') {
      return `${converted.toLocaleString(undefined, { minimumFractionDigits: converted % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })} ${config.code}`;
    }
    if (currency === 'EUR' || currency === 'GBP' || currency === 'CNY' || currency === 'JPY' || currency === 'INR' || currency === 'TRY' || currency === 'BRL') {
      return `${config.symbol}${converted.toLocaleString(undefined, { minimumFractionDigits: converted % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
    }
    return `$${converted.toLocaleString(undefined, { minimumFractionDigits: converted % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
  };

  const addToCart = (product: WholesaleProduct, quantity: number, destinationPort: string, isSample = false) => {
    let unitPrice = isSample ? product.samplePriceUSD : product.priceTiers[0].priceUSD;
    if (!isSample) {
      for (const tier of product.priceTiers) {
        if (quantity >= tier.minQty && (!tier.maxQty || quantity <= tier.maxQty)) {
          unitPrice = tier.priceUSD;
          break;
        }
      }
    }
    const totalUSD = unitPrice * quantity;

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.product.id === product.id && item.isSample === isSample && item.destinationPort === destinationPort
      );
      if (existingIdx >= 0) {
        const next = [...prev];
        const newQty = next[existingIdx].quantity + quantity;
        let newUnitP = unitPrice;
        if (!isSample) {
          for (const tier of product.priceTiers) {
            if (newQty >= tier.minQty && (!tier.maxQty || newQty <= tier.maxQty)) {
              newUnitP = tier.priceUSD;
              break;
            }
          }
        }
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: newQty,
          unitPriceUSD: newUnitP,
          totalUSD: newUnitP * newQty,
        };
        return next;
      }
      return [...prev, { product, quantity, unitPriceUSD: unitPrice, totalUSD, destinationPort, isSample }];
    });

    showToast(
      language === 'so'
        ? `Waxaa lagu daray dalabkaaga: ${quantity} ${isSample ? 'tijaabo' : product.unitSo}`
        : `Added to bulk cart: ${quantity} ${isSample ? 'sample' : product.unit}`
    );
  };

  const removeFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const updateCartQuantity = (index: number, quantity: number) => {
    setCart((prev) => {
      const item = prev[index];
      if (!item) return prev;
      let unitPrice = item.isSample ? item.product.samplePriceUSD : item.product.priceTiers[0].priceUSD;
      if (!item.isSample) {
        for (const tier of item.product.priceTiers) {
          if (quantity >= tier.minQty && (!tier.maxQty || quantity <= tier.maxQty)) {
            unitPrice = tier.priceUSD;
            break;
          }
        }
      }
      const next = [...prev];
      next[index] = {
        ...item,
        quantity,
        unitPriceUSD: unitPrice,
        totalUSD: unitPrice * quantity,
      };
      return next;
    });
  };

  const clearCart = () => setCart([]);

  const cartTotalUSD = cart.reduce((acc, item) => acc + item.totalUSD, 0);

  const placeBid = (lotId: string, amountUSD: number, bidderName = 'Ganacsade_Adiga') => {
    const targetLot = auctionLots.find((l) => l.id === lotId);
    if (!targetLot) return { success: false, message: 'Xaraashkan lama helin.' };
    if (targetLot.status !== 'live') {
      return {
        success: false,
        message: language === 'so' ? 'Xaraashkani toos uma socdo xilligan.' : 'This auction is not currently active.',
      };
    }
    const minRequired = targetLot.currentBidUSD + targetLot.minBidIncrementUSD;
    if (amountUSD < minRequired) {
      return {
        success: false,
        message:
          language === 'so'
            ? `Dalabku waa inuu ugu yaraan ka bilowdo $${minRequired.toLocaleString()}`
            : `Bid must be at least $${minRequired.toLocaleString()}`,
      };
    }

    const newRecord = {
      id: `bid-${Date.now()}`,
      bidder: bidderName,
      amountUSD,
      timestamp: language === 'so' ? 'Hadda uun' : 'Just now',
      location: 'Soomaaliya',
      isUser: true,
    };

    setAuctionLots((prev) =>
      prev.map((lot) => {
        if (lot.id !== lotId) return lot;
        const extendedTime = lot.secondsRemaining < 60 ? lot.secondsRemaining + 60 : lot.secondsRemaining;
        return {
          ...lot,
          currentBidUSD: amountUSD,
          currentHighBidder: `${bidderName} (Adiga)`,
          totalBids: lot.totalBids + 1,
          secondsRemaining: extendedTime,
          bidsHistory: [newRecord, ...lot.bidsHistory],
        };
      })
    );

    showToast(
      language === 'so'
        ? `Hambalyo! Waxaad si guul leh u gashay dalab dhan ${formatPrice(amountUSD)}`
        : `Bid placed successfully for ${formatPrice(amountUSD)}!`
    );

    return { success: true, message: 'Dalabkaagu wuu guuleystay!' };
  };

  const setProxyMaxBid = (lotId: string, maxUSD: number) => {
    setProxyBids((prev) => ({ ...prev, [lotId]: maxUSD }));
    showToast(
      language === 'so'
        ? `Nidaamka Auto-Proxy Bid waxaa loo dhigay ugu badnaan ${formatPrice(maxUSD)}. Nidaamku wuxuu si toos ah u kordhin doonaa dalabkaaga!`
        : `Auto-Proxy Bid limit set to ${formatPrice(maxUSD)}. System will automatically outbid rivals up to your limit!`
    );
  };

  const submitRFQ = (rfqData: Omit<RFQItem, 'id' | 'submittedAt' | 'quotesReceived' | 'status'>) => {
    const newRfq: RFQItem = {
      ...rfqData,
      id: `rfq-${Date.now()}`,
      submittedAt: language === 'so' ? 'Hadda uun' : 'Just now',
      quotesReceived: 0,
      status: 'Open',
    };
    setRfqList((prev) => [newRfq, ...prev]);
    showToast(
      language === 'so'
        ? 'Codsigaaga RFQ waa la gudbiyay! Warshadaha ayaa kuu soo diri doona qiimaha ugu fiican.'
        : 'Your RFQ was submitted! Verified manufacturers will respond with quotes.'
    );
  };

  const toggleFollowCategory = (categoryName: string) => {
    const clean = categoryName.trim();
    if (!clean || clean === 'All') return;
    const exists = tradeAlerts.followedCategories.some(
      (c) => c.toLowerCase() === clean.toLowerCase()
    );
    const updated = exists
      ? tradeAlerts.followedCategories.filter((c) => c.toLowerCase() !== clean.toLowerCase())
      : [...tradeAlerts.followedCategories, clean];

    setTradeAlerts((prev) => ({
      ...prev,
      followedCategories: updated,
    }));

    showToast(
      exists
        ? language === 'so'
          ? `Ogeysiiska Ganacsiga: Waxaad joojisay raacidda "${clean}".`
          : `Trade Alert removed for category: "${clean}".`
        : language === 'so'
        ? `Ogeysiiska Ganacsiga: Waxaad raacday qaybta "${clean}". Waa lagugu soo wargelin doonaa alaab kasta oo cusub.`
        : `Trade Alert active for "${clean}". You'll be notified when new wholesale listings arrive.`
    );
  };

  const updateTradeAlertConfig = (updates: Partial<TradeAlertConfig>) => {
    setTradeAlerts((prev) => ({ ...prev, ...updates }));
  };

  const markTradeAlertsRead = () => {
    setTradeAlerts((prev) => ({
      ...prev,
      triggeredHistory: prev.triggeredHistory.map((h) => ({ ...h, read: true })),
    }));
  };

  const clearTradeAlertHistory = () => {
    setTradeAlerts((prev) => ({
      ...prev,
      triggeredHistory: [],
    }));
  };

  const addNewWholesaleProduct = (p: WholesaleProduct) => {
    setWholesaleProducts((prev) => [p, ...prev]);

    const unitPrice = p.priceTiers?.[0]?.priceUSD || p.samplePriceUSD || 0;
    const isFollowedCategory =
      tradeAlerts.enabled &&
      tradeAlerts.followedCategories.some(
        (cat) => cat.toLowerCase() === p.category.toLowerCase()
      );
    const withinPriceCap =
      !tradeAlerts.maxPricePerUnitUSD ||
      tradeAlerts.maxPricePerUnitUSD <= 0 ||
      unitPrice <= tradeAlerts.maxPricePerUnitUSD;

    if (isFollowedCategory && withinPriceCap) {
      const alertEvent: TradeAlertHistoryItem = {
        id: `ta-${Date.now()}`,
        productId: p.id,
        productTitle: language === 'so' ? p.titleSo || p.title : p.title,
        category: p.category,
        unitPriceUSD: unitPrice,
        supplierName: p.supplier?.name || 'Verified Supplier',
        triggeredAt: new Date().toISOString().slice(11, 16),
        read: false,
      };
      setTradeAlerts((prev) => ({
        ...prev,
        triggeredHistory: [alertEvent, ...prev.triggeredHistory].slice(0, 25),
      }));

      showToast(
        language === 'so'
          ? `Ogeysiiska Ganacsiga [${p.categorySo || p.category}]: "${p.titleSo || p.title}" ($${unitPrice}/unit · ${p.supplier?.name || 'Supplier'}) ayaa hadda lagu daray Jumlada!`
          : `Trade Alert [${p.category}]: New wholesale listing "${p.title}" ($${unitPrice}/unit by ${p.supplier?.name || 'Supplier'}) just posted!`,
        6500
      );
      return;
    }

    showToast(
      language === 'so'
        ? 'Alaabtaada jumlada ah si toos ah ayaa loo daabacay suuqa!'
        : 'Your wholesale item was published successfully to the marketplace!'
    );
  };

  const addNewAuctionLot = (lot: AuctionLot) => {
    setAuctionLots((prev) => [lot, ...prev]);
    showToast(
      language === 'so'
        ? 'Xaraashka cusub ee kunteenarka waa la diiwaangeliyay!'
        : 'Your new container auction lot was listed successfully!'
    );
  };

  const addOrderRecord = (order: OrderTrackingRecord) => {
    setOrdersList((prev) => [order, ...prev]);
  };

  const sendChatMessage = (text: string) => {
    const userMsg: ChatMessage = {
      id: `chat-${Date.now()}`,
      supplierId: chatSupplier.id,
      supplierName: chatSupplier.name,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, userMsg]);

    // Simulated quick factory representative reply in 1.5 seconds
    setTimeout(() => {
      const replies = [
        `Mahadsanid! Dalabkaaga iyo qiyaasta qiimaha xamuulka ee ${chatSupplier.name} waa diyaar. Kunteenarku wuxuu dhoofayaa 5 maalmood gudahood dekedda Muqdisho / Berbera.`,
        `Haa, waxaan bixinnaa tijaabooyin bilaash ah (samples) iyo calaamadda shirkaddaada (OEM Custom Logo) marka aad dalbato kunteenar buuxa.`,
        `Qandaraaska waxaa lagu xaqiijiyay SuuqBaba Trade Assurance 100%. Shahaadada SGS ayaa laguu soo diri doonaa ka hor dhoofinta.`,
      ];
      const replyText = replies[Math.floor(Math.random() * replies.length)];
      const factoryMsg: ChatMessage = {
        id: `chat-reply-${Date.now()}`,
        supplierId: chatSupplier.id,
        supplierName: chatSupplier.name,
        sender: 'supplier',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, factoryMsg]);
    }, 1200);
  };

  const toggleWatchlistLot = (id: string) => {
    setWatchlistLots((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem('suuqbaba_watchlist_lots', JSON.stringify(next));
      showToast(
        next.includes(id)
          ? language === 'so'
            ? 'Kunteenarkan waxaa lagu daray liiska la socodka (Watchlist)!'
            : 'Container lot added to Watchlist!'
          : language === 'so'
          ? 'Kunteenarkan waa laga saaray liiska la socodka.'
          : 'Removed from Watchlist.'
      );
      return next;
    });
  };

  const toggleSaveProduct = (id: string) => {
    setSavedProducts((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem('suuqbaba_saved_products', JSON.stringify(next));
      showToast(
        next.includes(id)
          ? language === 'so'
            ? 'Alaabtan waxaa lagu daray alaabtaada kaydsan!'
            : 'Product added to saved items!'
          : language === 'so'
          ? 'Alaabtan waa laga saaray kaydka.'
          : 'Product removed from saved items.'
      );
      return next;
    });
  };

  const isLotWatched = (id: string) => watchlistLots.includes(id);
  const isProductSaved = (id: string) => savedProducts.includes(id);

  const openInspectionModalForLot = (lot: AuctionLot) => {
    setActiveInspectionCert({
      certificateNumber: `SGS-${lot.id.toUpperCase()}-2026-HQ`,
      agency: 'SGS',
      title: `Pre-Shipment Inspection & Container Sealing Survey: ${lot.title}`,
      containerNumber: `TGHU-892104-7`,
      sealNumber: `SGS-BOLT-481920 (ISO 17712)`,
      vesselName: 'MSC KALLIOPE / MAERSK BERBERA',
      loadingPort: lot.locationPort || 'Ningbo-Zhoushan Deepwater Terminal',
      destinationPort: 'Dekedda Weyn ee Muqdisho (MPA) / DP World Berbera',
      inspectionDate: '2026-03-28 (Completed)',
      inspectedBy: 'Capt. Zhang Wei & Eng. Ahmed Omar (SGS Maritime Quality Survey)',
      supplierName: lot.supplier.name,
      cargoDescription: `${lot.containerSize} · ${lot.lotBreakdown || lot.title}`,
      grossWeightKg: 24800,
      totalCbm: lot.containerSize.includes('40') ? 68.2 : 33.1,
      checklist: [
        {
          item: 'Container Water-Tightness & Structural Light Leak Test',
          itemSo: 'Hubinta Biya-gelidda & Dillaaca Kunteenarka (Light Test)',
          standard: 'IICL-5 Marine Standard',
          status: 'PASSED',
          remarks: 'Zero daylight detected. Door rubber gaskets resilient & 100% airtight.',
        },
        {
          item: 'Pallet Strapping, Shrink-Wrap & Anti-Moisture Desiccant Packs',
          itemSo: 'Xiridda Baakadaha & Baakadaha Qallajiya Qoyaanka Badda',
          standard: 'ISO 2234 Stack Test',
          status: 'PASSED',
          remarks: '12x 1kg Super Dry Silica desiccant bags installed across 4 corners.',
        },
        {
          item: '100% Quantity Count vs Packing Manifest',
          itemSo: 'Tirinta Xaqiiqda ah ee Baakadaha vs Liiska Dhoofinta',
          standard: 'AQL 1.0 Strict Verification',
          status: 'VERIFIED',
          remarks: 'All carton serial numbers matched factory commercial packing list.',
        },
        {
          item: 'Safety & CE / CB / UL Electrical Compliance Standards',
          itemSo: 'Shahaadooyinka Badqabka Farsamo & CE / CB',
          standard: 'IEC 62109-1 / CE-EMC',
          status: 'PASSED',
          remarks: 'Voltage isolation and inverter grounding test completed with zero faults.',
        },
        {
          item: 'High-Security Bolt Seal Application & Serial Geotagging',
          itemSo: 'Gelinta Shaabada Bolt-ka SGS & Sawirka GPS-ka Dekedda',
          standard: 'ISO 17712 High Security',
          status: 'VERIFIED',
          remarks: 'Bolt seal locked in presence of terminal surveyor. Tamper-evident.',
        },
      ],
      sealCondition: 'INTACT & 100% LOCKED (ISO 17712 High Security Bolt)',
      conclusion: 'Approved for sea export voyage. Cargo conforms strictly to B2B consignee purchase specifications and Trade Assurance escrow release protocol.',
      conclusionSo: 'Waxaa loo oggolaaday dhoofinta badda. Alaabtu waxay 100% waafaqsan tahay heshiiskii iibka iyo shuruudaha dammaanadda Trade Assurance.',
    });
  };

  const openInspectionModalForOrder = (order: OrderTrackingRecord) => {
    setActiveInspectionCert({
      certificateNumber: `SGS-CONSIGN-${order.id}-PSI`,
      agency: 'SGS',
      title: `Consignment Quality & Seal Inspection: ${order.title}`,
      containerNumber: `${order.trackingNumber || 'MSCU-902148'}-7`,
      sealNumber: 'SGS-BOLT-882941 (ISO 17712)',
      vesselName: order.vesselName || 'MSC KALLIOPE',
      loadingPort: 'Ningbo / Jebel Ali Port',
      destinationPort: order.destinationPort,
      inspectionDate: '2026-03-30',
      inspectedBy: 'Senior Surveyor K. Larsson (SGS Maritime East Africa & Gulf)',
      supplierName: 'Trade Assurance Verified Supplier',
      cargoDescription: `${order.title} (${order.containerOrQty})`,
      grossWeightKg: 22400,
      totalCbm: 58.4,
      checklist: [
        {
          item: 'Exterior Carton Integrity & Barcode Traceability',
          itemSo: 'Badqabka Kartoonada Dibadda & Barcode-ka Raadraaca',
          standard: 'ISTA-1A Drop Tested',
          status: 'PASSED',
          remarks: 'No carton distortion or moisture damage identified during random sampling.',
        },
        {
          item: 'Factory Component Specification & Tolerance Verification',
          itemSo: 'Xaqiijinta Tilmaamaha Farsamo ee Warshadda',
          standard: 'ISO 9001:2015 Manufacturing Standard',
          status: 'PASSED',
          remarks: 'Batch test shows full conformity to buyer purchase order specification.',
        },
        {
          item: 'ISO 17712 High-Security Bolt Seal Inspection',
          itemSo: 'Shaabada Bolt Seal-ka Badqabka Sare ee SGS',
          standard: 'Customs-Trade Partnership Against Terrorism (C-TPAT)',
          status: 'VERIFIED',
          remarks: 'Seal registered with shipping line and matched Bill of Lading.',
        },
      ],
      sealCondition: 'SECURED & RECORDED IN NAVAL CARGO REGISTRY',
      conclusion: 'Verified. Consignment certified for destination port clearance and customs entry.',
      conclusionSo: 'Waa la hubiyay. Kunteenarkani wuxuu buuxiyay dhammaan shuruudaha looga baahan yahay kastamka iyo dhoofinta caalamiga ah.',
    });
  };

  const openInspectionModalForSupplier = (supplier: Supplier) => {
    setActiveInspectionCert({
      certificateNumber: `TUV-FACTORY-AUDIT-${supplier.id.toUpperCase()}`,
      agency: 'TÜV Rheinland',
      title: `On-Site Factory Audit & Quality Management Verification: ${supplier.name}`,
      containerNumber: 'N/A (Comprehensive Production Facility Audit)',
      sealNumber: 'AUDIT-PASSED-CLASS-A (Gold Manufacturing Seal)',
      vesselName: 'Direct Factory Export Line',
      loadingPort: supplier.location,
      destinationPort: 'East African Maritime Trade Corridor (Somalia / Djibouti / Kenya)',
      inspectionDate: '2026-02-15',
      inspectedBy: 'TÜV Rheinland Industrial Quality Assurance Team',
      supplierName: supplier.name,
      cargoDescription: `Verified Manufacturer of Commercial B2B Wholesale Goods (${supplier.cityCountry})`,
      grossWeightKg: 0,
      totalCbm: 0,
      checklist: [
        {
          item: 'Manufacturing Facility & Production Line Capacity',
          itemSo: 'Awoodda Soo Saarista ee Warshadda & Khadadka Farsamada',
          standard: 'ISO 9001 / ISO 14001',
          status: 'PASSED',
          remarks: 'Over 45,000 sqm automated cleanroom manufacturing facilities audited.',
        },
        {
          item: 'Quality Control (QC) In-Line Testing & Raw Material Lab',
          itemSo: 'Xarunta Baaritaanka Tayada & Qalabka Ceyriin (QC Lab)',
          standard: 'Six Sigma Tolerance (0.01%)',
          status: 'PASSED',
          remarks: '100% automated optical and electrical testing before container packaging.',
        },
        {
          item: 'Export Creditworthiness & Trade Assurance Escrow Adherence',
          itemSo: 'Aaminaadda Ganacsiga & Dhawrista Nidaamka Escrow-ga',
          standard: 'SuuqBaba Verified Gold Supplier',
          status: 'VERIFIED',
          remarks: `Over ${supplier.totalTransactionsUSD} successfully completed transactions with zero unresolved claims.`,
        },
      ],
      sealCondition: 'CERTIFIED EXPORT PARTNER (100% Escrow Supported)',
      conclusion: `Audit confirmed. ${supplier.name} is classified as a Tier-1 Verified Manufacturer eligible for SuuqBaba Trade Assurance guarantees.`,
      conclusionSo: `Baaritaankii warshadda waa guuleystay. ${supplier.name} waxay heshay darajada ugu sareysa ee soo saarista alaabta tayada leh.`,
    });
  };

  const submitCounterOffer = ({
    product,
    targetPriceUSD,
    quantity,
    port,
    paymentTerms,
    notes,
  }: {
    product: WholesaleProduct;
    targetPriceUSD: number;
    quantity: number;
    port: string;
    paymentTerms: string;
    notes?: string;
  }) => {
    const proposalText = `🏷️ [DALAB GORGORTAN QIIMO / OFFICIAL COUNTER-OFFER]
📦 Alaabta: ${product.title}
📊 Tirada: ${quantity} ${product.unit}
💰 Qiimaha la dalbaday: $${targetPriceUSD} / unit (Wadarta: $${(targetPriceUSD * quantity).toLocaleString()})
⚓ Dekedda: ${port}
💳 Nidaamka Lacagta: ${paymentTerms}${notes ? `\n📝 Qoraal Dheeraad ah: ${notes}` : ''}`;

    setChatSupplier(product.supplier);
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      supplierId: product.supplier.id,
      supplierName: product.supplier.name,
      sender: 'user',
      text: proposalText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setIsChatOpen(true);
    setCounterOfferProduct(null);

    showToast(
      language === 'so'
        ? `Gorgortankaagii qiimaha ee $${targetPriceUSD}/xabbad waxaa loo diray ${product.supplier.name}!`
        : `Your counter-offer of $${targetPriceUSD}/unit was submitted to ${product.supplier.name}!`
    );

    setTimeout(() => {
      const factoryReply: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        supplierId: product.supplier.id,
        supplierName: product.supplier.name,
        sender: 'supplier',
        text:
          language === 'so'
            ? `Waad salaaman tihiin! Waxaan aragnay gorgortankaaga qiimaha ee $${targetPriceUSD}/xabbad dalabkaaga ${quantity} ${product.unit}. Maadaama aad dalbanayso tiro mug weyn, warshadda maamulkeedu wuxuu aqbalay qiimahan! Fadlan fur dammaanadda Trade Assurance si aan u diyaarino kunteenarka.`
            : `Hello! We have reviewed your counter-offer of $${targetPriceUSD}/unit for ${quantity} ${product.unit}. Given the substantial container volume, our management accepts this target price! Please proceed to initiate Trade Assurance Escrow so we can lock production.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, factoryReply]);
    }, 1500);
  };

  return (
    <MarketplaceContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        worldLanguageCode: activeWorldLanguage.code,
        activeWorldLanguage,
        worldLanguages: WORLD_LANGUAGES,
        setWorldLanguage,
        currency,
        setCurrency,
        toggleUsdSos,
        currencyConfigs: CURRENCY_CONFIGS,
        formatPrice,
        convertFromUSD,
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        wholesaleProducts,
        auctionLots,
        rfqList,
        suppliers: suppliersList,
        suppliersList,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartTotalUSD,
        placeBid,
        proxyBids,
        setProxyMaxBid,
        submitRFQ,
        addNewWholesaleProduct,
        addNewAuctionLot,
        selectedProduct,
        setSelectedProduct,
        selectedAuction,
        setSelectedAuction,
        selectedSupplier,
        setSelectedSupplier,
        isCartOpen,
        setIsCartOpen,
        isRFQModalOpen,
        setIsRFQModalOpen,
        isCreateListingOpen,
        setIsCreateListingOpen,
        toastMessage,
        showToast,
        isChatOpen,
        setIsChatOpen,
        chatSupplier,
        setChatSupplier,
        chatMessages,
        sendChatMessage,
        ordersList,
        addOrderRecord,
        watchlistLots,
        savedProducts,
        toggleWatchlistLot,
        toggleSaveProduct,
        isLotWatched,
        isProductSaved,
        isSavedItemsOpen,
        setIsSavedItemsOpen,
        activeInspectionCert,
        setActiveInspectionCert,
        openInspectionModalForLot,
        openInspectionModalForOrder,
        openInspectionModalForSupplier,
        counterOfferProduct,
        setCounterOfferProduct,
        submitCounterOffer,
        // Auth & Multi-Role RBAC Security
        currentUser,
        setCurrentUser,
        isAuthenticated,
        registeredAccounts,
        ownerPasswordConfigured,
        emailDeliveryReady,
        emailProvider,
        ownerVerificationNotice,
        loginAsRole,
        loginWithEmail,
        setupOwnerPassword,
        sendLoginOtp,
        loginWithOtp,
        registerAccount,
        sendSignupVerificationCode,
        verifySignupAndRegister,
        sendResetOtp,
        resetAccountPassword,
        changeOwnerPassword,
        verify2FA,
        resendOwnerVerificationCode,
        pending2FAEmail,
        setPending2FAEmail,
        logout,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        securityLogs,
        addSecurityLog,
        adminSettings,
        updateAdminSettings,
        releaseEscrowOrder,
        refundEscrowOrder,
        approveProductListing,
        removeProductListing,
        toggleVerifySupplier,
        ownerAdminEmail: OWNER_ADMIN_EMAIL,
        // Business Governance & Platform Service Charge
        suspendCompanyBusiness,
        reinstateCompanyBusiness,
        isSupplierRegistrationOpen,
        setIsSupplierRegistrationOpen,
        registerNewCompany,
        approveCompanyVerification,
        rejectCompanyVerification,
        serviceChargeTransactions,
        totalCollectedServiceFeesUSD,
        // Payment Invoices & Custodial Pending Escrow
        paymentRequests,
        createPaymentRequest,
        payPaymentRequest,
        confirmReceiptAndReleaseEscrow,
        freezeEscrowForSupplier,
        isSecurePaymentModalOpen,
        setIsSecurePaymentModalOpen,
        paymentTargetInvoice,
        setPaymentTargetInvoice,
        openSecurePaymentForInvoice,
        // Verified Trust Score & Buyer Ratings
        supplierReviews,
        rateSupplier,
        getSupplierTrustScore,
        isRateSupplierModalOpen,
        setIsRateSupplierModalOpen,
        ratingTargetSupplier,
        setRatingTargetSupplier,
        ratingTargetOrderId,
        setRatingTargetOrderId,
        openRatingModalForSupplier,
        // 1-Click Company Governance & Termination
        closeCompanyAccount,
        // Buyer Escrow Release & SLA Expiry
        buyerApproveAndReleaseEscrow,
        // Disputes & Evidence Refund (Partial & Full)
        escrowDisputes,
        submitBuyerDispute,
        approveDisputeRefund,
        assignDisputeSurvey,
        addDisputeEvidence,
        rejectDispute,
        containerPools,
        reservePoolCbm,
        issueDigitalLC,
        tradeAlerts,
        toggleFollowCategory,
        updateTradeAlertConfig,
        markTradeAlertsRead,
        clearTradeAlertHistory,
        isTradeAlertModalOpen,
        setIsTradeAlertModalOpen,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = () => {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};
