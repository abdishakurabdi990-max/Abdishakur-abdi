import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  ShieldCheck,
  Lock,
  FileCheck2,
  Truck,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Building2,
  Anchor,
  FileText,
  BadgePercent,
  Search,
  ExternalLink,
  ChevronRight,
  Calculator,
} from 'lucide-react';

export const TradeAssurance: React.FC = () => {
  const { language, formatPrice, setActiveTab } = useMarketplace();

  const [activeStep, setActiveStep] = useState(0);
  const [orderAmountUSD, setOrderAmountUSD] = useState(35000);
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  const steps = [
    {
      step: '01',
      titleEn: 'Trade Contract & Escrow Deposit',
      titleSo: 'Heshiiska Ganacsiga & Dhigashada Escrow',
      descEn:
        'Buyer and verified manufacturer agree on specifications, MOQ, and port terms. Payment is deposited securely into SuuqBaba Trade Assurance Escrow (via EVC/Zaad, Bank Wire, or LC). The seller cannot access funds yet.',
      descSo:
        'Ganacsadaha iyo warshaddu waxay ku heshiiyaan qeexitaanka farsamo, tirada, iyo dekedda. Lacagta waxaa lagu shubaa qasnada amaanada (Escrow) ee SuuqBaba (EVC/Zaad, Bank, ama LC). Warshaddu ma taaban karto lacagta ilaa kunteenarku yimaado.',
      badgeEn: 'Funds Held in Escrow',
      badgeSo: 'Lacagtu Waxay ku Xiran tahay Escrow',
    },
    {
      step: '02',
      titleEn: 'Independent Pre-Shipment Inspection (SGS/BV)',
      titleSo: 'Baaritaanka Tayada & Shaabada Kunteenarka (SGS/BV)',
      descEn:
        'Before container doors are bolted, an independent inspection agency (SGS, Bureau Veritas, or Intertek) audits the product specifications, voltage compatibility, packaging drop-resistance, and counts the master cartons.',
      descSo:
        'Ka hor inta aan albaabada kunteenarka la xirin, hay’ad caalami ah (SGS, Bureau Veritas ama Intertek) ayaa baarta tayada alaabta, korontada, tirada kartoomada, iyo baakaynta adag, kadibna ku dhejisa shaabada gaarka ah.',
      badgeEn: 'AQL 1.5 Inspection Passed',
      badgeSo: 'Baaritaan Tayo oo La Xaqiijiyay',
    },
    {
      step: '03',
      titleEn: 'Direct Sea Freight Dispatch & Tracking',
      titleSo: 'Dhoofinta Xamuulka Badda & La Socodka Tooska ah',
      descEn:
        'The container is loaded onto top shipping lines (Maersk, MSC, DP World Berbera) with guaranteed departure windows. Real-time Bill of Lading (B/L) and vessel tracking are published in the buyer dashboard.',
      descSo:
        'Kunteenarka waxaa lagu rabaa maraakiibta caalamiga ah (Maersk, MSC, DP World) iyadoo toos loogu soo wado dekedaha Soomaaliya. Ganacsaduhu wuxuu si toos ah ula socdaa markabka iyo dukumiintiyada B/L.',
      badgeEn: 'Guaranteed Lead Times',
      badgeSo: 'Xamuul Badda oo Caymis Leh',
    },
    {
      step: '04',
      titleEn: 'Port Arrival, Inspection & Fund Release',
      titleSo: 'Imaanshaha Dekedda & Furista Kunteenarka',
      descEn:
        'Upon vessel arrival at Mogadishu, Berbera, or Bossaso port, the buyer verifies container seal integrity and confirms receipt. Only after buyer clearance are funds released to the manufacturer. 30-day dispute protection included.',
      descSo:
        'Marka markabku soo gaaro dekedda Muqdisho, Berbera, ama Boosaaso, ganacsaduhu wuxuu hubinayaa shaabada kunteenarka iyo alaabta. Marka uu ku qanco kadib ayaa lacagta loo fasaxaa warshadda. Waxaa weheliya 30 maalmood oo dammaanad cabasho ah.',
      badgeEn: '100% Release or Refund',
      badgeSo: 'Fasaxid ama Soo Celin Lacagta',
    },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-10 lg:p-12 border border-slate-800 shadow-2xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>{language === 'so' ? 'Ilaalinta Ganacsatada B2B' : 'B2B Buyer Protection Program'}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'so' ? '100% Amaano & Hubin' : '100% Secure & Inspected'}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
            {language === 'so' ? (
              <>
                Dammaanad Ganacsi oo Dhameystiran:{' '}
                <span className="text-amber-400">Trade Assurance</span>
              </>
            ) : (
              <>
                Complete B2B Buyer Protection:{' '}
                <span className="text-amber-400">Trade Assurance</span>
              </>
            )}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {language === 'so'
              ? 'Ganacsiga jumlada iyo kunteenarrada xaraashka ah waxay u baahan yihiin kalsooni buuxda. Nidaamka SuuqBaba Trade Assurance wuxuu dammaanad qaadayaa in lacagtaada lagu hayo akoon aamin ah (Escrow), alaabtana la baaro ka hor inta aan la soo dhoofin dekedaha Muqdisho, Berbera, iyo Boosaaso.'
              : 'Cross-border B2B wholesale and container procurement demand absolute certainty. SuuqBaba Trade Assurance safeguards your capital in bank escrow, enforces third-party laboratory and factory inspections, and guarantees on-time vessel discharge at Somali ports.'}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => setShowCertificateModal(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg transition-colors"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>{language === 'so' ? 'Daawo Shahaadada Baaritaanka SGS' : 'View Sample SGS Inspection Report'}</span>
            </button>

            <button
              onClick={() => setActiveTab('wholesale')}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-colors"
            >
              <span>{language === 'so' ? 'Iibso Alaab leh Dammaanad' : 'Browse Protected Products'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3 Core Trust Badges */}
        <div className="mt-10 pt-8 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-amber-400 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">
                {language === 'so' ? 'Lacag-bixin Amaano ah (Escrow)' : '100% Escrow Payment Holding'}
              </div>
              <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                {language === 'so'
                  ? 'Warshaddu ma helayso lacagtaada ilaa aad kunteenarka ku hubiso dekedda aad dooratay.'
                  : 'Funds remain held securely until you confirm container seal and quality match.'}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-amber-400 shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">
                {language === 'so' ? 'Baaritaanka SGS & Bureau Veritas' : 'Independent Quality Inspection'}
              </div>
              <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                {language === 'so'
                  ? 'Kunteenar kasta waxaa baara khubaro caalami ah oo shaabada xiraya ka hor inta uusan dhoofin.'
                  : 'Certified pre-shipment cargo audit verifying specs, units, and drop-tested packaging.'}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-amber-400 shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">
                {language === 'so' ? '30 Maalmood oo Cabasho & Refund ah' : '30-Day Dispute & Refund Policy'}
              </div>
              <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                {language === 'so'
                  ? 'Haddii alaabtu khaldanto ama kunteenarku dib u dhaco, 100% lacagtaada dib ayaa laguu siinayaa.'
                  : 'Direct money-back refund guarantee if cargo deviates from contract specifications.'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Step Interactive Escrow Protection Flow */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-8 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 uppercase tracking-wider">
            <span>{language === 'so' ? 'Sida Nidaamku u Shaqeeyo' : 'How It Works'}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'so' ? '4 Talaabo oo Fudud' : '4 Simple Steps to Guaranteed Trade'}</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            {language === 'so' ? 'Nidaamka Ilaalinta Dalabkaaga Jumlada' : 'The Step-by-Step Protection Process'}
          </h2>
        </div>

        {/* Step Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {steps.map((s, idx) => (
            <button
              key={idx}
              onClick={() => setActiveStep(idx)}
              className={`p-4 rounded-xl border text-left transition-all ${
                activeStep === idx
                  ? 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-500/20'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
              }`}
            >
              <div className="text-xs font-black text-amber-600 tabular-nums">STEP {s.step}</div>
              <div className="text-xs font-bold text-slate-900 mt-1 line-clamp-1">
                {language === 'so' ? s.titleSo : s.titleEn}
              </div>
              <div className="text-[10px] text-slate-500 mt-1 truncate">
                {language === 'so' ? s.badgeSo : s.badgeEn}
              </div>
            </button>
          ))}
        </div>

        {/* Active Step Showcase */}
        <div className="p-6 bg-slate-900 text-white rounded-xl border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              {language === 'so' ? `TALAABADA ${steps[activeStep].step}` : `PHASE ${steps[activeStep].step}`}
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/30">
              {language === 'so' ? steps[activeStep].badgeSo : steps[activeStep].badgeEn}
            </span>
          </div>

          <h3 className="text-lg font-bold text-white">
            {language === 'so' ? steps[activeStep].titleSo : steps[activeStep].titleEn}
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
            {language === 'so' ? steps[activeStep].descSo : steps[activeStep].descEn}
          </p>

          <div className="pt-2 flex items-center gap-3">
            <button
              onClick={() => setActiveStep((prev) => (prev + 1) % steps.length)}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg transition-colors"
            >
              {language === 'so' ? 'Talaabada Xigta →' : 'Next Step →'}
            </button>
            <span className="text-xs text-slate-400">
              {activeStep + 1} / {steps.length}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Escrow Coverage & Fee Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 uppercase tracking-wider">
              <Calculator className="w-4 h-4" />
              <span>{language === 'so' ? 'Xisaabiyaha Dammaanadda' : 'Trade Assurance Calculator'}</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              {language === 'so' ? 'Xisaabi Heerka Ilaalinta Dalabkaaga' : 'Calculate Your Protection Coverage'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'so'
                ? 'Gali qiyaasta qiimaha kunteenarka ama alaabta aad doonayso inaad iibsato si aad u aragto dammaanadda aad helayso.'
                : 'Enter your bulk order volume to review escrow terms, inspection coverage, and refund limits.'}
            </p>
          </div>

          {/* Amount Slider / Input */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-700 flex justify-between">
              <span>{language === 'so' ? 'Qiimaha Dalabka Jumlada ($USD)' : 'Bulk Order Value ($USD)'}</span>
              <span className="text-amber-600 font-extrabold tabular-nums">{formatPrice(orderAmountUSD)}</span>
            </label>
            <input
              type="range"
              min="5000"
              max="200000"
              step="2500"
              value={orderAmountUSD}
              onChange={(e) => setOrderAmountUSD(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>$5,000 (1 Pallet)</span>
              <span>$50,000 (20ft)</span>
              <span>$100,000 (40ft HQ)</span>
              <span>$200,000+</span>
            </div>
          </div>

          {/* Computed Coverage Matrix */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between items-center text-slate-700">
              <span>{language === 'so' ? 'Ilaalinta Escrow (Lacagta)' : 'Escrow Protection Coverage'}:</span>
              <span className="font-extrabold text-emerald-600 tabular-nums text-sm">
                100% ({formatPrice(orderAmountUSD)})
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-700">
              <span>{language === 'so' ? 'Kharashka Baaritaanka SGS/BV' : 'Pre-Shipment Inspection Fee'}:</span>
              <span className="font-bold text-slate-900">
                {language === 'so' ? 'BILAASH (SuuqBaba ayaa bixinaysa)' : 'FREE ($0 covered by SuuqBaba)'}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-700">
              <span>{language === 'so' ? 'Mudada Xalinta Khilaafaadka' : 'Dispute Resolution Guarantee'}:</span>
              <span className="font-bold text-slate-900">
                {language === 'so' ? 'Gudaha 72 Saac' : 'Within 72 Hours'}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-700">
              <span>{language === 'so' ? 'Caymiska Badda (Marine Transit)' : 'Marine Cargo Insurance'}:</span>
              <span className="font-bold text-emerald-600">
                {language === 'so' ? 'Wuu ku Jiraa (Included)' : 'All-Risk Marine Policy'}
              </span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => setActiveTab('auctions')}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>{language === 'so' ? 'Daawo Xaraashyada leh Trade Assurance' : 'Explore Protected Auctions'}</span>
            </button>
          </div>
        </div>

        {/* Quality Inspection Services Table */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 uppercase tracking-wider">
              <FileCheck2 className="w-4 h-4" />
              <span>{language === 'so' ? 'Adeegyada Baaritaanka' : 'Laboratory & Field Audits'}</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              {language === 'so' ? '4 Heer oo Baaritaanka Tayada ah' : '4 Layers of Quality Verification'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'so'
                ? 'Hay’adaha caalamiga ah ee SGS, BV, iyo Intertek ayaa baaritaan adag ku sameeya alaabta.'
                : 'Every container lot is scrutinized against international trade standards.'}
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">1. Factory Initial Audit (IPC)</span>
                <span className="text-[10px] font-bold text-emerald-600">PASSED</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {language === 'so'
                  ? 'Hubinta shatiga warshadda, mashiinnada wax soo saarka, iyo agabka ceeriin.'
                  : 'Verifies manufacturer business license, production capacity, and raw material purity.'}
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">2. Pre-Shipment Random Inspection (FRI)</span>
                <span className="text-[10px] font-bold text-emerald-600">AQL 1.5 CERTIFIED</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {language === 'so'
                  ? 'Tijaabinta korontada (230V/50Hz), midabka, xajmiga, iyo shaqada alaabta.'
                  : 'Evaluates voltage rating, mechanical tolerances, functional performance, and workmanship.'}
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">3. Container Loading Supervision (CLS)</span>
                <span className="text-[10px] font-bold text-emerald-600">SECURITY BOLT SEALED</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {language === 'so'
                  ? 'Kormeerka buuxinta kunteenarka si aan wax alaab ah u dillaacin oo shaabada rasmiga ah loogu dhejiyo.'
                  : 'Monitors container loading, weight distribution, moisture desiccants, and records tamper-evident bolt seal.'}
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">4. Port Gate Release & Delivery Handover</span>
                <span className="text-[10px] font-bold text-emerald-600">CUSTOMS VERIFIED</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {language === 'so'
                  ? 'Hubinta shaabada dekedda Muqdisho/Berbera/Boosaaso ka hor inta aan ganacsadaha lagu wareejin.'
                  : 'Port terminal handover with customs clearance and container tally confirmation.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SGS Inspection Certificate Modal */}
      {showCertificateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  SGS Official Certificate of Inspection (Sample Report)
                </h3>
              </div>
              <button
                onClick={() => setShowCertificateModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs max-h-[75vh] overflow-y-auto">
              {/* Certificate Header Banner */}
              <div className="border border-slate-200 p-4 rounded-xl bg-slate-50 space-y-2">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="font-mono font-bold text-slate-900">
                    REPORT NO: SGS-2026-SO-9921/B2B
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded">
                    CONFORMITY: PASSED
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-600">
                  <div>
                    <span className="text-slate-400 block text-[10px]">CLIENT / IMPORTER:</span>
                    <span className="font-semibold text-slate-900">SuuqBaba Verified Buyer Account</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">DESTINATION PORT:</span>
                    <span className="font-semibold text-slate-900">Dekedda Weyn ee Muqdisho (Somalia)</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">INSPECTION LOCATION:</span>
                    <span className="font-semibold text-slate-900">Guangzhou Logistics Facility</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">CONTAINER SEAL NO:</span>
                    <span className="font-semibold font-mono text-slate-900">CN-GZ-8839210-HD</span>
                  </div>
                </div>
              </div>

              {/* Inspection Audit Checklist */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                  Quality Audit Checkpoints:
                </h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                  <div className="p-3 flex items-center justify-between bg-white">
                    <span className="text-slate-700">1. Quantity & Packaging Count Verification</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 100% Match
                    </span>
                  </div>
                  <div className="p-3 flex items-center justify-between bg-slate-50/50">
                    <span className="text-slate-700">2. Electrical Safety & 230V Frequency Test</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Compliant (CE/RoHS)
                    </span>
                  </div>
                  <div className="p-3 flex items-center justify-between bg-white">
                    <span className="text-slate-700">3. Drop-Test & Moisture Desiccant Integrity</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 0% Damage
                    </span>
                  </div>
                  <div className="p-3 flex items-center justify-between bg-slate-50/50">
                    <span className="text-slate-700">4. Tamper-Proof High-Security Bolt Seal</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> ISO 17712 Verified
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
                <strong>{language === 'so' ? 'Dammaanadda SuuqBaba:' : 'SuuqBaba Guarantee:'}</strong>{' '}
                {language === 'so'
                  ? 'Shahaadadani waxay cadeynaysaa in kunteenarku buuxiyay dhammaan shuruudihii lagu heshiiyay. Haddii dekedda Muqdisho laga helo wax ka duwan, 100% lacagtaada ayaa dib laguu siinayaa.'
                  : 'This certificate guarantees pre-shipment integrity. In the rare event of damage or shortage upon port arrival, full escrow compensation is immediately triggered.'}
              </div>

              <button
                onClick={() => setShowCertificateModal(false)}
                className="w-full py-2.5 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800 transition-colors"
              >
                {language === 'so' ? 'Xir Shahaadada' : 'Close Certificate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
