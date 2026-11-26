import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  Ship,
  Anchor,
  Clock,
  ShieldCheck,
  Calculator,
  ArrowRight,
  Boxes,
  FileText,
  CheckCircle2,
  HelpCircle,
  BadgePercent,
  FileCheck,
  Building2,
  DollarSign,
  TrendingUp,
  Layers,
} from 'lucide-react';

export const FreightCalculator: React.FC = () => {
  const { language, formatPrice, setActiveTab, setIsRFQModalOpen, showToast, wholesaleProducts } = useMarketplace();

  // Tab switch: Ocean Freight vs Somali Customs Clearance vs Container CBM & Profit Optimizer
  const [calculatorTab, setCalculatorTab] = useState<'freight' | 'customs' | 'optimizer'>('freight');

  // Container Load CBM & Profit Optimizer state
  const [optProductId, setOptProductId] = useState<string>(wholesaleProducts[0]?.id || '');
  const [optContainerSize, setOptContainerSize] = useState<'40hq' | '20ft'>('40hq');
  const [cartonLengthCm, setCartonLengthCm] = useState<number>(60);
  const [cartonWidthCm, setCartonWidthCm] = useState<number>(45);
  const [cartonHeightCm, setCartonHeightCm] = useState<number>(38);
  const [cartonWeightKg, setCartonWeightKg] = useState<number>(22);
  const [cartonsCount, setCartonsCount] = useState<number>(480);
  const [unitsPerCarton, setUnitsPerCarton] = useState<number>(4);
  const [fobUnitCostUSD, setFobUnitCostUSD] = useState<number>(38);
  const [targetWholesaleSellUSD, setTargetWholesaleSellUSD] = useState<number>(56);

  // Sea freight fields
  const [originPort, setOriginPort] = useState('Jebel Ali Port (Dubai, UAE)');
  const [destinationPort, setDestinationPort] = useState('Dekedda Weyn ee Muqdisho (Mogadishu)');
  const [cargoType, setCargoType] = useState<'40hq' | '20ft' | 'lcl'>('40hq');
  const [cargoWeightTons, setCargoWeightTons] = useState(22);
  const [includeInsurance, setIncludeInsurance] = useState(true);
  const [includeInspection, setIncludeInspection] = useState(true);

  // Customs Duty fields
  const [customsPort, setCustomsPort] = useState<'muqdisho' | 'berbera' | 'bossaso' | 'kismayo'>('muqdisho');
  const [commodityCategory, setCommodityCategory] = useState<'solar' | 'building' | 'electronics' | 'textiles' | 'general'>('solar');
  const [declaredValueUSD, setDeclaredValueUSD] = useState(35000);
  const [customsContainerSize, setCustomsContainerSize] = useState<'40hq' | '20ft'>('40hq');

  // Sea freight rate calculation logic based on ports & container size
  let baseFreightUSD = 3200;
  let transitDays = 14;

  if (originPort.includes('Guangzhou') || originPort.includes('Ningbo')) {
    transitDays = 22;
    if (cargoType === '40hq') baseFreightUSD = 4400;
    else if (cargoType === '20ft') baseFreightUSD = 2800;
    else baseFreightUSD = 1200;
  } else if (originPort.includes('Istanbul')) {
    transitDays = 18;
    if (cargoType === '40hq') baseFreightUSD = 3900;
    else if (cargoType === '20ft') baseFreightUSD = 2400;
    else baseFreightUSD = 950;
  } else {
    // Dubai Jebel Ali
    transitDays = 7;
    if (cargoType === '40hq') baseFreightUSD = 2800;
    else if (cargoType === '20ft') baseFreightUSD = 1800;
    else baseFreightUSD = 650;
  }

  // Destination port adjustments
  if (destinationPort.includes('Berbera')) {
    transitDays = Math.max(5, transitDays - 2);
  } else if (destinationPort.includes('Bossaso')) {
    transitDays = Math.max(6, transitDays - 1);
  }

  const portHandlingFeeUSD = cargoType === '40hq' ? 450 : cargoType === '20ft' ? 300 : 150;
  const insuranceFeeUSD = includeInsurance ? (cargoType === '40hq' ? 220 : 140) : 0;
  const totalFreightEstimateUSD = baseFreightUSD + portHandlingFeeUSD + insuranceFeeUSD;

  // Customs calculations
  const tariffRates = {
    solar: {
      rate: 0,
      hsCode: '8504.40 / 8541.40',
      labelEn: 'Solar & Renewable Energy (0% Clean Energy Exemption)',
      labelSo: 'Cadceedda & Tamarta Nadiifka ah (0% Dhiirigelin Qaran)',
      notesSo: 'Dowladda ayaa ka dhaaftay canshuurta si kor loogu qaado tamarta cadceedda.',
    },
    building: {
      rate: 5,
      hsCode: '7214.20 / 6810.11',
      labelEn: 'Steel Rebars & Construction Materials (5% Industrial Duty)',
      labelSo: 'Biraha Dhismaha & Sibirka (5% Canshuur Warshadeed)',
      notesSo: 'Kastamka wuxuu ku xisaabiyaa miisaanka metric ton ee kunteenarka.',
    },
    electronics: {
      rate: 8,
      hsCode: '8517.13 / 8471.30',
      labelEn: 'Smartphones, Laptops & Telecom (8% Duty)',
      labelSo: 'Taleefannada, Laptop-yada & Isgaarsiinta (8%)',
      notesSo: 'Waxaa weheliya hubinta IMEI iyo shahaadada CE ee warshadda.',
    },
    textiles: {
      rate: 7.5,
      hsCode: '5208.52 / 6204.42',
      labelEn: 'Fabrics, Dirac Chiffon & Garments (7.5% Duty)',
      labelSo: 'Dharka, Marada Dirac & Xargaha (7.5% Canshuur)',
      notesSo: 'Canshuur go’an oo ku saleysan tirada duubabka kunteenarka ku jira.',
    },
    general: {
      rate: 10,
      hsCode: '8479.89',
      labelEn: 'General Commercial Cargo (10% Standard Tariff)',
      labelSo: 'Alaabta Ganacsiga Guud (10% Tarifada Caadiga ah)',
      notesSo: 'Qiimeynta caadiga ah ee shixnadaha jumlada ah.',
    },
  };

  const currentTariff = tariffRates[commodityCategory];
  const dutyAmountUSD = (declaredValueUSD * currentTariff.rate) / 100;
  const wharfageUSD =
    customsPort === 'berbera'
      ? customsContainerSize === '40hq'
        ? 340
        : 190
      : customsContainerSize === '40hq'
      ? 380
      : 220;
  const declarationFeeUSD = 85;
  const totalCustomsUSD = dutyAmountUSD + wharfageUSD + declarationFeeUSD;

  const handleBookFreight = () => {
    showToast(
      language === 'so'
        ? `Qiyaasta xamuulka ee ${originPort} -> ${destinationPort} waa la keydiyay! Kooxda xamuulka ayaa kula soo xiriiraysa.`
        : `Freight quote for ${originPort} -> ${destinationPort} saved! Logistics desk will contact you.`
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1">
            <Ship className="w-4 h-4" />
            <span>{language === 'so' ? 'Xisaabiyaha Xamuulka & Dekedaha' : 'Ocean Freight & Port Clearance Calculator'}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'so' ? 'Qiimaha Tooska ah ee Kunteenarrada' : 'Direct Container Logistics'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {language === 'so' ? 'Xisaabiyaha Xamuulka & Kastamka' : 'Freight & Port Clearance Estimator'}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {language === 'so'
              ? 'Xisaabi qiimaha dhoofinta kunteenarka (20ft / 40ft HQ), waqtiga markabka, kharashka kastamka iyo canshuuraha furashada Dekedda Muqdisho, DP World Berbera, iyo Boosaaso.'
              : 'Calculate ocean freight rates, transit voyage duration, and port customs duties for containers destined to Somali seaports.'}
          </p>
        </div>

        {/* Tab Toggle: Freight vs Customs vs CBM Profit Optimizer */}
        <div className="flex items-center p-1 bg-slate-100 rounded-xl text-xs font-bold shrink-0 border border-slate-200 overflow-x-auto">
          <button
            type="button"
            onClick={() => setCalculatorTab('freight')}
            className={`px-3.5 py-2 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              calculatorTab === 'freight'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Ship className="w-3.5 h-3.5" />
            <span>{language === 'so' ? 'Xamuulka Badda' : 'Ocean Freight'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCalculatorTab('customs')}
            className={`px-3.5 py-2 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              calculatorTab === 'customs'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BadgePercent className="w-3.5 h-3.5 text-amber-400" />
            <span>{language === 'so' ? 'Canshuuraha & Kastamka' : 'Customs & Tariffs'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCalculatorTab('optimizer')}
            className={`px-3.5 py-2 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              calculatorTab === 'optimizer'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{language === 'so' ? 'CBM & Faa\'iidada Kunteenarka' : 'CBM & Profit Optimizer'}</span>
          </button>
        </div>
      </div>

      {calculatorTab === 'optimizer' ? (() => {
        const maxCbm = optContainerSize === '40hq' ? 68.0 : 33.0;
        const maxPayloadKg = optContainerSize === '40hq' ? 28000 : 24000;
        const cartonCbm = Math.max(0.001, (cartonLengthCm * cartonWidthCm * cartonHeightCm) / 1_000_000);
        const totalCbm = cartonCbm * cartonsCount;
        const totalWeightKg = cartonWeightKg * cartonsCount;
        const cbmUtilizationPct = Math.min(100, (totalCbm / maxCbm) * 100);
        const weightUtilizationPct = Math.min(100, (totalWeightKg / maxPayloadKg) * 100);
        const isOverCapacity = totalCbm > maxCbm || totalWeightKg > maxPayloadKg;
        const maxCartonsByVolume = Math.floor((maxCbm * 0.95) / cartonCbm);
        const maxCartonsByWeight = Math.floor(maxPayloadKg / Math.max(0.1, cartonWeightKg));
        const optimalMaxCartons = Math.max(1, Math.min(maxCartonsByVolume, maxCartonsByWeight));
        const extraCartonsRoom = Math.max(0, optimalMaxCartons - cartonsCount);

        const totalUnits = Math.max(1, cartonsCount * unitsPerCarton);
        const estFreightPortUSD = optContainerSize === '40hq' ? 3550 : 2350;
        const estCustomsDutyUSD = Math.round(totalUnits * fobUnitCostUSD * 0.05) + 420;
        const totalFobUSD = totalUnits * fobUnitCostUSD;
        const totalLandedUSD = totalFobUSD + estFreightPortUSD + estCustomsDutyUSD;
        const landedPerUnitUSD = totalLandedUSD / totalUnits;
        const freightPerUnitUSD = (estFreightPortUSD + estCustomsDutyUSD) / totalUnits;
        const grossRevenueUSD = totalUnits * targetWholesaleSellUSD;
        const netProfitUSD = grossRevenueUSD - totalLandedUSD;
        const marginPct = grossRevenueUSD > 0 ? (netProfitUSD / grossRevenueUSD) * 100 : 0;

        // Freight savings per unit if loaded to 95% optimal density
        const optUnits = Math.max(1, optimalMaxCartons * unitsPerCarton);
        const optFreightPerUnit = (estFreightPortUSD + Math.round(optUnits * fobUnitCostUSD * 0.05) + 420) / optUnits;
        const savingsPerUnit = Math.max(0, freightPerUnitUSD - optFreightPerUnit);

        const totalBays = 24;
        const filledBays = Math.min(totalBays, Math.round((cbmUtilizationPct / 100) * totalBays));

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Container & Carton Input Config */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-bold text-slate-900 text-base">
                    {language === 'so'
                      ? 'Cabirka Kunteenarka (CBM) & Xisaabinta Faa\'iidada'
                      : 'Container Packing Density & Landed Margin Model'}
                  </h3>
                </div>
                <span className="text-[11px] font-mono font-bold text-slate-500">
                  {optContainerSize === '40hq' ? '68.0 CBM / 28 MT Max' : '33.0 CBM / 24 MT Max'}
                </span>
              </div>

              {/* Catalog Product Preset Loader */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">
                  {language === 'so' ? 'Ka Soo Qaad Alaabta SuuqBaba (Preset):' : 'Load Dimensions from Catalog Product:'}
                </label>
                <select
                  value={optProductId}
                  onChange={(e) => {
                    const prod = wholesaleProducts.find((p) => p.id === e.target.value);
                    setOptProductId(e.target.value);
                    if (prod) {
                      const tierPrice = prod.priceTiers[prod.priceTiers.length - 1]?.priceUSD || prod.priceTiers[0].priceUSD;
                      setFobUnitCostUSD(tierPrice);
                      setTargetWholesaleSellUSD(Math.round(tierPrice * 1.42));
                    }
                  }}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:outline-none focus:border-emerald-500"
                >
                  {wholesaleProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {language === 'so' ? p.titleSo : p.title} (${p.priceTiers[p.priceTiers.length - 1].priceUSD}/{p.unit})
                    </option>
                  ))}
                </select>
              </div>

              {/* Container Size Selector */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: '40hq', label: '40ft High-Cube', meta: '68.0 CBM · 28,000 kg' },
                  { id: '20ft', label: '20ft Standard', meta: '33.0 CBM · 24,000 kg' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setOptContainerSize(c.id as '40hq' | '20ft')}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      optContainerSize === c.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-bold text-sm">{c.label}</div>
                    <div className={`text-[11px] font-mono ${optContainerSize === c.id ? 'text-amber-400' : 'text-slate-500'}`}>
                      {c.meta}
                    </div>
                  </button>
                ))}
              </div>

              {/* Carton Dimensions Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Length (cm)</label>
                  <input
                    type="number"
                    min={5}
                    value={cartonLengthCm}
                    onChange={(e) => setCartonLengthCm(Math.max(5, Number(e.target.value)))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Width (cm)</label>
                  <input
                    type="number"
                    min={5}
                    value={cartonWidthCm}
                    onChange={(e) => setCartonWidthCm(Math.max(5, Number(e.target.value)))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Height (cm)</label>
                  <input
                    type="number"
                    min={5}
                    value={cartonHeightCm}
                    onChange={(e) => setCartonHeightCm(Math.max(5, Number(e.target.value)))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Weight (kg/ctn)</label>
                  <input
                    type="number"
                    min={1}
                    value={cartonWeightKg}
                    onChange={(e) => setCartonWeightKg(Math.max(1, Number(e.target.value)))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900 tabular-nums"
                  />
                </div>
              </div>

              {/* Quantity & Commercial Economics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">
                    {language === 'so' ? 'Kartoonada' : 'Total Cartons'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={cartonsCount}
                    onChange={(e) => setCartonsCount(Math.max(1, Number(e.target.value)))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">
                    {language === 'so' ? 'Xabbo / Kartoon' : 'Units / Carton'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={unitsPerCarton}
                    onChange={(e) => setUnitsPerCarton(Math.max(1, Number(e.target.value)))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">FOB Unit ($)</label>
                  <input
                    type="number"
                    min={1}
                    value={fobUnitCostUSD}
                    onChange={(e) => setFobUnitCostUSD(Math.max(1, Number(e.target.value)))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">
                    {language === 'so' ? 'Iibka Suuqa ($)' : 'Local Resale ($)'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={targetWholesaleSellUSD}
                    onChange={(e) => setTargetWholesaleSellUSD(Math.max(1, Number(e.target.value)))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-emerald-700 tabular-nums"
                  />
                </div>
              </div>

              {/* Visual Container Bay Capacity Matrix */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    {language === 'so' ? 'Buuxsanaanta Kunteenarka (24-Bay Visual)' : 'Container Bay Load Density (24-Bay Grid)'}
                  </span>
                  <span className={`font-mono font-bold tabular-nums ${isOverCapacity ? 'text-red-600' : 'text-emerald-700'}`}>
                    {totalCbm.toFixed(1)} / {maxCbm.toFixed(1)} CBM ({cbmUtilizationPct.toFixed(1)}%)
                  </span>
                </div>

                <div className="grid grid-cols-12 gap-1.5">
                  {Array.from({ length: totalBays }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-5 rounded-sm transition-colors ${
                        idx < filledBays
                          ? isOverCapacity
                            ? 'bg-red-500'
                            : 'bg-amber-500'
                          : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 tabular-nums">
                  <span>
                    {language === 'so' ? 'Miisaanka Guud:' : 'Gross Weight:'}{' '}
                    <strong className={totalWeightKg > maxPayloadKg ? 'text-red-600' : 'text-slate-900'}>
                      {totalWeightKg.toLocaleString()} / {maxPayloadKg.toLocaleString()} kg ({weightUtilizationPct.toFixed(0)}%)
                    </strong>
                  </span>
                  {extraCartonsRoom > 0 && !isOverCapacity && (
                    <button
                      type="button"
                      onClick={() => setCartonsCount(optimalMaxCartons)}
                      className="text-emerald-700 hover:text-emerald-800 font-bold underline cursor-pointer"
                    >
                      {language === 'so'
                        ? `+ Buuxi ${extraCartonsRoom} kartoon oo haray (95% Load)`
                        : `+ Pack ${extraCartonsRoom} more cartons (Maximize to 95%)`}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Landed Unit Economics & Net Profit Card */}
            <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-5 shadow-xl sticky top-24">
              <div className="border-b border-slate-800 pb-4 space-y-1">
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider block">
                  {language === 'so' ? 'Xisaabinta Faa\'iidada Kunteenarka' : 'Container Unit Economics & ROI'}
                </span>
                <h3 className="text-xl font-black text-white tabular-nums">
                  {totalUnits.toLocaleString()} {language === 'so' ? 'Xabbo (Units)' : 'Total Units'}
                </h3>
                <p className="text-xs text-slate-400 tabular-nums">
                  {cartonsCount} cartons × {unitsPerCarton} units/ctn · {optContainerSize.toUpperCase()}
                </p>
              </div>

              <div className="space-y-3 text-xs tabular-nums">
                <div className="flex justify-between text-slate-300">
                  <span>{language === 'so' ? 'Qiimaha Warshadda (FOB Total):' : 'Total Factory FOB Cost:'}</span>
                  <span className="font-bold text-white">{formatPrice(totalFobUSD)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>{language === 'so' ? 'Xamuulka Badda & Dekedda:' : 'Est. Ocean Freight & Insurance:'}</span>
                  <span className="font-bold text-white">{formatPrice(estFreightPortUSD)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>{language === 'so' ? 'Kastamka & Wharfage:' : 'Est. Customs & Port Clearance:'}</span>
                  <span className="font-bold text-white">{formatPrice(estCustomsDutyUSD)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-800 text-slate-200">
                  <span className="font-bold">{language === 'so' ? 'Qiimaha Xabbada ee Soo Dagtay:' : 'True Landed Cost / Unit:'}</span>
                  <span className="font-black text-amber-400 text-base">{formatPrice(landedPerUnitUSD)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>{language === 'so' ? 'Kharashka Xamuulka Xabbadiiba:' : 'Logistics Overhead / Unit:'}</span>
                  <span className="font-mono text-slate-300">{formatPrice(freightPerUnitUSD)}</span>
                </div>
              </div>

              {/* Net Profit Highlight */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 tabular-nums">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-semibold">
                    {language === 'so' ? 'Dakhliga Iibka Jumlada:' : 'Gross Container Revenue:'}
                  </span>
                  <span className="font-bold text-white">{formatPrice(grossRevenueUSD)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-emerald-400">
                    {language === 'so' ? 'Faa\'iidada Saafiga ah:' : 'Projected Net Profit:'}
                  </span>
                  <span className={`text-2xl font-black ${netProfitUSD >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {formatPrice(netProfitUSD)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{language === 'so' ? 'Heerka Faa\'iidada:' : 'Net Margin:'}</span>
                  <span className="font-bold text-white">{marginPct.toFixed(1)}%</span>
                </div>
              </div>

              {savingsPerUnit > 0.05 && (
                <div className="p-3 bg-emerald-950/60 border border-emerald-500/30 rounded-xl text-[11px] text-emerald-200 leading-relaxed tabular-nums">
                  <strong className="text-emerald-300 block mb-0.5">
                    {language === 'so' ? 'Talo Ku Saabsan Xamuulka:' : 'Load Density Optimization:'}
                  </strong>
                  {language === 'so'
                    ? `Kunteenarkan waxaa ku bannaan boos u dhigma ${extraCartonsRoom} kartoon. Buuxinta ilaa 95% waxay dhimaysaa kharashka xamuulka xabbadiiba ${formatPrice(savingsPerUnit)}.`
                    : `Container has space for ${extraCartonsRoom} more cartons. Packing to 95% drops per-unit shipping cost by ${formatPrice(savingsPerUnit)}/unit.`}
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsRFQModalOpen(true)}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <TrendingUp className="w-4 h-4" />
                <span>{language === 'so' ? 'U Dir Warshadda Dalabka Kunteenarkan (RFQ)' : 'Request Factory Quote for Load'}</span>
              </button>
            </div>
          </div>
        );
      })() : calculatorTab === 'freight' ? (
        /* TAB 1: OCEAN FREIGHT CALCULATOR */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form: Route & Cargo Details */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Calculator className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'so' ? 'Dooro Wadada Xamuulka & Kunteenarka' : 'Configure Sourcing Route & Cargo'}
              </h3>
            </div>

            <div className="space-y-4 text-xs">
              {/* Origin & Destination Ports */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                    <Anchor className="w-3.5 h-3.5 text-amber-500" />
                    <span>{language === 'so' ? 'Dekedda Dhoofinta (Origin)' : 'Origin Port / Free Zone'}</span>
                  </label>
                  <select
                    value={originPort}
                    onChange={(e) => setOriginPort(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-semibold focus:outline-none focus:border-amber-500"
                  >
                    <option value="Jebel Ali Port (Dubai, UAE)">Jebel Ali Port (Dubai, UAE)</option>
                    <option value="Guangzhou Port (Guangdong, China)">Guangzhou Port (Guangdong, China)</option>
                    <option value="Ningbo-Zhoushan Port (China)">Ningbo-Zhoushan Port (China)</option>
                    <option value="Ambarli Port (Istanbul, Turkey)">Ambarli Port (Istanbul, Turkey)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                    <Ship className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{language === 'so' ? 'Dekedda Soo Dajinta (Destination)' : 'Somali Seaport of Discharge'}</span>
                  </label>
                  <select
                    value={destinationPort}
                    onChange={(e) => setDestinationPort(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-semibold focus:outline-none focus:border-amber-500"
                  >
                    <option value="Dekedda Weyn ee Muqdisho (Mogadishu)">Dekedda Weyn ee Muqdisho (Mogadishu Port)</option>
                    <option value="Dekedda Berbera (DP World Berbera)">Dekedda Berbera (DP World Berbera)</option>
                    <option value="Dekedda Caalamiga ah ee Boosaaso (Bossaso)">Dekedda Caalamiga ah ee Boosaaso (Bossaso Port)</option>
                    <option value="Dekedda Kismaayo (Kismayo Port)">Dekedda Kismaayo (Kismayo Port)</option>
                  </select>
                </div>
              </div>

              {/* Container Size Selection */}
              <div>
                <label className="font-bold text-slate-700 block mb-2">
                  {language === 'so' ? 'Cabbirka Xamuulka & Kunteenarka' : 'Container Size / Consignment Type'}
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    {
                      id: '40hq',
                      title: '40ft High Cube',
                      specs: '68 CBM · 28 Tons Max',
                      popular: true,
                    },
                    {
                      id: '20ft',
                      title: '20ft Standard',
                      specs: '33 CBM · 21 Tons Max',
                    },
                    {
                      id: 'lcl',
                      title: 'LCL Groupage',
                      specs: 'Part Container (Palletized)',
                    },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCargoType(c.id as any)}
                      className={`p-3 rounded-xl border text-left transition-all relative ${
                        cargoType === c.id
                          ? 'border-amber-500 bg-amber-50/70 shadow-sm ring-1 ring-amber-500'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      {c.popular && (
                        <span className="absolute -top-2 right-2 text-[9px] font-bold px-1.5 py-0.5 bg-amber-500 text-slate-950 rounded">
                          POPULAR
                        </span>
                      )}
                      <span className="font-bold text-slate-900 block text-xs">{c.title}</span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">{c.specs}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Weight Slider */}
              <div>
                <div className="flex justify-between items-center mb-1.5 font-bold text-slate-700">
                  <span>{language === 'so' ? 'Miisaanka Xamuulka (Tons)' : 'Estimated Cargo Weight (Metric Tons)'}</span>
                  <span className="text-amber-600 font-extrabold tabular-nums">{cargoWeightTons} Tons</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={28}
                  value={cargoWeightTons}
                  onChange={(e) => setCargoWeightTons(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Addons Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeInsurance}
                    onChange={(e) => setIncludeInsurance(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-amber-500"
                  />
                  <span className="font-semibold text-slate-800">
                    {language === 'so' ? 'Ku dar Caymiska Badda ee 100% (All-Risk Marine Insurance)' : 'Include All-Risk Marine Ocean Cargo Insurance'}
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeInspection}
                    onChange={(e) => setIncludeInspection(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-amber-500"
                  />
                  <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                    <span>{language === 'so' ? 'Baaritaanka Tayada SGS ee Dekedda Ka Hor' : 'SGS / Bureau Veritas Pre-Shipment Container Audit'}</span>
                    <span className="px-1.5 py-0.2 text-[10px] bg-emerald-100 text-emerald-800 rounded font-bold">
                      FREE WITH TRADE ASSURANCE
                    </span>
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Right Summary Card: Sea Freight Quote */}
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl sticky top-24">
            <div className="space-y-1 pb-4 border-b border-slate-800">
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block">
                {language === 'so' ? 'Qiyaasta Kharashka Xamuulka' : 'Freight Quotation Summary'}
              </span>
              <h3 className="text-xl font-black text-white">{cargoType.toUpperCase()} Container Slot</h3>
              <p className="text-xs text-slate-400">
                {originPort.split('(')[0]} → {destinationPort.split('(')[0]}
              </p>
            </div>

            {/* Ocean Transit Duration */}
            <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    {language === 'so' ? 'Waqtiga Markabka Badda' : 'Estimated Voyage Lead Time'}
                  </span>
                  <span className="text-base font-extrabold text-white">
                    {transitDays} {language === 'so' ? 'Maalmood oo Toos ah' : 'Days Port-to-Port'}
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold rounded">
                Guaranteed Lead Time
              </span>
            </div>

            {/* Line-item cost breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>{language === 'so' ? 'Xamuulka Badda (Ocean Freight)' : 'Ocean Freight Base Rate'}:</span>
                <span className="font-bold text-white tabular-nums">{formatPrice(baseFreightUSD)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>{language === 'so' ? 'Khidmadda Dekedda & Xammuulka' : 'Terminal Handling & Port Gate'}:</span>
                <span className="font-bold text-white tabular-nums">{formatPrice(portHandlingFeeUSD)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>{language === 'so' ? 'Caymiska Xamuulka Badda' : 'Marine Cargo Insurance'}:</span>
                <span className="font-bold text-white tabular-nums">
                  {includeInsurance ? formatPrice(insuranceFeeUSD) : '$0'}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>{language === 'so' ? 'Baaritaanka Tayada SGS' : 'SGS Pre-Shipment Audit'}:</span>
                <span className="font-bold text-emerald-400">FREE ($0)</span>
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between items-baseline">
                <span className="text-sm font-bold text-white">
                  {language === 'so' ? 'Wadarta Xamuulka' : 'Estimated Freight Total'}:
                </span>
                <span className="text-2xl font-black text-amber-400 tabular-nums">
                  {formatPrice(totalFreightEstimateUSD)}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  {language === 'so'
                    ? 'Waxaa lagu dhex daray Maraakiibta tooska ah ee Maersk, MSC, iyo DP World.'
                    : 'Booked directly with Maersk, MSC, and DP World maritime logistics lines.'}
                </span>
              </div>

              <button
                onClick={handleBookFreight}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <Ship className="w-4 h-4" />
                <span>{language === 'so' ? 'Diiwaangeli Qiyaastan Xamuulka' : 'Lock in Freight Estimate'}</span>
              </button>

              <button
                onClick={() => setIsRFQModalOpen(true)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl border border-slate-700 transition-colors flex items-center justify-center gap-2"
              >
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'so' ? 'Gali RFQ ay ku Jirto Xamuulku' : 'Attach Freight to Sourcing RFQ'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: SOMALI PORT CUSTOMS DUTIES & CLEARANCE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form: Customs Tariff Configuration */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <BadgePercent className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'so' ? 'Xisaabiyaha Canshuuraha & Dekedaha Soomaaliya' : 'Somali Port Customs & Tariff Calculator'}
              </h3>
            </div>

            <div className="space-y-5 text-xs">
              {/* Port Selector */}
              <div>
                <label className="font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                  <Anchor className="w-3.5 h-3.5 text-amber-500" />
                  <span>{language === 'so' ? 'Dooro Dekedda Furashada (Clearance Port)' : 'Select Destination Seaport'}</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'muqdisho', name: 'Muqdisho (MPA)', sub: 'Mogadishu Port' },
                    { id: 'berbera', name: 'Berbera (DP World)', sub: 'Somaliland Hub' },
                    { id: 'bossaso', name: 'Boosaaso', sub: 'Puntland Port' },
                    { id: 'kismayo', name: 'Kismaayo', sub: 'Jubaland Port' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setCustomsPort(p.id as any)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        customsPort === p.id
                          ? 'border-amber-500 bg-amber-50/70 font-bold text-slate-900 ring-1 ring-amber-500'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <span className="block text-xs font-bold">{p.name}</span>
                      <span className="block text-[10px] text-slate-400 mt-0.5">{p.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Commodity Category */}
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">
                  {language === 'so' ? 'Nooca Alaabta (Tarifada Kastamka)' : 'Commodity Classification & Tariff Class'}
                </label>
                <div className="space-y-2">
                  {(Object.keys(tariffRates) as (keyof typeof tariffRates)[]).map((key) => {
                    const t = tariffRates[key];
                    return (
                      <label
                        key={key}
                        className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                          commodityCategory === key
                            ? 'border-amber-500 bg-amber-50/60 ring-1 ring-amber-500'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="commodityCategory"
                          value={key}
                          checked={commodityCategory === key}
                          onChange={() => setCommodityCategory(key)}
                          className="mt-1 text-amber-500 focus:ring-amber-500"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-900">
                              {language === 'so' ? t.labelSo : t.labelEn}
                            </span>
                            <span className="px-2 py-0.5 bg-slate-100 font-mono font-bold text-[10px] rounded text-slate-700">
                              {t.rate === 0 ? '0% DUTY FREE' : `${t.rate}% DUTY`}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 flex items-center justify-between">
                            <span>HS Code: {t.hsCode}</span>
                            <span className="text-slate-400 text-[10px]">{t.notesSo}</span>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Declared Value & Container Size */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {language === 'so' ? 'Qiimaha Xamuulka ee B/L (USD)' : 'Declared CIF Value (USD)'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      value={declaredValueUSD}
                      onChange={(e) => setDeclaredValueUSD(Math.max(100, Number(e.target.value)))}
                      className="w-full pl-7 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-bold focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {language === 'so' ? 'Cabbirka Kunteenarka' : 'Container Size'}
                  </label>
                  <select
                    value={customsContainerSize}
                    onChange={(e) => setCustomsContainerSize(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="40hq">40ft High Cube Container</option>
                    <option value="20ft">20ft Standard Container</option>
                  </select>
                </div>
              </div>

              {/* 4-Step Somali Port Clearance Guide */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  <span>
                    {language === 'so'
                      ? 'Habka 4-ta Talaabo ee Furashada Kunteenarka'
                      : '4-Step Somali Customs Clearance Protocol'}
                  </span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600">
                  <div className="p-2 bg-white rounded-lg border border-slate-200">
                    <strong className="block text-slate-900">1. Wakaaladda Markabka:</strong>
                    Soo saarista Delivery Order (D/O) marka la geeyo B/L sharciga ah.
                  </div>
                  <div className="p-2 bg-white rounded-lg border border-slate-200">
                    <strong className="block text-slate-900">2. Bayaanka Kastamka:</strong>
                    Buuxinta Single Administrative Document (SAD) iyo xisaabinta tarifada.
                  </div>
                  <div className="p-2 bg-white rounded-lg border border-slate-200">
                    <strong className="block text-slate-900">3. Sawirka X-Ray & SGS Seal:</strong>
                    Kunteenarka oo la marsiinayo Scanner-ka dekedda iyo hubinta shaabada.
                  </div>
                  <div className="p-2 bg-white rounded-lg border border-slate-200">
                    <strong className="block text-slate-900">4. Gate Pass & Rarista:</strong>
                    Bixinta wharfage-ka dekedda kadibna rarista baabuurka xamuulka.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Summary Card: Customs Duty Result */}
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl sticky top-24">
            <div className="space-y-1 pb-4 border-b border-slate-800">
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block">
                {language === 'so' ? 'Qiyaasta Canshuurta Dekedda' : 'Customs Tariff & Clearance'}
              </span>
              <h3 className="text-xl font-black text-white">
                {customsPort.toUpperCase()} Port Authority
              </h3>
              <p className="text-xs text-slate-400">
                {currentTariff.labelEn.split('(')[0]} · {customsContainerSize.toUpperCase()}
              </p>
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Declared Cargo Value:</span>
                <span className="font-bold text-white tabular-nums">${declaredValueUSD.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>
                  Import Duty ({currentTariff.rate}%):
                </span>
                <span className="font-bold text-white tabular-nums">${dutyAmountUSD.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Port Wharfage & Stevedoring:</span>
                <span className="font-bold text-white tabular-nums">${wharfageUSD.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Customs Declaration (SAD Fee):</span>
                <span className="font-bold text-white tabular-nums">${declarationFeeUSD}</span>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-between items-baseline">
                <span className="text-sm font-bold text-white">
                  {language === 'so' ? 'Wadarta Canshuurta & Kastamka' : 'Total Customs & Port Due'}:
                </span>
                <span className="text-2xl font-black text-amber-400 tabular-nums">
                  {formatPrice(totalCustomsUSD)}
                </span>
              </div>
            </div>

            {/* Escrow Clearance Guarantee */}
            <div className="p-3.5 bg-slate-800/80 rounded-xl border border-slate-700 text-[11px] text-slate-300 space-y-1">
              <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Trade Assurance Gate Clearance Guarantee</span>
              </span>
              <p className="text-slate-400 leading-relaxed">
                {language === 'so'
                  ? 'SuuqBaba waxay xaqiijinaysaa in dhammaan dukumiintiyada B/L, Shahaadada SGS, iyo qiimeynta kastamka ay yihiin kuwo sax ah oo aan kugu keenayn wax ganaax ama dib u dhac ah.'
                  : 'SuuqBaba verifies all B/L manifests, HS classifications, and SGS certificates to eliminate demurrage delays and customs inspection penalties.'}
              </p>
            </div>

            <button
              onClick={() => {
                showToast(
                  language === 'so'
                    ? `Qiyaasta canshuurta ee ${customsPort.toUpperCase()} ($${totalCustomsUSD.toLocaleString()}) waa la keydiyay.`
                    : `Customs estimate for ${customsPort.toUpperCase()} ($${totalCustomsUSD.toLocaleString()}) saved.`
                );
              }}
              className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
            >
              <FileCheck className="w-4 h-4" />
              <span>{language === 'so' ? 'Keydi Xisaabinta Kastamka' : 'Save Customs Clearance Sheet'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
