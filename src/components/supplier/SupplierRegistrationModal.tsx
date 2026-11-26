import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  X,
  Building2,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Ship,
  Upload,
  AlertTriangle,
  Award,
  Lock,
  ArrowRight,
  ArrowLeft,
  Briefcase,
  Globe,
  Phone,
  Mail,
  Check,
  Sparkles,
  FileDown,
} from 'lucide-react';
import { downloadUserGuidePDF } from '../../utils/generateUserGuidePDF';

export const SupplierRegistrationModal: React.FC = () => {
  const {
    language,
    isSupplierRegistrationOpen,
    setIsSupplierRegistrationOpen,
    registerNewCompany,
    adminSettings,
    ownerAdminEmail,
    setActiveTab,
    loginAsRole,
  } = useMarketplace();

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [registeredSupplierId, setRegisteredSupplierId] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Legal Profile
    name: '',
    category: 'Solar & Renewable Clean Energy Systems',
    cityCountry: '',
    location: '',
    businessLicenseNo: '',
    taxIdentificationNo: '',

    // Step 2: Corporate Representative & Optional Ownership ID
    representativeName: '',
    representativeTitle: 'Head of Export & Trade Logistics',
    ownerFullName: '',
    ownerNationalIdOrPassport: '',
    contactEmail: '',
    phone: '',
    website: '',

    // Step 3: Global & Maritime Logistics (Regional ports optional)
    originPort: 'Global Air / Sea Multi-Port Logistics',
    dischargePorts: ['International Global Delivery (Any Port)'],
    moqDescription: '1 x 20ft Full Container Load (FCL) / Flexible MOQ',
    sgsInspectionAgreed: true,

    // Step 4: Terms & Optional Documents (At least 1 general verification proof)
    platformFeeAgreed: true,
    escrowCustodyAgreed: true,
    zeroCounterfeitAgreed: true,
    uploadedLicense: '',
    uploadedOwnerId: '',
    uploadedQualityCert: '',
    uploadedBankLetter: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  if (!isSupplierRegistrationOpen) return null;

  const feeRate = adminSettings.platformFeePercent || 2.5;

  const handleDischargePortToggle = (portName: string) => {
    setFormData((prev) => {
      const exists = prev.dischargePorts.includes(portName);
      if (exists) {
        return { ...prev, dischargePorts: prev.dischargePorts.filter((p) => p !== portName) };
      } else {
        return { ...prev, dischargePorts: [...prev.dischargePorts, portName] };
      }
    });
  };

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.name.trim()) errors.name = language === 'so' ? 'Magaca shirkadda waa qasab' : 'Company name is required';
      if (!formData.cityCountry.trim()) errors.cityCountry = language === 'so' ? 'Magaalada iyo waddanka waa qasab' : 'City and country are required';
    } else if (step === 2) {
      if (!formData.representativeName.trim()) errors.representativeName = language === 'so' ? 'Magaca wakiilka waa qasab' : 'Representative name is required';
      if (!formData.contactEmail.trim() || !formData.contactEmail.includes('@')) errors.contactEmail = language === 'so' ? 'Geli email sax ah' : 'Valid corporate email required';
      if (!formData.phone.trim()) errors.phone = language === 'so' ? 'Telefoonka waa qasab' : 'Phone number is required';
    } else if (step === 3) {
      // Worldwide logistics fields & Somalia ports are optional
    } else if (step === 4) {
      if (!formData.platformFeeAgreed) errors.fee = language === 'so' ? 'Waa inaad oggolaataa heshiiska khidmadda 2.5%' : 'Must accept platform service charge agreement';
      if (!formData.escrowCustodyAgreed) errors.escrow = language === 'so' ? 'Waa inaad oggolaataa shuruucda escrow-ga' : 'Must accept custodial escrow rules';
      if (!formData.zeroCounterfeitAgreed) errors.zero = language === 'so' ? 'Waa inaad saxiixdaa ballanqaadka tayada' : 'Must commit to zero-counterfeit policy';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(4, prev + 1) as any);
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1) as any);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(4)) return;

    const docs = [
      formData.uploadedLicense.trim(),
      formData.uploadedOwnerId.trim(),
      formData.uploadedBankLetter.trim(),
      formData.uploadedQualityCert.trim(),
    ].filter(Boolean);

    const res = registerNewCompany({
      name: formData.name,
      category: formData.category,
      location: formData.location || formData.cityCountry,
      cityCountry: formData.cityCountry,
      contactEmail: formData.contactEmail,
      businessLicenseNo: formData.businessLicenseNo.trim() || 'INTL-EXEMPT',
      taxIdentificationNo: formData.taxIdentificationNo.trim() || 'TAX-OPTIONAL',
      representativeName: formData.representativeName,
      phone: formData.phone,
      website: formData.website,
      exportPorts: [formData.originPort],
      somaliaDischargePorts:
        formData.dischargePorts.length > 0
          ? formData.dischargePorts
          : ['International Global Delivery (Any Port)'],
      moqDescription: formData.moqDescription.trim() || 'Flexible Wholesale MOQ',
      sgsInspectionAgreed: formData.sgsInspectionAgreed,
      platformFeeAgreed: formData.platformFeeAgreed,
      ownerFullName: formData.ownerFullName.trim() || formData.representativeName,
      ownerNationalIdOrPassport: formData.ownerNationalIdOrPassport.trim() || 'Optional',
      ownerIdDocumentName: formData.uploadedOwnerId.trim() || undefined,
      tradeLicenseDocumentName: formData.uploadedLicense.trim() || undefined,
      bankReferenceDocumentName: formData.uploadedBankLetter.trim() || undefined,
      documentsAttached: docs,
      registrationType: 'self_registered',
    });

    setRegisteredSupplierId(res.supplierId || `sup-${Date.now()}`);
    setIsSuccess(true);
  };

  const resetAndClose = () => {
    setIsSupplierRegistrationOpen(false);
    setIsSuccess(false);
    setCurrentStep(1);
    setFormErrors({});
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-between border-b border-amber-500/30 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 text-slate-950 flex items-center justify-center font-black shadow-md shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black text-white">
                  {language === 'so'
                    ? 'Diiwaangelinta Shirkadaha & Warshadaha (Vendor Onboarding)'
                    : 'Enterprise Supplier Self-Registration'}
                </h3>
                <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full uppercase tracking-wider hidden sm:inline">
                  B2B Maritime Cargo
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {language === 'so'
                  ? 'Is-diiwaangeli si aad badeecadahaaga jumlada ugu iibiso Dekadaha Muqdisho, Berbera, & Boosaaso'
                  : 'Register your manufacturing or export enterprise to trade directly into Somalia seaports'}
              </p>
            </div>
          </div>

          <button
            onClick={resetAndClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Bar (Hidden if Success) */}
        {!isSuccess && (
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 shrink-0">
            <div className="flex items-center justify-between text-xs font-bold">
              <div
                className={`flex items-center gap-1.5 ${
                  currentStep >= 1 ? 'text-amber-600' : 'text-slate-400'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[10px] font-black">
                  1
                </span>
                <span className="hidden sm:inline">
                  {language === 'so' ? 'Shirkadda' : 'Company Profile'}
                </span>
              </div>

              <div className="h-0.5 flex-1 mx-2 bg-slate-200">
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: currentStep >= 2 ? '100%' : '0%' }}
                />
              </div>

              <div
                className={`flex items-center gap-1.5 ${
                  currentStep >= 2 ? 'text-amber-600' : 'text-slate-400'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                    currentStep >= 2 ? 'bg-amber-500 text-slate-950' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  2
                </span>
                <span className="hidden sm:inline">
                  {language === 'so' ? 'Wakiilka' : 'Representative'}
                </span>
              </div>

              <div className="h-0.5 flex-1 mx-2 bg-slate-200">
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: currentStep >= 3 ? '100%' : '0%' }}
                />
              </div>

              <div
                className={`flex items-center gap-1.5 ${
                  currentStep >= 3 ? 'text-amber-600' : 'text-slate-400'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                    currentStep >= 3 ? 'bg-amber-500 text-slate-950' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  3
                </span>
                <span className="hidden sm:inline">
                  {language === 'so' ? 'Dekedaha' : 'Logistics & Ports'}
                </span>
              </div>

              <div className="h-0.5 flex-1 mx-2 bg-slate-200">
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: currentStep >= 4 ? '100%' : '0%' }}
                />
              </div>

              <div
                className={`flex items-center gap-1.5 ${
                  currentStep >= 4 ? 'text-amber-600' : 'text-slate-400'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                    currentStep >= 4 ? 'bg-amber-500 text-slate-950' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  4
                </span>
                <span className="hidden sm:inline">
                  {language === 'so' ? 'Heshiiska & Fee' : 'Agreement'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Success View */}
          {isSuccess ? (
            <div className="py-6 text-center space-y-6 animate-in fade-in">
              <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center border-4 border-emerald-50 shadow-lg">
                <Check className="w-10 h-10 stroke-[3]" />
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 inline-block">
                  {language === 'so' ? 'Diiwaangelintu Waa Guuleysatay' : 'Registration Approved & Active'}
                </span>
                <h3 className="text-2xl font-black text-slate-900">
                  {language === 'so'
                    ? `Hambalyo! Shirkadda "${formData.name}" si rasmi ah ayay isu diiwaangelisay`
                    : `Congratulations! "${formData.name}" is now an official verified supplier`}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                  {language === 'so'
                    ? `Waxaad heshay rukhsad buuxda oo aad badeecadahaaga ugu soo dhoofiso 3-da Dekadood ee Soomaaliya. Heshiiska khidmadda ee ${feeRate}% ee lagu shubayo khasnadda Mudane Abdishakur Abdi ayaa si toos ah loo xaqiijiyay.`
                    : `Your enterprise has been provisioned with full B2B trading credentials. The ${feeRate}% service fee agreement routed to platform owner Abdishakur Abdi has been executed.`}
                </p>
              </div>

              {/* Vendor Certificate Card */}
              <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 text-left space-y-3 max-w-md mx-auto shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block">
                      Enterprise Supplier Pass
                    </span>
                    <span className="font-bold text-sm text-white">{formData.name}</span>
                  </div>
                  <span className="text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded">
                    {registeredSupplierId}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Headquarters:</span>
                    <span className="font-bold text-slate-200">{formData.cityCountry}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">License / TIN:</span>
                    <span className="font-mono text-slate-200">{formData.businessLicenseNo}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Platform Fee:</span>
                    <span className="font-bold text-emerald-400">{feeRate}% Automated</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Central Bank Escrow:</span>
                    <span className="font-bold text-emerald-400">100% Protected</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    downloadUserGuidePDF({
                      language,
                      authorEmail: ownerAdminEmail,
                      role: 'supplier',
                      userName: formData.name || formData.representativeName,
                    })
                  }
                  className="w-full sm:w-auto px-5 py-3 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg border border-slate-700 transition-all flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileDown className="w-4 h-4" />
                  <span>
                    {language === 'so'
                      ? 'Soo Deji Buugga Shirkadda (PDF)'
                      : 'Download Supplier Guide (PDF)'}
                  </span>
                </button>

                <button
                  onClick={() => {
                    resetAndClose();
                    loginAsRole('supplier');
                    setActiveTab('supplier-portal');
                  }}
                  className="w-full sm:w-auto px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>
                    {language === 'so'
                      ? 'U Gudub Khadkaaga Warshadda (Supplier Portal)'
                      : 'Open Merchant Portal'}
                  </span>
                </button>

                <button
                  onClick={resetAndClose}
                  className="w-full sm:w-auto px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {language === 'so' ? 'Ku Noqo Suuqa' : 'Return to Marketplace'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Step 1: Legal Company Profile */}
              {currentStep === 1 && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="border-b border-slate-100 pb-2">
                    <h4 className="font-bold text-slate-900 text-sm">
                      {language === 'so' ? '1. Xogta Sharciga ah ee Shirkadda' : '1. Enterprise Legal Profile'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {language === 'so'
                        ? 'Geli magaca sharciga ah ee shirkaddaada, diiwaanka ganacsiga, iyo magaalada ay ku taallo.'
                        : 'Provide your incorporated business trade name, location, and official registrations.'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      {language === 'so' ? 'Magaca Rasmiga ah ee Shirkadda *' : 'Legal Company / Manufacturer Name *'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Al-Khaleej Solar Technologies FZE or Sinoma Heavy Machinery"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl text-xs text-slate-900 focus:outline-none ${
                        formErrors.name ? 'border-red-500 bg-red-50/50' : 'border-slate-200 focus:border-amber-500'
                      }`}
                    />
                    {formErrors.name && <span className="text-[11px] text-red-600 block">{formErrors.name}</span>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">
                        {language === 'so' ? 'Qaybta Ganacsiga (Industry) *' : 'Industry Category *'}
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                      >
                        <option value="Solar & Renewable Clean Energy Systems">Solar & Clean Energy Systems</option>
                        <option value="Heavy Machinery & Port Cargo Equipment">Heavy Machinery & Port Cargo Equipment</option>
                        <option value="Food Commodities & Agro (Flour, Sugar, Rice, Oil)">Food Commodities (Grain, Sugar, Cooking Oil)</option>
                        <option value="Construction Materials, Rebar & Cement">Construction Materials, Rebar & Cement</option>
                        <option value="Hardware, Fasteners & Power Tools">Hardware & Heavy Duty Power Tools</option>
                        <option value="Textiles, Fabrics & Garments">Textiles, Fabrics & Apparel</option>
                        <option value="Electronics, Electrical & Telecom">Electronics & Telecom Infrastructure</option>
                        <option value="Automotive Parts & Fleet Tyres">Automotive Spares & Commercial Tyres</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">
                        {language === 'so' ? 'Magaalada & Waddanka *' : 'HQ City & Country *'}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Dubai, UAE / Istanbul, Turkey / Mogadishu"
                        value={formData.cityCountry}
                        onChange={(e) => setFormData({ ...formData, cityCountry: e.target.value, location: e.target.value })}
                        className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl text-xs text-slate-900 focus:outline-none ${
                          formErrors.cityCountry ? 'border-red-500 bg-red-50/50' : 'border-slate-200 focus:border-amber-500'
                        }`}
                      />
                      {formErrors.cityCountry && <span className="text-[11px] text-red-600 block">{formErrors.cityCountry}</span>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">
                        {language === 'so' ? 'Lambarka Shatiga Ganacsiga (Ikhtiyaari)' : 'Trade License / CR Number (Optional)'}
                      </label>
                      <input
                        type="text"
                        placeholder="Optional if not issued in your region"
                        value={formData.businessLicenseNo}
                        onChange={(e) => setFormData({ ...formData, businessLicenseNo: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">
                        {language === 'so' ? 'Lambarka Canshuurta TIN/VAT/EIN (Ikhtiyaari)' : 'Tax ID / VAT / EIN (Optional)'}
                      </label>
                      <input
                        type="text"
                        placeholder="Optional international tax number"
                        value={formData.taxIdentificationNo}
                        onChange={(e) => setFormData({ ...formData, taxIdentificationNo: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Corporate Representative & Contacts */}
              {currentStep === 2 && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="border-b border-slate-100 pb-2">
                    <h4 className="font-bold text-slate-900 text-sm">
                      {language === 'so' ? '2. Wakiilka & Xiriirka Shirkadda' : '2. Authorized Corporate Contacts'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {language === 'so'
                        ? 'Xogta qofka masuulka ka ah heshiisyada, dhoofinta, iyo waraaqaha dekedaha.'
                        : 'Details of the executive authorized to manage purchase contracts, logistics and customs releases.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">
                        {language === 'so' ? 'Magaca Masuulka / Wakiilka *' : 'Representative Full Name *'}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Eng. Tariq Al-Mansoor or Li Wei"
                        value={formData.representativeName}
                        onChange={(e) => setFormData({ ...formData, representativeName: e.target.value })}
                        className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl text-xs text-slate-900 focus:outline-none ${
                          formErrors.representativeName ? 'border-red-500 bg-red-50/50' : 'border-slate-200 focus:border-amber-500'
                        }`}
                      />
                      {formErrors.representativeName && <span className="text-[11px] text-red-600 block">{formErrors.representativeName}</span>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">
                        {language === 'so' ? 'Xilka Shirkadda' : 'Corporate Title'}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Managing Director / Head of Export"
                        value={formData.representativeTitle}
                        onChange={(e) => setFormData({ ...formData, representativeTitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                      >
                      </input>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">
                        {language === 'so' ? 'Email-ka Rasmiga ah ee Ganacsiga *' : 'Official Corporate Email *'}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          placeholder="e.g. export@company.com"
                          value={formData.contactEmail}
                          onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                          className={`w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border rounded-xl text-xs text-slate-900 font-mono focus:outline-none ${
                            formErrors.contactEmail ? 'border-red-500 bg-red-50/50' : 'border-slate-200 focus:border-amber-500'
                          }`}
                        />
                      </div>
                      {formErrors.contactEmail && <span className="text-[11px] text-red-600 block">{formErrors.contactEmail}</span>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">
                        {language === 'so' ? 'Telefoonka / WhatsApp Ganacsiga *' : 'Corporate Phone / WhatsApp *'}
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="e.g. +971 4 881 9200 or +252 61 500 0000"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className={`w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border rounded-xl text-xs text-slate-900 font-mono focus:outline-none ${
                            formErrors.phone ? 'border-red-500 bg-red-50/50' : 'border-slate-200 focus:border-amber-500'
                          }`}
                        />
                      </div>
                      {formErrors.phone && <span className="text-[11px] text-red-600 block">{formErrors.phone}</span>}
                    </div>
                  </div>

                  {/* Optional Owner / Executive Management KYC */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                      <div>
                        <span className="font-bold text-xs text-slate-900 uppercase tracking-wide block">
                          {language === 'so'
                            ? 'Aqoonsiga Milkiilaha ama Maamulka Guud (Ikhtiyaari)'
                            : 'Owner / Executive Director Identification (Optional)'}
                        </span>
                        <span className="text-[10px] text-slate-600">
                          {language === 'so'
                            ? 'Haddii shirkaddaadu leedahay aqoonsi gaar ah ama baasaboor, waad ku dari kartaa si loo dadajiyo xaqiijinta.'
                            : 'Optional worldwide field — add if applicable in your jurisdiction to accelerate verification.'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 block">
                          {language === 'so' ? 'Magaca Milkiilaha / Maamulaha Sare (Ikhtiyaari)' : 'Owner / Director Full Name (Optional)'}
                        </label>
                        <input
                          type="text"
                          placeholder="Optional"
                          value={formData.ownerFullName}
                          onChange={(e) => setFormData({ ...formData, ownerFullName: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 block">
                          {language === 'so' ? 'Lambarka Baasaboorka / Aqoonsiga (Ikhtiyaari)' : 'Passport / National ID Number (Optional)'}
                        </label>
                        <input
                          type="text"
                          placeholder="Optional"
                          value={formData.ownerNationalIdOrPassport}
                          onChange={(e) => setFormData({ ...formData, ownerNationalIdOrPassport: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      {language === 'so' ? 'Website-ka Shirkadda (Ikhtiyaari)' : 'Company Website URL (Optional)'}
                    </label>
                    <div className="relative">
                      <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="https://www.company-export.com"
                        value={formData.website}
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                        className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Maritime Logistics & Somalia Discharge Ports */}
              {currentStep === 3 && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="border-b border-slate-100 pb-2">
                    <h4 className="font-bold text-slate-900 text-sm">
                      {language === 'so' ? '3. Awoodda Dhoofinta & Dekedaha Soomaaliya' : '3. Maritime Logistics & Somali Port Lanes'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {language === 'so'
                        ? 'Dooro dekadda aad ka dhoofiso alaabta iyo dekadaha Soomaaliya ee aad xamuulka tooska ah u diri karto.'
                        : 'Specify origin port and designated Somali container discharge terminals.'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      {language === 'so' ? 'Goobta / Dekedda Dhoofinta (Ikhtiyaari)' : 'Origin Dispatch Hub / Load Port (Optional)'}
                    </label>
                    <select
                      value={formData.originPort}
                      onChange={(e) => setFormData({ ...formData, originPort: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                    >
                      <option value="Global Air / Sea Multi-Port Logistics">Global Air / Sea Multi-Port Logistics</option>
                      <option value="Port of Jebel Ali (Dubai, UAE)">Port of Jebel Ali (Dubai, UAE)</option>
                      <option value="Ningbo-Zhoushan Port (China)">Ningbo-Zhoushan Port (China)</option>
                      <option value="Port of Istanbul / Ambarli (Turkey)">Port of Istanbul / Ambarli (Turkey)</option>
                      <option value="Port of Salalah (Oman)">Port of Salalah (Oman)</option>
                      <option value="Jawaharlal Nehru Port (Mumbai, India)">Jawaharlal Nehru Port (Mumbai, India)</option>
                      <option value="Port of Mombasa (Kenya)">Port of Mombasa (Kenya)</option>
                      <option value="Port of Guangzhou (China)">Port of Guangzhou (China)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">
                      {language === 'so'
                        ? 'Dekadaha & Goobaha Gaarsiinta (Ikhtiyaari — Dooro haddii ay khusayso)'
                        : 'Destination Ports & Delivery Corridors (Optional)'}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        { id: 'International Global Delivery (Any Port)', title: 'Worldwide Global Delivery', sub: 'Air, Sea & Courier Anywhere' },
                        { id: 'Dekedda Muqdisho (Mogadishu)', title: 'Dekedda Muqdisho', sub: 'Mogadishu Terminal (Optional)' },
                        { id: 'Dekedda Berbera (DP World)', title: 'Dekedda Berbera', sub: 'DP World Berbera (Optional)' },
                        { id: 'Dekedda Boosaaso', title: 'Dekedda Boosaaso', sub: 'Gulf of Aden (Optional)' },
                      ].map((port) => {
                        const isSelected = formData.dischargePorts.includes(port.id);
                        return (
                          <button
                            type="button"
                            key={port.id}
                            onClick={() => handleDischargePortToggle(port.id)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-amber-50 border-amber-500 text-amber-950 ring-2 ring-amber-400/30'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <Ship className={`w-4 h-4 ${isSelected ? 'text-amber-600' : 'text-slate-400'}`} />
                              <div
                                className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold ${
                                  isSelected ? 'bg-amber-500 text-slate-950' : 'border border-slate-300'
                                }`}
                              >
                                {isSelected ? '✓' : ''}
                              </div>
                            </div>
                            <div className="font-bold text-xs">{port.title}</div>
                            <div className="text-[10px] text-slate-500">{port.sub}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      {language === 'so' ? 'Heerka Ugu Yar ee Dalabka MOQ (Ikhtiyaari)' : 'Minimum Order Quantity (MOQ) Policy (Optional)'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Flexible MOQ or 1 x 20ft Container (FCL)"
                      value={formData.moqDescription}
                      onChange={(e) => setFormData({ ...formData, moqDescription: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="sgs_check"
                      checked={formData.sgsInspectionAgreed}
                      onChange={(e) => setFormData({ ...formData, sgsInspectionAgreed: e.target.checked })}
                      className="mt-0.5 rounded text-amber-500 focus:ring-amber-400"
                    />
                    <label htmlFor="sgs_check" className="text-xs text-slate-700 leading-relaxed cursor-pointer">
                      <strong className="text-slate-900 block font-bold">
                        {language === 'so'
                          ? 'Baaritaanka Tayada SGS / ISO (Ikhtiyaari haddii alaabtu u baahan tahay)'
                          : 'SGS / Pre-Shipment Quality Survey (Optional / Recommended for Bulk Cargo)'}
                      </strong>
                      {language === 'so'
                        ? 'Shirkaddayadu waxay diyaar u tahay xaqiijinta tayada marka dalab jumlo ah la diro.'
                        : 'Optional quality inspection commitment for international bulk container shipments.'}
                    </label>
                  </div>
                </div>
              )}

              {/* Step 4: Mandatory Fee Agreement & Document Upload */}
              {currentStep === 4 && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="border-b border-slate-100 pb-2">
                    <h4 className="font-bold text-slate-900 text-sm">
                      {language === 'so'
                        ? '4. Heshiiska Khidmadda ee Abdishakur Abdi & Dammaanadda Escrow'
                        : '4. Platform Service Fee & Escrow Legal Agreement'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {language === 'so'
                        ? 'Shuruucda maamulka guud ee website-ka ee u dhaxeeya shirkaddaada iyo maamulaha sare.'
                        : 'Formal commercial covenant between your enterprise and the SuuqBaba platform owner.'}
                    </p>
                  </div>

                  {/* Highlighted Gold Service Charge Box */}
                  <div className="p-4 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-slate-900/5 border-2 border-amber-500/40 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-amber-600" />
                      <h5 className="font-black text-amber-950 text-xs sm:text-sm uppercase tracking-wider">
                        {language === 'so'
                          ? `Heshiiska Khidmadda Adeegga ee ${feeRate}% (Platform Service Charge)`
                          : `Mandatory ${feeRate}% Platform Service Charge Covenant`}
                      </h5>
                    </div>

                    <p className="text-xs text-amber-900 leading-relaxed font-medium">
                      {language === 'so'
                        ? `Shirkaddayadu waxay si buuxda u oggolaatay in heshiis kasta oo kunteenar, xaraash, ama jumlad ah oo lagu iibiyo suuqan laga jaro ${feeRate}% oo ah khidmadda adeegga shabakadda, taas oo si toos ah loogu shubayo khasnadda Mudane Abdishakur Abdi (${ownerAdminEmail}).`
                        : `Our enterprise hereby agrees that an automated ${feeRate}% platform service charge will be deducted from each trade settlement and directly credited to the treasury of platform owner Abdishakur Abdi (${ownerAdminEmail}).`}
                    </p>

                    <div className="flex items-center gap-2 pt-1 border-t border-amber-200">
                      <input
                        type="checkbox"
                        id="fee_agreement"
                        checked={formData.platformFeeAgreed}
                        onChange={(e) => setFormData({ ...formData, platformFeeAgreed: e.target.checked })}
                        className="rounded text-amber-600 focus:ring-amber-500"
                      />
                      <label htmlFor="fee_agreement" className="text-xs font-bold text-amber-950 cursor-pointer">
                        {language === 'so'
                          ? `Waan oggolahay heshiiska khidmadda ${feeRate}% ee Mudane Abdishakur Abdi`
                          : `I accept the mandatory ${feeRate}% platform service charge`}
                      </label>
                    </div>
                  </div>

                  {/* Central Bank Escrow Agreement */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                    <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>
                        {language === 'so'
                          ? 'Dammaanadda Lacagta ee Central Bank Escrow'
                          : 'Central Bank Custodial Escrow Protocol'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {language === 'so'
                        ? 'Lacagaha macmiilka waxay ku xiran yihiin akoonka dammaanadda (Escrow) ilaa badeecaddu ka soo gaarto dekedda Soomaaliya oo xaqiijinta SGS la gudbiyo.'
                        : 'Buyer payments remain held in custodial escrow until container delivery at the destination port with verified inspection clearance.'}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="escrow_check"
                        checked={formData.escrowCustodyAgreed}
                        onChange={(e) => setFormData({ ...formData, escrowCustodyAgreed: e.target.checked })}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <label htmlFor="escrow_check" className="text-xs font-semibold text-slate-800 cursor-pointer">
                        {language === 'so' ? 'Waan oggolahay shuruucda Escrow-ga' : 'Accept Escrow Custody Terms'}
                      </label>
                    </div>
                  </div>

                  {/* Zero Counterfeit / Cancellation Power */}
                  <div className="p-3.5 bg-red-50/70 border border-red-200 rounded-2xl space-y-2">
                    <div className="flex items-center gap-2 text-red-900 font-bold text-xs">
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                      <span>
                        {language === 'so'
                          ? 'Awoodda Joojinta Ganacsiga ee Maamulaha (Sanction Policy)'
                          : 'Sovereign Business Cancellation & Delisting Authority'}
                      </span>
                    </div>
                    <p className="text-[11px] text-red-800 leading-relaxed">
                      {language === 'so'
                        ? 'Haddii shirkaddu keento alaab jabtay, been abuur ah, ama aan waafaqsanayn sharciga, maamulaha sare wuxuu leeyahay awood buuxda oo uu ganacsiga shirkadda kaga joojiyo (Cancellation / Blacklist) badeecadeedana kaga saaro suuqa.'
                        : 'Any counterfeit goods or contract breaches will result in immediate business cancellation, blacklisting, and complete catalog delisting by the platform owner.'}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="zero_check"
                        checked={formData.zeroCounterfeitAgreed}
                        onChange={(e) => setFormData({ ...formData, zeroCounterfeitAgreed: e.target.checked })}
                        className="rounded text-red-600 focus:ring-red-500"
                      />
                      <label htmlFor="zero_check" className="text-xs font-semibold text-red-950 cursor-pointer">
                        {language === 'so' ? 'Waan oggolahay shuruudaha & awoodda maamulaha' : 'Accept Zero-Counterfeit Sanctions'}
                      </label>
                    </div>
                  </div>

                  {/* Document Attachment & Optional Worldwide Verification */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold text-slate-800 block">
                        {language === 'so'
                          ? 'Dukumiintiyada Xaqiijinta ee Dalkaaga (Dhammaan Waa Ikhtiyaari / Optional)'
                          : 'Business & Identity Verification Documents (Optional Worldwide)'}
                      </label>
                      <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-bold shrink-0">
                        {language === 'so' ? 'Ikhtiyaari Caalami ah' : 'Global Optional'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {/* Document 1: Commercial Trade License (Optional) */}
                      <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1.5 shadow-xs">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-amber-600 shrink-0" />
                            <span className="font-bold text-slate-900">
                              {language === 'so' ? '1. Shatiga / Diiwaanka Ganacsiga (Ikhtiyaari)' : '1. Business License / Incorporation Cert (Optional)'}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-semibold">Optional</span>
                        </div>
                        <input
                          type="text"
                          value={formData.uploadedLicense}
                          onChange={(e) => setFormData({ ...formData, uploadedLicense: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-mono text-slate-800 focus:outline-none focus:border-amber-500"
                          placeholder="Optional filename or registry URL"
                        />
                      </div>

                      {/* Document 2: Owner Passport or National ID (Optional) */}
                      <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1.5 shadow-xs">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                            <span className="font-bold text-slate-900">
                              {language === 'so' ? '2. Aqoonsiga Wakiilka / Baasaboorka (Ikhtiyaari)' : '2. Director / Representative ID (Optional)'}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-semibold">Optional</span>
                        </div>
                        <input
                          type="text"
                          value={formData.uploadedOwnerId}
                          onChange={(e) => setFormData({ ...formData, uploadedOwnerId: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-mono text-slate-800 focus:outline-none focus:border-amber-500"
                          placeholder="Optional filename or ID reference"
                        />
                      </div>

                      {/* Document 3: Bank Reference / Quality Cert (Optional) */}
                      <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1.5 shadow-xs">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="font-bold text-slate-900">
                              {language === 'so' ? '3. Warqadda Bangiga / Tayada ISO/SGS (Ikhtiyaari)' : '3. Bank Solvency or Quality Certificate (Optional)'}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-semibold">Optional</span>
                        </div>
                        <input
                          type="text"
                          value={formData.uploadedBankLetter}
                          onChange={(e) => setFormData({ ...formData, uploadedBankLetter: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-mono text-slate-800 focus:outline-none focus:border-amber-500"
                          placeholder="Optional ISO / SGS / Bank reference"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Form Navigation Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 shrink-0">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{language === 'so' ? 'Dib u Noqo' : 'Previous Step'}</span>
                  </button>
                ) : (
                  <div />
                )}

                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-amber-400 font-black text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center gap-1.5 transition-all"
                  >
                    <span>{language === 'so' ? 'Talaabada Xigta' : 'Next Step'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-7 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-xl flex items-center gap-2 transition-all hover:scale-[1.02]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-slate-950" />
                    <span>
                      {language === 'so'
                        ? 'Dhammaystir Diiwaangelinta Shirkadda'
                        : 'Submit Enterprise Self-Registration'}
                    </span>
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
