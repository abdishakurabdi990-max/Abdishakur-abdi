export interface SubCategoryItem {
  id: string;
  labelEn: string;
  labelSo: string;
  keyword: string;
}

export interface MarketplaceCategory {
  id: string;
  labelEn: string;
  labelSo: string;
  shortEn: string;
  shortSo: string;
  descriptionEn: string;
  descriptionSo: string;
  subcategories: SubCategoryItem[];
}

export const MARKETPLACE_CATEGORIES: MarketplaceCategory[] = [
  {
    id: 'Solar & Renewable Energy',
    labelEn: 'Solar & Renewable Energy',
    labelSo: 'Cadceedda & Tamarta',
    shortEn: 'Solar & Energy',
    shortSo: 'Cadceedda',
    descriptionEn: 'Tier-1 solar panels, hybrid MPPT inverters, and LiFePO4 batteries',
    descriptionSo: 'Baallayaasha cadceedda, inverter-ro iyo baytariyada lithium-ka',
    subcategories: [
      { id: 'inverters', labelEn: 'Hybrid Solar Inverters', labelSo: 'Inverter-rada Hybrid', keyword: 'Inverter' },
      { id: 'batteries', labelEn: 'LiFePO4 Rack Batteries', labelSo: 'Baytariyada Lithium', keyword: 'Solar' },
      { id: 'panels', labelEn: 'Commercial Solar Panels', labelSo: 'Baallayaasha Cadceedda', keyword: 'Solar' },
    ],
  },
  {
    id: 'Hardware & Tools',
    labelEn: 'Hardware & Tools',
    labelSo: 'Qalabka & Dhismaha',
    shortEn: 'Hardware & Tools',
    shortSo: 'Dhismaha',
    descriptionEn: 'Power tools, structural steel, cement, and industrial contractor gear',
    descriptionSo: 'Qalabka dhismaha, leyrarka warshadaha, biraha iyo agabka farsamada',
    subcategories: [
      { id: 'drills', labelEn: 'Brushless Power Tools', labelSo: 'Qalabka Leyrka', keyword: 'Brushless' },
      { id: 'steel', labelEn: 'Construction Steel & Cement', labelSo: 'Biraha & Sibidhka', keyword: 'Power Tool' },
      { id: 'safety', labelEn: 'Contractor Toolkits', labelSo: 'Sanduuqa Farsamada', keyword: 'Tool' },
    ],
  },
  {
    id: 'Consumer Electronics',
    labelEn: 'Consumer Electronics',
    labelSo: 'Elektaroonigga & Telefoonnada',
    shortEn: 'Electronics',
    shortSo: 'Elektaroonigga',
    descriptionEn: 'Unlocked 5G smartphones, master cartons, audio & accessories',
    descriptionSo: 'Telefoonnada 5G, qalabka isgaarsiinta, iyo agabka elektaroonigga',
    subcategories: [
      { id: 'smartphones', labelEn: '5G Smartphones (Master Case)', labelSo: 'Telefoonnada 5G', keyword: 'Smartphone' },
      { id: 'audio', labelEn: 'Wireless Audio & Power Banks', labelSo: 'Samaacado & Power Bank', keyword: '5G' },
    ],
  },
  {
    id: 'Textiles & Apparel',
    labelEn: 'Textiles & Apparel',
    labelSo: 'Dharka & Marada',
    shortEn: 'Textiles & Apparel',
    shortSo: 'Dharka & Marada',
    descriptionEn: 'Silk-linen bolts, Dirac fabrics, combed cotton & scarves in 100m rolls',
    descriptionSo: 'Duubabka xariirta, cudbiga, marada diracyada, iyo garbasaarada',
    subcategories: [
      { id: 'fabrics', labelEn: 'Silk-Linen & Cotton Rolls', labelSo: 'Duubabka Marada', keyword: 'Fabric' },
      { id: 'scarves', labelEn: 'Dirac & Printed Scarves', labelSo: 'Dirac & Garbasaaro', keyword: 'Silk' },
    ],
  },
  {
    id: 'Food & Beverages',
    labelEn: 'Food & Beverages',
    labelSo: 'Cuntada & Cabitaanka',
    shortEn: 'Food Staples',
    shortSo: 'Cuntada Jumlada',
    descriptionEn: 'Basmati rice, refined cooking oil, sugar, wheat flour & dates',
    descriptionSo: 'Bariiska Basmati, saliidda cuntada, sonkorta, burka iyo timirta',
    subcategories: [
      { id: 'rice', labelEn: 'Basmati & Parboiled Rice (25kg)', labelSo: 'Bariiska Basmati (25kg)', keyword: 'Basmati' },
      { id: 'oil', labelEn: 'Refined Cooking Oil Jerrycans', labelSo: 'Saliidda Cuntada', keyword: 'Cooking Oil' },
    ],
  },
  {
    id: 'Medical & Pharma Supplies',
    labelEn: 'Medical & Pharma Supplies',
    labelSo: 'Daawada & Caafimaadka',
    shortEn: 'Medical & Pharma',
    shortSo: 'Caafimaadka',
    descriptionEn: 'Surgical consumables, diagnostic kits, sterile gloves & clinic supplies',
    descriptionSo: 'Qalabka qalliinka, shaybaarka, galoofyada iyo daawada isbitaallada',
    subcategories: [
      { id: 'surgical', labelEn: 'Surgical & Sterile Kits', labelSo: 'Xirmooyinka Qalliinka', keyword: 'Medical' },
      { id: 'gloves', labelEn: 'Diagnostic & Clinic Supplies', labelSo: 'Qalabka Shaybaarka', keyword: 'Surgical' },
    ],
  },
  {
    id: 'Automotive & Heavy Machinery',
    labelEn: 'Automotive & Heavy Machinery',
    labelSo: 'Gaadiidka & Mashiinnada',
    shortEn: 'Auto & Machinery',
    shortSo: 'Gaadiidka',
    descriptionEn: 'Commercial truck tires, diesel generators & genuine fleet spare parts',
    descriptionSo: 'Taayirada gaadiidka waaweyn, matoorrada korontada iyo qalabka dayactirka',
    subcategories: [
      { id: 'generators', labelEn: 'Industrial Diesel Generators', labelSo: 'Matoorrada Korontada', keyword: 'Generator' },
      { id: 'tires', labelEn: 'Heavy-Duty Truck Tires', labelSo: 'Taayirada Gaadiidka', keyword: 'Truck' },
    ],
  },
  {
    id: 'Packaging & Agriculture',
    labelEn: 'Packaging & Agriculture',
    labelSo: 'Beeraha & Baakaynta',
    shortEn: 'Agro & Packaging',
    shortSo: 'Beeraha & Baakaynta',
    descriptionEn: 'Export shipping cartons, woven grain sacks & drip irrigation systems',
    descriptionSo: 'Kartoomada xamuulka, jawaannada dalagga iyo tuubooyinka waraabka beeraha',
    subcategories: [
      { id: 'irrigation', labelEn: 'Commercial Drip Irrigation', labelSo: 'Tuubooyinka Waraabka', keyword: 'Irrigation' },
      { id: 'cartons', labelEn: 'Corrugated Boxes & PP Sacks', labelSo: 'Kartoomada & Jawaannada', keyword: 'Packaging' },
    ],
  },
];
