import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  X,
  Bookmark,
  Gavel,
  Boxes,
  Trash2,
  ExternalLink,
  Clock,
  Anchor,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';

interface Props {
  onClose: () => void;
}

export const SavedItemsModal: React.FC<Props> = ({ onClose }) => {
  const {
    language,
    formatPrice,
    watchlistLots,
    savedProducts,
    toggleWatchlistLot,
    toggleSaveProduct,
    auctionLots,
    wholesaleProducts,
    setSelectedAuction,
    setSelectedProduct,
    setActiveTab,
  } = useMarketplace();

  const [activeSubTab, setActiveSubTab] = useState<'auctions' | 'wholesale'>('auctions');

  const watchedAuctionItems = auctionLots.filter((lot) => watchlistLots.includes(lot.id));
  const bookmarkedProductItems = wholesaleProducts.filter((p) => savedProducts.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <Bookmark className="w-4 h-4 fill-slate-950" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {language === 'so' ? 'Kaydkaaga & Liiska La Socodka' : 'Saved Watchlist & Bookmarks'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {language === 'so'
                  ? 'Kunteenarrada xaraashka iyo alaabta jumlada ee aad calaamadsatay'
                  : 'Your tracked container auctions and bookmarked wholesale products'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 pt-4 border-b border-slate-200 flex items-center gap-4 bg-slate-50 shrink-0">
          <button
            onClick={() => setActiveSubTab('auctions')}
            className={`flex items-center gap-2 pb-3 text-xs font-bold transition-all border-b-2 ${
              activeSubTab === 'auctions'
                ? 'border-amber-500 text-slate-950'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Gavel className="w-3.5 h-3.5 text-amber-500" />
            <span>{language === 'so' ? 'Kunteenarrada Xaraashka' : 'Container Auctions'}</span>
            <span className="bg-slate-200 text-slate-700 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {watchedAuctionItems.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('wholesale')}
            className={`flex items-center gap-2 pb-3 text-xs font-bold transition-all border-b-2 ${
              activeSubTab === 'wholesale'
                ? 'border-amber-500 text-slate-950'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Boxes className="w-3.5 h-3.5 text-amber-500" />
            <span>{language === 'so' ? 'Alaabta Jumlada' : 'Wholesale Catalog'}</span>
            <span className="bg-slate-200 text-slate-700 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {bookmarkedProductItems.length}
            </span>
          </button>
        </div>

        {/* Content List */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {activeSubTab === 'auctions' && (
            <>
              {watchedAuctionItems.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                    <Gavel className="w-6 h-6" />
                  </div>
                  <div className="text-slate-700 font-bold text-sm">
                    {language === 'so' ? 'Ma jiro kunteenar aad hadda daawanayso' : 'No auctions in your watchlist yet'}
                  </div>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    {language === 'so'
                      ? 'Gali Hoolka Xaraashka si aad u calaamadiso kunteenarrada tooska u socda.'
                      : 'Visit the live auction room and bookmark lots you wish to bid on.'}
                  </p>
                  <button
                    onClick={() => {
                      onClose();
                      setActiveTab('auctions');
                    }}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    {language === 'so' ? 'U Gudub Xaraashka Tooska ah' : 'Browse Live Auctions'}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {watchedAuctionItems.map((lot) => (
                    <div
                      key={lot.id}
                      className="p-4 bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-all shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={lot.image}
                          alt={lot.title}
                          className="w-16 h-16 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                            {lot.containerSize}
                          </span>
                          <h4 className="font-bold text-slate-900 text-xs line-clamp-1">{lot.title}</h4>
                          <div className="flex items-center gap-3 text-[11px] text-slate-500">
                            <span className="flex items-center gap-1">
                              <Anchor className="w-3 h-3 text-slate-400" />
                              <span>{lot.locationPort}</span>
                            </span>
                            <span className="flex items-center gap-1 font-semibold text-red-600">
                              <Clock className="w-3 h-3" />
                              <span>{lot.secondsRemaining}s left</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                            {language === 'so' ? 'Dalabka Hadda' : 'Current Bid'}
                          </span>
                          <span className="font-extrabold text-slate-900 text-sm tabular-nums">
                            {formatPrice(lot.currentBidUSD)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              onClose();
                              setSelectedAuction(lot);
                            }}
                            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1"
                          >
                            <Gavel className="w-3 h-3 text-amber-400" />
                            <span>{language === 'so' ? 'Eeg & Bixi' : 'Bid Now'}</span>
                          </button>

                          <button
                            onClick={() => toggleWatchlistLot(lot.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100 transition-colors"
                            title="Remove from watchlist"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeSubTab === 'wholesale' && (
            <>
              {bookmarkedProductItems.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                    <Boxes className="w-6 h-6" />
                  </div>
                  <div className="text-slate-700 font-bold text-sm">
                    {language === 'so' ? 'Ma jiro alaab aad kaydsatay' : 'No saved wholesale goods yet'}
                  </div>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    {language === 'so'
                      ? 'Dhex mushaxax khaanadaha alaabta jumlada oo guji calaamadda bookmark-ga.'
                      : 'Explore our catalog and bookmark items for convenient bulk quoting.'}
                  </p>
                  <button
                    onClick={() => {
                      onClose();
                      setActiveTab('wholesale');
                    }}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    {language === 'so' ? 'Eeg Alaabta Jumlada' : 'Browse Wholesale Catalog'}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookmarkedProductItems.map((prod) => (
                    <div
                      key={prod.id}
                      className="p-4 bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-all shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.image}
                          alt={prod.title}
                          className="w-16 h-16 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                            {prod.category}
                          </span>
                          <h4 className="font-bold text-slate-900 text-xs line-clamp-1">{prod.title}</h4>
                          <div className="text-[11px] text-slate-500">
                            MOQ: <strong className="text-slate-800">{prod.moq} {prod.unit}</strong> · {prod.supplier.name}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                            {language === 'so' ? 'Qiimaha Jumlada' : 'Starting From'}
                          </span>
                          <span className="font-extrabold text-amber-600 text-sm tabular-nums">
                            {formatPrice(prod.priceTiers[prod.priceTiers.length - 1].priceUSD)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              onClose();
                              setSelectedProduct(prod);
                            }}
                            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg transition-colors flex items-center gap-1"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            <span>{language === 'so' ? 'Dalbo' : 'View / Order'}</span>
                          </button>

                          <button
                            onClick={() => toggleSaveProduct(prod.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100 transition-colors"
                            title="Remove from saved"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Trade Assurance Verified Selection</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold rounded-lg text-xs transition-colors"
          >
            {language === 'so' ? 'Xir' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
