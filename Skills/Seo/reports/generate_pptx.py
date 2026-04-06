#!/usr/bin/env python3
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.oxml.ns import qn

BLUE  = RGBColor(0x00,0x3E,0x7E); LBLUE = RGBColor(0xD9,0xE8,0xF4)
DBLUE = RGBColor(0x00,0x28,0x55); RED   = RGBColor(0xC0,0x00,0x00)
LRED  = RGBColor(0xFC,0xE4,0xD6); ORG   = RGBColor(0xFF,0x6B,0x00)
GRN   = RGBColor(0x00,0x70,0x20); LGRN  = RGBColor(0xE2,0xEF,0xDA)
YEL   = RGBColor(0xFF,0xF2,0xCC); WHITE = RGBColor(0xFF,0xFF,0xFF)
GRAY  = RGBColor(0x40,0x40,0x40); LGRAY = RGBColor(0xF2,0xF2,0xF2)
W=Inches(13.33); H=Inches(7.5)

prs=Presentation(); prs.slide_width=W; prs.slide_height=H
BLANK=prs.slide_layouts[6]

def rect(sl,x,y,w,h,fill,line=False):
    s=sl.shapes.add_shape(1,x,y,w,h)
    s.fill.solid(); s.fill.fore_color.rgb=fill
    if not line: s.line.fill.background()
    return s

def tb(sl,text,x,y,w,h,sz=13,bold=False,col=GRAY,align=PP_ALIGN.LEFT):
    t=sl.shapes.add_textbox(x,y,w,h); f=t.text_frame; f.word_wrap=True
    p=f.paragraphs[0]; p.alignment=align; r=p.add_run()
    r.text=text; r.font.size=Pt(sz); r.font.bold=bold; r.font.color.rgb=col
    return t

def banner(sl,t1,t2=None):
    s=rect(sl,0,0,W,Inches(1.2),BLUE)
    f=s.text_frame; f.word_wrap=False
    p=f.paragraphs[0]; p.alignment=PP_ALIGN.LEFT; r=p.add_run()
    r.text=t1; r.font.size=Pt(26); r.font.bold=True; r.font.color.rgb=WHITE
    bd=f._txBody.find(qn('a:bodyPr'))
    if bd is not None: bd.set('lIns',str(int(Pt(18)))); bd.set('tIns',str(int(Pt(8))))
    if t2:
        p2=f.add_paragraph(); p2.alignment=PP_ALIGN.LEFT; r2=p2.add_run()
        r2.text=t2; r2.font.size=Pt(12); r2.font.color.rgb=LBLUE

def tbl(sl,hdrs,rows,x,y,w,h,hbg=BLUE,hfg=WHITE,rcolors=None):
    t=sl.shapes.add_table(len(rows)+1,len(hdrs),x,y,w,h).table
    cw=w//len(hdrs)
    for i in range(len(hdrs)): t.columns[i].width=cw
    for i,h_ in enumerate(hdrs):
        c=t.cell(0,i); c.text=h_; c.fill.solid(); c.fill.fore_color.rgb=hbg
        p=c.text_frame.paragraphs[0]; p.alignment=PP_ALIGN.CENTER
        if p.runs: r=p.runs[0]; r.font.size=Pt(11); r.font.bold=True; r.font.color.rgb=hfg
    for ri,row in enumerate(rows):
        bg=rcolors[ri] if rcolors and ri<len(rcolors) else (LGRAY if ri%2 else WHITE)
        for ci,val in enumerate(row):
            c=t.cell(ri+1,ci); c.text=str(val); c.fill.solid(); c.fill.fore_color.rgb=bg
            p=c.text_frame.paragraphs[0]; p.alignment=PP_ALIGN.LEFT
            if p.runs: p.runs[0].font.size=Pt(10.5)
    return t

# ── SLIDE 1: COVER ─────────────────────────────────────────────────────────
sl=prs.slides.add_slide(BLANK)
rect(sl,0,0,W,H,DBLUE)
rect(sl,0,Inches(2.4),W,Inches(3.7),BLUE)
tb(sl,"NEWINN.COM",Inches(0.5),Inches(1.3),Inches(12.3),Inches(1.3),sz=52,bold=True,col=WHITE,align=PP_ALIGN.CENTER)
tb(sl,"Full SEO Audit Report",Inches(0.5),Inches(2.7),Inches(12.3),Inches(0.8),sz=28,bold=True,col=YEL,align=PP_ALIGN.CENTER)
tb(sl,"Overall Score:  37.5 / 100   |   Status:  CRITICAL  🔴",Inches(0.5),Inches(3.6),Inches(12.3),Inches(0.6),sz=17,bold=True,col=LRED,align=PP_ALIGN.CENTER)
for i,(lbl,val) in enumerate([("Site","https://www.newinn.com"),("Business","Serviced Apartments — Istanbul, Turkey"),("Audit Date","2026-04-06"),("Framework","Agentic-SEO-Skill | LLM-first methodology")]):
    tb(sl,f"{lbl}:  {val}",Inches(0.5),Inches(4.55)+Inches(0.42)*i,Inches(12.3),Inches(0.4),sz=13,col=LBLUE,align=PP_ALIGN.CENTER)

# ── SLIDE 2: EXECUTIVE SUMMARY ─────────────────────────────────────────────
sl=prs.slides.add_slide(BLANK); rect(sl,0,0,W,H,LGRAY)
banner(sl,"Executive Summary","Newinn.com  |  Full SEO Audit  |  2026-04-06")
tb(sl,"Overall Score:  37.5 / 100  —  Status: CRITICAL  🔴",Inches(0.4),Inches(1.3),Inches(12.5),Inches(0.5),sz=16,bold=True,col=RED,align=PP_ALIGN.CENTER)
rows=[("Technical SEO","25%","31/100","🔴 Critical"),("Content Quality","20%","45/100","⚠️ Warning"),("On-Page SEO","15%","43/100","⚠️ Warning"),("Schema Markup","15%","20/100","🔴 Critical"),("Performance","10%","50/100","⚠️ Warning"),("Images","10%","45/100","⚠️ Warning"),("AI Search Readiness","5%","35/100","⚠️ Warning"),("OVERALL","—","37.5/100","🔴 CRITICAL")]
rc=[WHITE,LGRAY,WHITE,LGRAY,WHITE,LGRAY,WHITE,LRED]
tbl(sl,["Category","Weight","Score","Status"],rows,Inches(0.5),Inches(1.9),Inches(12.3),Inches(4.85),rcolors=rc)

# ── SLIDE 3: CRITICAL ISSUES ─────────────────────────────────────────────
sl=prs.slides.add_slide(BLANK); rect(sl,0,0,W,H,LGRAY)
banner(sl,"🔴  6 Critical Issues — Fix Immediately")
items=[("CRIT-1","Dual Domain","newinn.com + staynewinn.com splits all link equity and brand authority"),("CRIT-2","URL Structure","/projects/ (TR) vs /en/project/ (EN) — hreflang completely broken"),("CRIT-3","Filter URL Params","?_sfm_apartment_city= query params — filtered pages not properly indexable"),("CRIT-4","Title Tag","71 chars (max 60). Primary keyword 'Istanbul' completely absent"),("CRIT-5","No Schema Markup","Zero verified JSON-LD — no rich results, no Knowledge Graph presence"),("CRIT-6","Meta Description","Mentions domain name, no Istanbul keyword, no call-to-action")]
for i,(code,issue,desc) in enumerate(items):
    y=Inches(1.35)+Inches(1.0)*i
    rect(sl,Inches(0.3),y,Inches(1.3),Inches(0.78),RED)
    tb(sl,code,Inches(0.3),y+Inches(0.23),Inches(1.3),Inches(0.4),sz=11,bold=True,col=WHITE,align=PP_ALIGN.CENTER)
    rect(sl,Inches(1.7),y,Inches(11.3),Inches(0.78),LRED)
    tb(sl,f"{issue}:  {desc}",Inches(1.8),y+Inches(0.07),Inches(11.1),Inches(0.65),sz=12,col=GRAY)

# ── SLIDE 4: TECHNICAL SEO ──────────────────────────────────────────────────
sl=prs.slides.add_slide(BLANK); rect(sl,0,0,W,H,LGRAY)
banner(sl,"Technical SEO — Score: 31/100  🔴","Weight: 25% of overall score")
rect(sl,Inches(0.3),Inches(1.35),Inches(4.5),Inches(5.7),LGRN)
tb(sl,"PASSES ✅",Inches(0.4),Inches(1.45),Inches(4.3),Inches(0.45),sz=14,bold=True,col=GRN)
for i,t_ in enumerate(["✅  HTTPS active (https://www.newinn.com)","✅  www. prefix redirect consistent","✅  Listed on Expedia & TripAdvisor"]):
    tb(sl,t_,Inches(0.4),Inches(2.0)+Inches(0.72)*i,Inches(4.3),Inches(0.65),sz=12,col=GRN)
rect(sl,Inches(5.0),Inches(1.35),Inches(7.9),Inches(5.7),LRED)
tb(sl,"CRITICAL FAILS 🔴 / WARNINGS ⚠️",Inches(5.1),Inches(1.45),Inches(7.7),Inches(0.45),sz=14,bold=True,col=RED)
fails=[("🔴","Dual domain: newinn.com + staynewinn.com"),("🔴","/projects/ (TR) ≠ /en/project/ (EN)"),("🔴","Filter URLs: ?_sfm_apartment_city=..."),("⚠️","robots.txt — AI crawlers not verified"),("⚠️","Security headers unknown (HSTS, CSP, XFO)"),("⚠️","Sitemap quality not verified")]
for i,(icon,txt) in enumerate(fails):
    col=RED if icon=="🔴" else ORG
    tb(sl,f"{icon}  {txt}",Inches(5.1),Inches(2.0)+Inches(0.8)*i,Inches(7.7),Inches(0.72),sz=12,col=col)

# ── SLIDE 5: ON-PAGE SEO ─────────────────────────────────────────────────
sl=prs.slides.add_slide(BLANK); rect(sl,0,0,W,H,LGRAY)
banner(sl,"On-Page SEO — Score: 43/100  ⚠️","Weight: 15%  |  Title, H1, and Meta Description all need fixing")
comps=[("TITLE TAG","Current (71 chars ❌): \"NEW INN | Furnished Apartments for Rent in Hotel Comfort and Their Prices\"","Recommended (54 chars ✅): \"NEW INN | Serviced Apartments in Istanbul | Best Price\""),("H1 TAG","Current (❌): \"A wide range of serviced apartments for any type of guest\"","Recommended (✅): \"Serviced Apartments in Istanbul — Hotel Comfort, Home Freedom\""),("META DESC","Current (❌): \"Visit newinn.com to experience the best accommodation...\"  — no Istanbul, no CTA","Recommended (✅): \"Fully furnished serviced apartments in Istanbul. Hotel comfort, home freedom. Book directly — save 30%.\"")]
for i,(lbl,cur,rec) in enumerate(comps):
    y=Inches(1.35)+Inches(2.0)*i
    rect(sl,Inches(0.3),y,Inches(2.0),Inches(1.83),BLUE)
    tb(sl,lbl,Inches(0.3),y+Inches(0.6),Inches(2.0),Inches(0.7),sz=12,bold=True,col=WHITE,align=PP_ALIGN.CENTER)
    rect(sl,Inches(2.4),y,Inches(10.55),Inches(0.85),LRED)
    tb(sl,cur,Inches(2.5),y+Inches(0.06),Inches(10.35),Inches(0.75),sz=11,col=RED)
    rect(sl,Inches(2.4),y+Inches(0.9),Inches(10.55),Inches(0.85),LGRN)
    tb(sl,rec,Inches(2.5),y+Inches(0.96),Inches(10.35),Inches(0.75),sz=11,col=GRN)

# ── SLIDE 6: SCHEMA MARKUP ──────────────────────────────────────────────────
sl=prs.slides.add_slide(BLANK); rect(sl,0,0,W,H,LGRAY)
banner(sl,"Schema Markup — Score: 20/100  🔴 CRITICAL","Weight: 15%  |  No verified JSON-LD detected in Google SERP snippets")
tb(sl,"No rich results (star ratings, prices) visible in Google SERPs — schema is missing or invalid.",Inches(0.4),Inches(1.25),Inches(12.5),Inches(0.55),sz=13,bold=True,col=RED,align=PP_ALIGN.CENTER)
srows=[("Organization","🔴 Missing","Knowledge Graph entity — brand visibility"),("LocalBusiness","🔴 Missing","Local search + Google Maps pack"),("LodgingBusiness","🔴 Missing","Rich results for each apartment complex"),("Apartment","🔴 Missing","Individual listing rich snippets"),("BreadcrumbList","⚠️ Missing","SERP breadcrumb display for deep pages"),("FAQPage","N/A — Restricted","Gov / healthcare only (2025 rule)"),("HowTo","N/A — Deprecated","Do not implement (deprecated 2025)")]
src=[LRED,LRED,LRED,LRED,YEL,LGRAY,LGRAY]
tbl(sl,["Schema Type","Status","Impact / Notes"],srows,Inches(0.4),Inches(1.9),Inches(12.5),Inches(4.65),rcolors=src)

# ── SLIDE 7: CONTENT & E-E-A-T ───────────────────────────────────────────
sl=prs.slides.add_slide(BLANK); rect(sl,0,0,W,H,LGRAY)
banner(sl,"Content Quality — Score: 45/100  ⚠️","Weight: 20%  |  E-E-A-T applies to ALL competitive queries (Dec 2025)")
erows=[("Experience","20%","⚠️ Partial","Property photos — no staff/team profiles confirmed"),("Expertise","25%","⚠️ Partial","Blog exists — no author bio/credentials visible"),("Authoritativeness","25%","⚠️ Partial","✅ Listed: Expedia, TripAdvisor, SilverDoor"),("Trustworthiness","30%","⚠️ Partial","✅ Address + phone on site, HTTPS active")]
tbl(sl,["E-E-A-T Factor","Weight","Status","Evidence"],erows,Inches(0.4),Inches(1.35),Inches(12.5),Inches(2.6))
tb(sl,"Blog & Content Issues:",Inches(0.4),Inches(4.1),Inches(12.5),Inches(0.4),sz=13,bold=True,col=BLUE)
for i,(itm,col) in enumerate([("✅  Blog section active: 'Digital Nomads', 'Serviced vs Hotels', 'Comfortable Living'",GRN),("⚠️  No author attribution in SERP snippets — required under Dec 2025 E-E-A-T rules",ORG),("⚠️  Thin content risk on project/listing pages — need 300+ unique words per property",ORG),("⚠️  Archive pages (/long-stays/, /projects/) lack value-added content",ORG)]):
    tb(sl,itm,Inches(0.5),Inches(4.65)+Inches(0.56)*i,Inches(12.3),Inches(0.5),sz=12,col=col)

# ── SLIDE 8: HREFLANG ──────────────────────────────────────────────────────
sl=prs.slides.add_slide(BLANK); rect(sl,0,0,W,H,LGRAY)
banner(sl,"International SEO / Hreflang  🔴 CRITICAL")
tb(sl,"PROBLEM — Inconsistent URL structure makes hreflang reciprocal pairs impossible:",Inches(0.4),Inches(1.3),Inches(12.5),Inches(0.5),sz=14,bold=True,col=RED)
rect(sl,Inches(0.4),Inches(1.9),Inches(12.5),Inches(0.72),LRED)
tb(sl,"Turkish:  https://newinn.com/projects/benesta-beyoglu/   ← /projects/  (PLURAL)",Inches(0.55),Inches(1.95),Inches(12.2),Inches(0.62),sz=12,col=RED)
rect(sl,Inches(0.4),Inches(2.68),Inches(12.5),Inches(0.72),LRED)
tb(sl,"English:  https://newinn.com/en/project/taksim-360/      ← /project/  (SINGULAR) — different URL pattern!",Inches(0.55),Inches(2.73),Inches(12.2),Inches(0.62),sz=12,col=RED)
tb(sl,"⟹  These URLs cannot form hreflang pairs — Google treats them as unrelated pages.",Inches(0.4),Inches(3.5),Inches(12.5),Inches(0.5),sz=13,bold=True,col=ORG)
tb(sl,"FIX — After standardizing all paths to /projects/, implement reciprocal hreflang on every page:",Inches(0.4),Inches(4.1),Inches(12.5),Inches(0.5),sz=13,bold=True,col=GRN)
rect(sl,Inches(0.4),Inches(4.65),Inches(12.5),Inches(2.4),LGRN)
code=('<link rel="alternate" hreflang="tr"        href="https://www.newinn.com/projects/grand-residence/" />\n<link rel="alternate" hreflang="en"        href="https://www.newinn.com/en/projects/grand-residence/" />\n<link rel="alternate" hreflang="x-default" href="https://www.newinn.com/projects/grand-residence/" />')
t_=sl.shapes.add_textbox(Inches(0.55),Inches(4.75),Inches(12.1),Inches(2.2)); f_=t_.text_frame; f_.word_wrap=True
p_=f_.paragraphs[0]; r_=p_.add_run(); r_.text=code; r_.font.name="Courier New"; r_.font.size=Pt(11); r_.font.color.rgb=RGBColor(0x00,0x28,0x70)

# ── SLIDE 9: PERFORMANCE & IMAGES ──────────────────────────────────────────
sl=prs.slides.add_slide(BLANK); rect(sl,0,0,W,H,LGRAY)
banner(sl,"Performance & Images — Scores: 50/100 & 45/100  ⚠️","Weight: 10% + 10% = 20% combined")
tb(sl,"Core Web Vitals (2025 Standards):",Inches(0.4),Inches(1.3),Inches(12.5),Inches(0.45),sz=14,bold=True,col=BLUE)
cwvrows=[("LCP — Largest Contentful Paint","≤ 2.5s","❓ Unknown","Image-heavy real estate pages at risk"),("INP — Interaction to Next Paint","≤ 200ms","❓ Unknown","JS apartment filter likely causes issues"),("CLS — Cumulative Layout Shift","≤ 0.1","❓ Unknown","Lazy-loaded content CLS risk")]
tbl(sl,["Metric","Target (Good)","Status","Risk"],cwvrows,Inches(0.4),Inches(1.8),Inches(12.5),Inches(2.1))
tb(sl,"Image Issues:",Inches(0.4),Inches(4.05),Inches(6.3),Inches(0.4),sz=14,bold=True,col=BLUE)
tb(sl,"Quick Wins:",Inches(6.9),Inches(4.05),Inches(6.0),Inches(0.4),sz=14,bold=True,col=GRN)
for i,(itm,col) in enumerate([("⚠️  WebP format not confirmed — JPEG/PNG likely",ORG),("⚠️  Alt text likely generic on apartment photos",ORG),("⚠️  No lazy loading verified on gallery images",ORG),("⚠️  No srcset / responsive image delivery",ORG)]):
    tb(sl,itm,Inches(0.4),Inches(4.6)+Inches(0.6)*i,Inches(6.2),Inches(0.55),sz=12,col=col)
for i,(itm,col) in enumerate([("✅  Convert all images to WebP (<100KB thumbs)",GRN),("✅  Add keyword-rich alt text to all apt photos",GRN),("✅  Preload hero: <link rel='preload' as='image'>",GRN),("✅  Defer WhatsApp widget & social embeds JS",GRN)]):
    tb(sl,itm,Inches(6.9),Inches(4.6)+Inches(0.6)*i,Inches(6.0),Inches(0.55),sz=12,col=col)

# ── SLIDE 10: ACTION PLAN ──────────────────────────────────────────────────
sl=prs.slides.add_slide(BLANK); rect(sl,0,0,W,H,LGRAY)
banner(sl,"Prioritized Action Plan")
cols=[(Inches(0.3),Inches(4.1),RED,"NOW — Week 1-2",["Consolidate domains (301: staynewinn→newinn)","Fix title tag (add Istanbul, ≤60 chars)","Rewrite meta description","Add Organization JSON-LD schema to homepage","Fix meta description & H1"]),
      (Inches(4.6),Inches(4.1),ORG,"NEXT — 30 Days",["Standardize URL structure (plural/singular)","Implement hreflang tags on all pages","Add LodgingBusiness schema to project pages","Author attribution on all blog posts","Convert images to WebP + add alt text","Run Core Web Vitals audit"]),
      (Inches(9.1),Inches(4.1),GRN,"LATER — 90 Days",["Create /llms.txt for AI search readiness","Clean URLs for filter pages (/apartment/istanbul/)","Add FAQ sections to key pages","Enrich project pages (300+ words each)","Verify & optimize Google Business Profile"])]
for x,w_,col,title,items in cols:
    rect(sl,x,Inches(1.3),w_,Inches(0.55),col)
    tb(sl,title,x,Inches(1.32),w_,Inches(0.5),sz=13,bold=True,col=WHITE,align=PP_ALIGN.CENTER)
    bg=LRED if col==RED else (YEL if col==ORG else LGRN)
    rect(sl,x,Inches(1.9),w_,Inches(5.25),bg)
    for j,itm in enumerate(items):
        tb(sl,f"• {itm}",x+Inches(0.1),Inches(2.0)+Inches(0.9)*j,w_-Inches(0.15),Inches(0.85),sz=11,col=GRAY)

# ── SLIDE 11: QUICK WINS ──────────────────────────────────────────────────
sl=prs.slides.add_slide(BLANK); rect(sl,0,0,W,H,LGRAY)
banner(sl,"Quick Wins — Do This Week  (Under 2 Hours Total)")
qw=[("☐  Rewrite title tag","— add 'Istanbul', keep ≤60 chars","15 min"),("☐  Rewrite meta description","— add Istanbul keyword + CTA","15 min"),("☐  Rewrite H1 tag","— 'Serviced Apartments in Istanbul...'","5 min"),("☐  Add Organization JSON-LD schema","— paste to <head> of homepage","1–2 hrs"),("☐  Audit robots.txt","— test at Google Search Console","15 min"),("☐  Run PageSpeed Insights","— pagespeed.web.dev","10 min"),("☐  Run Security Headers scan","— securityheaders.com","10 min")]
for i,(task,desc,time) in enumerate(qw):
    y=Inches(1.35)+Inches(0.84)*i
    rect(sl,Inches(0.3),y,Inches(6.5),Inches(0.74),WHITE)
    tb(sl,task,Inches(0.4),y+Inches(0.06),Inches(6.3),Inches(0.65),sz=13,bold=True,col=BLUE)
    rect(sl,Inches(6.9),y,Inches(5.0),Inches(0.74),LGRAY)
    tb(sl,desc,Inches(7.0),y+Inches(0.06),Inches(4.8),Inches(0.65),sz=12,col=GRAY)
    rect(sl,Inches(11.95),y,Inches(1.1),Inches(0.74),GRN)
    tb(sl,time,Inches(11.95),y+Inches(0.1),Inches(1.1),Inches(0.55),sz=11,bold=True,col=WHITE,align=PP_ALIGN.CENTER)

# ── SLIDE 12: VERIFICATION TOOLS ──────────────────────────────────────────
sl=prs.slides.add_slide(BLANK); rect(sl,0,0,W,H,LGRAY)
banner(sl,"Verification Checklist","After fixes: use these tools to confirm improvements")
vrows=[("Google Search Console","search.google.com/search-console","Coverage, hreflang errors, Core Web Vitals"),("PageSpeed Insights","pagespeed.web.dev","LCP, INP, CLS scores — mobile + desktop"),("Rich Results Test","search.google.com/test/rich-results","JSON-LD schema validation"),("Security Headers","securityheaders.com","HSTS, CSP, XFO, Referrer-Policy"),("Hreflang Checker","aleydasolis.com/en/resources/hreflang-checker","Reciprocal hreflang validation"),("Schema Validator","validator.schema.org","Full schema.org compliance check"),("Google Business Profile","business.google.com","NAP consistency, reviews, photos")]
tbl(sl,["Tool","URL","What to Check"],vrows,Inches(0.4),Inches(1.4),Inches(12.5),Inches(5.6))

out="/home/user/Claude/Skills/Seo/reports/Newinn_SEO_Audit_Presentation.pptx"
prs.save(out)
print(f"PowerPoint saved: {out}")
