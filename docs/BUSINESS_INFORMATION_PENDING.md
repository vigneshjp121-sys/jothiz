# JOTHIZ — Pending Business Information & Verification Tracker

> Do NOT publish unverified values or placeholder badges on the live website.  
> Update `config.js` and `migrations/0002_seed_data.sql` only after owner confirmation.

| Item | Current Status | Where to Add Once Verified |
| :--- | :--- | :--- |
| Product spelling (`Kavundapadi` vs `Kavindapadi`) | Using `Kavundapadi Country Sugar` per request; postal line keeps `Kavindapadi (PO)` | Confirm final spelling across pages & schema |
| Exact 6-digit PIN code | Pending verification | `config.js`, JSON-LD `PostalAddress.postalCode`, footer |
| FSSAI registration / licence number | Pending owner confirmation | `config.js`, footer, product label info |
| GST status / GSTIN | Pending owner confirmation | `config.js`, invoice template, terms |
| GI Tag certification | Not verified (claim removed publicly) | Add only if official certificate/registration exists |
| Organic certification (NPOP / PGS) | Not verified (claim removed publicly) | Add only if certified |
| Customer testimonials | Pending verification (hardcoded reviews removed) | Insert into D1 `testimonials` with `is_verified=1, consent_obtained=1` |
| Shelf life / best-before period | Pending supplier confirmation | Product pages & label compliance block |
| Storage instructions | Pending supplier confirmation | Product pages & blog guide |
| Manufacturer / packer legal entity name | Pending owner confirmation | Footer, policy pages, invoice |
| Product cost per kg (`unit_cost_paise`) | Set to `0` in seed SQL | Update in `/admin/` → Inventory for accurate profit calculation |
| Real opening stock (`stock_kg`) | Set to `0`; `enforce_inventory_on_order = '0'` | Enter actual stock in `/admin/`, then toggle enforcement to `'1'` |
| GA4 Measurement ID (`G-...`) | Pending configuration | `config.js` (`ga4MeasurementId`) |
| Meta Pixel ID & CAPI Token | Pending configuration | `config.js` (`metaPixelId`) + Worker secrets |
| Facebook & Instagram page URLs | Pending confirmation | `config.js`, footer social links, JSON-LD `sameAs` |
| Original Search Console Excel export | Pending verification (only summary cited) | Review full Queries/Pages report before keyword expansion |
| Active phone/WhatsApp confirmation | Preserved `+91 89033 26883` & `+91 88386 62641` | Confirm both remain active |
