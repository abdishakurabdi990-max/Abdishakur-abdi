import jsPDF from 'jspdf';

export interface UserGuideOptions {
  language?: 'so' | 'en';
  authorEmail?: string;
  role?: 'all' | 'buyer' | 'supplier' | 'admin';
  userName?: string;
}

export const downloadUserGuidePDF = (options: UserGuideOptions = {}) => {
  const language = options.language || 'en';
  const authorEmail = options.authorEmail || 'abdishakurabdi990@gmail.com';
  const role = options.role || 'all';
  const userName = options.userName || '';

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // Helper for adding page footer
  const addFooter = (pageNum: number, totalPages: number) => {
    doc.setFillColor(248, 250, 252);
    doc.rect(0, pageHeight - 12, pageWidth, 12, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.line(0, pageHeight - 12, pageWidth, pageHeight - 12);

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(
      language === 'so'
        ? `SuuqBaba B2B Platform · Hagaha Isticmaalka & Shuruucda Rasmiga ah · Maamule: ${authorEmail}`
        : `SuuqBaba B2B Platform · Official User & Operating Manual · Platform Owner: ${authorEmail}`,
      margin,
      pageHeight - 5
    );

    doc.setFont('helvetica', 'bold');
    doc.text(
      language === 'so' ? `Bogga ${pageNum} ee ${totalPages}` : `Page ${pageNum} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 5,
      { align: 'right' }
    );
  };

  // Helper for drawing a header block
  const drawPageHeader = (title: string, subtitle: string, badgeText: string) => {
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, pageWidth, 26, 'F');

    doc.setFillColor(245, 158, 11); // amber-500 stripe
    doc.rect(0, 26, pageWidth, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(245, 158, 11);
    doc.text('SUUQBABA', margin, 12);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(255, 255, 255);
    doc.text(subtitle, margin + 35, 12);

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(title, pageWidth - margin, 12, { align: 'right' });

    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(203, 213, 225);
    doc.text(badgeText, pageWidth - margin, 20, { align: 'right' });
  };

  // If a specific role guide is requested (buyer / supplier / admin), build a focused 2-page handbook for that portal
  if (role === 'buyer') {
    drawPageHeader(
      language === 'so' ? 'HAGAHA MACMIILKA (BUYER GUIDE)' : 'BUYER PORTAL HANDBOOK',
      language === 'so' ? 'SIDA LOO ISTICMAALO KHADKA MACMIILKA' : 'HOW TO USE YOUR BUYER ACCOUNT',
      userName ? `Prepared for: ${userName}` : `Trade Assurance Buyer Manual`
    );

    let ry = 35;
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(16, 185, 129);
    doc.roundedRect(margin, ry, contentWidth, 26, 2, 2, 'FD');
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(6, 95, 70);
    doc.text(
      language === 'so'
        ? `Ku Soo Dhawoow SuuqBaba${userName ? `, ${userName}` : ''}! — Hagaha Macmiilka`
        : `Welcome to SuuqBaba${userName ? `, ${userName}` : ''}! — Buyer Quick-Start`,
      margin + 5,
      ry + 8
    );
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(
      doc.splitTextToSize(
        language === 'so'
          ? 'Buuggan wuxuu ku barayaa sida aad ugu dhex iibsato alaabta jumlada, uga qaybgasho xaraashka, u bixiso lacagaha Escrow-ga ah, u dejiso Trade Alerts, uguna gudbiso caddeymaha haddii shixnadu khaldanto.'
          : 'This tailored handbook walks you step-by-step through browsing wholesale catalogs, bidding in live container auctions, paying safely via Escrow, setting Trade Alerts, and managing disputes.',
        contentWidth - 10
      ),
      margin + 5,
      ry + 15
    );

    ry = 68;
    const stepsList = [
      {
        t: language === 'so' ? '1. Raadinta Alaabta Jumlada & Trade Alerts' : '1. Wholesale Sourcing & Trade Alerts',
        b:
          language === 'so'
            ? '• Gal "Wholesale Goods" si aad u aragto qiimaha kala sareeya ee tirada (MOQ & Volume Tiers).\n• Guji badhanka "Trade Alerts" si aad u raacdo qaybaha aad xiisayso oo lagugu soo wargeliyo alaab kasta oo cusub.'
            : '• Browse Wholesale Goods to compare tiered volume pricing (MOQ & bulk brackets).\n• Click "Trade Alerts" in the header or catalog to follow categories and receive instant toast alerts when new listings arrive.',
      },
      {
        t: language === 'so' ? '2. Bixinta Lacagaha & Pending Escrow Protection' : '2. Secure Escrow Payments & 14-Day SLA',
        b:
          language === 'so'
            ? '• Gal Buyer Portal -> "Invoices" si aad u bixiso qaansheegtaada adigoo adeegsanaya SWIFT, L/C, Kaar, ama EVC/Zaad.\n• Lacagtu waxay ku jirtaa Pending Escrow inta markabku socdo (14-Day Delivery SLA Countdown).'
            : '• Open Buyer Portal -> "Invoices" to pay via SWIFT, Documentary L/C, Card, or Mobile Money.\n• Funds stay locked in Pending Escrow while your cargo sails under a 14-day delivery SLA countdown.',
      },
      {
        t: language === 'so' ? '3. Fasixidda Lacagta ama Gudbinta Cabashada (Dispute & Evidence)' : '3. Confirm Receipt or Open Dispute with Evidence',
        b:
          language === 'so'
            ? '• Marka shixnadu timaado dekedda, hubi shaabadda SGS. Haddii ay sax tahay guji "Release Escrow".\n• Haddii alaabtu waxyeello qabto, fur "Disputes", soo upload garee sawirro/fiidiyow caddeyn ah, maamulaha ayaana go’aaminaya lacag-celin buuxda ama qayb ah.'
            : '• Inspect your container seal upon port arrival. Click "Release Escrow" if cargo matches specs.\n• If goods are damaged or non-conforming, open "Disputes", attach photos/videos via the Evidence Upload modal, and request a partial or full escrow refund.',
      },
      {
        t: language === 'so' ? '4. Wadaag Container Pools & Digital e-LC' : '4. Shared Container Consolidation (Wadaag) & e-LC',
        b:
          language === 'so'
            ? '• Haddii aadan buuxin karin kunteenar dhan, booqo "Global Edge (e-LC & Pools)" si aad CBM uga qabsato kunteenarrada la wadaago.\n• Ka codso e-LC ama Murabaha ganacsi isla boggaas.'
            : '• Need less than a full container? Visit "Global Edge (e-LC & Pools)" to reserve CBM space in shared 40ft containers.\n• Request 30/70 Digital e-LC or Sharia Murabaha financing directly from the same suite.',
      },
    ];

    stepsList.forEach((item) => {
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, ry, contentWidth, 38, 2, 2, 'FD');
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(item.t, margin + 5, ry + 7);
      doc.setFontSize(7.8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(doc.splitTextToSize(item.b, contentWidth - 10), margin + 5, ry + 14);
      ry += 43;
    });

    addFooter(1, 1);
    const buyerFile =
      language === 'so'
        ? `SuuqBaba_Hagaha_Macmiilka_${new Date().getFullYear()}.pdf`
        : `SuuqBaba_Buyer_Portal_Handbook_${new Date().getFullYear()}.pdf`;
    doc.save(buyerFile);
    return;
  }

  if (role === 'supplier') {
    drawPageHeader(
      language === 'so' ? 'HAGAHA SHIRKADDA (SUPPLIER GUIDE)' : 'SUPPLIER PORTAL HANDBOOK',
      language === 'so' ? 'SIDA LOO ISTICMAALO KHADKA SHIRKADDA' : 'HOW TO OPERATE YOUR COMPANY ACCOUNT',
      userName ? `Prepared for: ${userName}` : `Verified Enterprise Vendor Manual`
    );

    let sy = 35;
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(59, 130, 246);
    doc.roundedRect(margin, sy, contentWidth, 26, 2, 2, 'FD');
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 64, 175);
    doc.text(
      language === 'so'
        ? `Ku Soo Dhawoow SuuqBaba${userName ? `, ${userName}` : ''}! — Hagaha Shirkadaha`
        : `Welcome to SuuqBaba${userName ? `, ${userName}` : ''}! — Supplier Quick-Start`,
      margin + 5,
      sy + 8
    );
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(
      doc.splitTextToSize(
        language === 'so'
          ? 'Buuggan wuxuu ku barayaa tallaabooyinka xaqiijinta shirkaddaada, daabacaadda alaabta jumlada iyo xaraashka, dirista qaansheegta lacag-bixinta (Invoices), iyo helitaanka lacagaha Escrow-ga.'
          : 'This handbook guides your company through verification approval, publishing wholesale catalogs & container auctions, dispatching commercial payment invoices, and receiving protected escrow payouts.',
        contentWidth - 10
      ),
      margin + 5,
      sy + 15
    );

    sy = 68;
    const supSteps = [
      {
        t: language === 'so' ? '1. Xaqiijinta Dukumiintiyada Shirkadda (KYC Verification)' : '1. Corporate Verification & Compliance Status',
        b:
          language === 'so'
            ? `• Dukumiintiyadaada (Shatiga Ganacsiga & Aqoonsiga Milkiilaha) waxaa toos loogu diray Maamulaha Sare (${authorEmail}).\n• Marka la ansixiyo, shirkaddaadu waxay helaysaa sumadda "Verified Gold Supplier" oo kordhinaysa kalsoonida iibsadayaasha.`
            : `• Your uploaded Trade License and Owner ID were routed to Owner Admin (${authorEmail}) for review.\n• Once approved, your enterprise receives the Verified Gold Supplier badge across all listings.`,
      },
      {
        t: language === 'so' ? '2. Daabacaadda Alaabta Jumlada & Kunteenarrada Xaraashka' : '2. Publishing Wholesale Inventory & Container Auctions',
        b:
          language === 'so'
            ? '• Gal Supplier Portal -> guji "Add Wholesale Product" ama "Launch Container Lot".\n• Geli qiimaha kala sareeya (MOQ Tiers), dekedaha dhoofinta (Muqdisho, Berbera, Boosaaso), iyo shahaadooyinka tayada.'
            : '• Inside Supplier Portal, click "Add Wholesale Product" or "Launch Container Lot".\n• Configure tiered bulk pricing (MOQ tiers), discharge ports, lead times, and inspection standards.',
      },
      {
        t: language === 'so' ? '3. Dirista Foomka Lacag-Bixinta (Proforma Payment Requests)' : '3. Issuing Commercial Payment Requests (Invoices)',
        b:
          language === 'so'
            ? '• Gal tab-ka "Invoices" -> guji "+ Issue & Send Payment Request".\n• Macmiilku wuxuu lacagta ku shubaa Pending Escrow Custody, adiguna waxaad arkaysaa xaqiijinta lacagta ka hor inta aadan dhoofin.'
            : '• Open the "Invoices" tab and click "+ Issue & Send Payment Request".\n• Buyers pay directly into platform Pending Escrow Custody so funds are guaranteed before vessel dispatch.',
      },
      {
        t: language === 'so' ? '4. Shaabadda SGS, Qiimeynta Trust Score & Khidmadda 2.5%' : '4. SGS Bolt Seals, Trust Score & 2.5% Fee Settlement',
        b:
          language === 'so'
            ? '• Kunteenar kasta waa inuu lahaadaa shaabadda ISO 17712 SGS ka hor rarka.\n• Marka macmiilku xaqiijiyo helitaanka (ama 14-Day SLA dhamaado), lacagtaadu waxay ku dhacaysaa si toos ah (marka laga jaro 2.5% khidmadda suuqa).'
            : '• Ensure ISO 17712 SGS seals and shipping manifests match buyer orders.\n• Upon buyer release or 14-day SLA completion, payouts settle cleanly minus the 2.5% platform service fee.',
      },
    ];

    supSteps.forEach((item) => {
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, sy, contentWidth, 38, 2, 2, 'FD');
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(item.t, margin + 5, sy + 7);
      doc.setFontSize(7.8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(doc.splitTextToSize(item.b, contentWidth - 10), margin + 5, sy + 14);
      sy += 43;
    });

    addFooter(1, 1);
    const supFile =
      language === 'so'
        ? `SuuqBaba_Hagaha_Shirkadda_${new Date().getFullYear()}.pdf`
        : `SuuqBaba_Supplier_Portal_Handbook_${new Date().getFullYear()}.pdf`;
    doc.save(supFile);
    return;
  }

  // ==========================================
  // PAGE 1: COVER & SYSTEM ARCHITECTURE (MASTER GUIDE)
  // ==========================================
  drawPageHeader(
    language === 'so' ? 'BUUG-GACMEEDKA RASMIGA AH' : 'OFFICIAL USER GUIDE',
    language === 'so' ? 'B2B WHOLESALE & MARITIME ESCROW PLATFORM' : 'B2B WHOLESALE & MARITIME ESCROW PLATFORM',
    `Doc Ref: SB-MANUAL-2026-v2 · Owner: ${authorEmail}`
  );

  let y = 35;

  // Hero Card / Mission Statement
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 38, 2, 2, 'FD');

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(
    language === 'so'
      ? 'Hagaha Dhameystiran ee Nidaamka SuuqBaba (How to Use)'
      : 'Comprehensive Operating Guide for SuuqBaba Platform',
    margin + 5,
    y + 8
  );

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const introText =
    language === 'so'
      ? 'SuuqBaba waa shabakad casri ah oo isku xirta Ganacsatada Soomaaliyeed, Warshadaha Caalamka, iyo Dekedaha Waaweyn (Muqdisho, Berbera, Boosaaso, Kismaayo). Nidaamku wuxuu ku dhisan yahay 3 tiir oo waaweyn: Dammaanadda Lacagta ee Khasnadda Dhexe (Pending Escrow Custody), Heshiiska 14-ka Maalmood (14-Day Delivery SLA), iyo Maamulka Adag ee Shirkadaha oo uu gacanta ku hayo Maamulaha Sare Abdishakur Abdi.'
      : 'SuuqBaba is a maritime wholesale and auction marketplace connecting Somali importers with global factories across key discharge ports (Mogadishu, Berbera, Bossaso, Kismayo). Built on 3 core pillars: Central Bank Custodial Escrow, 14-Day Delivery SLA Countdown, and Strict Vendor Governance managed by Owner Abdishakur Abdi.';

  const splitIntro = doc.splitTextToSize(introText, contentWidth - 10);
  doc.text(splitIntro, margin + 5, y + 14);

  // Key Roles & Portals Overview (3 Cards)
  y = 78;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(
    language === 'so' ? '1. Interfaces-ka & Qeybaha Nidaamka ka Kooban Yahay' : '1. Portals & Core Modules',
    margin,
    y
  );

  y += 5;
  const colWidth = (contentWidth - 6) / 3;

  // Box 1: Abdishakur Abdi Interface
  doc.setFillColor(254, 243, 199); // amber-100
  doc.setDrawColor(245, 158, 11);
  doc.roundedRect(margin, y, colWidth, 44, 2, 2, 'FD');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(146, 64, 14);
  doc.text(language === 'so' ? 'MAAMULAHA SARE' : 'SUPER ADMIN SUITE', margin + 4, y + 6);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const col1Text =
    language === 'so'
      ? '• Interface-ka Abdishakur Abdi\n• 1-Click Xayiraad (Suspend)\n• 1-Click Xiritaan (Close Account)\n• Xallinta Dacwadaha & Caddeymaha\n• 2.5% Khidmadda Suuqa Vault Ledger\n• Hubinta Shatiyada & Baasaboorrada'
      : '• Owner Abdishakur Abdi Suite\n• 1-Click Company Suspend\n• 1-Click Company Account Close\n• Escrow Disputes & Refunds\n• 2.5% Service Fee Vault Ledger\n• Corporate License & KYC Audit';
  doc.text(doc.splitTextToSize(col1Text, colWidth - 8), margin + 4, y + 12);

  // Box 2: Buyer / Importer Portal
  const x2 = margin + colWidth + 3;
  doc.setFillColor(236, 253, 245); // emerald-50
  doc.setDrawColor(16, 185, 129);
  doc.roundedRect(x2, y, colWidth, 44, 2, 2, 'FD');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(6, 95, 70);
  doc.text(language === 'so' ? 'MACMIILKA / BUYER' : 'BUYER & IMPORTER', x2 + 4, y + 6);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const col2Text =
    language === 'so'
      ? '• Iibsiga Kunteenarrada & Xaraashka\n• Lacagta oo gasha Pending Escrow\n• 14-Maalmood SLA Countdown Clock\n• Badhanka "Fasax Lacagta"\n• Badhanka "Gudbi Cabasho"\n• 97.5% Net Refund Dammaanad ah'
      : '• Bulk Purchases & Live Auctions\n• Payments held in Pending Escrow\n• 14-Day Delivery SLA Countdown\n• "Release Escrow" Button\n• "File Dispute & Evidence" Button\n• Guaranteed 97.5% Net Refund';
  doc.text(doc.splitTextToSize(col2Text, colWidth - 8), x2 + 4, y + 12);

  // Box 3: Supplier / Vendor Portal
  const x3 = x2 + colWidth + 3;
  doc.setFillColor(239, 246, 255); // blue-50
  doc.setDrawColor(59, 130, 246);
  doc.roundedRect(x3, y, colWidth, 44, 2, 2, 'FD');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 64, 175);
  doc.text(language === 'so' ? 'WARSHADDA / VENDOR' : 'SUPPLIER & FACTORY', x3 + 4, y + 6);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const col3Text =
    language === 'so'
      ? '• Is-Diiwaangelinta 4-ta Talaabo ah\n• Dirista Foomka Lacagta (Invoice)\n• Lacagaha Caalamka (SWIFT, L/C)\n• Shahaadada Shaabadda SGS ISO 17712\n• Digniin haddii Akoonka la xiro\n• Verified Trust Score Qiimeynta'
      : '• 4-Step Self-Registration Form\n• Commercial Payment Request dispatch\n• Global Methods (SWIFT, L/C, Card)\n• SGS ISO 17712 Seal Protocols\n• Live warnings if account restricted\n• Verified Trust Score tracking';
  doc.text(doc.splitTextToSize(col3Text, colWidth - 8), x3 + 4, y + 12);

  // Core Pillars Table / Workflow Visual
  y = 130;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(
    language === 'so' ? '2. Saddexda Tiir ee Dammaanadda & Amniga Ganacsiga' : '2. The 3 Security & Escrow Pillars',
    margin,
    y
  );

  y += 5;
  const steps = [
    {
      num: '1',
      title: language === 'so' ? 'PENDING ESCROW CUSTODY (LACAGTA OO WEBSITE-KA DHEX TAALLA)' : 'PENDING ESCROW CUSTODY',
      desc:
        language === 'so'
          ? 'Marka macmiilku lacagta ku bixiyo SWIFT Wire, Kaar, L/C, ama Mobile Money, lacagtu toos uma gaareyso warshadda. Waxay ku dhex xanibnaaneysaa Khasnadda Dhexe ee Suuqa ilaa markabku ka yimaado dekedda oo macmiilku ka xaqiijiyo badqabka alaabta.'
          : 'Buyer payments are strictly impounded in platform custody. Suppliers cannot touch or withdraw funds until destination port arrival, bolt seal verification, and buyer delivery authorization.',
    },
    {
      num: '2',
      title: language === 'so' ? 'HESHIISKA 14-KA MAALMOOD (14-DAY DELIVERY SLA COUNTDOWN)' : '14-DAY AGREED SLA COUNTDOWN',
      desc:
        language === 'so'
          ? 'Shixnad kasta waxay leedahay saacad toos ah (Countdown Clock) oo ah 14 maalmood. Lacagtu ma bixi karto ilaa: (A) Macmiilku uu gujiyo badhanka "Anigaa Fasaxay Lacagta", AMA (B) Uu dhaco waqtigii heshiiska ee 14-ka maalmood ahaa iyadoon dacwad la furin.'
          : 'Each consignment features a 14-day SLA countdown clock. Funds are released ONLY when: (A) The customer approves delivery release, OR (B) The 14-day window elapses without an active dispute.',
    },
    {
      num: '3',
      title: language === 'so' ? 'CELINTA LACAGTA EE DACWADA (REFUND MINUS 2.5% TRANSACTION FEE)' : 'DISPUTE REFUNDS (MINUS 2.5% FEE)',
      desc:
        language === 'so'
          ? 'Haddii macmiilku cabasho ka keeno alaab jabtay, kunteenar dillaacay, ama xatooyo, wuxuu soo dirayaa caddeymaha (SGS Report, Sawirrada Kastamka). Maamulaha Sare ayaa hubinaya, 100% lacagtana waa loo celinayaa MARKA LAGA REEBO 2.5% khidmadda adeegga oo khasnadda Suuqa ku hadhaysa.'
          : 'If a buyer files a dispute with verified evidence (tampered seal, water damage, fraud), platform owner reviews proof and grants a refund: 100% gross escrow is refunded EXCEPT the 2.5% transaction fee which is retained in the platform vault.',
    },
  ];

  steps.forEach((st) => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'FD');

    // Number icon circle
    doc.setFillColor(15, 23, 42);
    doc.circle(margin + 6, y + 6, 4, 'F');
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(245, 158, 11);
    doc.text(st.num, margin + 6, y + 8, { align: 'center' });

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(st.title, margin + 14, y + 6);

    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    const splitDesc = doc.splitTextToSize(st.desc, contentWidth - 18);
    doc.text(splitDesc, margin + 14, y + 11);

    y += 26;
  });

  // Important Notice Box on Page 1
  y = 215;
  doc.setFillColor(254, 242, 242); // red-50
  doc.setDrawColor(248, 113, 113);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(153, 27, 27);
  doc.text(
    language === 'so' ? 'DIGNIIN RASMI AH: SHIRKADAHA SAMEEYA XATOOYADA AMA KHAYAAMADA' : 'OFFICIAL ZERO-TOLERANCE FRAUD NOTICE',
    margin + 4,
    y + 6
  );

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(127, 29, 29);
  const fraudWarning =
    language === 'so'
      ? 'Shirkad kasta oo lagu helo xatooyo alaab, shaabad SGS oo la been-abuuray, ama qish qandaraas, Maamulaha Sare (Abdishakur Abdi) wuxuu xaq u leeyahay inuu 1-click ku xayiro (Suspend) ama gabi ahaanba ka xiro akoonka (Close Account), iyadoo dhammaan badeecooyinkooda suuqa laga saarayo, lacagaha usoo socdayna la xayirayo.'
      : 'Any registered vendor engaged in fraudulent activities, tampered SGS seals, or cargo theft will be permanently closed (1-click account termination) by platform owner Abdishakur Abdi. All listings are immediately delisted and payouts frozen.';
  doc.text(doc.splitTextToSize(fraudWarning, contentWidth - 8), margin + 4, y + 11);

  addFooter(1, 4);

  // ==========================================
  // PAGE 2: SUPER ADMIN GUIDE (ABDISHAKUR ABDI)
  // ==========================================
  doc.addPage();
  drawPageHeader(
    language === 'so' ? 'HAGAHA MAAMULAHA SARE' : 'SUPER ADMIN GUIDE',
    language === 'so' ? 'MAAMULKA SHIRKADAHA, KHIDMADDA & DACWADAHA' : 'GOVERNANCE, FEES & DISPUTE RESOLUTION',
    `Abdishakur Abdi Control Suite · ${authorEmail}`
  );

  y = 35;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(
    language === 'so' ? '3. Sida Loo Maamulo Interface-ka Gaarka ah ee Abdishakur Abdi' : '3. Super Admin Operating Instructions',
    margin,
    y
  );

  y += 6;
  const adminSteps = [
    {
      title: language === 'so' ? 'A. Liiska Shirkadaha & Badhanka 1-Click Xayiraadda / Xiritaanka:' : 'A. Company Directory & 1-Click Sanctions / Account Closure:',
      body:
        language === 'so'
          ? '• Gal tab-ka "Shirkadaha" ee ku dhex jira AdminPortal.\n• Shirkad kasta waxaad ku haysataa badhammo degdeg ah:\n  1. "Saar Xayiraad (Suspend)" ama "Qaad Xayiraadda (Unsuspend)".\n  2. "Xir Account-ka (Close Company Account)" – Badhankani wuxuu si toos ah u xirayaa akoonkii shirkadda, wuxuu suuqa ka saarayaa dhammaan alaabteeda (delist), wuxuuna xanibayaa lacagaha usoo socda.\n  3. "Dib u Fur Account-ka (Re-open)" – Haddii maamuluhu go\'aansado in dib loo fasaxo.\n  4. "Dukumiintiyada (Credentials)" – Eeg Shatiga Ganacsiga, Baasaboorka Milkiilaha, TIN, iyo Warqadda Bangiga.'
          : '• Navigate to "Shirkadaha (Companies)" tab in AdminPortal.\n• Every registered company has 1-click action triggers:\n  1. "Saar Xayiraad (Suspend)" / "Qaad Xayiraadda (Reinstate)".\n  2. "Xir Account-ka (Close Company Account)" – Shuts down company operations, delists all products, and locks outgoing disbursements.\n  3. "Dib u Fur Account-ka (Reopen)" – Restores company status if rectified.\n  4. "Dukumiintiyada (Credentials)" – Previews trade license, owner passport/ID, TIN, and bank letter.',
    },
    {
      title: language === 'so' ? 'B. Maamulka Dacwadaha & Caddeymaha (Escrow Disputes Queue):' : 'B. Escrow Disputes Review & Fee-Retained Refund Queue:',
      body:
        language === 'so'
          ? '• Gal tab-ka "Cabashooyinka (Disputes)" ee AdminPortal.\n• Halkan waxaad ku arkeysaa dacwadaha ay macaamiishu soo gudbiyeen iyagoo wata caddeymo la hubo:\n  - Shahaadada SGS ee jabtay (SGS Failed Seal Report.pdf)\n  - Sawirrada Kormeerka Dekedda (Mogadishu Port Customs Damage Inspection.jpg)\n  - Warbixinta Khasaaraha Badda (Surveyor Marine Damage Affidavit.pdf)\n• Badhanka "✓ Aqbal & Celi Net Refund": Nidaamku wuxuu si toos ah u jarayaa 2.5% Khidmadda Adeegga (Transaction Fee) oo lagu shubayo khasnaddaada, halka 97.5% ee hadhay dib loogu celinayo macmiilka.\n• Badhanka "🔒 Xir Account-ka Shirkadda": 1-click ku xir shirkadda xatooyada sameysay.'
          : '• Open "Cabashooyinka (Disputes)" tab in AdminPortal.\n• Review buyer claims with uploaded verified proof (SGS reports, port customs photos, marine affidavits).\n• Click "✓ Aqbal & Celi Net Refund": Platform automatically calculates and retains 2.5% platform transaction fee into Abdishakur Abdi\'s vault, returning the remaining 97.5% net refund to buyer.\n• Click "🔒 Xir Account-ka": Shuts down the offending vendor in 1 click.',
    },
    {
      title: language === 'so' ? 'C. Khasnadda Dhexe & Dakhliga Khidmadda Adeegga (2.5% Platform Vault):' : 'C. Platform Service Fee Vault Ledger (2.5% Revenue Collection):',
      body:
        language === 'so'
          ? '• Gal tab-ka "Dakhliga Khidmadda (Revenue & Fees)".\n• Waxaad halkan si toos ah ugu daawan kartaa dhammaan lacagaha 2.5% ah ee laga jaray kunteenarrada lagu kala iibsaday suuqa iyo dacwadaha la xalliyay.\n• Waxaad haysataa badhanka "Daji Xisaab-xirka (PDF)" si aad u hesho warbixin xisaabeed rasmi ah oo muujinaysa lacagaha soo galay khasnaddaada.'
          : '• Open "Dakhliga Khidmadda" to monitor the 2.5% transaction commission collected from every bulk trade and resolved dispute.\n• Click "Daji Xisaab-xirka (PDF)" to download certified revenue statements.',
    },
  ];

  adminSteps.forEach((as) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, contentWidth, 42, 2, 2, 'FD');

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(as.title, margin + 4, y + 6);

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const splitBody = doc.splitTextToSize(as.body, contentWidth - 8);
    doc.text(splitBody, margin + 4, y + 12);

    y += 46;
  });

  // Security & 2FA Card
  y = 180;
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(245, 158, 11);
  doc.roundedRect(margin, y, contentWidth, 22, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(146, 64, 14);
  doc.text(language === 'so' ? 'Amniga Maamulka: 2FA & Biometric Verification' : 'Admin Security: 2FA & Biometric Verification', margin + 4, y + 6);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 53, 15);
  const secText =
    language === 'so'
      ? `Interface-ka Maamulaha Sare waxaa si toos ah ugu xiran email-ka ${authorEmail}. Marka la gelayo nidaamka, waxaa la mariyaa laba-tallaabo (2FA OTP verification) si loo hubiyo in qof kale uusan faragelin khasnadda Suuqa.`
      : `The Admin suite is strictly bound to ${authorEmail}. Requires multi-factor biometric authentication to authorize escrow disbursements and company account closures.`;
  doc.text(doc.splitTextToSize(secText, contentWidth - 8), margin + 4, y + 11);

  addFooter(2, 4);

  // ==========================================
  // PAGE 3: BUYER & IMPORTER MANUAL
  // ==========================================
  doc.addPage();
  drawPageHeader(
    language === 'so' ? 'HAGAHA GANACSADAHA IIBSANAYA' : 'BUYER & IMPORTER MANUAL',
    language === 'so' ? 'SIDA WAX LOO IIBSADO, ESCROW-GA & DACWADAHA' : 'PURCHASING, ESCROW RELEASE & REFUND CLAIMS',
    `Trade Assurance Protected Consignee Guide`
  );

  y = 35;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(
    language === 'so' ? '4. Tallaabooyinka Macmiilka / Ganacsadaha Soomaaliyeed' : '4. Step-by-Step Buyer Operating Guide',
    margin,
    y
  );

  y += 6;
  const buyerSteps = [
    {
      num: '1',
      title: language === 'so' ? 'Doorashada Alaabta ama Xaraashka Tooska ah' : 'Select Cargo or Bid in Live Auction',
      text:
        language === 'so'
          ? '• Ka baadh buugga "Alaabta Jumlada" (Solar, Dharka, Qalabka Dhismaha, Baabuurta) ama gal "Xaraashka Tooska ah".\n• Waxaad dalban kartaa tijaabo (Sample) ama kunteenar buuxa (FCL).\n• Waxaad shirkadda la geli kartaa gorgortan toos ah (Counter-Offer) ama wada-sheekeysi (Live Chat).'
          : '• Browse wholesale items or bid in live container auctions.\n• Request samples or book full container loads (FCL).\n• Engage in direct real-time price negotiation or live supplier chat.',
    },
    {
      num: '2',
      title: language === 'so' ? 'Bixinta Lacagta & Gelitaanka Pending Escrow' : 'Execute Secure Payment into Pending Escrow',
      text:
        language === 'so'
          ? '• Marka shirkaddu kuu soo dirto Foomka Lacag-Bixinta (Payment Request), dooro habka aad rabto:\n  - SWIFT Wire MT103 (Central Bank of Somalia Escrow)\n  - Irrevocable Documentary Letter of Credit (L/C at Sight)\n  - Kaadhadhka Caalamiga ah ee Visa / Mastercard (3D Secure 2.0)\n  - Somali Mobile Money (EVC Plus, Zaad, Sahal)\n• Lacagtu waxay toos u galaysaa "Pending Escrow Custody" website-ka dhexdiisa.'
          : '• Choose your preferred payment method:\n  - SWIFT Wire MT103 (Central Bank Custody)\n  - Documentary Letter of Credit (L/C at Sight)\n  - International Visa / Mastercard (3D Secure)\n  - Somali Mobile Money (EVC Plus / Zaad / Sahal)\n• Funds enter neutral Pending Escrow Custody inside the platform.',
    },
    {
      num: '3',
      title: language === 'so' ? 'La-Socodka Markabka & Heshiiska 14-ka Maalmood' : 'Track Voyage & 14-Day Delivery SLA Countdown',
      text:
        language === 'so'
          ? '• Bogga "Raadraaca (OrdersTracker)" ama "Macmiilka (BuyerPortal)", waxaad ka arkaysaa saacadda heshiiska (Countdown Timer).\n• Warshaddu ma qaadan karto lacagtaada inta markabku badda ku jiro ilaa kunteenarku yimaado dekedda Muqdisho ama Berbera.'
          : '• Monitor ocean transit and view the 14-day SLA countdown timer.\n• Supplier cannot withdraw escrow while vessel is at sea.',
    },
    {
      num: '4',
      title: language === 'so' ? 'Fasixidda Lacagta marka Kunteenarku Yimaado' : 'Inspect at Port & Release Escrow to Seller',
      text:
        language === 'so'
          ? '• Marka kunteenarku soo dego, hubi shaabadda SGS Bolt Seal.\n• Haddii alaabtu sax tahay, guji badhanka cagaaran ee "✓ Anigaa Fasaxay Lacagta (Release Escrow)".\n• Isla markiiba lacagtii waxaa loo fasaxayaa warshaddii alaabta keentay.'
          : '• Verify the container ISO 17712 bolt seal upon port discharge.\n• Click "✓ Anigaa Fasaxay Lacagta (Release Escrow)" to disburse funds to the supplier.',
    },
    {
      num: '5',
      title: language === 'so' ? 'Gudbinta Cabashada & Soo Celinta Lacagta (Dispute)' : 'File Dispute & Claim Refund (Minus 2.5% Fee)',
      text:
        language === 'so'
          ? '• Haddii alaabtu jabto, shaabaddu furan tahay, ama xatooyo timaado, guji "⚠️ Gudbi Cabasho & Cadeymo".\n• Dooro sababta, qor faahfaahin, kuna lifaaq warbixinta SGS ama sawirrada dekedda.\n• Maamulaha Sare ayaa dacwadda go\'aaminaya, waxaana dib laguu soo celinayaa 100% lacagtaada MARKA LAGA REEBO 2.5% khidmadda adeegga Suuqa.'
          : '• If cargo is damaged, bolt seal broken, or vendor breached terms, click "⚠️ Gudbi Cabasho & Cadeymo".\n• Attach evidence photos and SGS survey.\n• Admin approves claim: 100% refunded except 2.5% transaction fee.',
    },
  ];

  buyerSteps.forEach((bs) => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, 23, 2, 2, 'FD');

    doc.setFillColor(16, 185, 129); // emerald-500
    doc.circle(margin + 5, y + 5, 3.5, 'F');
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(bs.num, margin + 5, y + 7, { align: 'center' });

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(bs.title, margin + 12, y + 5.5);

    doc.setFontSize(6.8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    const splitText = doc.splitTextToSize(bs.text, contentWidth - 16);
    doc.text(splitText, margin + 12, y + 10);

    y += 25;
  });

  // Refund Calculation Example Box
  y = 175;
  doc.setFillColor(240, 253, 250); // teal-50
  doc.setDrawColor(45, 212, 191);
  doc.roundedRect(margin, y, contentWidth, 28, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(19, 78, 74);
  doc.text(language === 'so' ? 'Tusaale Cad: Xisaabinta Lacag Celinta Dacwadda (Refund Calculation)' : 'Clear Example: Escrow Dispute Refund Calculation', margin + 4, y + 6);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 118, 110);
  const calcText =
    language === 'so'
      ? 'Haddii aad bixisay $40,000 USD kunteenar qalab cadceed ah, kaddibna alaabtu timaado iyadoo burbursan ama shaabaddii furan tahay:\n• Lacagta guud ee Khasnadda Escrow: $40,000 USD (100%)\n• Khidmadda Adeegga ee Suuqu haynayo (2.5% Fee): $1,000 USD (Ku hadhaysa Khasnadda Abdishakur Abdi)\n• Lacagta Dib kuugu soo laabanaysa (Net 97.5% Refund): $39,000 USD (Si toos ah akoonkaaga loogu shubayo)'
      : 'If you paid $40,000 USD for a solar panel container, and the cargo arrives damaged with broken seals:\n• Gross Escrow Claimed: $40,000 USD (100%)\n• Platform Transaction Fee Retained (2.5% Fee): $1,000 USD (Retained in Abdishakur Abdi Vault)\n• Net Refund Remitted to Buyer (Net 97.5%): $39,000 USD (Directly disbursed back to buyer balance)';
  doc.text(doc.splitTextToSize(calcText, contentWidth - 8), margin + 4, y + 11);

  addFooter(3, 4);

  // ==========================================
  // PAGE 4: SUPPLIER MANUAL, REGISTRATION & PDFS
  // ==========================================
  doc.addPage();
  drawPageHeader(
    language === 'so' ? 'HAGAHA SHIRKADAHA & WARSHADAHA' : 'SUPPLIER & VENDOR MANUAL',
    language === 'so' ? 'IS-DIIWAANGELINTA, DIRISTA FOOMAMKA & SHURUUCDA' : 'ONBOARDING, INVOICING & LEGAL COMPLIANCE',
    `Global Manufacturer & Exporter Protocol`
  );

  y = 35;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(
    language === 'so' ? '5. Hagaha Shirkadaha Raba Inay SuuqBaba Wax Ku Iibiyaan' : '5. Vendor Onboarding, Invoicing & Compliance',
    margin,
    y
  );

  y += 6;
  const suppSections = [
    {
      title: language === 'so' ? 'A. Is-Diiwaangelinta Tooska ah ee Shirkadda (4-Step Onboarding):' : 'A. 4-Step Vendor Self-Registration Protocol:',
      desc:
        language === 'so'
          ? 'Shirkad kasta oo raba inay alaab ku iibiso SuuqBaba waa inay martaa nidaamka is-diiwaangelinta rasmiga ah:\n• Tallaabada 1: Xogta Shirkadda, Magaca, Waddanka, Shatiga Ganacsiga (License No), iyo TIN-ka.\n• Tallaabada 2: Magaca Wakiilka, Baasaboorka ama Aqoonsiga Milkiilaha/Maamulaha Guud, Email-ka iyo Telefoonka.\n• Tallaabada 3: Dekedaha Dhoofinta iyo Dekedaha Soomaaliya ee ay alaabtu tagayso (Muqdisho, Berbera, iwm) & MOQ.\n• Tallaabada 4: Lifaaqa Dukumiintiyada (Shatiga Ganacsiga, Baasaboorka Milkiilaha, Warqadda Bangiga) & oggolaanshaha 2.5% fee.'
          : 'Every company wishing to sell goods must complete formal onboarding:\n• Step 1: Corporate Profile, Trade License No, and Tax TIN.\n• Step 2: Legal Representative, Owner/Director Passport ID, Email & Phone.\n• Step 3: Maritime Loading Port, Somali Discharge Ports & MOQ Policy.\n• Step 4: Document Uploads (License, Passport, Bank Letter) & 2.5% platform fee consent.',
    },
    {
      title: language === 'so' ? 'B. Dirista Foomka Lacag-Bixinta (Issuing Proforma Payment Requests):' : 'B. Dispatching Commercial Payment Requests (Invoices):',
      desc:
        language === 'so'
          ? '• Gal SupplierPortal -> Tab-ka "Invoices".\n• Guji badhanka "+ Samee & U Dir Foomka Lacag-Bixinta".\n• Geli xogta macmiilka, magaca kunteenarka, qiimaha CIF, iyo dekedda lagu wareejinayo.\n• Macmiilku wuxuu helayaa foom rasmi ah oo uu lacagta ku bixin karo hab escrow ah.'
          : '• Open SupplierPortal -> "Invoices" tab.\n• Click "+ Issue & Send Payment Request".\n• Enter buyer company, cargo specs, CIF valuation, and destination seaport.\n• Buyer receives a secured proforma invoice payable via custodial escrow.',
    },
    {
      title: language === 'so' ? 'C. Digniinta Xiritaanka Akoonka & Liiska Madow (Penalties):' : 'C. Penalties, Sanctions & Account Closure for Violations:',
      desc:
        language === 'so'
          ? '• Shirkaddii ku kacda xatooyo, shaabad been-abuur ah, ama alaab aan waafaqsanayn SGS:\n  - Maamulaha Sare Abdishakur Abdi ayaa si toos ah u xiraya akoonkeeda (Account Closed).\n  - Dhammaan badeecooyinkeedii suuqa waa laga saarayaa.\n  - Lacagaha escrow-ga ku jiray waa la xanibayaa si macaamiisha loogu celiyo.'
          : '• Suppliers committing cargo theft, seal tampering, or contractual breach:\n  - Platform owner Abdishakur Abdi executes immediate 1-click account closure.\n  - All listed products are permanently delisted from the marketplace.\n  - Pending escrow payouts are frozen and redirected to buyer refunds.',
    },
  ];

  suppSections.forEach((sec) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, contentWidth, 38, 2, 2, 'FD');

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(sec.title, margin + 4, y + 6);

    doc.setFontSize(7.2);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const splitDesc = doc.splitTextToSize(sec.desc, contentWidth - 8);
    doc.text(splitDesc, margin + 4, y + 11);

    y += 42;
  });

  // PDF Export Guide Card
  y = 175;
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(245, 158, 11);
  doc.roundedRect(margin, y, contentWidth, 32, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(146, 64, 14);
  doc.text(
    language === 'so' ? '6. Soo Dejinta Dukumiintiyada & Warbixinnada Xisaabta ee PDF-ka ah' : '6. Certified PDF Statements & Documents',
    margin + 4,
    y + 6
  );

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 53, 15);
  const pdfGuideText =
    language === 'so'
      ? 'SuuqBaba wuxuu kuu sahlayaa inaad hal gujin ku soo dejisato dukumiintiyo PDF ah oo leh barcode, shaabado, iyo xisaab-xir sharci ah:\n• Buyer Portal: "Warbixinta Xisaabta (PDF)" & "Qaansheegta Kunteenarka (PDF)".\n• Supplier Portal: "Warbixinta Ganacsiga (PDF)" & "Foomamka Lacagta (PDF)".\n• Admin Portal: "Daji Xisaab-xirka Khidmadda (PDF)" & "Dukumiintiyada Shirkadaha".\n• Qasnadda Escrow: "Shahaadada Dammaanadda Lacagta ee Central Bank Escrow Certificate (PDF)".'
      : 'SuuqBaba provides 1-click generation of certified, audit-ready PDF documents:\n• Buyer Portal: Certified Importer Trade & Accounting Statements (PDF).\n• Supplier Portal: Export Trade Accounting Statements & Invoices (PDF).\n• Admin Portal: Platform Revenue & Fee Vault Statements (PDF).\n• Escrow Desk: Central Bank Custodial Escrow Certificates (PDF).';
  doc.text(doc.splitTextToSize(pdfGuideText, contentWidth - 8), margin + 4, y + 11);

  addFooter(4, 4);

  // Save the PDF
  const filename =
    language === 'so'
      ? `SuuqBaba_Buug_Gacmeedka_Isticmaalka_${new Date().getFullYear()}.pdf`
      : `SuuqBaba_Official_User_Manual_${new Date().getFullYear()}.pdf`;

  doc.save(filename);
};
