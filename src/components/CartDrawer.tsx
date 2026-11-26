import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ProformaInvoiceData } from '../types';
import { ProformaInvoiceModal } from './ProformaInvoiceModal';
import {
  X,
  Trash2,
  Package,
  ShieldCheck,
  CreditCard,
  FileText,
  Truck,
  CheckCircle2,
  Printer,
  Layers,
  ArrowRight,
} from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const {
    language,
    formatPrice,
    cart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    isCartOpen,
    setIsCartOpen,
    showToast,
    addOrderRecord,
    setActiveTab,
  } = useMarketplace();

  const [paymentMethod, setPaymentMethod] = useState<'paypal' | 'card' | 'wallet' | 'evc' | 'bank' | 'lc'>('paypal');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paypalEmail, setPaypalEmail] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [walletType, setWalletType] = useState<'Apple Pay' | 'Google Pay'>('Apple Pay');
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState('');
  const [showPIModal, setShowPIModal] = useState(false);

  if (!isCartOpen) return null;

  const subtotalUSD = cart.reduce((acc, item) => acc + item.totalUSD, 0);
  const freightUSD = cart.reduce((acc, item) => acc + (item.isSample ? 25 : item.quantity * 3.5), 0);
  const grandTotalUSD = subtotalUSD + freightUSD;

  const getPaymentLabel = () => {
    switch (paymentMethod) {
      case 'paypal':
        return `PayPal (${paypalEmail || 'Express Escrow'})`;
      case 'card':
        return `Mastercard / Visa / Amex (•••${cardNumber.replace(/\D/g, '').slice(-4) || '3DS'})`;
      case 'wallet':
        return `${walletType} Global Checkout`;
      case 'evc':
        return `Mobile Money (${phoneNumber || 'EVC / Zaad / Sahal'})`;
      case 'bank':
        return 'Wise / SWIFT Bank Wire';
      default:
        return 'Letter of Credit (L/C Escrow)';
    }
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (paymentMethod === 'paypal' && (!paypalEmail.trim() || !paypalEmail.includes('@'))) {
      showToast(language === 'so' ? 'Fadlan geli email-kaaga PayPal.' : 'Please enter your PayPal email.');
      return;
    }
    if (paymentMethod === 'card' && (cardNumber.replace(/\D/g, '').length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3)) {
      showToast(
        language === 'so'
          ? 'Fadlan buuxi lambarka Mastercard/Visa, expiry, iyo CVV.'
          : 'Please complete your card number, expiry, and CVV.'
      );
      return;
    }
    const orderId = `SO-${Math.floor(100000 + Math.random() * 900000)}`;
    setConfirmedOrderId(orderId);

    // Add to real order tracking
    addOrderRecord({
      id: orderId,
      orderType: 'Wholesale',
      title: cart[0]?.product.title || 'Wholesale Commercial Consignment',
      containerOrQty: cart.length > 1 ? `${cart.length} nooc oo alaab ah` : `${cart[0].quantity} xabbo (${cart[0].destinationPort})`,
      totalUSD: grandTotalUSD,
      destinationPort: cart[0]?.destinationPort || 'Dekedda Weyn ee Muqdisho',
      date: 'Hadda (Just now)',
      status: 'Payment Escrowed',
      progressPercent: 20,
      trackingNumber: `SB-SO-${Math.floor(100000 + Math.random() * 900000)}`,
      vesselName: 'Allocating Vessel (Trade Assurance)',
    });

    setOrderConfirmed(true);
    showToast(
      language === 'so'
        ? `Dalabkaaga #${orderId} (${getPaymentLabel()}) si guul leh ayaa loo diiwaangeliyay!`
        : `Order #${orderId} placed via ${getPaymentLabel()} with Trade Assurance!`
    );
  };

  const currentPIData: ProformaInvoiceData = {
    piNumber: `PI-${confirmedOrderId || 'DRAFT'}`,
    date: new Date().toISOString().slice(0, 10),
    validUntil: '30 Days from Issue',
    sellerName: cart[0]?.product.supplier.name || 'Al-Khaleej Energy & Global Trading Hub',
    sellerAddress: cart[0]?.product.supplier.location || 'Jebel Ali Free Zone, Dubai, UAE',
    sellerTaxId: 'AE-TRN-90214891-B2B',
    buyerName: paypalEmail || phoneNumber || 'Global Wholesale Merchant',
    buyerCompany: 'SuuqBaba Global Buyer Account',
    buyerPort: cart[0]?.destinationPort || 'Dekedda Weyn ee Muqdisho',
    incoterm: `CIF ${cart[0]?.destinationPort || 'Global Port'}`,
    hsCode: '8504.40',
    paymentTerms: `${getPaymentLabel()} with 100% SuuqBaba Trade Assurance Escrow`,
    items: cart.map((c) => ({
      description: `${c.product.title} ${c.isSample ? '(Verified Sample)' : ''}`,
      quantity: c.quantity,
      unit: c.isSample ? 'sample' : c.product.unit || 'pcs',
      unitPriceUSD: c.unitPriceUSD,
      totalUSD: c.totalUSD,
      cbm: Math.max(0.5, Number(((c.quantity * 0.08)).toFixed(1))),
      grossWeightKg: Math.max(5, c.quantity * 2.5),
    })),
    oceanFreightUSD: freightUSD,
    marineInsuranceUSD: 150,
    totalAmountUSD: grandTotalUSD + 150,
    escrowSwiftCode: 'SCBLSO22MOG',
    escrowIban: 'SO88SCBL0000009921488102',
  };

  const handleFinish = () => {
    clearCart();
    setOrderConfirmed(false);
    setIsCartOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-lg h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              {language === 'so' ? 'Dalabaadka Jumlada & Xaraashka' : 'Bulk Sourcing Order & Inquiries'}
            </h3>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderConfirmed ? (
          /* Order Confirmation View */
          <div className="flex-1 p-6 flex flex-col justify-between overflow-y-auto space-y-6">
            <div className="space-y-4 text-center pt-6">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {language === 'so' ? 'Dalabkaagu Wuu Guuleystay!' : 'Order Confirmed & Escrowed!'}
                </h3>
                <div className="text-xs font-mono font-bold text-amber-600 mt-1">
                  {language === 'so' ? 'Lambarka Dalabka:' : 'Order ID:'} #{confirmedOrderId}
                </div>
              </div>
              <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                {language === 'so'
                  ? 'Waxaa laguu diyaarinayaa kunteenarka iyo dhoofinta dekedda aad dooratay. Warshadda ayaa ku soo gaarsiin doonta warbixinta baakaynta 24 saac gudahood.'
                  : 'Your bulk order is backed by Trade Assurance. The manufacturer will confirm port dispatch and container inspection clearance within 24 hours.'}
              </p>

              {/* Receipt / Proforma summary box */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left text-xs space-y-2">
                <div className="flex justify-between font-bold text-slate-900 pb-2 border-b border-slate-200">
                  <span>Pro-forma Invoice Summary</span>
                  <span className="text-amber-600 tabular-nums">{formatPrice(grandTotalUSD)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>{language === 'so' ? 'Habka Bixinta' : 'Payment Method'}:</span>
                  <span className="font-semibold text-slate-800">{getPaymentLabel()}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>{language === 'so' ? 'Dammaanadda' : 'Protection'}:</span>
                  <span className="font-semibold text-emerald-600">Trade Assurance 100%</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-200">
              <button
                onClick={() => setShowPIModal(true)}
                className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <FileText className="w-4 h-4" />
                <span>{language === 'so' ? 'Eeg & Daji Proforma Invoice (P/I)' : 'View & Download Proforma Invoice (P/I)'}</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('orders');
                  setIsCartOpen(false);
                }}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Truck className="w-4 h-4 text-slate-600" />
                <span>{language === 'so' ? 'La Soco Kunteenarka (Track B/L)' : 'Track Consignment & B/L'}</span>
              </button>
              <button
                onClick={handleFinish}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors"
              >
                {language === 'so' ? 'Ku Noqo Suuqa' : 'Return to Marketplace'}
              </button>
            </div>
          </div>
        ) : (
          /* Normal Cart List & Checkout */
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <Package className="w-14 h-14 text-slate-300" />
                <h4 className="font-bold text-slate-800 text-sm">
                  {language === 'so' ? 'Wali wax alaab ah ma aadan dooran' : 'Your bulk order is empty'}
                </h4>
                <p className="text-xs text-slate-500 max-w-xs">
                  {language === 'so'
                    ? 'Dooro alaabta aad rabto xaddiga jumlada (MOQ) ama ka qaybgal xaraashka kunteenarrada.'
                    : 'Select products meeting minimum order quantity (MOQ) or bid in live container auctions.'}
                </p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {cart.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.product.image}
                          alt={item.product.title}
                          className="w-12 h-12 object-cover rounded-lg border border-slate-200 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <h5 className="font-bold text-slate-900 line-clamp-1">
                            {language === 'so' ? item.product.titleSo : item.product.title}
                          </h5>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <span className="font-semibold text-amber-700">
                              {item.isSample
                                ? language === 'so'
                                  ? 'Tijaabo (1 pc)'
                                  : 'Sample (1 pc)'
                                : `${item.quantity} ${language === 'so' ? item.product.unitSo : item.product.unit}`}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{item.destinationPort}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => removeFromCart(idx)}
                        className="text-slate-400 hover:text-red-600 p-1 transition-colors"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                      <div className="text-slate-500 text-[11px]">
                        {formatPrice(item.unitPriceUSD)} × {item.quantity}
                      </div>
                      <div className="font-bold text-slate-900 tabular-nums">
                        {formatPrice(item.totalUSD)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {cart.length > 0 && (
              <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 space-y-4">
                {/* Price Breakdown */}
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>{language === 'so' ? 'Wadarta Alaabta (FOB)' : 'FOB Merchandise Subtotal'}:</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{formatPrice(subtotalUSD)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{language === 'so' ? 'Qiyaasta Xamuulka Badda' : 'Estimated Sea Freight'}:</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{formatPrice(freightUSD)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                    <span>{language === 'so' ? 'Wadarta Guud' : 'Grand Total'}:</span>
                    <span className="text-amber-600 font-extrabold tabular-nums text-base">
                      {formatPrice(grandTotalUSD)}
                    </span>
                  </div>
                </div>

                {/* Payment Selection */}
                <form onSubmit={handleCheckout} className="space-y-3">
                  <label className="text-xs font-bold text-slate-700 block">
                    {language === 'so' ? 'Habka Bixinta Lacagta Caalamiga ah:' : 'Global Payment Method:'}
                  </label>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('paypal')}
                      className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                        paymentMethod === 'paypal'
                          ? 'border-blue-600 bg-blue-50 text-blue-950 font-bold ring-1 ring-blue-600'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <div className="font-bold">PayPal</div>
                      <div className="text-[10px] text-slate-500">Global Express</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                        paymentMethod === 'card'
                          ? 'border-amber-500 bg-amber-50 text-slate-950 font-bold ring-1 ring-amber-500'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <div className="font-bold">Mastercard / Visa</div>
                      <div className="text-[10px] text-slate-500">Amex · 3D Secure</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('wallet')}
                      className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                        paymentMethod === 'wallet'
                          ? 'border-slate-900 bg-slate-100 text-slate-950 font-bold ring-1 ring-slate-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <div className="font-bold">Apple / GPay</div>
                      <div className="text-[10px] text-slate-500">Digital Wallet</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('evc')}
                      className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                        paymentMethod === 'evc'
                          ? 'border-amber-500 bg-amber-50 text-slate-950 font-bold ring-1 ring-amber-500'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <div className="font-bold">EVC / Zaad</div>
                      <div className="text-[10px] text-slate-500">Mobile Money</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('bank')}
                      className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                        paymentMethod === 'bank'
                          ? 'border-amber-500 bg-amber-50 text-slate-950 font-bold ring-1 ring-amber-500'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <div className="font-bold">Wise / SWIFT</div>
                      <div className="text-[10px] text-slate-500">Bank Wire</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('lc')}
                      className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                        paymentMethod === 'lc'
                          ? 'border-amber-500 bg-amber-50 text-slate-950 font-bold ring-1 ring-amber-500'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <div className="font-bold">L/C Escrow</div>
                      <div className="text-[10px] text-slate-500">Letter of Credit</div>
                    </button>
                  </div>

                  {paymentMethod === 'paypal' && (
                    <input
                      type="email"
                      required
                      placeholder={language === 'so' ? 'Geli email-kaaga PayPal (tusaale@gmail.com)' : 'Enter your PayPal email address'}
                      value={paypalEmail}
                      onChange={(e) => setPaypalEmail(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-blue-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  )}

                  {paymentMethod === 'card' && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        required
                        maxLength={23}
                        placeholder={language === 'so' ? 'Lambarka Kaarka (Mastercard / Visa / Amex)' : 'Card Number (Mastercard / Visa / Amex)'}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:outline-none focus:border-amber-500"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          maxLength={5}
                          placeholder="MM/YY"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                        <input
                          type="password"
                          required
                          maxLength={4}
                          placeholder="CVV"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'wallet' && (
                    <div className="flex gap-2">
                      {(['Apple Pay', 'Google Pay'] as const).map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setWalletType(w)}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                            walletType === w
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-300'
                          }`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  )}

                  {paymentMethod === 'evc' && (
                    <input
                      type="tel"
                      required
                      placeholder={language === 'so' ? 'Gali lambarka EVC / Zaad (+252...)' : 'Enter Mobile Number (+252...)'}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  )}

                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-700">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>
                      {language === 'so'
                        ? 'Lacagtaada waxaa lagu haynayaa Trade Assurance Escrow ilaa aad kunteenarka ka hubiso.'
                        : 'Your funds are held in Trade Assurance escrow until port delivery inspection.'}
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow transition-colors"
                  >
                    {language === 'so' ? 'Xaqiiji Dalabka & Heshiiska' : 'Confirm Order & Trade Agreement'}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Proforma Invoice Modal */}
      {showPIModal && (
        <ProformaInvoiceModal
          data={currentPIData}
          onClose={() => setShowPIModal(false)}
        />
      )}
    </div>
  );
};
