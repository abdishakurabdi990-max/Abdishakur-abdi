import React, { useMemo, useState } from 'react';
import * as d3 from 'd3';
import jsPDF from 'jspdf';
import { useMarketplace } from '../context/MarketplaceContext';
import { Currency } from '../types';
import {
  Landmark,
  Layers,
  TrendingUp,
  ShieldCheck,
  FileDown,
  ArrowRight,
  CheckCircle2,
  Ship,
  Sparkles,
  Scale,
  Clock,
  Globe,
  RefreshCw,
} from 'lucide-react';

interface CommodityTrendPoint {
  month: string;
  priceIndex: number;
  freight40HQ: number;
}

const COMMODITY_INDICES: Record<
  'solar' | 'steel' | 'electronics' | 'textiles',
  {
    titleEn: string;
    titleSo: string;
    unitSpec: string;
    currentSpotUSD: number;
    yoyChangePct: number;
    signalEn: string;
    signalSo: string;
    history: CommodityTrendPoint[];
  }
> = {
  solar: {
    titleEn: 'Tier-1 Mono Solar & LiFePO4 Packs',
    titleSo: 'Cadceedda Mono & Batariga Lithium',
    unitSpec: 'USD / 5kW Inverter Kit',
    currentSpotUSD: 1420,
    yoyChangePct: -11.4,
    signalEn: 'Strong Buy — Lock 90-day factory contract before Q1 seasonal peak',
    signalSo: 'Fursad Iib oo Sare — Xiro heshiiska warshadda ka hor xilliga kulaylaha',
    history: [
      { month: 'Jun', priceIndex: 1580, freight40HQ: 4720 },
      { month: 'Jul', priceIndex: 1545, freight40HQ: 4650 },
      { month: 'Aug', priceIndex: 1510, freight40HQ: 4590 },
      { month: 'Sep', priceIndex: 1475, freight40HQ: 4510 },
      { month: 'Oct', priceIndex: 1440, freight40HQ: 4460 },
      { month: 'Nov', priceIndex: 1420, freight40HQ: 4380 },
    ],
  },
  steel: {
    titleEn: 'Deformed Steel Rebar & Cement (40ft)',
    titleSo: 'Biraha Dhismaha & Sibirka',
    unitSpec: 'USD / Metric Ton (FOB)',
    currentSpotUSD: 585,
    yoyChangePct: -4.2,
    signalEn: 'Favorable Dip — Combine with Dubai consolidation pool for lower landed cost',
    signalSo: 'Qiimaha Waa Deggan Yahay — Ku darso kunteenarka wadaagga ah ee Dubai',
    history: [
      { month: 'Jun', priceIndex: 615, freight40HQ: 3150 },
      { month: 'Jul', priceIndex: 608, freight40HQ: 3080 },
      { month: 'Aug', priceIndex: 602, freight40HQ: 2990 },
      { month: 'Sep', priceIndex: 594, freight40HQ: 2920 },
      { month: 'Oct', priceIndex: 589, freight40HQ: 2860 },
      { month: 'Nov', priceIndex: 585, freight40HQ: 2800 },
    ],
  },
  electronics: {
    titleEn: 'Commercial Smartphones & Tablets (CE)',
    titleSo: 'Taleefannada & Qalabka Ganacsiga',
    unitSpec: 'USD / Lot Index',
    currentSpotUSD: 184,
    yoyChangePct: -6.8,
    signalEn: 'Factory Surplus Window — High margin in Mogadishu & Berbera wholesale',
    signalSo: 'Dhimis Warshadeed — Faa\'iido sare ayey ku leeyihiin Muqdisho & Berbera',
    history: [
      { month: 'Jun', priceIndex: 198, freight40HQ: 4350 },
      { month: 'Jul', priceIndex: 196, freight40HQ: 4280 },
      { month: 'Aug', priceIndex: 191, freight40HQ: 4220 },
      { month: 'Sep', priceIndex: 189, freight40HQ: 4190 },
      { month: 'Oct', priceIndex: 186, freight40HQ: 4160 },
      { month: 'Nov', priceIndex: 184, freight40HQ: 4120 },
    ],
  },
  textiles: {
    titleEn: 'Turkish Dirac Chiffon & Garments',
    titleSo: 'Marada Dirac & Dharka Turkiga',
    unitSpec: 'USD / 100 Yards',
    currentSpotUSD: 245,
    yoyChangePct: +2.1,
    signalEn: 'Pre-Season Restock — Reserve Istanbul pool slots early',
    signalSo: 'Dalabka Ciidda Ka Hor — Hore u qabso booska kunteenarka Istanbul',
    history: [
      { month: 'Jun', priceIndex: 238, freight40HQ: 3890 },
      { month: 'Jul', priceIndex: 239, freight40HQ: 3860 },
      { month: 'Aug', priceIndex: 241, freight40HQ: 3820 },
      { month: 'Sep', priceIndex: 242, freight40HQ: 3790 },
      { month: 'Oct', priceIndex: 244, freight40HQ: 3770 },
      { month: 'Nov', priceIndex: 245, freight40HQ: 3750 },
    ],
  },
};

export const GlobalEdgeSuite: React.FC = () => {
  const {
    language,
    formatPrice,
    currencyConfigs,
    ordersList,
    containerPools,
    reservePoolCbm,
    issueDigitalLC,
    currentUser,
  } = useMarketplace();

  const [activeModule, setActiveModule] = useState<'finance' | 'consolidation' | 'intelligence'>('finance');

  // Module 1: Trade Finance & Digital e-LC state
  const [selectedOrderKey, setSelectedOrderKey] = useState<string>(ordersList[0]?.id || 'custom');
  const [customDealAmount, setCustomDealAmount] = useState<number>(48000);
  const [financeStructure, setFinanceStructure] = useState<'split_30_70' | 'murabaha_60d'>('split_30_70');
  const [partnerBank, setPartnerBank] = useState('Salaam Somali Bank (Corporate Trade Desk)');
  const [lastIssuedLC, setLastIssuedLC] = useState<string | null>(null);

  // Module 2: Wadaag Container Pool Reservation state
  const [poolCbmInputs, setPoolCbmInputs] = useState<Record<string, number>>({});
  const [poolCargoNotes, setPoolCargoNotes] = useState<Record<string, string>>({});

  // Module 3: Commodity Index & FX Arbitrage state
  const [selectedCommodity, setSelectedCommodity] = useState<'solar' | 'steel' | 'electronics' | 'textiles'>('solar');
  const [fxAmountUSD, setFxAmountUSD] = useState<number>(50000);
  const [targetFxCurrency, setTargetFxCurrency] = useState<Currency>('SOS');

  const activeOrder = ordersList.find((o) => o.id === selectedOrderKey) || null;
  const dealAmountUSD = activeOrder ? activeOrder.totalUSD : customDealAmount;
  const dealTitle = activeOrder ? `${activeOrder.id} · ${activeOrder.title}` : 'Custom Wholesale Container Contract';

  const depositNowUSD = financeStructure === 'split_30_70' ? Math.round(dealAmountUSD * 0.3) : Math.round(dealAmountUSD * 0.2);
  const deferredUSD = dealAmountUSD - depositNowUSD;
  const murabahaMarkupUSD = financeStructure === 'murabaha_60d' ? Math.round(deferredUSD * 0.018) : 0;
  const totalPayableUSD = dealAmountUSD + murabahaMarkupUSD;

  const generateDigitalLCPdf = () => {
    const { lcRef } = issueDigitalLC({
      dealTitle,
      amountUSD: dealAmountUSD,
      bankName: partnerBank,
      structure: financeStructure,
    });
    setLastIssuedLC(lcRef);

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const w = doc.internal.pageSize.getWidth();
    const margin = 14;

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, w, 30, 'F');
    doc.setFillColor(245, 158, 11);
    doc.rect(0, 30, w, 2.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(245, 158, 11);
    doc.text('SUUQBABA DIGITAL e-LC & ESCROW UNDERTAKING', margin, 14);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(226, 232, 240);
    doc.text(`Ref: ${lcRef}  |  Issued: ${new Date().toISOString().slice(0, 10)}  |  ISLAMIC MURABAHA / SPLIT ESCROW`, margin, 23);

    let y = 42;
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('1. Trade Finance & Guarantee Parties', margin, y);

    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Applicant (Consignee): ${currentUser.name} - ${currentUser.companyName}`, margin, y);
    y += 6;
    doc.text(`Corresponding Bank: ${partnerBank}`, margin, y);
    y += 6;
    doc.text(`Underlying Cargo: ${dealTitle.slice(0, 75)}`, margin, y);
    y += 6;
    doc.text(`Payment Structure: ${financeStructure === 'split_30_70' ? '30% Escrow Lock / 70% Upon Port SGS Discharge' : '20% Down / 80% 60-Day Sharia Murabaha Deferred'}`, margin, y);

    y += 12;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, w - margin * 2, 34, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`Contract Value: $${dealAmountUSD.toLocaleString()} USD`, margin + 5, y + 9);
    doc.text(`Initial Escrow Deposit: $${depositNowUSD.toLocaleString()} USD`, margin + 5, y + 17);
    doc.text(`Balance Upon Port Verification / Credit: $${deferredUSD.toLocaleString()} USD`, margin + 5, y + 25);
    doc.text(`Total Undertaking Value: $${totalPayableUSD.toLocaleString()} USD`, w - margin - 5, y + 9, { align: 'right' });

    y += 45;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(
      'Condition Precedent: Deferred tranche releases solely upon clean SGS ISO-17712 seal inspection at Mogadishu, Berbera, or Bossaso seaport with zero unresolved buyer damage claims.',
      margin,
      y,
      { maxWidth: w - margin * 2 }
    );

    doc.save(`SuuqBaba_Digital_eLC_${lcRef}.pdf`);
  };

  // D3 Price Index Scales
  const commodityData = COMMODITY_INDICES[selectedCommodity];
  const chartW = 540;
  const chartH = 190;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 28;

  const { pricePath, areaPath, xPoints } = useMemo(() => {
    const pts = commodityData.history;
    const minP = (d3.min(pts, (d) => d.priceIndex) || 0) * 0.94;
    const maxP = (d3.max(pts, (d) => d.priceIndex) || 100) * 1.03;
    const xScale = d3
      .scalePoint<string>()
      .domain(pts.map((d) => d.month))
      .range([padL, chartW - padR]);
    const yScale = d3
      .scaleLinear()
      .domain([minP, maxP])
      .range([chartH - padB, padT]);

    const lineGen = d3
      .line<CommodityTrendPoint>()
      .x((d) => xScale(d.month) || padL)
      .y((d) => yScale(d.priceIndex))
      .curve(d3.curveMonotoneX);

    const areaGen = d3
      .area<CommodityTrendPoint>()
      .x((d) => xScale(d.month) || padL)
      .y0(chartH - padB)
      .y1((d) => yScale(d.priceIndex))
      .curve(d3.curveMonotoneX);

    return {
      pricePath: lineGen(pts) || '',
      areaPath: areaGen(pts) || '',
      xPoints: pts.map((d) => ({
        ...d,
        cx: xScale(d.month) || padL,
        cy: yScale(d.priceIndex),
      })),
    };
  }, [commodityData]);

  // Zero-spread FX calculation
  const fxConf = currencyConfigs[targetFxCurrency];
  const convertedEscrowAmount = fxAmountUSD * fxConf.rateAgainstUSD;
  const bankSpreadSavingUSD = Math.round(fxAmountUSD * 0.024);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
            <Sparkles className="w-4 h-4" />
            <span>
              {language === 'so'
                ? 'Tignoolajiyada Ka Horraysa Suuqyada Caalamka'
                : 'Next-Gen Global Trade Infrastructure'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            {language === 'so'
              ? 'Deynta Xamuulka (e-LC / Murabaha), Kunteenarka Wadaagga & Xogta Qiimaha'
              : 'Trade Finance (e-LC), Container Pooling & Commodity Intelligence'}
          </h2>
          <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
            {language === 'so'
              ? 'Ka faa\'iidayso adeegyo aan suuqyada kale lahayn: kala bixinta lacagta (30% hadda / 70% marka markabku soo xirto), wadaagga booska kunteenarrada 40ft HQ si aad u badbaadiso 38%, iyo la socodka qiimaha warshadaha caalamka.'
              : 'Outperform traditional wholesale platforms with split-tranche port financing, Sharia-compliant 60-day Murabaha e-LCs, shared 40ft HQ container consolidation pools, and live factory price indices.'}
          </p>
        </div>

        <div className="inline-flex p-1 bg-slate-950 rounded-xl border border-slate-800 shrink-0 overflow-x-auto">
          {[
            {
              id: 'finance',
              icon: Landmark,
              label: language === 'so' ? 'Deynta & e-LC' : 'Trade Finance & e-LC',
            },
            {
              id: 'consolidation',
              icon: Layers,
              label: language === 'so' ? 'Kunteenarka Wadaagga' : 'Wadaag Container Pool',
            },
            {
              id: 'intelligence',
              icon: TrendingUp,
              label: language === 'so' ? 'Qiimaha Suuqa & FX' : 'Price Index & FX Desk',
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeModule === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveModule(tab.id as any)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  active ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* MODULE 1: DIGITAL e-LC, SPLIT ESCROW & MURABAHA FINANCING */}
      {activeModule === 'finance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5 text-xs">
            <div className="border-b border-slate-100 pb-4 space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                {language === 'so'
                  ? 'Habaynta Lacag-Bixinta Qaybsan & Dammaanadda Digital e-LC'
                  : 'Configure Split-Tranche Escrow or Sharia Murabaha Credit'}
              </h3>
              <p className="text-slate-500">
                {language === 'so'
                  ? 'Ha ku xirin 100% lacagtaada badda muddo bil ah. Bixi 20–30% marka la rari doono, inta hartayna bixi marka kunteenarku dekedda yimaado.'
                  : 'Keep working capital liquid while cargo is at sea. Lock factory production with 20–30% escrow and settle the balance after SGS port arrival.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">
                  {language === 'so' ? 'Dooro Dalabka / Heshiiska:' : 'Select Active Order or Custom Deal:'}
                </label>
                <select
                  value={selectedOrderKey}
                  onChange={(e) => setSelectedOrderKey(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:outline-none focus:border-amber-500"
                >
                  {ordersList.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.id} — {o.title} (${o.totalUSD.toLocaleString()})
                    </option>
                  ))}
                  <option value="custom">
                    {language === 'so' ? 'Heshiis Cusub oo Kunteenar ah (Custom Amount)' : 'Custom Wholesale Deal Amount'}
                  </option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">
                  {language === 'so' ? 'Bangiga Wada-Shaqeynta:' : 'Partner Settlement Bank:'}
                </label>
                <select
                  value={partnerBank}
                  onChange={(e) => setPartnerBank(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:outline-none focus:border-amber-500"
                >
                  <option value="Salaam Somali Bank (Corporate Trade Desk)">Salaam Somali Bank (Corporate Trade Desk)</option>
                  <option value="Dahabshiil Bank International (Djibouti / Mogadishu)">Dahabshiil Bank International</option>
                  <option value="Premier Bank Somalia (Trade Finance)">Premier Bank Somalia</option>
                  <option value="Dubai Islamic Bank (Jebel Ali Corridor)">Dubai Islamic Bank (UAE)</option>
                </select>
              </div>
            </div>

            {selectedOrderKey === 'custom' && (
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">
                  {language === 'so' ? 'Qiimaha Heshiiska (USD):' : 'Contract Value (USD):'}
                </label>
                <input
                  type="number"
                  min={5000}
                  step={1000}
                  value={customDealAmount}
                  onChange={(e) => setCustomDealAmount(Math.max(5000, Number(e.target.value)))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 tabular-nums"
                />
              </div>
            )}

            {/* Financing Plan Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFinanceStructure('split_30_70')}
                className={`p-4 rounded-xl border text-left space-y-1.5 transition-colors cursor-pointer ${
                  financeStructure === 'split_30_70'
                    ? 'bg-amber-50/70 border-amber-500'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">30% / 70% Split Escrow</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                    0% Markup
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {language === 'so'
                    ? '30% waxaa lagu xiraa Escrow marka rarka la diyaariyo, 70% waxaad bixisaa marka kunteenarku dekedda yimaado.'
                    : '30% deposited on factory booking, 70% unlocked only after port discharge & SGS inspection.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFinanceStructure('murabaha_60d')}
                className={`p-4 rounded-xl border text-left space-y-1.5 transition-colors cursor-pointer ${
                  financeStructure === 'murabaha_60d'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">20% Down · 60-Day Murabaha</span>
                  <span className="text-[10px] font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded">
                    Sharia Halal
                  </span>
                </div>
                <p className={`text-[11px] leading-relaxed ${financeStructure === 'murabaha_60d' ? 'text-slate-300' : 'text-slate-600'}`}>
                  {language === 'so'
                    ? 'Bixi 20% hadda, 80% u dhiman iska bixi 60 maalmood kadib marka aad alaabta suuqa ku iibiso (Halal Murabaha 1.8%).'
                    : 'Pay 20% upfront, defer 80% for 60 days post-arrival while selling inventory locally (1.8% fixed Murabaha margin).'}
                </p>
              </button>
            </div>

            {/* Tranche Milestone Timeline */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 tabular-nums">
              <div className="font-bold text-slate-900">
                {language === 'so' ? 'Jadwalka Bixinta Lacagta:' : 'Settlement Milestone Breakdown:'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-white border border-slate-200 rounded-lg">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                    1. {language === 'so' ? 'Carbuunta Hadda' : 'Escrow Lock Now'}
                  </span>
                  <span className="text-base font-black text-slate-900">{formatPrice(depositNowUSD)}</span>
                </div>
                <div className="p-3 bg-white border border-slate-200 rounded-lg">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                    2. {financeStructure === 'split_30_70' ? 'Port Arrival (70%)' : '60-Day Post-Discharge'}
                  </span>
                  <span className="text-base font-black text-amber-600">{formatPrice(deferredUSD)}</span>
                </div>
                <div className="p-3 bg-white border border-slate-200 rounded-lg">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                    3. {language === 'so' ? 'Khidmadda Murabaha' : 'Credit Markup'}
                  </span>
                  <span className="text-base font-black text-emerald-700">
                    {murabahaMarkupUSD === 0 ? '$0 (Free)' : formatPrice(murabahaMarkupUSD)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Summary Card & PDF e-LC Issuer */}
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 space-y-5">
            <div className="space-y-1 border-b border-slate-800 pb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                {language === 'so' ? 'Shahaadada Bangiga Digital-ka' : 'Digital Bank Undertaking'}
              </span>
              <h4 className="text-xl font-black text-white tabular-nums">{formatPrice(totalPayableUSD)}</h4>
              <p className="text-xs text-slate-400 truncate">{dealTitle}</p>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300 tabular-nums">
              <div className="flex justify-between">
                <span>{language === 'so' ? 'Raasamaalka Kuu Baaqday Hadda:' : 'Cash Liquidity Preserved Today:'}</span>
                <span className="font-bold text-emerald-400">{formatPrice(deferredUSD)}</span>
              </div>
              <div className="flex justify-between">
                <span>{language === 'so' ? 'Bangiga Dammaanadda:' : 'Issuing Partner Bank:'}</span>
                <span className="font-semibold text-white truncate max-w-[200px]">{partnerBank.split('(')[0]}</span>
              </div>
              <div className="flex justify-between">
                <span>{language === 'so' ? 'Shuruudda SGS & Escrow:' : 'Verification Covenant:'}</span>
                <span className="font-semibold text-amber-300">ISO-17712 Seal Passed</span>
              </div>
            </div>

            {lastIssuedLC && (
              <div className="p-3 bg-emerald-950/60 border border-emerald-500/30 rounded-xl text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  {language === 'so'
                    ? `e-LC #${lastIssuedLC} waa la diiwaangeliyay PDF-na waa la soo dejiyay.`
                    : `e-LC #${lastIssuedLC} issued & audit logged.`}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={generateDigitalLCPdf}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>
                {language === 'so'
                  ? 'Soo Saar Digital e-LC & Soo Deji (PDF)'
                  : 'Issue Digital e-LC Certificate (PDF)'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* MODULE 2: WADAAG SHARED 40FT CONTAINER CONSOLIDATION POOLS */}
      {activeModule === 'consolidation' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {containerPools.map((pool) => {
            const fillPct = Math.min(100, Math.round((pool.reservedCbm / pool.totalCbm) * 100));
            const remainingCbm = Math.max(0, pool.totalCbm - pool.reservedCbm);
            const reserveQty = Math.min(remainingCbm || 1, poolCbmInputs[pool.id] ?? Math.min(6, Math.max(1, remainingCbm)));
            const savingsPct = Math.round(((pool.standardLclPerCbmUSD - pool.ratePerCbmUSD) / pool.standardLclPerCbmUSD) * 100);

            return (
              <div
                key={pool.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 text-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                      {pool.code}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${
                        pool.status === 'Closing Soon'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : pool.status === 'Sealed & Sailing'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-blue-50 text-blue-800 border border-blue-200'
                      }`}
                    >
                      {pool.status}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{pool.routeTitle}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">{pool.categoryFocus}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 p-3 bg-slate-50 border border-slate-200 rounded-xl tabular-nums">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                        {language === 'so' ? 'Qiimaha Wadaagga' : 'Syndicate Rate'}
                      </span>
                      <span className="text-base font-black text-emerald-700">
                        ${pool.ratePerCbmUSD}/CBM
                      </span>
                      <span className="text-[10px] text-slate-400 line-through block">
                        LCL ${pool.standardLclPerCbmUSD}/CBM
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                        {language === 'so' ? 'Dhimista' : 'Freight Savings'}
                      </span>
                      <span className="text-base font-black text-amber-600">-{savingsPct}%</span>
                      <span className="text-[10px] text-slate-500 block">
                        Departs {pool.departureDate}
                      </span>
                    </div>
                  </div>

                  {/* CBM Progress Bar */}
                  <div className="space-y-1.5 tabular-nums">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-semibold text-slate-700">
                        {pool.reservedCbm} / {pool.totalCbm} CBM ({pool.merchantsCount} merchants)
                      </span>
                      <span className="font-bold text-slate-900">{remainingCbm} CBM left</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          fillPct >= 85 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </div>

                  {(pool.yourReservedCbm || 0) > 0 && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 font-bold flex items-center justify-between tabular-nums">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        {language === 'so' ? 'Booskaaga La Qabsaday:' : 'Your Reserved Slot:'}
                      </span>
                      <span>{pool.yourReservedCbm} CBM</span>
                    </div>
                  )}
                </div>

                {remainingCbm > 0 ? (
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={remainingCbm}
                        value={reserveQty}
                        onChange={(e) =>
                          setPoolCbmInputs((prev) => ({
                            ...prev,
                            [pool.id]: Math.min(remainingCbm, Math.max(1, Number(e.target.value))),
                          }))
                        }
                        className="w-20 px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900 tabular-nums"
                      />
                      <input
                        type="text"
                        value={poolCargoNotes[pool.id] || ''}
                        onChange={(e) =>
                          setPoolCargoNotes((prev) => ({ ...prev, [pool.id]: e.target.value }))
                        }
                        placeholder={language === 'so' ? 'Nooca alaabtaada...' : 'Cargo note (optional)...'}
                        className="flex-1 px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => reservePoolCbm(pool.id, reserveQty, poolCargoNotes[pool.id])}
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer tabular-nums"
                    >
                      <Ship className="w-4 h-4 text-amber-400" />
                      <span>
                        {language === 'so'
                          ? `Qabso ${reserveQty} CBM ($${reserveQty * pool.ratePerCbmUSD})`
                          : `Reserve ${reserveQty} CBM ($${reserveQty * pool.ratePerCbmUSD})`}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="p-2.5 bg-slate-100 rounded-xl text-center font-bold text-slate-600">
                    {language === 'so' ? 'Kunteenarkan Waa La Xiray (Full)' : 'Pool Full — Sealed for Departure'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODULE 3: LIVE COMMODITY PRICE INDEX (D3) & ZERO-SPREAD FX ENGINE */}
      {activeModule === 'intelligence' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: D3 Commodity Spot Index Chart */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 block">
                  {language === 'so' ? 'Xogta Qiimaha Warshadaha (6 Bilood)' : '6-Month Factory Price Index'}
                </span>
                <h4 className="font-bold text-slate-900 text-base">
                  {language === 'so' ? commodityData.titleSo : commodityData.titleEn}
                </h4>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
                {(['solar', 'steel', 'electronics', 'textiles'] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedCommodity(key)}
                    className={`px-2.5 py-1 rounded-lg capitalize transition-colors cursor-pointer ${
                      selectedCommodity === key ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2 tabular-nums">
              <div>
                <span className="text-2xl font-black text-slate-900">
                  {formatPrice(commodityData.currentSpotUSD)}
                </span>
                <span className="text-xs text-slate-500 ml-2">{commodityData.unitSpec}</span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                  commodityData.yoyChangePct <= 0
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {commodityData.yoyChangePct > 0 ? `+${commodityData.yoyChangePct}%` : `${commodityData.yoyChangePct}%`} (6M)
              </span>
            </div>

            {/* D3 Area + Line Chart */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto">
                <defs>
                  <linearGradient id="commodityFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path d={areaPath} fill="url(#commodityFill)" />
                <path d={pricePath} fill="none" stroke="#d97706" strokeWidth={2.5} />
                {xPoints.map((pt) => (
                  <g key={pt.month}>
                    <circle cx={pt.cx} cy={pt.cy} r={4} fill="#0f172a" stroke="#f59e0b" strokeWidth={2} />
                    <text
                      x={pt.cx}
                      y={pt.cy - 9}
                      textAnchor="middle"
                      className="text-[10px] font-bold fill-slate-700"
                    >
                      ${pt.priceIndex}
                    </text>
                    <text
                      x={pt.cx}
                      y={chartH - 8}
                      textAnchor="middle"
                      className="text-[10px] font-semibold fill-slate-500"
                    >
                      {pt.month}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-950 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold block">
                  {language === 'so' ? 'Talo Iibsi (Procurement Signal):' : 'Market Procurement Signal:'}
                </strong>
                <span>{language === 'so' ? commodityData.signalSo : commodityData.signalEn}</span>
              </div>
            </div>
          </div>

          {/* Right: Zero-Spread Escrow Currency Settlement & FX Hedge Desk */}
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 space-y-5 text-xs">
            <div className="border-b border-slate-800 pb-4 space-y-1">
              <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-wider text-[11px]">
                <Globe className="w-4 h-4" />
                <span>{language === 'so' ? 'Sarifka Tooska ah ee Escrow (0% Spread)' : 'Zero-Spread Multi-Currency Escrow FX'}</span>
              </div>
              <h4 className="text-lg font-black text-white">
                {language === 'so' ? 'Xisaabi Lacagta Kunteenarka ee Lacagaha Caalamka' : 'Live Contract Settlement Parity'}
              </h4>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1.5">
                  {language === 'so' ? 'Qaddarka Heshiiska ($ USD):' : 'Escrow Principal (USD):'}
                </label>
                <input
                  type="number"
                  min={500}
                  step={500}
                  value={fxAmountUSD}
                  onChange={(e) => setFxAmountUSD(Math.max(500, Number(e.target.value)))}
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl font-bold text-white tabular-nums focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1.5">
                  {language === 'so' ? 'Lacagta Bixinta (Settlement Currency):' : 'Target Settlement Currency:'}
                </label>
                <select
                  value={targetFxCurrency}
                  onChange={(e) => setTargetFxCurrency(e.target.value as Currency)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl font-semibold text-white focus:outline-none focus:border-amber-500"
                >
                  {(Object.keys(currencyConfigs) as Currency[]).map((code) => (
                    <option key={code} value={code}>
                      {currencyConfigs[code].flag} {code} — {language === 'so' ? currencyConfigs[code].nameSo : currencyConfigs[code].nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2 tabular-nums">
              <div className="flex justify-between text-slate-400">
                <span>Parity Rate:</span>
                <span className="font-mono text-amber-400">
                  1 USD = {fxConf.rateAgainstUSD.toLocaleString()} {fxConf.code}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-1">
                <span className="font-semibold text-slate-200">
                  {language === 'so' ? 'Wadarta Lacagta:' : 'Escrow Equivalent:'}
                </span>
                <span className="text-xl font-black text-white">
                  {convertedEscrowAmount.toLocaleString(undefined, { maximumFractionDigits: 0 })} {fxConf.code}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between text-emerald-400 font-bold">
                <span>
                  {language === 'so' ? 'Lacagta Aad Ka Badbaaday Bangiyada (2.4%):' : 'Saved vs Traditional Bank Wire (2.4%):'}
                </span>
                <span>+{formatPrice(bankSpreadSavingUSD)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
