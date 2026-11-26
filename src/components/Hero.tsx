import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { HERO_IMAGE } from '../data/mockData';
import { ArrowRight, Gavel, Boxes, ShieldCheck, Anchor } from 'lucide-react';

export const Hero: React.FC = () => {
  const { language, setActiveTab, setIsRFQModalOpen } = useMarketplace();

  return (
    <section className="relative bg-slate-900 text-white overflow-hidden border-b border-slate-800">
      {/* Hero 2-column split with balanced presence */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Text / Proposition */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
              <span>{language === 'so' ? 'Alibaba Soomaaliyeed ee B2B' : 'Somalia & Global B2B Marketplace'}</span>
              <span aria-hidden="true">·</span>
              <span>{language === 'so' ? 'Iibka Jumlada & Xaraashka' : 'Wholesale & Live Container Auctions'}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {language === 'so' ? (
                <>
                  Ka Iibso Jumlada Warshadaha <br className="hidden sm:inline" />
                  ama Ka Qaybgal <span className="text-amber-400">Xaraashka Tooska ah</span>
                </>
              ) : (
                <>
                  Source Bulk Goods Direct from Factories & <br className="hidden sm:inline" />
                  Bid in <span className="text-amber-400">Live Container Auctions</span>
                </>
              )}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              {language === 'so'
                ? 'SuuqBaba waa xarunta ganacsiga jumlada ee isku xirta ganacsatada Soomaaliyeed iyo warshadaha caalamka (Dubai, Shiinaha, Turkiga). Ka hel kunteenarro xaraash ah, qiimaha kala sareeya ee jumlada (MOQ), iyo dammaanad buuxda oo dekedaha Muqdisho, Berbera, iyo Boosaaso ah.'
                : 'SuuqBaba is the premier B2B sourcing portal connecting Somali merchants and global manufacturers across Dubai, China, and Turkey. Access wholesale tier prices, direct container auction lots, and guaranteed delivery through Mogadishu, Berbera, and Bossaso ports.'}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => setActiveTab('auctions')}
                className="flex items-center gap-2 px-5 py-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm shadow-md transition-colors whitespace-nowrap"
              >
                <Gavel className="w-4 h-4" />
                <span>{language === 'so' ? 'Gali Hoolka Xaraashka' : 'Explore Live Auctions'}</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>

              <button
                onClick={() => setActiveTab('wholesale')}
                className="flex items-center gap-2 px-5 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-700 transition-colors whitespace-nowrap"
              >
                <Boxes className="w-4 h-4 text-amber-400" />
                <span>{language === 'so' ? 'Daawo Alaabta Jumlada' : 'Browse Wholesale Catalog'}</span>
              </button>

              <button
                onClick={() => setIsRFQModalOpen(true)}
                className="text-xs text-slate-400 hover:text-white underline underline-offset-4 ml-2 transition-colors"
              >
                {language === 'so' ? 'Codso Qiimo Warshadeed (RFQ) →' : 'Request Factory Quotation (RFQ) →'}
              </button>
            </div>
          </div>

          {/* Right Image Showcase */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-800 aspect-[4/3] group">
              <img
                src={HERO_IMAGE}
                alt="B2B Wholesale Shipping Port and Logistics"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex flex-col justify-end p-5">
                <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
                  {language === 'so' ? 'Dekedaha Muqdisho & Berbera' : 'Mogadishu & Berbera Gateways'}
                </div>
                <div className="text-sm font-bold text-white">
                  {language === 'so'
                    ? 'Kunteenarrada Tooska ah & Baabuurta Xamuulka'
                    : 'Direct Container Freight & Commercial Customs Clearance'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Full-Width KPI & Trust Strip */}
        <div className="mt-12 pt-8 border-t border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 tabular-nums">1,250+</div>
            <div className="text-xs text-slate-400">
              {language === 'so' ? 'Warshado La Hubiyay' : 'Verified Manufacturers'}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums">48+</div>
            <div className="text-xs text-slate-400">
              {language === 'so' ? 'Kunteenar oo Xaraash ah' : 'Active Container Lots'}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tabular-nums">$18.5M+</div>
            <div className="text-xs text-slate-400">
              {language === 'so' ? 'Qiimaha Ganacsiga Sannadkan' : 'Annual Trade Volume'}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-sky-400 tabular-nums">100%</div>
            <div className="text-xs text-slate-400">
              {language === 'so' ? 'Dammaanad Ganacsi (Trade Assurance)' : 'Trade Assurance Guarantee'}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
