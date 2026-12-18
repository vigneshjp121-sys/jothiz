const products = [
  {
    id: 6,
    name: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை - 1 kg பேக் (குறைந்தபட்சம் 5 kg)",
    en_name: "Kavundapadi Country Sugar - 1 kg Pack (Minimum 5 kg Order)",
    category: "குடும்பம் & சோதனை பேக் (1 kg Pack • Min 5 kg)",
    image: "images/jothiz-pouches-2.jpg",
    badge: "Min 5 kg • ₹75/kg",
    points: [
      "குடும்ப உபயோகம் & சோதனை ஆர்டர்களுக்கு ஏற்ற தனித்தனி 1 kg சுத்தமான பவுச் பேக்குகள்",
      "1 kg பேக் ₹75 வீதம் — குறைந்தபட்ச ஆர்டர் 5 kg (₹375 முதல்)",
      "5 kg, 6 kg, 7 kg, 8 kg அல்லது 9 kg என உங்கள் தேவைக்கேற்ப தேர்வு செய்யலாம்",
      "India Post அல்லது 10 கி.மீ-க்குள் நேரடி டெலிவரி (டெலிவரி கட்டணம் தனி)"
    ],
    en_points: [
      "Individual 1 kg hygienic sealed pouches ideal for families & trial orders",
      "₹75 per 1 kg pack — Minimum order 5 kg (starting at ₹375)",
      "Select 5 kg, 6 kg, 7 kg, 8 kg, or 9 kg in separate 1 kg packs",
      "India Post delivery or direct delivery within 10 km (delivery charge applies)"
    ],
    priceOptions: [
      { label: "5 kg (5 x 1 kg பேக் - ₹75 / kg)", en_label: "5 kg (5 x 1 kg Packs - ₹75/kg)", price: 375, vImage: "images/jothiz-pouches-2.jpg" },
      { label: "6 kg (6 x 1 kg பேக் - ₹75 / kg)", en_label: "6 kg (6 x 1 kg Packs - ₹75/kg)", price: 450, vImage: "images/jothiz-pouches-2.jpg" },
      { label: "7 kg (7 x 1 kg பேக் - ₹75 / kg)", en_label: "7 kg (7 x 1 kg Packs - ₹75/kg)", price: 525, vImage: "images/jothiz-pouches-2.jpg" },
      { label: "8 kg (8 x 1 kg பேக் - ₹75 / kg)", en_label: "8 kg (8 x 1 kg Packs - ₹75/kg)", price: 600, vImage: "images/jothiz-pouches-2.jpg" },
      { label: "9 kg (9 x 1 kg பேக் - ₹75 / kg)", en_label: "9 kg (9 x 1 kg Packs - ₹75/kg)", price: 675, vImage: "images/jothiz-pouches-2.jpg" }
    ],
    displayPrice: "₹375 (5 kg Min - ₹75/kg)",
    topSeller: false,
    type: "shop",
    gi: true,
    origin: "Kavundapadi GI Farm"
  },
  {
    id: 1,
    name: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை - 10 kg ஆரம்ப மொத்த பேக்",
    en_name: "Kavundapadi Country Sugar - 10 kg Starter Pack",
    category: "ஆரம்ப மொத்த பேக் (Starter Wholesale)",
    image: "images/jothiz-pouches-1.jpg",
    badge: "₹70 / kg Pack",
    points: [
      "சிறிய டீக்கடைகள், கஃபேக்கள் & பெரிய குடும்பங்களுக்கு ஏற்ற தொடக்க அளவு",
      "1 கிலோ ₹70 வீதம் (10 kg பேக் மொத்தம் ₹700)",
      "வலுவான 5-பிளை அட்டைப்பெட்டி & சுத்தமான பாலித்தீன் பவுச் பேக்கிங்",
      "India Post அல்லது 10 கி.மீ-க்குள் நேரடி டெலிவரி (டெலிவரி கட்டணம் தனி)"
    ],
    en_points: [
      "Ideal starter volume for small tea shops, cafes & joint families",
      "Only ₹700 (₹70/kg direct farm pack rate)",
      "Heavy-duty 5-ply protective box with hygienic sealed pouch packs",
      "India Post delivery or direct delivery within 10 km (delivery charge applies)"
    ],
    priceOptions: [
      { label: "10 kg ஆரம்ப மொத்த பாக்ஸ் (₹70 / kg)", en_label: "10 kg Starter Pack (₹70/kg)", price: 700, vImage: "images/jothiz-pouches-1.jpg" }
    ],
    displayPrice: "₹700 (10 kg - ₹70/kg)",
    topSeller: true,
    type: "shop",
    gi: true,
    origin: "Kavundapadi GI Farm"
  },
  {
    id: 2,
    name: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை - 20 kg வணிக பேக்",
    en_name: "Kavundapadi Country Sugar - 20 kg Commercial Pack",
    category: "வணிக பேக் (Tea Shop & Bakery Choice)",
    image: "images/jothiz-pouches-3.jpg",
    badge: "₹70 / kg Commercial",
    points: [
      "தினசரி டீக்கடைகள், பேக்கரிகள், இனிப்பகங்களுக்கு வாடிக்கையாளர் விருப்பமான பேக்",
      "1 கிலோ ₹70 வீதம் (20 kg வணிக பேக் மொத்தம் ₹1,400)",
      "ஈரப்பதம் புகாத இரட்டை பாதுகாப்பு பேக்கிங்",
      "India Post, லாரி பார்சல் அல்லது 10 கி.மீ-க்குள் நேரடி டெலிவரி (டெலிவரி கட்டணம் தனி)"
    ],
    en_points: [
      "Most popular monthly choice for daily tea stalls, cafes & bakeries",
      "Only ₹1,400 (₹70/kg commercial pack rate)",
      "Moisture-proof sealed pouches with dual protective inner packaging",
      "India Post, Lorry Parcel or direct delivery within 10 km (delivery charge applies)"
    ],
    priceOptions: [
      { label: "20 kg வணிக பேக் (₹70 / kg)", en_label: "20 kg Commercial Pack (₹70/kg)", price: 1400, vImage: "images/jothiz-pouches-3.jpg" }
    ],
    displayPrice: "₹1,400 (20 kg - ₹70/kg)",
    topSeller: true,
    type: "shop",
    gi: true,
    origin: "Kavundapadi GI Farm"
  },
  {
    id: 5,
    name: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை - 30 kg சிறப்பு மூட்டை",
    en_name: "Kavundapadi Country Sugar - 30 kg Branded Sack",
    category: "சிறப்பு விலை மூட்டை (Special Offer 30kg Sack)",
    image: "images/jothiz-30kg-sack.jpg",
    badge: "Special ₹1,950",
    points: [
      "அசல் JOTHIZ முத்திரையிட்ட 30 kg நெசவு சாக்கு மூட்டை & உள்ளே ஈரப்பதம் புகாத லைனர்",
      "சிறப்பு விலை வெறும் ₹1,950 மட்டுமே (1 கிலோ ₹65)",
      "டீக்கடைகள், பேக்கரிகள், இனிப்பகங்கள் & இயற்கை அங்காடிகளுக்கு மிகச் சிறந்த தேர்வு",
      "லாரி பார்சல் அல்லது India Post மூலம் விரைவான பாதுகாப்பான டெலிவரி"
    ],
    en_points: [
      "Authentic JOTHIZ branded 30 kg woven sack with moisture-proof inner liner",
      "Special direct offer price: Only ₹1,950 (₹65/kg)",
      "Ideal size for tea stalls, bakeries, sweet shops & organic stores",
      "Fast dispatch via Lorry Parcel or India Post with live weighing video"
    ],
    priceOptions: [
      { label: "30 kg சிறப்பு மூட்டை (₹1,950 - ₹65 / kg)", en_label: "30 kg Branded Sack (₹1,950 - ₹65/kg)", price: 1950, vImage: "images/jothiz-30kg-sack.jpg" }
    ],
    displayPrice: "₹1,950 (30 kg - Special)",
    topSeller: true,
    type: "heavy",
    gi: true,
    origin: "Kavundapadi GI Farm"
  },
  {
    id: 3,
    name: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை - 50 kg பண்ணை மூட்டை",
    en_name: "Kavundapadi Country Sugar - 50 kg Farm Sack",
    category: "பண்ணை மூட்டை (Wholesale 50 kg Sack)",
    image: "images/jothiz-50kg-sack.jpg",
    badge: "50 kg • ₹63/kg",
    points: [
      "பேக்கரிகள், இனிப்பகங்கள், சுபமுகூர்த்த சமையல் & இயற்கை அங்காடிகளுக்கு",
      "1 கிலோ வெறும் ₹63 வீதம் (₹3,750-க்கு பதிலாக வெறும் ₹3,150 - ₹600 சேமிப்பு!)",
      "வலுவான சாக்கு & உள்ளே காற்று புகாத பாலிதீன் லைனர் பாதுகாப்பு",
      "லாரி சர்வீஸ் (VRL, ABT, ARC, Kranti) மூலம் மிகக் குறைந்த வாடகையில் டெலிவரி"
    ],
    en_points: [
      "Perfect for bakeries, sweet stalls, wedding catering & organic shops",
      "Only ₹3,150 (₹63/kg - Save ₹600 compared to 1 kg pack rate)",
      "Heavy-duty woven sack with sealed inner moisture liner",
      "Economical lorry transport delivery (VRL, ABT, ARC, Kranti, MPS)"
    ],
    priceOptions: [
      { label: "50 kg பண்ணை சாக்கு மூட்டை (₹63 / kg)", en_label: "50 kg Farm Sack (₹63/kg)", price: 3150, vImage: "images/jothiz-50kg-sack.jpg" }
    ],
    displayPrice: "₹3,150 (50 kg - ₹63/kg)",
    topSeller: false,
    type: "heavy",
    gi: true,
    origin: "Kavundapadi GI Farm"
  },
  {
    id: 4,
    name: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை - 100 kg மெகா மூட்டை (2 x 50kg)",
    en_name: "Kavundapadi Country Sugar - 100 kg Mega Pack (2 x 50kg)",
    category: "மெகா சப்ளை (Manufacturer Direct Rate)",
    image: "images/jothiz-100kg-sack.jpg",
    badge: "2×50kg • ₹62/kg",
    points: [
      "இனிப்பக தயாரிப்பாளர்கள், மொத்த விநியோகஸ்தர்கள் & பெரும் திருமண விசேஷங்களுக்கு",
      "1 கிலோ வெறும் ₹62 வீதம் (₹7,500-க்கு பதிலாக வெறும் ₹6,200 - ₹1,300 சேமிப்பு!)",
      "2 x 50kg வலுவான டபுள் சாக்கு மூட்டைகளில் நேரடி பண்ணை சப்ளை",
      "உங்கள் ஊர் லாரி குடோன் அல்லது கடைக்கே நேரடி லாரி டெலிவரி"
    ],
    en_points: [
      "Wholesale distributors, sweet manufacturers & grand temple events",
      "Only ₹6,200 (₹62/kg - Save ₹1,300 directly from origin!)",
      "2 x 50kg Heavy-duty export quality sacks dispatched directly from farm",
      "Direct lorry transport delivery to your town godown / storefront"
    ],
    priceOptions: [
      { label: "100 kg மெகா மூட்டை (2 x 50kg - ₹62 / kg)", en_label: "100 kg Mega Pack (2 x 50kg - ₹62/kg)", price: 6200, vImage: "images/jothiz-100kg-sack.jpg" }
    ],
    displayPrice: "₹6,200 (100 kg - ₹62/kg)",
    topSeller: false,
    type: "heavy",
    gi: true,
    origin: "Kavundapadi GI Farm"
  }
];

// Helper to get products by filter & search
let currentSearchQuery = '';
function getFilteredProducts(filter) {
  let list = products;
  if (filter === 'shop') list = products.filter(p => [6, 1, 2].includes(p.id));
  else if (filter === 'heavy') list = products.filter(p => [5, 3, 4].includes(p.id));
  else if (filter === 'catering') list = products.filter(p => [2, 5, 3, 4].includes(p.id));

  if (currentSearchQuery) {
    const q = currentSearchQuery.toLowerCase();
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.en_name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.displayPrice.toLowerCase().includes(q) ||
      p.points.some(pt => pt.toLowerCase().includes(q)) ||
      p.en_points.some(pt => pt.toLowerCase().includes(q))
    );
  }
  return list;
}

function setProductSearch(val) {
  currentSearchQuery = (val || '').trim();
  const clearBtn = document.getElementById('productSearchClear');
  if (clearBtn) clearBtn.style.display = currentSearchQuery ? 'inline-flex' : 'none';
  renderProducts();
  initReveal();
}

function clearProductSearch() {
  const input = document.getElementById('productSearchInput');
  if (input) input.value = '';
  setProductSearch('');
}

let currentFilter = 'all';
function setFilter(f) {
  currentFilter = f;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-filter') === f);
  });
  renderProducts();
  initReveal();
}

let cart = [];
let p_mode = "Direct Payment (Cash on Delivery)";
let activeVarietyId = null;

/* --- FAQ & Quotes Logic --- */
const faqs = [
  {
    q_ta: "குறைந்தபட்ச ஆர்டர் அளவு (Minimum Order Quantity - MOQ) என்ன?",
    q_en: "What is the Minimum Order Quantity (MOQ)?",
    a_ta: "1 kg பேக்குகள் (₹75/kg) கிடைக்கும் — ஆனால் குறைந்தபட்ச ஆர்டர் அளவு 5 kg (₹375) ஆகும். மேலும் 10kg (₹700), 20kg (₹1,400), 30kg (₹1,950), 50kg (₹3,150), 100kg (₹6,200) மற்றும் பல டன்கள் வரை சப்ளை செய்கிறோம்.",
    a_en: "1 kg packs are available at ₹75/kg with a minimum order of 5 kg (₹375). We also supply 10 kg (₹700), 20 kg (₹1,400), 30 kg (₹1,950), 50 kg (₹3,150), 100 kg (₹6,200) and multi-ton orders."
  },
  {
    q_ta: "போக்குவரத்து & நேரடி டெலிவரி எவ்வாறு நடைபெறுகிறது? (10 கி.மீ சுற்றளவு)",
    q_en: "How does delivery, transport, and local 10 km direct delivery work?",
    a_ta: "1A, அண்ணமார் கோயில் தெரு, பொம்மன்பட்டி (முத்துக்குமாரசாமி கோவில் அருகில்), கவுந்தப்பாடி (அஞ்சல்), ஈரோடு முகவரியிலிருந்து 10 கி.மீ சுற்றளவிற்குள் நேரடி டெலிவரி வசதி உண்டு (டெலிவரி கட்டணம் தனி / வாடிக்கையாளர் செலுத்த வேண்டும்). வெளியூர் ஆர்டர்களுக்கு 5kg (1kg×5), 10kg & 20kg பேக்குகள் India Post மூலமும், 30kg, 50kg & 100kg மூட்டைகள் லாரி பார்சல் (VRL, ABT, ARC, Kranti, MPS) மூலமும் அனுப்பப்படுகிறது.",
    a_en: "Direct delivery is available within 10 km of our location (1A, Annamar Koil Street, Bommanpatti, Near Muthukumarasamy Temple, Kavindapadi (PO), Erode) with an applicable paid delivery charge. For outstation orders, 5 kg (1kg × 5), 10 kg and 20 kg packs ship via India Post, while 30 kg, 50 kg and 100 kg sacks ship via Lorry Parcel (VRL, ABT, ARC, Kranti, MPS)."
  },
  {
    q_ta: "மூட்டை எடைக்கான நேரடி வீடியோ ஆதாரம் & லாரி பில் கிடைக்குமா?",
    q_en: "Will I receive live weighing proof video and lorry parcel receipt (LR)?",
    a_ta: "நிச்சயமாக! உங்கள் மூட்டைகள் நேரடி தராசில் எடையிடப்படும் நேரடி வீடியோ, பார்சல் பேக்கிங் புகைப்படம் மற்றும் அதிகாரப்பூர்வ லாரி பில் (LR Copy) அல்லது தபால் ரசீது வாட்ஸ்அப்பில் உடனடியாக பகிரப்படும். அதில் நீங்கள் பார்சலை எளிதாக டிராக் செய்து பெறலாம்.",
    a_en: "Yes, 100%! We share the live digital weighing scale video, package photos, and official Lorry Receipt (LR copy) or India Post receipt directly on your WhatsApp so you can monitor transit."
  },
  {
    q_ta: "பணம் செலுத்தும் முறை (Payment Method) என்ன?",
    q_en: "What is the payment method?",
    a_ta: "நேரடி கட்டணம் (Direct Payment / Cash on Delivery) மட்டுமே — பார்சல் உங்கள் கைக்கு கிடைத்ததும் அல்லது நேரடியாகப் பெற்றுக்கொள்ளும்போது பணம் செலுத்தலாம்.",
    a_en: "Direct Payment only (Cash on Delivery / direct cash payment upon receiving your order or at farm pick-up)."
  }
];

const quotes = [
  { ta: "வாடும் பயிரைக் கண்டபோதெல்லாம் வாடினேன். - வள்ளலார்", en: "I withered whenever I saw a withering crop. - Vallalar" },
  { ta: "பசியால் வருந்துவோருக்கு உணவிடுவது சிறந்த அறம்.", en: "Feeding those who suffer from hunger is the best virtue." },
  { ta: "அருட்பெருஞ்ஜோதி தனிப்பெருங்கருணை.", en: "Arutperunjothi Thanipperungarunai (Divine Light & Mercy)." },
  { ta: "உயிர்க்கொலை செய்யாதீர், அதுவே சிறந்த தர்மம்.", en: "Do not kill any living being; that is the greatest dharma." },
  { ta: "கலப்படமற்ற உணவே ஆரோக்கியத்தின் அடிப்படை.", en: "Unadulterated food is the foundation of health." }
];

function initFAQs() {
  const container = document.getElementById('faqContainer');
  if (!container) return;
  container.innerHTML = faqs.map((f, i) => `
        <div class="faq-item reveal">
          <div class="faq-question" onclick="this.parentElement.classList.toggle('active')">
            <span class="faq-q-text">${currentLang === 'ta' ? f.q_ta : f.q_en}</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
          </div>
          <div class="faq-answer">
            <p class="faq-a-text">${currentLang === 'ta' ? f.a_ta : f.a_en}</p>
          </div>
        </div>
      `).join('');
}

function initQuote() {
  const el = document.getElementById('spiritQuote');
  if (!el) return;
  const q = quotes[Math.floor(Math.random() * quotes.length)];
  el.innerText = currentLang === 'ta' ? q.ta : q.en;
}

/* --- Language Logic --- */
let currentLang = 'ta';
function setLang(l) {
  currentLang = l;
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.classList.toggle('active', b.innerText.toLowerCase() === l);
  });

  const t = {
    en: {
      title: "JOTHIZ | Pure Kavundapadi Country Sugar — Erode Direct Farm Supply",
      faq: "Frequently Asked Questions",
      hero_p: "Pure Kavundapadi Country Sugar — Direct Farm Wholesale Supply",
      products: "Kavundapadi Country Sugar Wholesale Packs & Sacks",
      products_p: "Direct Farm Production: ₹62 to ₹75 / kg • 1kg Pack (Min 5kg), 10kg, 20kg, 30kg, 50kg, 100kg • Lorry Transport, India Post & 10 km Direct Delivery (Paid)",
      phi_h2: "Meeting Ground of the Soul Light",
      phi_p: '\"The philosophy of Vallalar, who revealed the truth of Arutperunjothi Thanipperungarunai to the world, is our foundation. Supplying clean, unadulterated natural sugar directly to tea shops, bakeries and homes is our life mission.\"',
      phi_high: "Purity • Compassion • Trust",
      enq_h2: "Direct Contact & Wholesale Inquiry",
      enq_p: "Visit or contact us directly, or fill the form below for multi-ton custom orders.",
      enq_name: "Business / Shop Name",
      enq_phone: "Contact Mobile Number",
      enq_msg: "Required Quantity & Town Location",
      marquee: "• Pure Kavundapadi Country Sugar Supply • 1kg Pack (Min 5kg at ₹75/kg), 10kg, 20kg, 30kg, 50kg, 100kg • Direct Farm Rates (₹62-₹75/kg) • Within 10 km Direct Delivery (Paid Delivery Charge) • Lorry Transport & India Post",
      footer_copy: "© 2026 JOTHIZ. All Rights Reserved.",
      cart_title: "Your Cart",
      cart_total: "Wholesale Total:",
      checkout: "Place Order",
      var_title: "Select Sack Volume",
      add_to_cart: "Add to Cart",
      cust_name: "Business / Customer Name",
      cust_phone: "Contact Number",
      cust_addr: "Full Delivery Address / Town (with PIN code)",
      pay_mode: "Payment Mode",
      btn_wa: "Order via WhatsApp",
      btn_email: "Send Inquiry via Email",
      live_img_msg: "📸 Live weighing scale video & Lorry / Postal receipt sent on WhatsApp!",
      img_disclaimer: "🚛 Lorry Parcel & India Post Delivery • 100% Direct Farm Origin",
      story_h2: "Our Story",
      story_p1: "JOTHIZ is not just a business; it is a sacred trust delivering authentic GI Tagged Kavundapadi Country Sugar directly from cane farmers to tea shops, bakeries, sweet stalls and commercial buyers across India.",
      story_p2: "By eliminating middlemen commissions, we ensure maximum freshness, pure wood-fired boiling without sulfur or bleaching chemicals, and the lowest wholesale price.",
      test_h2: "Customer Experiences",
      test_p: "Real feedback from tea stalls, bakeries and wholesale buyers",
      promo_bar: "🌾 Pure Kavundapadi Country Sugar Direct Farm Supply • 10kg, 20kg, 30kg, 50kg, 100kg Sacks • Tea Shops, Bakeries & Retailers • Lorry Transport & India Post • WhatsApp: 88386 62641",
      trust_promise: "Try one pack or sack - Our authentic Kavundapadi quality will win your lifelong trust!",
      promo_m_h: "30 kg Special Price ₹1,950!",
      promo_m_p: "Order our authentic 30 kg Kavundapadi Country Sugar branded sack today for just ₹1,950!",
      gallery_h2: "Actual Product & Packaging Photos",
      gallery_p: "Direct Farm Origin • Hygienic Sealed Pouches & JOTHIZ 30 kg Branded Sacks (Click any photo to zoom)",
      pil1_t: "GI Tagged Origin",
      pil1_d: "Authentic Kavundapadi Sugar",
      pil2_t: "Farmer Direct Supply",
      pil2_d: "Zero Middlemen Commission",
      pil3_t: "Moisture-Proof Sacks",
      pil3_d: "Heavy-duty gunny & food liner",
      pil4_t: "Lorry Transport & Postal",
      pil4_d: "Delivered to your town godown",
      pil5_t: "Direct Wholesale Price",
      pil5_d: "₹62 to ₹75 / kg Factory Rate",
      pil6_t: "Tea Stall Grade",
      pil6_d: "Milk will never curdle",
      pil7_t: "Live Weighing Video",
      pil7_d: "Scale proof on WhatsApp",
      pil8_t: "Direct Payment (COD)",
      pil8_d: "Pay directly on delivery or pick-up"
    },
    ta: {
      title: "JOTHIZ | கவுந்தப்பாடி நாட்டுச் சர்க்கரை நேரடி பண்ணை சப்ளை (10kg, 20kg, 30kg, 50kg, 100kg)",
      faq: "அடிக்கடி கேட்கப்படும் கேள்விகள் (FAQs)",
      hero_p: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை நேரடி பண்ணை சப்ளை (Wholesale)",
      products: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை மொத்த மூட்டைகள் (Wholesale Packs)",
      products_p: "நேரடி பண்ணை மொத்த விலை: ₹62 முதல் ₹75/kg • 1kg பேக் (Min 5kg), 10kg, 20kg, 30kg, 50kg, 100kg • லாரி பார்சல், தபால் & 10 கி.மீ-க்குள் நேரடி டெலிவரி (கட்டணம் தனி)",
      phi_h2: "ஆன்ம ஒளியின் சங்கமம்",
      phi_p: '\"அருட்பெருஞ்ஜோதி தனிப்பெருங்கருணை என்ற உண்மையை உலகிற்கு உணர்த்திய வள்ளலாரின் கொள்கையே எமது அடித்தளம். சுத்தமான, கலப்படமற்ற நாட்டுச் சர்க்கரையை டீக்கடைகள், பேக்கரிகள் மற்றும் இல்லங்களுக்கு நேரடியாக வழங்குவதே எமது வாழ்நாள் பணி.\"',
      phi_high: "தூய்மை • உயிர்நேயம் • நம்பிக்கை",
      enq_h2: "நேரடி தொடர்பு & விசாரணை (Direct Contact & Inquiry)",
      enq_p: "நேரடி தொடர்பு கொள்ளவும் அல்லது பல டன்கள் அளவிலான விநியோகத்திற்கு கீழே உள்ள படிவத்தை பூர்த்தி செய்யவும்.",
      enq_name: "கடை / நிறுவனப் பெயர் (Business Name)",
      enq_phone: "தொடர்பு எண் (Contact Mobile)",
      enq_msg: "தேவையான மூட்டைகள் அளவு & ஊர் விவரம்",
      marquee: "• அருட்பெருஞ்ஜோதி தனிப்பெருங்கருணை • அசல் கவுந்தப்பாடி நாட்டுச் சர்க்கரை (1kg பேக் Min 5kg, 10kg, 20kg, 30kg, 50kg, 100kg) • ₹62 - ₹75/kg • 10 கி.மீ-க்குள் நேரடி டெலிவரி (கட்டணம் தனி) • லாரி பார்சல் & தபால் டெலிவரி",
      footer_copy: "© 2026 JOTHIZ. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
      cart_title: "உங்கள் கூடை (Cart)",
      cart_total: "மொத்த விலை:",
      checkout: "ஆர்டர் செய்க (Place Order)",
      var_title: "மூட்டை அளவு தேர்வு செய்க",
      add_to_cart: "கூடையில் சேர்க்க (Add to Cart)",
      cust_name: "கடை / வணிகர் பெயர் (Business Name)",
      cust_phone: "தொடர்பு எண் (Contact Number)",
      cust_addr: "கடை முகவரி & ஊர் (Delivery Address with PIN)",
      pay_mode: "பணம் செலுத்தும் முறை (Payment Mode)",
      btn_wa: "WhatsApp ஆர்டர் செய்க",
      btn_email: "அனுப்பு (Send Inquiry via Email)",
      live_img_msg: "📸 வாட்ஸ்அப்பில் நேரடி எடை வீடியோ & லாரி பில் / தபால் ரசீது பகிரப்படும்!",
      img_disclaimer: "🚛 லாரி பார்சல் & தபால் டெலிவரி • 100% நேரடி பண்ணை தயாரிப்பு",
      story_h2: "எமது பயணம் (Our Story)",
      story_p1: "ஜோதிஸ் ஒரு வியாபாரம் மட்டுமல்ல, அது ஒரு நம்பிக்கை. கவுந்தப்பாடி மண்ணின் புவிசார் குறியீடு (GI Tag) பெற்ற அசல் நாட்டுச் சர்க்கரையை இடைத்தரகர்களின்றி, தமிழ்நாடு முழுவதும் உள்ள டீக்கடைகள், பேக்கரிகள், இனிப்பகங்கள் மற்றும் வணிக நிறுவனங்களுக்கு மிக நியாயமான பண்ணை விலையில் நேரடியாக சப்ளை செய்யும் உயரிய நோக்கில் தொடங்கப்பட்டது.",
      story_p2: "கவுந்தப்பாடி கரும்பு விவசாயிகளின் உழைப்பிற்கு நேரடி நியாய விலை வழங்கி, சல்பர் இல்லாத 100% இயற்கை தயாரிப்பை பாதுகாப்பான மூட்டை பேக்கிங்குடன் உங்கள் வணிக நிறுவனத்திற்கே அனுப்பி வைக்கிறோம்.",
      test_h2: "வாடிக்கையாளர் கருத்துக்கள் (Customer Reviews)",
      test_p: "டீக்கடைகள், பேக்கரிகள் மற்றும் மொத்த வாங்குவோரின் உண்மையான அனுபவங்கள்",
      promo_bar: "🌾 அசல் கவுந்தப்பாடி நாட்டுச் சர்க்கரை நேரடி பண்ணை சப்ளை • 1kg பேக் (Min 5kg), 10kg, 20kg, 30kg, 50kg, 100kg • 10 கி.மீ-க்குள் நேரடி டெலிவரி (கட்டணம் தனி) • 📞 88386 62641",
      trust_promise: "ஒரு மூட்டை வாங்கி பயன்படுத்திப் பாருங்கள் - எங்கள் அசல் தரம் உங்களை நிரந்தர வாடிக்கையாளராக்கும்!",
      promo_m_h: "30 kg சிறப்பு விலை ₹1,950! (Special Offer)",
      promo_m_p: "அசல் கவுந்தப்பாடி நாட்டுச் சர்க்கரை 30 kg மூட்டை வெறும் ₹1,950-க்கு இன்றே ஆர்டர் செய்யுங்கள்!",
      gallery_h2: "எங்கள் அசல் தயாரிப்பு & பேக்கிங் புகைப்படங்கள் (Actual Product Photos)",
      gallery_p: "நேரடி பண்ணை சப்ளை • சுத்தமான பேக்கிங் & அசல் கவுந்தப்பாடி நாட்டுச் சர்க்கரை (பெரிதாக்க படத்தை கிளிக் செய்யவும்)",
      pil1_t: "அசல் புவிசார் குறியீடு",
      pil1_d: "கவுந்தப்பாடி அசல் GI தயாரிப்பு",
      pil2_t: "விவசாயிகள் நேரடி சப்ளை",
      pil2_d: "இடைத்தரகர் கமிஷன் எதுவும் இல்லை",
      pil3_t: "பாதுகாப்பான மூட்டை பேக்கிங்",
      pil3_d: "ஈரப்பதம் புகாத வலுவான சாக்கு பைகள்",
      pil4_t: "லாரி பார்சல் & தபால் டெலிவரி",
      pil4_d: "தமிழ்நாடு & இந்தியா முழுவதும் உங்கள் ஊருக்கே",
      pil5_t: "நேரடி பண்ணை மொத்த விலை",
      pil5_d: "1 கிலோ ₹62 முதல் ₹75 வரை மட்டுமே",
      pil6_t: "பால் திரியாத உன்னத தரம்",
      pil6_d: "டீக்கடைகள் & பேக்கரிகளுக்கு உகந்தது",
      pil7_t: "நேரடி எடை வீடியோ ஆதாரம்",
      pil7_d: "பார்சல் அனுப்பியதும் லாரி பில் வாட்ஸ்அப்பில்",
      pil8_t: "Direct Payment (COD)",
      pil8_d: "பார்சல் கிடைத்ததும் நேரடி பணம் செலுத்தலாம்"
    }
  };

  const lang = t[l];
  if (!document.body.dataset.keepTitle) {
    document.title = lang.title;
  }

  const updateText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.innerText = text || "";
  };

  updateText('faqTitle', lang.faq);
  updateText('heroSubtitle', lang.hero_p);
  updateText('productsTitle', lang.products);
  updateText('productsDesc', lang.products_p);
  updateText('enquiryTitle', lang.enq_h2);
  updateText('enquiryDesc', lang.enq_p);
  updateText('phiTitle', lang.phi_h2);
  updateText('phiDesc', lang.phi_p);
  updateText('phiHigh', lang.phi_high);
  updateText('marqueeText', lang.marquee);
  updateText('labelVariety', lang.var_title);
  updateText('labelName', lang.cust_name);
  updateText('labelPhone', lang.cust_phone);
  updateText('labelAddress', lang.cust_addr);
  updateText('labelPayment', lang.pay_mode);
  updateText('submitBtn', lang.btn_email);

  // New Sections
  updateText('storyTitle', lang.story_h2);
  updateText('storyDesc1', lang.story_p1);
  updateText('storyDesc2', lang.story_p2);
  updateText('testTitle', lang.test_h2);
  updateText('testDesc', lang.test_p);

  // Promo Box
  updateText('promoMarquee', lang.promo_bar);
  updateText('promoModalTitle', lang.promo_m_h);
  updateText('promoModalDesc', lang.promo_m_p);
  updateText('galleryTitle', lang.gallery_h2);
  updateText('galleryDesc', lang.gallery_p);

  updateText('pil1Title', lang.pil1_t);
  updateText('pil1Desc', lang.pil1_d);
  updateText('pil2Title', lang.pil2_t);
  updateText('pil2Desc', lang.pil2_d);
  updateText('pil3Title', lang.pil3_t);
  updateText('pil3Desc', lang.pil3_d);
  updateText('pil4Title', lang.pil4_t);
  updateText('pil4Desc', lang.pil4_d);
  updateText('pil5Title', lang.pil5_t);
  updateText('pil5Desc', lang.pil5_d);
  updateText('pil6Title', lang.pil6_t);
  updateText('pil6Desc', lang.pil6_d);
  updateText('pil7Title', lang.pil7_t);
  updateText('pil7Desc', lang.pil7_d);
  updateText('pil8Title', lang.pil8_t);
  updateText('pil8Desc', lang.pil8_d);

  // Footer & Modal
  updateText('footerCopy', lang.footer_copy);
  updateText('cartTitle', lang.cart_title);
  updateText('cartTotalLabel', lang.cart_total);
  updateText('checkoutBtn', lang.checkout);
  updateConfirmButtonText();
  updateText('varietyTitle', lang.var_title);
  updateText('addToCartBtn', lang.add_to_cart);
  updateText('quickLiveImgNote', lang.live_img_msg);
  updateText('cartLiveImgNote', lang.live_img_msg);
  updateText('quickImgDisclaimer', lang.img_disclaimer);
  updateText('cartImgDisclaimer', lang.img_disclaimer);

  updateText('filterAll', currentLang === 'ta' ? 'அனைத்து பேக்குகளும் (All)' : 'All Packs');
  updateText('filterGI', currentLang === 'ta' ? '☕ குடும்பம் & டீக்கடை (5kg, 10kg, 20kg)' : '☕ Family & Tea Shop (5kg–20kg)');
  updateText('filterTextile', currentLang === 'ta' ? '🏭 பண்ணை மூட்டைகள் (30kg, 50kg, 100kg)' : '🏭 Farm Sacks (30kg–100kg)');
  updateText('filterFood', currentLang === 'ta' ? '🍲 விசேஷங்கள் & கேட்டரிங்' : '🍲 Events & Catering');

  updateText('mobileStickyPrice', currentLang === 'ta' ? 'விலை ₹62 - ₹75/kg' : 'Rate ₹62 - ₹75/kg');
  updateText('mobileStickySub', currentLang === 'ta' ? '🚛 லாரி சர்வீஸ் & India Post' : '🚛 Lorry Transport & Post');
  updateText('btnOrderSticky', currentLang === 'ta' ? '📦 மூட்டைகள் பார்க்க' : '📦 View Packs');

  updateText('compareBadge', currentLang === 'ta' ? '🌿 குடும்ப & வாடிக்கையாளர் ஆரோக்கியம்' : '🌿 The Healthy Sugar Switch');
  updateText('compareTitle', currentLang === 'ta' ? 'வெள்ளை சர்க்கரையை நிறுத்துங்கள்! அசல் நாட்டுச் சர்க்கரைக்கு மாறுங்கள்!' : 'Stop Toxic White Sugar! Switch to Pure Country Sugar!');
  updateText('compareDesc', currentLang === 'ta' ? 'உங்கள் கடைக்கு வரும் வாடிக்கையாளர்களுக்கு தரமான சல்பர் இல்லாத அசல் கவுந்தப்பாடி நாட்டுச் சர்க்கரை டீ மற்றும் பலகாரங்களை வழங்கி நற்பெயரும் கூடுதல் லாபமும் ஈட்டுங்கள்!' : 'Delight your tea and bakery customers with unbleached genuine Kavundapadi natural sugar for higher footfall and repeat orders!');

  updateText('heroVallalarMantra', currentLang === 'ta' ? '“அருட்பெருஞ்ஜோதி தனிப்பெருங்கருணை”' : '“Arutperunjothi Thanipperungarunai”');
  updateText('heroVallalarSub', currentLang === 'ta' ? 'வடலூர் வள்ளலார் அருள்வழியில் • தூய்மை • தரம் • நம்பிக்கை' : 'Inspired by Vadalur Vallalar • Purity • Quality • Trust');
  updateText('vallalarName', currentLang === 'ta' ? 'வடலூர் இராமலிங்க அடிகளார் (வள்ளலார்)' : 'Vadalur Vallalar (Saint Ramalinga Adigalar)');
  updateText('vallalarDates', currentLang === 'ta' ? 'சமரச சுத்த சன்மார்க்க சத்திய சங்கம் • 1823 – 1874' : 'Samarasa Sutha Sanmarga Sathiya Sangam • 1823 – 1874');
  updateText('heroTrustLine', lang.trust_promise);
  updateText('sectionTrustLine', lang.trust_promise);
  updateText('modalTrustLine', lang.trust_promise);

  document.querySelectorAll('[data-ta][data-en]').forEach(el => {
    el.innerText = l === 'ta' ? el.getAttribute('data-ta') : el.getAttribute('data-en');
  });

  // Placeholders
  const iName = document.getElementById('name'); if (iName) iName.placeholder = lang.enq_name;
  const iPhone = document.getElementById('phone'); if (iPhone) iPhone.placeholder = lang.enq_phone;
  const iMsg = document.getElementById('message'); if (iMsg) iMsg.placeholder = lang.enq_msg;
  const pSearch = document.getElementById('productSearchInput');
  if (pSearch) pSearch.placeholder = l === 'ta' ? 'எடை அல்லது பேக் தேடவும் (e.g. 5 kg, 30 kg, 50 kg, tea shop)...' : 'Search by weight or pack (e.g. 5 kg, 30 kg, 50 kg, tea shop)...';
  const nEmail = document.getElementById('newsletterEmail');
  if (nEmail) nEmail.placeholder = l === 'ta' ? 'உங்கள் மின்னஞ்சல் (Enter your email)' : 'Enter your email address';

  initFAQs();
  renderProducts();
  renderGallery();
  updateCartUI();
  initQuote();
  initReveal(); // Re-bind observer to new elements
  initStructuredData();
}

function init() {
  renderProducts();
  renderGallery();
  initFAQs();
  initQuote();
  initReveal();
  loadCart();
  updateCartUI();
  initMarketing();
  initStructuredData();
  initNewsletter();
}

const galleryPhotos = [
  {
    src: "images/jothiz-30kg-sack.jpg",
    ta: "JOTHIZ 30 kg அசல் சாக்கு மூட்டை (நிறைந்த நாட்டுச் சர்க்கரை)",
    en: "JOTHIZ 30 kg Branded Sack (Fresh Country Sugar)"
  },
  {
    src: "images/jothiz-50kg-sack.jpg",
    ta: "JOTHIZ 50 kg பண்ணை சாக்கு மூட்டை (நேரடி சப்ளை)",
    en: "JOTHIZ 50 kg Farm Sack (Direct Wholesale Supply)"
  },
  {
    src: "images/jothiz-100kg-sack.jpg",
    ta: "JOTHIZ 100 kg மெகா தொகுப்பு (2 × 50 kg மூட்டைகள்)",
    en: "JOTHIZ 100 kg Mega Pack (2 × 50 kg Sacks)"
  },
  {
    src: "images/jothiz-30kg-promo.jpg",
    ta: "30 kg சிறப்பு விலை ₹1,950 — நேரடி பண்ணை சப்ளை",
    en: "30 kg Special Price ₹1,950 — Direct Farm Supply"
  },
  {
    src: "images/jothiz-pouches-1.jpg",
    ta: "தங்க நிற அசல் நாட்டுச் சர்க்கரை & சீல் செய்யப்பட்ட பவுச் பேக்குகள்",
    en: "Golden Natural Country Sugar & Sealed Pouch Packs"
  },
  {
    src: "images/jothiz-pouches-2.jpg",
    ta: "1 kg பவுச் பேக் (குறைந்தபட்சம் 5 kg) — சுத்தமான பேக்கிங்",
    en: "1 kg Pouch Pack (Min 5 kg) — Hygienic Packing"
  },
  {
    src: "images/jothiz-pouches-3.jpg",
    ta: "டீக்கடை & பேக்கரி மொத்த பவுச் தொகுப்புகள்",
    en: "Tea Shop & Bakery Multi-Pouch Pack View"
  },
  {
    src: "images/jothiz-pouches-4.jpg",
    ta: "100% கலப்படமற்ற கவுந்தப்பாடி நாட்டுச் சர்க்கரை",
    en: "100% Unadulterated Kavundapadi Country Sugar"
  }
];

function renderGallery() {
  const grid = document.getElementById('realGalleryGrid');
  if (!grid) return;
  grid.innerHTML = galleryPhotos.map((item, idx) => {
    const cap = currentLang === 'ta' ? item.ta : item.en;
    return `
          <div class="real-gallery-card" onclick="openLightbox(${idx})">
            <div class="real-gallery-thumb">
              <img src="${item.src}" alt="${cap}" loading="lazy">
            </div>
            <div class="real-gallery-caption">${cap}</div>
          </div>
        `;
  }).join('');
}

function openLightbox(idx) {
  const item = galleryPhotos[idx];
  if (!item) return;
  const cap = currentLang === 'ta' ? item.ta : item.en;
  document.getElementById('lightboxImg').src = item.src;
  document.getElementById('lightboxImg').alt = cap;
  document.getElementById('lightboxCaption').innerText = cap;
  openModal('photoLightbox');
}

function closeLightbox() {
  closeModal('photoLightbox');
}

function initStructuredData() {
  let script = document.getElementById('structuredDataScript');
  if (!script) {
    script = document.createElement('script');
    script.id = 'structuredDataScript';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  const baseOrigin = (window.location.origin && window.location.origin !== 'null' && !window.location.protocol.startsWith('file'))
    ? window.location.origin
    : "https://jothiz.com";
  const ldData = {
    "@context": "https://schema.org/",
    "@type": "ItemList",
    "itemListElement": products.map((p, idx) => ({
      "@type": "ListItem",
      "position": idx + 1,
      "item": {
        "@type": "Product",
        "name": p.en_name,
        "sku": "JOTHIZ-CS-" + p.id,
        "category": "Country Sugar / Nattu Sakkarai",
        "brand": { "@type": "Brand", "name": "JOTHIZ" },
        "description": p.en_points.join(", "),
        "image": baseOrigin + "/" + p.image,
        "offers": {
          "@type": "AggregateOffer",
          "priceCurrency": "INR",
          "lowPrice": p.priceOptions[0].price,
          "highPrice": p.priceOptions[p.priceOptions.length - 1].price,
          "offerCount": p.priceOptions.length,
          "availability": "https://schema.org/InStock"
        }
      }
    }))
  };
  script.text = JSON.stringify(ldData);
}

/* --- Marketing Logic --- */
let promoShown = false;
function initMarketing() {
  // Exit intent
  document.addEventListener('mouseleave', (e) => {
    if (e.clientY < 0 && !promoShown) {
      showPromoModal();
    }
  });

  // Time-based fallback (30 seconds)
  setTimeout(() => {
    if (!promoShown) showPromoModal();
  }, 30000);
}

function showPromoModal() {
  const modal = document.getElementById('promoModal');
  const overlay = document.getElementById('overlay');
  if (promoShown || !modal || !overlay) return;
  modal.classList.add('active');
  overlay.classList.add('active');
  promoShown = true;
}

function openModal(id) {
  const modal = document.getElementById(id);
  const overlay = document.getElementById('overlay');
  if (modal) modal.classList.add('active');
  if (overlay) overlay.classList.add('active');
}

function closeModal(id) {
  if (!id) return;
  const el = document.getElementById(id);
  if (el) el.classList.remove('active');
  document.getElementById('overlay').classList.remove('active');
}

function closePromoModal() {
  closeModal('promoModal');
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const filtered = getFilteredProducts(currentFilter);

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 50px; opacity: 0.5;">No products found in this category.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const title = currentLang === 'ta' ? p.name : p.en_name;
    const pts = currentLang === 'ta' ? p.points : p.en_points;
    const inCartItem = cart.find(i => i.id === p.id);
    const inCartQty = inCartItem ? inCartItem.qty : 0;

    return `
                <div class="product-card ${inCartQty > 0 ? 'in-cart-highlight' : ''}">
                    ${p.badge ? `<div class="product-badge" style="${p.topSeller ? 'background: linear-gradient(135deg, #d4af37, #f1c40f); color: #081c15;' : ''}">${p.topSeller ? '★ ' : ''}${p.badge}</div>` : ''}
                    ${inCartQty > 0 ? `<div style="position: absolute; top: 12px; left: 12px; background: #27ae60; color: white; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 50px; z-index: 4; box-shadow: 0 2px 6px rgba(39, 174, 96, 0.4);">✓ ${inCartQty} ${currentLang === 'ta' ? 'கூடையில் உள்ளது' : 'in Cart'}</div>` : ''}
                    <div class="product-image">
                        <img src="${p.image}" alt="${title}" loading="lazy">
                        <div class="img-disclaimer" style="background: rgba(27,67,50,0.88); font-weight: 600;">
                          ${currentLang === 'ta' ? '💵 Cash on Delivery உண்டு • நேரடி தயாரிப்பு' : '💵 Cash on Delivery Available • Direct Origin'}
                        </div>
                    </div>
                    <div class="product-info">
                        <div class="origin-chip">📍 ${p.origin}</div>
                        <div class="product-category">${p.category}</div>
                        <h3 class="product-name">${title}</h3>
                        <ul class="product-desc">${pts.map(pt => `<li>${pt}</li>`).join('')}</ul>
                       
                        <div class="product-actions">
                            <div class="price-display" style="display:flex; justify-content:space-between; align-items:center;">
                              <span>${p.displayPrice}</span>
                              <span style="font-size: 11px; background: #e8f5e9; color: #1b5e20; padding: 4px 10px; border-radius: 20px; font-weight: 600;">💵 COD Available</span>
                            </div>
                            <div class="action-buttons">
                                <button class="btn btn-cart" onclick="startAddToCart(${p.id})" style="flex: 1; ${inCartQty > 0 ? 'background: #e8f5e9; color: #1b5e20; border-color: #27ae60; font-weight: 700;' : ''}">
                                  🛒 ${currentLang === 'ta' ? (inCartQty > 0 ? `சேர்க்கப்பட்டது (${inCartQty})` : 'கூடையில் சேர்க்க') : (inCartQty > 0 ? `In Cart (${inCartQty})` : 'Add to Cart')}
                                </button>
                                <button class="btn btn-order" onclick="openQuickOrder(${p.id})" style="flex: 1; background: var(--primary);">
                                  ⚡ ${currentLang === 'ta' ? 'நேரடி ஆர்டர் (COD)' : 'Order Now (COD)'}
                                </button>
                            </div>
                            <div style="margin-top: 10px; display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: var(--primary-light);">
                                <span style="display: flex; align-items: center; gap: 4px; font-weight: 600;">
                                  <svg style="width:13px; fill:currentColor;" viewBox="0 0 24 24"><path d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M11,16.5L18,9.5L16.59,8.09L11,13.67L7.91,10.59L6.5,12L11,16.5Z"/></svg>
                                  ${currentLang === 'ta' ? '100% அசல் தயாரிப்பு' : '100% Authentic Product'}
                                </span>
                                <a href="javascript:void(0)" onclick="directWhatsApp(${p.id})" style="color: #128c7e; text-decoration: none; font-weight: 600; display: flex; align-items: center; gap: 4px;">
                                  💬 ${currentLang === 'ta' ? 'WhatsApp உதவி' : 'WhatsApp Chat'}
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            `;
  }).join('');
}

function trackEvent(eventName, params) {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: eventName }, params || {}));
  } catch (e) { }
}

function directWhatsApp(id) {
  const p = products.find(prod => prod.id === id);
  const title = currentLang === 'ta' ? p.name : p.en_name;
  trackEvent('whatsapp_inquiry', { product_id: id, product_name: p.en_name });
  const msg = encodeURIComponent(`வணக்கம் JOTHIZ, நான் *${title}* பற்றி மேலும் விவரம் அறிய விரும்புகிறேன். இதன் விலை மற்றும் டெலிவரி விவரங்கள் சொல்ல முடியுமா?`);
  window.location.href = `https://wa.me/918838662641?text=${msg}`;
}

function openWhatsAppCheckout(id) {
  const p = products.find(prod => prod.id === id);
  const title = currentLang === 'ta' ? p.name : p.en_name;
  trackEvent('whatsapp_inquiry', { product_id: id, product_name: p.en_name });
  const msg = encodeURIComponent(`Hi JOTHIZ, I want to order *${title}*. Please share the available varieties and total price.`);
  window.location.href = `https://wa.me/918838662641?text=${msg}`;
}

/* --- ADD TO CART FLOW --- */
function startAddToCart(id) {
  activeVarietyId = id;
  const p = products.find(prod => prod.id === id);
  if (!p) return;

  if (p.priceOptions && p.priceOptions.length === 1) {
    document.getElementById('selectedVarietyIndex').value = 0;
    confirmAddToCart();
    const sidebar = document.getElementById('cartSidebar');
    if (sidebar && !sidebar.classList.contains('open')) {
      toggleCart();
    }
    return;
  }

  const title = currentLang === 'ta' ? p.name : p.en_name;
  document.getElementById('varietyProductName').innerText = title;

  const optionsContainer = document.getElementById('varietyOptions');
  optionsContainer.innerHTML = p.priceOptions.map((o, i) => {
    const label = currentLang === 'ta' ? o.label : o.en_label;
    return `
          <div class="variety-option-card ${i === 0 ? 'selected' : ''}" onclick="selectVarietyCard(this, ${i})">
            <div class="option-check">✓</div>
            <div class="option-label">${label}</div>
            <div class="option-price">₹${o.price}</div>
          </div>
        `;
  }).join('');

  // Set hidden value for index
  document.getElementById('selectedVarietyIndex').value = 0;

  // Set initial variety image logic
  updateCartVarietyImage();

  document.getElementById('varietyModal').classList.add('active');
  document.getElementById('overlay').classList.add('active');
}

function selectVarietyCard(el, idx) {
  document.querySelectorAll('.variety-option-card').forEach(card => card.classList.remove('selected'));
  el.classList.add('selected');
  document.getElementById('selectedVarietyIndex').value = idx;
  updateCartVarietyImage();
}

function updateCartVarietyImage() {
  const p = products.find(prod => prod.id === activeVarietyId);
  const idx = document.getElementById('selectedVarietyIndex').value;
  const imgEl = document.getElementById('cartVarietyImg');
  if (p && p.priceOptions[idx]) {
    imgEl.src = p.priceOptions[idx].vImage || p.image;
    // Animation trigger
    imgEl.style.transform = 'scale(0.9)';
    setTimeout(() => imgEl.style.transform = 'scale(1)', 100);
  }
}

function confirmAddToCart() {
  const p = products.find(prod => prod.id === activeVarietyId);
  const idx = document.getElementById('selectedVarietyIndex').value;
  const variant = p.priceOptions[idx];

  const cartKey = `${p.id}-${idx}`;
  const exists = cart.find(i => i.cartKey === cartKey);

  if (exists) {
    exists.qty++;
  } else {
    cart.push({
      cartKey: cartKey,
      id: p.id,
      image: p.image,
      vIdx: idx,
      qty: 1
    });
  }

  closeVarietyModal();
  trackEvent('add_to_cart', { product_id: p.id, product_name: p.en_name, variant: variant.en_label || variant.label, value: variant.price, currency: 'INR' });
  const title = currentLang === 'ta' ? p.name : p.en_name;
  showToast(`${title} ${currentLang === 'ta' ? 'கூடையில் சேர்க்கப்பட்டது!' : 'Added to Cart!'}`);
  saveCart();
  updateCartUI();
  renderProducts();
}

function toggleCart() {
  document.getElementById('cartSidebar').classList.toggle('open');
  document.getElementById('overlay').classList.toggle('active');
}

function updateCartUI() {
  const badge = document.getElementById('cartBadge');
  const items = document.getElementById('cartItems');
  const total = document.getElementById('cartTotal');
  if (!badge || !items || !total) return;

  // Calculate totals
  let count = 0;
  let totalPrice = 0;
  cart.forEach(item => {
    const p = products.find(prod => prod.id === item.id);
    if (!p) return;
    const vIdx = item.vIdx !== undefined ? item.vIdx : 0;
    const variant = p.priceOptions[vIdx];
    if (!variant) return;
    count += item.qty;
    totalPrice += (variant.price * item.qty);
  });

  badge.innerText = count;
  badge.style.display = count > 0 ? 'flex' : 'none';
  total.innerText = `₹${totalPrice}`;

  // Update Bulk Volume Rewards Progress
  const progressBar = document.getElementById('shippingProgressBar');
  const progressText = document.getElementById('shippingProgressText');
  if (progressBar && progressText) {
    if (totalPrice >= 6200) {
      progressBar.style.width = '100%';
      progressText.innerText = currentLang === 'ta' ? "🎉 100kg மெகா மூட்டை தகுதி: அதிகபட்ச தொழிற்சாலை விலை (₹62/kg)!" : "🎉 100kg Mega Tier: Maximum factory rate applied (₹62/kg)!";
      progressText.style.color = "var(--primary)";
    } else if (totalPrice >= 3150) {
      const percent = 50 + Math.min(((totalPrice - 3150) / 3050) * 50, 50);
      progressBar.style.width = percent + '%';
      const remaining = 6200 - totalPrice;
      progressText.innerText = currentLang === 'ta' ? `🎉 50kg பண்ணை மூட்டை தகுதி (₹63/kg)! மேலும் ₹${remaining}-க்கு ₹62/kg மெகா விலை!` : `🎉 50kg Tier Unlocked (₹63/kg)! Add ₹${remaining} for ₹62/kg factory rate!`;
      progressText.style.color = "var(--primary)";
    } else {
      const percent = Math.min((totalPrice / 3150) * 50, 50);
      progressBar.style.width = percent + '%';
      const remaining = 3150 - totalPrice;
      progressText.innerText = currentLang === 'ta' ? `இன்னும் ₹${remaining} சேர்த்தால் 50kg சாக்கு மூட்டை விலை (₹63/kg)!` : `Add ₹${remaining} more to unlock 50kg sack price (₹63/kg)!`;
      progressText.style.color = "var(--text-light)";
    }
  }

  if (cart.length === 0) {
    const msg = currentLang === 'ta' ? "உங்கள் கூடை காலியாக உள்ளது." : "Your cart is empty.";
    items.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-light); opacity:0.5;">${msg}</div>`;
  } else {
    items.innerHTML = cart.map((item, idx) => {
      const p = products.find(prod => prod.id === item.id);
      if (!p) return '';
      const vIdx = item.vIdx !== undefined ? item.vIdx : 0;
      const variant = p.priceOptions[vIdx];
      if (!variant) return '';

      const name = currentLang === 'ta' ? p.name : p.en_name;
      const vLabel = currentLang === 'ta' ? variant.label : (variant.en_label || variant.label);

      return `
                    <div class="cart-item">
                        <img src="${item.image}" class="cart-item-img">
                        <div class="cart-item-info">
                            <div class="cart-item-name">${name}</div>
                            <div class="cart-item-variant">${vLabel}</div>
                            <div class="cart-item-price">₹${variant.price}</div>
                            <div class="cart-item-controls">
                                <button class="qty-btn" onclick="updateQty('${item.cartKey}', -1)">-</button>
                                <span>${item.qty}</span>
                                <button class="qty-btn" onclick="updateQty('${item.cartKey}', 1)">+</button>
                                <button class="remove-btn" onclick="removeItem('${item.cartKey}')">&times;</button>
                            </div>
                        </div>
                    </div>
                `;
    }).join('');
  }
}

function updateQty(key, d) {
  const item = cart.find(i => i.cartKey === key);
  if (item) {
    item.qty += d;
    if (item.qty <= 0) cart = cart.filter(i => i.cartKey !== key);
    saveCart();
    updateCartUI();
    renderProducts();
  }
}

function removeItem(key) {
  cart = cart.filter(i => i.cartKey !== key);
  saveCart();
  updateCartUI();
  renderProducts();
}

/* --- QUICK ORDER FLOW --- */
function openQuickOrder(id) {
  const p = products.find(prod => prod.id === id);
  trackEvent('begin_checkout', { flow: 'quick', product_id: p.id, product_name: p.en_name, value: p.priceOptions[0].price, currency: 'INR' });
  document.getElementById('flowType').value = 'quick';
  document.getElementById('quickProductId').value = p.id;
  const title = currentLang === 'ta' ? p.name : p.en_name;
  document.getElementById('modalTitle').innerText = title;
  document.getElementById('varietyGroup').style.display = 'block';
  document.getElementById('quickVarietyPreview').style.display = 'block';

  const sel = document.getElementById('quickPriceSelector');
  sel.innerHTML = p.priceOptions.map((o, i) => {
    const label = currentLang === 'ta' ? o.label : o.en_label;
    return `<option value="${i}">${label} - ₹${o.price}</option>`;
  }).join('');

  updateQuickOrderVariety();
  updateConfirmButtonText();

  document.getElementById('orderModal').classList.add('active');
  document.getElementById('overlay').classList.add('active');
}

function updateQuickOrderVariety() {
  const pId = document.getElementById('quickProductId').value;
  const p = products.find(prod => prod.id == pId);
  const idx = document.getElementById('quickPriceSelector').value;
  const imgEl = document.getElementById('quickVarietyImg');

  if (p && p.priceOptions[idx]) {
    imgEl.src = p.priceOptions[idx].vImage || p.image;
    updateModalTotal();
    // Animation
    imgEl.style.transform = 'scale(0.9)';
    setTimeout(() => imgEl.style.transform = 'scale(1)', 100);
  }
}

/* --- MODAL CHANNELS --- */
function openCheckoutModal() {
  const msg = currentLang === 'ta' ? "கூடை காலியாக உள்ளது!" : "Your cart is empty!";
  if (cart.length === 0) return alert(msg);
  toggleCart(); // Close sidebar
  document.getElementById('flowType').value = 'cart';
  const title = currentLang === 'ta' ? "மொத்த ஆர்டர் (Cart Items)" : "Complete Order";
  document.getElementById('modalTitle').innerText = title;
  document.getElementById('varietyGroup').style.display = 'none';
  document.getElementById('quickVarietyPreview').style.display = 'none'; // Hide preview for bulk
  document.getElementById('orderModal').classList.add('active');
  document.getElementById('overlay').classList.add('active');
  updateModalTotal();
  updateConfirmButtonText();
}

function updateModalTotal() {
  const flow = document.getElementById('flowType').value;
  let total = 0;
  if (flow === 'quick') {
    const pId = document.getElementById('quickProductId').value;
    const p = products.find(prod => prod.id == pId);
    const idx = document.getElementById('quickPriceSelector').value;
    if (p && p.priceOptions[idx]) {
      total = p.priceOptions[idx].price;
    }
  } else if (flow === 'cart' || flow === '') {
    total = cart.reduce((s, item) => {
      const p = products.find(prod => prod.id === item.id);
      if (!p) return s;
      const variant = p.priceOptions[item.vIdx];
      if (!variant) return s;
      return s + (variant.price * item.qty);
    }, 0);
  }

  const displayTotal = document.getElementById('modalTotalDisplay');
  if (displayTotal) displayTotal.innerText = `₹${total}`;
}



function updateConfirmButtonText() {
  const btn = document.getElementById('confirmBtn');
  if (!btn) return;
  btn.innerText = currentLang === 'ta'
    ? "💵 நேரடி கட்டண ஆர்டரை உறுதி செய்க (Confirm Direct Payment)"
    : "💵 Confirm Direct Payment Order (COD)";
  btn.style.background = "var(--primary)";
}

function validateOrderInputs() {
  const name = document.getElementById('custName').value.trim();
  const phone = document.getElementById('custPhone').value.trim().replace(/\s+/g, '');
  const addr = document.getElementById('custAddress').value.trim();
  if (!name || !phone || !addr) {
    alert(currentLang === 'ta' ? "தயவுசெய்து அனைத்து விவரங்களையும் பூர்த்தி செய்யவும்!" : "Please fill in all required fields.");
    return null;
  }
  if (!/^[6-9][0-9]{9}$/.test(phone)) {
    alert(currentLang === 'ta' ? "தயவுசெய்து சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்!" : "Please enter a valid 10-digit Indian mobile number.");
    return null;
  }
  return { name, phone, addr };
}

function processFinalOrder() {
  const input = validateOrderInputs();
  if (!input) return;
  const { name, phone, addr } = input;
  const deliverySel = document.getElementById('custDeliveryMode');
  const deliveryMethod = deliverySel ? deliverySel.value : 'Outstation: India Post / Lorry Parcel';

  const flow = document.getElementById('flowType').value;
  let total = 0;
  const paymentDisplay = "Direct Payment / Cash on Delivery (COD) 💵 [நேரடி கட்டணம்]";

  let msg = `*🌾 புதிய ஆர்டர் - JOTHIZ கவுந்தப்பாடி நாட்டுச் சர்க்கரை*\n--------------------------\n*வணிகர் / வாடிக்கையாளர் பெயர்:* ${name}\n*தொலைபேசி எண் (Phone):* ${phone}\n*கடை / விநியோக முகவரி (Address):* ${addr}\n--------------------------\n`;

  const orderId = generateOrderId();
  const orderItems = [];
  if (flow === 'quick') {
    const pId = document.getElementById('quickProductId').value;
    const p = products.find(prod => prod.id == pId);
    const idx = document.getElementById('quickPriceSelector').value;
    const variant = p.priceOptions[idx];
    const vLabel = currentLang === 'ta' ? variant.label : variant.en_label;
    total = variant.price;
    orderItems.push(`${p.en_name} (${vLabel})`);
    msg += `*ஆர்டர் எண் (Order ID):* ${orderId}\n*தேர்வு செய்த பேக்:* ${p.name}\n*அளவு/விலை விவரம்:* ${vLabel}\n*தொகை:* ₹${total} (+ போக்குவரத்து/தபால் கட்டணம்)\n`;
  } else {
    msg += `*ஆர்டர் எண் (Order ID):* ${orderId}\n*தேர்வு செய்த மூட்டைகள்:*\n`;
    cart.forEach(item => {
      const p = products.find(prod => prod.id === item.id);
      if (!p) return;
      const variant = p.priceOptions[item.vIdx];
      if (!variant) return;

      const name = currentLang === 'ta' ? p.name : p.en_name;
      const vLabel = currentLang === 'ta' ? variant.label : variant.en_label;
      const lineTotal = variant.price * item.qty;

      orderItems.push(`${p.en_name} (${vLabel}) x ${item.qty}`);
      msg += `• ${name} (${vLabel}) x ${item.qty} = ₹${lineTotal}\n`;
      total += lineTotal;
    });
    msg += `*மொத்த சர்க்கரை தொகை:* ₹${total} (+ போக்குவரத்து/தபால் கட்டணம்)\n`;
  }

  msg += `--------------------------\n*டெலிவரி முறை:* ${deliveryMethod} 🚛\n*பணம் செலுத்தும் முறை:* ${paymentDisplay}\n--------------------------\n📹 *முக்கிய குறிப்பு:* தயவுசெய்து மூட்டை எடை வீடியோ மற்றும் லாரி பில் (LR) / தபால் ரசீதை WhatsApp-ல் அனுப்பவும்.\nநன்றி! 🙏`;

  saveLocalOrder({
    id: orderId,
    customer: name,
    phone: phone,
    address: addr,
    delivery: deliveryMethod,
    payment: paymentDisplay,
    items: orderItems,
    total: total,
    date: new Date().toISOString(),
    stage: 1
  });

  const encodedMsg = encodeURIComponent(msg);
  trackEvent('whatsapp_order', { order_id: orderId, flow: flow, delivery_method: deliveryMethod, payment_mode: paymentDisplay, value: total, currency: 'INR' });
  window.open(`https://wa.me/918838662641?text=${encodedMsg}`, '_blank');

  // Clear popup values
  document.getElementById('custName').value = '';
  document.getElementById('custPhone').value = '';
  document.getElementById('custAddress').value = '';

  if (flow === 'cart') { cart = []; saveCart(); updateCartUI(); renderProducts(); }
  closeAll();
  showOrderConfirmation(orderId);
}

function estimateDeliveryByPin() {
  const input = document.getElementById('custPincode');
  const out = document.getElementById('pincodeResult');
  const sel = document.getElementById('custDeliveryMode');
  if (!input || !out) return;
  const pin = input.value.trim();
  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    out.style.display = 'block';
    out.innerText = currentLang === 'ta' ? '❌ சரியான 6 இலக்க பின்கோடை உள்ளிடவும்.' : '❌ Please enter a valid 6-digit Indian PIN code.';
    return;
  }
  let text = '';
  if (pin === '638455' || pin === '638451' || pin === '638311' || pin.startsWith('6384')) {
    text = currentLang === 'ta'
      ? `✅ பின்கோடு ${pin} (ஈரோடு / கவுந்தப்பாடி பகுதி): 10 கி.மீ-க்குள் நேரடி டெலிவரி (கட்டணம் தனி) அல்லது நேரடி பண்ணை கொள்முதல் கிடைக்கும்.`
      : `✅ PIN ${pin} (Kavindapadi / Erode Zone): Eligible for 10 km direct delivery (paid delivery charge) or direct farm pick-up.`;
    if (sel) sel.selectedIndex = 0;
  } else if (pin.startsWith('6')) {
    text = currentLang === 'ta'
      ? `✅ பின்கோடு ${pin} (தமிழ்நாடு / தென்னிந்தியா): India Post (5–20 kg: 2–4 நாட்கள்) & லாரி பார்சல் (30–100 kg: 1–3 நாட்கள்) கிடைக்கும்.`
      : `✅ PIN ${pin} (Tamil Nadu / South India): Estimated 1–3 days via Lorry Parcel (30–100 kg) or 2–4 days via India Post (5–20 kg).`;
    if (sel) sel.selectedIndex = 1;
  } else {
    text = currentLang === 'ta'
      ? `✅ பின்கோடு ${pin} (இந்தியா முழுவதும்): India Post (4–7 நாட்கள்) & தேசிய லாரி பார்சல் மூலம் பாதுகாப்பாக அனுப்பப்படும்.`
      : `✅ PIN ${pin} (Pan-India): Estimated 4–7 days via India Post or National Lorry Parcel.`;
    if (sel) sel.selectedIndex = 1;
  }
  out.style.display = 'block';
  out.innerText = text;
}

function generateOrderId() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `JTZ-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${rnd}`;
}

function getSavedOrders() {
  try { return JSON.parse(localStorage.getItem('j_orders_v1') || '[]'); } catch { return []; }
}

function saveLocalOrder(order) {
  const orders = getSavedOrders();
  orders.unshift(order);
  try { localStorage.setItem('j_orders_v1', JSON.stringify(orders.slice(0, 15))); } catch {}
}

function openTrackOrderModal(preId) {
  const inp = document.getElementById('trackOrderInput');
  const orders = getSavedOrders();
  if (inp) inp.value = preId || (orders[0] ? orders[0].id : '');
  openModal('trackOrderModal');
  lookupOrderStatus();
}

function showOrderConfirmation(orderId) {
  openTrackOrderModal(orderId);
}

function lookupOrderStatus() {
  const inp = document.getElementById('trackOrderInput');
  const res = document.getElementById('trackOrderResult');
  if (!res) return;
  const q = inp ? inp.value.trim().toUpperCase() : '';
  const orders = getSavedOrders();
  const found = q ? orders.find(o => o.id.toUpperCase() === q) : orders[0];
  if (!found) {
    res.innerHTML = `<div style="padding:14px; background:#f8faf8; border-radius:12px; border:1px solid var(--border); font-size:13px; color:var(--text-light); text-align:center;">${currentLang === 'ta' ? 'இந்த சாதனத்தில் ஆர்டர் பதிவு இல்லை. WhatsApp (+91 88386 62641) மூலம் உங்கள் ஆர்டர் நிலையை அறியலாம்.' : 'No matching order found on this device. Message us on WhatsApp (+91 88386 62641) for live dispatch status.'}</div>`;
    return;
  }
  const stepsTa = ['ஆர்டர் பதிவு செய்யப்பட்டது (WhatsApp-ல் உறுதி)', 'நேரடி எடை வீடியோ & பேக்கிங்', 'லாரி / India Post அனுப்பப்பட்டது (LR / ரசீது)', 'நேரடி டெலிவரி / பெற்றுக்கொள்ளல் (Direct Payment)'];
  const stepsEn = ['Order Recorded (Confirm on WhatsApp)', 'Digital Weighing Video & Packing', 'Dispatched via Lorry / India Post (LR Slip)', 'Delivered / Pick-up (Direct Payment COD)'];
  const labels = currentLang === 'ta' ? stepsTa : stepsEn;
  res.innerHTML = `
    <div style="background:#f7fbf8; border:1.5px solid #81c784; border-radius:14px; padding:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
        <strong style="color:var(--primary); font-size:14px;">✅ ${found.id}</strong>
        <span style="font-size:12px; font-weight:700; color:#1b5e20;">₹${found.total} • Direct Payment</span>
      </div>
      <div style="font-size:12px; color:var(--text-light); margin-bottom:8px;">
        <strong>${found.customer}</strong> • ${found.delivery}<br>
        ${found.items.join(', ')}
      </div>
      <div class="track-timeline">
        ${labels.map((lbl, idx) => `<div class="track-step ${idx < found.stage ? 'done' : ''}"><span>${idx < found.stage ? '✅' : '⏳'}</span><span>${lbl}</span></div>`).join('')}
      </div>
      <a href="https://wa.me/918838662641?text=${encodeURIComponent(`Hi JOTHIZ, please share status update for Order ID: ${found.id}`)}" target="_blank" style="display:inline-block; margin-top:4px; color:#128c7e; font-weight:700; font-size:12.5px; text-decoration:none;">💬 ${currentLang === 'ta' ? 'WhatsApp-ல் நிலை அறிய' : 'Check Live Status on WhatsApp'} →</a>
    </div>
  `;
}

function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bot = form.querySelector('[name="company"]');
    if (bot && bot.value !== '') return;
    const emailInput = document.getElementById('newsletterEmail');
    const status = document.getElementById('newsletterStatus');
    const btn = document.getElementById('newsletterBtn');
    if (!emailInput || !emailInput.checkValidity()) {
      if (status) { status.style.display = 'block'; status.style.color = '#ffcdd2'; status.innerText = currentLang === 'ta' ? '❌ சரியான மின்னஞ்சலை உள்ளிடவும்.' : '❌ Please enter a valid email address.'; }
      return;
    }
    if (btn) btn.disabled = true;
    try {
      const resp = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, credentials: 'omit' });
      if (resp.ok) {
        trackEvent('newsletter_subscribe', { form_id: 'newsletterForm' });
        form.reset();
        if (status) { status.style.display = 'block'; status.style.color = '#a5d6a7'; status.innerText = currentLang === 'ta' ? '✅ நன்றி! புதிய அறுவடை & விலை அறிவிப்புகள் அனுப்பப்படும்.' : '✅ Subscribed! You will receive seasonal harvest & rate updates.'; }
      } else {
        if (status) { status.style.display = 'block'; status.style.color = '#ffcdd2'; status.innerText = currentLang === 'ta' ? '❌ பதிவு செய்ய முடியவில்லை.' : '❌ Could not subscribe right now.'; }
      }
    } catch {
      if (status) { status.style.display = 'block'; status.style.color = '#ffcdd2'; status.innerText = '❌ Network error.'; }
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}

function handlePaymentAndOrder() {
  if (!validateOrderInputs()) return;
  processFinalOrder();
}

/* --- NEW: Email Order Function --- */
function sendEmailOrder() {
  const subject = encodeURIComponent("New Product Inquiry - JOTHIZ");
  const body = encodeURIComponent("Hello JOTHIZ,\n\nI am interested in your products. Please contact me for details.\n\nMy Details:\nName: \nPhone: \nInterested Products: ");
  window.location.href = `mailto:jothizproducts@gmail.com?subject=${subject}&body=${body}`;
}

/* --- HELPERS --- */
function saveCart() { localStorage.setItem('j_cart_v3', JSON.stringify(cart)); }
function loadCart() { const s = localStorage.getItem('j_cart_v3'); if (s) cart = JSON.parse(s); }

function closeVarietyModal() { closeModal('varietyModal'); }
function closeOrderModal() { closeModal('orderModal'); }
function closeAll() {
  const sidebar = document.getElementById('cartSidebar');
  if (sidebar) sidebar.classList.remove('open');
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
  const overlay = document.getElementById('overlay');
  if (overlay) overlay.classList.remove('active');
}

function showToast(m) {
  const t = document.getElementById('toast');
  t.innerText = m;
  t.classList.add('show');

  const cartIcon = document.querySelector('.cart-icon-wrapper');
  cartIcon.classList.remove('cart-pulse');
  void cartIcon.offsetWidth; // Trigger reflow
  cartIcon.classList.add('cart-pulse');

  setTimeout(() => t.classList.remove('show'), 3000);
}

window.addEventListener('scroll', () => {
  const topBtn = document.getElementById('backToTop');
  if (window.scrollY > 500) {
    topBtn.classList.add('show');
  } else {
    topBtn.classList.remove('show');
  }
});

/* Enquiry Form Handler moved to secure-form.js */

/* --- Scroll Reveal Logic --- */
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* --- Cursor Aura Logic --- */
const aura = document.getElementById('cursorAura');
if (aura) {
  document.addEventListener('mousemove', (e) => {
    aura.style.left = e.clientX + 'px';
    aura.style.top = e.clientY + 'px';
    aura.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => {
    aura.style.opacity = '0';
  });
}

// Navbar Scroll Effect
window.addEventListener('scroll', () => {
  const nav = document.querySelector('nav');
  if (window.scrollY > 50) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
});

// Track direct phone & WhatsApp clicks
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="tel:"], a[href*="wa.me"]');
  if (!link) return;
  const href = link.getAttribute('href') || '';
  trackEvent('contact_click', { method: href.startsWith('tel:') ? 'phone' : 'whatsapp', target: href.split('?')[0] });
});

init();
