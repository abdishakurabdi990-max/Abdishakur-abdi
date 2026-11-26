import React, { useState } from 'react';
import jsPDF from 'jspdf';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  X,
  ShieldCheck,
  Lock,
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  Smartphone,
  Download,
  ArrowRight,
  Globe,
  Wallet,
} from 'lucide-react';

type PaymentMethodKey =
  | 'paypal'
  | 'card'
  | 'digital_wallet'
  | 'wise_global'
  | 'swift'
  | 'lc'
  | 'mobile_money'
  | 'islamic_escrow';

function detectCardBrand(num: string): string {
  const digits = num.replace(/\D/g, '');
  if (/^5[1-5]/.test(digits) || /^2(2[2-9][1-9]|[3-6]\d{2}|7[01]\d|720)/.test(digits)) return 'Mastercard';
  if (/^4/.test(digits)) return 'Visa';
  if (/^3[47]/.test(digits)) return 'American Express';
  if (/^6(?:011|5)/.test(digits)) return 'Discover';
  if (/^62/.test(digits)) return 'UnionPay';
  return 'Mastercard / Visa / Amex';
}

export const SecurePaymentModal: React.FC = () => {
  const {
    language,
    formatPrice,
    isSecurePaymentModalOpen,
    setIsSecurePaymentModalOpen,
    paymentTargetInvoice,
    payPaymentRequest,
    currentUser,
  } = useMarketplace();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodKey>('paypal');

  // Form Details
  const [wireRef, setWireRef] = useState('');
  const [paypalEmail, setPaypalEmail] = useState(currentUser.email || '');
  const [walletProvider, setWalletProvider] = useState<'Apple Pay' | 'Google Pay'>('Apple Pay');
  const [walletEmail, setWalletEmail] = useState(currentUser.email || '');
  const [wiseChannel, setWiseChannel] = useState<'Wise Multi-Currency' | 'SEPA Instant (EUR)' | 'ACH / FedWire (USD)'>('Wise Multi-Currency');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState(currentUser.name || '');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [mobilePhone, setMobilePhone] = useState('');
  const [mobileNetwork, setMobileNetwork] = useState<'EVC Plus' | 'Zaad' | 'Sahal' | 'M-Pesa'>('EVC Plus');
  const [formError, setFormError] = useState<string | null>(null);

  // State
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [generatedVaultCode, setGeneratedVaultCode] = useState('');

  if (!isSecurePaymentModalOpen || !paymentTargetInvoice) return null;

  const totalUSD = paymentTargetInvoice.totalUSD;
  const consigneeName = paymentTargetInvoice.buyerCompany || paymentTargetInvoice.buyerName;
  const supplierName = paymentTargetInvoice.supplierName;
  const port = paymentTargetInvoice.destinationPort;
  const detectedBrand = detectCardBrand(cardNumber);

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (paymentMethod === 'paypal' && (!paypalEmail.trim() || !paypalEmail.includes('@'))) {
      setFormError(
        language === 'so'
          ? 'Fadlan geli email-kaaga saxda ah ee PayPal.'
          : 'Please enter a valid PayPal account email.'
      );
      return;
    }

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 13 || !cardHolder.trim() || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setFormError(
          language === 'so'
            ? 'Fadlan buuxi lambarka kaarka (Mastercard/Visa/Amex), magaca, taariikhda dhicitaanka, iyo CVV.'
            : 'Please complete card number, cardholder name, expiry (MM/YY), and CVV/CVC.'
        );
        return;
      }
    }

    if (paymentMethod === 'mobile_money' && !mobilePhone.trim()) {
      setFormError(
        language === 'so'
          ? 'Fadlan geli lambarka telefoonka Mobile Money.'
          : 'Please enter your mobile money phone number.'
      );
      return;
    }

    setIsProcessing(true);

    setTimeout(() => {
      let methodLabel = 'Central Bank SWIFT Wire (MT103 Escrow Custody)';
      let refCode = wireRef || `REF-${Math.floor(100000 + Math.random() * 900000)}`;

      if (paymentMethod === 'paypal') {
        methodLabel = `PayPal Global Buyer Escrow (${paypalEmail.trim()})`;
        refCode = wireRef || `PP-${Math.floor(10000000 + Math.random() * 90000000)}`;
      } else if (paymentMethod === 'card') {
        const last4 = cardNumber.replace(/\D/g, '').slice(-4) || 'XXXX';
        methodLabel = `${detectedBrand} •••• ${last4} (3D Secure 2.0 Global Escrow)`;
        refCode = `3DS-${Math.floor(100000 + Math.random() * 900000)}`;
      } else if (paymentMethod === 'digital_wallet') {
        methodLabel = `${walletProvider} Express Checkout (Tokenized Escrow)`;
        refCode = `${walletProvider === 'Apple Pay' ? 'APAY' : 'GPAY'}-${Math.floor(100000 + Math.random() * 900000)}`;
      } else if (paymentMethod === 'wise_global') {
        methodLabel = `${wiseChannel} (Global International Escrow)`;
      } else if (paymentMethod === 'lc') {
        methodLabel = 'Irrevocable Documentary Letter of Credit (L/C at Sight)';
      } else if (paymentMethod === 'mobile_money') {
        methodLabel = `Mobile Money (${mobileNetwork} Escrow Vault)`;
      } else if (paymentMethod === 'islamic_escrow') {
        methodLabel = 'Dubai Islamic Trade Custody (Emirates NBD Escrow)';
      }

      const res = payPaymentRequest(paymentTargetInvoice.id, methodLabel, {
        ref: refCode,
        port,
      });

      setGeneratedVaultCode(res.escrowVaultCode);
      setIsProcessing(false);
      setIsSuccess(true);
    }, 1200);
  };

  const downloadEscrowVaultReceiptPDF = () => {
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 14;

      // Dark Brand Header
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, pageWidth, 32, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(245, 158, 11); // amber-500
      doc.text('SuuqBaba', margin, 14);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(203, 213, 225);
      doc.text('CENTRAL BANK OF SOMALIA CUSTODIAL ESCROW REGISTRY', margin + 35, 14);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text('ESCROW PAYMENT CERTIFICATE', pageWidth - margin, 14, { align: 'right' });

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text(`Vault Code: ${generatedVaultCode || 'ESC-CB-2026-99214'}`, pageWidth - margin, 24, { align: 'right' });

      // Escrow Certificate Box
      let y = 42;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, y, pageWidth - margin * 2, 45, 2, 2, 'FD');

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('FUNDS HELD IN STRICT CUSTODIAL ESCROW (PENDING ARRIVAL)', margin + 4, y + 8);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(`Invoice / P/I Reference: ${paymentTargetInvoice.invoiceNumber}`, margin + 4, y + 16);
      doc.text(`Consignee / Importer: ${consigneeName} (${paymentTargetInvoice.buyerEmail})`, margin + 4, y + 23);
      doc.text(`Beneficiary Exporter: ${supplierName}`, margin + 4, y + 30);
      doc.text(`Port of Discharge: ${port}`, margin + 4, y + 37);

      // Amount
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(180, 83, 9);
      doc.text(`AMOUNT LOCKED: $${totalUSD.toLocaleString()} USD`, pageWidth - margin - 6, y + 18, { align: 'right' });

      doc.setFontSize(7.5);
      doc.setTextColor(5, 150, 105);
      doc.text('STATUS: PENDING SGS CARGO ARRIVAL', pageWidth - margin - 6, y + 26, { align: 'right' });

      // Security Terms
      y = 96;
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, pageWidth - margin * 2, 26, 'F');

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('CUSTODY LAW & RELEASE CONDITIONS:', margin + 4, y + 6);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(71, 85, 105);
      doc.text(
        '1. Funds cannot be withdrawn or claimed by the supplier until cargo reaches Somalia destination port.',
        margin + 4,
        y + 12
      );
      doc.text(
        '2. Release requires verified SGS container bolt seal inspection and buyer electronic acceptance signature.',
        margin + 4,
        y + 18
      );
      doc.text(
        '3. Super Admin Abdishakur Abdi retains sovereign judicial authority to refund consignee in case of fraud.',
        margin + 4,
        y + 24
      );

      doc.save(`SuuqBaba_Escrow_Certificate_${generatedVaultCode || '2026'}.pdf`);
    } catch (err) {
      console.error(err);
    }
  };

  const closeAndReset = () => {
    setIsSecurePaymentModalOpen(false);
    setIsSuccess(false);
    setIsProcessing(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4.5 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-between border-b border-amber-500/30 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 text-slate-950 flex items-center justify-center font-black shadow-md shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black text-white">
                  {language === 'so'
                    ? 'Bixinta Lacagta ee Dammaanadda (Central Bank Escrow Payment)'
                    : 'Global Secure Trade Escrow Payment'}
                </h3>
                <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full uppercase tracking-wider hidden sm:inline">
                  TLS 1.3 256-bit
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {language === 'so'
                  ? 'Lacagtu waxay ku jiraysaa khasnadda dammaanadda (Pending Escrow) ilaa alaabtu dekedda ka soo gaarto.'
                  : 'Funds remain held in Central Bank custodial escrow until container arrival & SGS seal verification.'}
              </p>
            </div>
          </div>
          <button
            onClick={closeAndReset}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {isSuccess ? (
            /* Success State */
            <div className="text-center py-6 space-y-4 animate-in fade-in">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">
                  {language === 'so' ? 'Lacag-bixintu Way Guuleysatay' : 'Payment Custody Locked'}
                </span>
                <h3 className="text-xl font-black text-slate-900">
                  {language === 'so'
                    ? 'Lacagta Waxaa Lagu Xanibay Khasnadda Dammaanadda (Pending Escrow)'
                    : 'Funds Secured in Central Bank Escrow Vault'}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {language === 'so'
                    ? `Lacagta dhan $${totalUSD.toLocaleString()} USD waxay ku jirtaa xaaladda PENDING ESCROW. Warshadda (${supplierName}) MA QAADAN KARTO lacagtan ilaa kunteenarku ka soo gaaro ${port} oo aad adigu xaqiijiso qabashada alaabta!`
                    : `Your payment of $${totalUSD.toLocaleString()} USD is locked in custodial escrow. The seller cannot withdraw these funds until the cargo arrives at ${port} and you confirm delivery.`}
                </p>
              </div>

              {/* Escrow Certificate Badge */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 max-w-md mx-auto text-left text-xs space-y-2">
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <span className="text-slate-500">Vault Escrow Reference:</span>
                  <span className="font-mono font-bold text-amber-600">{generatedVaultCode}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <span className="text-slate-500">Beneficiary Supplier:</span>
                  <span className="font-bold text-slate-900">{supplierName}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <span className="text-slate-500">Destination Port:</span>
                  <span className="font-bold text-slate-900">{port}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Escrow Security Custodian:</span>
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Central Bank of Somalia Escrow
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={downloadEscrowVaultReceiptPDF}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition-all w-full sm:w-auto justify-center"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  <span>{language === 'so' ? 'Daji Shahaadada Escrow-ga (PDF)' : 'Download Escrow Receipt (PDF)'}</span>
                </button>
                <button
                  type="button"
                  onClick={closeAndReset}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-sm transition-all w-full sm:w-auto justify-center"
                >
                  {language === 'so' ? 'La Soco Xamuulka (Track Shipment)' : 'Close & Track Consignment'}
                </button>
              </div>
            </div>
          ) : (
            /* Payment Selection Form */
            <form onSubmit={handleProcessPayment} className="space-y-5">
              {/* Consignment Quick Summary */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                    {paymentTargetInvoice.invoiceNumber} · {paymentTargetInvoice.incoterm}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm">{paymentTargetInvoice.itemTitle}</h4>
                  <p className="text-slate-500 text-[11px]">
                    {paymentTargetInvoice.containerOrQty} · To: <strong className="text-slate-800">{port}</strong>
                  </p>
                </div>
                <div className="sm:text-right shrink-0">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    {language === 'so' ? 'Wadarta Lacagta (CIF)' : 'Total Due (CIF)'}
                  </span>
                  <span className="text-xl font-black text-amber-600 tabular-nums">
                    {formatPrice(totalUSD)}
                  </span>
                </div>
              </div>

              {/* Crucial Escrow Protection Guarantee Banner */}
              <div className="p-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h5 className="font-bold text-emerald-950 text-xs uppercase tracking-wide">
                    {language === 'so'
                      ? 'Dammaanadda Badqabka Lacagta ee Central Bank Escrow'
                      : 'Custodial Escrow Protection Guarantee'}
                  </h5>
                  <p className="text-[11px] text-emerald-800 leading-relaxed">
                    {language === 'so'
                      ? 'Lacagtu kuma dhacayso akoonka warshadda. Waxay ku xanibnaanaysaa Khasnadda Dammaanadda (PENDING ESCROW) ilaa aad adigu fasaxdo marka alaabtu kuu timaado ama uu dhaco waqtiga heshiiska (14 maalmood). Haddii ay cillad ama xatooyo timaado, 100% lacagtaada waa laguu celinayaa marka laga reebo 2.5% khidmadda adeegga ee Suuqa.'
                      : 'Funds remain locked in Pending Escrow Custody until you approve delivery acceptance or the 14-day agreed SLA expires. In case of dispute with verified evidence, 100% of funds are refunded except the 2.5% platform transaction fee.'}
                  </p>
                </div>
              </div>

              {/* Global Payment Methods Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 block">
                  {language === 'so'
                    ? 'Dooro Nidaamka Lacag-bixinta Caalamiga ah (PayPal, Mastercard, Visa, iwm):'
                    : 'Select Global Payment Method (PayPal, Mastercard, Visa, Wallets & Bank):'}
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('paypal'); setFormError(null); }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'paypal'
                        ? 'border-blue-600 bg-blue-50 text-blue-950 ring-2 ring-blue-500/30 font-bold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Globe className="w-4 h-4 mb-1 text-blue-600" />
                    <div className="text-xs font-extrabold">PayPal</div>
                    <div className="text-[10px] text-slate-500">Global Express</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('card'); setFormError(null); }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-amber-500 bg-amber-50/80 text-amber-950 ring-2 ring-amber-400/40 font-bold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 mb-1 text-emerald-600" />
                    <div className="text-xs font-extrabold">Mastercard / Visa</div>
                    <div className="text-[10px] text-slate-500">Amex · UnionPay</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('digital_wallet'); setFormError(null); }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'digital_wallet'
                        ? 'border-slate-900 bg-slate-100 text-slate-950 ring-2 ring-slate-400/40 font-bold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Wallet className="w-4 h-4 mb-1 text-slate-800" />
                    <div className="text-xs font-extrabold">Apple / Google Pay</div>
                    <div className="text-[10px] text-slate-500">1-Tap Wallet</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('wise_global'); setFormError(null); }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'wise_global'
                        ? 'border-teal-600 bg-teal-50 text-teal-950 ring-2 ring-teal-500/30 font-bold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Landmark className="w-4 h-4 mb-1 text-teal-600" />
                    <div className="text-xs font-extrabold">Wise / SEPA / ACH</div>
                    <div className="text-[10px] text-slate-500">Global Bank Pay</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('swift'); setFormError(null); }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'swift'
                        ? 'border-amber-500 bg-amber-50/70 text-amber-950 ring-2 ring-amber-400/40 font-bold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Landmark className="w-4 h-4 mb-1 text-amber-600" />
                    <div className="text-xs font-bold">SWIFT MT103</div>
                    <div className="text-[10px] text-slate-500">Wire Transfer</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('lc'); setFormError(null); }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'lc'
                        ? 'border-amber-500 bg-amber-50/70 text-amber-950 ring-2 ring-amber-400/40 font-bold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Building2 className="w-4 h-4 mb-1 text-indigo-600" />
                    <div className="text-xs font-bold">Letter of Credit</div>
                    <div className="text-[10px] text-slate-500">L/C at Sight</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('mobile_money'); setFormError(null); }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'mobile_money'
                        ? 'border-amber-500 bg-amber-50/70 text-amber-950 ring-2 ring-amber-400/40 font-bold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 mb-1 text-cyan-600" />
                    <div className="text-xs font-bold">EVC / Zaad / M-Pesa</div>
                    <div className="text-[10px] text-slate-500">Mobile Money</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('islamic_escrow'); setFormError(null); }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'islamic_escrow'
                        ? 'border-amber-500 bg-amber-50/70 text-amber-950 ring-2 ring-amber-400/40 font-bold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Lock className="w-4 h-4 mb-1 text-purple-600" />
                    <div className="text-xs font-bold">Islamic Escrow</div>
                    <div className="text-[10px] text-slate-500">Dubai / UAE Trust</div>
                  </button>
                </div>
              </div>

              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}

              {/* Dynamic Method Form Body */}
              {paymentMethod === 'paypal' && (
                <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-200 space-y-3 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-blue-200">
                    <span className="font-extrabold text-blue-950">PayPal Global Buyer Protection & Escrow</span>
                    <span className="text-[10px] font-bold text-blue-700 bg-white px-2 py-0.5 rounded border border-blue-200">
                      Instant Worldwide USD / EUR / GBP
                    </span>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      {language === 'so' ? 'Email-ka Akoonkaaga PayPal *' : 'PayPal Account Email *'}
                    </label>
                    <input
                      type="email"
                      required
                      value={paypalEmail}
                      onChange={(e) => setPaypalEmail(e.target.value)}
                      placeholder="buyer@company.com"
                      className="w-full px-3 py-2 bg-white border border-blue-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <p className="text-[11px] text-blue-900">
                    {language === 'so'
                      ? 'Lacagta PayPal waxaa si ammaan ah loogu xareynayaa dammaanadda Escrow ilaa alaabtu kaa soo gaarto.'
                      : 'Authorize via PayPal Express; funds remain protected in SuuqBaba Escrow until shipment delivery.'}
                  </p>
                </div>
              )}

              {paymentMethod === 'digital_wallet' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="flex gap-2">
                    {(['Apple Pay', 'Google Pay'] as const).map((prov) => (
                      <button
                        key={prov}
                        type="button"
                        onClick={() => setWalletProvider(prov)}
                        className={`flex-1 py-2 rounded-xl font-bold text-xs border transition-all cursor-pointer ${
                          walletProvider === prov
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {prov}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      {language === 'so' ? 'Email-ka Jeebka (Apple / Google Account):' : 'Wallet Receipt Email:'}
                    </label>
                    <input
                      type="email"
                      value={walletEmail}
                      onChange={(e) => setWalletEmail(e.target.value)}
                      placeholder="name@icloud.com / name@gmail.com"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'wise_global' && (
                <div className="p-4 bg-teal-50/50 rounded-2xl border border-teal-200 space-y-3 text-xs">
                  <div className="flex flex-wrap gap-2">
                    {(['Wise Multi-Currency', 'SEPA Instant (EUR)', 'ACH / FedWire (USD)'] as const).map((chan) => (
                      <button
                        key={chan}
                        type="button"
                        onClick={() => setWiseChannel(chan)}
                        className={`px-3 py-1.5 rounded-lg font-bold text-[11px] border transition-all cursor-pointer ${
                          wiseChannel === chan
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {chan}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      {language === 'so' ? 'Tixraaca Wareejinta (Optional Transfer Reference):' : 'Transfer Reference (Optional):'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. WISE-2026-99812"
                      value={wireRef}
                      onChange={(e) => setWireRef(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-teal-500"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'swift' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="font-bold text-slate-900">
                      {language === 'so' ? 'Faahfaahinta Akoonka SWIFT ee Khasnadda Escrow-ga' : 'Escrow Vault SWIFT Wire Coordinates'}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      SWIFT Verified
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 block">Bank Name:</span>
                      <strong className="text-slate-800">Central Bank of Somalia (CBS)</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">SWIFT / BIC:</span>
                      <strong className="font-mono text-slate-800">CBSOSO22MOG</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">IBAN / Custody Acct:</span>
                      <strong className="font-mono text-slate-800">SO88CBS00000000992140</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Account Title:</span>
                      <strong className="text-slate-800">SuuqBaba Trade Assurance Escrow</strong>
                    </div>
                  </div>
                  <div className="space-y-1 pt-1">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      {language === 'so' ? 'Tixraaca Wareejinta Bangiga (MT103 Reference No):' : 'Bank Wire MT103 Reference No:'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. CBS-MOG-WIRE-88912"
                      value={wireRef}
                      onChange={(e) => setWireRef(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'lc' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="font-bold text-slate-900">
                      {language === 'so' ? 'Waraaqda Dammaanadda Bangiga (L/C at Sight)' : 'Documentary Letter of Credit Structure'}
                    </span>
                    <span className="text-[10px] font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      UCP 600 Compliant
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {language === 'so'
                      ? 'Bangigaaga wuxuu soo saarayaa L/C aan laga noqon karin oo ku xiran shahaadada tayada iyo imaatinka dekedda.'
                      : 'Your bank issues an Irrevocable L/C payable at sight against verified inspection & shipment clearance.'}
                  </p>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      {language === 'so' ? 'Lambarka L/C-ga Bangiga:' : 'Issuing Bank L/C Reference:'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. LC-INTL-2026-99120"
                      value={wireRef}
                      onChange={(e) => setWireRef(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                    <span className="font-bold text-slate-900">
                      {language === 'so' ? 'Kaarka Caalamiga ah (Mastercard / Visa / Amex)' : 'Global Card Checkout (3D Secure 2.0)'}
                    </span>
                    <span className="text-[10px] font-extrabold text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-200">
                      {detectedBrand}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      {language === 'so' ? 'Magaca ku qoran Kaarka *' : 'Cardholder Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Full Name on Card"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      {language === 'so' ? 'Lambarka Kaarka (Mastercard / Visa / Amex) *' : 'Card Number *'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={23}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="5412 7500 0000 0000"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-700 block">
                        {language === 'so' ? 'Dhicitaanka (MM/YY) *' : 'Expiry (MM/YY) *'}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="08/29"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-700 block">CVV / CVC *</label>
                      <input
                        type="password"
                        required
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="•••"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'mobile_money' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="grid grid-cols-4 gap-2">
                    {(['EVC Plus', 'Zaad', 'Sahal', 'M-Pesa'] as const).map((net) => (
                      <button
                        key={net}
                        type="button"
                        onClick={() => setMobileNetwork(net)}
                        className={`py-1.5 rounded-lg font-bold text-xs border transition-all cursor-pointer ${
                          mobileNetwork === net
                            ? 'bg-cyan-600 text-white border-cyan-700'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {net}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      {language === 'so' ? 'Lambarka Taleefanka Mobile Money *' : 'Mobile Money Phone Number *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={mobilePhone}
                      onChange={(e) => setMobilePhone(e.target.value)}
                      placeholder="+252 61 ... / +254 ..."
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500">
                    {language === 'so'
                      ? 'Waxaa taleefankaaga looga diri doonaa fariin dammaanad ah oo aad ku xaqiijinayso bixinta.'
                      : 'An authorization prompt will be sent to your mobile wallet to confirm escrow custody.'}
                  </p>
                </div>
              )}

              {paymentMethod === 'islamic_escrow' && (
                <div className="p-4 bg-purple-50/60 rounded-2xl border border-purple-200 space-y-2 text-xs">
                  <div className="flex justify-between items-center pb-1 border-b border-purple-200">
                    <span className="font-bold text-purple-950">Dubai Islamic Bank (DIB) / Emirates NBD</span>
                    <span className="text-[10px] font-mono text-purple-700 bg-purple-100 px-2 py-0.5 rounded">
                      UAE Escrow Law No. 8
                    </span>
                  </div>
                  <p className="text-[11px] text-purple-900 leading-relaxed">
                    Account: <strong>SuuqBaba JAFZA Escrow Trust Ltd</strong> · IBAN: <strong>AE290240000001099214001</strong> · Funds held in UAE Central Bank regulated trade escrow.
                  </p>
                </div>
              )}

              {/* Submit CTA Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider rounded-2xl shadow-xl flex items-center justify-center gap-2 transition-all hover:scale-[1.01] disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>{language === 'so' ? 'Waxaa lagu xirayaa Khasnadda Dammaanadda...' : 'Locking Funds in Central Bank Escrow...'}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-slate-950" />
                      <span>
                        {language === 'so'
                          ? `Ku Xaree $${totalUSD.toLocaleString()} USD Khasnadda Dammaanadda (Pending Escrow)`
                          : `Secure $${totalUSD.toLocaleString()} USD in Pending Escrow Vault`}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-950" />
                    </>
                  )}
                </button>
                <div className="text-center mt-2">
                  <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                    <Lock className="w-3 h-3 text-emerald-600" />
                    <span>256-bit Bank Grade Encryption · Protected by Central Bank Escrow Protocol</span>
                  </span>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
