import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { MARKETPLACE_CATEGORIES } from '../data/categories';
import { ShieldCheck, Anchor, CreditCard, Award, BookOpen } from 'lucide-react';
import { downloadUserGuidePDF } from '../utils/generateUserGuidePDF';

export const Footer: React.FC = () => {
  const { language, setActiveTab, setSelectedCategory, setSearchQuery } = useMarketplace();

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setSearchQuery('');
    setActiveTab('wholesale');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 text-white border-t border-slate-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Trust Badges Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pb-10 border-b border-slate-800 text-xs">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-amber-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white">
                {language === 'so' ? 'Dammaanad Ganacsi (Trade Assurance)' : 'Trade Assurance Guarantee'}
              </div>
              <div className="text-slate-400 mt-0.5">
                {language === 'so'
                  ? 'Lacagtaadu waxay ku xiran tahay ilaa aad ka hubiso kunteenarka dekedda.'
                  : 'Escrow payment release upon container port inspection.'}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-amber-400 shrink-0">
              <Anchor className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white">
                {language === 'so' ? 'Dekedaha Muqdisho & Berbera' : 'Direct Port Shipments'}
              </div>
              <div className="text-slate-400 mt-0.5">
                {language === 'so'
                  ? 'Dhoofin toos ah oo ka timaada Jebel Ali, Guangzhou, iyo Istanbul.'
                  : 'Direct sea lines to Mogadishu, Berbera, and Bossaso.'}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-amber-400 shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white">
                {language === 'so' ? 'Xaraash Hufan oo Toos ah' : 'Verified B2B Auctions'}
              </div>
              <div className="text-slate-400 mt-0.5">
                {language === 'so'
                  ? 'Kunteenarro shahaado leh oo leh qiimeyn 50-70% ka jaban suuqa.'
                  : 'Audited cargo inventory with clear manifests and SGS inspection.'}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-amber-400 shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white">
                {language === 'so' ? 'Lacag-bixin Fudud' : 'Flexible Payment'}
              </div>
              <div className="text-slate-400 mt-0.5">
                {language === 'so'
                  ? 'EVC Plus, Zaad, Sahal, Bank Wire (Salaam/IBS), iyo Letter of Credit.'
                  : 'Mobile Money (EVC/Zaad), Local Banks, and Bank LC.'}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-xs text-slate-400">
          <div className="space-y-3">
            <div className="font-bold text-white text-sm">SuuqBaba B2B</div>
            <p className="leading-relaxed">
              {language === 'so'
                ? 'Suuqa ugu weyn ee ganacsiga jumlada iyo xaraashka kunteenarrada ee Geeska Afrika iyo caalamka.'
                : 'The premier wholesale sourcing and container auction platform connecting East Africa with global manufacturing.'}
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-white text-sm">
              {language === 'so' ? 'Qeybaha Suuqa' : 'Sourcing Categories'}
            </div>
            <ul className="space-y-1.5">
              {MARKETPLACE_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(cat.id)}
                    className="hover:text-amber-400 transition-colors text-left cursor-pointer"
                  >
                    {language === 'so' ? cat.labelSo : cat.labelEn}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-white text-sm">
              {language === 'so' ? 'Adeegyada Ganacsatada' : 'Buyer & Seller Hub'}
            </div>
            <ul className="space-y-1.5">
              <li>
                <button type="button" onClick={() => setActiveTab('auctions')} className="hover:text-white transition-colors cursor-pointer">
                  {language === 'so' ? 'Hoolka Xaraashka Tooska ah' : 'Live Container Auctions'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('trade-assurance')} className="hover:text-amber-400 font-semibold transition-colors cursor-pointer">
                  {language === 'so' ? 'Dammaanadda Ganacsiga (Trade Assurance)' : 'Trade Assurance Protection'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('freight-calculator')} className="hover:text-white transition-colors cursor-pointer">
                  {language === 'so' ? 'Xisaabiyaha Xamuulka Badda' : 'Ocean Freight Calculator'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('orders')} className="hover:text-white transition-colors cursor-pointer">
                  {language === 'so' ? 'Kunteenarradayda & Bill of Lading' : 'Consignment Tracking & B/L'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('rfq')} className="hover:text-white transition-colors cursor-pointer">
                  {language === 'so' ? 'Gali Codsi RFQ' : 'Submit Sourcing RFQ'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('suppliers')} className="hover:text-white transition-colors cursor-pointer">
                  {language === 'so' ? 'Liiska Warshadaha' : 'Verified Suppliers'}
                </button>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => downloadUserGuidePDF({ language, authorEmail: 'abdishakurabdi990@gmail.com' })}
                  className="text-amber-400 font-bold hover:text-amber-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                  <span>{language === 'so' ? 'Hagaha Isticmaalka (PDF)' : 'User Guide Manual (PDF)'}</span>
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-white text-sm">
              {language === 'so' ? 'Dekedaha la Taageero' : 'Ports & Logistics'}
            </div>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <button type="button" onClick={() => setActiveTab('maritime-command')} className="hover:text-white transition-colors cursor-pointer">
                  • Mogadishu Port (Somalia)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('maritime-command')} className="hover:text-white transition-colors cursor-pointer">
                  • Berbera Port (DP World)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('maritime-command')} className="hover:text-white transition-colors cursor-pointer">
                  • Bossaso Port (Puntland)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('maritime-command')} className="hover:text-white transition-colors cursor-pointer">
                  • Kismayo Port (Jubbaland)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('maritime-command')} className="hover:text-white transition-colors cursor-pointer">
                  • Jebel Ali Hub (Dubai, UAE)
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div>
            © {new Date().getFullYear()} SuuqBaba Global B2B Marketplace. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('trade-assurance')}
              className="hover:text-amber-400 transition-colors cursor-pointer"
            >
              {language === 'so' ? 'Xeerka Dammaanadda (Trade Assurance)' : 'Trade Assurance Terms'}
            </button>
            <button
              type="button"
              onClick={() => downloadUserGuidePDF({ language, authorEmail: 'abdishakurabdi990@gmail.com' })}
              className="hover:text-amber-400 transition-colors cursor-pointer"
            >
              {language === 'so' ? 'Buugga Shuruucda (PDF)' : 'Operating Guide (PDF)'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
