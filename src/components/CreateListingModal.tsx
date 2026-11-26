import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { X, PlusCircle, Gavel, Package, ShieldCheck } from 'lucide-react';
import {
  SOLAR_AUCTION_IMAGE,
  SMARTPHONES_AUCTION_IMAGE,
  TEXTILES_WHOLESALE_IMAGE,
  TOOLS_WHOLESALE_IMAGE,
  FOOD_WHOLESALE_IMAGE,
  MEDICAL_WHOLESALE_IMAGE,
  AUTOMOTIVE_WHOLESALE_IMAGE,
  PACKAGING_WHOLESALE_IMAGE,
} from '../data/mockData';
import { MARKETPLACE_CATEGORIES } from '../data/categories';

export const CreateListingModal: React.FC = () => {
  const {
    language,
    isCreateListingOpen,
    setIsCreateListingOpen,
    addNewWholesaleProduct,
    addNewAuctionLot,
    suppliers,
  } = useMarketplace();

  const [listingType, setListingType] = useState<'wholesale' | 'auction'>('wholesale');

  // Wholesale fields
  const [title, setTitle] = useState('');
  const [titleSo, setTitleSo] = useState('');
  const [category, setCategory] = useState('Hardware & Tools');
  const [categorySo, setCategorySo] = useState('Qalabka & Dhismaha');
  const [moq, setMoq] = useState(50);
  const [unitSo, setUnitSo] = useState('xabbo');
  const [basePrice, setBasePrice] = useState(45);
  const [description, setDescription] = useState('');

  // Auction fields
  const [containerSize, setContainerSize] = useState('40ft High-Cube Container');
  const [startingBid, setStartingBid] = useState(15000);
  const [reservePrice, setReservePrice] = useState(25000);
  const [minIncrement, setMinIncrement] = useState(500);
  const [locationPort, setLocationPort] = useState('Dekedda Weyn ee Muqdisho');

  if (!isCreateListingOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const getCategoryImage = (catId: string) => {
      switch (catId) {
        case 'Solar & Renewable Energy':
          return SOLAR_AUCTION_IMAGE;
        case 'Consumer Electronics':
          return SMARTPHONES_AUCTION_IMAGE;
        case 'Textiles & Apparel':
          return TEXTILES_WHOLESALE_IMAGE;
        case 'Food & Beverages':
          return FOOD_WHOLESALE_IMAGE;
        case 'Medical & Pharma Supplies':
          return MEDICAL_WHOLESALE_IMAGE;
        case 'Automotive & Heavy Machinery':
          return AUTOMOTIVE_WHOLESALE_IMAGE;
        case 'Packaging & Agriculture':
          return PACKAGING_WHOLESALE_IMAGE;
        default:
          return TOOLS_WHOLESALE_IMAGE;
      }
    };

    if (listingType === 'wholesale') {
      const newProduct = {
        id: `w-user-${Date.now()}`,
        title: title || 'Custom Commercial Wholesale Lot',
        titleSo: titleSo || title || 'Xirmo Cusub oo Jumlad ah',
        category,
        categorySo,
        image: getCategoryImage(category),
        description: description || 'High-quality wholesale merchandise direct from certified suppliers.',
        descriptionSo: description || 'Alaab tayo sare leh oo jumlad ah oo toos uga timid warshadaha la hubiyay.',
        moq: Number(moq),
        unit: 'pcs',
        unitSo,
        priceTiers: [
          { minQty: Number(moq), maxQty: Number(moq) * 3, priceUSD: Number(basePrice) },
          { minQty: Number(moq) * 3 + 1, maxQty: Number(moq) * 8, priceUSD: Number(basePrice) * 0.85 },
          { minQty: Number(moq) * 8 + 1, priceUSD: Number(basePrice) * 0.72 },
        ],
        samplePriceUSD: Number(basePrice) * 1.3,
        supplier: suppliers[0],
        inStockQty: 2500,
        leadTimeDays: 7,
        portOptions: ['Dekedda Muqdisho', 'Dekedda Berbera', 'Dekedda Bossaso'],
        specs: [
          { label: 'Quality Standard', labelSo: 'Heerka Tayada', value: 'ISO 9001 Factory Inspected' },
          { label: 'Packaging', labelSo: 'Baakaynta', value: 'Heavy Duty Wooden Pallet' },
        ],
      };
      addNewWholesaleProduct(newProduct);
    } else {
      const newLot = {
        id: `auc-user-${Date.now()}`,
        title: title || 'Live Surplus Container Auction Lot',
        titleSo: titleSo || title || 'Kunteenar Xaraash Toos ah',
        category,
        categorySo,
        image: getCategoryImage(category),
        description: description || 'Container surplus inventory ready for immediate port handover.',
        descriptionSo: description || 'Kunteenar xaraash ah oo diyaar u ah wareejinta dekedda.',
        lotBreakdown: `${containerSize} - Complete Commercial Inventory`,
        lotBreakdownSo: `${containerSize} - Dhammaan Alaabta Kunteenarka`,
        containerSize,
        startingBidUSD: Number(startingBid),
        currentBidUSD: Number(startingBid),
        reservePriceUSD: Number(reservePrice),
        minBidIncrementUSD: Number(minIncrement),
        estimatedRetailValueUSD: Number(startingBid) * 2.2,
        totalBids: 1,
        status: 'live' as const,
        secondsRemaining: 3600,
        endTime: 'Maanta 10:00 PM GMT+3',
        supplier: suppliers[2],
        currentHighBidder: 'Al-Suuq_Verified_Bidder',
        locationPort,
        inspectionCertificate: 'BUREAU VERITAS VERIFIED #2026-SO',
        bidsHistory: [
          {
            id: `b-start-${Date.now()}`,
            bidder: 'Al-Suuq_Verified_Bidder',
            amountUSD: Number(startingBid),
            timestamp: language === 'so' ? 'Hadda uun' : 'Just now',
            location: locationPort,
          },
        ],
        manifestItems: [
          { item: title || 'Container Master Lot Inventory', qty: '1 Kunteenar', condition: 'Factory Inspected Sealed' },
        ],
      };
      addNewAuctionLot(newLot);
    }

    setIsCreateListingOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              {language === 'so' ? 'Diiwaangeli Alaab ama Kunteenar Xaraash ah' : 'Post Wholesale or Auction Listing'}
            </h3>
          </div>
          <button
            onClick={() => setIsCreateListingOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          {/* Segmented selector between Wholesale and Auction */}
          <div className="p-1 bg-slate-100 rounded-lg flex text-xs font-semibold">
            <button
              type="button"
              onClick={() => setListingType('wholesale')}
              className={`flex-1 py-2 rounded-md flex items-center justify-center gap-1.5 transition-colors ${
                listingType === 'wholesale'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Package className="w-4 h-4 text-amber-500" />
              <span>{language === 'so' ? 'Alaab Jumlad ah (MOQ & Tiers)' : 'Wholesale (MOQ & Tiers)'}</span>
            </button>
            <button
              type="button"
              onClick={() => setListingType('auction')}
              className={`flex-1 py-2 rounded-md flex items-center justify-center gap-1.5 transition-colors ${
                listingType === 'auction'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Gavel className="w-4 h-4 text-red-500" />
              <span>{language === 'so' ? 'Kunteenar Xaraash ah (Auction)' : 'Container Auction'}</span>
            </button>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              {language === 'so' ? 'Cinwaanka Alaabta (Af-Soomaali) *' : 'Listing Title (Somali / English) *'}
            </label>
            <input
              type="text"
              required
              placeholder={
                listingType === 'wholesale'
                  ? 'Tusaale: Matoorrada Biyaha ee Beeraha (Solar Pumps)'
                  : 'Tusaale: Kunteenar 40ft oo Qalabka Korontada ah'
              }
              value={titleSo}
              onChange={(e) => {
                setTitleSo(e.target.value);
                setTitle(e.target.value);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                {language === 'so' ? 'Qeybta (Category)' : 'Category'}
              </label>
              <select
                value={category}
                onChange={(e) => {
                  const chosen = e.target.value;
                  setCategory(chosen);
                  const found = MARKETPLACE_CATEGORIES.find((c) => c.id === chosen);
                  if (found) setCategorySo(found.labelSo);
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
              >
                {MARKETPLACE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {language === 'so' ? c.labelSo : c.labelEn}
                  </option>
                ))}
              </select>
            </div>

            {listingType === 'wholesale' ? (
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {language === 'so' ? 'Xaddiga Ugu Yar (MOQ)' : 'Minimum Order (MOQ)'}
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={moq}
                  onChange={(e) => setMoq(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:border-amber-500"
                />
              </div>
            ) : (
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {language === 'so' ? 'Xajmiga Kunteenarka' : 'Container Lot Size'}
                </label>
                <select
                  value={containerSize}
                  onChange={(e) => setContainerSize(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
                >
                  <option value="40ft High-Cube Container">40ft High-Cube Container</option>
                  <option value="20ft Standard Container">20ft Standard Container</option>
                  <option value="Master Pallet Lot (3 Pallets)">Master Pallet Lot (3 Pallets)</option>
                </select>
              </div>
            )}
          </div>

          {listingType === 'wholesale' ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {language === 'so' ? 'Qiimaha Bilowga ($USD/pc)' : 'Base Price ($USD/pc)'}
                </label>
                <input
                  type="number"
                  step="0.5"
                  required
                  min="1"
                  value={basePrice}
                  onChange={(e) => setBasePrice(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {language === 'so' ? 'Nooca Tirada (Unit)' : 'Unit Name'}
                </label>
                <input
                  type="text"
                  placeholder="xabbo / kartoon / duub"
                  value={unitSo}
                  onChange={(e) => setUnitSo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {language === 'so' ? 'Bilowga ($USD)' : 'Starting Bid ($)'}
                </label>
                <input
                  type="number"
                  required
                  step="100"
                  value={startingBid}
                  onChange={(e) => setStartingBid(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {language === 'so' ? 'Kordhinta ($USD)' : 'Increment ($)'}
                </label>
                <input
                  type="number"
                  required
                  step="50"
                  value={minIncrement}
                  onChange={(e) => setMinIncrement(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {language === 'so' ? 'Dekedda' : 'Port'}
                </label>
                <select
                  value={locationPort}
                  onChange={(e) => setLocationPort(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
                >
                  <option value="Dekedda Weyn ee Muqdisho">Mogadishu Port</option>
                  <option value="Dekedda Berbera">Berbera Port</option>
                  <option value="Dekedda Bossaso">Bossaso Port</option>
                  <option value="Jebel Ali Port">Jebel Ali (Dubai)</option>
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              {language === 'so' ? 'Sharaxaadda Alaabta' : 'Item Description'}
            </label>
            <textarea
              rows={3}
              placeholder={
                language === 'so'
                  ? 'Qor faahfaahinta farsamo, xaaladda kunteenarka, shahaadooyinka, iyo waqtiga dhoofinta.'
                  : 'Provide container inventory breakdown, condition inspection reports, and shipping timelines.'
              }
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow transition-colors"
          >
            {language === 'so' ? 'Daabac Diiwaanka Suuqa' : 'Publish Listing to Marketplace'}
          </button>
        </form>
      </div>
    </div>
  );
};
