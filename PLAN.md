# PLAN.md — Jhilko: Nepal Local Gift Delivery Platform
## Complete Business Plan, Market Research, Legal & Go-to-Market Strategy

> **v2.0 revision (June 2026):** Brand finalized as **Jhilko** (झिल्को — "spark").
> Stripe assumptions corrected — Stripe is not available to Nepal-registered companies;
> international payments are Phase 2 via Khalti international / bank acquirer (see §5.2).
> Maps cost cut by switching to Baato (Nepal-local). Verdict: the idea remains viable —
> the moat is the partner network + trust layer, not the tech.

---

## EXECUTIVE SUMMARY

A city-to-city gifting and delivery platform for Nepal that connects senders in any location (including diaspora abroad) with vetted local partners in every major Nepali city and town. When you want to send a birthday cake to your girlfriend in Dharan, you don't order from Kathmandu — a local partner in Dharan makes and delivers it same day, cheaper and faster.

**The problem being solved:** All existing gifting platforms (KoselXpress, YourKoseli) are either diaspora-focused (USA/UK → KTM) or concentrated in Kathmandu Valley. Domestic Nepal-to-Nepal gifting — Butwal to Palpa, Dharan to Dang, Pokhara to Beni — has no proper solution.

---

## 1. HONEST MARKET RESEARCH

### 1.1 Market Size (Nepal)

| Metric | Data |
|--------|------|
| Nepal population | ~30 million |
| Internet users (2024) | ~15.5 million (51.6%) |
| Mobile internet users | ~14 million |
| eSewa registered users | ~20 million |
| Khalti registered users | ~10 million |
| E-commerce market size (2024) | ~$500M USD |
| Delivery market CAGR (2024-2028) | 10.96% |
| Orders from outside KTM (Daraz) | 46% and growing |
| Nepal migrant workers abroad | ~4 million |
| Remittance to Nepal (2023) | $9.3 Billion USD |
| Platform delivery users by 2028 | 410,900 users |

**Key Insight:** 46% of e-commerce orders from outside Kathmandu, but delivery infrastructure outside KTM is nearly zero. This is the gap.

### 1.2 Competitor Landscape

| Platform | Focus | Weakness | Your Opportunity |
|----------|-------|----------|-----------------|
| KoselXpress | Diaspora → Nepal | KTM-centric, no village coverage | Domestic city-to-city |
| YourKoseli | Diaspora → Nepal | No city-to-city within Nepal | Domestic gifting |
| Foodmandu | Same-city food (KTM+4 cities) | No gifting, no intercity | Non-food gifts + intercity |
| Pathao | Ride + food (KTM) | No gifting, no villages | Everything outside KTM |
| Daraz/Okdam | General e-commerce | 3-7 day shipping from KTM | Same-day local delivery |
| Local Facebook sellers | Local only | No platform, no trust | Platform + trust layer |

**The white space:** Nobody does **domestic, city-to-city, same-day gifting** in Nepal. You would be the first.

### 1.3 Target Customer Segments

**Primary (highest volume, highest emotion):**
- Young Nepalis (18-35) with partner in another city — bday, anniversary, Valentine's
- University students sending gifts to family at home
- Professionals in Kathmandu sending to parents in villages

**Secondary (highest spending per order):**
- Nepali diaspora in Gulf countries (4M+ migrant workers, high remittance culture)
- Nepalis in Australia, USA, UK, Japan, South Korea sending to Nepal family
- Corporate gifting (companies sending to employees/clients in multiple cities)

**Tertiary (seasonal, high frequency):**
- Festival gifting — Dashain, Tihar, Teej, Chhath, Eid, Christmas
- Wedding gifting (send sweets to relatives who couldn't attend)

### 1.4 Occasion Calendar (Revenue Spikes)
```
January:    New Year, Maghe Sankranti
February:   Valentine's Day (HUGE in Nepal — very commercialized)
March:      Holi, Women's Day
April-May:  Mother's Day
June:       (slow)
July:       Teej (mostly women's festival — flowers, sweets)
August:     Rakshabandhan (brothers/sisters)
September:  Indra Jatra, Father's Day (Nepal calendar)
October:    DASHAIN — THE BIGGEST FESTIVAL OF THE YEAR (peak)
November:   TIHAR — second biggest (lights, sweets, siblings)
December:   Christmas, New Year prep

** Dashain (October) + Tihar (November) = 40% of annual revenue potential **
** Valentine's Day (February) = #1 single-day event **
```

---

## 2. WHY IT MIGHT FAIL (Honest Critical Analysis)

### 2.1 Execution Risks (High Probability Killers)

**❌ Partner reliability collapse**
> Your entire reputation = your worst-performing partner. One partner in Birgunj who eats the cake, takes the photo from an angle, and keeps the money → goes viral on Nepal Facebook → kills the brand.
**Mitigation:** Extreme vetting, escrow, photo proof, OTP confirmation at delivery, reserve fund for refunds

**❌ Cold start problem in every city**
> You need partners before you can sell. You can't sell before you have partners. Launching 12 cities simultaneously means 12 cold starts.
**Mitigation:** Launch 3 cities max. Butwal, Dharan, Biratnagar. Prove it. Then expand.

**❌ Trust: Nobody pays in advance for something delivered in another city**
> Nepal has high levels of informal fraud. People have been burned by online orders. Prepaid delivery to a different city with no guarantee = high abandonment.
**Mitigation:** COD option where possible. Escrow visible to customer. Photo proof. Very clear refund policy. Start with low-cost items (NPR 300-800 range).

**❌ Internet + payment coverage gaps**
> Rural Nepal still has poor internet and low digital payment adoption. Your "village coverage" angle might find zero paying customers in many villages.
**Mitigation:** Don't market to villages yet. Phase 1 = small cities with eSewa penetration (Butwal, Dharan, Biratnagar, Hetauda, Nepalgunj — all have decent connectivity).

**❌ Seasonal demand means cash flow crises**
> 40% of revenue in 2 months (Dashain-Tihar). That leaves 10 months with low income but full infrastructure costs.
**Mitigation:** Plan for this from day 1. Don't hire expensive staff. Keep fixed costs near zero (use contractors, not employees). Build a "slow season" product category (e.g. weekly fresh fruit baskets, recurring gifts).

**❌ No moat — easy to copy**
> If this works, Daraz, Pathao, or a well-funded startup can copy it in 6 months with more money.
**Mitigation:** Build brand loyalty and partner network fast. The partner network itself IS the moat — difficult and time-consuming to replicate. Also, get the brand established before anyone notices.

**❌ Product sourcing inconsistency**
> Partner in Dang sources a cake that doesn't match what's shown on the website. Customer complaint. "It looked different!"
**Mitigation:** Quality photo standards for partners. Simple standardized product menu per category. Customer sets expectations ("local handmade products may vary slightly").

### 2.2 Market Risks

**❌ Price sensitivity**
> Nepal's average monthly income is NPR 19,550 (minimum wage). Gifting is discretionary. In economic downturns, this is the first thing cut.

**❌ Regulation**
> NRB and DoCI (Department of Commerce and Supplies) are increasing oversight of e-commerce. A sudden regulation could require expensive compliance.

**❌ Payment friction for international senders**
> Stripe is NOT directly available to Nepal-registered companies (Nepal is not a supported country). The workable paths — Khalti's Stripe-powered international inbound product or a Nepali bank acquirer — carry ~2.9–3.5% + FX spread, which eats into thin margins on small gift values. NRB policy on international gateways is announced but not yet implemented.
**Mitigation:** Launch domestic-only. Add international cards in Phase 2 via Khalti/bank acquirer. Diaspora users with eSewa/Khalti wallets (via family) can order from day 1.

---

## 3. WHY IT MIGHT SUCCEED

### 3.1 Real Tailwinds

**✅ Diaspora + migrant worker angle is incredibly powerful**
> 4 million Nepali migrant workers in Gulf, Malaysia, Japan + 100,000+ in USA, Australia, UK. They send $9.3 billion in remittances BUT have no way to send emotional value. A platform that lets a father in Qatar send a cake to his daughter's birthday in Dang — that's a product that sells itself. This is the "TikTok moment."

**✅ No real competition in the domestic segment**
> KoselXpress and YourKoseli serve the diaspora sending to Nepal (mostly to KTM). Nobody serves the domestic market. This is a genuine blue ocean.

**✅ Nepal's young population is mobile-native and gift-giving**
> 57% of Nepal's population is under 30. This generation grew up with Valentine's Day gifts, birthday surprises, and sharing on social media. The demand is there.

**✅ eSewa has 20 million users = huge payment infrastructure already built**
> You don't need to educate customers about digital payment. 20M eSewa users = most young Nepalis already know how to pay online.

**✅ Partner model means near-zero capital expenditure**
> You never buy inventory. You never own a vehicle. Capital requirements stay low until you scale. Each partner is a micro-entrepreneur who handles their own logistics.

**✅ Festival culture = recurring, predictable demand spikes**
> Dashain, Tihar, Teej, Valentine's, Mother's Day — Nepal has MORE gift-giving occasions than most countries. The gifting culture is baked into society.

**✅ Viral potential is exceptional**
> "I sent my mom in Dang a birthday cake from Qatar via this app" is a TikTok story. It will get 50,000 views. The product markets itself if execution is good.

### 3.2 Specific Advantages
- Local product sourcing = fresher products at lower prices than shipping from KTM
- Same-day delivery possible (not 3-7 day Daraz shipping)
- Occasion-specific packaging possible (partner adds ribbon, card)
- Personal message delivery possible (partner hands written note)

---

## 4. INVESTMENT BREAKDOWN

### 4.1 Phase 1 — MVP (Months 1-4): ~NPR 2,100,000 (~$15,700 USD)

| Item | Cost (NPR) | Notes |
|------|------------|-------|
| Full-stack developer (2 people × 3 months) | 720,000 | NPR 120,000/dev/month in Nepal |
| UI/UX Designer (2 months part-time) | 80,000 | |
| Legal: Company registration (OCR) | 5,000–15,000 | Private Limited |
| Legal: PAN registration | 1,000 | |
| Legal: Ward-level business reg | 3,000–5,000 | |
| Legal: Partner agreement drafting | 15,000–30,000 | Lawyer fee |
| Payment gateway setup (eSewa + Khalti) | 45,000 | NPR 25K (eSewa) + 20K (Khalti) |
| Hosting/Infrastructure (4 months) | 20,000 | Vercel + Railway + Neon + Upstash |
| Domain + SSL | 3,000 | |
| Cloudinary (media CDN) | Free | Free tier sufficient for MVP |
| Sparrow SMS (SMS gateway) | 10,000 | Pre-load credit |
| Baato Maps API (Nepal-local) | 0–3,000 | Free up to ~200K maploads/month; ~1/3 of Google's price beyond |
| Partner acquisition (travel to 3 cities) | 50,000 | Personal visits to Butwal, Dharan, Biratnagar |
| Partner starter kit (bag, uniform, training) | 30,000 | For first 10 partners |
| Influencer/TikTok marketing (Phase 1 launch) | 100,000 | 5-10 micro-influencers in target cities |
| Contingency + operational buffer | 150,000 | |
| **TOTAL PHASE 1** | **~1,240,000 NPR** | **~$9,300 USD** |

### 4.2 Phase 2 — Growth (Months 5-9): ~NPR 1,500,000 (~$11,000 USD)

| Item | Cost (NPR) | Notes |
|------|------------|-------|
| Marketing (Facebook, TikTok, Google ads) | 500,000 | Aggressive digital marketing |
| Expand to 6+ more cities | 100,000 | Partner visits + onboarding |
| International payments (Khalti intl / bank acquirer) | 20,000 | Developer time + merchant onboarding |
| Mobile app (React Native / Flutter) | 300,000 | Hire 1 mobile dev |
| Customer support person (part-time) | 90,000 | NPR 30K/month × 3 months |
| Festival campaign budget (Dashain/Tihar) | 300,000 | Maximum ROI months |
| Operational buffer | 190,000 | |
| **TOTAL PHASE 2** | **~1,500,000 NPR** | **~$11,200 USD** |

### 4.3 Phase 3 — Scale (Months 10-18): ~NPR 3,000,000 (~$22,400 USD)

| Item | Cost (NPR) | Notes |
|------|------------|-------|
| Full-time CTO/senior dev | 400,000 | |
| Operations manager | 300,000 | |
| Partner expansion to 20+ cities | 200,000 | |
| Native app (iOS + Android) | 500,000 | |
| Corporate gifting sales (B2B) | 150,000 | |
| Partnership with banks/telcos (co-marketing) | 100,000 | |
| Series A preparation | 500,000 | Advisor fees, due diligence |
| Working capital buffer | 850,000 | |
| **TOTAL PHASE 3** | **~3,000,000 NPR** | **~$22,400 USD** |

### 4.4 Total Capital Needed
| Phase | NPR | USD |
|-------|-----|-----|
| Phase 1 (MVP) | 1,240,000 | ~$9,300 |
| Phase 2 (Growth) | 1,500,000 | ~$11,200 |
| Phase 3 (Scale) | 3,000,000 | ~$22,400 |
| **Total 18 months** | **5,740,000** | **~$42,900** |

> **Minimum to start and validate:** NPR 800,000–1,000,000 ($6,000–7,500 USD) — enough for 3-city MVP with marketing.

### 4.5 Revenue Projections (Conservative)
```
Month 1-2:  0 revenue (build phase)
Month 3:    50 orders/month × NPR 500 avg revenue/order = NPR 25,000
Month 4:    150 orders × 500 = NPR 75,000
Month 6:    500 orders × 600 = NPR 300,000
Month 9:    2,000 orders × 700 = NPR 1,400,000
Month 12:   5,000 orders × 700 = NPR 3,500,000
Month 18:   15,000 orders × 800 = NPR 12,000,000

Break-even target: Month 10-12 (if Phase 2 marketing works)

Revenue per order breakdown:
  Item markup (20-30%):       ~NPR 120
  Delivery fee (platform 30%):  ~NPR 40-60
  Total platform revenue/order: ~NPR 160-180
  
To cover NPR 200,000/month fixed costs → need ~1,200 orders/month
```

---

## 5. LEGAL REQUIREMENTS & COMPLIANCE

### 5.1 Company Registration (Mandatory First Step)
```
Step 1: Reserve company name at OCR portal (camis.ocr.gov.np)
  - Fee: NPR 10 for name reservation
  - Time: 1-2 days

Step 2: Prepare documents
  - Memorandum of Association (MOA) — 2 sets
  - Articles of Association (AOA) — 2 sets  
  - Citizenship copies of all shareholders
  - Consensus agreement between shareholders
  - Photo of each director
  - Proposed company address

Step 3: Submit + pay fees
  - Fee for private limited: NPR 1,000–15,000 (based on capital)
  - Time: 7-15 working days
  - Minimum authorized capital: NPR 100,000 (can be Rs 1 lakh)

Step 4: PAN Registration (Inland Revenue Department)
  - After OCR certificate
  - Submit OCR certificate + directors' citizenship
  - Time: 3-5 working days
  - Free

Step 5: Ward-level business registration
  - Go to local ward office where company is registered
  - Pay NPR 2,000–5,000 (varies by ward)
  - Annual renewal required

Step 6: VAT Registration (if turnover expected > NPR 5 million)
  - Register at IRD
  - File quarterly returns
  - For startup: optional initially, register when threshold approached

Startup Registration (IEA 2020 + Investment Facilitation Act 2024):
  - Register as "startup" at Department of Industry (DoI)
  - Get startup certificate → tax incentives (50% tax rebate for 5 years possible)
  - Eligibility: tech-based, innovative, less than 7 years old
```

### 5.2 Payment Gateway Licensing
```
To receive eSewa API access:
  - Must be registered company (OCR certificate)
  - PAN/VAT certificate
  - Bank account in company name
  - Physical office address
  - Apply at merchant.esewa.com.np
  - Fee: NPR 25,000 (one-time)
  - Annual renewal: NPR 5,000–10,000
  - Timeline: 2-4 weeks after document submission

To receive Khalti API access:
  - Same requirements as eSewa
  - Fee: NPR 20,000 (one-time)
  - Developer-friendly, faster setup

For international payments (CORRECTED — June 2026):
  - ❌ You CANNOT open a Stripe account under a Nepal-registered company.
    Nepal is not on Stripe's supported-countries list. Do not plan around it.
  - ✅ Option A: Khalti's international payment product (Stripe-powered checkout
    on the sender's side, NPR settlement to your Khalti merchant wallet).
    Confirm current merchant/API terms with Khalti BD directly.
  - ✅ Option B: Visa/Mastercard e-commerce acquiring via a Nepali bank
    (Himalayan Bank, NIC Asia — ~2.5–3.5%, more paperwork, fully NRB-compliant).
  - ✅ Option C (scale only): foreign entity (Stripe Atlas / Singapore) + real
    Stripe account + NRB-compliant fund repatriation. Needs CA + lawyer.
  - NRB has announced policy intent to legalize international gateways —
    monitor this; it may unlock direct integration later.
  - Consult a Chartered Accountant familiar with forex regulations before Phase 2.
```

### 5.3 E-Commerce Regulations (Nepal)
```
Electronic Transaction Act, 2063 (2006):
  - Electronic contracts are legally valid
  - Digital signatures recognized
  - Data security obligations on platform
  
Consumer Protection Act, 2075 (2018):
  - Must provide accurate product descriptions
  - Refund/return policy must be clear and honored
  - False advertising is an offense
  - Customer complaints must be addressed within 15 days
  
No dedicated "e-commerce law" yet in Nepal, but DoCI oversees it.
Department of Commerce and Supplies (DoCI) may:
  - Require e-commerce registration in future
  - Monitor pricing and consumer protection compliance
```

### 5.4 Partner Legal Framework
```
Employment vs Contractor:
  CRITICAL: Partners should be "independent contractors" NOT "employees"
  - Employee = you pay PF, gratuity, labour insurance (expensive)
  - Contractor = pay per delivery, no PF obligation
  
  Use a "Service Agreement" (not "Employment Contract"):
  - Partner is an independent service provider
  - Platform pays "service fees" not "salary"
  - Partner uses their own vehicle + phone
  - Partner can work for multiple platforms

Partner Agreement must include:
  1. Identity: Full name, citizenship number, address
  2. City assignment
  3. Service fee per delivery (NPR amount)
  4. Payment schedule (weekly/biweekly bank transfer)
  5. Performance standards (on-time rate, photo proof, professional conduct)
  6. KYC consent (to collect/store their documents)
  7. Data protection clause (customer data confidentiality)
  8. Non-solicitation (cannot take orders directly from your customers)
  9. Termination clause (breach = immediate termination)
  10. Dispute resolution (Nepal courts, Kathmandu jurisdiction)
  11. Force majeure
  
GET THIS DRAFTED BY A NEPALI LAWYER — around NPR 15,000–30,000 fee
```

### 5.5 Data Protection & Privacy
```
Nepal has no comprehensive data protection law (as of 2025).
However, follow international best practices + prepare for future law:

Privacy Policy must cover:
  - What data you collect (phone, name, address, location, payment info)
  - How you use it (order fulfillment, notifications, analytics)
  - Who you share it with (partners, payment gateways only)
  - Data retention period
  - User's right to delete their account + data
  - Cookie policy (for web)
  - Children: don't collect data from under-13 users

Store data in Nepal or India (low latency, regulatory comfort)
  - Neon.tech or Supabase can deploy to AWS Mumbai (ap-south-1)
  
For KYC documents (citizenship photos):
  - Encrypt at rest (Cloudinary provides this)
  - Access logs for every document view
  - Auto-delete after 2 years of partner inactivity
```

### 5.6 Taxes
```
Income Tax:
  - Private limited company: 25% corporate tax on net profit
  - Startup registered with DoI: 50% tax rebate possible for 5 years
  - File annual return with IRD

VAT:
  - Register when annual turnover exceeds NPR 5 million
  - 13% VAT applies to most services
  - File quarterly VAT returns

TDS (Tax Deducted at Source):
  - When paying partners: deduct 1.5% TDS on service fees
  - Deposit TDS to IRD monthly
  - Issue TDS certificates to partners annually

Hire a CA (Chartered Accountant):
  - Monthly retainer: NPR 5,000–10,000
  - Annual audit (mandatory for companies): NPR 20,000–50,000
  - Worth every rupee — TDS and VAT mistakes are costly
```

---

## 6. PARTNER ACQUISITION STRATEGY

### 6.1 Who to Target as Partners
```
IDEAL PARTNERS:
  ✅ Owner of a small bakery or cake shop
  ✅ Owner of a flower shop or nursery
  ✅ Full-time freelancer or part-time delivery person
  ✅ Someone who already does local deliveries informally
  ✅ University student with bike looking for income
  ✅ Small general store owner (already sells sweets, chocolates)

NOT ideal (yet):
  ❌ Someone without their own vehicle (complicates delivery)
  ❌ Someone with poor digital literacy (can't use partner app)
  ❌ Someone with criminal history
  ❌ Someone not in target city

PHASE 1 TARGET: 3-5 partners per city, 3 cities = 9-15 total
  More than 5 per city in early phase = harder to manage + coordinate
```

### 6.2 Partner Recruitment Channels
```
1. Facebook groups:
   - "Jobs in Butwal" / "Karobar in Dharan" type groups
   - Post: "Earn NPR 5,000–15,000/month delivering gifts in [city]. 
             Flexible hours, weekly payment. Apply at jhilko.com.np/partner"

2. Word of mouth (most powerful):
   - Find 1 good partner → they refer their trusted friends

3. In-person visits:
   - Go to Butwal, Dharan, Biratnagar personally
   - Visit local bakeries, flower shops, youth hubs
   - Meet in person → build personal relationship → trust established

4. Local tea shops / barbershops (community hubs):
   - Pin flyers, talk to people

5. Universities/colleges:
   - Students need side income
   - Already tech-savvy + motivated

6. Nepal freelancer communities (Facebook, LinkedIn):
   - "Freelancers Nepal" groups

IMPORTANT: For first 10 partners, meet in person. Call them. Know their family.
This is Nepal — personal relationships > formal contracts. Both are needed.
```

### 6.3 Building Trust WITH Partners (So They Don't Cheat)
```
Psychology of why partners stay honest:
  1. Regular, predictable payment (weekly, not monthly)
  2. Fair commission they actually understand
  3. Recognition — "Top Partner in Butwal" badge on profile
  4. Small perks — Dashain bonus, birthday message from company
  5. Personal WhatsApp group with founder
  6. They have skin in the game — optional security deposit of NPR 1,000–2,000
  
Deterrents from cheating:
  1. KYC = real identity known, legal action is possible
  2. Escrow = they only get paid AFTER delivery confirmed
  3. Customer OTP at delivery = cannot fake a delivery
  4. Photo proof required = must physically go to location
  5. Automated fraud detection = pattern of failed deliveries triggers review
  6. Review system = reputation visible to platform

If a partner cheats:
  → Immediately suspend account
  → Refund customer from reserve fund
  → Send legal notice (if amount is significant)
  → Report to local police (you have their citizenship ID)
  → Post their case in your internal fraud database
```

---

## 7. CITY-BY-CITY EXPANSION MAP

### Phase 1 Cities (Launch with these 3-4)
```
1. BUTWAL (Rupandehi District — Province 5)
   Why: Growing commercial hub, eSewa-heavy population, bakery scene exists,
        young professional population, gateway between terai and hills
   Partner target: 3-4
   Key products: Cakes, flowers, sweets
   
2. DHARAN (Sunsari District — Province 1)
   Why: Large military + educated population, strong local gifting culture,
        active young demographic, good phone penetration
   Partner target: 3-4
   
3. BIRATNAGAR (Morang District — Province 1)
   Why: Second largest city in Nepal, strong commerce + industry,
        airport connectivity, high income urban population
   Partner target: 4-5

4. BIRGUNJ (Parsa District — Province 2)  [optional for Phase 1]
   Why: India border, strong trading culture, high income merchants,
        Diwali/Dashain gifting intensity is extreme
   Partner target: 3-4
```

### Phase 2 Cities (Months 5-9)
```
5. NEPALGUNJ (Banke District — Province 5)
   - Western Nepal gateway, Terai culture, huge festival gifting
   
6. HETAUDA (Makwanpur — Bagmati Province)
   - Industrial hub, educated workforce, midpoint between KTM and Terai
   
7. POKHARA (Kaski District — Gandaki Province)
   - Tourist city but also residential + university population
   - Already has some delivery ecosystem (Foodmandu arrived in 2025)
   - Opportunity: non-food gifting, which Foodmandu doesn't do
   
8. DHANGADHI (Kailali District — Sudurpashchim Province)
   - Far-western gateway, underserved, high diaspora connection
   
9. ITAHARI (Sunsari — Province 1)
   - Booming satellite city of Biratnagar, huge young workforce
   
10. LAHAN (Siraha — Province 2)
    - Madhesh commercial hub, strong cultural gifting tradition
```

### Phase 3 Cities (Year 2)
```
11. Bharatpur/Chitwan
12. Janakpur (Province 2 capital — Teej festival epicenter)
13. Palpa/Tansen (hilly city, strong culture)
14. Tulsipur (Province 5)
15. Mechinagar (Jhapa — eastern terai)
16. Damak (Jhapa — major tea growing area + new city)
17. Kathmandu Valley (last? — most competitive but biggest volume)
```

---

## 8. PRODUCT CATALOG STRATEGY

### 8.1 Product Categories — Phase 1 (Keep Simple)
```
Focus on items that ANY partner in ANY city can source:
  ✅ Cakes (any local bakery can do this — NPR 300–2,000)
  ✅ Flowers (any flower shop — NPR 200–1,500)
  ✅ Chocolates (Cadbury available everywhere — NPR 200–800)
  ✅ Local sweets/mithai (every sweet shop in Nepal — NPR 300–1,000)
  ✅ Fruit baskets (fresh fruits everywhere — NPR 400–1,200)
  ✅ Gift combos (flower + chocolate + card — NPR 500–2,000)

Skip in Phase 1 (sourcing complexity):
  ❌ Personalized items (need lead time + printing)
  ❌ Cosmetics (need specific brands, expensive)
  ❌ Electronics (liability, return issues)
  ❌ Clothing (sizing problems)
```

### 8.2 Pricing Strategy
```
Customer pays:
  Item price (NPR): 400–2,500 typical range
  Delivery fee:     NPR 80–200 (intra-city, partner)
  Platform fee:     0 (included in markup)
  Total typical:    NPR 500–2,700

Revenue split per NPR 1,000 order:
  Partner's item sourcing cost:    NPR 650 (65%)
  Partner's delivery commission:   NPR 105 (10.5%)
  Platform's item markup:          NPR 150 (15%)
  Platform's delivery fee share:   NPR 45 (4.5%)
  Platform's revenue/order:        NPR 195 (19.5%)

Delivery fee decision:
  Base: NPR 100 (intra-city, under 5km)
  Standard: NPR 130 (5–10km)  
  Extended: NPR 180 (10–20km or complex area)
  
  Partner gets 70% of delivery fee: NPR 70–126 per delivery
  
  International orders: add 15% "international platform fee" on top
```

### 8.3 Festival Premium Packages
```
Dashain Package: NPR 1,200
  - Sel roti (sourced locally) + Tika accessories + sweets hamper
  
Tihar/Deepawali Package: NPR 900  
  - Lit diyo set + sel roti + marigold mala

Valentine's Package: NPR 800
  - Red roses (12) + chocolate box + card
  
Birthday Surprise: NPR 600
  - Custom cake (500g) + sparkler candles + balloon set

Raksha Bandhan Package: NPR 500
  - Rakhi + ladoo + dry fruits packet
  
Mother's/Father's Day: NPR 700
  - Fruit basket + flowers + personalized card

These packages = higher margin, easier marketing, easy for partner to source
```

---

## 9. UI/UX DESIGN DIRECTION

### 9.1 Brand Identity

**Name (FINAL): `Jhilko`** (झिल्को — Nepali for "spark/flash")
- Short, memorable, easy to say in both Nepali and English
- Not generic like "koseli" (the common noun for gift) — ownable as a brand + trademark
- Domains: jhilko.com.np (primary), jhilko.com (redirect)
- Evokes the emotion: the spark of surprise when a gift arrives

**Colors:**
```
Primary:    #FF4D6D  (Deep Rose — emotion, love, energy)
Secondary:  #FFB830  (Golden Amber — Nepal's warmth, festivals, light)
Accent:     #7B2FBE  (Royal Purple — premium, trust, luxury)
Success:    #22C55E  (Green — delivery confirmed, success)
Warning:    #F59E0B  (Amber — processing, pending)
Error:      #EF4444  (Red — failed, alert)
Background: #FAFAFA  (Off-white — clean)
Dark bg:    #0A0A0B  (Near black — dark mode)
```

**Typography:**
```
Headings:   Geist (clean, modern, Apple-adjacent)
Body:       Inter (universally readable)
Nepali:     Noto Sans Devanagari (Google Fonts — great coverage)

Type Scale (mobile):
  H1:   36px / 700
  H2:   28px / 700
  H3:   22px / 600
  Body: 16px / 400
  Small: 14px / 400
  Label: 12px / 500
```

### 9.2 Landing Page Structure
```
1. HERO (full viewport):
   - Animated gradient background (mesh gradient, rose → amber → purple)
   - Headline: "Send love anywhere in Nepal." (bold, large)
   - Sub: "Local partners in every city. Same-day delivery."
   - City selector: [dropdown of covered cities]
   - CTA: "Send a Gift Today →"
   - Hero illustration: floating gift boxes with sparkle animations
   - Trust badges: "10 cities | 50+ partners | 10,000+ happy deliveries"

2. HOW IT WORKS (3 steps with icons + animations):
   🛍️ Choose → 📍 Pick a city → 🎁 Delivered locally

3. FEATURED PRODUCTS (horizontal scroll, animated cards)
   - Category pills: Cakes | Flowers | Chocolates | Hampers | All
   - Product cards with price, photo, quick add

4. OCCASIONS (visual grid):
   Birthday | Valentine's | Dashain | Anniversary | Just Because

5. WHY JHILKO (vs ordering from KTM):
   - "Same-day delivery" vs "3-7 days from Kathmandu"
   - "Fresh, local sourcing" vs "Packaged, shipped"
   - "NPR 100 delivery" vs "NPR 300-500 shipping"

6. COVERED CITIES (interactive map):
   - Show Nepal map with pins on covered cities
   - "Coming soon" pins for expansion cities

7. PARTNER RECRUITMENT SECTION:
   - "Earn NPR 10,000–25,000/month as a partner"
   - Simple sign up CTA

8. TESTIMONIALS (video-first, real deliveries):
   - Short TikTok-style video clips of actual deliveries
   - Text testimonials from senders + recipients

9. DIASPORA SECTION:
   - "Sending from abroad? We accept USD, GBP, AUD, AED"
   - Show currency icons + "Pay in your currency"

10. FOOTER:
    - App store badges (when available)
    - Social media links (TikTok, Instagram, Facebook, Viber)
    - Cities covered
    - Help/Contact
    - Privacy Policy | Terms | Partner Terms
    - "Made with ❤️ in Nepal"
```

### 9.3 Delivery Tracking Screen (The Star Feature)
```
Full-screen immersive tracking:

Top section:
  - Circular progress indicator (animated SVG, fills from 0–100% as order progresses)
  - Large status text: "Out for Delivery! 🛵"
  - Sub text: "Sanjay is on his way to deliver your order"

Status timeline (below map):
  ✅ Order Placed (2:30 PM)
  ✅ Payment Confirmed (2:31 PM)  
  ✅ Partner Accepted (2:45 PM)
  ✅ Items Ready (3:15 PM)
  🔵 Out for Delivery (3:30 PM) ← CURRENT (pulsing animation)
  ⭕ Delivered

Map section (center):
  - Google Maps embedded showing partner's location (live)
  - Pulsing red pin for partner location
  - Home pin for recipient
  - Route line connecting them
  - Estimated time: "~12 minutes"

Partner card (bottom):
  - Partner photo (circle)
  - Partner name + star rating
  - Phone icon (masked call)
  - WhatsApp icon
  - "Report an issue" button

Bottom: 
  - Gift message preview ("Happy Birthday Priya! Love, Aman 💕")
```

---

## 10. GO-TO-MARKET STRATEGY (How to Be Hero in 1 Month)

### 10.1 Pre-Launch (Weeks 1-4 before launch)

```
1. BUILD SOCIAL PRESENCE FIRST (don't wait for product):
   - Create TikTok + Instagram + Facebook Page
   - Post "Coming Soon" content: 
     "We're building something that will change how Nepal celebrates 🎁"
   - Build email/phone waitlist
   - Target: 1,000+ followers before launch day

2. CONTENT SERIES "Gift Stories":
   - Real Nepali stories: "My dad is in Qatar and wants to surprise my mom in Dang"
   - Post as videos → emotion → virality
   - Use UGC (user-generated content) style, not polished ads

3. INFLUENCER PRE-SEEDING:
   - Find 10 micro-influencers in Butwal, Dharan, Biratnagar
     (3,000–50,000 followers, local audience)
   - Send them a free "surprise delivery" to experience the product
   - Brief them to post their reaction video
   - These posts go out on launch day → massive first impression

4. PARTNER STORIES (behind the scenes):
   - "Meet Sanjay, your Dharan delivery partner"
   - Humanizes the platform, builds trust
   - Local pride angle: "Supporting local entrepreneurs in every city"
```

### 10.2 Launch Day Strategy
```
TARGET: 50-100 orders in first week

1. All influencer posts go live simultaneously (coordinated)

2. Facebook group blitz:
   - Post in "Dharan Events", "Butwal Khabar", "Biratnagar Community" groups
   - NOT promotional — tell a story: 
     "We just helped a son in Kathmandu surprise his mum in Butwal
      with a cake on her birthday. Delivered in 3 hours. Here's the video."

3. Promo code for launch week:
   - "LAUNCH50" = NPR 50 off first order
   - Makes people try → habit forms

4. Free delivery for first 100 orders:
   - Create urgency, remove friction

5. Local news / tech blogs:
   - Nepali tech news sites (Techsathi, GadgetByte Nepal, ICT Frame) 
   - Pitch: "New startup solving domestic gifting gap in Nepal"
   - This is free press

6. WhatsApp/Viber campaign:
   - Share "Try this" messages through personal networks
   - "My friend made this — first 100 orders get free delivery"
```

### 10.3 Festival Strategy (The 2-Month Goldmine)
```
DASHAIN CAMPAIGN (October):
  - Start marketing 3 weeks before Dashain
  - Key message: "Send Dashain joy to your loved ones anywhere in Nepal"
  - Special Tika set + sel roti + sweets package
  - TikTok challenge: "Surprise your family this Dashain 🙏 #JhilkoDashain"
  - Goal: 500+ orders in Dashain week
  
TIHAR CAMPAIGN (November):
  - Deusi-Bhailo packages (Bhai Tika gifts)
  - Message: "Send your sister a Bhai Tika gift from anywhere"
  - Candle + marigold + Lakshmi puja set
  - Goal: 300+ orders in Tihar week
  
COMBINED TARGET: NPR 400,000–600,000 revenue in Dashain-Tihar period
```

### 10.4 Diaspora Activation (The Big Money)
```
Target: Nepalis in Gulf countries (Qatar, UAE, Saudi, Malaysia)

Channels:
1. Facebook groups: "Nepali in Qatar", "Nepali Samaj UAE", "Nepali Gulf Workers"
   - Post in Nepali language
   - Message: "Dashain ma ghar bata tikako prasad pathauna saknu na?"
     (Can't be home for Dashain? We'll deliver your love home)

2. Partner with Nepali diaspora YouTube channels:
   - Many Nepal-from-abroad vloggers with 100k+ subscribers
   - Offer affiliate commission (NPR 100 per referral that orders)

3. Viber public communities (huge in Gulf Nepali community):
   - "Jhilko — Send gifts home from abroad"

4. Remittance app partnerships:
   - Partner with Western Union, IME, Remitly (who process Nepal remittances)
   - "After you send money, send love — send a gift via Jhilko"

Expected conversion: Even 1% of the Gulf Nepali population = 40,000 potential customers
```

---

## 11. DRIVER/PARTNER SAFETY

### 11.1 Partner Safety
```
- Platform-provided ID card (photo ID showing they're an official Jhilko Partner)
- 24/7 emergency hotline (during delivery hours)
- Insurance for accident during delivery (explore tie-up with Nepal's Shikhar Insurance)
- SOS button in partner app (sends GPS to admin + emergency contact)
- No expectation to deliver after dark (default off after 8 PM)
- Training on de-escalation for difficult customers
```

### 11.2 Recipient Safety
```
- Partner never gets full home address until order is confirmed
- Partner has masked phone number displayed (customer sees their number, not vice versa) 
- Recipient can decline delivery with no penalty
- Photo taken only of delivered item, NOT of recipient
- Recipient OTP confirms delivery (prevents "I never got it" fraud)
```

### 11.3 Financial Safety
```
- Customer money held in escrow (never in partner's hands)
- Refund possible before partner "accepts" with zero question
- After delivery: 2-hour dispute window
- For fraud: full refund from reserve fund, recover from partner later
- Never collect more money than order value
- All payment records auditable
```

---

## 12. CONTACT FORM & SUPPORT

### 12.1 Support Channels (MVP)
```
1. WhatsApp Business: +977-XXXXXXXXXX
   - Primary support channel (most Nepalis prefer WhatsApp)
   - Business hours: 8 AM – 8 PM Nepal time

2. Viber: Same number
   - Backup for WhatsApp

3. Email: support@jhilko.com.np

4. In-app contact form → creates support ticket

5. Facebook Messenger (auto-reply for common questions)

SLA targets:
  Critical (order issue): < 1 hour
  Standard query: < 4 hours  
  General inquiry: < 24 hours
```

### 12.2 FAQ (Top Questions from Nepal Market)
```
Q: Is it available in my city?
A: [Dynamic city list with "coming soon" for expansion cities]

Q: What if my recipient isn't home?
A: Partner will call the recipient before delivery. Up to 2 attempts.

Q: Can I send a surprise without telling the recipient?
A: Yes! Enable "Surprise Mode" at checkout — we'll contact them to confirm location secretly.

Q: What if the product doesn't look like the photo?
A: We refund 100% no questions asked. Product quality is our responsibility.

Q: Can I pay from abroad?
A: At launch — yes, if you have an eSewa/Khalti wallet (most families do). International
   Visa/Mastercard support arrives in Phase 2 (via Khalti international / bank acquirer).

Q: How long does delivery take?
A: Same day, typically within 2–6 hours of order confirmation.
```

---

## 13. PRIVACY POLICY OUTLINE

*(Full legal draft must be done by a lawyer. This is a structural guide.)*

```
JHILKO PLATFORM PRIVACY POLICY

1. Data We Collect:
   - Account info (name, phone, email)
   - Delivery addresses + GPS coordinates
   - Order history
   - Payment method (we never store full card numbers — gateway handles this)
   - KYC documents (for partners only)
   - Device info + IP address
   - Usage analytics (anonymized)

2. How We Use Your Data:
   - Processing and delivering orders
   - Sending order notifications (SMS, email, push)
   - Fraud prevention
   - Improving the platform

3. Who We Share With:
   - Local partner (only: recipient name, phone, general area — not full address until needed)
   - Payment gateway (only what's needed for the transaction)
   - We never sell your data

4. Your Rights:
   - Access your data (request export)
   - Delete your account + data
   - Opt out of marketing communications
   - Correct inaccurate information

5. Data Retention:
   - Active accounts: indefinitely
   - Deleted accounts: 30 days
   - Payment records: 5 years (legal requirement)
   - KYC documents: 2 years post-partner deactivation

6. Security:
   - TLS encryption in transit
   - Encrypted at rest
   - 2FA for admin access

7. Contact for privacy issues: privacy@jhilko.com.np
```

---

## 14. TERMS OF SERVICE OUTLINE

```
KEY CLAUSES TO INCLUDE:

1. Service Description: Platform connects senders with local delivery partners

2. Prohibited Use:
   - Illegal items (no drugs, weapons, contraband)
   - Harassment (sending gifts to stalk/threaten)
   - False information in orders

3. Order Cancellation Policy:
   - Free cancel before partner accepts
   - 50% refund if partner already sourced items
   - No refund after "Out for Delivery"
   - Full refund if delivery fails

4. Platform Liability Limits:
   - We are a marketplace, not the seller/deliverer
   - Maximum liability = order value (we refund if anything goes wrong)
   - We are not liable for delays due to natural disasters, strikes, etc.

5. Dispute Resolution:
   - First: platform mediation (72 hours)
   - If unresolved: Kathmandu District Court
   - Governing law: Nepal

6. Partner Terms (separate document):
   - Commission structure
   - Performance requirements
   - Termination conditions

7. Changes to Terms:
   - 30-day notice for material changes
   - Continued use = acceptance
```

---

## 15. POST-LAUNCH METRICS TO TRACK

```
NORTH STAR METRIC: Monthly Delivered Orders

Retention:
  - % of customers who order a second time within 90 days (target: >30%)
  - % of customers who order during next festival

Unit Economics:
  - Revenue per order (target: NPR 180+)
  - CAC (Customer Acquisition Cost): target < NPR 500 ($4)
  - LTV (Lifetime Value): target > NPR 3,000 ($22)
  - LTV:CAC ratio target: >6x

Operations:
  - Partner acceptance rate (target: >90%)
  - On-time delivery rate (target: >85%)
  - Customer satisfaction (CSAT target: >4.2/5)
  - Refund rate (target: <3%)

Growth:
  - Week-over-week order growth
  - New city launches per quarter
  - Partner NPS (would recommend being a Jhilko partner?)
```

---

## 16. FUNDING OPTIONS

```
BOOTSTRAP (Recommended for Phase 1):
  - Personal funds: NPR 500,000–800,000
  - Friends & family: NPR 200,000–500,000
  - Revenue reinvestment from Month 4 onwards
  - Keeps you in control
  - Forces discipline

GRANTS & COMPETITIONS:
  - UNDP Nepal Accelerator (applies to social impact startups)
  - Antarprerana (Nepal startup competition)
  - World Bank Nepal SME grants
  - GIZ Digital Transformation grants in Nepal
  - Idea Studio Nepal

ANGEL INVESTORS:
  - IAAN (Investors' Association of Angels Nepal)
  - Silicon Dhara (Nepali tech investors)
  - Individual HNIs (High Net Worth Individuals) in Kathmandu commerce

VENTURE CAPITAL (when proven, Phase 2-3):
  - Dolma Fund (Nepal-focused VC)
  - Himal Capital
  - SEAF Nepal
  - Regional VCs watching Nepal market (Amara Capital, etc.)

KEY: Don't raise too early. Prove the unit economics first.
     Raise when you can show "I have NPR X revenue, I need NPR Y to 10x it."
```

---

## 17. WHAT TO BUILD FIRST (Prioritized MVP Scope)

### Must Have (Week 1-8):
```
✅ Product catalog with 5-7 products per city
✅ City selection + product availability filter
✅ Order checkout (recipient info + message)
✅ Surprise mode (SMS to recipient)
✅ eSewa + Khalti payment
✅ COD option (critical for trust)
✅ Order confirmation SMS to sender + recipient
✅ Basic order tracking (status updates, not live GPS yet)
✅ Partner mobile-web dashboard (accept/reject, update status, upload photo proof)
✅ Admin panel (view orders, assign partner, manage status)
✅ Partner KYC form + document upload
```

### Should Have (Week 9-16):
```
🟡 Live GPS tracking on map
🟡 International card payments (Khalti international / bank acquirer — NOT direct Stripe)
🟡 Push notifications (FCM)
🟡 Review system
🟡 Promo codes
🟡 Order history for returning users
🟡 Viber notifications
```

### Nice to Have (After Revenue):
```
🔵 Native mobile app
🔵 Personalized product recommendations
🔵 Partner performance dashboard
🔵 Corporate gifting portal
🔵 Subscription gifting (recurring monthly)
🔵 WhatsApp Business integration
🔵 Gift scheduling (order now, deliver on future date)
```

---

*"The difference between a startup that succeeds and one that fails in Nepal is not the tech. It's the 10 reliable partners and the 100 delighted first customers who tell their friends."*

*— Build trust. Go local. Move fast. Don't die.*

---

*Document version: 1.0 | June 2025 | Status: Pre-MVP Planning*
