import React, { useEffect, useRef, useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { MARKETPLACE_CATEGORIES } from '../data/categories';
import {
  ShoppingBag,
  Bookmark,
  ShieldCheck,
  User,
  ChevronDown,
  ChevronRight,
  LogOut,
  Building2,
  KeyRound,
  BookOpen,
  Bell,
  Menu,
  X,
  LayoutGrid,
  Gavel,
  Boxes,
  FileSpreadsheet,
  Package,
  Ship,
  Compass,
  Globe,
  Lock,
} from 'lucide-react';
import { CurrencySwitcher } from './CurrencySwitcher';
import { LanguageSwitcher } from './LanguageSwitcher';
import { UserRole } from '../types';
import { downloadUserGuidePDF } from '../utils/generateUserGuidePDF';

export const Header: React.FC = () => {
  const {
    language,
    activeTab,
    setActiveTab,
    selectedCategory,
    setSelectedCategory,
    setSearchQuery,
    wholesaleProducts,
    cart,
    setIsCartOpen,
    watchlistLots,
    savedProducts,
    setIsSavedItemsOpen,
    currentUser,
    isAuthenticated,
    setIsAuthModalOpen,
    setAuthModalMode,
    logout,
    ownerAdminEmail,
    setIsSupplierRegistrationOpen,
    showToast,
    tradeAlerts,
    setIsTradeAlertModalOpen,
  } = useMarketplace();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const megaMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const totalSavedCount = watchlistLots.length + savedProducts.length;
  const unreadTradeAlertCount = tradeAlerts.triggeredHistory.filter((item) => !item.read).length;
  const followedAlertCount = tradeAlerts.followedCategories.length;
  const isOwnerAdmin =
    isAuthenticated &&
    currentUser.role === 'admin' &&
    currentUser.email.toLowerCase() === ownerAdminEmail.toLowerCase();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (megaMenuRef.current && !megaMenuRef.current.contains(e.target as Node)) {
        setIsMegaMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const scrollToMarketplace = () => {
    window.setTimeout(() => {
      document.getElementById('marketplace-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSelectCategory = (categoryId: string, subKeyword?: string) => {
    setSelectedCategory(categoryId);
    setSearchQuery(subKeyword || '');
    setActiveTab('wholesale');
    setIsMegaMenuOpen(false);
    setIsMobileMenuOpen(false);
    scrollToMarketplace();
  };

  const handleNavigateTab = (tab: Parameters<typeof setActiveTab>[0]) => {
    setActiveTab(tab);
    setIsMegaMenuOpen(false);
    setIsMobileMenuOpen(false);
    scrollToMarketplace();
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return {
          label: language === 'so' ? 'Maamulaha' : 'Admin',
          bg: 'bg-amber-100 text-amber-950 border-amber-300',
        };
      case 'supplier':
        return {
          label: language === 'so' ? 'Shirkad' : 'Supplier',
          bg: 'bg-blue-50 text-blue-900 border-blue-200',
        };
      default:
        return {
          label: language === 'so' ? 'Macmiil' : 'Buyer',
          bg: 'bg-emerald-50 text-emerald-900 border-emerald-200',
        };
    }
  };

  const badge = getRoleBadge(currentUser.role);

  const handleOpenGuidePDF = () => {
    const guideRole = isAuthenticated
      ? currentUser.role === 'supplier'
        ? 'supplier'
        : currentUser.role === 'admin'
        ? 'admin'
        : 'buyer'
      : 'all';

    downloadUserGuidePDF({
      language,
      authorEmail: ownerAdminEmail,
      role: guideRole,
      userName: isAuthenticated ? currentUser.companyName || currentUser.name : undefined,
    });
    showToast(
      language === 'so'
        ? 'Buugga Hagaha Isticmaalka (PDF) waa la soo dejiyay!'
        : 'User Operating Guide (PDF) downloaded!'
    );
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left Zone: Mobile Hamburger + Brand + Categories Mega-Menu */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 -ml-1 text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            aria-label={language === 'so' ? 'Fur Menu-ga' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
              setActiveTab('wholesale');
            }}
            className="text-xl font-bold tracking-tight text-slate-950 flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <span className="text-amber-500 font-black">Suuq</span>
            <span className="text-slate-900">Baba</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded">
              B2B
            </span>
          </button>

          {/* Interactive Categories & Global Menu Dropdown */}
          <div className="relative hidden lg:block" ref={megaMenuRef}>
            <button
              type="button"
              onClick={() => setIsMegaMenuOpen((prev) => !prev)}
              className={`ml-2 px-3 py-2 rounded-xl text-xs font-bold border transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                isMegaMenuOpen
                  ? 'bg-slate-900 text-amber-400 border-slate-900'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
              }`}
              aria-expanded={isMegaMenuOpen}
            >
              <LayoutGrid className="w-4 h-4 text-amber-500" />
              <span>{language === 'so' ? 'Menu & Qeybaha' : 'Menu & Categories'}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isMegaMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isMegaMenuOpen && (
              <div className="absolute left-0 mt-2.5 w-[760px] max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150 grid grid-cols-12">
                {/* Left 8 cols: Product Categories + Subcategories */}
                <div className="col-span-8 p-5 border-r border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      {language === 'so' ? 'Qeybaha Alaabta Jumlada' : 'Wholesale Categories'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectCategory('All')}
                      className="text-xs font-bold text-amber-600 hover:text-amber-700 cursor-pointer"
                    >
                      {language === 'so' ? 'Daawo Dhammaan →' : 'View All Products →'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {MARKETPLACE_CATEGORIES.map((cat) => {
                      const count = wholesaleProducts.filter((p) => p.category === cat.id).length;
                      const isActive = selectedCategory === cat.id && activeTab === 'wholesale';
                      return (
                        <div
                          key={cat.id}
                          className={`p-2.5 rounded-xl border transition-all ${
                            isActive
                              ? 'bg-amber-50/70 border-amber-300'
                              : 'bg-slate-50/60 border-slate-100 hover:border-amber-200 hover:bg-white'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectCategory(cat.id)}
                            className="w-full text-left flex items-center justify-between gap-2 cursor-pointer group"
                          >
                            <span className="text-xs font-bold text-slate-900 group-hover:text-amber-600 truncate">
                              {language === 'so' ? cat.labelSo : cat.labelEn}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 tabular-nums shrink-0">
                              {count}
                            </span>
                          </button>

                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {cat.subcategories.slice(0, 2).map((sub) => (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => handleSelectCategory(cat.id, sub.keyword)}
                                className="text-[10px] text-slate-500 hover:text-slate-900 hover:underline cursor-pointer"
                              >
                                {language === 'so' ? sub.labelSo : sub.labelEn}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right 4 cols: Marketplace Sections & Portals */}
                <div className="col-span-4 bg-slate-50 p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                      {language === 'so' ? 'Adeegyada & Qeybaha' : 'Platform Menu'}
                    </div>

                    {[
                      {
                        tab: 'auctions' as const,
                        icon: Gavel,
                        labelEn: 'Live Container Auctions',
                        labelSo: 'Xaraashka Kunteenarrada',
                      },
                      {
                        tab: 'suppliers' as const,
                        icon: Building2,
                        labelEn: 'Verified Suppliers',
                        labelSo: 'Warshadaha La Hubiyay',
                      },
                      {
                        tab: 'rfq' as const,
                        icon: FileSpreadsheet,
                        labelEn: 'Request Quotations (RFQ)',
                        labelSo: 'Codsiyada Qiimaha (RFQ)',
                      },
                      {
                        tab: 'orders' as const,
                        icon: Package,
                        labelEn: 'Shipments & B/L Tracker',
                        labelSo: 'Kunteenarrada & B/L',
                      },
                      {
                        tab: 'freight-calculator' as const,
                        icon: Ship,
                        labelEn: 'Ocean Freight Calculator',
                        labelSo: 'Xisaabiyaha Xamuulka',
                      },
                      {
                        tab: 'maritime-command' as const,
                        icon: Compass,
                        labelEn: 'Port & Corridor Tracker',
                        labelSo: 'Dekedaha & Maraakiibta',
                      },
                      {
                        tab: 'global-advantage' as const,
                        icon: Globe,
                        labelEn: 'e-LC & Wadaag Pools',
                        labelSo: 'e-LC & Wadaag Pools',
                      },
                      {
                        tab: 'trade-assurance' as const,
                        icon: ShieldCheck,
                        labelEn: 'Trade Assurance Escrow',
                        labelSo: 'Dammaanadda Escrow',
                      },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.tab}
                          type="button"
                          onClick={() => handleNavigateTab(item.tab)}
                          className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                            activeTab === item.tab
                              ? 'bg-amber-500 text-slate-950 font-bold'
                              : 'text-slate-700 hover:bg-white hover:text-slate-950'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{language === 'so' ? item.labelSo : item.labelEn}</span>
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-slate-200 space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsMegaMenuOpen(false);
                        setIsSupplierRegistrationOpen(true);
                      }}
                      className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{language === 'so' ? 'Diiwaangeli Shirkad' : 'Sell / Register Company'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center Zone: Focused Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold text-slate-600">
          <button
            type="button"
            onClick={() => handleNavigateTab('wholesale')}
            className={`whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'wholesale' ? 'text-amber-600 font-bold' : 'hover:text-slate-950'
            }`}
          >
            {language === 'so' ? 'Alaabta Jumlada' : 'Wholesale'}
          </button>

          <button
            type="button"
            onClick={() => handleNavigateTab('auctions')}
            className={`whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'auctions' ? 'text-amber-600 font-bold' : 'hover:text-slate-950'
            }`}
          >
            {language === 'so' ? 'Xaraashka' : 'Live Auctions'}
          </button>

          <button
            type="button"
            onClick={() => handleNavigateTab('suppliers')}
            className={`whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'suppliers' ? 'text-amber-600 font-bold' : 'hover:text-slate-950'
            }`}
          >
            {language === 'so' ? 'Warshadaha' : 'Suppliers'}
          </button>

          <button
            type="button"
            onClick={() => handleNavigateTab('trade-assurance')}
            className={`whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'trade-assurance' ? 'text-amber-600 font-bold' : 'hover:text-slate-950'
            }`}
          >
            {language === 'so' ? 'Dammaanadda' : 'Trade Assurance'}
          </button>

          {isAuthenticated && (
            <>
              <div className="h-4 w-px bg-slate-200" />
              <button
                type="button"
                onClick={() =>
                  handleNavigateTab(
                    currentUser.role === 'supplier'
                      ? 'supplier-portal'
                      : isOwnerAdmin
                      ? 'admin-portal'
                      : 'buyer-portal'
                  )
                }
                className={`whitespace-nowrap px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'buyer-portal' || activeTab === 'supplier-portal' || activeTab === 'admin-portal'
                    ? 'bg-slate-900 text-amber-400 border-slate-900'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {currentUser.role === 'supplier'
                  ? language === 'so'
                    ? 'Khadka Shirkadda'
                    : 'Supplier Portal'
                  : isOwnerAdmin
                  ? language === 'so'
                    ? 'Maamulka Guud'
                    : 'Admin Console'
                  : language === 'so'
                  ? 'Khadka Macmiilka'
                  : 'Buyer Portal'}
              </button>
            </>
          )}
        </nav>

        {/* Right Zone: Essential Utilities & Auth */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenGuidePDF}
            className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            title={language === 'so' ? 'Soo deji Buugga Hagaha (PDF)' : 'Download User Operating Guide (PDF)'}
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-600" />
            <span>{language === 'so' ? 'Buugga PDF' : 'User Guide'}</span>
          </button>

          <LanguageSwitcher />
          <CurrencySwitcher />

          {/* Trade Alerts */}
          <button
            type="button"
            onClick={() => setIsTradeAlertModalOpen(true)}
            className="relative p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title={language === 'so' ? 'Ogeysiisyada Ganacsiga' : 'Trade Alerts'}
            aria-label={language === 'so' ? 'Ogeysiisyada Ganacsiga' : 'Trade Alerts'}
          >
            <Bell className={`w-4 h-4 ${tradeAlerts.enabled ? 'text-amber-600' : 'text-slate-400'}`} />
            {unreadTradeAlertCount > 0 ? (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                {unreadTradeAlertCount}
              </span>
            ) : tradeAlerts.enabled && followedAlertCount > 0 ? (
              <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                {followedAlertCount}
              </span>
            ) : null}
          </button>

          {/* Watchlist */}
          <button
            type="button"
            onClick={() => setIsSavedItemsOpen(true)}
            className="relative hidden sm:inline-flex p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title={language === 'so' ? 'Kaydka Alaabta' : 'Saved Watchlist'}
            aria-label="Saved Watchlist"
          >
            <Bookmark className="w-4 h-4" />
            {totalSavedCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-slate-900 text-amber-400 font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center border border-amber-500/30">
                {totalSavedCount}
              </span>
            )}
          </button>

          {/* Cart */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title={language === 'so' ? 'Dalabaadka Jumlada' : 'Order Cart'}
            aria-label="Cart"
          >
            <ShoppingBag className="w-4 h-4" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                {cart.length}
              </span>
            )}
          </button>

          {/* Auth / Profile */}
          {!isAuthenticated ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('login');
                  setIsAuthModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                {language === 'so' ? 'Gal' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('register');
                  setIsAuthModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                {language === 'so' ? 'Is-diiwaangeli' : 'Sign Up'}
              </button>
            </div>
          ) : (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-xs cursor-pointer ${badge.bg}`}
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline truncate max-w-[90px]">{currentUser.name.split(' ')[0]}</span>
                <span className="text-[10px] font-bold opacity-80">({badge.label})</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </button>

              {isUserMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-68 bg-white rounded-2xl shadow-2xl border border-slate-200 py-3 z-50 animate-in fade-in zoom-in-95 duration-150"
                  onClick={() => setIsUserMenuOpen(false)}
                >
                  <div className="px-4 pb-3 border-b border-slate-100 space-y-0.5">
                    <div className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono truncate">{currentUser.email}</div>
                    {currentUser.companyName && (
                      <div className="text-[10px] text-slate-400 truncate">{currentUser.companyName}</div>
                    )}
                  </div>

                  <div className="py-2 px-2 space-y-1 border-b border-slate-100 text-xs">
                    {currentUser.role !== 'supplier' && (
                      <button
                        type="button"
                        onClick={() => handleNavigateTab('buyer-portal')}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-700 font-semibold flex items-center justify-between cursor-pointer"
                      >
                        <span>{language === 'so' ? 'Khadka Macmiilka' : 'Buyer Portal'}</span>
                        <span className="text-[10px] text-slate-400">Orders & Escrow</span>
                      </button>
                    )}

                    {(currentUser.role === 'supplier' || isOwnerAdmin) && (
                      <button
                        type="button"
                        onClick={() => handleNavigateTab('supplier-portal')}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-700 font-semibold flex items-center justify-between cursor-pointer"
                      >
                        <span>{language === 'so' ? 'Khadka Shirkadda' : 'Supplier Portal'}</span>
                        <span className="text-[10px] text-slate-400">Inventory & Sales</span>
                      </button>
                    )}

                    {isOwnerAdmin && (
                      <button
                        type="button"
                        onClick={() => handleNavigateTab('admin-portal')}
                        className="w-full text-left px-3 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-950 font-bold flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-amber-600" />
                          <span>{language === 'so' ? 'Maamulka Guud' : 'Admin Console'}</span>
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleOpenGuidePDF}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-700 font-semibold flex items-center gap-2 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                      <span>{language === 'so' ? 'Buugga Hagaha (PDF)' : 'Operating Guide (PDF)'}</span>
                    </button>
                  </div>

                  <div className="pt-2 px-2 text-xs space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthModalMode('login');
                        setIsAuthModalOpen(true);
                      }}
                      className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-50 text-slate-700 font-semibold flex items-center gap-2 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                      <span>{language === 'so' ? 'Beddel Akoonka' : 'Switch Account'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsSupplierRegistrationOpen(true)}
                      className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-emerald-50 text-emerald-700 font-semibold flex items-center gap-2 cursor-pointer"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{language === 'so' ? 'Diiwaangeli Shirkad' : 'Register a Company'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={logout}
                      className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-red-50 text-red-600 font-semibold flex items-center gap-2 mt-1 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{language === 'so' ? 'Ka Bax' : 'Sign Out'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Responsive Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white max-h-[80vh] overflow-y-auto shadow-xl animate-in slide-in-from-top-2 duration-150">
          <div className="max-w-7xl mx-auto px-4 py-4 space-y-5">
            {/* Categories Section */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  {language === 'so' ? 'Qeybaha Alaabta' : 'Browse Categories'}
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectCategory('All')}
                  className="text-xs font-bold text-amber-600 cursor-pointer"
                >
                  {language === 'so' ? 'Dhammaan' : 'All'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {MARKETPLACE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-colors cursor-pointer ${
                      selectedCategory === cat.id && activeTab === 'wholesale'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {language === 'so' ? cat.shortSo : cat.shortEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation Links */}
            <div className="space-y-1.5 border-t border-slate-100 pt-4">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                {language === 'so' ? 'Qeybaha Suuqa' : 'Marketplace Menu'}
              </div>
              {[
                { tab: 'wholesale' as const, icon: Boxes, en: 'Wholesale Catalog', so: 'Alaabta Jumlada' },
                { tab: 'auctions' as const, icon: Gavel, en: 'Live Auctions', so: 'Xaraashka Tooska ah' },
                { tab: 'suppliers' as const, icon: Building2, en: 'Verified Suppliers', so: 'Warshadaha' },
                { tab: 'rfq' as const, icon: FileSpreadsheet, en: 'Request Quotations (RFQ)', so: 'Codsiyada RFQ' },
                { tab: 'orders' as const, icon: Package, en: 'My Shipments & B/L', so: 'Kunteenarradayda' },
                { tab: 'freight-calculator' as const, icon: Ship, en: 'Freight Calculator', so: 'Xisaabiyaha Xamuulka' },
                { tab: 'maritime-command' as const, icon: Compass, en: 'Port Corridor Map', so: 'Khariidadda Dekedaha' },
                { tab: 'global-advantage' as const, icon: Globe, en: 'e-LC & Wadaag Pools', so: 'e-LC & Wadaag Pools' },
                { tab: 'trade-assurance' as const, icon: ShieldCheck, en: 'Trade Assurance', so: 'Dammaanadda Escrow' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => handleNavigateTab(item.tab)}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === item.tab
                        ? 'bg-slate-900 text-amber-400'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{language === 'so' ? item.so : item.en}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 opacity-50" />
                  </button>
                );
              })}
            </div>

            {/* Account & PDF Actions */}
            <div className="border-t border-slate-100 pt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleOpenGuidePDF();
                }}
                className="w-full py-2.5 px-3 bg-slate-900 text-amber-400 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>{language === 'so' ? 'Soo Deji Buugga Hagaha (PDF)' : 'Download User Guide (PDF)'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsSupplierRegistrationOpen(true);
                }}
                className="w-full py-2.5 px-3 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                <span>{language === 'so' ? 'Diiwaangeli Shirkad' : 'Register Company'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
