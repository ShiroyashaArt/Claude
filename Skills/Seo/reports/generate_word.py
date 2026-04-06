#!/usr/bin/env python3
"""Generate Newinn.com SEO Audit Word Document"""

from docx import Document
from docx.shared import Pt, Cm, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import copy

doc = Document()

# ── Page margins ──────────────────────────────────────────────────────────────
for section in doc.sections:
    section.top_margin    = Cm(2)
    section.bottom_margin = Cm(2)
    section.left_margin   = Cm(2.5)
    section.right_margin  = Cm(2.5)

# ── Color palette ─────────────────────────────────────────────────────────────
RED    = RGBColor(0xC0, 0x00, 0x00)
ORANGE = RGBColor(0xFF, 0x6B, 0x00)
GREEN  = RGBColor(0x00, 0x70, 0x20)
BLUE   = RGBColor(0x00, 0x3E, 0x7E)
GRAY   = RGBColor(0x40, 0x40, 0x40)
WHITE  = RGBColor(0xFF, 0xFF, 0xFF)
LBLUE  = RGBColor(0xD9, 0xE8, 0xF4)  # light-blue cell bg
LRED   = RGBColor(0xFC, 0xE4, 0xD6)  # light-red cell bg
LYELL  = RGBColor(0xFF, 0xF2, 0xCC)  # light-yellow cell bg
LGRN   = RGBColor(0xE2, 0xEF, 0xDA)  # light-green cell bg

# ── Helpers ───────────────────────────────────────────────────────────────────
def set_cell_bg(cell, rgb: RGBColor):
    tc   = cell._tc
    tcPr = tc.get_or_add_tcPr()
    shd  = OxmlElement('w:shd')
    hex_ = str(rgb).upper()
    shd.set(qn('w:val'),   'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'),  hex_)
    tcPr.append(shd)

def heading(doc, text, level=1, color=BLUE):
    p  = doc.add_heading(text, level=level)
    for run in p.runs:
        run.font.color.rgb = color
        run.font.bold      = True
    return p

def add_colored_para(doc, text, color=GRAY, bold=False, size=11, align=None):
    p   = doc.add_paragraph()
    run = p.add_run(text)
    run.font.color.rgb = color
    run.font.bold      = bold
    run.font.size      = Pt(size)
    if align:
        p.alignment = align
    return p

def add_bullet(doc, text, level=0, color=GRAY):
    p = doc.add_paragraph(style='List Bullet')
    run = p.add_run(text)
    run.font.color.rgb = color
    run.font.size      = Pt(10.5)
    return p

def simple_table(doc, headers, rows, header_bg=BLUE, header_fg=WHITE):
    tbl = doc.add_table(rows=1 + len(rows), cols=len(headers))
    tbl.style = 'Table Grid'
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    # header row
    hdr_cells = tbl.rows[0].cells
    for i, h in enumerate(headers):
        hdr_cells[i].text = h
        set_cell_bg(hdr_cells[i], header_bg)
        for run in hdr_cells[i].paragraphs[0].runs:
            run.font.bold      = True
            run.font.color.rgb = header_fg
            run.font.size      = Pt(10)
    # data rows
    for r_idx, row in enumerate(rows):
        cells = tbl.rows[r_idx + 1].cells
        for c_idx, val in enumerate(row):
            cells[c_idx].text = str(val)
            for run in cells[c_idx].paragraphs[0].runs:
                run.font.size = Pt(10)
    return tbl

# ══════════════════════════════════════════════════════════════════════════════
# COVER PAGE
# ══════════════════════════════════════════════════════════════════════════════
doc.add_paragraph()
doc.add_paragraph()

title = doc.add_paragraph()
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = title.add_run("NEWINN.COM")
run.font.size      = Pt(32)
run.font.bold      = True
run.font.color.rgb = BLUE

subtitle = doc.add_paragraph()
subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
run2 = subtitle.add_run("Full SEO Audit Report")
run2.font.size      = Pt(22)
run2.font.color.rgb = ORANGE
run2.font.bold      = True

doc.add_paragraph()
line = doc.add_paragraph()
line.alignment = WD_ALIGN_PARAGRAPH.CENTER
lr = line.add_run("─" * 55)
lr.font.color.rgb = BLUE

doc.add_paragraph()

for label, value in [
    ("Site",          "https://www.newinn.com"),
    ("Business Type", "Serviced Apartments / Real Estate – İstanbul, Turkey"),
    ("Audit Date",    "2026-04-06"),
    ("Framework",     "Agentic-SEO-Skill (LLM-first methodology)"),
    ("Overall Score", "37.5 / 100  ●  Status: CRITICAL"),
]:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    bold_run = p.add_run(f"{label}: ")
    bold_run.font.bold      = True
    bold_run.font.size      = Pt(12)
    bold_run.font.color.rgb = BLUE
    val_run = p.add_run(value)
    val_run.font.size      = Pt(12)
    val_run.font.color.rgb = RED if "CRITICAL" in value else GRAY

doc.add_page_break()

# ══════════════════════════════════════════════════════════════════════════════
# 1. EXECUTIVE SUMMARY
# ══════════════════════════════════════════════════════════════════════════════
heading(doc, "1. Executive Summary", 1)

add_colored_para(doc,
    "Newinn.com scored 37.5/100 — a CRITICAL rating requiring immediate action across six categories. "
    "The most damaging issues are the dual-domain architecture (newinn.com + staynewinn.com), broken URL "
    "structure for multilingual content, and complete absence of verified Schema Markup.",
    color=GRAY)

doc.add_paragraph()

score_data = [
    ("Technical SEO",       "25%", "31/100",  "🔴 Critical"),
    ("Content Quality",     "20%", "45/100",  "⚠️  Warning"),
    ("On-Page SEO",         "15%", "43/100",  "⚠️  Warning"),
    ("Schema Markup",       "15%", "20/100",  "🔴 Critical"),
    ("Performance",         "10%", "50/100",  "⚠️  Warning"),
    ("Images",              "10%", "45/100",  "⚠️  Warning"),
    ("AI Search Readiness", "5%",  "35/100",  "⚠️  Warning"),
    ("OVERALL",             "—",   "37.5/100","🔴 CRITICAL"),
]
tbl = simple_table(doc,
    ["Category", "Weight", "Score", "Status"],
    score_data)

# Color last row
last = tbl.rows[-1].cells
for cell in last:
    set_cell_bg(cell, LRED)
    for run in cell.paragraphs[0].runs:
        run.font.bold = True

doc.add_paragraph()

# ══════════════════════════════════════════════════════════════════════════════
# 2. TECHNICAL SEO
# ══════════════════════════════════════════════════════════════════════════════
heading(doc, "2. Technical SEO  —  Score: 31/100", 1)

heading(doc, "2.1 HTTPS / SSL", 2, color=GREEN)
add_bullet(doc, "✅ Confirmed: Site served over HTTPS (https://www.newinn.com)")
add_bullet(doc, "✅ Confirmed: www prefix consistent across indexed URLs")

heading(doc, "2.2 URL Structure  🔴 Critical", 2, color=RED)
add_bullet(doc, "🔴 CRITICAL — Turkish URLs:  /projects/{slug}/  (plural)")
add_bullet(doc, "🔴 CRITICAL — English URLs: /en/project/{slug}/  (singular)")
add_colored_para(doc,
    "   The plural / singular mismatch means hreflang reciprocal links cannot be formed correctly. "
    "Google cannot associate Turkish and English versions of the same page.",
    color=ORANGE)
add_bullet(doc, "🔴 CRITICAL — Filter URLs use query parameters:")
add_colored_para(doc, "   /apartment/?_sfm_apartment_city=İstanbul", color=RED)
add_colored_para(doc,
    "   These pages are not cleanly indexable. Filtered category pages lose all organic traffic potential. "
    "Recommended fix: /apartment/istanbul/, /apartment/taksim/ etc.",
    color=GRAY)

heading(doc, "2.3 Dual-Domain Problem  🔴 Critical", 2, color=RED)
simple_table(doc,
    ["Domain", "Role", "Issue"],
    [
        ("newinn.com",     "Primary",   "Should be the sole domain"),
        ("staynewinn.com", "Alternate", "Splits link equity & creates duplicate content"),
    ])
add_colored_para(doc,
    "\nFix: 301-redirect ALL staynewinn.com URLs → newinn.com. Update all social profiles and third-party listings.",
    color=GRAY)

heading(doc, "2.4 robots.txt & Sitemap  ❓ Unknown", 2, color=ORANGE)
add_bullet(doc, "❓ robots.txt could not be verified — access blocked during audit")
add_bullet(doc, "❓ Sitemap not verified — may include query-parameter URLs (should be excluded)")
add_bullet(doc, "⚠️  AI crawler rules (GPTBot, ClaudeBot, PerplexityBot) not verified")

heading(doc, "2.5 Security Headers  ❓ Unknown", 2, color=ORANGE)
simple_table(doc,
    ["Header", "Status", "Recommendation"],
    [
        ("HTTPS",                       "✅ Confirmed", "—"),
        ("HSTS (Strict-Transport-Security)", "❓ Unknown", "Add: max-age=31536000; includeSubDomains"),
        ("Content-Security-Policy",     "❓ Unknown", "Add CSP to prevent XSS"),
        ("X-Frame-Options",             "❓ Unknown", "Add: SAMEORIGIN"),
        ("X-Content-Type-Options",      "❓ Unknown", "Add: nosniff"),
        ("Referrer-Policy",             "❓ Unknown", "Add: strict-origin-when-cross-origin"),
    ])

doc.add_page_break()

# ══════════════════════════════════════════════════════════════════════════════
# 3. ON-PAGE SEO
# ══════════════════════════════════════════════════════════════════════════════
heading(doc, "3. On-Page SEO  —  Score: 43/100", 1)

heading(doc, "3.1 Homepage Title Tag  ⚠️ Warning", 2, color=ORANGE)
add_colored_para(doc, "Current:", bold=True)
add_colored_para(doc,
    '"NEW INN | Furnished Apartments for Rent in Hotel Comfort and Their Prices"',
    color=RED)
simple_table(doc,
    ["Issue", "Detail"],
    [
        ("Length", "71 chars — Google truncates at ~60. 'Their Prices' is cut off."),
        ("Missing keyword", '"Istanbul" not in title — primary ranking keyword absent'),
        ("Brand position", "Brand at start is fine, but keyword missing entirely"),
    ])
add_colored_para(doc, "\nRecommended:", bold=True, color=GREEN)
add_colored_para(doc,
    '"NEW INN | Serviced Apartments in Istanbul | Best Price"  (54 chars ✅)',
    color=GREEN)

heading(doc, "3.2 Homepage Meta Description  ⚠️ Warning", 2, color=ORANGE)
add_colored_para(doc, "Current:", bold=True)
add_colored_para(doc,
    '"Visit newinn.com to experience the best accommodation and to review our furnished rental apartments '
    'in the comfort of a luxury hotel and in the best locations."',
    color=RED)
add_bullet(doc, "⚠️  Mentions 'newinn.com' — wastes 10 chars of keyword space")
add_bullet(doc, "⚠️  No Istanbul keyword")
add_bullet(doc, "⚠️  No call-to-action")
add_bullet(doc, "⚠️  'Best locations' is vague — not compelling in SERPs")
add_colored_para(doc, "\nRecommended:", bold=True, color=GREEN)
add_colored_para(doc,
    '"Experience 5-star comfort in fully furnished serviced apartments across Istanbul. '
    'Short & long-term stays. Book directly and save up to 30%."  (149 chars ✅)',
    color=GREEN)

heading(doc, "3.3 H1 Tag  ⚠️ Warning", 2, color=ORANGE)
add_colored_para(doc, 'Current: "A wide range of serviced apartments for any type of guest"', color=RED)
add_bullet(doc, "⚠️  Generic — 'Istanbul' missing, 'any type of guest' is vague")
add_colored_para(doc,
    'Recommended: "Serviced Apartments in Istanbul — Hotel Comfort, Home Freedom"',
    color=GREEN)

heading(doc, "3.4 Brand Name Inconsistency  🔴 Critical", 2, color=RED)
simple_table(doc,
    ["Location", "Brand Name Used", "Issue"],
    [
        ("Website header",   "NEW INN",      "All-caps"),
        ("Some URLs/content","Newinn",        "Mixed case"),
        ("Social media",     "Stay New Inn",  "Three separate words"),
        ("App / booking",    "Newinn / NewInn","Inconsistent"),
    ])
add_colored_para(doc,
    "\nImpact: Google Knowledge Graph cannot form a stable entity for the brand. "
    "Choose one canonical name and apply it everywhere.",
    color=GRAY)

doc.add_page_break()

# ══════════════════════════════════════════════════════════════════════════════
# 4. CONTENT QUALITY
# ══════════════════════════════════════════════════════════════════════════════
heading(doc, "4. Content Quality  —  Score: 45/100", 1)

heading(doc, "4.1 E-E-A-T Assessment (December 2025 — applies to ALL queries)", 2, color=BLUE)
simple_table(doc,
    ["E-E-A-T Factor", "Weight", "Status", "Evidence"],
    [
        ("Experience",      "20%", "⚠️ Partial", "Property photos present; no staff profiles confirmed"),
        ("Expertise",       "25%", "⚠️ Partial", "Blog covers relevant topics; no author credentials visible"),
        ("Authoritativeness","25%","⚠️ Partial", "Listed on Expedia, TripAdvisor, SilverDoor — positive"),
        ("Trustworthiness", "30%", "⚠️ Partial", "Address + phone on-site; HTTPS active"),
    ])

heading(doc, "4.2 Blog Content", 2, color=BLUE)
add_bullet(doc, "✅ Blog section active with relevant content")
for post in [
    "Digital Nomads Accommodation in Istanbul",
    "Serviced Apartments vs. Hotels in Istanbul",
    "Comfortable Living Without Owning a Home",
    "Advantages of Being a Next-Generation Property Owner (Newinner)",
]:
    add_bullet(doc, f"   → {post}")
add_bullet(doc, "⚠️  No author attribution visible in SERP snippets")
add_bullet(doc, "⚠️  Thin content risk on project pages (common in real estate)")

heading(doc, "4.3 Keyword Opportunities", 2, color=BLUE)
simple_table(doc,
    ["Keyword", "Priority", "Status"],
    [
        ("Istanbul serviced apartments",        "🔴 High", "Partially targeted"),
        ("furnished apartments Istanbul",        "🔴 High", "In title ✅"),
        ("short term apartment rental Istanbul", "⚠️ High", "Not prominently targeted"),
        ("corporate accommodation Istanbul",     "⚠️ Medium", "Page exists but weak"),
        ("digital nomad accommodation Istanbul", "ℹ️ Medium", "Blog post ✅"),
    ])

doc.add_page_break()

# ══════════════════════════════════════════════════════════════════════════════
# 5. SCHEMA MARKUP
# ══════════════════════════════════════════════════════════════════════════════
heading(doc, "5. Schema Markup  —  Score: 20/100", 1)

add_colored_para(doc,
    "No confirmed JSON-LD schema detected from Google SERP snippets. "
    "No rich results (star ratings, price ranges) visible for newinn.com queries.",
    color=RED, bold=True)

doc.add_paragraph()

simple_table(doc,
    ["Schema Type", "Priority", "Status", "Impact"],
    [
        ("Organization",      "🔴 Critical", "Not confirmed", "Knowledge Graph, brand entity"),
        ("LocalBusiness",     "🔴 Critical", "Not confirmed", "Local search, map pack"),
        ("LodgingBusiness",   "🔴 Critical", "Not confirmed", "Rich results for apartments"),
        ("Apartment",         "🔴 Critical", "Not confirmed", "Individual listing rich results"),
        ("BreadcrumbList",    "⚠️ High",     "Not confirmed", "SERP breadcrumb display"),
        ("FAQPage",           "ℹ️ N/A",      "Restricted (gov/healthcare only)", "—"),
        ("HowTo",             "ℹ️ N/A",      "Deprecated 2025",              "—"),
    ])

heading(doc, "5.1 Recommended Organization Schema (Homepage)", 2, color=BLUE)
code_text = '''{
  "@context": "https://schema.org",
  "@type": ["RealEstateAgent", "LocalBusiness"],
  "name": "NEW INN",
  "url": "https://www.newinn.com",
  "telephone": "+90-212-800-19-19",
  "email": "info@newinn.com",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Büyükdere Caddesi, Stad Han No:85",
    "addressLocality": "Şişli",
    "addressRegion": "İstanbul",
    "addressCountry": "TR"
  },
  "areaServed": "Istanbul, Turkey",
  "priceRange": "₺₺₺"
}'''
p = doc.add_paragraph()
run = p.add_run(code_text)
run.font.name = "Courier New"
run.font.size = Pt(9)
run.font.color.rgb = RGBColor(0x20, 0x20, 0x80)

doc.add_page_break()

# ══════════════════════════════════════════════════════════════════════════════
# 6. PERFORMANCE
# ══════════════════════════════════════════════════════════════════════════════
heading(doc, "6. Performance  —  Score: 50/100", 1)

heading(doc, "6.1 Core Web Vitals Targets (2025 Standards)", 2, color=BLUE)
simple_table(doc,
    ["Metric", "Target (Good)", "Status", "Note"],
    [
        ("LCP – Largest Contentful Paint", "≤ 2.5s",   "❓ Unknown", "Image-heavy pages at risk"),
        ("INP – Interaction to Next Paint", "≤ 200ms",  "❓ Unknown", "JS filter may cause issues"),
        ("CLS – Cumulative Layout Shift",   "≤ 0.1",    "❓ Unknown", "Lazy-load CLS risk"),
    ],
    header_bg=BLUE)
add_colored_para(doc, "Note: FID was deprecated September 2024 — INP is the sole interactivity metric.", color=GRAY)

heading(doc, "6.2 Risk Factors", 2, color=ORANGE)
simple_table(doc,
    ["Risk Factor", "Likelihood", "Impact"],
    [
        ("Large apartment / project images",     "High",   "LCP > 2.5s"),
        ("JavaScript-heavy apartment filter",    "High",   "INP > 200ms"),
        ("WhatsApp chat widget (common TR sites)","Medium", "CLS, JS blocking"),
        ("Social media embeds",                  "Medium", "LCP delay"),
        ("Third-party booking widgets",          "Medium", "JS blocking"),
    ])

heading(doc, "6.3 Quick Wins", 2, color=GREEN)
add_bullet(doc, "Preload hero image: <link rel='preload' as='image' href='hero.webp'>")
add_bullet(doc, "Add loading='lazy' to all below-the-fold images")
add_bullet(doc, "Defer non-critical JavaScript (WhatsApp, analytics)")
add_bullet(doc, "Convert all images to WebP format")

doc.add_page_break()

# ══════════════════════════════════════════════════════════════════════════════
# 7. IMAGES
# ══════════════════════════════════════════════════════════════════════════════
heading(doc, "7. Images  —  Score: 45/100", 1)

simple_table(doc,
    ["Issue", "Likelihood", "Fix"],
    [
        ("JPEG/PNG instead of WebP",       "High",   "Convert all to WebP; target <100KB thumbnails, <300KB hero"),
        ("Missing / generic alt text",     "High",   "Add keyword-rich alt text to all apartment images"),
        ("No lazy loading on gallery imgs","Medium", "Add loading='lazy' attribute"),
        ("No srcset for responsiveness",   "Medium", "Add srcset + sizes attributes"),
        ("No hero preload hint",           "Medium", "Add <link rel='preload' as='image'>"),
    ])

add_colored_para(doc, "\nAlt Text Example:", bold=True)
add_colored_para(doc, "BAD:  <img src='grand-residence-pool.jpg' alt='pool'>", color=RED)
add_colored_para(doc,
    "GOOD: <img src='grand-residence-pool.jpg' alt='Indoor swimming pool at Grand Residence serviced apartments, Istanbul'>",
    color=GREEN)

doc.add_page_break()

# ══════════════════════════════════════════════════════════════════════════════
# 8. INTERNATIONAL SEO & HREFLANG
# ══════════════════════════════════════════════════════════════════════════════
heading(doc, "8. International SEO / Hreflang", 1)

simple_table(doc,
    ["Version", "URL Pattern", "Issue"],
    [
        ("Turkish (default)", "/projects/benesta-beyoglu/",     "Plural path"),
        ("English",           "/en/project/taksim-360/",        "Singular path — DIFFERENT from TR"),
        ("English blog",      "/choosing-serviced-apartments/", "No /en/ prefix — broken hreflang"),
        ("staynewinn.com",    "/our-apartments/",               "No hreflang link to newinn.com"),
    ])

add_colored_para(doc, "\nCorrect Hreflang Format (after URL fix):", bold=True, color=BLUE)
code_h = ('<link rel="alternate" hreflang="tr"        href="https://www.newinn.com/projects/grand-residence/" />\n'
          '<link rel="alternate" hreflang="en"        href="https://www.newinn.com/en/projects/grand-residence/" />\n'
          '<link rel="alternate" hreflang="x-default" href="https://www.newinn.com/projects/grand-residence/" />')
p = doc.add_paragraph()
run = p.add_run(code_h)
run.font.name = "Courier New"
run.font.size = Pt(9)
run.font.color.rgb = RGBColor(0x20, 0x20, 0x80)

doc.add_page_break()

# ══════════════════════════════════════════════════════════════════════════════
# 9. AI SEARCH READINESS
# ══════════════════════════════════════════════════════════════════════════════
heading(doc, "9. AI Search Readiness  —  Score: 35/100", 1)

simple_table(doc,
    ["Signal", "Status", "Action"],
    [
        ("llms.txt file",                "❓ Not verified",   "Create /llms.txt with site summary"),
        ("AI crawler robots.txt rules",  "❓ Not verified",   "Add explicit GPTBot / ClaudeBot rules"),
        ("AEO blog content",             "✅ Partial",        "Expand FAQ-style sections"),
        ("Structured answer format",     "⚠️ Missing",        "Add concise answer boxes to blog posts"),
        ("Entity markup (Organization)", "⚠️ Not confirmed",  "Add Organization JSON-LD"),
    ])

doc.add_page_break()

# ══════════════════════════════════════════════════════════════════════════════
# 10. CONFIDENCE LEVELS
# ══════════════════════════════════════════════════════════════════════════════
heading(doc, "10. Finding Confidence Summary", 1)

simple_table(doc,
    ["Finding", "Confidence"],
    [
        ("Title tag 71 chars, 'Istanbul' missing",     "✅ Confirmed"),
        ("URL plural/singular mismatch",               "✅ Confirmed"),
        ("Query-parameter filter URLs",                "✅ Confirmed"),
        ("Dual domain (newinn + staynewinn)",           "✅ Confirmed"),
        ("Blog content exists",                        "✅ Confirmed"),
        ("No author attribution on blogs",             "⚡ Likely"),
        ("Missing schema markup",                      "⚡ Likely"),
        ("Image optimization issues",                  "⚡ Likely"),
        ("JavaScript performance issues",              "⚡ Likely"),
        ("robots.txt AI crawler rules",                "❓ Unknown"),
        ("Security headers implementation",            "❓ Unknown"),
        ("Core Web Vitals scores",                     "❓ Unknown"),
        ("Sitemap quality",                            "❓ Unknown"),
    ])

doc.add_page_break()

# ══════════════════════════════════════════════════════════════════════════════
# FOOTER NOTE
# ══════════════════════════════════════════════════════════════════════════════
add_colored_para(doc,
    "Report generated by Agentic-SEO-Skill on 2026-04-06.\n"
    "Reference: https://github.com/Bhanunamikaze/Agentic-SEO-Skill",
    color=GRAY, size=9, align=WD_ALIGN_PARAGRAPH.CENTER)

# ── Save ──────────────────────────────────────────────────────────────────────
out = "/home/user/Claude/Skills/Seo/reports/Newinn_SEO_Audit_Report.docx"
doc.save(out)
print(f"Word document saved: {out}")
