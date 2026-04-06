#!/usr/bin/env python3
"""
Newinn.com SEO Audit Script
Analyzes available data from web searches and known site information.
Network-restricted environment: uses cached/indexed data.
"""

import json
import sys
from datetime import datetime

# Data gathered from Google Search indexing and web searches
NEWINN_DATA = {
    "url": "https://www.newinn.com",
    "audit_date": datetime.now().strftime("%Y-%m-%d"),
    "business_type": "Serviced Apartments / Real Estate (Istanbul, Turkey)",
    "on_page": {
        "title": "NEW INN | Furnished Apartments for Rent in Hotel Comfort and Their Prices",
        "title_length": 71,
        "meta_description": "Visit newinn.com to experience the best accommodation and to review our furnished rental apartments in the comfort of a luxury hotel and in the best locations.",
        "meta_description_length": 157,
        "h1": "A wide range of serviced apartments for any type of guest",
        "canonical": "https://www.newinn.com/",
        "language_default": "tr",
        "issues": [
            "Title is 71 chars (ideal: ≤60). Truncation likely in SERPs.",
            "Meta description mentions 'newinn.com' — wastes keyword space.",
            "Meta description doesn't include primary keywords (Istanbul, short-term, serviced apartment price).",
            "H1 is generic — not keyword-rich for primary search queries.",
        ]
    },
    "technical": {
        "https": True,
        "www_redirect": "Likely (Confirmed: www. prefix active)",
        "url_structure": {
            "turkish_projects": "/projects/{slug}/",
            "english_projects": "/en/project/{slug}/",
            "apartment_filter": "/apartment/?_sfm_apartment_city=İstanbul",
            "issues": [
                "CRITICAL: /projects/ vs /en/project/ — inconsistent plural/singular in URL structure causes hreflang confusion.",
                "CRITICAL: Query-parameter URLs (?_sfm_apartment_city=...) are bad for SEO — filter pages not indexable cleanly.",
                "Blog posts lack /en/ prefix even for English content (e.g., /choosing-serviced-apartments-in-istanbul-as-a-digital-nomad/).",
            ]
        },
        "sitemap": "Unknown — access blocked; likely at /sitemap.xml or /sitemap_index.xml",
        "robots_txt": "Unknown — access blocked; AI crawler rules unverified",
        "security_headers": {
            "https": "Confirmed",
            "hsts": "Unknown — not verifiable without HTTP access",
            "csp": "Unknown",
            "x_frame_options": "Unknown",
        },
        "duplicate_domains": {
            "newinn.com": "Primary domain",
            "staynewinn.com": "Alternate domain — splits link equity and brand authority",
            "issue": "CRITICAL: Two separate domains for same brand dilutes backlink authority and creates canonical confusion."
        }
    },
    "multilingual": {
        "languages": ["tr (default)", "en (/en/ path prefix)"],
        "hreflang": {
            "status": "Likely partially implemented",
            "issues": [
                "WARNING: Blog posts (e.g., /difference-between-serviced-apartments-and-hotels-in-istanbul/) appear in English without /en/ prefix — signals broken hreflang.",
                "WARNING: /projects/ (TR) vs /en/project/ (EN) singular/plural inconsistency may break hreflang reciprocal links.",
                "WARNING: staynewinn.com pages lack clear hreflang relationship with newinn.com.",
            ]
        }
    },
    "content": {
        "blog_posts_found": [
            "Digital Nomads Accommodation in Istanbul",
            "Serviced Apartments vs. Hotels in Istanbul",
            "Advantages of Being a Next-Generation Property Owner (Newinner)",
            "Comfortable Living Without Owning a Home: Advantages of Furnished Apartments",
        ],
        "content_issues": [
            "Thin content risk: Project pages may lack sufficient descriptive text (common in real-estate sites).",
            "E-E-A-T: No visible author attribution on blog posts (found from search results).",
            "Corporate stays page content needs verification.",
            "Long-stay pages (/long-stays/) are archive pages — need unique value-added content.",
        ],
        "keyword_opportunities": [
            "Istanbul serviced apartments",
            "furnished apartments Istanbul",
            "short term apartment rental Istanbul",
            "corporate accommodation Istanbul",
            "digital nomad accommodation Istanbul",
        ]
    },
    "schema": {
        "detected": "Unknown — access blocked",
        "expected_types": ["RealEstateAgent", "Apartment", "Organization", "LocalBusiness"],
        "issues": [
            "No verified JSON-LD schema detected from search results.",
            "Apartment listing pages should have schema.org/Apartment markup.",
            "Organization schema with logo, contactPoint, sameAs links to social profiles needed.",
            "LocalBusiness schema with address, phone, geo coordinates needed.",
        ]
    },
    "performance": {
        "core_web_vitals": "Unknown — PageSpeed API access blocked",
        "known_issues": [
            "Real estate sites with many images commonly suffer high LCP (>2.5s).",
            "JavaScript-heavy apartment filter (?_sfm_...) suggests heavy JS payload.",
            "Multiple third-party embeds (WhatsApp, social media) common on Turkish hospitality sites.",
        ]
    },
    "images": {
        "status": "Unknown — access blocked",
        "likely_issues": [
            "Real estate imagery (apartments, facilities) often large file sizes.",
            "WebP format adoption needs verification.",
            "Alt text for apartment images likely missing or generic.",
        ]
    },
    "ai_search": {
        "llms_txt": "Unknown — /llms.txt not verified (access blocked)",
        "ai_crawler_management": "Unknown — robots.txt access blocked",
        "aeo_signals": "Partial — some blog content answers user questions (digital nomad, corporate stays).",
    },
    "brand_and_links": {
        "secondary_domain": "staynewinn.com",
        "third_party_listings": ["Expedia", "TripAdvisor", "SilverDoor Apartments", "Sembo", "AlMosafer"],
        "social": ["Facebook: @staynewinn", "Google Play (mobile app)"],
        "issues": [
            "staynewinn.com creates brand confusion and dilutes link equity.",
            "Social media pages use 'Stay New Inn' brand — inconsistent with 'NEW INN' on website.",
            "Mobile app presence is positive but no app schema markup verified.",
        ]
    }
}

def calculate_scores(data):
    """Calculate weighted SEO scores based on findings."""
    scores = {
        "technical_seo": 0,
        "content_quality": 0,
        "on_page_seo": 0,
        "schema_markup": 0,
        "performance": 0,
        "images": 0,
        "ai_search_readiness": 0,
    }

    # Technical SEO (25%) — URL structure issues are critical
    tech_deductions = len(data["technical"]["url_structure"]["issues"]) * 8
    tech_deductions += 15  # dual-domain penalty
    scores["technical_seo"] = max(0, 70 - tech_deductions)

    # Content Quality (20%) — E-E-A-T, blog content present
    content_deductions = len(data["content"]["content_issues"]) * 5
    scores["content_quality"] = max(0, 65 - content_deductions)

    # On-Page SEO (15%) — title too long, meta description suboptimal, generic H1
    onpage_deductions = len(data["on_page"]["issues"]) * 8
    scores["on_page_seo"] = max(0, 75 - onpage_deductions)

    # Schema Markup (15%) — no verified schema
    scores["schema_markup"] = 20  # Very low — no confirmed schema

    # Performance (10%) — unknown but JS-heavy filter suspected
    scores["performance"] = 50  # Unknown, conservatively medium

    # Images (10%) — common real-estate issues
    scores["images"] = 45  # Unknown, conservatively low-medium

    # AI Search Readiness (5%) — partial
    scores["ai_search_readiness"] = 35

    # Weighted total
    weights = {
        "technical_seo": 0.25,
        "content_quality": 0.20,
        "on_page_seo": 0.15,
        "schema_markup": 0.15,
        "performance": 0.10,
        "images": 0.10,
        "ai_search_readiness": 0.05,
    }

    total = sum(scores[k] * weights[k] for k in scores)

    return scores, round(total, 1)

scores, total = calculate_scores(NEWINN_DATA)

output = {
    "site": "newinn.com",
    "audit_date": NEWINN_DATA["audit_date"],
    "overall_score": total,
    "category_scores": scores,
    "data": NEWINN_DATA
}

print(json.dumps(output, indent=2, ensure_ascii=False))
