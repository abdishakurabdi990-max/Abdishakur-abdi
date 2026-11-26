export type Language = 'so' | 'en';

export type Currency =
  | 'USD'
  | 'SOS'
  | 'AED'
  | 'SAR'
  | 'QAR'
  | 'KES'
  | 'ETB'
  | 'DJF'
  | 'TRY'
  | 'CNY'
  | 'EUR'
  | 'GBP'
  | 'JPY'
  | 'INR'
  | 'CAD'
  | 'AUD'
  | 'CHF'
  | 'EGP'
  | 'ZAR'
  | 'SGD'
  | 'MYR'
  | 'BRL';

export type ActiveTab =
  | 'wholesale'
  | 'auctions'
  | 'rfq'
  | 'suppliers'
  | 'trade-assurance'
  | 'freight-calculator'
  | 'maritime-command'
  | 'global-advantage'
  | 'orders'
  | 'buyer-portal'
  | 'supplier-portal'
  | 'admin-portal';

export interface CurrencyConfig {
  code: Currency;
  nameEn: string;
  nameSo: string;
  symbol: string;
  rateAgainstUSD: number;
  region: string;
  flag: string;
}

export interface PriceTier {
  minQty: number;
  maxQty?: number;
  priceUSD: number;
}

export interface SupplierRatingReview {
  id: string;
  supplierId: string;
  buyerName: string;
  buyerCompany: string;
  buyerEmail?: string;
  orderId?: string;
  date: string;
  speedScore: number; // 1 to 5
  qualityScore: number; // 1 to 5
  communicationScore: number; // 1 to 5
  overallScore: number; // Calculated average
  comment?: string;
  verifiedPurchase: boolean;
}

export interface VerifiedTrustScoreSummary {
  overallAverage: number; // e.g. 4.95
  speedAverage: number; // e.g. 4.9
  qualityAverage: number; // e.g. 5.0
  communicationAverage: number; // e.g. 4.9
  totalRatingsCount: number; // e.g. 148
  recommendationPercent: number; // e.g. 99
  trustTier: 'Diamond Trust' | 'Gold Trust' | 'Silver Trust';
}

export interface Supplier {
  id: string;
  name: string;
  location: string;
  cityCountry: string;
  verified: boolean;
  isGold: boolean;
  yearsActive: number;
  responseRate: string;
  tradeAssurance: boolean;
  rating: number;
  totalTransactionsUSD: string;
  inspectionPassed: boolean;
  status?: 'active' | 'suspended' | 'blacklisted' | 'closed';
  suspensionReason?: string;
  suspendedAt?: string;
  accountClosedAt?: string;
  accountClosedReason?: string;
  serviceChargeRate?: number;
  totalServiceFeesPaidUSD?: number;
  businessLicenseNo?: string;
  taxIdentificationNo?: string;
  registeredAt?: string;
  contactEmail?: string;
  trustScore?: VerifiedTrustScoreSummary;
  reviewsCount?: number;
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
  blacklistedReasonCategory?: 'theft_fraud' | 'broken_seal' | 'fee_evasion' | 'counterfeit' | 'other';
  verificationStatus?: 'pending_review' | 'verified' | 'rejected';
  verificationSubmittedTo?: string;
  verificationDocuments?: UploadedVerificationDoc[];
}

export interface UploadedVerificationDoc {
  id: string;
  docType: 'trade_license' | 'owner_id' | 'bank_reference' | 'tax_clearance';
  label: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl?: string;
  uploadedAt: string;
}

export interface CompanyRegistrationFormInput {
  name: string;
  category: string;
  location: string;
  cityCountry: string;
  businessLicenseNo: string;
  taxIdentificationNo: string;
  representativeName: string;
  contactEmail: string;
  phone: string;
  website?: string;
  exportPorts: string[];
  somaliaDischargePorts: string[];
  moqDescription: string;
  sgsInspectionAgreed: boolean;
  platformFeeAgreed: boolean;
  documentsAttached?: string[];
  ownerFullName: string;
  ownerNationalIdOrPassport: string;
  ownerIdDocumentName?: string;
  tradeLicenseDocumentName?: string;
  bankReferenceDocumentName?: string;
}

export interface PaymentRequest {
  id: string;
  invoiceNumber: string;
  orderId?: string;
  supplierId: string;
  supplierName: string;
  supplierCountry?: string;
  buyerName: string;
  buyerCompany: string;
  buyerEmail: string;
  buyerPhone?: string;
  itemTitle: string;
  containerOrQty: string;
  totalUSD: number;
  totalAmountUSD?: number;
  platformFeeUSD?: number;
  netSupplierAmountUSD?: number;
  destinationPort: string;
  incoterm: string;
  status: 'issued' | 'pending_escrow' | 'goods_in_transit' | 'arrived_at_port' | 'released_to_supplier' | 'disputed' | 'refunded' | 'partially_refunded';
  paymentMethod?: string;
  paymentReference?: string;
  escrowVaultCode?: string;
  sgsCertificateNumber?: string;
  paidAt?: string;
  releasedAt?: string;
  createdAt: string;
  escrowFrozen?: boolean;
  escrowFreezeReason?: string;
  notes?: string;
  agreedDeliveryDays?: number;
  agreedReleaseDeadline?: string;
  escrowReleaseDeadline?: string;
  buyerConfirmedReceipt?: boolean;
  buyerConfirmedAt?: string;
  disputeId?: string;
  disputeStatus?: 'none' | 'pending' | 'refunded' | 'partially_refunded' | 'rejected';
  refundedAmountUSD?: number;
  retainedFeeUSD?: number;
}

export interface WholesaleProduct {
  id: string;
  title: string;
  titleSo: string;
  category: string;
  categorySo: string;
  image: string;
  description: string;
  descriptionSo: string;
  moq: number; // Minimum Order Quantity
  unit: string;
  unitSo: string;
  priceTiers: PriceTier[];
  samplePriceUSD: number;
  supplier: Supplier;
  inStockQty: number;
  leadTimeDays: number;
  portOptions: string[];
  specs: { label: string; labelSo: string; value: string }[];
}

export interface BidRecord {
  id: string;
  bidder: string;
  amountUSD: number;
  timestamp: string;
  location: string;
  isUser?: boolean;
}

export interface AuctionLot {
  id: string;
  title: string;
  titleSo: string;
  category: string;
  categorySo: string;
  image: string;
  description: string;
  descriptionSo: string;
  lotBreakdown: string;
  lotBreakdownSo: string;
  containerSize: string; // e.g. "40ft Container (HQ)" | "20ft Container" | "Master Pallet Lot"
  startingBidUSD: number;
  currentBidUSD: number;
  reservePriceUSD: number;
  minBidIncrementUSD: number;
  estimatedRetailValueUSD: number;
  totalBids: number;
  status: 'live' | 'upcoming' | 'ended';
  secondsRemaining: number;
  endTime: string;
  supplier: Supplier;
  currentHighBidder: string;
  bidsHistory: BidRecord[];
  locationPort: string;
  inspectionCertificate: string;
  manifestItems: { item: string; qty: string; condition: string }[];
}

export interface CartItem {
  product: WholesaleProduct;
  quantity: number;
  unitPriceUSD: number;
  totalUSD: number;
  destinationPort: string;
  isSample?: boolean;
}

export interface RFQItem {
  id: string;
  buyerName: string;
  buyerCompany: string;
  productRequested: string;
  quantity: number;
  targetPricePerUnitUSD: number;
  destinationPort: string;
  submittedAt: string;
  quotesReceived: number;
  status: 'Open' | 'Under Review' | 'Quotes Ready';
  notes: string;
}

export interface ChatMessage {
  id: string;
  supplierId: string;
  supplierName: string;
  sender: 'user' | 'supplier';
  text: string;
  timestamp: string;
}

export interface OrderTrackingRecord {
  id: string;
  orderType: 'Wholesale' | 'Auction Lot';
  title: string;
  containerOrQty: string;
  totalUSD: number;
  destinationPort: string;
  date: string;
  status: 'Payment Escrowed' | 'Inspection Passed (SGS)' | 'Vessel at Sea' | 'Arrived at Port' | 'Delivered' | 'disputed' | 'refunded' | 'partially_refunded';
  progressPercent: number;
  trackingNumber: string;
  vesselName: string;
  supplierId?: string;
  escrowFrozen?: boolean;
  escrowFreezeReason?: string;
  escrowVaultCode?: string;
  buyerConfirmedReceipt?: boolean;
  buyerConfirmedAt?: string;
  agreedReleaseDeadline?: string;
  escrowReleaseDeadline?: string;
  disputeId?: string;
  disputeStatus?: 'none' | 'pending' | 'refunded' | 'partially_refunded' | 'rejected';
  refundedAmountUSD?: number;
  retainedFeeUSD?: number;
}

export interface ProformaInvoiceData {
  piNumber: string;
  date: string;
  validUntil: string;
  sellerName: string;
  sellerAddress: string;
  sellerTaxId: string;
  buyerName: string;
  buyerCompany: string;
  buyerPort: string;
  incoterm: string;
  hsCode: string;
  paymentTerms: string;
  items: {
    description: string;
    quantity: number;
    unit: string;
    unitPriceUSD: number;
    totalUSD: number;
    cbm: number;
    grossWeightKg: number;
  }[];
  oceanFreightUSD: number;
  marineInsuranceUSD: number;
  totalAmountUSD: number;
  escrowSwiftCode: string;
  escrowIban: string;
}

export interface DisputeEvidenceItem {
  id: string;
  type: 'photo' | 'video' | 'document';
  name: string;
  mimeType: string;
  sizeBytes?: number;
  durationSeconds?: number;
  url: string;
  caption?: string;
  uploadedAt: string;
}

export interface EscrowDispute {
  id: string;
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
  evidenceDocuments: string[];
  evidenceMedia?: DisputeEvidenceItem[];
  status: 'Pending Review' | 'Inspection Survey Assigned' | 'Refund Approved' | 'Rejected';
  createdAt: string;
  resolvedAt?: string;
  refundType?: 'full' | 'partial';
  feeDeducted?: boolean;
  retainedTransactionFeeUSD?: number;
  refundedToBuyerUSD?: number;
  remainingReleasedToSupplierUSD?: number;
  resolutionNotes?: string;
}

export interface FactoryQuote {
  id: string;
  rfqId: string;
  supplierId: string;
  supplierName: string;
  supplierLocation: string;
  unitPriceUSD: number;
  moq: number;
  leadTimeDays: number;
  incoterm: string;
  message: string;
  messageSo: string;
  rating: number;
}

export interface InspectionCertificateData {
  certificateNumber: string;
  agency: 'SGS' | 'Bureau Veritas' | 'TÜV Rheinland' | 'CCIC';
  title: string;
  containerNumber: string;
  sealNumber: string;
  vesselName: string;
  loadingPort: string;
  destinationPort: string;
  inspectionDate: string;
  inspectedBy: string;
  supplierName: string;
  cargoDescription: string;
  grossWeightKg: number;
  totalCbm: number;
  checklist: {
    item: string;
    itemSo: string;
    standard: string;
    status: 'PASSED' | 'VERIFIED';
    remarks: string;
  }[];
  sealCondition: string;
  conclusion: string;
  conclusionSo: string;
}

export type UserRole = 'buyer' | 'supplier' | 'admin';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyName: string;
  phone: string;
  isVerified: boolean;
  avatar?: string;
  twoFactorEnabled: boolean;
  lastLogin: string;
  kycDocument?: string;
  taxNumber?: string;
  balanceUSD: number;
  cityCountry?: string;
  primaryPort?: string;
  licenseNumber?: string;
  kycTier?: 'Standard' | 'Verified KYC' | 'Enterprise Gold';
}

export interface RegisteredAccountRecord {
  user: UserAccount;
  password: string;
  createdAt: string;
}

export interface RegisterAccountInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: 'buyer' | 'supplier';
  companyName?: string;
  cityCountry?: string;
  primaryPort?: string;
  taxNumber?: string;
  licenseNumber?: string;
  ownerNationalIdOrPassport?: string;
  ownerIdDocumentName?: string;
  tradeLicenseDocumentName?: string;
  bankReferenceDocumentName?: string;
  verificationDocuments?: UploadedVerificationDoc[];
  enableTwoFactor?: boolean;
}

export interface SecurityAuditLog {
  id: string;
  timestamp: string;
  event:
    | 'LOGIN_SUCCESS'
    | 'LOGIN_FAILURE'
    | '2FA_VERIFIED'
    | 'ACCOUNT_REGISTERED'
    | 'PASSWORD_RESET'
    | 'COMPANY_VERIFICATION_APPROVED'
    | 'COMPANY_VERIFICATION_REJECTED'
    | 'ESCROW_RELEASE'
    | 'ESCROW_REFUND'
    | 'ROLE_SWITCH'
    | 'PRODUCT_APPROVED'
    | 'AUCTION_MODERATED'
    | 'SECURITY_ALERT'
    | 'COMPANY_SUSPENDED'
    | 'COMPANY_REINSTATED'
    | 'COMPANY_CLOSED'
    | 'SERVICE_CHARGE_COLLECTED'
    | 'COMPANY_REGISTERED'
    | 'TRUST_RATING_SUBMITTED'
    | 'ESCROW_PAYMENT_PENDING'
    | 'ESCROW_FROZEN_FRAUD'
    | 'COMPANY_FRAUD_BLACKLIST'
    | 'GOODS_RECEIPT_CONFIRMED'
    | 'DISPUTE_SUBMITTED'
    | 'EVIDENCE_UPLOADED'
    | 'DISPUTE_REFUND_APPROVED'
    | 'DISPUTE_REJECTED'
    | 'POOL_SLOT_RESERVED'
    | 'ELC_ISSUED';
  severity: 'low' | 'medium' | 'high' | 'critical';
  userEmail: string;
  ipAddress: string;
  deviceInfo: string;
  details: string;
  detailsSo: string;
}

export interface ServiceChargeTransaction {
  id: string;
  date: string;
  orderId: string;
  companyName: string;
  transactionAmountUSD: number;
  ratePercent: number;
  chargeAmountUSD: number;
  status: 'Collected in Vault' | 'Pending Escrow Settlement';
}

export interface AdminSettings {
  adminEmail: string;
  platformFeePercent: number;
  autoApproveVerifiedSuppliers: boolean;
  requireInspectionBeforeEscrowRelease: boolean;
  securityLockoutThreshold: number;
  twoFactorMandatoryForAdmin: boolean;
  totalPlatformServiceRevenueUSD: number;
  autoFreezeOnDispute: boolean;
}

export interface ContainerPool {
  id: string;
  code: string;
  routeTitle: string;
  originPort: string;
  destinationPort: string;
  departureDate: string;
  containerSize: '40ft HQ';
  totalCbm: number;
  reservedCbm: number;
  ratePerCbmUSD: number;
  standardLclPerCbmUSD: number;
  merchantsCount: number;
  status: 'Filling Now' | 'Closing Soon' | 'Sealed & Sailing';
  categoryFocus: string;
  yourReservedCbm?: number;
}

export interface TradeAlertHistoryItem {
  id: string;
  productId: string;
  productTitle: string;
  category: string;
  unitPriceUSD: number;
  supplierName: string;
  triggeredAt: string;
  read: boolean;
}

export interface TradeAlertConfig {
  enabled: boolean;
  followedCategories: string[];
  maxPricePerUnitUSD?: number;
  triggeredHistory: TradeAlertHistoryItem[];
}

