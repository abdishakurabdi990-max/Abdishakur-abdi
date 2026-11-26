import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  BarChart3,
  TrendingUp,
  Clock,
  Star,
  ShieldCheck,
  Building2,
  Award,
  Sparkles,
  Info,
} from 'lucide-react';
import { Supplier } from '../types';

interface MetricRecord {
  supplierId: string;
  name: string;
  shortName: string;
  fulfillmentRate: number; // percentage e.g. 99.2
  onTimeDispatch: number; // percentage e.g. 98.4
  avgResponseHours: number; // in hours e.g. 1.2
  satisfactionRating: number; // out of 5 e.g. 4.95
  totalContainersShipped: number;
  qualityAuditScore: number; // out of 100
}

const SUPPLIER_METRICS_DATA: MetricRecord[] = [
  {
    supplierId: 'sup-1',
    name: 'Al-Khaleej Energy & Solar Ltd',
    shortName: 'Al-Khaleej',
    fulfillmentRate: 99.4,
    onTimeDispatch: 98.8,
    avgResponseHours: 1.1,
    satisfactionRating: 4.95,
    totalContainersShipped: 420,
    qualityAuditScore: 99.1,
  },
  {
    supplierId: 'sup-2',
    name: 'Guangzhou Orient Electronics Hub',
    shortName: 'Guangzhou',
    fulfillmentRate: 98.6,
    onTimeDispatch: 97.5,
    avgResponseHours: 1.8,
    satisfactionRating: 4.9,
    totalContainersShipped: 890,
    qualityAuditScore: 98.4,
  },
  {
    supplierId: 'sup-3',
    name: 'Banaadir General Trading & Freight',
    shortName: 'Banaadir',
    fulfillmentRate: 97.8,
    onTimeDispatch: 98.2,
    avgResponseHours: 2.2,
    satisfactionRating: 4.88,
    totalContainersShipped: 310,
    qualityAuditScore: 97.6,
  },
  {
    supplierId: 'sup-4',
    name: 'Istanbul TexFab Export Industry',
    shortName: 'Istanbul',
    fulfillmentRate: 99.1,
    onTimeDispatch: 98.9,
    avgResponseHours: 1.4,
    satisfactionRating: 4.92,
    totalContainersShipped: 280,
    qualityAuditScore: 98.8,
  },
  {
    supplierId: 'sup-5',
    name: 'East Africa Heavy Machinery Co.',
    shortName: 'East Africa',
    fulfillmentRate: 96.8,
    onTimeDispatch: 96.2,
    avgResponseHours: 3.5,
    satisfactionRating: 4.85,
    totalContainersShipped: 195,
    qualityAuditScore: 96.5,
  },
];

export const SupplierMetrics: React.FC = () => {
  const { language, suppliers, setSelectedSupplier } = useMarketplace();
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'fulfillment' | 'response' | 'satisfaction'>('all');
  const [hoveredData, setHoveredData] = useState<{ label: string; value: string; extra?: string } | null>(null);

  // SVG Refs for D3
  const fulfillmentChartRef = useRef<SVGSVGElement | null>(null);
  const responseChartRef = useRef<SVGSVGElement | null>(null);
  const satisfactionChartRef = useRef<SVGSVGElement | null>(null);

  // D3 Chart 1: Fulfillment & On-Time Rates Grouped Bar Chart
  useEffect(() => {
    if (!fulfillmentChartRef.current) return;
    const svg = d3.select(fulfillmentChartRef.current);
    svg.selectAll('*').remove();

    const width = 520;
    const height = 260;
    const margin = { top: 30, right: 20, bottom: 45, left: 45 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // X Scale (Suppliers)
    const x0 = d3
      .scaleBand()
      .domain(SUPPLIER_METRICS_DATA.map((d) => d.shortName))
      .rangeRound([0, innerWidth])
      .paddingInner(0.25);

    // Inner X Scale for grouped bars
    const keys = ['fulfillmentRate', 'onTimeDispatch'];
    const x1 = d3.scaleBand().domain(keys).rangeRound([0, x0.bandwidth()]).padding(0.08);

    // Y Scale
    const y = d3.scaleLinear().domain([90, 100]).rangeRound([innerHeight, 0]);

    // Colors
    const color = d3.scaleOrdinal<string>().domain(keys).range(['#f59e0b', '#059669']);

    // Grid lines
    g.append('g')
      .attr('class', 'grid')
      .call(
        d3
          .axisLeft(y)
          .ticks(5)
          .tickSize(-innerWidth)
          .tickFormat(() => '')
      )
      .selectAll('line')
      .attr('stroke', '#f1f5f9')
      .attr('stroke-dasharray', '2,2');

    // Axes
    const xAxis = d3.axisBottom(x0);
    const yAxis = d3.axisLeft(y).ticks(5).tickFormat((d) => `${d}%`);

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .selectAll('text')
      .attr('font-size', '10px')
      .attr('font-weight', '600')
      .attr('fill', '#475569');

    g.append('g')
      .call(yAxis)
      .selectAll('text')
      .attr('font-size', '9px')
      .attr('fill', '#94a3b8');

    // Bars
    g.append('g')
      .selectAll('g')
      .data(SUPPLIER_METRICS_DATA)
      .join('g')
      .attr('transform', (d) => `translate(${x0(d.shortName)},0)`)
      .selectAll('rect')
      .data((d) => [
        { key: 'fulfillmentRate', value: d.fulfillmentRate, supplier: d.name },
        { key: 'onTimeDispatch', value: d.onTimeDispatch, supplier: d.name },
      ])
      .join('rect')
      .attr('x', (d) => x1(d.key) || 0)
      .attr('y', innerHeight) // start at bottom for transition
      .attr('width', x1.bandwidth())
      .attr('height', 0)
      .attr('fill', (d) => color(d.key))
      .attr('rx', 3)
      .on('mouseenter', (event, d) => {
        const metricName =
          d.key === 'fulfillmentRate'
            ? language === 'so'
              ? 'Buuxinta Dalabka'
              : 'Fulfillment Rate'
            : language === 'so'
            ? 'Dhoofinta Xilligeeda'
            : 'On-Time Dispatch';
        setHoveredData({
          label: `${d.supplier} (${metricName})`,
          value: `${d.value}%`,
          extra: 'SGS Inspection Verified',
        });
      })
      .on('mouseleave', () => setHoveredData(null))
      .transition()
      .duration(750)
      .delay((_, i) => i * 100)
      .attr('y', (d) => y(d.value))
      .attr('height', (d) => innerHeight - y(d.value));
  }, [language]);

  // D3 Chart 2: Average Response Times Horizontal Bar Chart
  useEffect(() => {
    if (!responseChartRef.current) return;
    const svg = d3.select(responseChartRef.current);
    svg.selectAll('*').remove();

    const width = 520;
    const height = 260;
    const margin = { top: 30, right: 50, bottom: 35, left: 80 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const y = d3
      .scaleBand()
      .domain(SUPPLIER_METRICS_DATA.map((d) => d.shortName))
      .rangeRound([0, innerHeight])
      .padding(0.3);

    const x = d3.scaleLinear().domain([0, 4]).rangeRound([0, innerWidth]);

    // Grid lines
    g.append('g')
      .call(
        d3
          .axisBottom(x)
          .ticks(4)
          .tickSize(innerHeight)
          .tickFormat(() => '')
      )
      .selectAll('line')
      .attr('stroke', '#f1f5f9')
      .attr('stroke-dasharray', '2,2');

    // Axes
    g.append('g')
      .call(d3.axisLeft(y))
      .selectAll('text')
      .attr('font-size', '10px')
      .attr('font-weight', '600')
      .attr('fill', '#334155');

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x).ticks(4).tickFormat((d) => `${d}h`))
      .selectAll('text')
      .attr('font-size', '9px')
      .attr('fill', '#94a3b8');

    // Benchmark line at 2.0 hrs (Target)
    g.append('line')
      .attr('x1', x(2.0))
      .attr('x2', x(2.0))
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', '#ef4444')
      .attr('stroke-dasharray', '3,3')
      .attr('stroke-width', 1.5);

    g.append('text')
      .attr('x', x(2.0) + 4)
      .attr('y', 10)
      .attr('fill', '#ef4444')
      .attr('font-size', '8.5px')
      .attr('font-weight', 'bold')
      .text('Target < 2h');

    // Bars
    g.selectAll('rect')
      .data(SUPPLIER_METRICS_DATA)
      .join('rect')
      .attr('y', (d) => y(d.shortName) || 0)
      .attr('x', 0)
      .attr('height', y.bandwidth())
      .attr('width', 0) // animate
      .attr('fill', (d) => (d.avgResponseHours <= 2.0 ? '#059669' : '#f59e0b'))
      .attr('rx', 4)
      .on('mouseenter', (event, d) => {
        setHoveredData({
          label: `${d.name} (Response Speed)`,
          value: `${d.avgResponseHours} Hours`,
          extra: d.avgResponseHours <= 2.0 ? 'Top 5% Response Speed' : 'Standard Factory Service',
        });
      })
      .on('mouseleave', () => setHoveredData(null))
      .transition()
      .duration(700)
      .delay((_, i) => i * 80)
      .attr('width', (d) => x(d.avgResponseHours));

    // Value Labels
    g.selectAll('.label')
      .data(SUPPLIER_METRICS_DATA)
      .join('text')
      .attr('y', (d) => (y(d.shortName) || 0) + y.bandwidth() / 2 + 3.5)
      .attr('x', (d) => x(d.avgResponseHours) + 6)
      .attr('font-size', '9.5px')
      .attr('font-weight', 'bold')
      .attr('fill', '#1e293b')
      .text((d) => `${d.avgResponseHours}h`);
  }, [language]);

  // D3 Chart 3: Satisfaction & Quality Rating Radial Donut Breakdown
  useEffect(() => {
    if (!satisfactionChartRef.current) return;
    const svg = d3.select(satisfactionChartRef.current);
    svg.selectAll('*').remove();

    const width = 280;
    const height = 260;
    const radius = Math.min(width, height) / 2 - 20;

    const g = svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const satisfactionMetrics = [
      { category: 'Product Build Quality', score: 99.2, color: '#f59e0b' },
      { category: 'Packaging & Bolt Seal', score: 98.8, color: '#059669' },
      { category: 'Shipping & Port Dispatch', score: 97.5, color: '#0284c7' },
      { category: 'Trade Assurance Compliance', score: 99.8, color: '#8b5cf6' },
    ];

    const pie = d3
      .pie<any>()
      .value((d) => d.score)
      .sort(null);

    const arc = d3
      .arc<any>()
      .innerRadius(radius * 0.62)
      .outerRadius(radius);

    const outerArc = d3
      .arc<any>()
      .innerRadius(radius * 0.62)
      .outerRadius(radius * 1.06);

    const paths = g
      .selectAll('path')
      .data(pie(satisfactionMetrics))
      .join('path')
      .attr('d', arc)
      .attr('fill', (d) => d.data.color)
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 2.5)
      .attr('cursor', 'pointer')
      .on('mouseenter', function (event, d) {
        d3.select(this).transition().duration(200).attr('d', outerArc);
        setHoveredData({
          label: d.data.category,
          value: `${d.data.score}% Satisfied`,
          extra: 'Based on 2,100+ Somali Merchant Deliveries',
        });
      })
      .on('mouseleave', function () {
        d3.select(this).transition().duration(200).attr('d', arc);
        setHoveredData(null);
      });

    // Center Summary Metric
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '-0.2em')
      .attr('font-size', '20px')
      .attr('font-weight', '900')
      .attr('fill', '#0f172a')
      .text('4.92★');

    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '1.4em')
      .attr('font-size', '9px')
      .attr('font-weight', 'bold')
      .attr('fill', '#64748b')
      .text('Audit Score');
  }, [language]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
      {/* Metrics Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1">
            <BarChart3 className="w-4 h-4" />
            <span>{language === 'so' ? 'Shaxannada Xogta D3 (D3 Data Visualizations)' : 'D3 Supplier Performance Visualizations'}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'so' ? 'Kormeerka Waxqabadka Warshadaha' : 'Audited KPI Benchmarks'}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {language === 'so' ? 'Xogta & Shaxannada Waxqabadka Warshadaha' : 'Factory Fulfillment & Performance Analytics'}
          </h3>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            {language === 'so'
              ? 'Shaxannadan D3 ah waxay muujinayaan heerka dhabta ah ee buuxinta dalabka (Fulfillment Rate), xawaaraha jawaab-celinta (Response Times), iyo qanacsanaanta ganacsatada ee dhammaan shirkadaha la hubiyay.'
              : 'Interactive D3 visualization charts benchmarking verified manufacturers across order fulfillment, average response times, and third-party customer satisfaction.'}
          </p>
        </div>

        {/* View Filter Pills */}
        <div className="flex items-center p-1 bg-slate-100 rounded-lg text-xs font-semibold shrink-0">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              selectedFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'so' ? 'Dhammaan' : 'All Charts'}
          </button>
          <button
            onClick={() => setSelectedFilter('fulfillment')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              selectedFilter === 'fulfillment' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'so' ? 'Fulfillment' : 'Fulfillment'}
          </button>
          <button
            onClick={() => setSelectedFilter('response')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              selectedFilter === 'response' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'so' ? 'Response Time' : 'Response Speed'}
          </button>
          <button
            onClick={() => setSelectedFilter('satisfaction')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              selectedFilter === 'satisfaction' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'so' ? 'Qanacsanaanta' : 'Satisfaction'}
          </button>
        </div>
      </div>

      {/* Dynamic Hover Tooltip Bar */}
      {hoveredData ? (
        <div className="p-3 bg-slate-900 text-white rounded-xl flex flex-wrap items-center justify-between text-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-semibold text-slate-200">{hoveredData.label}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-black text-amber-400 tabular-nums">{hoveredData.value}</span>
            {hoveredData.extra && (
              <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                {hoveredData.extra}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-amber-500" />
            <span>
              {language === 'so'
                ? 'Dul-istaag (Hover) tiirarka ama goobaha shaxanka si aad u aragto xogta dhabta ah.'
                : 'Hover over bars or donut segments to inspect exact audited metrics and inspection logs.'}
            </span>
          </span>
          <span className="text-[11px] font-semibold text-emerald-700">100% Verified Benchmarks</span>
        </div>
      )}

      {/* Grid of D3 Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Chart 1: Fulfillment & On-Time Container Dispatch Rate */}
        {(selectedFilter === 'all' || selectedFilter === 'fulfillment') && (
          <div
            className={`${
              selectedFilter === 'all' ? 'lg:col-span-7' : 'lg:col-span-12'
            } p-5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-3 flex flex-col justify-between`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  {language === 'so' ? 'Heerka Buuxinta Dalabka & Dhoofinta Xilliga' : 'Order Fulfillment & On-Time Ocean Dispatch'}
                </h4>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {language === 'so' ? 'Is-barbardhiga 5-ta warshadood ee ugu waaweyn' : 'Comparison across 5 verified manufacturing hubs'}
                </div>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-3 text-[11px]">
                <div className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-amber-500" />
                  <span className="text-slate-600 font-medium">Fulfillment</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-600" />
                  <span className="text-slate-600 font-medium">On-Time</span>
                </div>
              </div>
            </div>

            <div className="w-full overflow-hidden flex items-center justify-center">
              <svg ref={fulfillmentChartRef} className="w-full max-h-64" />
            </div>

            <div className="text-[10px] text-slate-400 text-center pt-1 border-t border-slate-200/80">
              {language === 'so'
                ? 'Heerka ugu hooseeya ee SuuqBaba Trade Assurance loo ogolyahay waa 95%.'
                : 'Minimum required baseline under SuuqBaba supplier accreditation is 95%.'}
            </div>
          </div>
        )}

        {/* Chart 3: Satisfaction & Quality Rating Radial Chart */}
        {(selectedFilter === 'all' || selectedFilter === 'satisfaction') && (
          <div
            className={`${
              selectedFilter === 'all' ? 'lg:col-span-5' : 'lg:col-span-6'
            } p-5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-3 flex flex-col justify-between`}
          >
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                {language === 'so' ? 'Qanacsanaanta & Tayada Alaabta' : 'Customer Satisfaction by Audit Category'}
              </h4>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {language === 'so' ? 'Baaritaanka 2,100+ kunteenar oo la geeyay Soomaaliya' : 'Based on 2,100+ verified container deliveries'}
              </div>
            </div>

            <div className="w-full flex items-center justify-center">
              <svg ref={satisfactionChartRef} className="w-48 sm:w-56 h-56" />
            </div>

            {/* Donut Legend */}
            <div className="grid grid-cols-2 gap-2 text-[10px] pt-1 border-t border-slate-200/80">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                <span className="truncate text-slate-600 font-medium">Build Quality (99.2%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                <span className="truncate text-slate-600 font-medium">Packaging Seal (98.8%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-600 shrink-0" />
                <span className="truncate text-slate-600 font-medium">Shipping Speed (97.5%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0" />
                <span className="truncate text-slate-600 font-medium">Escrow Compliance (99.8%)</span>
              </div>
            </div>
          </div>
        )}

        {/* Chart 2: Average Response Times */}
        {(selectedFilter === 'all' || selectedFilter === 'response') && (
          <div
            className="lg:col-span-12 p-5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  {language === 'so' ? 'Xawaaraha Jawaab-celinta Warshadaha (Response Time in Hours)' : 'Average Factory Inquiry Response Time (Hours)'}
                </h4>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {language === 'so' ? 'Hadafka caalamiga ah ee SuuqBaba waa in warshaduhu ku soo jawaabaan 2 saac gudahood' : 'Target SLA for accredited manufacturers is under 2.0 hours'}
                </div>
              </div>

              <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                {language === 'so' ? 'Celcelis: 1.9 Saac' : 'Avg: 1.9 Hours'}
              </span>
            </div>

            <div className="w-full overflow-hidden flex items-center justify-center">
              <svg ref={responseChartRef} className="w-full max-h-56" />
            </div>
          </div>
        )}
      </div>

      {/* Top Performing Manufacturers Quick Roster */}
      <div className="pt-4 border-t border-slate-200">
        <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
          {language === 'so' ? 'Darajada Guud ee Warshadaha (Annual Performance Scorecard)' : 'Annual Supplier Performance Scorecard'}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {SUPPLIER_METRICS_DATA.map((item, idx) => (
            <div
              key={item.supplierId}
              onClick={() => {
                const sup = suppliers.find((s) => s.id === item.supplierId);
                if (sup) setSelectedSupplier(sup);
              }}
              className="p-3 bg-white rounded-xl border border-slate-200 hover:border-amber-400 hover:shadow-md cursor-pointer transition-all space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-900 truncate pr-1">{item.shortName}</span>
                <span className="text-amber-600 font-extrabold text-[11px]">#{idx + 1}</span>
              </div>

              <div className="text-[11px] text-slate-500 flex justify-between">
                <span>{language === 'so' ? 'Fulfillment:' : 'Fulfillment:'}</span>
                <span className="font-bold text-slate-800">{item.fulfillmentRate}%</span>
              </div>

              <div className="text-[11px] text-slate-500 flex justify-between">
                <span>{language === 'so' ? 'Response:' : 'Response:'}</span>
                <span className="font-bold text-emerald-700">{item.avgResponseHours}h</span>
              </div>

              <div className="text-[11px] text-slate-500 flex justify-between pt-1 border-t border-slate-100">
                <span>{language === 'so' ? 'Kunteenar:' : 'Containers:'}</span>
                <span className="font-bold text-slate-900">{item.totalContainersShipped} HQ</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
