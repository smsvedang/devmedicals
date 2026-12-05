export type CategoryId =
  | 'all'
  | 'diabetes'
  | 'cardiac'
  | 'skincare'
  | 'pain-relief'
  | 'immunity'
  | 'baby-care';

export interface CategoryItem {
  id: Exclude<CategoryId, 'all'>;
  name: string;
  bgClass: string;
  image: string;
  alt: string;
}

export interface ProductItem {
  id: string;
  name: string;
  fullName: string;
  price: number;
  mrp: number;
  badge: string;
  badgeVariant: 'offer' | 'bestseller';
  section: 'offers' | 'bestsellers';
  category: Exclude<CategoryId, 'all'>;
  seasonalTag?: 'cold-flu' | 'allergy' | 'daily-wellness';
  image: string;
  alt: string;
  manufacturer: string;
  packSize: string;
  description: string;
  highlights: string[];
  prescriptionRequired: boolean;
}

export interface SeasonalSolution {
  id: 'cold-flu' | 'allergy' | 'daily-wellness';
  title: string;
  description: string;
  image: string;
  alt: string;
  cardClass: string;
  titleClass: string;
  categoryFilter: CategoryId;
}

export interface ReviewItem {
  id: string;
  author: string;
  role: string;
  quote: string;
  rating: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  defaultOpen?: boolean;
}

export const IMAGES = {
  heroPharmacist:
    'https://lh3.googleusercontent.com/aida/ALJJyrCY2waMtD4Pu68rOObtavIuDwglVQYh1nNTVOI9G7DlZkAd3pBKM-XWYV2onir9OtcMvRiwYVlCkFa-eRjIPVYuaH1lhhBDR_lZMMifhD3P6eJ2xu0K9welDNM2WDz0Vapd5qWZ_3SzBTcfOaoFLjXiir930doNDPezy1Im4yQ9Bmu2o0Vvz39MmrKvsLNAm2TWjJn4tVszyUgqHRKKNsX7Dmsk_0CxDPHyDvKcbUmuuD5ZtaD1nEng8A',
  catDiabetes:
    'https://lh3.googleusercontent.com/aida/ALJJyrAh_5qCkyF_ifGvevYKfWZ5DAstIvn0K1QtG5mzF5EvgW0N497FuXecqqorjrUk_h2yJpRFbrrczd8v5MTt_M3_0X-bo4AzvhEwJzYxmhbIezpvbJUq_sO8UfVFAHC0bHZ_f7IqqVDfI4y6S2IkC5WV6ahO_apuSH5S0KymvZlI_5YhEARq2SUHSnEAg0DF1jIuyqdwsGGEgzR-el1iZ-OfGBEU5EbEmJhojntMHmosUmTmd0y_',
  catCardiac:
    'https://lh3.googleusercontent.com/aida/ALJJyrAdT26gAh1SaQwPPs0U2b9IWP53KhMcr581oI8tPyk9oV3KophddUv0xCTn40SpuNyJgDya7nROdqHEzJ3JXoC1VLZ7YLAHs_USxWp7DrttaxZsSw3YnIb4hJB8wxbGsjXd5pzR50nIYJRXws1dBdcWxDuTIJkKPe2XFaP0PFgoQ-xNrkM1iSQZ1PvU1md2E1VmBdGAV-vb6BxRsBiq8KL6nuVgaR52_rIAg7-KxW09PO-JSDM',
  catSkincare:
    'https://lh3.googleusercontent.com/aida/ALJJyrDLGekHQLtXY_2NR0zLjwNJLZR0VQ_xZxTWwh8HNz7dvCh1Uu-Dm18SlucEjiqn5eG_6SPXfuRAkKV4YW1N1p5_bFq9X41naWZGjcCjGPzV0JZULm5yaFKf2Z3SzEprv4EvxVFJpzackQir2X-9jaCDEucdoYlXsvNMVC8uKDEWbbWy45F8O6Oj1DpKMBpjl3QsWrTWKfCXfdUqu5oPB4uBrTMOhdnwHJ200AUoAzyJXFi9c9SD',
  catPainRelief:
    'https://lh3.googleusercontent.com/aida/ALJJyrD05JUUEEL9fpL5dm2VFvZHEAbujyQScLda45mqOUmOSzAahr-MAqMlez-WNYCME48rQcJfK5tjmihUF-tGZcOwJ6fXmfLKyJQU_51F7svLoD-zcqFayPhDuH1brvySNV2E0eUiQhKAL59pbT5bG6Ly8OawhNgeh2lozWorbfEkpdW3YeMzlOWy3EdHo3b6VJ2bJLPu6nU7qrZpDXUMxOokUVLA6bn0mlQCKxM7-U6MlUOBC6V9zi1Y1A',
  catImmunity:
    'https://lh3.googleusercontent.com/aida/ALJJyrDu-r1GJdFguPYRo9kAlLhAXS9Vuca0Qj6B37KkuoRpkB4NUt_w_gh5SU58DETsqN8h9JNsWj5rDKS5_--d2smdKoCXE-ShKTawfLQ9yVQwWCAUsyx11IfIPul41Jfi6DDubmqv1o9jksb3lsR-I6KpWYLXk-VAPpp5_Z8Yk5JaZxnJpFvvQSKBRn-He73Sytd0LyzeoJgTSG91XAKsNgGBH4WTxBG7Bn6CCRVn275hCW6k_j1-',
  catBabyCare:
    'https://lh3.googleusercontent.com/aida/ALJJyrC7F769MdPBnZXkilIdzz3oWqxI3138ZbuMjDrUCLtZqFZP9GScN6dDtU55n6rpUwP6EnsHN3PQIOYDYcK49uwEw_bb5NiT_zAyoTqJlWN6J47MXxzrr-P3y_ORm98nOA17L_eg33zpS_QulrgqKW6WXgdIcunTyMAZcNWwqNnAert0E7hNR4rP4KLLHtme3pfW-AcMLKiKvTv2Y1BjkWh7bDlJytuNqFWVZnyINZ3R3UknClXOsQ',
  prodGlucometer:
    'https://lh3.googleusercontent.com/aida/ALJJyrByqToOKYNRMUll9qEI1jVF7Zb0Rsbuy6_KaBtyC9HlLzVcytdEGBc_dqL-i3KOtV3RvOZ3u7FRn4-VUfiIvtRViboB4dAFGbO2THNEANaT9enZwit8n4Inq6D9MNnjbBWyEXC95U8SZ0bTwfMJD2JOfBCiY5-hJd8JtZbO9Zn68OqJHhyCFulmAWkEZoBQDzY24YoICtfnJbzV7SiMrUfWfy-CoA-_J1KTUFgfKjJME7Q3VIt8drhn',
  prodOmega3:
    'https://lh3.googleusercontent.com/aida/ALJJyrCmaYNnG5ayUD1GPgfniRjq_ZL7kVlHDZrGXOZ1HyUXSxEbZvaAQrioUBrbBYNRTXJbnDc9jWo_3Hjh5r8jLF6bv4GGNkRUUMII7o_PZnAjbGte6zQQFReD_Pj4y9mFuivAZOjq4Pj24ygkwSTuyFCStGT5nHr5BL1USM1kNqA-QR_TnbCT9zXZOVb614B5xlNMf2OQguq3QMRVnq04wZvYmVVXT67ctBxQ5nJoDz83u0wWRg',
  prodThermometer:
    'https://lh3.googleusercontent.com/aida/ALJJyrB1f7nqcgjpL93IpKCoap-zGNRzXcn2_EGnTeTIo5WlwYG9GHgCCG6Gy4lwXLtdx7hj4ZBhjtvf88IlLlkfCublnSXCGode_aEr_ra9UvFZzitBHVb08VNZbTLzVWxjSvyDr6HGWTRJNRORSgy7JFZMlaFCxqHGY3A_U5bF36dGsSr6gC46eYtgFVlQaNhXzDc25YBjSjtA9sP23kAUC3q1_UUPerSuZE09Mh33ai-FvdZOqCA2dcwOMjU',
  prodVitaminD3:
    'https://lh3.googleusercontent.com/aida/ALJJyrDNj7txUKA6lxnytJ3i9ghzvHomWoG-DNaXadUWqFGJFTVKGNQM6WEa1lip88ot4Sko2oAxsND61EuCTsP5DHUg9ZKRqDU9DH7cmzhW718Mag5Mka8CxUAw_F9Za06iLff7it6PZymWOaQJJJl5fpUkv4E1TrJH8OIYgFwFVh6aMFK9pJEeJgEkZ-sxBn5SH17Uwm1sfn0R1v2RCYvmrf4L3i2mLyC4ariBEros_oOXevkDcO5-S_Ag',
  seasonalColdFlu:
    'https://lh3.googleusercontent.com/aida/ALJJyrDBhfchwQGfddxVJRsMNthlAQusNg_gMLYAKip0K6UtZRP-e67P58nbqmY3Va54xt3rqm21lbfJO_UA6uV0QX5QZg8OSIg0HNA7JirrvSNr4TgAJ_e9m4MxBQPDwq1y9DlMHRZCZLtSUgzRmjMd7z8aVDJsf9GePvI1SIP90dWNlZiCxoSgSAQWUW6QxsKtoN03-AYFaq7LkP1DjLPLej8J51n__qe02bXgrzhNJ3DnSzj3sd8eYsabiEXW',
  seasonalAllergy:
    'https://lh3.googleusercontent.com/aida/ALJJyrBDUUlmgNnaF5rM7yljM6qhhDA0X0YAPc0-siotzu6Z9RW3ZFwvWj1WfH_-SE8hbA9P01hOV4k_iNgdg1iHnBwaABNIePywIvkpzYLYP4bZqEgT7Vti-MTYEaPcUs9uT__JJdmmHOVlpdOo2FofYHqUroc7WS2UYPTunfdVP44KdoWUkd7_yE3zZD9ZepLsirENz9VXYqcjIAagMdeJEV7htamnHzsEyvxetUBUTWcnVmda4qDrq15dnQ',
  seasonalWellness:
    'https://lh3.googleusercontent.com/aida/ALJJyrABJHzWsPDa4NWhfTm6w8mx6x9ZSt9CIY1Pnm95eAzliL_HUkyZsre0tnPEdLJcD5kTsh60oY8Z536BRUHp82KfoGZaUsYJ8v68iDeKexBEck_x5BNJ0ubP6vOgbFrJ0v4joBtJ4Yr_dPCMv80FS7HVnxrmAOOa1ncFr1JNk2P8fp-1xAsEBzlmuJHl0t_xbr-hbU_AnWAKlzycYp51mkj2mx4Q6OtrjROk0n5cQj8UYAmTh6TsSdb6qOsR',
  prodBpMonitor:
    'https://lh3.googleusercontent.com/aida/ALJJyrB3xStiOR_2C4LXnRWQapZCT_aAszlm4c7bI6DN1GgOvR-AWaI2zQmsWKhmzMTVmehSgRAiGrjsqGHw8so2vRPJNNu1pnNLjIZKqc20CQ0Vi0V2kDLzCbpljKRMFpYnDz6h4ecqg3yHVkXZRYjj2h0OwbmsUFhqEzGo1rIfmKHYtCyDa-4-WlGhvHVMc7edLqrMXR50eRnnmo22xDEARv1Vf6DUrQlq__dXuiURO-EU8ZNH3X9cDDWV',
  prodProbiotic:
    'https://lh3.googleusercontent.com/aida/ALJJyrAkg6N_4r2c3zSgRoI7K-cEmJEXhX1Bd7umQXsRRsFRSO4fGHR6ThvKdg6-Ej1T2aqzUi8mwho9eL2nPtYOgBgXTJM6GmDbhmCS6cigPiBKZxd0Jh5cuIHHABEvqrpa4uL1P89pyo5bm7mLMnkhU_BiOtCq0ynLbbsl7gG26aoq_iMgOm3Tz1YSm7gh0qJhdfY5P1h-yXBaVjfAGzuQ03MlZzFoN-6FAOAHI8_Evb7sY1JAxXtXHvR-',
  prodElectrolyte:
    'https://lh3.googleusercontent.com/aida/ALJJyrDmAnmHC50KUxvl9N1ESVXzML0IdagO3BZQ9z_ii0K1ymN5CGlBzSPT70wlDIk_hQLr0WvYgtItXBvJ2SE7mOJAmzex_er4_1Y9xPdoHJHgJTKl9OdLpOJbvzfqpSpn-2Q40s-iQhqVXH4YfKUYKX3mCCtX9fJAY43FyYQJcxVfxSUVAyNrXuXZRHtaagFFUAHW3sZYoLz6ygcZc9YZHTmhdOdp96DXDmns8ay-Q0rPcObvQY3lpttu7g',
  prodSunscreen:
    'https://lh3.googleusercontent.com/aida/ALJJyrBVLULBCg6-XavGTC01mBorhSdnAkUDlp5Ff0UCjQ72gkxGMP0Dv2Fbs6f2Tat2UFk6KxRyQhtE7aA6FF1SoL_0TLwCsvS-XT7XVPK2gN2OBRIryNy9EsgMddFScyG_zQ-MJeDjXbuyQvElgX1CM50D5vr_mVvKOZNrkO5qQYUhgR6d6HoW_b1IS495g8CazeLc2AR1RphaDySqlUxnrslizOZefUtKForuDvp0ZFJfUt4hL-3iIz-v',
  doctorConsult1:
    'https://lh3.googleusercontent.com/aida/ALJJyrB4qS5quzYI-fbT9-MWev84lPLUPBnxslRhX4Xrc9IMeuts21s4HWYrso059Pgkw3zmckrtNYqbFKSsyG5LoGL3gOiV3_vavyfmL4tTDZIfU0B0kdTl8lE4ulayQd0rIBHYXB0_WgHKdkHn2FaGEMQ1CAgbq0IgOpLfJ-CiM7AhHPFuS7FPwY89-g34QGnqUlVTSixDCMczLn_O5rpVr2wItQO-ReqJYqpMRYrymJ3QZpeOkTjLp_h5nw',
  doctorConsult2:
    'https://lh3.googleusercontent.com/aida/ALJJyrAKfjyhr3ul1gRWSpEKZvlUSR1sqJ3IWSSOYD3JWhro8kCKNEh336pfkAKJ0DyI-x1-ewsyoGc_wERbLn_RC0hpmrNVGyxvwXIjV1bAK0ea3rFh4lBElqtVH0Lf4ofsVvNJgNytm6KRD8QDVMSS_wOUcne4V_p8SOZxsyp11CHtMvuDcNKvL97ZPJXC3mO6M7zwF2I8jL2BUYE8DPabUzhnMQKdHLgWtxEJ6YxNcKg3ldMCkUZ2VtXVFVM',
  deliveryTeam:
    'https://lh3.googleusercontent.com/aida/ALJJyrCXfC1YD5DWZM9BcEeJAbXTUKM78ie168U8tIm6Mzs2ZeRfkksY9VBJTb590SduV3gpOzWaqPvIp-WK9QnZvRH4VhXzIeYwNCpsvXajQOdv15cbLqkdQ3IMzjIO7yQWNt9y1ZKyNak8hFAAh3NcA4T9Q-J6IsMx_RAhx1AAo8Ubquzvv1F17A_ciAVPlBAPZKGkqPODbCOXC8hbc6Nt75fYZqPdBiYmJoEhuw_VToRHbXqGVL6s8A',
};

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'diabetes',
    name: 'Diabetes Care',
    bgClass: 'bg-cat-blue',
    image: IMAGES.catDiabetes,
    alt: 'Diabetes Care devices and supplies',
  },
  {
    id: 'cardiac',
    name: 'Cardiac Care',
    bgClass: 'bg-cat-mint',
    image: IMAGES.catCardiac,
    alt: 'Cardiac Care monitors and supplements',
  },
  {
    id: 'skincare',
    name: 'Skincare',
    bgClass: 'bg-cat-sand',
    image: IMAGES.catSkincare,
    alt: 'Clinical Skincare serums and creams',
  },
  {
    id: 'pain-relief',
    name: 'Pain Relief',
    bgClass: 'bg-cat-sage',
    image: IMAGES.catPainRelief,
    alt: 'Pain Relief balms and patches',
  },
  {
    id: 'immunity',
    name: 'Immunity & Vitamins',
    bgClass: 'bg-cat-lavender',
    image: IMAGES.catImmunity,
    alt: 'Immunity and Vitamins bottles',
  },
  {
    id: 'baby-care',
    name: 'Baby & Mother Care',
    bgClass: 'bg-cat-peach',
    image: IMAGES.catBabyCare,
    alt: 'Baby and Mother Care gentle essentials',
  },
];

export const PRODUCTS: ProductItem[] = [
  // Today's Best Offers (4 cards)
  {
    id: 'glucocheck-kit',
    name: 'GlucoCheck Smart Monitor Kit',
    fullName: 'GlucoCheck Smart Digital Monitor Kit (Glucometer + 25 Strips)',
    price: 1199,
    mrp: 1499,
    badge: '20% Off',
    badgeVariant: 'offer',
    section: 'offers',
    category: 'diabetes',
    image: IMAGES.prodGlucometer,
    alt: 'GlucoCheck Smart Digital Monitor Kit',
    manufacturer: 'CopperCells Diagnostics',
    packSize: '1 Meter + 25 Test Strips + Lancing Device',
    description:
      'ISO 15197:2015 compliant digital blood glucose monitor with 5-second rapid readout, no-coding strip insertion, and 450-reading clinical memory.',
    highlights: [
      '0.5 µL micro-sample volume',
      'Pre- and post-meal glucose tagging',
      '2-year manufacturer replacement warranty',
    ],
    prescriptionRequired: false,
  },
  {
    id: 'nordicpure-omega3',
    name: 'NordicPure Omega-3 Softgels',
    fullName: 'NordicPure Triple-Strength Omega-3 Fish Oil 60 Softgels',
    price: 649,
    mrp: 765,
    badge: '15% Off',
    badgeVariant: 'offer',
    section: 'offers',
    category: 'cardiac',
    seasonalTag: 'daily-wellness',
    image: IMAGES.prodOmega3,
    alt: 'NordicPure Omega-3 Softgels 60ct',
    manufacturer: 'NordicPure Clinical Labs',
    packSize: '60 Enteric-Coated Softgels',
    description:
      'Molecularly distilled marine Omega-3 delivering 540mg EPA and 360mg DHA per serving to support triglyceride balance, heart rhythm, and joint mobility.',
    highlights: [
      'Mercury-free heavy metal tested batch',
      'Enteric coating prevents fishy aftertaste',
      'GMP & FSSAI verified formulation',
    ],
    prescriptionRequired: false,
  },
  {
    id: 'thermosense-ir',
    name: 'ThermoSense IR Thermometer',
    fullName: 'ThermoSense Contactless Infrared Forehead Thermometer',
    price: 899,
    mrp: 1099,
    badge: '18% Off',
    badgeVariant: 'offer',
    section: 'offers',
    category: 'baby-care',
    seasonalTag: 'cold-flu',
    image: IMAGES.prodThermometer,
    alt: 'ThermoSense Contactless IR Thermometer',
    manufacturer: 'Dev MedTech Instruments',
    packSize: '1 Unit + 2 AAA Alkaline Cells',
    description:
      'Medical-grade non-contact infrared sensor delivering accurate 1-second temperature readings with silent night mode for sleeping infants and adults.',
    highlights: [
      'Dual Celsius / Fahrenheit switch',
      'Tri-color fever threshold alert screen',
      '32-reading clinical recall log',
    ],
    prescriptionRequired: false,
  },
  {
    id: 'vitamind3-drops',
    name: 'Vitamin D3 + K2 Oral Drops',
    fullName: 'Vitamin D3 + K2 MK-7 Clinical Oral Drops 30ml',
    price: 449,
    mrp: 510,
    badge: '12% Off',
    badgeVariant: 'offer',
    section: 'offers',
    category: 'immunity',
    seasonalTag: 'daily-wellness',
    image: IMAGES.prodVitaminD3,
    alt: 'D3 + K2 Clinical Oral Drops',
    manufacturer: 'CopperCells Nutraceuticals',
    packSize: '30ml Calibrated Glass Dropper',
    description:
      'High-bioavailability cholecalciferol paired with Menaquinone-7 in cold-pressed MCT oil for optimal calcium absorption and daily immune resilience.',
    highlights: [
      '1000 IU D3 + 55 mcg K2 per 0.5ml drop',
      'Sugar-free, preservative-free clean carrier',
      'Suitable for daily adult & senior dosing',
    ],
    prescriptionRequired: false,
  },

  // Our Best Seller Products (8 cards)
  {
    id: 'armcare-bp',
    name: 'ArmCare Digital BP Monitor',
    fullName: 'ArmCare Upper-Arm Oscillometric Blood Pressure Monitor',
    price: 1850,
    mrp: 2150,
    badge: 'Best Seller',
    badgeVariant: 'bestseller',
    section: 'bestsellers',
    category: 'cardiac',
    image: IMAGES.prodBpMonitor,
    alt: 'ArmCare Digital Blood Pressure Monitor',
    manufacturer: 'ArmCare Medical Systems',
    packSize: 'Monitor + Wide-Range Cuff (22-42cm) + USB-C Cable',
    description:
      'Clinically validated automated upper-arm blood pressure monitor featuring irregular heartbeat detection and dual-user 120-memory tracking.',
    highlights: [
      'WHO blood pressure classification bar',
      'Gentle inflation comfort technology',
      'Includes protective travel pouch',
    ],
    prescriptionRequired: false,
  },
  {
    id: 'florabalance-probiotic',
    name: 'FloraBalance Daily Probiotic',
    fullName: 'FloraBalance 30 Billion CFU Multi-Strain Probiotic Capsules',
    price: 780,
    mrp: 890,
    badge: 'Top Rated',
    badgeVariant: 'bestseller',
    section: 'bestsellers',
    category: 'immunity',
    seasonalTag: 'allergy',
    image: IMAGES.prodProbiotic,
    alt: 'FloraBalance 30B Daily Probiotic',
    manufacturer: 'BioFlora Therapeutics',
    packSize: '30 Delayed-Release Veg Capsules',
    description:
      'Shelf-stable 12-strain symbiotic formula with prebiotic chicory inulin engineered to survive stomach acid and restore gut flora balance.',
    highlights: [
      '30B CFU guaranteed through expiry',
      'Supports digestion & seasonal immunity',
      'Lactose-free and soy-free',
    ],
    prescriptionRequired: false,
  },
  {
    id: 'hydracell-electrolyte',
    name: 'HydraCell Electrolyte Sachets',
    fullName: 'HydraCell WHO-Formula Oral Rehydration Electrolyte Sachets',
    price: 295,
    mrp: 340,
    badge: 'Clinically Tested',
    badgeVariant: 'bestseller',
    section: 'bestsellers',
    category: 'pain-relief',
    seasonalTag: 'cold-flu',
    image: IMAGES.prodElectrolyte,
    alt: 'HydraCell Oral Electrolyte Sachets',
    manufacturer: 'CopperCells Clinical Care',
    packSize: 'Box of 15 Single-Serve Sachets (Mild Citrus)',
    description:
      'Balanced sodium-glucose-potassium hydration sachets formulated to replenish fluid and electrolyte loss during fever recovery, heat fatigue, or travel.',
    highlights: [
      'WHO low-osmolarity ORS ratio',
      'Zero artificial dyes or heavy sweeteners',
      'Dissolves cleanly in 200ml cool water',
    ],
    prescriptionRequired: false,
  },
  {
    id: 'dermashield-spf50',
    name: 'DermaShield SPF 50 Gel',
    fullName: 'DermaShield SPF 50 PA++++ Broad-Spectrum Mineral Gel',
    price: 540,
    mrp: 625,
    badge: 'Dermatologist Pick',
    badgeVariant: 'bestseller',
    section: 'bestsellers',
    category: 'skincare',
    image: IMAGES.prodSunscreen,
    alt: 'DermaShield SPF 50 Mineral Sunscreen',
    manufacturer: 'DermaShield Clinicals',
    packSize: '50g Airless Pump Tube',
    description:
      'Non-comedogenic, zero-white-cast dermatologist-tested sunscreen gel enriched with niacinamide and zinc oxide for sensitive, acne-prone skin.',
    highlights: [
      'UVA/UVB + Blue Light protection',
      'Fragrance-free & paraben-free',
      'Water-resistant up to 80 minutes',
    ],
    prescriptionRequired: false,
  },
  {
    id: 'bonestrength-d3',
    name: 'BoneStrength D3 30ml',
    fullName: 'BoneStrength High-Potency Cholecalciferol Drops 30ml',
    price: 390,
    mrp: 450,
    badge: 'Value Pack',
    badgeVariant: 'bestseller',
    section: 'bestsellers',
    category: 'pain-relief',
    seasonalTag: 'daily-wellness',
    image: IMAGES.prodVitaminD3,
    alt: 'BoneStrength D3 Dropper 30ml',
    manufacturer: 'CopperCells Nutraceuticals',
    packSize: '30ml Bottle (60 Daily Servings)',
    description:
      'Targeted Vitamin D3 supplementation to support bone density, muscular recovery, and joint comfort in adults with limited sun exposure.',
    highlights: [
      'Lab-verified potency certificate',
      'Easy sublingual drop absorption',
      'Ideal for winter & indoor schedules',
    ],
    prescriptionRequired: false,
  },
  {
    id: 'cardiopure-epadha',
    name: 'CardioPure EPA+DHA 90ct',
    fullName: 'CardioPure Ultra-Refined EPA + DHA Cardiac Softgels 90ct',
    price: 920,
    mrp: 1080,
    badge: 'Heart Health',
    badgeVariant: 'bestseller',
    section: 'bestsellers',
    category: 'cardiac',
    image: IMAGES.prodOmega3,
    alt: 'CardioPure EPA DHA Capsules',
    manufacturer: 'NordicPure Clinical Labs',
    packSize: '90 Softgel Capsules (45-Day Supply)',
    description:
      'High-concentration 3:2 EPA to DHA clinical lipid support softgels crafted for long-term cardiovascular maintenance and endothelial wellness.',
    highlights: [
      'IFOS 5-star purity standard',
      'Enriched with natural mixed tocopherols',
      'Tamper-evident induction seal',
    ],
    prescriptionRequired: false,
  },
  {
    id: 'sugartrack-kit',
    name: 'SugarTrack Test Kit + Strips',
    fullName: 'SugarTrack Digital Glucometer + 50 Lancet & Strip Value Kit',
    price: 1350,
    mrp: 1599,
    badge: 'Fast Dispatch',
    badgeVariant: 'bestseller',
    section: 'bestsellers',
    category: 'diabetes',
    image: IMAGES.prodGlucometer,
    alt: 'SugarTrack Strips 50 Pack',
    manufacturer: 'CopperCells Diagnostics',
    packSize: '1 Monitor + 50 Strips + 50 Sterile Lancets',
    description:
      'Complete monthly diabetes monitoring bundle featuring gold-electrode test strips for steady, low-variance fasting and post-prandial tracking.',
    highlights: [
      'Strip ejector button for hygienic disposal',
      '7-, 14-, and 30-day rolling averages',
      '2-hour express dispatch eligible',
    ],
    prescriptionRequired: false,
  },
  {
    id: 'tempscan-dual',
    name: 'TempScan Dual Thermometer',
    fullName: 'TempScan Forehead & Ear Dual-Mode Clinical Thermometer',
    price: 1050,
    mrp: 1250,
    badge: 'Family Care',
    badgeVariant: 'bestseller',
    section: 'bestsellers',
    category: 'baby-care',
    seasonalTag: 'allergy',
    image: IMAGES.prodThermometer,
    alt: 'TempScan Dual-Mode Thermometer',
    manufacturer: 'Dev MedTech Instruments',
    packSize: '1 Thermometer + Magnetic Probe Cap',
    description:
      'Versatile pediatric and adult thermometer switching seamlessly between contactless forehead scanning and tympanic ear measurement.',
    highlights: [
      'Auto-detects ear vs forehead mode',
      'Soft backlit OLED display',
      'CE & ISO 13485 certified accuracy',
    ],
    prescriptionRequired: false,
  },
];

export const SEASONAL_SOLUTIONS: SeasonalSolution[] = [
  {
    id: 'cold-flu',
    title: 'Cold & Flu Relief',
    description: 'Targeted decongestants, lozenges, and steam essentials.',
    image: IMAGES.seasonalColdFlu,
    alt: 'Warm herbal relief for cold and flu',
    cardClass: 'bg-teal-soft',
    titleClass: 'text-on-teal-soft',
    categoryFilter: 'pain-relief',
  },
  {
    id: 'allergy',
    title: 'Allergy Care',
    description: 'Non-drowsy antihistamines and saline nasal sprays.',
    image: IMAGES.seasonalAllergy,
    alt: 'Man breathing fresh morning air allergy-free',
    cardClass: 'bg-sand',
    titleClass: 'text-on-surface',
    categoryFilter: 'baby-care',
  },
  {
    id: 'daily-wellness',
    title: 'Daily Wellness',
    description: 'Daily multivitamins, probiotics, and hydration formulas.',
    image: IMAGES.seasonalWellness,
    alt: 'Healthy daily wellness lifestyle portrait',
    cardClass: 'bg-surface border border-outline-light',
    titleClass: 'text-on-surface',
    categoryFilter: 'immunity',
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Ananya Deshmukh',
    role: 'Verified Buyer',
    quote:
      "Uploaded my father's cardiac prescription at 9 AM and received sealed, temperature-checked medicines before 11 AM. Remarkably dependable.",
    rating: 5,
  },
  {
    id: 'rev-2',
    author: 'Rohan Kulkarni',
    role: 'Verified Buyer',
    quote:
      'The pharmacist call-back helped clarify my Vitamin D3 dosage right away. Clean packaging and transparent INR pricing on coppercells.in.',
    rating: 5,
  },
  {
    id: 'rev-3',
    author: 'Meera Nair',
    role: 'Verified Buyer',
    quote:
      'My go-to online pharmacy for monthly diabetes strips and skincare. Never had a single expired or tampered batch.',
    rating: 5,
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How do I order prescription medicines on Dev Medical?',
    answer:
      'Click "Order via Prescription" in the header, upload a clear photo or PDF of your doctor\'s prescription, and our licensed pharmacist team will verify and confirm your order within minutes.',
    defaultOpen: true,
  },
  {
    id: 'faq-2',
    question: 'Are all medicines and supplements 100% genuine?',
    answer:
      'Yes. Every product at Dev Medical is sourced directly from authorised pharmaceutical manufacturers and undergoes batch and expiry verification before dispatch.',
  },
  {
    id: 'faq-3',
    question: 'Where is 2-hour express delivery available?',
    answer:
      '2-hour express doorstep delivery is available across Mumbai, Bengaluru, Delhi NCR, Pune, and Hyderabad for orders placed between 7:00 AM and 10:00 PM.',
  },
  {
    id: 'faq-4',
    question: "Can I consult a doctor if I don't have a prescription?",
    answer:
      'Yes. Book an instant video consultation with a certified General Physician through our Consult Doctor section to receive a valid digital prescription.',
  },
];

export interface PolicyContent {
  id: 'verification' | 'returns' | 'privacy' | 'terms';
  title: string;
  updated: string;
  sections: { heading: string; body: string }[];
}

export const POLICIES: Record<PolicyContent['id'], PolicyContent> = {
  verification: {
    id: 'verification',
    title: 'Prescription Verification Standards',
    updated: 'Effective January 2026',
    sections: [
      {
        heading: 'Registered Pharmacist Review',
        body: 'Every Schedule H and H1 prescription uploaded to Dev Medical (coppercells.in) is reviewed by a state-registered pharmacist prior to dispensing. Orders are checked for patient name, doctor registration number, date of issue, and clear dosage instructions.',
      },
      {
        heading: 'Batch & Cold-Chain Assurance',
        body: 'Temperature-sensitive items such as insulins and biologics are dispatched in calibrated insulated pouches with tamper-evident seals and minimum 9-month remaining shelf life.',
      },
    ],
  },
  returns: {
    id: 'returns',
    title: 'Return & Refund Policy',
    updated: 'Effective January 2026',
    sections: [
      {
        heading: '7-Day Sealed Product Returns',
        body: 'Unopened healthcare devices, supplements, and OTC items with intact factory seals may be returned within 7 days of delivery for a full refund to your original payment method.',
      },
      {
        heading: 'Damaged or Incorrect Batch Replacement',
        body: 'If an item arrives damaged or differs from your verified prescription, contact care@coppercells.in within 48 hours for a free priority 2-hour replacement.',
      },
    ],
  },
  privacy: {
    id: 'privacy',
    title: 'Patient Data & Privacy Policy',
    updated: 'Effective January 2026',
    sections: [
      {
        heading: 'Encrypted Prescription Records',
        body: 'Uploaded prescriptions, consultation notes, and diagnostic history are encrypted at rest and accessed strictly by licensed pharmacists and consulting physicians involved in your care.',
      },
      {
        heading: 'Zero Third-Party Ad Sharing',
        body: 'Dev Medical never sells or shares patient health information with advertising networks or external marketers.',
      },
    ],
  },
  terms: {
    id: 'terms',
    title: 'Terms of Service',
    updated: 'Effective January 2026',
    sections: [
      {
        heading: 'Tele-Pharmacy & Consultation Scope',
        body: 'Video consultations on Dev Medical are intended for non-emergency primary care and prescription renewal. In the event of an acute medical emergency, please seek immediate in-person hospital care.',
      },
      {
        heading: 'Delivery Windows',
        body: '2-hour express dispatch applies to verified orders within serviced metropolitan PIN codes between 7:00 AM and 10:00 PM IST.',
      },
    ],
  },
};
