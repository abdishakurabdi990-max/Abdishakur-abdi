import React, { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  Ship,
  Anchor,
  Compass,
  ShieldCheck,
  Navigation,
  Clock,
  Activity,
  ArrowRight,
  Lock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface CorridorNode {
  id: string;
  name: string;
  country: string;
  role: 'export' | 'transit' | 'somalia';
  x: number;
  y: number;
  berthLoadPct: number;
  avgClearanceHours: number;
  customsNote: string;
  customsNoteSo: string;
}

const CORRIDOR_NODES: CorridorNode[] = [
  {
    id: 'ningbo',
    name: 'Ningbo-Zhoushan',
    country: 'China',
    role: 'export',
    x: 790,
    y: 88,
    berthLoadPct: 78,
    avgClearanceHours: 18,
    customsNote: 'Primary solar, machinery & bulk hardware container loading hub.',
    customsNoteSo: 'Dekedda ugu weyn ee laga soo raro cadceedda, mishiinnada iyo qalabka.',
  },
  {
    id: 'guangzhou',
    name: 'Guangzhou Nansha',
    country: 'China',
    role: 'export',
    x: 735,
    y: 150,
    berthLoadPct: 74,
    avgClearanceHours: 20,
    customsNote: 'Direct electronics, mobile phones & textiles export terminal.',
    customsNoteSo: 'Xarunta dhoofinta taleefannada, dharka iyo agabka ganacsiga.',
  },
  {
    id: 'istanbul',
    name: 'Istanbul Ambarli',
    country: 'Turkey',
    role: 'export',
    x: 175,
    y: 72,
    berthLoadPct: 68,
    avgClearanceHours: 16,
    customsNote: 'High-grade Turkish apparel, construction steel & foodstuffs corridor.',
    customsNoteSo: 'Marinka dharka Turkiga, biraha dhismaha iyo badeecadaha tayada leh.',
  },
  {
    id: 'dubai',
    name: 'Jebel Ali (Dubai)',
    country: 'UAE',
    role: 'export',
    x: 425,
    y: 145,
    berthLoadPct: 81,
    avgClearanceHours: 12,
    customsNote: 'Fastest 5–7 day express consolidation hub to Somalia ports.',
    customsNoteSo: 'Xarunta ugu dhow ee 5–7 maalmood toos ugu soo xirta dekedaha Soomaaliya.',
  },
  {
    id: 'bab_el_mandeb',
    name: 'Gulf of Aden Waypoint',
    country: 'Maritime Strait',
    role: 'transit',
    x: 265,
    y: 222,
    berthLoadPct: 64,
    avgClearanceHours: 4,
    customsNote: 'Monitored shipping lane linking Red Sea & Indian Ocean.',
    customsNoteSo: 'Marinka badda cas iyo gacanka Cadmeed ee ay maraan maraakiibta xamuulka.',
  },
  {
    id: 'berbera',
    name: 'Berbera (DP World)',
    country: 'Somalia / Somaliland',
    role: 'somalia',
    x: 252,
    y: 262,
    berthLoadPct: 62,
    avgClearanceHours: 24,
    customsNote: 'Automated container gantry cranes & Berbera-Ethiopia transit gate.',
    customsNoteSo: 'Qalab casri ah oo dekedda ah & marinka ganacsiga Berbera Corridor.',
  },
  {
    id: 'bossaso',
    name: 'Bossaso Port',
    country: 'Puntland, Somalia',
    role: 'somalia',
    x: 345,
    y: 252,
    berthLoadPct: 58,
    avgClearanceHours: 28,
    customsNote: 'Direct Gulf maritime terminal serving northeastern Somalia.',
    customsNoteSo: 'Dekedda xiriirka tooska ah la leh Khaliijka iyo gobollada bari.',
  },
  {
    id: 'mogadishu',
    name: 'Mogadishu (MPA)',
    country: 'Somalia',
    role: 'somalia',
    x: 288,
    y: 332,
    berthLoadPct: 79,
    avgClearanceHours: 36,
    customsNote: 'Primary deep-water commercial hub with Central Bank Escrow link.',
    customsNoteSo: 'Dekedda ugu mashquulka badan ee xamuulka waaweyn iyo nidaamka Escrow.',
  },
];

interface CorridorRoute {
  id: string;
  fromId: string;
  toId: string;
  via?: [number, number][];
  transitDays: number;
  distanceNm: number;
  baseFreight40HQ: number;
}

const CORRIDOR_ROUTES: CorridorRoute[] = [
  {
    id: 'ningbo-mogadishu',
    fromId: 'ningbo',
    toId: 'mogadishu',
    via: [
      [645, 225],
      [485, 290],
    ],
    transitDays: 22,
    distanceNm: 5420,
    baseFreight40HQ: 4400,
  },
  {
    id: 'guangzhou-berbera',
    fromId: 'guangzhou',
    toId: 'berbera',
    via: [
      [605, 232],
      [445, 255],
      [345, 240],
    ],
    transitDays: 19,
    distanceNm: 4980,
    baseFreight40HQ: 4150,
  },
  {
    id: 'dubai-mogadishu',
    fromId: 'dubai',
    toId: 'mogadishu',
    via: [
      [440, 210],
      [375, 275],
    ],
    transitDays: 7,
    distanceNm: 1790,
    baseFreight40HQ: 2800,
  },
  {
    id: 'dubai-bossaso',
    fromId: 'dubai',
    toId: 'bossaso',
    via: [[425, 205]],
    transitDays: 5,
    distanceNm: 1210,
    baseFreight40HQ: 2450,
  },
  {
    id: 'istanbul-berbera',
    fromId: 'istanbul',
    toId: 'berbera',
    via: [
      [182, 138],
      [218, 190],
      [265, 222],
    ],
    transitDays: 16,
    distanceNm: 3140,
    baseFreight40HQ: 3750,
  },
];

export const MaritimeCommandCenter: React.FC = () => {
  const { language, formatPrice, ordersList, setActiveTab } = useMarketplace();
  const [selectedOriginFilter, setSelectedOriginFilter] = useState<'all' | 'dubai' | 'ningbo' | 'istanbul'>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(ordersList[0]?.id || '');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('mogadishu');

  const routeGenerator = useMemo(
    () =>
      d3
        .line<[number, number]>()
        .x((d) => d[0])
        .y((d) => d[1])
        .curve(d3.curveCatmullRom.alpha(0.5)),
    []
  );

  // Map active orders onto maritime corridors with computed vessel positions
  const mappedVessels = useMemo(() => {
    return ordersList.map((ord, index) => {
      const destLower = ord.destinationPort.toLowerCase();
      const route =
        destLower.includes('berbera')
          ? CORRIDOR_ROUTES[1]
          : destLower.includes('bossaso')
          ? CORRIDOR_ROUTES[3]
          : index % 2 === 0
          ? CORRIDOR_ROUTES[0]
          : CORRIDOR_ROUTES[2];

      const fromNode = CORRIDOR_NODES.find((n) => n.id === route.fromId)!;
      const toNode = CORRIDOR_NODES.find((n) => n.id === route.toId)!;
      const points: [number, number][] = [
        [fromNode.x, fromNode.y],
        ...(route.via || []),
        [toNode.x, toNode.y],
      ];

      // Interpolate along waypoint polyline based on progressPercent
      const progressRatio = Math.min(0.98, Math.max(0.08, ord.progressPercent / 100));
      const totalSegs = points.length - 1;
      const scaled = progressRatio * totalSegs;
      const segIdx = Math.min(totalSegs - 1, Math.floor(scaled));
      const localT = scaled - segIdx;
      const p0 = points[segIdx];
      const p1 = points[segIdx + 1];
      const vesselX = p0[0] + (p1[0] - p0[0]) * localT;
      const vesselY = p0[1] + (p1[1] - p0[1]) * localT;
      const remainingNm = Math.max(24, Math.round(route.distanceNm * (1 - progressRatio)));
      const speedKnots = ord.status === 'Arrived at Port' || ord.status === 'Delivered' ? 0 : 17.8 + (index % 3) * 0.9;
      const etaDays =
        ord.status === 'Arrived at Port' || ord.status === 'Delivered'
          ? 0
          : Math.max(1, Math.ceil((remainingNm / Math.max(1, speedKnots)) / 24));

      return {
        order: ord,
        route,
        fromNode,
        toNode,
        vesselX,
        vesselY,
        remainingNm,
        speedKnots: Number(speedKnots.toFixed(1)),
        etaDays,
      };
    });
  }, [ordersList]);

  const activeVessel =
    mappedVessels.find((v) => v.order.id === selectedOrderId) || mappedVessels[0] || null;
  const activeNode =
    CORRIDOR_NODES.find((n) => n.id === selectedNodeId) || CORRIDOR_NODES[CORRIDOR_NODES.length - 1];

  // D3 Port Benchmark Comparison Dataset
  const portBenchmarkData = useMemo(() => {
    const multiplier =
      selectedOriginFilter === 'ningbo'
        ? 1.45
        : selectedOriginFilter === 'istanbul'
        ? 1.25
        : selectedOriginFilter === 'dubai'
        ? 0.9
        : 1.0;

    return [
      {
        id: 'berbera',
        port: 'Berbera DP World',
        transitDays: Math.round(6 * multiplier),
        landedCost40HQ: Math.round(3190 * multiplier),
        clearanceHours: 24,
      },
      {
        id: 'bossaso',
        port: 'Bossaso Terminal',
        transitDays: Math.round(5 * multiplier),
        landedCost40HQ: Math.round(2980 * multiplier),
        clearanceHours: 28,
      },
      {
        id: 'mogadishu',
        port: 'Mogadishu MPA',
        transitDays: Math.round(7 * multiplier),
        landedCost40HQ: Math.round(3350 * multiplier),
        clearanceHours: 36,
      },
      {
        id: 'kismayo',
        port: 'Kismayo Port',
        transitDays: Math.round(8 * multiplier),
        landedCost40HQ: Math.round(3490 * multiplier),
        clearanceHours: 40,
      },
    ];
  }, [selectedOriginFilter]);

  const maxCost = useMemo(
    () => d3.max(portBenchmarkData, (d) => d.landedCost40HQ) || 5000,
    [portBenchmarkData]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
            <Compass className="w-4 h-4" />
            <span>
              {language === 'so'
                ? 'Xarunta La Socodka Maraakiibta & Dekedaha'
                : 'Maritime Trade Corridor & Live Vessel Telemetry'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            {language === 'so'
              ? 'Khariidadda Tooska ah ee Xamuulka & Xogta Kastamka'
              : 'Real-Time Container Corridor & Port Intelligence'}
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            {language === 'so'
              ? 'La soco maraakiibta sida kunteenarradaada ee ka soo baxay China, Turkey iyo Dubai ee ku soo wajahan dekedaha Muqdisho, Berbera iyo Boosaaso oo ay weheliso xogta Escrow-ga iyo shaabadda SGS.'
              : 'Track active container consignments across global maritime corridors to Somali terminals with live ETA telemetry, ISO 17712 seal integrity, and port cost benchmarks.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('freight-calculator')}
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Ship className="w-4 h-4" />
            <span>{language === 'so' ? 'CBM & Profit Optimizer' : 'Container Load & CBM Optimizer'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Navigation className="w-3.5 h-3.5 text-amber-400" />
            <span>{language === 'so' ? 'Diiwaanka B/L' : 'B/L Manifests'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Interactive D3 Corridor Map + Telemetry Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive D3 Maritime SVG Map */}
        <div className="lg:col-span-8 bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
          <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-200 font-bold">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>
                {language === 'so'
                  ? 'Marinnada Badda Cas, Khaliijka & Badweynta Hindiya'
                  : 'Indian Ocean, Gulf of Aden & Red Sea Shipping Lanes'}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                {language === 'so' ? 'Dekedda Dhoofinta' : 'Export Hub'}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                {language === 'so' ? 'Dekedda Soomaaliya' : 'Somali Terminal'}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 inline-block" />
                {language === 'so' ? 'Markab Xamuul' : 'Active Vessel'}
              </span>
            </div>
          </div>

          <div className="p-3 sm:p-4 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
            <svg viewBox="0 0 900 380" className="w-full h-auto select-none">
              <defs>
                <radialGradient id="oceanGlow" cx="45%" cy="55%" r="65%">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="100%" stopColor="#020617" />
                </radialGradient>
                <pattern id="gridLines" width="45" height="45" patternUnits="userSpaceOnUse">
                  <path d="M 45 0 L 0 0 0 45" fill="none" stroke="#1e293b" strokeWidth="0.6" />
                </pattern>
              </defs>

              <rect width="900" height="380" rx="12" fill="url(#oceanGlow)" />
              <rect width="900" height="380" rx="12" fill="url(#gridLines)" opacity="0.55" />

              {/* Stylized Continental Landmasses for Geographic Context */}
              {/* Eurasia / Middle East */}
              <path
                d="M 80 25 L 860 25 L 860 195 L 775 180 L 725 162 L 660 185 L 605 142 L 545 148 L 495 165 L 435 152 L 385 182 L 330 205 L 265 215 L 210 155 L 155 100 L 80 95 Z"
                fill="#0f172a"
                stroke="#334155"
                strokeWidth="1.2"
                opacity="0.9"
              />
              {/* Horn of Africa / East Africa */}
              <path
                d="M 40 130 L 175 145 L 222 212 L 268 258 L 352 248 L 340 286 L 296 340 L 258 375 L 40 375 Z"
                fill="#0f172a"
                stroke="#334155"
                strokeWidth="1.2"
                opacity="0.9"
              />

              {/* D3 Curved Sea Lanes */}
              {CORRIDOR_ROUTES.map((route) => {
                const fromNode = CORRIDOR_NODES.find((n) => n.id === route.fromId);
                const toNode = CORRIDOR_NODES.find((n) => n.id === route.toId);
                if (!fromNode || !toNode) return null;
                const dPath = routeGenerator([
                  [fromNode.x, fromNode.y],
                  ...(route.via || []),
                  [toNode.x, toNode.y],
                ]);
                const isSelectedRoute = activeVessel?.route.id === route.id;
                return (
                  <g key={route.id}>
                    <path
                      d={dPath || ''}
                      fill="none"
                      stroke={isSelectedRoute ? '#f59e0b' : '#334155'}
                      strokeWidth={isSelectedRoute ? 2.5 : 1.4}
                      strokeDasharray={isSelectedRoute ? '6 4' : '4 4'}
                      opacity={isSelectedRoute ? 0.95 : 0.65}
                    />
                  </g>
                );
              })}

              {/* Port Nodes */}
              {CORRIDOR_NODES.map((node) => {
                const isSelected = selectedNodeId === node.id;
                const fill =
                  node.role === 'somalia'
                    ? '#10b981'
                    : node.role === 'export'
                    ? '#f59e0b'
                    : '#64748b';
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle cx={node.x} cy={node.y} r={14} fill={fill} opacity={0.22} />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 6.5 : 5}
                      fill={fill}
                      stroke="#020617"
                      strokeWidth={1.8}
                    />
                    <text
                      x={node.x + (node.x > 650 ? -8 : 9)}
                      y={node.y + (node.role === 'somalia' ? 14 : -7)}
                      textAnchor={node.x > 650 ? 'end' : 'start'}
                      className="text-[10px] font-bold fill-slate-200"
                    >
                      {node.name}
                    </text>
                  </g>
                );
              })}

              {/* Active Vessels along routes */}
              {mappedVessels.map((v) => {
                const isSelected = activeVessel?.order.id === v.order.id;
                return (
                  <g
                    key={v.order.id}
                    onClick={() => setSelectedOrderId(v.order.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        cx={v.vesselX}
                        cy={v.vesselY}
                        r={15}
                        fill="#06b6d4"
                        opacity={0.22}
                      />
                    )}
                    <rect
                      x={v.vesselX - 6}
                      y={v.vesselY - 6}
                      width={12}
                      height={12}
                      rx={3}
                      fill={isSelected ? '#22d3ee' : '#0ea5e9'}
                      stroke="#020617"
                      strokeWidth={1.5}
                    />
                    <text
                      x={v.vesselX}
                      y={v.vesselY - 10}
                      textAnchor="middle"
                      className={`text-[9px] font-mono font-bold ${
                        isSelected ? 'fill-cyan-300' : 'fill-slate-400'
                      }`}
                    >
                      {v.order.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Clickable Vessel Strip */}
          <div className="px-4 py-3 bg-slate-900/90 border-t border-slate-800 flex items-center gap-2 overflow-x-auto">
            {mappedVessels.map((v) => {
              const isSelected = activeVessel?.order.id === v.order.id;
              return (
                <button
                  key={v.order.id}
                  type="button"
                  onClick={() => setSelectedOrderId(v.order.id)}
                  className={`px-3 py-2 rounded-xl border text-left transition-colors shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800 border-cyan-500/70 text-white'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[11px] font-bold">
                    <Ship className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="font-mono">{v.order.id}</span>
                    <span className="text-amber-400 tabular-nums">{v.order.progressPercent}%</span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate max-w-[170px] mt-0.5">
                    {v.order.vesselName} → {v.toNode.name}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Vessel & Port Terminal Inspector */}
        <div className="lg:col-span-4 space-y-4">
          {activeVessel && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-700 block">
                    {language === 'so' ? 'Xogta Markabka Tooska ah' : 'Active Vessel Telemetry'}
                  </span>
                  <h3 className="font-black text-slate-900 text-sm mt-0.5">{activeVessel.order.vesselName}</h3>
                  <span className="text-xs text-slate-500 font-mono">
                    {activeVessel.order.id} · B/L {activeVessel.order.trackingNumber}
                  </span>
                </div>
                <span className="text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg tabular-nums">
                  {activeVessel.order.progressPercent}%
                </span>
              </div>

              <div className="text-xs font-semibold text-slate-800 line-clamp-2">
                {activeVessel.order.title}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs tabular-nums">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                    {language === 'so' ? 'Xawaaraha' : 'Speed'}
                  </span>
                  <span className="font-bold text-slate-900 text-sm">{activeVessel.speedKnots} kn</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                    {language === 'so' ? 'Masaafada Haray' : 'Distance Left'}
                  </span>
                  <span className="font-bold text-slate-900 text-sm">
                    {activeVessel.remainingNm.toLocaleString()} nm
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                    {language === 'so' ? 'Imaanshaha (ETA)' : 'Est. Arrival'}
                  </span>
                  <span className="font-bold text-emerald-700 text-sm">
                    {activeVessel.etaDays === 0
                      ? language === 'so'
                        ? 'Dekedda Jooga'
                        : 'At Terminal'
                      : `${activeVessel.etaDays} ${language === 'so' ? 'Maalmood' : 'Days'}`}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                    {language === 'so' ? 'Qiimaha Escrow' : 'Escrow Value'}
                  </span>
                  <span className="font-bold text-amber-700 text-sm">
                    {formatPrice(activeVessel.order.totalUSD)}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-semibold text-slate-800">
                  {activeVessel.order.escrowFrozen ? (
                    <>
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{language === 'so' ? 'Escrow La Xayiray (Dispute)' : 'Escrow Frozen (Dispute)'}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{language === 'so' ? 'SGS Bolt Seal & Escrow Badqab ah' : 'SGS Seal & Escrow Protected'}</span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-amber-700 hover:text-amber-800 font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span>{language === 'so' ? 'Eeg' : 'Inspect'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Selected Port Intelligence Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Anchor className="w-4 h-4 text-emerald-600" />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{activeNode.name}</h4>
                  <span className="text-[11px] text-slate-500">{activeNode.country}</span>
                </div>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md tabular-nums">
                {activeNode.avgClearanceHours}h SLA
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {language === 'so' ? activeNode.customsNoteSo : activeNode.customsNote}
            </p>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600 tabular-nums">
                <span>{language === 'so' ? 'Mashquulka Dekedda' : 'Terminal Berth Utilization'}</span>
                <span className="font-bold text-slate-900">{activeNode.berthLoadPct}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    activeNode.berthLoadPct > 75 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${activeNode.berthLoadPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: D3 Port Freight & Transit Benchmark Comparison */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {language === 'so'
                ? 'Isbarbardhigga Qiimaha & Waqtiga Dekedaha Soomaaliya (40ft HQ)'
                : 'Somali Destination Port Benchmark (40ft HQ Freight + Customs Clearance)'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'so'
                ? 'Dooro dekedda laga soo raray si aad u aragto farqiga kharashka iyo maalmaha.'
                : 'Filter by origin hub to compare estimated transit days, 40ft HQ cost, and port dwell SLA.'}
            </p>
          </div>

          <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 shrink-0">
            {[
              { id: 'all', label: language === 'so' ? 'Isku-celcelis' : 'Balanced Avg' },
              { id: 'dubai', label: 'Dubai Jebel Ali' },
              { id: 'istanbul', label: 'Istanbul' },
              { id: 'ningbo', label: 'Ningbo / China' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedOriginFilter(opt.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedOriginFilter === opt.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {portBenchmarkData.map((row) => {
            const widthPct = Math.round((row.landedCost40HQ / maxCost) * 100);
            return (
              <div
                key={row.id}
                className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 tabular-nums"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 text-sm">{row.port}</span>
                  <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {row.transitDays}d
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-500 block">
                    {language === 'so' ? 'Qiyaasta 40ft HQ (CIF + Port)' : 'Est. 40ft HQ Freight + Port'}
                  </span>
                  <span className="text-lg font-black text-slate-900">
                    {formatPrice(row.landedCost40HQ)}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{language === 'so' ? 'Fasax Kastam:' : 'Clearance:'} {row.clearanceHours}h</span>
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> SGS Ready
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
