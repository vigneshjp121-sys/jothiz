-- ============================================================================
-- JOTHIZ E-Commerce Platform — Seed Data (Verified Facts Only)
-- Migration: 0002_seed_data.sql
-- NOTE: No fake testimonials, no unverified FSSAI/GST/GI/Organic claims.
-- ============================================================================

-- Centralized quantity-based pricing tiers (Single source of truth)
INSERT OR IGNORE INTO pricing_tiers (tier_name, min_weight_kg, max_weight_kg, rate_per_kg_paise, is_active) VALUES
  ('Retail 5–9 kg',        5,   9.999,  7500, 1),
  ('Starter 10–29 kg',    10,  29.999,  7000, 1),
  ('Commercial 30–49 kg', 30,  49.999,  6500, 1),
  ('Farm Sack 50–99 kg',  50,  99.999,  6300, 1),
  ('Mega Bulk 100 kg+',  100,  NULL,    6200, 1);

-- Delivery zone configuration (exact local fee/freight confirmed with LR/postal receipt)
INSERT OR IGNORE INTO delivery_zones (zone_code, label_ta, label_en, min_weight_kg, max_weight_kg, flat_fee_paise, per_kg_fee_paise, fee_note_ta, fee_note_en, is_active) VALUES
  ('local_10km',  '10 கி.மீ சுற்றளவு நேரடி டெலிவரி (கட்டணம் தனி)', 'Within 10 km Direct Delivery (charge extra)', 5, NULL, 0, 0, 'தூரம் மற்றும் எடையைப் பொறுத்து டெலிவரி கட்டணம் WhatsApp-ல் உறுதி செய்யப்படும்.', 'Local delivery charge depends on distance and weight; confirmed via WhatsApp before dispatch.', 1),
  ('india_post',  'இந்தியா போஸ்ட் பார்சல் (5–20 kg)',               'India Post Parcel (5–20 kg)',                  5, 20,   0, 0, 'அசல் இந்தியா போஸ்ட் ரசீது கட்டணம் மட்டுமே.', 'Actual India Post receipt charges apply.', 1),
  ('lorry_parcel','லாரி பார்சல் (30 kg+)',                          'Lorry Parcel Transport (30 kg+)',             30, NULL, 0, 0, 'அசல் லாரி LR வாடகை மட்டுமே (VRL / ABT / ARC / Kranti).', 'Actual Lorry Receipt (LR) freight charges apply (VRL / ABT / ARC / Kranti).', 1),
  ('farm_pickup', 'நேரடி கொள்முதல் (பொம்மன்பட்டி, கவுந்தப்பாடி)',    'Direct Farm Pick-up (Bommanpatti)',            5, NULL, 0, 0, 'டெலிவரி கட்டணம் இல்லை.', 'No delivery fee for direct pick-up.', 1);

-- Products (using existing verified photos & current pricing; stock_kg set conservatively to 0 until owner enters actual stock)
INSERT OR IGNORE INTO products (sku, slug, name_ta, name_en, category, short_label_ta, short_label_en, description_ta, description_en, image_url, unit_cost_paise, stock_kg, low_stock_threshold_kg, is_active, is_featured, sort_order) VALUES
  ('JTZ-CS-1KG', 'country-sugar-1kg-pouch',
   'கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 1 kg பவுச் (குறைந்தபட்சம் 5 kg)',
   'Kavundapadi Country Sugar — 1 kg Pouch (Min 5 kg)',
   'retail',
   'குடும்பம் & சோதனை பேக்',
   'Family & Trial Pack',
   'குடும்ப உபயோகம் மற்றும் சோதனை ஆர்டர்களுக்கு ஏற்ற தனித்தனி 1 kg சீல் செய்யப்பட்ட பவுச் பேக்குகள். குறைந்தபட்ச ஆர்டர் 5 kg (₹75/kg).',
   'Individual 1 kg sealed pouches suitable for households and trial orders. Minimum order quantity is 5 kg (₹75/kg).',
   'images/jothiz-pouches-2.jpg', 0, 0, 50, 1, 0, 1),

  ('JTZ-CS-10KG', 'country-sugar-10kg-starter',
   'கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 10 kg பேக்',
   'Kavundapadi Country Sugar — 10 kg Starter Pack',
   'commercial',
   'ஆரம்ப வணிக பேக்',
   'Starter Commercial Pack',
   'சிறிய டீக்கடைகள், கஃபேக்கள் மற்றும் பெரிய குடும்பங்களுக்கு ஏற்ற 10 kg தொகுப்பு (₹70/kg).',
   '10 kg pack suited for small tea shops, cafes, and joint families (₹70/kg).',
   'images/jothiz-pouches-1.jpg', 0, 0, 100, 1, 1, 2),

  ('JTZ-CS-20KG', 'country-sugar-20kg-commercial',
   'கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 20 kg வணிக பேக்',
   'Kavundapadi Country Sugar — 20 kg Commercial Pack',
   'commercial',
   'டீக்கடை & பேக்கரி பேக்',
   'Tea Shop & Bakery Pack',
   'தினசரி டீக்கடைகள், பேக்கரிகள் மற்றும் இனிப்பகங்களுக்கான 20 kg வணிக பேக் (₹70/kg).',
   '20 kg commercial pack designed for daily tea shops, bakeries, and sweet shops (₹70/kg).',
   'images/jothiz-pouches-3.jpg', 0, 0, 100, 1, 1, 3),

  ('JTZ-CS-30KG', 'country-sugar-30kg-sack',
   'கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 30 kg மூட்டை',
   'Kavundapadi Country Sugar — 30 kg Branded Sack',
   'wholesale',
   'சிறப்பு மொத்த மூட்டை',
   '30 kg Wholesale Sack',
   'டீக்கடைகள், பேக்கரிகள், உணவகங்கள் மற்றும் மளிகை கடைகளுக்கான 30 kg நெசவு சாக்கு மூட்டை (₹65/kg = ₹1,950).',
   '30 kg woven sack with inner liner for tea stalls, bakeries, restaurants, and grocery stores (₹65/kg = ₹1,950).',
   'images/jothiz-30kg-sack.jpg', 0, 0, 150, 1, 1, 4),

  ('JTZ-CS-50KG', 'country-sugar-50kg-sack',
   'கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 50 kg மூட்டை',
   'Kavundapadi Country Sugar — 50 kg Farm Sack',
   'wholesale',
   'மொத்த பண்ணை மூட்டை',
   '50 kg Wholesale Sack',
   'பேக்கரிகள், இனிப்பகங்கள் மற்றும் மொத்த விநியோகஸ்தர்களுக்கான 50 kg சாக்கு மூட்டை (₹63/kg = ₹3,150).',
   '50 kg sack suited for bakeries, sweet makers, catering, and grocery distributors (₹63/kg = ₹3,150).',
   'images/jothiz-50kg-sack.jpg', 0, 0, 200, 1, 0, 5),

  ('JTZ-CS-100KG', 'country-sugar-100kg-mega',
   'கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 100 kg (2 × 50 kg)',
   'Kavundapadi Country Sugar — 100 kg Mega Pack (2 × 50 kg)',
   'wholesale',
   'மெகா மொத்த சப்ளை',
   '100 kg Bulk Supply',
   'மொத்த விநியோகஸ்தர்கள், உணவகங்கள் மற்றும் விசேஷ தேவைகளுக்கான 2 × 50 kg மூட்டைகள் (₹62/kg = ₹6,200).',
   'Two 50 kg sacks for distributors, sweet manufacturers, hotels, and large events (₹62/kg = ₹6,200).',
   'images/jothiz-100kg-sack.jpg', 0, 0, 300, 1, 0, 6);

-- Product Variants
INSERT OR IGNORE INTO product_variants (product_id, sku, label_ta, label_en, weight_kg, base_price_paise, image_url, sort_order) VALUES
  ((SELECT id FROM products WHERE sku = 'JTZ-CS-1KG'),  'JTZ-CS-1KG-X5',  '5 kg (5 × 1 kg பவுச்)',  '5 kg (5 × 1 kg Pouches)',  5,  37500, 'images/jothiz-pouches-2.jpg', 1),
  ((SELECT id FROM products WHERE sku = 'JTZ-CS-1KG'),  'JTZ-CS-1KG-X6',  '6 kg (6 × 1 kg பவுச்)',  '6 kg (6 × 1 kg Pouches)',  6,  45000, 'images/jothiz-pouches-2.jpg', 2),
  ((SELECT id FROM products WHERE sku = 'JTZ-CS-1KG'),  'JTZ-CS-1KG-X7',  '7 kg (7 × 1 kg பவுச்)',  '7 kg (7 × 1 kg Pouches)',  7,  52500, 'images/jothiz-pouches-2.jpg', 3),
  ((SELECT id FROM products WHERE sku = 'JTZ-CS-1KG'),  'JTZ-CS-1KG-X8',  '8 kg (8 × 1 kg பவுச்)',  '8 kg (8 × 1 kg Pouches)',  8,  60000, 'images/jothiz-pouches-2.jpg', 4),
  ((SELECT id FROM products WHERE sku = 'JTZ-CS-1KG'),  'JTZ-CS-1KG-X9',  '9 kg (9 × 1 kg பவுச்)',  '9 kg (9 × 1 kg Pouches)',  9,  67500, 'images/jothiz-pouches-2.jpg', 5),
  ((SELECT id FROM products WHERE sku = 'JTZ-CS-10KG'), 'JTZ-CS-10KG-STD','10 kg பேக்',              '10 kg Starter Pack',      10,  70000, 'images/jothiz-pouches-1.jpg', 1),
  ((SELECT id FROM products WHERE sku = 'JTZ-CS-20KG'), 'JTZ-CS-20KG-STD','20 kg வணிக பேக்',         '20 kg Commercial Pack',   20, 140000, 'images/jothiz-pouches-3.jpg', 1),
  ((SELECT id FROM products WHERE sku = 'JTZ-CS-30KG'), 'JTZ-CS-30KG-STD','30 kg சாக்கு மூட்டை',     '30 kg Branded Sack',      30, 195000, 'images/jothiz-30kg-sack.jpg', 1),
  ((SELECT id FROM products WHERE sku = 'JTZ-CS-50KG'), 'JTZ-CS-50KG-STD','50 kg சாக்கு மூட்டை',     '50 kg Farm Sack',         50, 315000, 'images/jothiz-50kg-sack.jpg', 1),
  ((SELECT id FROM products WHERE sku = 'JTZ-CS-100KG'),'JTZ-CS-100KG-STD','100 kg (2 × 50 kg மூட்டை)','100 kg (2 × 50 kg Sacks)',100,620000, 'images/jothiz-100kg-sack.jpg', 1);

-- Site Settings (non-secret operational flags)
INSERT OR IGNORE INTO site_settings (setting_key, setting_value) VALUES
  ('min_order_weight_kg', '5'),
  ('enforce_inventory_on_order', '0'),   -- Enable ('1') once owner enters real stock quantities in Admin
  ('monthly_marketing_budget_inr', '2000');

-- Initial factual bilingual blog articles
INSERT OR IGNORE INTO blog_posts (slug, lang, title, meta_description, excerpt, content_markdown, category, is_published, published_at) VALUES
  ('what-is-nattu-sakkarai', 'en',
   'What Is Nattu Sakkarai (Country Sugar)? Origin, Preparation & Buying Guide',
   'Learn what Nattu Sakkarai (country sugar) is, how traditional sugarcane juice is processed into granular sugar, and how to compare retail and wholesale packs.',
   'A straightforward introduction to traditional country sugar (Nattu Sakkarai), how it differs from refined white sugar, and what buyers in Tamil Nadu should check before ordering.',
   '## What Is Nattu Sakkarai?

Nattu Sakkarai (also called country sugar or cane jaggery powder) is a traditional unrefined sweetener widely used in Tamil Nadu households, tea shops, bakeries, and sweet kitchens. It is made by extracting juice from sugarcane, heating and concentrating it in open pans, cooling the thickened syrup, and breaking it into fine, golden-brown granules.

## How Country Sugar Differs from Refined White Sugar

- **Processing:** Refined white sugar undergoes multiple industrial clarification, crystallization, and whitening steps. Traditional country sugar retains more of the natural sugarcane molasses colour and aroma.
- **Appearance & Texture:** Country sugar ranges from warm golden brown to deep amber, with a slightly soft, granular texture.
- **Culinary Use:** Commonly used in filter coffee, tea, payasam, pongal, adhirasam, baked goods, and everyday cooking.

## What Buyers Should Check Before Ordering

1. **Pack weight & inner lining:** For moisture protection, ensure pouches are sealed tightly and bulk sacks carry an inner liner.
2. **Transparent weighing:** Request weighing proof before dispatch for 30 kg, 50 kg, and 100 kg orders.
3. **Label & compliance details:** Check net weight, ingredients, batch date, storage guidance, and applicable seller details on the delivered package.
4. **Wholesale pricing tiers:** Compare per-kg rates across 5 kg, 10 kg, 20 kg, 30 kg, 50 kg, and 100 kg packs to reduce procurement cost.',
   'Education', 1, '2026-12-29T09:00:00Z'),

  ('nattu-sakkarai-endral-enna', 'ta',
   'நாட்டுச் சர்க்கரை என்றால் என்ன? தயாரிப்பு முறை மற்றும் வாங்கும் வழிகாட்டி',
   'நாட்டுச் சர்க்கரை என்றால் என்ன, வெள்ளை சர்க்கரையிலிருந்து இது எவ்வாறு வேறுபடுகிறது மற்றும் மொத்தமாக வாங்கும்போது கவனிக்க வேண்டிய விஷயங்கள்.',
   'பாரம்பரிய நாட்டுச் சர்க்கரை தயாரிப்பு, அதன் சமையல் பயன்பாடுகள் மற்றும் சில்லறை அல்லது மொத்த ஆர்டருக்கு முன் சரிபார்க்க வேண்டிய முக்கிய குறிப்புகள்.',
   '## நாட்டுச் சர்க்கரை என்றால் என்ன?

நாட்டுச் சர்க்கரை என்பது கரும்புச் சாற்றை பாரம்பரிய முறையில் காய்ச்சி, ஆறவைத்து, சலித்து தயாரிக்கப்படும் சுத்திகரிக்கப்படாத இயற்கை இனிப்பாகும். தமிழ்நாட்டின் இல்லங்கள், டீக்கடைகள், பேக்கரிகள் மற்றும் இனிப்பகங்களில் இது பரவலாக பயன்படுத்தப்படுகிறது.

## வாங்கும் முன் கவனிக்க வேண்டிய 4 முக்கிய விஷயங்கள்

1. **பேக்கிங் பாதுகாப்பு:** ஈரப்பதம் புகாத சீல் செய்யப்பட்ட பவுச் பேக்குகள் அல்லது உள் லைனர் கொண்ட நெசவு சாக்கு மூட்டைகளைத் தேர்வு செய்யவும்.
2. **எடை வெளிப்படைத்தன்மை:** 30 kg, 50 kg மற்றும் 100 kg மூட்டை ஆர்டர்களுக்கு டிஜிட்டல் எடை வீடியோ மற்றும் லாரி பில் (LR) கேட்டுப் பெறவும்.
3. **விலை ஒப்பீடு:** 5 kg (₹75/kg), 10–20 kg (₹70/kg), 30 kg (₹65/kg), 50 kg (₹63/kg), 100 kg (₹62/kg) என எடைக்கேற்ப கிலோ விலை குறைவதைச் சரிபார்க்கவும்.
4. **பாதுகாப்பான சேமிப்பு:** நேரடி ஈரம் படாமல் காற்று புகாத டப்பாவில் அல்லது உலர்ந்த இடத்தில் சேமிக்கவும்.',
   'கல்வி', 1, '2026-12-29T09:00:00Z'),

  ('wholesale-country-sugar-buying-guide', 'en',
   'Wholesale Country Sugar Buying Guide for Tea Shops, Bakeries & Grocery Stores',
   'A practical B2B procurement guide for buying Kavundapadi country sugar in 10kg, 20kg, 30kg, 50kg, and 100kg packs across Tamil Nadu.',
   'How tea stalls, bakeries, sweet shops, and grocery retailers can choose the right pack size, transport mode, and dispatch checks when buying country sugar wholesale.',
   '## Choosing the Right Pack Size

- **Tea shops & small cafes:** Start with **10 kg (₹70/kg)** or **20 kg (₹70/kg)** sealed pouches for easy daily counter handling.
- **Busy bakeries, hotels & sweet shops:** **30 kg branded sacks (₹65/kg = ₹1,950)** or **50 kg sacks (₹63/kg = ₹3,150)** offer lower per-kg cost.
- **Distributors & large events:** **100 kg mega packs (2 × 50 kg at ₹62/kg = ₹6,200)** give the lowest listed slab rate.

## Dispatch & Logistics Options Across Tamil Nadu

- **Within 10 km of Bommanpatti / Kavindapadi:** Direct local delivery (distance-based delivery charge applies).
- **5 kg to 20 kg outstation:** India Post parcel delivery.
- **30 kg and above outstation:** Lorry parcel transport (e.g., VRL, ABT, ARC, Kranti) to your nearest town godown.

## Pre-Order Checklist for Commercial Buyers

- Confirm current seasonal availability and batch date on WhatsApp.
- Ask for a digital weighing video before dispatch.
- Verify the India Post receipt or Lorry Receipt (LR) copy.
- Plan storage away from damp floors and direct sunlight.',
   'Wholesale', 1, '2026-12-29T09:15:00Z');
