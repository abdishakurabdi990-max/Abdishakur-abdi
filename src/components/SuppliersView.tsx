import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Building2, ShieldCheck, CheckCircle2, MessageSquare, Award, Globe, ArrowUpRight } from 'lucide-react';
import { Supplier } from '../types';
import { SupplierMetrics } from './SupplierMetrics';

export const SuppliersView: React.FC = () => {
  const { language, suppliers, setSelectedSupplier, setActiveTab, setSelectedCategory, setIsSupplierRegistrationOpen } = useMarketplace();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1">
            <span>{language === 'so' ? 'Warshadaha Caalamiga ah' : 'Verified Manufacturing Partners'}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'so' ? 'Shahaadada SGS & Trade Assurance' : 'Audited & Inspected'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {language === 'so' ? 'Warshadaha & Shirkadaha La Hubiyay' : 'Verified B2B Suppliers'}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {language === 'so'
              ? 'Dhammaan warshadaha iyo shirkadaha ganacsiga ee halkan ku qoran waxay leeyihiin shahaadooyin caalami ah, dammaanad ganacsi oo 100% ah, iyo diiwaanka dhoofinta tooska ah ee Soomaaliya.'
              : 'Direct access to audited manufacturers and global tier-1 trading hubs. Each partner holds ISO/SGS credentials and offers Trade Assurance order escrow.'}
          </p>
        </div>

        <button
          onClick={() => setIsSupplierRegistrationOpen(true)}
          className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center gap-2 shrink-0 hover:scale-[1.02]"
        >
          <Building2 className="w-4 h-4 text-emerald-200" />
          <span>{language === 'so' ? '+ Diiwaangeli Shirkaddaada' : '+ Register Your Company'}</span>
        </button>
      </div>

      {/* D3 Supplier Performance Metrics & Visualizations */}
      <SupplierMetrics />

      {/* Section Divider / Title */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {language === 'so' ? 'Diiwaanka Shirkadaha & Warshadaha' : 'Supplier Directory'}
          </h3>
          <p className="text-xs text-slate-500">
            {language === 'so'
              ? 'Xulo warshad aad heshiis toos ah la gasho ama ka dalbato weelal (containers)'
              : 'Select a manufacturer for direct procurement, factory audits, or RFQ inquiries'}
          </p>
        </div>
        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
          {suppliers.length} {language === 'so' ? 'Warshadood' : 'Verified Hubs'}
        </span>
      </div>

      {/* Grid of Verified Suppliers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {suppliers.map((supplier) => (
          <div
            key={supplier.id}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-black text-lg">
                  {supplier.name.charAt(0)}
                </div>
                <span className="flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-100/80 px-2.5 py-1 rounded-md">
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                  {supplier.yearsActive} {language === 'so' ? 'Sano Gold' : 'Years Gold'}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                  {supplier.name}
                </h3>
                <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <Globe className="w-3.5 h-3.5 text-slate-400" />
                  <span>{supplier.location}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <span className="text-slate-400 text-[10px] block">
                    {language === 'so' ? 'Jawaab-celinta' : 'Response Rate'}
                  </span>
                  <span className="font-bold text-slate-800">{supplier.responseRate}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg">
                  <span className="text-slate-400 text-[10px] block">
                    {language === 'so' ? 'Ganacsiga la Sameeyay' : 'Total Traded'}
                  </span>
                  <span className="font-bold text-slate-800 tabular-nums">{supplier.totalTransactionsUSD}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-[11px] text-emerald-700">
                <div className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{language === 'so' ? 'Warshad la Baaray (Audit Passed)' : 'Factory Audited'}</span>
                </div>
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{language === 'so' ? 'Trade Assurance Dammaanad' : 'Trade Assurance'}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
              <button
                onClick={() => setSelectedSupplier(supplier)}
                className="py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1"
              >
                <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'so' ? 'La Xiriir' : 'Contact Factory'}</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('wholesale');
                }}
                className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1"
              >
                <span>{language === 'so' ? 'Alaabtooda' : 'View Catalog'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
