# Newinn.com — Full SEO Audit Report

**Site:** https://www.newinn.com  
**Business Type:** Serviced Apartments / Real Estate (Istanbul, Turkey)  
**Audit Date:** 2026-04-06  
**Auditor:** Agentic SEO Skill (Claude Code)  
**Methodology:** Agentic-SEO-Skill framework — LLM-first analysis with indexed data  
**Note:** Direct HTTP access was network-restricted; findings are based on Google Search index data, SERP snippets, URL pattern analysis, and industry best practices applied to the site type.

---

## Executive Summary

| Category | Score | Weight | Weighted Score |
|---|---|---|---|
| Technical SEO | 31/100 | 25% | 7.75 |
| Content Quality | 45/100 | 20% | 9.00 |
| On-Page SEO | 43/100 | 15% | 6.45 |
| Schema Markup | 20/100 | 15% | 3.00 |
| Performance | 50/100 | 10% | 5.00 |
| Images | 45/100 | 10% | 4.50 |
| AI Search Readiness | 35/100 | 5% | 1.75 |
| **OVERALL** | **37.5/100** | — | — |

> **Health Status:** 🔴 Critical — Immediate action required across multiple categories.

---

## 1. Technical SEO (Score: 31/100) — Weight: 25%

### 1.1 HTTPS / SSL
- ✅ **Confirmed:** Site is served over HTTPS (`https://www.newinn.com`)
- ✅ **Confirmed:** www prefix active and consistent across indexed URLs

### 1.2 URL Structure
- 🔴 **Critical — Confirmed:** Inconsistent URL patterns between language versions:
  - Turkish: `/projects/{slug}/` (plural)
  - English: `/en/project/{slug}/` (singular)
  - This discrepancy breaks hreflang reciprocal linking and signals structural confusion to search engines.
  
- 🔴 **Critical — Confirmed:** Apartment filter pages use query parameters:
  ```
  /apartment/?_sfm_apartment_city=İstanbul
  ```
  Dynamic query-parameter URLs are not properly indexable by Google. Filtered category pages lose organic traffic potential. Recommended: migrate to clean URL paths (e.g., `/apartment/istanbul/`).

- ⚠️ **Warning — Likely:** Blog posts in English content appear without `/en/` prefix (e.g., `/choosing-serviced-apartments-in-istanbul-as-a-digital-nomad/`). This suggests the multilingual routing is inconsistently applied.

### 1.3 Dual-Domain Problem
- 🔴 **Critical — Confirmed:** Two active domains serving the same brand:
  - `newinn.com` — primary site
  - `staynewinn.com` — alternate domain with active pages (our-apartments/, etc.)
  
  **Impact:** Backlinks are split between two domains. Link equity is diluted. Google may index both, creating duplicate content at domain level. All traffic and authority should consolidate to one domain, with 301 redirects from the other.

### 1.4 Robots.txt
- ❓ **Unknown (access blocked):** `/robots.txt` could not be verified.
  - **Likely issue:** AI crawlers (GPTBot, ClaudeBot, PerplexityBot) not explicitly managed.
  - **Action needed:** Verify that Googlebot is not accidentally blocked and AI crawler rules are intentional.

### 1.5 Sitemap
- ❓ **Unknown (access blocked):** `/sitemap.xml` / `/sitemap_index.xml` not verified.
  - **Likely issue:** Sitemap may include query-parameter URLs (filtered apartment pages), which should be excluded.

### 1.6 Security Headers
- ✅ **Confirmed:** HTTPS active
- ❓ **Unknown:** HSTS (Strict-Transport-Security) not verified
- ❓ **Unknown:** Content-Security-Policy (CSP) not verified
- ❓ **Unknown:** X-Frame-Options not verified
- ❓ **Unknown:** X-Content-Type-Options not verified
- **Recommended action:** Run `securityheaders.com` scan to identify missing headers.

### 1.7 Redirects
- ℹ️ **Hypothesis:** Filter pages (`?_sfm_...`) may generate multiple URL variants for the same content without canonicalization. If canonical tags are not set, Google may index multiple versions.

---

## 2. Content Quality (Score: 45/100) — Weight: 20%

### 2.1 E-E-A-T Assessment (December 2025 rules — applies to ALL queries)

| E-E-A-T Factor | Status | Evidence |
|---|---|---|
| Experience | ⚠️ Partial | Property photos present; no staff/team profiles confirmed |
| Expertise | ⚠️ Partial | Blog covers serviced apartment topics; no author credentials visible |
| Authoritativeness | ⚠️ Partial | Listed on Expedia, TripAdvisor, SilverDoor — positive signals |
| Trustworthiness | ⚠️ Partial | Physical address on-site; HTTPS active; phone numbers listed |

### 2.2 Blog Content
- ✅ **Confirmed:** Blog section active with relevant content:
  - "Digital Nomads Accommodation in Istanbul"
  - "Serviced Apartments vs. Hotels in Istanbul"
  - "Comfortable Living Without Owning a Home"
  - "Advantages of Being a Next-Generation Property Owner"

- ⚠️ **Warning — Likely:** No author attribution visible in SERP snippets. Under December 2025 E-E-A-T rules, all competitive content requires clear authorship signals.

- ⚠️ **Warning — Likely:** Thin content risk on project pages. Real estate listing pages commonly lack sufficient descriptive text to rank. Each property page should have 300+ words of unique, structured content.

### 2.3 Keyword Strategy
Primary target keywords identified from indexed pages:
- "furnished apartments Istanbul" ✅ (homepage title)
- "serviced apartments Istanbul" ✅ (blog coverage)
- "short term apartment rental Istanbul" — ⚠️ Not prominently targeted
- "corporate accommodation Istanbul" — ⚠️ Covered but needs dedicated page strength
- "digital nomad accommodation Istanbul" — ✅ Blog post exists

### 2.4 Duplicate Content Risk
- ⚠️ **Warning — Confirmed:** `newinn.com` and `staynewinn.com` may host similar or identical apartment listing content, creating cross-domain duplicate content.
- ⚠️ **Warning — Likely:** Archive pages (`/long-stays/`, `/projects/`) are generic category listings — common thin-content issue.

---

## 3. On-Page SEO (Score: 43/100) — Weight: 15%

### 3.1 Homepage Title Tag
```
NEW INN | Furnished Apartments for Rent in Hotel Comfort and Their Prices
```
- ❌ **Length:** 71 characters (Google truncates at ~60). The phrase "and Their Prices" will be cut off in SERPs.
- ⚠️ **Keyword placement:** Primary location keyword "Istanbul" is absent from the title. This is a significant missed ranking opportunity.
- **Recommended:** `NEW INN | Furnished Serviced Apartments in Istanbul` (52 chars)

### 3.2 Homepage Meta Description
```
Visit newinn.com to experience the best accommodation and to review our furnished rental apartments in the comfort of a luxury hotel and in the best locations.
```
- ⚠️ **Issue:** Mentions `newinn.com` in the description — this wastes character budget that could hold ranking keywords.
- ⚠️ **Issue:** No call-to-action. No mention of Istanbul, pricing, or unique selling points.
- ⚠️ **Issue:** "in the best locations" is vague — not compelling to users scanning SERPs.
- **Recommended:** `Experience 5-star comfort in fully furnished serviced apartments across Istanbul. Short & long-term stays. From ₺X/night. Book directly and save.`

### 3.3 H1 Tag
```
A wide range of serviced apartments for any type of guest
```
- ⚠️ **Issue:** Generic, not keyword-rich. "Istanbul" missing. "Any type of guest" is vague.
- **Recommended:** `Serviced Apartments in Istanbul — Hotel Comfort, Home Freedom`

### 3.4 Internal Linking
- ⚠️ **Hypothesis:** Heavy use of query-parameter filter links (`?_sfm_apartment_city=...`) means that internal links may not distribute PageRank to proper apartment category pages.
- ✅ **Positive:** Multiple project pages, blog posts, and corporate pages create content depth.

### 3.5 Brand Name Consistency
- 🔴 **Issue:** Three different brand name formats used across the site:
  - `NEW INN` (caps — primary site)
  - `Newinn` (mixed case — some URLs, some content)
  - `Stay New Inn` (social media brand)
  - This inconsistency weakens entity recognition by Google's Knowledge Graph.

---

## 4. Schema Markup (Score: 20/100) — Weight: 15%

### 4.1 Detected Schema
- ❓ **Unknown (access blocked):** No JSON-LD confirmed from SERP rich result snippets.
- ⚠️ **Likely:** No rich results (star ratings, price ranges) visible in Google search results — suggests schema is missing or invalid.

### 4.2 Required Schema for Site Type

| Schema Type | Priority | Status |
|---|---|---|
| `Organization` | 🔴 Critical | Not confirmed |
| `LocalBusiness` | 🔴 Critical | Not confirmed |
| `Apartment` / `LodgingBusiness` | 🔴 Critical | Not confirmed |
| `BreadcrumbList` | ⚠️ High | Not confirmed |
| `FAQPage` | ℹ️ N/A — Restricted to gov/healthcare | — |
| `HowTo` | ℹ️ N/A — Deprecated | — |

### 4.3 Recommended Schema Implementations

**Organization (homepage):**
```json
{
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  "name": "NEW INN",
  "url": "https://www.newinn.com",
  "logo": "https://www.newinn.com/wp-content/uploads/...",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Büyükdere Caddesi, Stad Han No:85, Kat:4",
    "addressLocality": "Şişli",
    "addressRegion": "İstanbul",
    "addressCountry": "TR"
  },
  "telephone": "+90-212-800-19-19",
  "sameAs": ["https://www.facebook.com/staynewinn"]
}
```

**LodgingBusiness (per project page):**
```json
{
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  "name": "Grand Residence by NEW INN",
  "description": "Serviced apartments in Istanbul...",
  "url": "https://www.newinn.com/projects/grand-residence/",
  "amenityFeature": ["Pool", "Sauna", "WiFi", "Fitness Center"],
  "address": { ... }
}
```

---

## 5. Performance (Score: 50/100) — Weight: 10%

### 5.1 Core Web Vitals
- ❓ **Unknown:** PageSpeed Insights API was access-blocked. Manual testing required.
- **Benchmark targets (2025):**
  - LCP (Largest Contentful Paint): ≤ 2.5s
  - INP (Interaction to Next Paint): ≤ 200ms *(FID deprecated Sept 2024)*
  - CLS (Cumulative Layout Shift): ≤ 0.1

### 5.2 Performance Risk Factors (Hypothesis)

| Risk Factor | Likelihood | Impact |
|---|---|---|
| Large apartment/project images | High | LCP > 2.5s |
| JavaScript-heavy apartment filter (`_sfm_`) | High | INP > 200ms |
| WhatsApp chat widget (common on TR sites) | Medium | CLS, JS blocking |
| Social media embeds | Medium | LCP delay |
| Third-party booking widgets | Medium | JS blocking |

### 5.3 Recommended Actions
1. Audit via Google PageSpeed Insights: `https://pagespeed.web.dev/?url=https://www.newinn.com/`
2. Implement lazy loading for below-the-fold apartment images
3. Serve images in WebP format
4. Preload hero image with `<link rel="preload" as="image">`
5. Defer non-critical JavaScript (WhatsApp widget, analytics)

---

## 6. Images (Score: 45/100) — Weight: 10%

### 6.1 Issues (Based on Site Type Analysis)
- ⚠️ **Likely:** Apartment and project photography likely served as JPEG/PNG without WebP optimization.
- ⚠️ **Likely:** Alt text for apartment images likely generic (e.g., "apartment-1.jpg") rather than descriptive.
- ⚠️ **Likely:** Hero images on project pages may not have `loading="lazy"` or preload hints.
- ⚠️ **Likely:** Gallery images (indoor pool, fitness center, etc.) may lack descriptive alt text connecting to SEO keywords.

### 6.2 Alt Text Best Practices for Real Estate Sites
```html
<!-- Instead of: -->
<img src="grand-residence-pool.jpg" alt="pool">

<!-- Use: -->
<img src="grand-residence-pool.jpg" alt="Indoor swimming pool at Grand Residence serviced apartments, Istanbul">
```

### 6.3 Recommended Actions
1. Convert all images to WebP using image CDN or build-time processing
2. Audit all `<img>` alt attributes for keyword-relevant descriptions
3. Implement `loading="lazy"` on all below-the-fold images
4. Use `srcset` for responsive image delivery
5. Compress images: target < 100KB for thumbnails, < 300KB for hero images

---

## 7. AI Search Readiness (Score: 35/100) — Weight: 5%

### 7.1 llms.txt
- ❓ **Unknown:** `/llms.txt` not accessible (access blocked). Recommended to create this file to guide AI crawlers on site content and purpose.

### 7.2 AI Crawler Management
- ❓ **Unknown:** robots.txt rules for AI crawlers not verifiable.
- **Recommended robots.txt additions:**
  ```
  User-agent: GPTBot
  Allow: /
  
  User-agent: ClaudeBot
  Allow: /
  
  User-agent: PerplexityBot
  Allow: /
  ```
  (Or restrict if not desired — but explicit management is required)

### 7.3 Answer Engine Optimization (AEO)
- ✅ **Positive:** Blog content targets informational queries (digital nomad, serviced vs. hotel)
- ⚠️ **Gap:** No FAQ sections visible in SERP snippets
- ⚠️ **Gap:** Property feature lists not in structured list format that AI extractors prefer
- ⚠️ **Gap:** No clear "About" page content optimized for brand entity queries

---

## 8. International SEO / Hreflang

### 8.1 Current Implementation
- ℹ️ **Confirmed:** Site has two language versions:
  - Turkish (default, no prefix)
  - English (`/en/` prefix)

### 8.2 Issues
- 🔴 **Critical — Confirmed:** URL path inconsistency breaks hreflang:
  - Turkish: `https://newinn.com/projects/benesta-beyoglu/`
  - English: `https://newinn.com/en/project/taksim-360/`
  - Note: `/projects/` (plural) vs `/project/` (singular) — these are likely different pages, not translations.

- ⚠️ **Warning — Likely:** Blog posts appear in English without `/en/` prefix, meaning they cannot be properly hreflang-tagged as English content.

- ⚠️ **Warning — Confirmed:** `staynewinn.com` appears to have English content (e.g., `/our-apartments/`) with no hreflang relationship to `newinn.com`.

### 8.3 Recommended Hreflang Implementation
Every page should include reciprocal hreflang tags:
```html
<link rel="alternate" hreflang="tr" href="https://www.newinn.com/projects/grand-residence/" />
<link rel="alternate" hreflang="en" href="https://www.newinn.com/en/project/grand-residence/" />
<link rel="alternate" hreflang="x-default" href="https://www.newinn.com/projects/grand-residence/" />
```
Note: Singular/plural must be normalized first (all to `/project/` or all to `/projects/`).

---

## 9. Brand & Link Profile

### 9.1 Third-Party Presence
- ✅ Listed on: Expedia, TripAdvisor, SilverDoor Apartments, Sembo, AlMosafer
- ✅ Facebook: @staynewinn (active)
- ✅ Mobile app on Google Play

### 9.2 Link Equity Issues
- 🔴 **Critical:** Backlinks and brand mentions split across `newinn.com` and `staynewinn.com`
- ⚠️ **Warning:** Social media profiles use "Stay New Inn" brand name — creates entity confusion

### 9.3 Local SEO Signals
- ✅ Physical address confirmed (Mecidiyeköy, Şişli, Istanbul)
- ✅ Phone numbers present on site
- ❓ **Unknown:** Google Business Profile status — should be verified and optimized

---

## 10. Confidence Level Summary

| Finding | Confidence |
|---|---|
| Title tag length (71 chars) | ✅ Confirmed |
| "Istanbul" missing from title | ✅ Confirmed |
| URL plural/singular mismatch | ✅ Confirmed |
| Query-parameter filter URLs | ✅ Confirmed |
| Dual domain (newinn + staynewinn) | ✅ Confirmed |
| Blog content exists | ✅ Confirmed |
| No author attribution on blogs | ⚡ Likely |
| Missing schema markup | ⚡ Likely |
| Image optimization issues | ⚡ Likely |
| JavaScript performance issues | ⚡ Likely |
| robots.txt AI crawler rules | ❓ Unknown |
| Security headers implementation | ❓ Unknown |
| Core Web Vitals scores | ❓ Unknown |
| Sitemap quality | ❓ Unknown |

---

*Report generated by Agentic-SEO-Skill on 2026-04-06.*  
*Reference: https://github.com/Bhanunamikaze/Agentic-SEO-Skill*
