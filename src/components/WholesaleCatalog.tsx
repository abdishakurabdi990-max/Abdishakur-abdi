import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { MARKETPLACE_CATEGORIES } from '../data/categories';
import { ProductCompareModal } from './ProductCompareModal';
import {
  ShieldCheck,
  Building2,
  Package,
  Star,
  Award,
  Zap,
  MessageSquare,
  Scale,
  Check,
  X,
  Bell,
  BellRing,
  Plus,
} from 'lucide-react';

export const WholesaleCatalog: React.FC = () => {
  const {
    language,
    formatPrice,
    wholesaleProducts,
    setSelectedProduct,
    setSelectedSupplier,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    addToCart,
    openRatingModalForSupplier,
    getSupplierTrustScore,
    showToast,
    tradeAlerts,
    toggleFollowCategory,
    setIsTradeAlertModalOpen,
  } = useMarketplace();

  const [sortBy, setSortBy] = useState<'featured' | 'moq_asc' | 'price_asc'>('featured');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  const toggleCompareProduct = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) {
        showToast(
          language === 'so'
            ? 'Waxaad isku mar isbarbardhigi kartaa ilaa 3 alaabood.'
            : 'You can compare up to 3 wholesale products side-by-side.'
        );
        return prev;
      }
      return [...prev, id];
    });
  };

  const comparedProducts = wholesaleProducts.filter((p) => compareIds.includes(p.id));

  const activeCategoryObj = MARKETPLACE_CATEGORIES.find((c) => c.id === selectedCategory);

  // Filtering
  const filteredProducts = wholesaleProducts.filter((product) => {
    if (selectedCategory !== 'All' && product.category !== selectedCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = product.title.toLowerCase().includes(q) || product.titleSo.toLowerCase().includes(q);
      const matchCat = product.category.toLowerCase().includes(q) || product.categorySo.toLowerCase().includes(q);
      const matchDesc = product.description.toLowerCase().includes(q) || product.descriptionSo.toLowerCase().includes(q);
      return matchTitle || matchCat || matchDesc;
    }
    return true;
  });

  // Sorting
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'moq_asc') return a.moq - b.moq;
    if (sortBy === 'price_asc') return a.priceTiers[0].priceUSD - b.priceTiers[0].priceUSD;
    return 0;
  });

  return (
    <div className="space-y-8">
      {/* Header & Sub-Category Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1">
            <span>{language === 'so' ? 'Qiimaha Warshadda Tooska ah' : 'Factory Direct B2B Supply'}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'so' ? 'Qiimeynta Kala Sareysa ee Jumlada' : 'Tiered Volume Pricing'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {language === 'so' ? 'Suuqa Alaabta Jumlada ah' : 'Wholesale Sourcing Hub'}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {language === 'so'
              ? 'Ka iibso alaab tayo sare leh xaddi jumlad ah oo leh qiimo jaban marka aad dalbato qadar badan (MOQ). Dammaanad xamuul oo toos ah dekedaha Soomaaliya.'
              : 'Procure verified commercial merchandise in bulk quantities with progressive volume discounts. Guaranteed sea freight & customs handling to Somali ports.'}
          </p>
        </div>

        {/* Sort & Trade Alert Controls */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => setIsTradeAlertModalOpen(true)}
            className={`px-3 py-1.5 rounded-lg font-bold border flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              tradeAlerts.enabled
                ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
            }`}
          >
            {tradeAlerts.enabled ? (
              <BellRing className="w-3.5 h-3.5 text-amber-600" />
            ) : (
              <Bell className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>
              {language === 'so'
                ? `Ogeysiis (${tradeAlerts.followedCategories.length})`
                : `Trade Alerts (${tradeAlerts.followedCategories.length})`}
            </span>
          </button>

          <span className="text-slate-500 font-medium">
            {language === 'so' ? 'Kala hormari:' : 'Sort by:'}
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold text-slate-700 focus:outline-none"
          >
            <option value="featured">{language === 'so' ? 'Ugu Caansan' : 'Featured'}</option>
            <option value="moq_asc">{language === 'so' ? 'MOQ Ugu Yar' : 'Lowest MOQ'}</option>
            <option value="price_asc">{language === 'so' ? 'Qiimaha Ugu Jaban' : 'Lowest Price'}</option>
          </select>
        </div>
      </div>

      {/* Category Filter Bar + Subcategories + 1-Click Follow Alert */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === 'All'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'bg-white text-slate-700 hover:text-slate-950 border border-slate-200'
              }`}
            >
              <span>{language === 'so' ? 'Dhammaan' : 'All'}</span>
              <span className="text-[10px] opacity-75 tabular-nums">({wholesaleProducts.length})</span>
            </button>

            {MARKETPLACE_CATEGORIES.map((cat) => {
              const count = wholesaleProducts.filter((p) => p.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setSearchQuery('');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                    selectedCategory === cat.id
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                      : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                  }`}
                >
                  <span>{language === 'so' ? cat.shortSo : cat.shortEn}</span>
                  <span className="text-[10px] opacity-70 tabular-nums">({count})</span>
                </button>
              );
            })}
          </div>

          {selectedCategory !== 'All' && (() => {
            const isFollowingSelected = tradeAlerts.followedCategories.some(
              (c) => c.toLowerCase() === selectedCategory.toLowerCase()
            );
            return (
              <button
                type="button"
                onClick={() => toggleFollowCategory(selectedCategory)}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer shrink-0 ${
                  isFollowingSelected
                    ? 'bg-slate-900 text-amber-400 hover:bg-slate-800'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                }`}
              >
                {isFollowingSelected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>
                  {isFollowingSelected
                    ? language === 'so'
                      ? 'Waad Raacsan Tahay'
                      : 'Following Alerts'
                    : language === 'so'
                    ? 'Raac Qaybtan (Alert)'
                    : 'Follow Category Alerts'}
                </span>
              </button>
            );
          })()}
        </div>

        {/* Subcategory Pills when a specific category is active */}
        {activeCategoryObj && (
          <div className="flex flex-wrap items-center gap-2 bg-slate-100/80 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs">
            <span className="font-bold text-slate-700 mr-1">
              {language === 'so' ? 'Qaybaha Hoose:' : 'Subcategories:'}
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                !searchQuery
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              {language === 'so' ? 'Dhammaan Qeybtan' : 'All in Category'}
            </button>
            {activeCategoryObj.subcategories.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSearchQuery(sub.keyword)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  searchQuery.toLowerCase() === sub.keyword.toLowerCase()
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                {language === 'so' ? sub.labelSo : sub.labelEn}
              </button>
            ))}

            {(selectedCategory !== 'All' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="ml-auto text-[11px] font-bold text-slate-500 hover:text-slate-900 underline cursor-pointer"
              >
                {language === 'so' ? 'Tirtir Shaandhaynta' : 'Reset Filters'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Product Cards Grid */}
      {sortedProducts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <Package className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">
            {language === 'so' ? 'Wax alaab ah lama helin' : 'No products found'}
          </h3>
          <p className="text-xs text-slate-500">
            {language === 'so'
              ? 'Isku day inaad bedesho erayga raadinta ama qeybta aad dooratay.'
              : 'Try adjusting your search query or selected category filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            {language === 'so' ? 'Daawo Dhammaan Alaabta' : 'Show All Products'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {sortedProducts.map((product) => {
            const lowestPrice = product.priceTiers[product.priceTiers.length - 1].priceUSD;
            const highestPrice = product.priceTiers[0].priceUSD;

            return (
              <div
                key={product.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col group"
              >
                {/* Image Section */}
                <div
                  onClick={() => setSelectedProduct(product)}
                  className="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer"
                >
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-slate-950/80 backdrop-blur-sm text-white text-[11px] font-bold px-2 py-0.5 rounded">
                    MOQ: {product.moq} {language === 'so' ? product.unitSo : product.unit}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleCompareProduct(product.id);
                    }}
                    className={`absolute top-2.5 right-2.5 px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                      compareIds.includes(product.id)
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-950/75 text-white hover:bg-slate-900'
                    }`}
                    title={language === 'so' ? 'Ku dar isbarbardhigga' : 'Add to side-by-side comparison'}
                  >
                    {compareIds.includes(product.id) ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Scale className="w-3 h-3 text-amber-400" />
                    )}
                    <span>{compareIds.includes(product.id) ? (language === 'so' ? 'La Doortay' : 'Added') : (language === 'so' ? 'Isbarbardhig' : 'Compare')}</span>
                  </button>
                  <div className="absolute bottom-2 right-2 bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded shadow">
                    {language === 'so' ? 'QIIMO JUMLAD' : 'WHOLESALE'}
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    {/* Metadata line */}
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span>{language === 'so' ? product.categorySo : product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.leadTimeDays}d {language === 'so' ? 'dhoofin' : 'lead'}</span>
                    </div>

                    {/* Title */}
                    <h3
                      onClick={() => setSelectedProduct(product)}
                      className="text-sm font-bold text-slate-900 line-clamp-2 cursor-pointer hover:text-amber-600 transition-colors leading-snug"
                    >
                      {language === 'so' ? product.titleSo : product.title}
                    </h3>

                    {/* Tiered Price Summary */}
                    <div className="pt-1">
                      <div className="text-lg font-black text-slate-900 tabular-nums">
                        {formatPrice(lowestPrice)} – {formatPrice(highestPrice)}
                        <span className="text-xs font-normal text-slate-500 ml-1">
                          /{language === 'so' ? product.unitSo : product.unit}
                        </span>
                      </div>
                    </div>

                    {/* Tier Table preview */}
                    <div className="grid grid-cols-3 gap-1 bg-slate-50 p-2 rounded-lg border border-slate-100 text-[11px]">
                      {product.priceTiers.map((tier, idx) => (
                        <div key={idx} className="text-center">
                          <div className="text-slate-400 font-medium text-[10px]">
                            {tier.maxQty ? `${tier.minQty}-${tier.maxQty}` : `${tier.minQty}+`}
                          </div>
                          <div className="font-bold text-slate-800 tabular-nums">
                            {formatPrice(tier.priceUSD)}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Supplier info */}
                    <div
                      onClick={() => setSelectedSupplier(product.supplier)}
                      className="flex items-center justify-between text-[11px] text-slate-500 pt-1 cursor-pointer hover:text-slate-800"
                    >
                      <div className="flex items-center gap-1 truncate max-w-[170px]">
                        <Building2 className="w-3 h-3 text-amber-500 shrink-0" />
                        <span className="truncate">{product.supplier.name}</span>
                      </div>
                      <div className="flex items-center gap-0.5 text-emerald-600 font-semibold shrink-0">
                        <ShieldCheck className="w-3 h-3" />
                        <span>{product.supplier.yearsActive}y Gold</span>
                      </div>
                    </div>

                    {/* Verified Trust Score Badge & Breakdown */}
                    {(() => {
                      const trust = getSupplierTrustScore(product.supplier.id);
                      return (
                        <div className="bg-gradient-to-r from-amber-500/10 via-amber-50 to-amber-500/10 border border-amber-200/90 rounded-xl p-2 space-y-1.5 shadow-2xs">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex items-center gap-0.5 bg-amber-500 text-slate-950 font-black text-[11px] px-1.5 py-0.5 rounded shadow-2xs">
                                <Star className="w-3 h-3 fill-slate-950" />
                                <span>{trust.overallAverage.toFixed(2)}</span>
                              </span>
                              <span className="text-[10px] font-bold text-slate-800 uppercase tracking-tight">
                                {language === 'so' ? 'Dhibcaha Aaminaadda' : 'Verified Trust Score'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openRatingModalForSupplier(product.supplier);
                              }}
                              className="text-[10px] font-black text-amber-800 hover:text-amber-950 hover:underline px-1 py-0.5 rounded bg-white border border-amber-200 shadow-2xs"
                              title="Rate this supplier"
                            >
                              ★ {language === 'so' ? 'Qiimee' : 'Rate'}
                            </button>
                          </div>

                          {/* 3 Core Criteria Breakdown (Speed, Quality, Communication) */}
                          <div className="grid grid-cols-3 gap-1 text-[9px] text-slate-600 font-semibold pt-0.5 border-t border-amber-200/60">
                            <div
                              className="flex items-center gap-0.5"
                              title="Xawaaraha Dhoofinta & Bixinta / Shipping Speed"
                            >
                              <Zap className="w-2.5 h-2.5 text-amber-600 shrink-0" />
                              <span className="text-slate-900 font-bold">{trust.speedAverage.toFixed(1)}</span>
                              <span className="text-slate-400 font-normal">Spd</span>
                            </div>
                            <div
                              className="flex items-center gap-0.5"
                              title="Tayada Alaabta & Baaritaanka SGS / Product Quality"
                            >
                              <Award className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
                              <span className="text-slate-900 font-bold">{trust.qualityAverage.toFixed(1)}</span>
                              <span className="text-slate-400 font-normal">Qlt</span>
                            </div>
                            <div
                              className="flex items-center gap-0.5"
                              title="Xiriirka & Ka-jawaabista / Communication"
                            >
                              <MessageSquare className="w-2.5 h-2.5 text-blue-600 shrink-0" />
                              <span className="text-slate-900 font-bold">{trust.communicationAverage.toFixed(1)}</span>
                              <span className="text-slate-400 font-normal">Com</span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => addToCart(product, product.moq, product.portOptions[0], false)}
                      className="py-2 px-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors text-center"
                    >
                      {language === 'so' ? 'Dalbo MOQ' : 'Order MOQ'}
                    </button>
                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="py-2 px-2 bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200 text-xs font-semibold rounded-lg transition-colors text-center"
                    >
                      {language === 'so' ? 'Xisaabi / Tijaabo' : 'Calculate / Tier'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Comparison Bar */}
      {comparedProducts.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-slate-950 text-white px-4 py-3 rounded-2xl border border-amber-500/40 shadow-2xl flex items-center gap-4 max-w-2xl w-[94vw] justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <Scale className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-bold text-white tabular-nums">
                {language === 'so'
                  ? `${comparedProducts.length}/3 Alaabood ee Isbarbardhigga`
                  : `${comparedProducts.length}/3 Products Selected to Compare`}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {comparedProducts.map((p) => p.title.split(' ').slice(0, 3).join(' ')).join(' · ')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Clear selection"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsCompareModalOpen(true)}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              {language === 'so' ? 'Isbarbardhig Hadda' : 'Compare Now'}
            </button>
          </div>
        </div>
      )}

      {isCompareModalOpen && (
        <ProductCompareModal
          products={comparedProducts}
          onRemoveProduct={(id) => {
            const next = compareIds.filter((c) => c !== id);
            setCompareIds(next);
            if (next.length === 0) setIsCompareModalOpen(false);
          }}
          onClose={() => setIsCompareModalOpen(false)}
        />
      )}
    </div>
  );
};
