import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Supplier } from '../types';
import { X, Building2, Send, CheckCircle2, ShieldCheck, Phone, Mail, Award, Globe } from 'lucide-react';

interface Props {
  supplier: Supplier;
  onClose: () => void;
}

export const SupplierModal: React.FC<Props> = ({ supplier, onClose }) => {
  const { language, showToast } = useMarketplace();
  const [inquiryText, setInquiryText] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(
      language === 'so'
        ? `Farriintaada waxaa loo diray shirkadda ${supplier.name}. Waxay kugu soo jawaabi doonaan 4 saac gudahood!`
        : `Your inquiry has been sent to ${supplier.name}. Their representative will respond within 4 hours!`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <Building2 className="w-4 h-4 text-amber-500" />
            <span>{supplier.name}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Supplier Trust Summary */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">{supplier.location}</span>
              <span className="font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                {supplier.yearsActive} {language === 'so' ? 'Sano Warshad' : 'Years Active'}
              </span>
            </div>
            <div className="flex items-center gap-4 text-slate-600 pt-1">
              <span>
                {language === 'so' ? 'Jawaab-celin:' : 'Response Rate:'}{' '}
                <strong className="text-slate-900">{supplier.responseRate}</strong>
              </span>
              <span>
                {language === 'so' ? 'Qiimeynta:' : 'Rating:'}{' '}
                <strong className="text-amber-600">★ {supplier.rating}/5.0</strong>
              </span>
            </div>
          </div>

          <form onSubmit={handleSend} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                {language === 'so' ? 'Magacaaga / Shirkaddaada *' : 'Your Name / Company *'}
              </label>
              <input
                type="text"
                required
                placeholder={language === 'so' ? 'Tusaale: Axmed Cabdullaahi (Muqdisho)' : 'e.g. Ahmed Abdullahi'}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                {language === 'so' ? 'Telefoonka / WhatsApp / Email *' : 'Phone / WhatsApp / Email *'}
              </label>
              <input
                type="text"
                required
                placeholder="+252 61..."
                value={senderContact}
                onChange={(e) => setSenderContact(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                {language === 'so' ? 'Farriintaada Ganacsiga *' : 'Inquiry Message *'}
              </label>
              <textarea
                required
                rows={4}
                placeholder={
                  language === 'so'
                    ? 'Waxaan doonayaa inaan wax ka weydiiyo xaddiga ugu yar, qiimaha kunteenarka, iyo shuruudaha dhoofinta dekedda Muqdisho/Berbera...'
                    : 'I would like to inquire about container volume pricing, customized OEM packaging, and FOB shipping to Mogadishu port...'
                }
                value={inquiryText}
                onChange={(e) => setInquiryText(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {language === 'so'
                  ? 'Dhammaan xogta iyo wada xaajoodka waxaa dammaanad qaaday SuuqBaba Trade Assurance.'
                  : 'All factory negotiations protected by Trade Assurance buyer protection.'}
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4 text-amber-400" />
              <span>{language === 'so' ? 'Dir Farriinta Warshadda' : 'Send Factory Inquiry'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
