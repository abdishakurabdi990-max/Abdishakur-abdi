import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  Bell,
  BellRing,
  Check,
  CheckCheck,
  DollarSign,
  PackagePlus,
  Plus,
  Sparkles,
  Sun,
  Cpu,
  Wrench,
  Shirt,
  Utensils,
  HeartPulse,
  Truck,
  Sprout,
  Trash2,
  X,
} from 'lucide-react';

const WHOLESALE_CATEGORIES = [
  {
    id: 'Solar & Renewable Energy',
    labelEn: 'Solar & Renewable Energy',
    labelSo: 'Cadceedda & Tamarta',
    icon: Sun,
  },
  {
    id: 'Hardware & Tools',
    labelEn: 'Hardware & Tools',
    labelSo: 'Qalabka & Dhismaha',
    icon: Wrench,
  },
  {
    id: 'Consumer Electronics',
    labelEn: 'Consumer Electronics',
    labelSo: 'Elektaroonigga',
    icon: Cpu,
  },
  {
    id: 'Textiles & Apparel',
    labelEn: 'Textiles & Apparel',
    labelSo: 'Dharka & Marada',
    icon: Shirt,
  },
  {
    id: 'Food & Beverages',
    labelEn: 'Food & Beverages',
    labelSo: 'Cuntada & Cabitaanka',
    icon: Utensils,
  },
  {
    id: 'Medical & Pharma Supplies',
    labelEn: 'Medical & Pharma Supplies',
    labelSo: 'Daawada & Caafimaadka',
    icon: HeartPulse,
  },
  {
    id: 'Automotive & Heavy Machinery',
    labelEn: 'Automotive & Heavy Machinery',
    labelSo: 'Gaadiidka & Mashiinnada',
    icon: Truck,
  },
  {
    id: 'Packaging & Agriculture',
    labelEn: 'Packaging & Agriculture',
    labelSo: 'Beeraha & Baakaynta',
    icon: Sprout,
  },
];

export const TradeAlertModal: React.FC = () => {
  const {
    language,
    formatPrice,
    wholesaleProducts,
    tradeAlerts,
    toggleFollowCategory,
    updateTradeAlertConfig,
    markTradeAlertsRead,
    clearTradeAlertHistory,
    isTradeAlertModalOpen,
    setIsTradeAlertModalOpen,
    setIsCreateListingOpen,
    setSelectedProduct,
    setActiveTab,
    showToast,
  } = useMarketplace();

  if (!isTradeAlertModalOpen) return null;

  const unreadCount = tradeAlerts.triggeredHistory.filter((item) => !item.read).length;

  const handleToggleEnabled = () => {
    const nextEnabled = !tradeAlerts.enabled;
    updateTradeAlertConfig({ enabled: nextEnabled });
    showToast(
      nextEnabled
        ? language === 'so'
          ? 'Ogeysiisyada Ganacsiga (Trade Alerts) waa la shiday!'
          : 'Wholesale Trade Alerts enabled!'
        : language === 'so'
        ? 'Ogeysiisyada Ganacsiga si ku meel gaar ah ayaa loo hakiyay.'
        : 'Wholesale Trade Alerts paused.'
    );
  };

  const handleTestAlertToast = () => {
    if (!tradeAlerts.enabled) {
      showToast(
        language === 'so'
          ? 'Marka hore shid Ogeysiisyada Ganacsiga si aad u hesho digniinaha.'
          : 'Enable Trade Alerts first to receive category notifications.'
      );
      return;
    }
    if (tradeAlerts.followedCategories.length === 0) {
      showToast(
        language === 'so'
          ? 'Fadlan dooro ugu yaraan hal qayb oo alaab ah oo aad raacdo.'
          : 'Please follow at least one product category first.'
      );
      return;
    }

    const firstCat = tradeAlerts.followedCategories[0];
    const matchingProduct =
      wholesaleProducts.find((p) => p.category.toLowerCase() === firstCat.toLowerCase()) ||
      wholesaleProducts[0];
    const unitPrice = matchingProduct?.priceTiers?.[0]?.priceUSD || 120;

    showToast(
      language === 'so'
        ? `Ogeysiiska Ganacsiga [${firstCat}]: Alaab cusub "${matchingProduct?.titleSo || firstCat}" ($${unitPrice}/unit) ayaa diyaar u ah dalabka jumlada!`
        : `Trade Alert [${firstCat}]: New wholesale alert test for "${matchingProduct?.title || firstCat}" ($${unitPrice}/unit).`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trade-alert-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 text-white border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
              {tradeAlerts.enabled ? (
                <BellRing className="w-5 h-5 text-amber-400" />
              ) : (
                <Bell className="w-5 h-5 text-slate-400" />
              )}
            </div>
            <div>
              <h3 id="trade-alert-modal-title" className="text-base font-extrabold text-white tracking-tight">
                {language === 'so' ? 'Ogeysiisyada Ganacsiga (Trade Alerts)' : 'Wholesale Trade Alerts'}
              </h3>
              <p className="text-xs text-slate-400">
                {language === 'so'
                  ? 'Hel ogeysiis degdeg ah marka alaab cusub oo jumlad ah lagu daro qaybaha aad raacdo.'
                  : 'Receive instant toast alerts whenever new wholesale listings match your followed categories.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsTradeAlertModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label={language === 'so' ? 'Xir' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          {/* Master Status Toggle & Price Threshold */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {language === 'so' ? 'Xaaladda Ogeysiisyada' : 'Alert Notifications'}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {tradeAlerts.enabled
                    ? language === 'so'
                      ? `${tradeAlerts.followedCategories.length} qaybood ayaa shidan`
                      : `Active on ${tradeAlerts.followedCategories.length} ${
                          tradeAlerts.followedCategories.length === 1 ? 'category' : 'categories'
                        }`
                    : language === 'so'
                    ? 'Waa la hakiyay (Paused)'
                    : 'Notifications paused'}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={tradeAlerts.enabled}
                onClick={handleToggleEnabled}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  tradeAlerts.enabled
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                }`}
              >
                {tradeAlerts.enabled
                  ? language === 'so'
                    ? 'Shidan (Active)'
                    : 'Active'
                  : language === 'so'
                  ? 'Hakad (Paused)'
                  : 'Paused'}
              </button>
            </div>

            {/* Max Price Cap */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="trade-alert-max-price"
                  className="text-xs font-bold text-slate-900 flex items-center gap-1"
                >
                  <DollarSign className="w-3.5 h-3.5 text-amber-600" />
                  <span>
                    {language === 'so' ? 'Qiimaha Ugu Badan ($/unit)' : 'Max Unit Price Filter ($)'}
                  </span>
                </label>
                {tradeAlerts.maxPricePerUnitUSD ? (
                  <button
                    type="button"
                    onClick={() => updateTradeAlertConfig({ maxPricePerUnitUSD: undefined })}
                    className="text-[11px] font-semibold text-amber-700 hover:underline cursor-pointer"
                  >
                    {language === 'so' ? 'Tirtir' : 'Clear'}
                  </button>
                ) : null}
              </div>
              <input
                id="trade-alert-max-price"
                type="number"
                min={0}
                step={5}
                placeholder={language === 'so' ? 'Dhammaan qiimayaasha (Ikhtiyaari)' : 'Any unit price (Optional)'}
                value={tradeAlerts.maxPricePerUnitUSD ?? ''}
                onChange={(e) => {
                  const raw = Number(e.target.value);
                  updateTradeAlertConfig({
                    maxPricePerUnitUSD: raw > 0 ? raw : undefined,
                  });
                }}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 tabular-nums focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Followed Categories Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {language === 'so' ? 'Qaybaha Alaabta Jumlada (Dooro si aad u raacdo)' : 'Wholesale Categories to Follow'}
              </h4>
              <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                {tradeAlerts.followedCategories.length} / {WHOLESALE_CATEGORIES.length}{' '}
                {language === 'so' ? 'la raacay' : 'followed'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WHOLESALE_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isFollowed = tradeAlerts.followedCategories.some(
                  (c) => c.toLowerCase() === cat.id.toLowerCase()
                );
                const matchingCount = wholesaleProducts.filter((p) => p.category === cat.id).length;

                return (
                  <div
                    key={cat.id}
                    className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isFollowed
                        ? 'border-amber-400 bg-amber-50/70 shadow-2xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isFollowed
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {language === 'so' ? cat.labelSo : cat.labelEn}
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          {matchingCount}{' '}
                          {language === 'so' ? 'alaabood suuqa ku jira' : 'listings active'}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFollowCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors shrink-0 cursor-pointer ${
                        isFollowed
                          ? 'bg-slate-900 text-amber-400 hover:bg-slate-800'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {isFollowed ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>{language === 'so' ? 'La Raacay' : 'Following'}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>{language === 'so' ? 'Raac' : 'Follow'}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions to Test or Publish Wholesale Listing */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-900 text-white">
            <div className="text-xs text-slate-300">
              {language === 'so'
                ? 'Marka shirkad soo geliso alaab cusub oo ku jirta qaybaha aad raacdo, waxaad heli doontaa ogeysiis degdeg ah.'
                : 'Any new wholesale listing published in a followed category automatically fires a live toast notification.'}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleTestAlertToast}
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{language === 'so' ? 'Tijaabi Ogeysiis' : 'Test Alert'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsTradeAlertModalOpen(false);
                  setIsCreateListingOpen(true);
                }}
                className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <PackagePlus className="w-3.5 h-3.5" />
                <span>{language === 'so' ? '+ Soo Geli Alaab' : '+ Post Listing'}</span>
              </button>
            </div>
          </div>

          {/* Triggered Alert History */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  {language === 'so' ? 'Taariikhda Ogeysiisyada Soo Dhacay' : 'Triggered Alert History'}
                </h4>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-slate-950">
                    {unreadCount} {language === 'so' ? 'cusub' : 'new'}
                  </span>
                )}
              </div>

              {tradeAlerts.triggeredHistory.length > 0 && (
                <div className="flex items-center gap-3 text-xs">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markTradeAlertsRead}
                      className="text-slate-600 hover:text-slate-900 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{language === 'so' ? 'Dhammaan akhri' : 'Mark all read'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={clearTradeAlertHistory}
                    className="text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{language === 'so' ? 'Nadiifi' : 'Clear'}</span>
                  </button>
                </div>
              )}
            </div>

            {tradeAlerts.triggeredHistory.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center space-y-1.5">
                <Bell className="w-6 h-6 text-slate-400 mx-auto" />
                <div className="text-xs font-bold text-slate-700">
                  {language === 'so'
                    ? 'Weli ogeysiis cusub ma soo dhicin'
                    : 'No triggered alerts yet'}
                </div>
                <p className="text-[11px] text-slate-500 max-w-md mx-auto">
                  {language === 'so'
                    ? 'Dooro qaybaha kore kadibna guji "+ Soo Geli Alaab" si aad u aragto ogeysiiska tooska ah marka alaab cusub la daabaco.'
                    : 'Follow one or more categories above and publish a new wholesale listing to see real-time alerts recorded here.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden bg-white">
                {tradeAlerts.triggeredHistory.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      markTradeAlertsRead();
                      const found = wholesaleProducts.find((p) => p.id === item.productId);
                      if (found) {
                        setActiveTab('wholesale');
                        setSelectedProduct(found);
                        setIsTradeAlertModalOpen(false);
                      }
                    }}
                    className={`w-full text-left p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                      !item.read ? 'bg-amber-50/50' : ''
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          !item.read ? 'bg-amber-500' : 'bg-slate-300'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {item.productTitle}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {item.category} · {item.supplierName}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-black text-slate-900 tabular-nums">
                        {formatPrice(item.unitPriceUSD)}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">{item.triggeredAt}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
