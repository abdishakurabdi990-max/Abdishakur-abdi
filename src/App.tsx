import React, { useEffect, useState } from 'react';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { applyWorldDomTranslation } from './utils/worldDomTranslator';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { Hero } from './components/Hero';
import { WholesaleCatalog } from './components/WholesaleCatalog';
import { AuctionHall } from './components/AuctionHall';
import { RFQSection } from './components/RFQSection';
import { SuppliersView } from './components/SuppliersView';
import { TradeAssurance } from './components/TradeAssurance';
import { FreightCalculator } from './components/FreightCalculator';
import { MaritimeCommandCenter } from './components/MaritimeCommandCenter';
import { GlobalEdgeSuite } from './components/GlobalEdgeSuite';
import { OrdersTracker } from './components/OrdersTracker';
import { BuyerPortal } from './components/buyer/BuyerPortal';
import { SupplierPortal } from './components/supplier/SupplierPortal';
import { AdminPortal } from './components/admin/AdminPortal';
import { LiveSupplierChat } from './components/LiveSupplierChat';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AuctionDetailModal } from './components/AuctionDetailModal';
import { SupplierModal } from './components/SupplierModal';
import { CreateListingModal } from './components/CreateListingModal';
import { CartDrawer } from './components/CartDrawer';
import { RFQModal } from './components/RFQModal';
import { AuthModal } from './components/auth/AuthModal';
import { InspectionCertificateModal } from './components/InspectionCertificateModal';
import { CounterOfferModal } from './components/CounterOfferModal';
import { SavedItemsModal } from './components/SavedItemsModal';
import { RateSupplierModal } from './components/RateSupplierModal';
import { SupplierRegistrationModal } from './components/supplier/SupplierRegistrationModal';
import { SecurePaymentModal } from './components/payment/SecurePaymentModal';
import { TradeAlertModal } from './components/TradeAlertModal';
import { Footer } from './components/Footer';
import {
  Gavel,
  Boxes,
  FileSpreadsheet,
  Building2,
  Sparkles,
  ShieldCheck,
  Ship,
  Package,
  Compass,
  Globe,
  ChevronDown,
  LayoutGrid,
} from 'lucide-react';

const MarketplaceContent: React.FC = () => {
  const {
    language,
    activeTab,
    setActiveTab,
    selectedProduct,
    setSelectedProduct,
    selectedAuction,
    setSelectedAuction,
    selectedSupplier,
    setSelectedSupplier,
    toastMessage,
    activeInspectionCert,
    setActiveInspectionCert,
    counterOfferProduct,
    setCounterOfferProduct,
    isSavedItemsOpen,
    setIsSavedItemsOpen,
    currentUser,
    isAuthenticated,
    ownerAdminEmail,
    worldLanguageCode,
  } = useMarketplace();

  const [isServicesDropdownOpen, setIsServicesDropdownOpen] = useState(false);

  useEffect(() => {
    const rootEl = document.getElementById('root');
    applyWorldDomTranslation(rootEl, worldLanguageCode);

    if (worldLanguageCode === 'en' || worldLanguageCode === 'so' || !rootEl) {
      return;
    }

    let rafId: number | null = null;
    const observer = new MutationObserver(() => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        applyWorldDomTranslation(rootEl, worldLanguageCode);
      });
    });

    observer.observe(rootEl, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [worldLanguageCode]);

  const isOwnerAdmin =
    isAuthenticated &&
    currentUser.role === 'admin' &&
    currentUser.email.toLowerCase() === ownerAdminEmail.toLowerCase();

  // Protect Admin Portal route if non-admin lands there
  useEffect(() => {
    if (activeTab === 'admin-portal' && !isOwnerAdmin) {
      setActiveTab('wholesale');
    }
  }, [activeTab, isOwnerAdmin, setActiveTab]);

  const isLogisticsServiceActive =
    activeTab === 'freight-calculator' ||
    activeTab === 'maritime-command' ||
    activeTab === 'global-advantage';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-amber-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-amber-500/40 flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 max-w-md">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-xs font-semibold leading-snug">{toastMessage}</span>
        </div>
      )}

      {/* Clean Sticky Header with Menu & Categories */}
      <Header />

      {/* Search Bar & Hero on Public Storefront */}
      {activeTab !== 'admin-portal' && (
        <>
          <SearchBar />
          {activeTab === 'wholesale' && <Hero />}
        </>
      )}

      {/* Main Content Area */}
      <main
        id="marketplace-content"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10"
      >
        {/* Clean Focused Storefront Bar */}
        {activeTab !== 'admin-portal' && (
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
              <button
                type="button"
                onClick={() => setActiveTab('wholesale')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'wholesale'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <Boxes className="w-4 h-4" />
                <span>{language === 'so' ? 'Alaabta Jumlada' : 'Wholesale Catalog'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('auctions')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'auctions'
                    ? 'bg-slate-950 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <Gavel className="w-4 h-4 text-amber-400" />
                <span>{language === 'so' ? 'Hoolka Xaraashka' : 'Live Auctions'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('suppliers')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'suppliers'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>{language === 'so' ? 'Warshadaha La Hubiyay' : 'Verified Suppliers'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('rfq')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'rfq'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>{language === 'so' ? 'Codsiyada RFQ' : 'RFQ Quotes'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'orders'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>{language === 'so' ? 'Kunteenarradayda (B/L)' : 'Shipments & B/L'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('trade-assurance')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'trade-assurance'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{language === 'so' ? 'Dammaanadda (Escrow)' : 'Trade Assurance'}</span>
              </button>

              {/* Grouped Logistics & Finance Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsServicesDropdownOpen((prev) => !prev)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    isLogisticsServiceActive
                      ? 'bg-slate-900 text-amber-400 shadow-xs'
                      : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>{language === 'so' ? 'Xamuulka & Adeegyada' : 'Shipping & Finance'}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {isServicesDropdownOpen && (
                  <div
                    className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-60 bg-white rounded-xl shadow-xl border border-slate-200 p-1.5 z-40"
                    onMouseLeave={() => setIsServicesDropdownOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('freight-calculator');
                        setIsServicesDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                    >
                      <Ship className="w-4 h-4 text-amber-500" />
                      <span>{language === 'so' ? 'Xisaabiyaha Xamuulka' : 'Freight Calculator'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('maritime-command');
                        setIsServicesDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                    >
                      <Compass className="w-4 h-4 text-sky-600" />
                      <span>{language === 'so' ? 'Khariidadda Dekedaha' : 'Port & Corridor Map'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('global-advantage');
                        setIsServicesDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                    >
                      <Globe className="w-4 h-4 text-emerald-600" />
                      <span>{language === 'so' ? 'e-LC & Wadaag Pools' : 'e-LC & Wadaag Pools'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Authenticated Owner Admin Return Link inside Admin Mode */}
        {activeTab === 'admin-portal' && isOwnerAdmin && (
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <span className="text-xs font-bold text-slate-500">
              {language === 'so' ? 'Maamulka Guud ee SuuqBaba' : 'SuuqBaba Platform Administration'}
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('wholesale')}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              {language === 'so' ? '← Ku Noqo Suuqa' : '← Back to Public Marketplace'}
            </button>
          </div>
        )}

        {/* Tab Views */}
        {activeTab === 'wholesale' && (
          <div className="space-y-12">
            <WholesaleCatalog />

            {/* Auction Callout Card */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                  {language === 'so' ? 'Kunteenarro Toos u Socda' : 'Live Container Lots Now Open'}
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  {language === 'so'
                    ? 'Ma doonaysaa inaad ka qaybgasho xaraashka kunteenarrada?'
                    : 'Looking for bulk liquidation container lots?'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                  {language === 'so'
                    ? 'Xaraashyada hadda tooska u socda waxay leeyihiin dhimis gaaraysa ilaa 53% marka la barbardhigo qiimaha suuqa caadiga ah.'
                    : 'Surplus factory inventories sold in whole container units with transparent live bidding and verified port inspection.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('auctions')}
                className="px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-colors whitespace-nowrap flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <Gavel className="w-4 h-4" />
                <span>{language === 'so' ? 'U Gudub Hoolka Xaraashka' : 'Enter Auction Room'}</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'auctions' && <AuctionHall />}
        {activeTab === 'trade-assurance' && <TradeAssurance />}
        {activeTab === 'freight-calculator' && <FreightCalculator />}
        {activeTab === 'maritime-command' && <MaritimeCommandCenter />}
        {activeTab === 'global-advantage' && <GlobalEdgeSuite />}
        {activeTab === 'orders' && <OrdersTracker />}
        {activeTab === 'rfq' && <RFQSection />}
        {activeTab === 'suppliers' && <SuppliersView />}

        {/* Dedicated Portals */}
        {activeTab === 'buyer-portal' && <BuyerPortal />}
        {activeTab === 'supplier-portal' && <SupplierPortal />}
        {activeTab === 'admin-portal' && isOwnerAdmin && <AdminPortal />}
      </main>

      {/* Modals & Drawers */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {selectedAuction && (
        <AuctionDetailModal
          lot={selectedAuction}
          onClose={() => setSelectedAuction(null)}
        />
      )}

      {selectedSupplier && (
        <SupplierModal
          supplier={selectedSupplier}
          onClose={() => setSelectedSupplier(null)}
        />
      )}

      {activeInspectionCert && (
        <InspectionCertificateModal
          data={activeInspectionCert}
          onClose={() => setActiveInspectionCert(null)}
        />
      )}

      {counterOfferProduct && (
        <CounterOfferModal
          product={counterOfferProduct}
          onClose={() => setCounterOfferProduct(null)}
        />
      )}

      {isSavedItemsOpen && (
        <SavedItemsModal
          onClose={() => setIsSavedItemsOpen(false)}
        />
      )}

      <AuthModal />
      <CreateListingModal />
      <RFQModal />
      <CartDrawer />
      <LiveSupplierChat />
      <RateSupplierModal />
      <SupplierRegistrationModal />
      <SecurePaymentModal />
      <TradeAlertModal />

      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <MarketplaceProvider>
      <MarketplaceContent />
    </MarketplaceProvider>
  );
}
