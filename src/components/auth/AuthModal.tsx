import React, { useMemo, useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { RegisterAccountInput, UploadedVerificationDoc } from '../../types';
import {
  X,
  ShieldCheck,
  Lock,
  KeyRound,
  Mail,
  User,
  Building2,
  Phone,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Fingerprint,
  Eye,
  EyeOff,
  Anchor,
  FileCheck,
  Upload,
  Smartphone,
  RefreshCw,
  Trash2,
  FileText,
  BookOpen,
  FileDown,
} from 'lucide-react';
import { downloadUserGuidePDF } from '../../utils/generateUserGuidePDF';

const PORTS = [
  'Dekedda Weyn ee Muqdisho (Mogadishu)',
  'Dekedda Berbera (DP World)',
  'Dekedda Boosaaso (Bossaso)',
  'Dekedda Kismaayo (Kismayo)',
];

function evaluatePasswordStrength(pw: string): {
  score: number;
  labelSo: string;
  labelEn: string;
  barColor: string;
  hasMinLen: boolean;
  hasUpper: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
} {
  const hasMinLen = pw.length >= 8;
  const hasUpper = /[A-Z]/.test(pw);
  const hasNumber = /\d/.test(pw);
  const hasSymbol = /[^A-Za-z0-9]/.test(pw);

  const score = [hasMinLen, hasUpper, hasNumber, hasSymbol].filter(Boolean).length;
  if (score <= 1) {
    return { score, labelSo: 'Daciif ah', labelEn: 'Weak', barColor: 'bg-red-500', hasMinLen, hasUpper, hasNumber, hasSymbol };
  }
  if (score === 2) {
    return { score, labelSo: 'Dhexdhexaad', labelEn: 'Fair', barColor: 'bg-amber-500', hasMinLen, hasUpper, hasNumber, hasSymbol };
  }
  if (score === 3) {
    return { score, labelSo: 'Wanaagsan', labelEn: 'Good', barColor: 'bg-blue-500', hasMinLen, hasUpper, hasNumber, hasSymbol };
  }
  return { score, labelSo: 'Aad u Adag', labelEn: 'Strong', barColor: 'bg-emerald-500', hasMinLen, hasUpper, hasNumber, hasSymbol };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const AuthModal: React.FC = () => {
  const {
    language,
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    loginWithEmail,
    setupOwnerPassword,
    sendLoginOtp,
    loginWithOtp,
    sendSignupVerificationCode,
    verifySignupAndRegister,
    sendResetOtp,
    resetAccountPassword,
    verify2FA,
    resendOwnerVerificationCode,
    ownerPasswordConfigured,
    emailDeliveryReady,
    ownerVerificationNotice,
    pending2FAEmail,
    setPending2FAEmail,
    currentUser,
    isAuthenticated,
    registeredAccounts,
    ownerAdminEmail,
    logout,
    adminSettings,
    setActiveTab,
  } = useMarketplace();

  // Sub-views inside modal
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotStep, setForgotStep] = useState<'email' | 'reset'>('email');
  const [isOwnerPasswordSetup, setIsOwnerPasswordSetup] = useState(false);
  const [ownerSetupPw, setOwnerSetupPw] = useState('');
  const [ownerSetupConfirmPw, setOwnerSetupConfirmPw] = useState('');
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  // Login Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // OTP Login States
  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoginCode, setOtpLoginCode] = useState('');

  // Forgot Password States
  const [resetEmail, setResetEmail] = useState('');
  const [resetCodeInput, setResetCodeInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Registration Option: Buyer (personal info only) vs Company (business + verification document uploads)
  const [regRole, setRegRole] = useState<'buyer' | 'supplier'>('buyer');

  // Shared Personal / Account Fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);

  // Company-Only Steps & KYC Fields (Worldwide Optional non-universal fields)
  const [companyStep, setCompanyStep] = useState<1 | 2 | 3>(1);
  const [regCompany, setRegCompany] = useState('');
  const [regPrimaryPort, setRegPrimaryPort] = useState('International / Global Shipping (Any Port)');
  const [regTaxId, setRegTaxId] = useState('');
  const [regLicenseNo, setRegLicenseNo] = useState('');
  const [ownerPassportNo, setOwnerPassportNo] = useState('');
  const [acceptedCompanyTerms, setAcceptedCompanyTerms] = useState(true);

  // Real Uploaded Verification Documents for Company
  const [licenseDoc, setLicenseDoc] = useState<UploadedVerificationDoc | null>(null);
  const [ownerIdDoc, setOwnerIdDoc] = useState<UploadedVerificationDoc | null>(null);
  const [bankDoc, setBankDoc] = useState<UploadedVerificationDoc | null>(null);

  // 2FA & Signup Email Verification Step State
  const [adminOtpCode, setAdminOtpCode] = useState('');
  const [pendingSignupPayload, setPendingSignupPayload] = useState<RegisterAccountInput | null>(null);
  const [signupOtpCode, setSignupOtpCode] = useState('');

  // Shared Alert & Post-Registration PDF Guide State
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [registeredPortalSuccess, setRegisteredPortalSuccess] = useState<{
    role: 'buyer' | 'supplier';
    name: string;
    companyName?: string;
  } | null>(null);
  const [guideDownloaded, setGuideDownloaded] = useState(false);

  const pwStrength = useMemo(() => evaluatePasswordStrength(regPassword), [regPassword]);
  const ownerPwStrength = useMemo(() => evaluatePasswordStrength(ownerSetupPw), [ownerSetupPw]);
  const resetPwStrength = useMemo(() => evaluatePasswordStrength(newPassword), [newPassword]);

  if (!isAuthModalOpen) return null;

  const clearAlerts = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleClose = () => {
    clearAlerts();
    setIsForgotPassword(false);
    setIsOwnerPasswordSetup(false);
    setPendingSignupPayload(null);
    setSignupOtpCode('');
    setRegisteredPortalSuccess(null);
    setGuideDownloaded(false);
    setIsAuthModalOpen(false);
  };

  const handleFileUpload = (
    file: File | undefined,
    docType: UploadedVerificationDoc['docType'],
    label: string,
    setter: React.Dispatch<React.SetStateAction<UploadedVerificationDoc | null>>
  ) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage(
        language === 'so'
          ? 'Faylku wuu ka weyn yahay 10 MB. Fadlan dooro fayl ka yar.'
          : 'File exceeds 10 MB limit. Please select a smaller document.'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setter({
        id: `doc-${docType}-${Date.now()}`,
        docType,
        label,
        fileName: file.name,
        mimeType: file.type || 'application/pdf',
        sizeBytes: file.size,
        dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        uploadedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      });
      clearAlerts();
    };
    reader.readAsDataURL(file);
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    const isOwnerInput = loginEmail.trim().toLowerCase() === ownerAdminEmail.toLowerCase();
    if (!loginEmail.trim()) {
      setErrorMessage(
        language === 'so' ? 'Fadlan geli Email-kaaga.' : 'Please enter your email address.'
      );
      return;
    }

    if (isOwnerInput && !ownerPasswordConfigured) {
      setIsOwnerPasswordSetup(true);
      return;
    }

    if (!loginPassword.trim()) {
      setErrorMessage(
        language === 'so' ? 'Fadlan geli furaha sirta ah.' : 'Please enter your password.'
      );
      return;
    }

    setIsSubmittingAuth(true);
    const res = await loginWithEmail(loginEmail, loginPassword);
    setIsSubmittingAuth(false);
    if (res.needsPasswordSetup) {
      setIsOwnerPasswordSetup(true);
      setSuccessMessage(res.message);
      return;
    }
    if (!res.success && !res.requires2FA) {
      setErrorMessage(res.message);
    } else if (!res.requires2FA) {
      handleClose();
    } else {
      setAdminOtpCode('');
      setSuccessMessage(res.message);
    }
  };

  const handleOwnerSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (ownerSetupPw.length < 8) {
      setErrorMessage(
        language === 'so'
          ? 'Furaha maamulaha waa inuu ahaadaa ugu yaraan 8 xaraf.'
          : 'Owner password must be at least 8 characters.'
      );
      return;
    }
    if (ownerSetupPw !== ownerSetupConfirmPw) {
      setErrorMessage(
        language === 'so' ? 'Labada fure isma waafaqsana.' : 'Passwords do not match.'
      );
      return;
    }
    setIsSubmittingAuth(true);
    const res = await setupOwnerPassword(ownerAdminEmail, ownerSetupPw);
    setIsSubmittingAuth(false);
    if (!res.success) {
      setErrorMessage(res.message);
      return;
    }
    setIsOwnerPasswordSetup(false);
    setOwnerSetupPw('');
    setOwnerSetupConfirmPw('');
    setAdminOtpCode('');
    setSuccessMessage(res.message);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (!otpIdentifier.trim()) {
      setErrorMessage(
        language === 'so'
          ? 'Geli Email ama lambarka telefoonkaaga.'
          : 'Enter your registered email or phone number.'
      );
      return;
    }
    setIsSubmittingAuth(true);
    const res = await sendLoginOtp(otpIdentifier);
    setIsSubmittingAuth(false);
    if (res.needsPasswordSetup) {
      setLoginEmail(ownerAdminEmail);
      setIsOwnerPasswordSetup(true);
      setSuccessMessage(res.message);
      return;
    }
    if (!res.success) {
      setErrorMessage(res.message);
      return;
    }
    if (res.requires2FA) {
      setAdminOtpCode('');
      setSuccessMessage(res.message);
      return;
    }
    setOtpSent(true);
    setSuccessMessage(res.message);
  };

  const handleVerifyOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    setIsSubmittingAuth(true);
    const res = await loginWithOtp(otpIdentifier, otpLoginCode);
    setIsSubmittingAuth(false);
    if (!res.success) {
      setErrorMessage(res.message);
    } else {
      setOtpSent(false);
      setOtpLoginCode('');
      handleClose();
    }
  };

  const handle2FASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    setIsSubmittingAuth(true);
    const res = await verify2FA(adminOtpCode);
    setIsSubmittingAuth(false);
    if (!res.success) {
      setErrorMessage(res.message);
    } else {
      setAdminOtpCode('');
    }
  };

  const handleForgotEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    setIsSubmittingAuth(true);
    const res = await sendResetOtp(resetEmail);
    setIsSubmittingAuth(false);
    if (!res.success) {
      setErrorMessage(res.message);
      return;
    }
    setForgotStep('reset');
    setSuccessMessage(res.message);
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (resetCodeInput.trim().length !== 6) {
      setErrorMessage(language === 'so' ? 'Geli 6-da lambar ee xaqiijinta.' : 'Enter the 6-digit verification code.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage(
        language === 'so' ? 'Furaha cusub waa inuu ka koobnaadaa ugu yaraan 8 xaraf.' : 'New password must be at least 8 characters.'
      );
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMessage(language === 'so' ? 'Labada fure isma waafaqsana.' : 'Passwords do not match.');
      return;
    }

    setIsSubmittingAuth(true);
    const res = await resetAccountPassword(resetEmail, resetCodeInput, newPassword);
    setIsSubmittingAuth(false);
    if (!res.success) {
      setErrorMessage(res.message);
      return;
    }
    setIsForgotPassword(false);
    setForgotStep('email');
    setResetCodeInput('');
    setNewPassword('');
    setConfirmNewPassword('');
    setLoginEmail(resetEmail);
    setLoginPassword('');
    setSuccessMessage(
      language === 'so' ? 'Furaha sirta ah waa la cusbooneysiiyay! Hadda gal.' : 'Password updated! Sign in with your new password.'
    );
  };

  // BUYER SIGN UP: Personal Information Only (NO Documents) -> Sends Email Verification Code
  const handleBuyerSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();

    if (!regName.trim() || !regEmail.trim() || !regPhone.trim()) {
      setErrorMessage(
        language === 'so'
          ? 'Fadlan buuxi magacaaga, email-kaaga, iyo telefoonkaaga.'
          : 'Please enter your full name, email, and phone number.'
      );
      return;
    }
    if (regPassword.length < 6) {
      setErrorMessage(
        language === 'so'
          ? 'Furaha sirta ah waa inuu ka koobnaadaa ugu yaraan 6 xaraf.'
          : 'Password must be at least 6 characters.'
      );
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMessage(
        language === 'so' ? 'Labada fure ee sirta ah isma waafaqsana.' : 'Passwords do not match.'
      );
      return;
    }

    const payload: RegisterAccountInput = {
      name: regName,
      email: regEmail,
      password: regPassword,
      phone: regPhone,
      role: 'buyer',
      cityCountry: regCity,
      enableTwoFactor: true,
    };

    setIsSubmittingAuth(true);
    const codeRes = await sendSignupVerificationCode(regEmail);
    setIsSubmittingAuth(false);
    if (!codeRes.success) {
      setErrorMessage(codeRes.message);
      return;
    }

    setSignupOtpCode('');
    setPendingSignupPayload(payload);
    setSuccessMessage(codeRes.message);
  };

  // COMPANY SIGN UP STEP VALIDATIONS
  const handleCompanyStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim()) {
      setErrorMessage(
        language === 'so'
          ? 'Fadlan buuxi magaca wakiilka, email-ka shirkadda, iyo telefoonka.'
          : 'Please enter representative name, company email, and phone.'
      );
      return;
    }
    if (registeredAccounts.some((r) => r.user.email.toLowerCase() === regEmail.trim().toLowerCase())) {
      setErrorMessage(
        language === 'so'
          ? 'Email-kan horey ayuu u diiwaangashan yahay. Fadlan gal akoonkaaga.'
          : 'This email is already registered. Please sign in.'
      );
      return;
    }
    if (regPassword.length < 6 || regPassword !== regConfirmPassword) {
      setErrorMessage(
        language === 'so'
          ? 'Hubi in furaha sirta ah uu yahay ugu yaraan 6 xaraf oo ay iswaafaqaan.'
          : 'Ensure password is at least 6 characters and both fields match.'
      );
      return;
    }
    setCompanyStep(2);
  };

  const handleCompanyStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (!regCompany.trim() || !regCity.trim()) {
      setErrorMessage(
        language === 'so'
          ? 'Magaca shirkadda iyo magaalada/waddanka waa qasab; kuwa kale waa ikhtiyaari.'
          : 'Company name and city/country are required; regional license, tax & port fields are optional.'
      );
      return;
    }
    setCompanyStep(3);
  };

  const handleCompanyCompleteSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();

    const docs: UploadedVerificationDoc[] = [licenseDoc, ownerIdDoc, bankDoc].filter(
      (d): d is UploadedVerificationDoc => Boolean(d)
    );

    if (docs.length === 0) {
      setErrorMessage(
        language === 'so'
          ? 'Fadlan soo upload garee ugu yaraan hal dukumiinti xaqiijin ah (Diiwaangelinta Shirkadda, Aqoonsi, ama Warqad Bangi/Canshuur).'
          : 'Please upload at least one verification document (Business Registration, Owner/Director ID, or Bank/Tax proof).'
      );
      return;
    }
    if (!acceptedCompanyTerms) {
      setErrorMessage(
        language === 'so'
          ? 'Fadlan oggolow shuruudaha xaqiijinta shirkadaha & Escrow.'
          : 'Please accept the Trade Assurance & verification terms.'
      );
      return;
    }

    const payload: RegisterAccountInput = {
      name: regName,
      email: regEmail,
      password: regPassword,
      phone: regPhone,
      role: 'supplier',
      companyName: regCompany,
      cityCountry: regCity,
      primaryPort: regPrimaryPort || 'International / Global Shipping (Any Port)',
      taxNumber: regTaxId.trim() || undefined,
      licenseNumber: regLicenseNo.trim() || undefined,
      ownerNationalIdOrPassport: ownerPassportNo.trim() || undefined,
      tradeLicenseDocumentName: licenseDoc?.fileName,
      ownerIdDocumentName: ownerIdDoc?.fileName,
      bankReferenceDocumentName: bankDoc?.fileName,
      verificationDocuments: docs,
      enableTwoFactor: true,
    };

    setIsSubmittingAuth(true);
    const codeRes = await sendSignupVerificationCode(regEmail);
    setIsSubmittingAuth(false);
    if (!codeRes.success) {
      setErrorMessage(codeRes.message);
      return;
    }

    setSignupOtpCode('');
    setPendingSignupPayload(payload);
    setSuccessMessage(codeRes.message);
  };

  const handleVerifySignupCode = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (!pendingSignupPayload) return;
    if (signupOtpCode.trim().length !== 6) {
      setErrorMessage(
        language === 'so'
          ? 'Fadlan geli 6-da lambar ee loo diray email-kaaga.'
          : 'Please enter the 6-digit verification code sent to your email.'
      );
      return;
    }

    setIsSubmittingAuth(true);
    const res = await verifySignupAndRegister(pendingSignupPayload, signupOtpCode);
    setIsSubmittingAuth(false);
    if (!res.success) {
      setErrorMessage(res.message);
      return;
    }

    const savedRole = pendingSignupPayload.role;
    const savedName = pendingSignupPayload.name.trim();
    const savedCompany = pendingSignupPayload.companyName?.trim();
    setPendingSignupPayload(null);
    setSignupOtpCode('');
    setCompanyStep(1);
    setLicenseDoc(null);
    setOwnerIdDoc(null);
    setBankDoc(null);
    setGuideDownloaded(false);
    setRegisteredPortalSuccess({
      role: savedRole,
      name: savedName,
      companyName: savedCompany,
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200 grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANEL: B2B TRUST IDENTITY & QUICK ACCESS */}
        <div className="lg:col-span-5 bg-slate-900 text-white p-6 sm:p-7 flex flex-col justify-between space-y-6 border-b lg:border-b-0 lg:border-r border-slate-800">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xl font-black tracking-tight">
                <span className="text-amber-400">Suuq</span>
                <span className="text-white">Baba</span>
                <span className="text-xs text-slate-400 font-semibold ml-2">B2B Auth</span>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                {language === 'so'
                  ? 'Is-Diiwaangelinta Shirkadaha & Macaamiisha'
                  : 'Dedicated Sign Up for Buyers & Companies'}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {language === 'so'
                  ? 'Macmiilku wuxuu ku soo biiraa macluumaadkiisa gaarka ah oo keliya (dukumiinti la’aan). Shirkaduhu waxay soo upload gareeyaan dukumiintiyada xaqiijinta iyagoo toos ugu soo diraya Maamulaha Sare.'
                  : 'Buyers sign up fast with personal information only. Companies upload official verification documents straight to Owner Admin review.'}
              </p>
            </div>

            {/* Key Protection Highlights */}
            <div className="space-y-2.5 pt-2 text-xs text-slate-200">
              <div className="flex items-start gap-2.5">
                <User className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  {language === 'so'
                    ? 'Macmiilka (Buyer): Kaliya Magac, Email, Telefoon & Password — wax dukumiinti ah lama weydiiyo.'
                    : 'Buyers: Personal info only — zero document uploads required.'}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  {language === 'so'
                    ? `Shirkadaha (Companies): Waxay soo upload gareeyaan Shatiga & Aqoonsiga, waxayna toos ugu dhacaan ${ownerAdminEmail}.`
                    : `Companies: Dedicated verification document upload routed straight to ${ownerAdminEmail}.`}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Anchor className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>
                  {language === 'so'
                    ? `Akoonnada Firfircoon: ${registeredAccounts.length} xisaabood`
                    : `Active Accounts: ${registeredAccounts.length} registered profiles`}
                </span>
              </div>
            </div>
          </div>

          {/* Production Trade Security & Onboarding Guarantee */}
          <div className="pt-4 border-t border-slate-800 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              {language === 'so' ? 'Dammaanadda Diiwaangelinta' : 'Verified Onboarding Guarantee'}
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs text-slate-300 leading-relaxed">
              <div className="flex items-center gap-2 text-white font-bold">
                <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  {language === 'so'
                    ? 'Buugga Hagaha PDF ee Qeybtaada'
                    : 'Instant Role-Specific PDF Handbook'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {language === 'so'
                  ? 'Markaad is-diiwaangeliso, waxaad isla markiiba helaysaa Buugga PDF-ka ee ku baraya sida loo isticmaalo Khadka Macmiilka ama Shirkadda.'
                  : 'Upon signing up, receive an immediate step-by-step PDF manual tailored to your Buyer or Company Portal.'}
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: INTERACTIVE AUTH & ONBOARDING FLOWS */}
        <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            {/* Top Header Row */}
            <div className="flex items-center justify-between gap-3">
              {!pending2FAEmail && !isForgotPassword && !registeredPortalSuccess ? (
                <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      clearAlerts();
                      setAuthModalMode('login');
                    }}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      authModalMode !== 'register'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {language === 'so' ? 'Gal Akoonka (Login)' : 'Sign In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearAlerts();
                      setAuthModalMode('register');
                      setCompanyStep(1);
                    }}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      authModalMode === 'register'
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {language === 'so' ? 'Is-diiwaangeli (Sign Up)' : 'Sign Up'}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  {registeredPortalSuccess ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Lock className="w-4 h-4 text-amber-600" />
                  )}
                  <span>
                    {registeredPortalSuccess
                      ? language === 'so'
                        ? 'Diiwaangelintaada & Buugga PDF-ka'
                        : 'Account Ready & PDF User Guide'
                      : pending2FAEmail
                      ? language === 'so'
                        ? 'Xaqiijinta Labada Dhinac (2FA)'
                        : 'Two-Factor Authentication'
                      : language === 'so'
                      ? 'Dib-u-Dejinta Furaha Sirta ah'
                      : 'Password Recovery'}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={handleClose}
                className="hidden lg:flex p-1.5 text-slate-400 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close authentication modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Alerts */}
            {errorMessage && (
              <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-xs font-semibold flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl text-xs font-semibold flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* VIEW 0: REGISTRATION COMPLETE + ROLE PDF MANUAL */}
            {registeredPortalSuccess ? (
              <div className="py-3 space-y-5 animate-in fade-in">
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 block">
                        {registeredPortalSuccess.role === 'buyer'
                          ? language === 'so'
                            ? 'Akoonka Macmiilka Waa Diyaar'
                            : 'Buyer Account Activated'
                          : language === 'so'
                          ? 'Akoonka Shirkadda Waa Diyaar'
                          : 'Company Account Registered'}
                      </span>
                      <h3 className="text-base sm:text-lg font-black text-slate-900">
                        {language === 'so'
                          ? `Ku soo dhawoow, ${registeredPortalSuccess.companyName || registeredPortalSuccess.name}!`
                          : `Welcome aboard, ${registeredPortalSuccess.companyName || registeredPortalSuccess.name}!`}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {registeredPortalSuccess.role === 'buyer'
                      ? language === 'so'
                        ? 'Waxaad si guul leh isaga diiwaangelisay Qeybta Macaamiisha (Buyer Portal). Waxaad isla halkan ama gudaha Khadkaaga Macmiilka ka heli kartaa Buugga PDF-ka ee ku baraya sida loo isticmaalo suuqa.'
                        : 'Your Buyer Portal account is active. You can download your dedicated Buyer Operating Handbook PDF right here or anytime inside your Buyer Portal.'
                      : language === 'so'
                      ? `Dukumiintiyada shirkaddaada waa la gudbiyay (${ownerAdminEmail}). Waxaad isla halkan ama gudaha Khadkaaga Shirkadda ka heli kartaa Buugga PDF-ka ee ku baraya sida loo isticmaalo nidaamka.`
                      : `Your company verification documents have been submitted (${ownerAdminEmail}). Download your dedicated Supplier Operating Handbook PDF below or access it anytime inside your Supplier Portal.`}
                  </p>
                </div>

                {/* Tailored PDF Manual Download Card */}
                <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-4 shadow-lg">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-extrabold text-white">
                        {registeredPortalSuccess.role === 'buyer'
                          ? language === 'so'
                            ? 'Buugga Hagaha Macmiilka (Buyer Manual PDF)'
                            : 'Buyer Portal User Handbook (PDF)'
                          : language === 'so'
                          ? 'Buugga Hagaha Shirkadda (Supplier Manual PDF)'
                          : 'Supplier & Company User Handbook (PDF)'}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {registeredPortalSuccess.role === 'buyer'
                          ? language === 'so'
                            ? 'Waxaa ku jira tallaabooyinka: dalbashada jumlada, bixinta Escrow 14-maalmood, Trade Alerts, iyo gudbinta caddeymaha khilaafka.'
                            : 'Covers wholesale tiered orders, 14-day Escrow protection, category Trade Alerts, Wadaag pools, and dispute evidence.'
                          : language === 'so'
                          ? 'Waxaa ku jira tallaabooyinka: xaqiijinta dukumiintiyada, soo bandhigista alaabta & xaraashka, dirista biilasha Escrow, iyo xisaab-celinta.'
                          : 'Covers document verification status, wholesale & auction publishing, sending Escrow payment requests, SGS, and 2.5% settlement.'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      downloadUserGuidePDF({
                        language,
                        authorEmail: ownerAdminEmail,
                        role: registeredPortalSuccess.role,
                        userName: registeredPortalSuccess.companyName || registeredPortalSuccess.name,
                      });
                      setGuideDownloaded(true);
                    }}
                    className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>
                      {guideDownloaded
                        ? language === 'so'
                          ? 'Buugga PDF Waa La Soo Dejiyay — Soo Deji Mar Kale'
                          : 'Handbook Downloaded — Download Again (PDF)'
                        : registeredPortalSuccess.role === 'buyer'
                        ? language === 'so'
                          ? 'Soo Deji Buugga Macmiilka (PDF)'
                          : 'Download Buyer User Guide (PDF)'
                        : language === 'so'
                        ? 'Soo Deji Buugga Shirkadda (PDF)'
                        : 'Download Supplier User Guide (PDF)'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const targetTab = registeredPortalSuccess.role === 'buyer' ? 'buyer-portal' : 'supplier-portal';
                    handleClose();
                    setActiveTab(targetTab);
                  }}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {registeredPortalSuccess.role === 'buyer'
                      ? language === 'so'
                        ? 'Fur Khadkaaga Macmiilka (Buyer Portal)'
                        : 'Open My Buyer Portal'
                      : language === 'so'
                      ? 'Fur Khadkaaga Shirkadda (Supplier Portal)'
                      : 'Open My Supplier Portal'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : pendingSignupPayload ? (
              <form onSubmit={handleVerifySignupCode} className="space-y-4">
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-center">
                  <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                    <Mail className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {language === 'so' ? 'Xaqiiji Email-kaaga (Sign Up Code)' : 'Verify Your Email Address'}
                  </h4>
                  <p className="text-xs text-slate-600">
                    {language === 'so'
                      ? 'Waxaan koodh 6-god ah oo xaqiijin ah u dirnay email-kaaga:'
                      : 'We sent a single-use 6-digit verification code to:'}
                  </p>
                  <span className="font-mono font-bold text-emerald-900 text-xs inline-block bg-emerald-200/70 py-1 px-2.5 rounded-lg">
                    {pendingSignupPayload.email}
                  </span>
                  <p className="text-[10px] text-slate-500">
                    {language === 'so'
                      ? 'Amni ahaan, koodhka laguma soo bandhigo shaashadda. Fadlan ka eeg inbox-kaaga.'
                      : 'For security, verification codes are sent strictly to your email inbox.'}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block text-center">
                    {language === 'so' ? 'Geli 6-da Lambar ee Email-kaaga' : 'Enter 6-Digit Email Verification Code'}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    autoFocus
                    placeholder="••••••"
                    value={signupOtpCode}
                    onChange={(e) => setSignupOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full text-center tracking-[0.45em] font-mono text-xl py-3 border border-slate-300 rounded-xl focus:outline-none focus:border-emerald-600 font-black text-slate-900 bg-slate-50 tabular-nums"
                  />
                  <div className="flex items-center justify-center pt-1">
                    <button
                      type="button"
                      disabled={isSubmittingAuth}
                      onClick={async () => {
                        clearAlerts();
                        setIsSubmittingAuth(true);
                        const res = await sendSignupVerificationCode(pendingSignupPayload.email);
                        setIsSubmittingAuth(false);
                        if (res.success) {
                          setSignupOtpCode('');
                          setSuccessMessage(res.message);
                        } else {
                          setErrorMessage(res.message);
                        }
                      }}
                      className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{language === 'so' ? 'Dir Lambar Xaqiijin Cusub' : 'Resend Verification Code'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      clearAlerts();
                      setPendingSignupPayload(null);
                      setSignupOtpCode('');
                    }}
                    className="w-1/2 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                  >
                    {language === 'so' ? 'Ka Noqo' : 'Back'}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingAuth}
                    className="w-1/2 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{language === 'so' ? 'Xaqiiji & Dhammeystir' : 'Verify & Complete'}</span>
                  </button>
                </div>
              </form>
            ) : pending2FAEmail ? (
              <form onSubmit={handle2FASubmit} className="space-y-4">
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-center">
                  <div className="w-11 h-11 rounded-full bg-amber-100 text-amber-700 mx-auto flex items-center justify-center">
                    <Fingerprint className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {pending2FAEmail.toLowerCase() === ownerAdminEmail.toLowerCase()
                      ? language === 'so'
                        ? 'Xaqiijinta Gelitaanka Maamulaha Sare'
                        : 'Owner Verification Code Required'
                      : language === 'so'
                      ? 'Xaqiijinta Koodhka Email-ka (2FA)'
                      : 'Email Verification Code Required'}
                  </h4>
                  <p className="text-xs text-slate-600">
                    {language === 'so'
                      ? 'Lambar xaqiijin cusub oo 6-god ah ayaan u dirnay email-kaaga:'
                      : 'A fresh single-use 6-digit verification code was sent to:'}
                  </p>
                  <span className="font-mono font-bold text-amber-900 text-xs inline-block bg-amber-200/70 py-1 px-2.5 rounded-lg">
                    {pending2FAEmail}
                  </span>

                  {ownerVerificationNotice && (
                    <div className="mt-2 p-3 bg-white border border-emerald-300 rounded-xl text-left text-[11px] space-y-1">
                      <div className="flex items-center justify-between text-slate-600">
                        <span className="font-bold text-emerald-700 flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5" />
                          <span>
                            {language === 'so'
                              ? 'Toos ayaa loogu diray email-kaaga oo keliya ✓'
                              : 'Sent exclusively to your email inbox ✓'}
                          </span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          {ownerVerificationNotice.sentAt} · 5m TTL
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500">
                        {language === 'so'
                          ? 'Amni ahaan, koodhka laguma soo bandhigo shaashadda. Fadlan ka eeg inbox-kaaga.'
                          : 'For security, codes are never displayed on screen. Check your email inbox.'}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block text-center">
                    {language === 'so' ? 'Geli 6-da Lambar ee Xaqiijinta' : 'Enter 6-Digit Verification Code'}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    autoFocus
                    placeholder="••••••"
                    value={adminOtpCode}
                    onChange={(e) => setAdminOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full text-center tracking-[0.45em] font-mono text-xl py-3 border border-slate-300 rounded-xl focus:outline-none focus:border-amber-500 font-black text-slate-900 bg-slate-50 tabular-nums"
                  />
                  <div className="flex items-center justify-center pt-1">
                    <button
                      type="button"
                      disabled={isSubmittingAuth}
                      onClick={async () => {
                        clearAlerts();
                        setIsSubmittingAuth(true);
                        const res = await resendOwnerVerificationCode('login', pending2FAEmail);
                        setIsSubmittingAuth(false);
                        if (res.success) {
                          setAdminOtpCode('');
                          setSuccessMessage(res.message);
                        } else {
                          setErrorMessage(res.message);
                        }
                      }}
                      className="text-[11px] font-bold text-amber-700 hover:text-amber-800 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{language === 'so' ? 'Dir Lambar Xaqiijin Cusub' : 'Send New Verification Code'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      clearAlerts();
                      setPending2FAEmail(null);
                    }}
                    className="w-1/2 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                  >
                    {language === 'so' ? 'Ka Noqo' : 'Back'}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingAuth}
                    className="w-1/2 py-2.5 text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{language === 'so' ? 'Xaqiiji & Gal' : 'Verify & Sign In'}</span>
                  </button>
                </div>
              </form>
            ) : isOwnerPasswordSetup ? (
              <form onSubmit={handleOwnerSetupSubmit} className="space-y-4 text-xs">
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                  <div className="font-bold text-amber-950 flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 text-amber-600" />
                    <span>
                      {language === 'so'
                        ? 'Sameyso Furahaaga Gaarka ah ee Maamulaha'
                        : 'Create Your Personal Owner Password'}
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-900">
                    {language === 'so'
                      ? `Dejiso password aad adigu ku gasho akoonka ${ownerAdminEmail}. Markasta oo aad soo gasho waxaa toos loogu diri doonaa Gmail-kaaga lambar xaqiijin cusub.`
                      : `Set your personal password for ${ownerAdminEmail}. A fresh verification code will be emailed strictly to your Gmail on every login.`}
                  </p>
                </div>

                {!emailDeliveryReady && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-[11px] text-red-800 space-y-1">
                    <div className="font-bold">
                      {language === 'so'
                        ? 'Fiiro Gaar ah: Dirista Gmail weli ma firfircoona'
                        : 'Action Required: Gmail Delivery Not Yet Configured'}
                    </div>
                    <p>
                      {language === 'so'
                        ? 'Si koodhadhka loogu diro Gmail-kaaga oo keliya (iyadoo aan shaashadda laga arki karin), ku dar GMAIL_APP_PASSWORD ama RESEND_API_KEY qeybta Secrets ee server-ka.'
                        : 'To send verification codes exclusively to your Gmail inbox, add GMAIL_APP_PASSWORD or RESEND_API_KEY in Server Secrets.'}
                    </p>
                  </div>
                )}

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {language === 'so' ? 'Furahaaga Cusub (Ugu yaraan 8 xaraf) *' : 'Personal Password (Min 8 chars) *'}
                  </label>
                  <div className="relative">
                    <input
                      type={showLoginPw ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={ownerSetupPw}
                      onChange={(e) => setOwnerSetupPw(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-3 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPw(!showLoginPw)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showLoginPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {ownerSetupPw && (
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="flex-1 grid grid-cols-4 gap-1 h-1.5">
                        {[1, 2, 3, 4].map((idx) => (
                          <div
                            key={idx}
                            className={`rounded-full ${idx <= ownerPwStrength.score ? ownerPwStrength.barColor : 'bg-slate-200'}`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-bold text-slate-600">
                        {language === 'so' ? ownerPwStrength.labelSo : ownerPwStrength.labelEn}
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {language === 'so' ? 'Ku Celi Furaha *' : 'Confirm Password *'}
                  </label>
                  <input
                    type={showLoginPw ? 'text' : 'password'}
                    required
                    value={ownerSetupConfirmPw}
                    onChange={(e) => setOwnerSetupConfirmPw(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      clearAlerts();
                      setIsOwnerPasswordSetup(false);
                    }}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    {language === 'so' ? 'Dib u Noqo' : 'Back'}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingAuth}
                    className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {language === 'so'
                        ? 'Keydi Furaha & Dir Code-ka Xaqiijinta'
                        : 'Save Password & Send Verification Code'}
                    </span>
                  </button>
                </div>
              </form>
            ) : isForgotPassword ? (
              /* VIEW 2: FORGOT PASSWORD RECOVERY */
              <div className="space-y-4 text-xs">
                {forgotStep === 'email' ? (
                  <form onSubmit={handleForgotEmailSubmit} className="space-y-4">
                    <p className="text-slate-600 leading-relaxed">
                      {language === 'so'
                        ? 'Geli email-ka akoonkaaga si aan kuugu soo dirno lambar xaqiijin cusub oo aad furahaaga ku beddesho.'
                        : 'Enter your registered email address and we will issue a fresh 6-digit recovery verification code.'}
                    </p>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1.5">Email</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          required
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          clearAlerts();
                          setIsForgotPassword(false);
                        }}
                        className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                      >
                        {language === 'so' ? 'Ku Noqo Login' : 'Back to Sign In'}
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmittingAuth}
                        className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                        <span>{language === 'so' ? 'Dir Lambarka Dib-u-Dejinta' : 'Send Recovery Code'}</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleResetPasswordSubmit} className="space-y-3.5">
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-[11px] text-emerald-800 font-semibold">
                      <Mail className="w-4 h-4 shrink-0" />
                      <span>
                        {language === 'so'
                          ? `Hubi email-kaaga (${resetEmail}) koodhka 6-da lambar ee dib-u-dejinta.`
                          : `Check your email inbox (${resetEmail}) for your 6-digit recovery code.`}
                      </span>
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        {language === 'so' ? '6-da Lambar ee Xaqiijinta' : '6-Digit Recovery Code'}
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        required
                        value={resetCodeInput}
                        onChange={(e) => setResetCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="••••••"
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 tracking-widest focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        {language === 'so' ? 'Furaha Cusub (Min 8 xaraf)' : 'New Password (Min 8 chars)'}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                      />
                      {newPassword && (
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="flex-1 grid grid-cols-4 gap-1 h-1.5">
                            {[1, 2, 3, 4].map((idx) => (
                              <div
                                key={idx}
                                className={`rounded-full ${
                                  idx <= resetPwStrength.score ? resetPwStrength.barColor : 'bg-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[11px] font-semibold text-slate-600">
                            {language === 'so' ? resetPwStrength.labelSo : resetPwStrength.labelEn}
                          </span>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        {language === 'so' ? 'Ku Celi Furaha Cusub' : 'Confirm New Password'}
                      </label>
                      <input
                        type="password"
                        required
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmittingAuth}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl cursor-pointer disabled:opacity-60"
                    >
                      {language === 'so' ? 'Keydi Furaha Cusub' : 'Update Password'}
                    </button>
                  </form>
                )}
              </div>
            ) : authModalMode !== 'register' ? (
              /* VIEW 3: SIGN IN (PASSWORD OR PASSWORDLESS OTP) */
              <div className="space-y-4 text-xs">
                <div className="flex items-center gap-4 border-b border-slate-200 pb-2 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      clearAlerts();
                      setLoginMethod('password');
                    }}
                    className={`pb-1 border-b-2 transition-colors cursor-pointer ${
                      loginMethod === 'password'
                        ? 'border-amber-500 text-slate-900 font-bold'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {language === 'so' ? 'Email & Furaha Sirta ah' : 'Email & Password'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearAlerts();
                      setLoginMethod('otp');
                    }}
                    className={`pb-1 border-b-2 transition-colors flex items-center gap-1 cursor-pointer ${
                      loginMethod === 'otp'
                        ? 'border-amber-500 text-slate-900 font-bold'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>{language === 'so' ? 'Galitaanka OTP (Lambar Xaqiijin)' : 'Verification Code Login'}</span>
                  </button>
                </div>

                {loginMethod === 'password' ? (
                  <form onSubmit={handlePasswordLogin} className="space-y-3.5">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1.5">
                        {language === 'so' ? 'Email-ka Akoonkaaga' : 'Account Email'}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="email"
                          required
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      {loginEmail.trim().toLowerCase() === ownerAdminEmail.toLowerCase() && !emailDeliveryReady && (
                        <div className="mt-2 p-2.5 bg-red-50 border border-red-200 rounded-xl text-[11px] text-red-800">
                          <strong>
                            {language === 'so'
                              ? 'Dirista Gmail weli ma shidna:'
                              : 'Gmail Delivery Not Configured:'}
                          </strong>{' '}
                          {language === 'so'
                            ? 'Ku dar GMAIL_APP_PASSWORD (ama RESEND_API_KEY) qeybta Secrets si koodhka toos loogu diro Gmail-kaaga.'
                            : 'Add GMAIL_APP_PASSWORD (or RESEND_API_KEY) in Secrets so login codes send directly to Gmail.'}
                        </div>
                      )}
                      {loginEmail.trim().toLowerCase() === ownerAdminEmail.toLowerCase() && !ownerPasswordConfigured && (
                        <div className="mt-2 p-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-amber-950 font-semibold">
                            {language === 'so'
                              ? 'Maamulaha Sare: Sameyso furahaaga gaarka ah.'
                              : 'Owner setup: Create your personal login password.'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              clearAlerts();
                              setIsOwnerPasswordSetup(true);
                            }}
                            className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg shrink-0 cursor-pointer"
                          >
                            {language === 'so' ? 'Sameyso Password' : 'Set Password'}
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="font-bold text-slate-700">
                          {language === 'so' ? 'Furaha Sirta ah (Password)' : 'Password'}
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            clearAlerts();
                            setResetEmail(loginEmail);
                            setIsForgotPassword(true);
                            setForgotStep('email');
                          }}
                          className="text-amber-700 hover:underline font-semibold cursor-pointer"
                        >
                          {language === 'so' ? 'Furaha Ma Illowday?' : 'Forgot Password?'}
                        </button>
                      </div>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type={showLoginPw ? 'text' : 'password'}
                          required={loginEmail.trim().toLowerCase() !== ownerAdminEmail.toLowerCase() || ownerPasswordConfigured}
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPw(!showLoginPw)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                          aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                        >
                          {showLoginPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-0.5">
                      <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                        />
                        <span>{language === 'so' ? 'I xasuuso qalabkan' : 'Keep me signed in'}</span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingAuth}
                      className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <span>{language === 'so' ? 'Gal Akoonkaaga' : 'Sign In Securely'}</span>
                      <ArrowRight className="w-4 h-4 text-amber-400" />
                    </button>
                  </form>
                ) : (
                  <form onSubmit={otpSent ? handleVerifyOtpLogin : handleSendOtp} className="space-y-3.5">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1.5">
                        {language === 'so' ? 'Email ama Telefoon' : 'Registered Email or Phone'}
                      </label>
                      <input
                        type="text"
                        required
                        value={otpIdentifier}
                        onChange={(e) => setOtpIdentifier(e.target.value)}
                        placeholder="name@company.com / +252..."
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    {otpSent && (
                      <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-[11px] text-emerald-800 font-semibold">
                        <Mail className="w-4 h-4 shrink-0" />
                        <span>
                          {language === 'so'
                            ? 'Koodhka xaqiijinta waxaa loo diray email-kaaga. Fadlan ka hubi inbox-kaaga.'
                            : 'Verification code dispatched to your email inbox. Never displayed on screen.'}
                        </span>
                      </div>
                    )}

                    {otpSent && (
                      <div>
                        <label className="font-bold text-slate-700 block mb-1.5">
                          {language === 'so' ? 'Geli 6-da Lambar ee OTP' : 'Enter 6-Digit Verification OTP'}
                        </label>
                        <input
                          type="text"
                          maxLength={6}
                          required
                          autoFocus
                          value={otpLoginCode}
                          onChange={(e) => setOtpLoginCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder="••••••"
                          className="w-full text-center tracking-[0.4em] font-mono text-lg py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-black text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmittingAuth}
                      className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <span>
                        {otpSent
                          ? language === 'so'
                            ? 'Xaqiiji OTP & Gal'
                            : 'Verify OTP & Sign In'
                          : language === 'so'
                          ? 'Dir Lambarka Xaqiijinta Cusub'
                          : 'Send Fresh 6-Digit Code'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            ) : (
              /* VIEW 4: SIGN UP — DISTINCT OPTIONS FOR BUYER (PERSONAL ONLY) VS COMPANY (UPLOAD DOCS) */
              <div className="space-y-4 text-xs">
                {/* Explicit Option Switcher */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    {language === 'so' ? 'Dooro Option-kaaga Is-diiwaangelinta:' : 'Select Your Sign Up Option:'}
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        clearAlerts();
                        setRegRole('buyer');
                      }}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        regRole === 'buyer'
                          ? 'border-emerald-600 bg-emerald-50/80 text-slate-900'
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5 text-slate-900">
                        <User className="w-4 h-4 text-emerald-600" />
                        <span>{language === 'so' ? 'Macmiil (Buyer)' : 'Buyer (Personal)'}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {language === 'so'
                          ? 'Macluumaad shaqsiyadeed oo keliya (Dukumiinti la’aan)'
                          : 'Personal info only — zero documents required'}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        clearAlerts();
                        setRegRole('supplier');
                        setCompanyStep(1);
                      }}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        regRole === 'supplier'
                          ? 'border-amber-500 bg-amber-50/80 text-slate-900'
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5 text-slate-900">
                        <Building2 className="w-4 h-4 text-amber-600" />
                        <span>{language === 'so' ? 'Shirkad (Company)' : 'Company / Supplier'}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {language === 'so'
                          ? 'Soo upload garee dukumiintiyada xaqiijinta'
                          : 'Upload trade verification documents to Owner'}
                      </p>
                    </button>
                  </div>
                </div>

                {/* OPTION A: BUYER SIGN UP (PERSONAL INFO ONLY — NO DOCUMENTS) */}
                {regRole === 'buyer' ? (
                  <form onSubmit={handleBuyerSignUp} className="space-y-3">
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-950 text-[11px] font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        {language === 'so'
                          ? 'Macmiil ahaan lagaa ma rabo wax dukumiinti ah — kaliya buuxi macluumaadkaaga gaarka ah si aad u iibsato.'
                          : 'No documents or licenses are required for buyers. Simply fill your personal details below.'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          {language === 'so' ? 'Magacaaga oo Buuxa *' : 'Full Name *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Axmed Maxamed Warsame"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          {language === 'so' ? 'Telefoonka / WhatsApp *' : 'Phone Number *'}
                        </label>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            required
                            value={regPhone}
                            onChange={(e) => setRegPhone(e.target.value)}
                            placeholder="+252 61 500 0000"
                            className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-emerald-500 tabular-nums"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          {language === 'so' ? 'Email-kaaga *' : 'Email Address *'}
                        </label>
                        <input
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="magacaaga@gmail.com"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          {language === 'so' ? 'Magaaladaada' : 'City'}
                        </label>
                        <input
                          type="text"
                          value={regCity}
                          onChange={(e) => setRegCity(e.target.value)}
                          placeholder="Muqdisho / Hargeysa / Boosaaso"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          {language === 'so' ? 'Furaha Sirta ah *' : 'Password *'}
                        </label>
                        <div className="relative">
                          <input
                            type={showRegPw ? 'text' : 'password'}
                            required
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full pl-3 pr-9 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-emerald-500"
                          />
                          <button
                            type="button"
                            onClick={() => setShowRegPw(!showRegPw)}
                            className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                            aria-label="Toggle password visibility"
                          >
                            {showRegPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          {language === 'so' ? 'Xaqiiji Furaha *' : 'Confirm Password *'}
                        </label>
                        <input
                          type={showRegPw ? 'text' : 'password'}
                          required
                          value={regConfirmPassword}
                          onChange={(e) => setRegConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className={`w-full px-3 py-2 bg-slate-50 border rounded-xl text-slate-900 focus:outline-none ${
                            regConfirmPassword && regConfirmPassword !== regPassword
                              ? 'border-red-400'
                              : 'border-slate-300 focus:border-emerald-500'
                          }`}
                        />
                      </div>
                    </div>

                    {regPassword && (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 grid grid-cols-4 gap-1 h-1.5">
                          {[1, 2, 3, 4].map((idx) => (
                            <div
                              key={idx}
                              className={`rounded-full ${idx <= pwStrength.score ? pwStrength.barColor : 'bg-slate-200'}`}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] font-bold text-slate-600">
                          {language === 'so' ? pwStrength.labelSo : pwStrength.labelEn}
                        </span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmittingAuth}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <span>{language === 'so' ? 'Dir Koodhka Email-ka & Fur Akoonka' : 'Verify Email & Create Account'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  /* OPTION B: COMPANY SIGN UP (3 STEPS + VERIFICATION DOCUMENT UPLOADS TO ADMIN) */
                  <div className="space-y-3.5">
                    {/* 3-Step Indicator */}
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { num: 1, label: language === 'so' ? '1. Wakiilka & Login' : '1. Account' },
                        { num: 2, label: language === 'so' ? '2. Xogta Shirkadda' : '2. Company Info' },
                        { num: 3, label: language === 'so' ? '3. Upload Dukumiinti' : '3. Upload Docs' },
                      ].map((s) => (
                        <div
                          key={s.num}
                          className={`py-1.5 px-2 rounded-lg border text-center font-bold text-[11px] transition-colors ${
                            companyStep === s.num
                              ? 'bg-slate-900 text-white border-slate-900'
                              : companyStep > s.num
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-slate-50 text-slate-500 border-slate-200'
                          }`}
                        >
                          {s.label}
                        </div>
                      ))}
                    </div>

                    {companyStep === 1 && (
                      <form onSubmit={handleCompanyStep1} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">
                              {language === 'so' ? 'Magaca Wakiilka / Milkiilaha *' : 'Representative Full Name *'}
                            </label>
                            <input
                              type="text"
                              required
                              value={regName}
                              onChange={(e) => setRegName(e.target.value)}
                              placeholder="Eng. Cabdullaahi Xasan"
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">
                              {language === 'so' ? 'Telefoonka Shirkadda *' : 'Company Phone *'}
                            </label>
                            <input
                              type="text"
                              required
                              value={regPhone}
                              onChange={(e) => setRegPhone(e.target.value)}
                              placeholder="+971 50 ... / +252 61 ..."
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500 tabular-nums"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 block mb-1">
                            {language === 'so' ? 'Email-ka Shirkadda *' : 'Corporate Email *'}
                          </label>
                          <input
                            type="email"
                            required
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            placeholder="export@yourcompany.com"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">
                              {language === 'so' ? 'Furaha Sirta ah *' : 'Password *'}
                            </label>
                            <div className="relative">
                              <input
                                type={showRegPw ? 'text' : 'password'}
                                required
                                value={regPassword}
                                onChange={(e) => setRegPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full pl-3 pr-9 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                              />
                              <button
                                type="button"
                                onClick={() => setShowRegPw(!showRegPw)}
                                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                              >
                                {showRegPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">
                              {language === 'so' ? 'Xaqiiji Furaha *' : 'Confirm Password *'}
                            </label>
                            <input
                              type={showRegPw ? 'text' : 'password'}
                              required
                              value={regConfirmPassword}
                              onChange={(e) => setRegConfirmPassword(e.target.value)}
                              placeholder="••••••••"
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>{language === 'so' ? 'Xiga: Xogta Shirkadda' : 'Next: Company Legal Info'}</span>
                          <ArrowRight className="w-4 h-4 text-amber-400" />
                        </button>
                      </form>
                    )}

                    {companyStep === 2 && (
                      <form onSubmit={handleCompanyStep2} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">
                              {language === 'so' ? 'Magaca Shirkadda *' : 'Registered Company Name *'}
                            </label>
                            <input
                              type="text"
                              required
                              value={regCompany}
                              onChange={(e) => setRegCompany(e.target.value)}
                              placeholder="Al-Noor Export Manufacturing LLC"
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">
                              {language === 'so' ? 'Magaalada & Waddanka *' : 'City & Country *'}
                            </label>
                            <input
                              type="text"
                              required
                              value={regCity}
                              onChange={(e) => setRegCity(e.target.value)}
                              placeholder="Dubai, UAE / Guangzhou, China"
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">
                              {language === 'so' ? 'Lambarka Diiwaanka Ganacsiga (Ikhtiyaari)' : 'Trade License / Reg No (Optional)'}
                            </label>
                            <input
                              type="text"
                              value={regLicenseNo}
                              onChange={(e) => setRegLicenseNo(e.target.value)}
                              placeholder="Optional international registry ID"
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-mono focus:outline-none focus:border-amber-500"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">
                              {language === 'so' ? 'Aqoonsiga Milkiilaha / Baasaboor (Ikhtiyaari)' : 'Owner ID / Passport No (Optional)'}
                            </label>
                            <input
                              type="text"
                              value={ownerPassportNo}
                              onChange={(e) => setOwnerPassportNo(e.target.value)}
                              placeholder="Optional director ID"
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-mono focus:outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">
                              {language === 'so' ? 'Goobta / Dekedda Dhoofinta (Ikhtiyaari)' : 'Shipping Destination / Port (Optional)'}
                            </label>
                            <select
                              value={regPrimaryPort}
                              onChange={(e) => setRegPrimaryPort(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:outline-none focus:border-amber-500"
                            >
                              <option value="International / Global Shipping (Any Port)">
                                {language === 'so' ? 'Caalamka oo Dhan (Any Global Port)' : 'International / Global Shipping (Any Port)'}
                              </option>
                              {PORTS.map((port) => (
                                <option key={port} value={port}>
                                  {port}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">
                              {language === 'so' ? 'Lambarka Canshuurta TIN/VAT (Ikhtiyaari)' : 'Tax ID / VAT / EIN (Optional)'}
                            </label>
                            <input
                              type="text"
                              value={regTaxId}
                              onChange={(e) => setRegTaxId(e.target.value)}
                              placeholder="Optional if exempt in your country"
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-mono focus:outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setCompanyStep(1)}
                            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>{language === 'so' ? 'Dib' : 'Back'}</span>
                          </button>
                          <button
                            type="submit"
                            className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>{language === 'so' ? 'Xiga: Soo Upload Garee Dukumiintiyada' : 'Next: Upload Verification Docs'}</span>
                            <ArrowRight className="w-4 h-4 text-amber-400" />
                          </button>
                        </div>
                      </form>
                    )}

                    {companyStep === 3 && (
                      <form onSubmit={handleCompanyCompleteSignUp} className="space-y-3">
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-950 flex items-start gap-2">
                          <FileCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <strong className="font-bold block">
                              {language === 'so'
                                ? `U Dir Dukumiintiga Xaqiijinta Maamulaha (${ownerAdminEmail})`
                                : `Submit Verification Document to Owner (${ownerAdminEmail})`}
                            </strong>
                            <span className="text-amber-900">
                              {language === 'so'
                                ? 'Soo upload garee ugu yaraan hal dukumiinti oo dalkaaga laga isticmaalo (Diiwaanka Shirkadda, Aqoonsi, ama Warqad Bangi/Canshuur). Kuwa aan dalkaaga laga isticmaalin waa ikhtiyaari.'
                                : 'Upload at least 1 official verification document available in your country (Company Registration, Director ID, or Bank/Tax proof). Region-specific files are optional.'}
                            </span>
                          </div>
                        </div>

                        {/* Upload Slot 1: Commercial License / Company Registration */}
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-800">
                              1. {language === 'so' ? 'Diiwaangelinta / Shatiga Shirkadda (Ikhtiyaari haddii aad mid kale keento)' : 'Company Registration / Trade License (Optional if submitting another proof)'}
                            </span>
                            <label className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[11px] flex items-center gap-1.5 cursor-pointer shrink-0">
                              <Upload className="w-3.5 h-3.5 text-amber-400" />
                              <span>{licenseDoc ? (language === 'so' ? 'Beddel Faylka' : 'Replace') : (language === 'so' ? 'Soo Upload Garee' : 'Upload File')}</span>
                              <input
                                type="file"
                                accept=".pdf,image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleFileUpload(e.target.files?.[0], 'trade_license', 'Shatiga Ganacsiga', setLicenseDoc)
                                }
                              />
                            </label>
                          </div>
                          {licenseDoc && (
                            <div className="mt-2 p-2 bg-white border border-emerald-200 rounded-lg flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                {licenseDoc.mimeType.startsWith('image/') && licenseDoc.dataUrl ? (
                                  <img
                                    src={licenseDoc.dataUrl}
                                    alt={licenseDoc.fileName}
                                    className="w-8 h-8 rounded object-cover border border-slate-200 shrink-0"
                                  />
                                ) : (
                                  <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                                )}
                                <div className="min-w-0">
                                  <div className="font-semibold text-slate-900 truncate text-[11px]">{licenseDoc.fileName}</div>
                                  <div className="text-[10px] text-slate-500">{formatBytes(licenseDoc.sizeBytes)} · Uploaded</div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setLicenseDoc(null)}
                                className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                                aria-label="Remove license document"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Upload Slot 2: Owner / Director Passport or ID (Optional) */}
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-800">
                              2. {language === 'so' ? 'Aqoonsiga Milkiilaha / Wakiilka (Ikhtiyaari)' : 'Owner / Director ID or Passport (Optional)'}
                            </span>
                            <label className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[11px] flex items-center gap-1.5 cursor-pointer shrink-0">
                              <Upload className="w-3.5 h-3.5 text-amber-400" />
                              <span>{ownerIdDoc ? (language === 'so' ? 'Beddel Faylka' : 'Replace') : (language === 'so' ? 'Soo Upload Garee' : 'Upload File')}</span>
                              <input
                                type="file"
                                accept=".pdf,image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleFileUpload(e.target.files?.[0], 'owner_id', 'Aqoonsiga Milkiilaha', setOwnerIdDoc)
                                }
                              />
                            </label>
                          </div>
                          {ownerIdDoc && (
                            <div className="mt-2 p-2 bg-white border border-emerald-200 rounded-lg flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                {ownerIdDoc.mimeType.startsWith('image/') && ownerIdDoc.dataUrl ? (
                                  <img
                                    src={ownerIdDoc.dataUrl}
                                    alt={ownerIdDoc.fileName}
                                    className="w-8 h-8 rounded object-cover border border-slate-200 shrink-0"
                                  />
                                ) : (
                                  <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                                )}
                                <div className="min-w-0">
                                  <div className="font-semibold text-slate-900 truncate text-[11px]">{ownerIdDoc.fileName}</div>
                                  <div className="text-[10px] text-slate-500">{formatBytes(ownerIdDoc.sizeBytes)} · Uploaded</div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setOwnerIdDoc(null)}
                                className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                                aria-label="Remove owner ID document"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Upload Slot 3: Bank Reference / SGS (Optional) */}
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-700">
                              3. {language === 'so' ? 'Warqadda Bangiga / Tayada (Ikhtiyaari)' : 'Bank Reference / SGS Cert (Optional)'}
                            </span>
                            <label className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold rounded-lg text-[11px] flex items-center gap-1.5 cursor-pointer shrink-0">
                              <Upload className="w-3.5 h-3.5 text-slate-600" />
                              <span>{bankDoc ? (language === 'so' ? 'Beddel' : 'Replace') : (language === 'so' ? 'Soo Gali' : 'Upload')}</span>
                              <input
                                type="file"
                                accept=".pdf,image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleFileUpload(e.target.files?.[0], 'bank_reference', 'Warqadda Bangiga', setBankDoc)
                                }
                              />
                            </label>
                          </div>
                          {bankDoc && (
                            <div className="mt-2 p-2 bg-white border border-slate-200 rounded-lg flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-800 truncate text-[11px]">{bankDoc.fileName}</span>
                              <button
                                type="button"
                                onClick={() => setBankDoc(null)}
                                className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        <label className="flex items-start gap-2 text-[11px] text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={acceptedCompanyTerms}
                            onChange={(e) => setAcceptedCompanyTerms(e.target.checked)}
                            className="mt-0.5 rounded border-slate-300 text-amber-600"
                          />
                          <span>
                            {language === 'so'
                              ? `Waxaan xaqiijinayaa in dukumiintiyadani sax yihiin waxaana oggolaaday khidmadda ${adminSettings.platformFeePercent}% ee Escrow Trade Assurance.`
                              : `I certify these verification documents are authentic and accept the ${adminSettings.platformFeePercent}% Trade Assurance service fee.`}
                          </span>
                        </label>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setCompanyStep(2)}
                            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                          >
                            {language === 'so' ? 'Dib u Noqo' : 'Back'}
                          </button>
                          <button
                            type="submit"
                            className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            <span>
                              {language === 'so'
                                ? 'U Dir Dukumiintiyada & Diiwaangeli Shirkadda'
                                : 'Submit Verification Docs & Register Company'}
                            </span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Security Footer */}
          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-semibold text-slate-600">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>256-bit TLS 1.3 · Verification Inbox: {ownerAdminEmail}</span>
            </div>
            {isAuthenticated && currentUser && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  handleClose();
                }}
                className="text-red-600 hover:underline font-bold cursor-pointer"
              >
                {language === 'so' ? `Ka Bax (${currentUser.name.split(' ')[0]})` : `Sign Out (${currentUser.name.split(' ')[0]})`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
