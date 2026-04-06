# Newinn.com — SEO Action Plan

**Site:** https://www.newinn.com  
**Audit Date:** 2026-04-06  
**Overall Score:** 37.5/100 → Target: 70+/100  

---

## Priority Matrix

| Priority | Issues Count | Estimated Score Gain |
|---|---|---|
| 🔴 Critical (Fix Now) | 6 issues | +20-25 points |
| ⚠️ High (Fix Next 30 days) | 9 issues | +8-12 points |
| ℹ️ Medium (Fix Next 90 days) | 8 issues | +4-6 points |

---

## 🔴 CRITICAL — Fix Now (Week 1-2)

---

### CRIT-1: Consolidate newinn.com + staynewinn.com onto One Domain

**Category:** Technical SEO  
**Impact:** Very High — Link equity, brand authority, duplicate content  
**Effort:** High (dev work required)

**Problem:**  
Two separate active domains (`newinn.com` and `staynewinn.com`) split backlink authority and create cross-domain duplicate content. Google sees two separate entities.

**Fix:**
1. Decide on primary domain: `newinn.com` (recommended — shorter, cleaner)
2. Implement 301 redirects from ALL `staynewinn.com` URLs → corresponding `newinn.com` URLs
3. Update all internal links, social profiles, and third-party listings to `newinn.com`
4. Add canonical tags on `newinn.com` pages pointing to themselves
5. Submit updated sitemap to Google Search Console after migration

**Expected outcome:** All backlinks from staynewinn.com consolidate authority to newinn.com.

---

### CRIT-2: Fix URL Structure Inconsistency (Plural/Singular)

**Category:** Technical SEO, International SEO  
**Impact:** High — Hreflang breaks, crawler confusion  
**Effort:** Medium

**Problem:**
- Turkish URLs: `/projects/{slug}/` (plural)  
- English URLs: `/en/project/{slug}/` (singular)  
These appear to be different pages, not translations — breaking hreflang completely.

**Fix:**
1. Audit all English project pages — determine if `/en/project/` and `/projects/` versions are translations or different content
2. Standardize: choose either `/project/` or `/projects/` for BOTH languages
3. Correct format: `https://newinn.com/projects/taksim-360/` (TR) ↔ `https://newinn.com/en/projects/taksim-360/` (EN)
4. Update hreflang tags to reflect corrected URLs
5. 301 redirect old URLs to new standardized ones
6. Update sitemap

---

### CRIT-3: Replace Query-Parameter Filter URLs with Clean URLs

**Category:** Technical SEO  
**Impact:** High — Category pages not properly indexable  
**Effort:** Medium-High

**Problem:**
```
/apartment/?_sfm_apartment_city=İstanbul
```
Filtered pages via query parameters are not cleanly indexable. Google may crawl them but won't assign them consistent rankings.

**Fix:**
1. Implement URL-based filtering: `/apartment/istanbul/`, `/apartment/taksim/`, etc.
2. Configure 301 redirects from old query-parameter URLs to new clean URLs
3. Update internal navigation links
4. Add canonical tags on all filtered pages
5. Submit new clean category URLs to Google Search Console for indexing

---

### CRIT-4: Rewrite Homepage Title Tag

**Category:** On-Page SEO  
**Impact:** High — Direct SERP visibility and CTR  
**Effort:** Low (15 minutes)

**Problem:**
```
NEW INN | Furnished Apartments for Rent in Hotel Comfort and Their Prices
```
- 71 characters (Google cuts at ~60 — "Their Prices" is cut)
- "Istanbul" missing — primary keyword not in title

**Fix:**
```html
<title>NEW INN | Serviced Apartments in Istanbul | Best Price</title>
```
(54 characters — includes Istanbul + clear value proposition)

Or for Turkish page:
```html
<title>NEW INN | İstanbul Serviced Apart — Otel Konforu, Ev Özgürlüğü</title>
```

---

### CRIT-5: Add Organization + LocalBusiness JSON-LD Schema

**Category:** Schema Markup  
**Impact:** High — Rich results eligibility, Knowledge Graph  
**Effort:** Low-Medium (1-2 hours)

**Fix — Add to `<head>` of homepage:**
```json
{
  "@context": "https://schema.org",
  "@type": ["RealEstateAgent", "LocalBusiness"],
  "name": "NEW INN",
  "alternateName": "Newinn",
  "url": "https://www.newinn.com",
  "logo": "https://www.newinn.com/[logo-url]",
  "description": "Istanbul'un önde gelen serviced apartment şirketi. Otel konforu, ev özgürlüğü.",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Büyükdere Caddesi, Stad Han No:85, Kat:4",
    "addressLocality": "Şişli",
    "addressRegion": "İstanbul",
    "postalCode": "34394",
    "addressCountry": "TR"
  },
  "telephone": "+90-212-800-19-19",
  "email": "info@newinn.com",
  "sameAs": [
    "https://www.facebook.com/staynewinn",
    "https://www.newinn.com"
  ],
  "areaServed": "Istanbul, Turkey",
  "priceRange": "₺₺₺",
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
    "opens": "00:00",
    "closes": "23:59"
  }
}
```

---

### CRIT-6: Rewrite Homepage Meta Description

**Category:** On-Page SEO  
**Impact:** Medium-High — CTR from SERPs  
**Effort:** Low (15 minutes)

**Problem:**
```
Visit newinn.com to experience the best accommodation and to review our furnished rental apartments in the comfort of a luxury hotel and in the best locations.
```
- Wastes space mentioning the domain name
- No Istanbul keyword
- No call to action
- Vague ("best locations")

**Fix:**
```
Discover fully furnished serviced apartments across Istanbul — hotel comfort, home freedom. Short & long-term stays. Book directly and save up to 30%.
```
(149 characters ✅)

---

## ⚠️ HIGH PRIORITY — Fix Next 30 Days

---

### HIGH-1: Implement Proper Hreflang Tags on All Pages

**Category:** International SEO  
**Effort:** Medium

Every page must have reciprocal hreflang tags:
```html
<link rel="alternate" hreflang="tr" href="https://www.newinn.com/projects/grand-residence/" />
<link rel="alternate" hreflang="en" href="https://www.newinn.com/en/projects/grand-residence/" />
<link rel="alternate" hreflang="x-default" href="https://www.newinn.com/projects/grand-residence/" />
```
**After** fixing URL structure (CRIT-2). Don't implement hreflang before fixing plural/singular.

---

### HIGH-2: Add LodgingBusiness Schema to Each Project Page

**Category:** Schema Markup  
**Effort:** Medium (template once, apply to all projects)

```json
{
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  "name": "Grand Residence by NEW INN",
  "url": "https://www.newinn.com/projects/grand-residence/",
  "description": "...",
  "address": { "@type": "PostalAddress", "addressLocality": "İstanbul", "addressCountry": "TR" },
  "amenityFeature": [
    {"@type": "LocationFeatureSpecification", "name": "Indoor Pool", "value": true},
    {"@type": "LocationFeatureSpecification", "name": "Sauna", "value": true},
    {"@type": "LocationFeatureSpecification", "name": "WiFi", "value": true},
    {"@type": "LocationFeatureSpecification", "name": "Fitness Center", "value": true}
  ]
}
```

---

### HIGH-3: Rewrite H1 on Homepage

**Category:** On-Page SEO  
**Effort:** Low

**Current:** `A wide range of serviced apartments for any type of guest`  
**Recommended:** `Serviced Apartments in Istanbul — Hotel Comfort, Home Freedom`

---

### HIGH-4: Add Author Attribution to All Blog Posts

**Category:** Content / E-E-A-T  
**Effort:** Low-Medium

Under December 2025 E-E-A-T rules, author attribution is required for all competitive content:
1. Create author profile pages with bio, credentials, LinkedIn link
2. Add `<author>` markup + JSON-LD `Person` schema to each post
3. Add byline to blog post headers: "By [Name], Istanbul Hospitality Expert"

---

### HIGH-5: Audit and Verify robots.txt

**Category:** Technical SEO  
**Effort:** Low

1. Ensure Googlebot, Bingbot not accidentally blocked
2. Add explicit AI crawler rules:
   ```
   User-agent: GPTBot
   Allow: /
   
   User-agent: ClaudeBot
   Allow: /
   
   User-agent: PerplexityBot
   Allow: /
   ```
3. Block internal search/filter result pages: `Disallow: /*?_sfm_*`

---

### HIGH-6: Verify and Fix Security Headers

**Category:** Technical SEO / Trust  
**Effort:** Low-Medium (server config)

Test at: https://securityheaders.com/?q=newinn.com

Recommended headers to add:
```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Frame-Options: SAMEORIGIN
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

---

### HIGH-7: Optimize and Convert Images to WebP

**Category:** Images / Performance  
**Effort:** Medium

1. Audit all images using browser DevTools or a crawl
2. Convert all JPEG/PNG to WebP (use Squoosh, Sharp, or Cloudflare Images)
3. Target file sizes: thumbnails < 50KB, hero images < 200KB
4. Add `loading="lazy"` to all below-the-fold images
5. Preload hero image: `<link rel="preload" as="image" href="hero.webp">`

---

### HIGH-8: Add Descriptive Alt Text to All Images

**Category:** Images  
**Effort:** Medium

Audit all `<img>` tags. Replace empty or generic alt text:
```html
<!-- Bad -->
<img src="pool.jpg" alt="">
<img src="apartment-1.jpg" alt="apartment">

<!-- Good -->
<img src="pool.jpg" alt="Indoor heated pool at Grand Residence serviced apartments in Istanbul">
<img src="apartment-1.jpg" alt="1+1 fully furnished apartment living room at NEW INN Grand Residence">
```

---

### HIGH-9: Run Core Web Vitals Audit

**Category:** Performance  
**Effort:** Low (diagnosis), Medium-High (fixes)

1. Test: https://pagespeed.web.dev/?url=https://www.newinn.com/
2. Test: https://pagespeed.web.dev/?url=https://www.newinn.com/projects/grand-residence/ (project page)
3. Target: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1
4. Common fixes: defer JS, optimize images, reduce CLS from lazy-loaded content

---

## ℹ️ MEDIUM PRIORITY — Fix Next 90 Days

---

### MED-1: Create /llms.txt for AI Search Readiness

Create `/llms.txt` at root to guide AI crawlers:
```
# NEW INN — Serviced Apartments Istanbul
> Istanbul'un lider serviced apartment şirketi. Kısa ve uzun dönem kiralık daireler.

## Key Pages
- Homepage: https://www.newinn.com/
- Projects: https://www.newinn.com/projects/
- Corporate Stays: https://www.newinn.com/corporate-stays/
- Blog: https://www.newinn.com/blog/

## About
NEW INN provides hotel-comfort serviced apartments in Istanbul, Turkey.
Short, medium, and long-term furnished apartment rentals.
Contact: info@newinn.com | Tel: +90 212 800 19 19
```

---

### MED-2: Standardize Brand Name Across All Touchpoints

Audit and align these brand name variants:
- `NEW INN` (site header)
- `Newinn` (some URLs/content)
- `Stay New Inn` (social media)

Choose one canonical name for Google Knowledge Graph entity consistency.

---

### MED-3: Enrich Project Pages with Unique Content

Each project page should include:
- 300+ words of unique descriptive text
- Apartment type breakdown (1+0, 1+1, 2+1, 3+1) with square meters
- Neighborhood description + nearby attractions/transit
- Pricing range
- Photo gallery with keyword-rich alt text
- BreadcrumbList schema

---

### MED-4: Create Dedicated Location Pages with Clean URLs

Current: `/apartment/?_sfm_apartment_city=İstanbul`  
Target: `/apartment/istanbul/`, `/apartment/beyoglu/`, `/apartment/taksim/`

Each location page should have:
- Unique H1 with location name
- Description of the neighborhood
- Grid of available apartments
- LocalBusiness schema with neighborhood geo coordinates

---

### MED-5: Optimize Long-Stay and Corporate Pages

- `/long-stays/` — Add unique content about long-term stay benefits, pricing model, FAQ
- `/corporate-stays/` — Add case studies, client logos (with permission), benefits list, inquiry form schema

---

### MED-6: Verify and Optimize Google Business Profile

1. Claim/verify Google Business Profile for NEW INN
2. Add all locations as sub-listings
3. Ensure NAP consistency (Name, Address, Phone) matches newinn.com
4. Add high-quality photos to GBP
5. Respond to all reviews

---

### MED-7: Add FAQ Sections to Key Pages

Note: `FAQPage` schema is now restricted to government/healthcare sites (2025 update). However, FAQ content still helps with AEO (Answer Engine Optimization) for AI search.

Add FAQ sections (without FAQPage schema) to:
- Homepage: "What is a serviced apartment?", "How does pricing work?", "What's included?"
- Corporate page: "Do you offer corporate billing?", "Minimum stay for corporate?"

---

### MED-8: Add BreadcrumbList Schema to All Deep Pages

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.newinn.com/"},
    {"@type": "ListItem", "position": 2, "name": "Projects", "item": "https://www.newinn.com/projects/"},
    {"@type": "ListItem", "position": 3, "name": "Grand Residence", "item": "https://www.newinn.com/projects/grand-residence/"}
  ]
}
```

---

## Quick Wins Checklist (Do This Week)

- [ ] Rewrite title tag (CRIT-4) — 15 min
- [ ] Rewrite meta description (CRIT-6) — 15 min
- [ ] Rewrite H1 (HIGH-3) — 5 min
- [ ] Add Organization JSON-LD to homepage (CRIT-5) — 1-2 hours
- [ ] Test robots.txt at https://search.google.com/search-console/robots-testing-tool — 15 min
- [ ] Run PageSpeed Insights test and screenshot results — 10 min
- [ ] Run Security Headers test at securityheaders.com — 10 min

---

## Verification Checklist

After implementing fixes, verify with:

| Tool | URL | What to Check |
|---|---|---|
| Google Search Console | search.google.com/search-console | Coverage, hreflang errors, Core Web Vitals |
| PageSpeed Insights | pagespeed.web.dev | LCP, INP, CLS scores |
| Rich Results Test | search.google.com/test/rich-results | Schema markup validation |
| Robots.txt Tester | In Search Console | Crawler access |
| Security Headers | securityheaders.com/?q=newinn.com | Header grades |
| Hreflang Checker | aleydasolis.com/en/resources/hreflang-checker | Reciprocal hreflang |

---

*Action Plan generated by Agentic-SEO-Skill on 2026-04-06.*  
*Reference: https://github.com/Bhanunamikaze/Agentic-SEO-Skill*
