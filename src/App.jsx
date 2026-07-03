import React, { useState, useMemo, useEffect } from "react";

/* ============================================================
   AI STRATEGIC DEVELOPMENT COMMAND ROOM
   Sense → Interpret → Create → Validate → Prioritize → Pitch → Execute → Learn
   ============================================================ */

const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().slice(0, 10);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------------- Design tokens ---------------- */
const C = {
  bg: "#060B18", panel: "#0C1526", panel2: "#101B31", line: "#1B2A45",
  ink: "#EAF1FB", dim: "#8FA3C2", faint: "#5B6E8F",
  blue: "#2E7CF6", cyan: "#4DD8E6", green: "#2ED18C", amber: "#F2B441", red: "#E5484D",
};

const CATEGORIES = [
  "EV & Mobility","Healthcare","Pharmaceutical","Nutrition","Wellness","Energy",
  "Advanced Technology","Thailand Policy & Regulation","Global Capital Flow",
  "Competitor Movement","M&A & Partnership","Consumer Behavior",
  "Sustainability & Climate","AI & Digital Transformation","Geopolitical & Macro",
];
const SIGNAL_STATUSES = ["New","Reviewed","Converted","Monitoring","Archived"];
const OPP_STATUSES = ["Idea","Under study","Validation","Pilot","Business case","Approved","On hold","Rejected"];
const HORIZONS = ["Near-term","Medium-term","Long-term","Watchlist"];
const INIT_STATUSES = ["Not started","On track","At risk","Delayed","Completed","Stopped"];
const REVENUE_MODELS = ["Product sales","Subscription","Service fee","Platform fee","Commission","Licensing","Joint venture","Revenue sharing","Data monetization","Energy saving sharing","Asset-based income","Consulting & advisory fee","Performance-based income"];
const GATES = ["Gate 1: Initial screening","Gate 2: Concept validation","Gate 3: Business case","Gate 4: Pilot approval","Gate 5: Scale-up decision"];
const SCORE_CRITERIA = [
  ["strategic_fit","Strategic fit","A"],["market","Market attractiveness","A"],
  ["revenue","Revenue potential","A"],["feasibility","Feasibility","F"],
  ["capability","Capability fit","F"],["investment","Investment requirement (5 = low)","F"],
  ["speed","Speed to market","F"],["risk","Risk level (5 = low risk)","R"],
  ["regulatory","Regulatory complexity (5 = simple)","R"],["partnership","Partnership readiness","F"],
  ["advantage","Competitive advantage","A"],["impact","Impact to company","A"],
];

/* ---------------- i18n ---------------- */
const T = {
  en: {
    dashboard:"Dashboard", signals:"Signals", radar:"Opportunity Radar", builder:"Business Builder",
    plans:"Strategic Plans", priority:"Prioritization", briefs:"Executive Briefs", agents:"Agent Room",
    portfolio:"Portfolio Monitor", knowledge:"Knowledge Library", settings:"Settings",
    addSignal:"Add signal", search:"Search…", newSignalsToday:"New signals today",
    totalSignals:"Total signals", highImpact:"High-impact signals", oppsCreated:"Opportunities created",
    pilotCandidates:"Pilot candidates", strategicBets:"Strategic bets", delayed:"Delayed initiatives",
    briefsGenerated:"Executive briefs", topSignals:"Today's top strategic signals",
    highPriorityOpps:"High-priority opportunities", heatmap:"Signal heatmap",
    pipeline:"Opportunity pipeline", alerts:"Risk & opportunity alerts", agentStatus:"AI agent status",
    gates:"Upcoming decision gates", portfolioStatus:"Portfolio status",
    convert:"Convert to opportunity", analyze:"Analyze implication", genOpp:"Generate opportunity ideas",
    genBrief:"Generate executive brief", challenge:"Challenge assumptions", buildBM:"Build business model",
    genPlan:"Generate strategic plan", score:"Score opportunity", translate:"Translate to Thai",
    save:"Save", cancel:"Cancel", edit:"Edit", archive:"Archive", copy:"Copy", copied:"Copied",
    empty:"Nothing here yet.", loading:"Working…", generating:"AI is drafting…",
  },
  th: {
    dashboard:"แดชบอร์ด", signals:"สัญญาณ", radar:"เรดาร์โอกาส", builder:"สร้างโมเดลธุรกิจ",
    plans:"แผนกลยุทธ์", priority:"จัดลำดับความสำคัญ", briefs:"สรุปผู้บริหาร", agents:"ห้องเอเจนต์",
    portfolio:"ติดตามพอร์ต", knowledge:"คลังความรู้", settings:"ตั้งค่า",
    addSignal:"เพิ่มสัญญาณ", search:"ค้นหา…", newSignalsToday:"สัญญาณใหม่วันนี้",
    totalSignals:"สัญญาณทั้งหมด", highImpact:"สัญญาณผลกระทบสูง", oppsCreated:"โอกาสที่สร้าง",
    pilotCandidates:"ผู้สมัครนำร่อง", strategicBets:"เดิมพันเชิงกลยุทธ์", delayed:"โครงการล่าช้า",
    briefsGenerated:"สรุปผู้บริหาร", topSignals:"สัญญาณกลยุทธ์เด่นวันนี้",
    highPriorityOpps:"โอกาสสำคัญสูง", heatmap:"แผนที่ความร้อนสัญญาณ",
    pipeline:"ท่อส่งโอกาส", alerts:"การแจ้งเตือนความเสี่ยงและโอกาส", agentStatus:"สถานะ AI เอเจนต์",
    gates:"เกตการตัดสินใจที่จะถึง", portfolioStatus:"สถานะพอร์ต",
    convert:"แปลงเป็นโอกาส", analyze:"วิเคราะห์นัยยะ", genOpp:"สร้างไอเดียโอกาส",
    genBrief:"สร้างสรุปผู้บริหาร", challenge:"ท้าทายสมมติฐาน", buildBM:"สร้างโมเดลธุรกิจ",
    genPlan:"สร้างแผนกลยุทธ์", score:"ให้คะแนนโอกาส", translate:"แปลเป็นไทย",
    save:"บันทึก", cancel:"ยกเลิก", edit:"แก้ไข", archive:"เก็บถาวร", copy:"คัดลอก", copied:"คัดลอกแล้ว",
    empty:"ยังไม่มีข้อมูล", loading:"กำลังทำงาน…", generating:"AI กำลังร่าง…",
  },
};

/* ---------------- Sample data ---------------- */
const D = today();
const SAMPLE_SIGNALS = [
  { id:"sg1", title:"Thailand EV fleet adoption accelerates among logistics operators", source_name:"Bangkok Post", source_url:"https://www.bangkokpost.com", published_date:D, category:"EV & Mobility", geography:"Thailand", sector:"Logistics", company:"Multiple fleet operators", summary:"Major Thai logistics companies announced conversion of delivery fleets to EV within 3 years, driven by fuel cost and ESG customer requirements.", key_facts:"• 3 of top 5 logistics firms committed to 50%+ EV fleets by 2029\n• Charging depot investment announced in EEC corridor\n• Fleet TCO parity reached for last-mile vans", strategic_meaning:"Fleet electrification creates demand for charging, energy management, and battery services at commercial scale before consumer adoption matures.", business_impact:"Opens B2B energy services revenue adjacent to existing capabilities.", opportunity_angle:"Fleet energy management platform; depot charging-as-a-service; battery leasing.", risk_angle:"Utilities and oil majors moving fast into the same space.", confidence_level:4, signal_score:88, urgency_level:5, status:"Reviewed", tags:["EV","fleet","energy services"], created_at:D, updated_at:D },
  { id:"sg2", title:"Second-life EV battery projects gain traction for stationary storage", source_name:"BloombergNEF", source_url:"https://about.bnef.com", published_date:D, category:"Energy", geography:"Global / SEA", sector:"Energy storage", company:"OEM consortiums", summary:"Retired EV batteries repurposed for grid and C&I storage reach cost competitiveness against new cells in selected use cases.", key_facts:"• 2nd-life packs 30–50% cheaper than new LFP for low-cycle duty\n• OEMs seeking regional repurposing partners\n• Thai regulation on battery waste under drafting", strategic_meaning:"A circular battery value chain is forming; early movers lock OEM supply agreements.", business_impact:"New asset-based income stream; supports ESG positioning.", opportunity_angle:"Second-life battery repurposing JV with OEM; C&I storage offering.", risk_angle:"Uncertain battery supply quality; regulation not finalized.", confidence_level:3, signal_score:76, urgency_level:4, status:"New", tags:["battery","circular","storage"], created_at:D, updated_at:D },
  { id:"sg3", title:"Grid flexibility market pilot announced by Thai energy regulator", source_name:"ERC Thailand", source_url:"https://www.erc.or.th", published_date:D, category:"Thailand Policy & Regulation", geography:"Thailand", sector:"Energy", company:"ERC / EGAT", summary:"Regulator opens pilot for demand response and behind-the-meter storage aggregation with compensation mechanism.", key_facts:"• Pilot capacity 500 MW aggregated flexibility\n• Third-party aggregators allowed\n• Settlement rules published Q3 2026", strategic_meaning:"Regulatory door opening for private flexibility aggregators — a structural market change.", business_impact:"Enables platform-fee and performance-based revenue in energy.", opportunity_angle:"Become licensed flexibility aggregator; bundle with C&I customers.", risk_angle:"Pilot may not convert to permanent market.", confidence_level:4, signal_score:82, urgency_level:4, status:"New", tags:["policy","grid","demand response"], created_at:D, updated_at:D },
  { id:"sg4", title:"Regional hospital groups integrate digital health platforms", source_name:"Nikkei Asia", source_url:"https://asia.nikkei.com", published_date:D, category:"Healthcare", geography:"SEA", sector:"Healthcare", company:"Hospital groups", summary:"Leading SEA hospital chains consolidating telehealth, pharmacy delivery, and wellness subscriptions into single platforms.", key_facts:"• Two major chains announced platform mergers\n• Insurers joining as distribution partners\n• Thai medical tourism recovering to pre-2020 levels", strategic_meaning:"Healthcare shifting from facility-based to platform-based economics.", business_impact:"Partnership or investment entry point into health platform economics.", opportunity_angle:"Corporate wellness platform for industrial workforce; insurer partnerships.", risk_angle:"Crowded space; regulatory data-privacy exposure.", confidence_level:3, signal_score:64, urgency_level:3, status:"Monitoring", tags:["health","platform"], created_at:D, updated_at:D },
  { id:"sg5", title:"Pharma M&A wave targets APAC contract manufacturing", source_name:"Reuters", source_url:"https://www.reuters.com", published_date:D, category:"Pharmaceutical", geography:"APAC", sector:"Pharma CDMO", company:"Global pharma", summary:"Global pharmaceutical firms acquiring APAC CDMO capacity to de-risk supply chains.", key_facts:"• 4 CDMO acquisitions above $500M in 6 months\n• Thailand BOI incentives for bio-manufacturing\n• Talent shortage flagged as key constraint", strategic_meaning:"Supply-chain regionalization creating industrial real estate and utilities demand.", business_impact:"Demand for pharma-grade facilities, clean utilities, engineering services.", opportunity_angle:"Pharma industrial park utilities & facility services.", risk_angle:"High qualification barriers; long sales cycles.", confidence_level:3, signal_score:58, urgency_level:2, status:"Reviewed", tags:["pharma","M&A","industrial"], created_at:D, updated_at:D },
  { id:"sg6", title:"Thai nutrition & wellness market posts double-digit growth", source_name:"SCB EIC", source_url:"https://www.scbeic.com", published_date:D, category:"Nutrition", geography:"Thailand", sector:"Consumer health", company:"—", summary:"Functional food, supplements, and preventive wellness spending grows 12% YoY driven by aging population.", key_facts:"• Market size ~THB 200bn and growing 12% YoY\n• Aging society: 20%+ of population 60+ by 2030\n• Personalized nutrition emerging niche", strategic_meaning:"Durable demographic tailwind for preventive health and nutrition ventures.", business_impact:"Consumer-brand or ingredient-supply entry options.", opportunity_angle:"Functional ingredient JV; workplace nutrition programs.", risk_angle:"Brand competition intense; margin pressure in retail.", confidence_level:4, signal_score:61, urgency_level:2, status:"New", tags:["wellness","aging","consumer"], created_at:D, updated_at:D },
  { id:"sg7", title:"AI-driven energy optimization cuts industrial power cost 8–15%", source_name:"McKinsey", source_url:"https://www.mckinsey.com", published_date:D, category:"AI & Digital Transformation", geography:"Global", sector:"Industrial energy", company:"—", summary:"Industrial adopters of AI energy management report 8–15% cost reduction with <18-month payback.", key_facts:"• Payback under 18 months in 70% of cases\n• Savings-sharing commercial models scaling\n• Thai factories largely unpenetrated", strategic_meaning:"Proven AI use case with clear commercial model transferable to Thai industry.", business_impact:"Energy-saving-sharing revenue with low capex.", opportunity_angle:"AI energy optimization service for industrial estates.", risk_angle:"Requires data access and trust from factory owners.", confidence_level:4, signal_score:79, urgency_level:4, status:"New", tags:["AI","energy","industrial"], created_at:D, updated_at:D },
  { id:"sg8", title:"BOI approves new incentive package for clean-tech localization", source_name:"BOI Thailand", source_url:"https://www.boi.go.th", published_date:D, category:"Thailand Policy & Regulation", geography:"Thailand", sector:"Clean technology", company:"BOI", summary:"Enhanced tax holidays and land incentives for battery, hydrogen, and grid equipment manufacturing.", key_facts:"• Up to 13-year tax holiday for battery cell plants\n• Local content requirements phased\n• Application window opens Q4 2026", strategic_meaning:"Government de-risking clean-tech manufacturing entry; window is time-bound.", business_impact:"Lowers entry cost for manufacturing JVs.", opportunity_angle:"JV with global OEM under incentive window.", risk_angle:"Policy continuity risk across political cycles.", confidence_level:4, signal_score:71, urgency_level:3, status:"New", tags:["policy","incentive","cleantech"], created_at:D, updated_at:D },
  { id:"sg9", title:"Global funds rotate into Asian clean-technology equities", source_name:"FT", source_url:"https://www.ft.com", published_date:D, category:"Global Capital Flow", geography:"Global / Asia", sector:"Capital markets", company:"Institutional funds", summary:"Net inflows to Asia clean-tech funds hit multi-year high; SET energy names re-rating.", key_facts:"• $12bn net inflow to Asia clean-tech funds YTD\n• SET renewables P/E re-rating +20%\n• Green bond issuance window favorable", strategic_meaning:"Cheap capital window for credible clean-energy growth stories.", business_impact:"Improves funding terms for energy ventures and spin-offs.", opportunity_angle:"Time capital raising / green bonds with venture launches.", risk_angle:"Flow reversal risk if rates shift.", confidence_level:3, signal_score:66, urgency_level:3, status:"Monitoring", tags:["capital","clean energy","SET"], created_at:D, updated_at:D },
  { id:"sg10", title:"University spin-off commercializes solid-state cooling technology", source_name:"TechCrunch", source_url:"https://techcrunch.com", published_date:D, category:"Advanced Technology", geography:"Global", sector:"Deep tech", company:"University spin-offs", summary:"Solid-state cooling reaches pilot production, promising 40% energy reduction versus vapor compression in niche uses.", key_facts:"• Pilot line operating; seeking industrial partners\n• 40% energy saving in datacenter niche\n• 5+ year horizon for mass market", strategic_meaning:"Long-horizon technology bet aligned with cooling-heavy Thai climate demand.", business_impact:"Optionality play — small investment, large upside.", opportunity_angle:"Strategic minority investment + Thai pilot site.", risk_angle:"Technology maturity risk; long payback.", confidence_level:2, signal_score:45, urgency_level:1, status:"New", tags:["deeptech","cooling","venture"], created_at:D, updated_at:D },
];

const SAMPLE_OPPS = [
  { id:"op1", signal_id:"sg1", name:"EV Fleet Energy Management Platform", strategic_theme:"Energy transition services", customer_problem:"Fleet operators face unpredictable charging cost, depot power limits, and battery degradation risk.", solution_concept:"SaaS + service platform: smart depot charging, tariff optimization, battery health analytics, and demand-response revenue for fleets.", target_customer:"Logistics & delivery fleets (50+ vehicles), bus operators, industrial estates.", revenue_model:"Subscription", market_potential:"THB 4–6bn serviceable by 2030 in Thailand", strategic_fit:"Leverages energy expertise, B2B relationships, and grid access.", required_capabilities:"Software platform, energy trading, charger O&M", partners:"Charger OEMs, fleet telematics providers, utility", risks:"Utility competition; charger capex if bundled", validation_questions:"Will fleets pay per-vehicle SaaS? What savings % is provable?", next_step:"Run 2 depot pilots with anchor logistics customer", owner:"BD Team A", status:"Validation", horizon:"Near-term", priority_level:"Must do now", scores:{strategic_fit:5,market:4,revenue:4,feasibility:4,capability:4,investment:4,speed:4,risk:3,regulatory:4,partnership:4,advantage:4,impact:4}, created_at:D, updated_at:D },
  { id:"op2", signal_id:"sg2", name:"Second-Life Battery Storage Venture", strategic_theme:"Circular energy assets", customer_problem:"C&I customers want cheap storage; OEMs need battery end-of-life solutions.", solution_concept:"JV to collect, grade, and repurpose EV batteries into C&I storage systems sold as energy-as-a-service.", target_customer:"Factories, cold chains, commercial buildings", revenue_model:"Asset-based income", market_potential:"THB 2bn by 2031", strategic_fit:"Extends energy asset business into circular economy.", required_capabilities:"Battery testing, system integration, financing", partners:"EV OEM, battery testing lab", risks:"Supply quality, unfinished regulation", validation_questions:"Secure OEM supply MOU? Insurance available?", next_step:"Sign MOU with one OEM; lab-grade 100 packs", owner:"Innovation Team", status:"Under study", horizon:"Medium-term", priority_level:"Study further", scores:{strategic_fit:4,market:3,revenue:3,feasibility:3,capability:3,investment:3,speed:2,risk:2,regulatory:2,partnership:3,advantage:3,impact:3}, created_at:D, updated_at:D },
  { id:"op3", signal_id:"sg7", name:"AI Industrial Energy Optimization Service", strategic_theme:"AI-enabled services", customer_problem:"Thai factories overspend on energy with no in-house analytics capability.", solution_concept:"AI optimization service under savings-sharing model — no upfront cost to customer.", target_customer:"Mid-large factories in industrial estates", revenue_model:"Energy saving sharing", market_potential:"THB 1.5bn recurring by 2030", strategic_fit:"Combines energy domain + AI ambition; asset-light.", required_capabilities:"Data science, metering, M&V protocol", partners:"AI vendor, industrial estate operators", risks:"Data access trust; savings measurement disputes", validation_questions:"Can we prove 8%+ savings in Thai factories?", next_step:"3 factory pilots with M&V protocol", owner:"Digital Team", status:"Pilot", horizon:"Near-term", priority_level:"Pilot candidate", scores:{strategic_fit:5,market:4,revenue:3,feasibility:4,capability:3,investment:5,speed:4,risk:4,regulatory:5,partnership:4,advantage:3,impact:3}, created_at:D, updated_at:D },
  { id:"op4", signal_id:"sg3", name:"Grid Flexibility Aggregator License Play", strategic_theme:"Energy market platforms", customer_problem:"C&I sites cannot monetize flexible load individually.", solution_concept:"Licensed aggregator pooling C&I demand response and BTM storage into ERC flexibility market.", target_customer:"C&I energy users with flexible loads", revenue_model:"Platform fee", market_potential:"THB 800m–1.2bn if market permanent", strategic_fit:"First-mover regulatory position; platform economics.", required_capabilities:"Trading desk, aggregation software, regulatory affairs", partners:"Software vendor, ERC pilot program", risks:"Pilot may not become permanent market", validation_questions:"Pilot economics viable at announced compensation?", next_step:"Apply for pilot license; recruit 50 MW portfolio", owner:"Strategy Office", status:"Business case", horizon:"Medium-term", priority_level:"Study further", scores:{strategic_fit:4,market:3,revenue:3,feasibility:3,capability:3,investment:4,speed:3,risk:2,regulatory:2,partnership:3,advantage:4,impact:3}, created_at:D, updated_at:D },
  { id:"op5", signal_id:"sg10", name:"Solid-State Cooling Strategic Investment", strategic_theme:"Long-term technology bets", customer_problem:"Cooling dominates Thai energy demand; incumbent tech efficiency plateauing.", solution_concept:"Minority investment + exclusive Thai pilot rights in solid-state cooling spin-off.", target_customer:"Datacenters, cold chain (future)", revenue_model:"Licensing", market_potential:"Optionality — potentially very large post-2030", strategic_fit:"Cheap option on disruptive cooling tech in cooling-heavy market.", required_capabilities:"Venture investing, tech diligence", partners:"University spin-off, VC syndicate", risks:"Tech may not scale; illiquid", validation_questions:"Independent tech diligence result?", next_step:"Join seed round diligence", owner:"Investment Team", status:"Idea", horizon:"Long-term", priority_level:"Monitor", scores:{strategic_fit:3,market:3,revenue:2,feasibility:2,capability:3,investment:4,speed:1,risk:2,regulatory:4,partnership:3,advantage:4,impact:2}, created_at:D, updated_at:D },
];

const SAMPLE_BMS = [
  { id:"bm1", opportunity_id:"op1", customer_segment:"Logistics fleets 50+ vehicles; bus operators; industrial estates", pain_point:"Unpredictable charging cost, depot power constraints, battery degradation anxiety", value_proposition:"Cut fleet energy cost 15–25% and extend battery life, with zero-capex onboarding", product_service:"Depot smart-charging hardware bundle + SaaS dashboard + energy trading layer", revenue_model:"Subscription per vehicle/month + % of demand-response revenue", pricing_logic:"THB 450–800 per vehicle/month tiered by fleet size; DR revenue 70/30 split", cost_structure:"Platform dev, charger O&M, energy desk, customer success", key_partners:"Charger OEMs, telematics vendors, utility, fleet financiers", key_resources:"Energy trading desk, software team, depot engineers", key_activities:"Pilot delivery, tariff optimization, battery analytics, DR bidding", go_to_market:"Anchor customer pilots → logistics association channel → estate bundling", competitive_advantage:"Energy market access + existing B2B trust + grid relationships", regulatory_considerations:"ERC aggregation rules; metering standards", investment_requirement:"THB 120m over 24 months", expected_benefit:"THB 400m ARR by year 4; strategic position in fleet energy", assumptions:"Fleets adopt EV per announced pace; savings ≥15% provable", validation_plan:"2 depot pilots, 90 days, M&V verified savings report", created_at:D, updated_at:D },
  { id:"bm2", opportunity_id:"op3", customer_segment:"Mid-large factories (>2 MW load) in industrial estates", pain_point:"8–15% energy waste, no analytics staff, capex-averse", value_proposition:"Guaranteed savings with zero upfront cost — pay only from verified savings", product_service:"AI optimization engine + IoT metering + monthly savings report", revenue_model:"Energy saving sharing (50/50 year 1–2, 70/30 after)", pricing_logic:"Share of M&V-verified savings; floor fee after year 2", cost_structure:"Metering hardware, data science team, M&V audits", key_partners:"AI vendor, estate operators, meter suppliers", key_resources:"Data scientists, energy engineers, M&V protocol", key_activities:"Site audits, model tuning, savings verification", go_to_market:"Estate operator partnerships; 3 lighthouse pilots", competitive_advantage:"Domain data + estate relationships; asset-light speed", regulatory_considerations:"Data privacy; metering certification", investment_requirement:"THB 40m over 18 months", expected_benefit:"THB 150m recurring by year 3", assumptions:"Average verified savings ≥8%", validation_plan:"3 pilots with independent M&V within 6 months", created_at:D, updated_at:D },
  { id:"bm3", opportunity_id:"op2", customer_segment:"Factories, cold chain, commercial buildings needing 100 kWh–2 MWh storage", pain_point:"Storage too expensive; peak charges rising", value_proposition:"Storage-as-a-service 30% below new-battery alternatives", product_service:"Repurposed second-life battery systems, installed and operated", revenue_model:"Asset-based income (monthly service fee per kWh)", pricing_logic:"Undercut new-cell EaaS by 25–30%; 7-year contracts", cost_structure:"Battery acquisition, testing/grading lab, integration, O&M", key_partners:"EV OEM (supply), testing lab, insurer", key_resources:"Grading facility, engineering team, financing line", key_activities:"Pack collection, grading, system build, fleet monitoring", go_to_market:"OEM co-branding; target cold chain first (clear peak-charge pain)", competitive_advantage:"OEM supply lock-in + circular ESG story", regulatory_considerations:"Battery waste regulation (drafting); safety codes", investment_requirement:"THB 200m incl. grading lab", expected_benefit:"THB 250m revenue by year 5 + ESG positioning", assumptions:"OEM supply secured; regulation lands favorably", validation_plan:"Grade 100 packs; 2 pilot installations; insurer term sheet", created_at:D, updated_at:D },
];

const SAMPLE_PLANS = [
  { id:"pl1", opportunity_id:"op1", objective:"Become Thailand's #1 fleet energy management platform with 5,000 vehicles under management by 2028", workstreams:"1) Pilot delivery 2) Platform build 3) Energy trading integration 4) Sales & partnerships 5) Regulatory", milestones:"M1: 2 pilots signed (D30) · M2: Pilots live (D90) · M3: Verified savings report (M6) · M4: Commercial launch (M9) · M5: 1,000 vehicles (Y1) · M6: DR revenue live (Y1) · M7: 5,000 vehicles (Y3)", timeline:"30d: pilot contracts, team hire · 90d: pilots live, MVP dashboard · 6m: savings verified, pricing locked · 1y: commercial launch, 1,000 vehicles · 3y: 5,000 vehicles, regional expansion study", budget:"THB 120m: platform 45m, pilots 20m, team 35m, GTM 20m", resources:"PM lead, 6 engineers, 2 energy traders, 3 BD", kpi:"Vehicles under mgmt · Verified savings % · ARR · Churn · DR revenue", owner:"BD Team A", dependencies:"Charger OEM agreement; ERC aggregation rules", risks:"Utility launches competing offer; pilot savings below 15%", mitigation:"Exclusive anchor partnerships; conservative savings guarantee", decision_gates:"Gate 3 passed · Gate 4 (Pilot approval) scheduled next month", status:"Active", created_at:D, updated_at:D },
  { id:"pl2", opportunity_id:"op3", objective:"Prove and scale AI energy optimization to 30 factories with THB 150m recurring revenue by 2029", workstreams:"1) Pilot factories 2) M&V protocol 3) AI model 4) Estate partnerships", milestones:"M1: 3 pilots signed (D30) · M2: Baselines set (D60) · M3: First verified savings (M4) · M4: Estate MOU (M6) · M5: 10 factories (Y1)", timeline:"30d: pilots signed · 90d: models live · 6m: verified 8%+ savings · 1y: 10 factories · 3y: 30 factories", budget:"THB 40m: metering 12m, team 18m, M&V 5m, GTM 5m", resources:"2 data scientists, 2 energy engineers, 1 M&V auditor", kpi:"Verified savings % · Factories live · Recurring revenue · Payback months", owner:"Digital Team", dependencies:"AI vendor contract; estate operator MOU", risks:"Savings disputes; data access refusal", mitigation:"Independent M&V auditor; data governance framework", decision_gates:"Gate 4 (Pilot approval) passed · Gate 5 review at M9", status:"Active", created_at:D, updated_at:D },
  { id:"pl3", opportunity_id:"op4", objective:"Secure first-mover flexibility aggregator position with 50 MW portfolio in ERC pilot", workstreams:"1) License application 2) Portfolio recruitment 3) Trading capability", milestones:"M1: License filed (D30) · M2: 20 MW LOIs (D90) · M3: Trading desk ready (M6) · M4: Pilot revenue (M9)", timeline:"30d: application filed · 90d: 20 MW recruited · 6m: systems ready · 1y: 50 MW trading", budget:"THB 25m: software 12m, team 10m, legal 3m", resources:"Regulatory lead, 2 traders, aggregation software", kpi:"MW under contract · Pilot revenue · Availability %", owner:"Strategy Office", dependencies:"ERC settlement rules final Q3 2026", risks:"Pilot not converted to permanent market", mitigation:"Structure costs as variable; software leased not built", decision_gates:"Gate 3 (Business case) in review", status:"Draft", created_at:D, updated_at:D },
];

const SAMPLE_BRIEFS = [
  { id:"br1", opportunity_id:"op1", title:"EV Fleet Energy Management Platform — Investment Decision", language:"en", executive_summary:"Thailand's logistics fleets are electrifying faster than expected. We can capture the fleet energy management layer — software plus energy services — before utilities consolidate it. Recommend approving a THB 20m two-depot pilot now, with a THB 120m scale decision at Gate 4 in Q4.", what_happened:"Three of the top five Thai logistics firms committed to 50%+ EV fleets by 2029, and depot charging investment has begun in the EEC corridor. Fleet TCO parity has been reached for last-mile vans.", why_it_matters:"Fleet electrification creates a new recurring B2B energy services market — charging optimization, battery analytics, demand-response — worth THB 4–6bn serviceable by 2030. The buyer decision window is now, during depot build-out.", strategic_implication:"Whoever manages depot energy owns the fleet customer relationship for a decade. Our grid access, energy trading, and B2B trust are direct advantages; waiting cedes the position to utilities or oil majors.", opportunity:"A fleet energy management platform: smart depot charging, tariff optimization, battery health analytics, and aggregated demand-response revenue.", business_model:"Subscription of THB 450–800 per vehicle/month plus a 70/30 share of demand-response revenue. Zero-capex onboarding for the customer.", financial_logic:"THB 120m investment over 24 months targeting THB 400m ARR by year 4; pilot phase requires only THB 20m with clear kill criteria (verified savings <12%).", risks:"Utility competitive entry; pilot savings below guarantee; charger capex creep if bundling is required.", recommendation:"Approve the two-depot pilot with an anchor logistics customer immediately; lock exclusivity for 18 months.", decision_required:"THB 20m pilot budget and authority to sign anchor exclusivity.", next_steps:"1) Sign 2 pilot contracts within 30 days. 2) Pilots live by day 90. 3) Verified savings report and Gate 4 decision in Q4 2026.", created_at:D, updated_at:D },
  { id:"br2", opportunity_id:"op3", title:"AI Industrial Energy Optimization — Pilot Expansion", language:"en", executive_summary:"Our AI energy optimization pilots are on track to verify 8%+ savings under an asset-light, savings-sharing model. Recommend expanding to 10 factories and signing the estate-operator channel MOU.", what_happened:"Global adopters report 8–15% industrial energy savings with <18-month payback; our 3 Thai pilots have baselines set and early results consistent with the global range.", why_it_matters:"This is a proven use case with a self-funding commercial model — customers pay only from verified savings — in a market where Thai factories are largely unpenetrated.", strategic_implication:"Builds our AI-services muscle on top of our energy domain, creating a beachhead for wider industrial digital services.", opportunity:"Recurring savings-sharing revenue of THB 150m by year 3 across ~30 factories.", business_model:"50/50 savings share in years 1–2, 70/30 after, with independent M&V verification.", financial_logic:"THB 40m total investment; contribution positive per site within 12 months.", risks:"Savings measurement disputes; data-access reluctance.", recommendation:"Approve expansion to 10 factories and estate-channel MOU.", decision_required:"THB 15m expansion budget.", next_steps:"1) Close estate MOU in 45 days. 2) 10 factories live within 9 months. 3) Gate 5 scale review at month 9.", created_at:D, updated_at:D },
  { id:"br3", opportunity_id:"op2", title:"Second-Life Battery Venture — Study Continuation", language:"en", executive_summary:"Second-life battery storage is approaching cost advantage, but supply and regulation remain unresolved. Recommend continuing the study with a THB 5m diligence budget; no build commitment yet.", what_happened:"Repurposed EV packs are now 30–50% cheaper than new LFP for low-cycle storage duties, and OEMs are actively seeking regional repurposing partners. Thai battery-waste regulation is still in drafting.", why_it_matters:"A circular battery value chain is forming in SEA; early OEM supply agreements will be the scarce asset.", strategic_implication:"Positions us in circular energy assets with a strong ESG narrative — but only if supply quality and regulation resolve favorably.", opportunity:"Storage-as-a-service priced 30% below new-battery alternatives for C&I customers.", business_model:"Asset-based monthly income per kWh under 7-year contracts.", financial_logic:"THB 200m eventual investment; today only THB 5m for diligence and a 100-pack grading trial.", risks:"Battery supply quality variance; regulatory delay; insurer appetite.", recommendation:"Continue study; sign OEM MOU; defer investment decision to Gate 3.", decision_required:"THB 5m diligence budget.", next_steps:"1) OEM supply MOU in 60 days. 2) Grade 100 packs. 3) Gate 3 business case in Q1 2027.", created_at:D, updated_at:D },
];

const SAMPLE_AGENTS = [
  { id:"ag1", name:"Seeker", role:"External signal monitor", emoji:"📡", current_task:"Scanning Thai energy policy feeds and EV market announcements", status:"Scanning", last_update:"07:00 today", output:"14 candidate signals collected · 3 flagged high-impact", confidence_level:4 },
  { id:"ag2", name:"Analyst", role:"Strategic interpreter", emoji:"🔬", current_task:"Interpreting ERC grid flexibility pilot for company impact", status:"Analyzing", last_update:"07:20 today", output:"Strategic meaning drafted for 5 signals", confidence_level:4 },
  { id:"ag3", name:"Builder", role:"Venture & business model creator", emoji:"🧱", current_task:"Drafting revenue model options for second-life battery venture", status:"Building", last_update:"07:45 today", output:"3 opportunity concepts · 2 business model canvases", confidence_level:3 },
  { id:"ag4", name:"Planner", role:"Strategic planning designer", emoji:"🗺️", current_task:"Building 90-day roadmap for AI energy optimization expansion", status:"Drafting", last_update:"08:05 today", output:"Roadmap + KPI tree for 2 initiatives", confidence_level:4 },
  { id:"ag5", name:"Challenger", role:"Risk & assumption tester", emoji:"⚔️", current_task:"Stress-testing fleet platform savings assumptions", status:"Reviewing", last_update:"08:15 today", output:"6 weak assumptions flagged · 4 validation questions raised", confidence_level:4 },
  { id:"ag6", name:"Synthesizer", role:"Executive communication creator", emoji:"📝", current_task:"Preparing board memo for EV fleet platform Gate 4", status:"Drafting", last_update:"08:30 today", output:"1 board memo · 1 pitch outline (TH/EN)", confidence_level:5 },
  { id:"ag7", name:"Monitor", role:"Execution tracker", emoji:"🎯", current_task:"Tracking pilot milestones and decision-gate readiness", status:"Monitoring", last_update:"08:40 today", output:"2 initiatives on track · 1 delayed flagged", confidence_level:4 },
];

const SAMPLE_INITIATIVES = [
  { id:"in1", opportunity_id:"op1", name:"EV Fleet Platform — Depot Pilots", owner:"BD Team A", status:"On track", progress:55, budget:"THB 20m", timeline:"Q3–Q4 2026", kpi:"Verified savings ≥15%", next_milestone:"Verified savings report (M6)", key_issue:"Charger delivery lead time 2 weeks behind", risk:"Medium", management_support_required:"Anchor exclusivity sign-off", gate:"Gate 4: Pilot approval", gate_date:"2026-08-05", created_at:D, updated_at:D },
  { id:"in2", opportunity_id:"op3", name:"AI Energy Optimization — 3 Factory Pilots", owner:"Digital Team", status:"On track", progress:70, budget:"THB 12m", timeline:"Q2–Q4 2026", kpi:"Verified savings ≥8%", next_milestone:"First verified savings (M4)", key_issue:"—", risk:"Low", management_support_required:"Estate MOU approval", gate:"Gate 5: Scale-up decision", gate_date:"2026-10-15", created_at:D, updated_at:D },
  { id:"in3", opportunity_id:"op4", name:"Flexibility Aggregator — License & Portfolio", owner:"Strategy Office", status:"Delayed", progress:30, budget:"THB 8m", timeline:"Q3 2026–Q1 2027", kpi:"50 MW under contract", next_milestone:"20 MW LOIs (D90)", key_issue:"ERC settlement rules delayed to Q3", risk:"High", management_support_required:"Regulatory engagement at exec level", gate:"Gate 3: Business case", gate_date:"2026-09-20", created_at:D, updated_at:D },
  { id:"in4", opportunity_id:"op2", name:"Second-Life Battery — OEM Diligence", owner:"Innovation Team", status:"At risk", progress:20, budget:"THB 5m", timeline:"Q3 2026–Q1 2027", kpi:"OEM MOU signed", next_milestone:"OEM supply MOU (D60)", key_issue:"OEM legal review slow", risk:"Medium", management_support_required:"C-level intro to OEM regional head", gate:"Gate 3: Business case", gate_date:"2027-01-30", created_at:D, updated_at:D },
];

const DEFAULT_SETTINGS = {
  company_name:"Your Company PLC", business_description:"Diversified Thai enterprise across energy, infrastructure, and industrial services",
  strategic_priorities:"Energy transition · Recurring service revenue · AI-enabled businesses · Regional expansion",
  core_capabilities:"Energy assets & trading, large-scale project delivery, B2B relationships, balance sheet strength",
  target_sectors:"Energy, EV & mobility, healthcare & wellness, advanced technology",
  geographic_focus:"Thailand core; SEA expansion", investment_appetite:"THB 50–500m per initiative; larger for strategic JVs",
  risk_appetite:"Moderate — pilot-first, staged gates", ai_language:"en", output_style:"Consulting-style, concise, decision-oriented",
  weights:{A:1, F:1, R:1},
};

/* ---------------- Scoring logic ---------------- */
function computeScores(s = {}) {
  const g = (k) => clamp(Number(s[k]) || 3, 1, 5);
  const A = (g("strategic_fit")+g("market")+g("revenue")+g("advantage")+g("impact"))/5;
  const F = (g("feasibility")+g("capability")+g("investment")+g("speed")+g("partnership"))/5;
  const R = (g("risk")+g("regulatory"))/2;
  const total = SCORE_CRITERIA.reduce((a,[k]) => a+g(k), 0);
  const riskAdj = +(((A+F)/2) * (0.6 + 0.4*(R/5))).toFixed(2);
  let priority = "Monitor";
  if (A>=4 && F>=4) priority="Must do now";
  else if (A>=4 && F<4) priority="Strategic bet";
  else if (A<4 && F>=4) priority="Pilot candidate";
  else if (A>=3 || F>=3) priority="Study further";
  else priority="Stop";
  return { A:+A.toFixed(2), F:+F.toFixed(2), R:+R.toFixed(2), total, riskAdj, priority };
}

/* ---------------- AI layer: Gemini via backend proxy, structured mock fallback ---------------- */
async function callGemini(prompt, lang) {
  const res = await fetch("/api/ai-generate", {
    method:"POST", headers:{ "Content-Type":"application/json" },
    body: JSON.stringify({ prompt, lang }),
  });
  if (!res.ok) throw new Error("API " + res.status);
  const data = await res.json();
  return (data.text || "").trim();
}

function companyContext(st) {
  return `Company: ${st.company_name}\nBusiness: ${st.business_description}\nStrategic priorities: ${st.strategic_priorities}\nCore capabilities: ${st.core_capabilities}\nTarget sectors: ${st.target_sectors}\nGeography: ${st.geographic_focus}\nInvestment appetite: ${st.investment_appetite}\nRisk appetite: ${st.risk_appetite}\nOutput style: ${st.output_style}`;
}

const PROMPTS = {
  analyze: (sig, ctx) => `You are a senior corporate strategy analyst.\n\nAnalyze the following external signal and explain its strategic meaning for our company.\n\nSignal:\n${sig}\n\nCompany context:\n${ctx}\n\nPlease provide:\n1. Short summary\n2. Why it matters\n3. Strategic implication\n4. Potential business impact\n5. Opportunity angle\n6. Risk angle\n7. Urgency level from 1 to 5\n8. Confidence level from 1 to 5\n9. Recommended next action\n\nWrite in concise executive style.`,
  genOpp: (sig, ctx) => `You are a venture builder and strategic business designer.\n\nBased on the following signal, generate 3 business opportunity ideas.\n\nSignal:\n${sig}\n\nCompany context:\n${ctx}\n\nFor each opportunity, provide:\n1. Opportunity name\n2. Customer problem\n3. Proposed solution\n4. Target customer\n5. Revenue model\n6. Strategic fit\n7. Required capabilities\n8. Possible partners\n9. Key risks\n10. Validation questions\n11. Recommended next step\n\nMake the ideas practical, commercially meaningful, and suitable for corporate business development.`,
  buildBM: (opp, ctx) => `You are a business model strategist.\n\nCreate a business model for the following opportunity.\n\nOpportunity:\n${opp}\n\nCompany context:\n${ctx}\n\nProvide:\n1. Customer segment\n2. Customer pain point\n3. Value proposition\n4. Product or service concept\n5. Revenue model\n6. Pricing logic\n7. Cost structure\n8. Key partners\n9. Key resources\n10. Key activities\n11. Go-to-market approach\n12. Competitive advantage\n13. Regulatory considerations\n14. Investment requirement\n15. Expected benefit\n16. Key assumptions\n17. Validation plan\n\nWrite in structured, executive-ready format.`,
  genPlan: (opp, bm, ctx) => `You are a strategic planning consultant.\n\nCreate an implementation plan for this business opportunity.\n\nOpportunity:\n${opp}\n\nBusiness model:\n${bm}\n\nCompany context:\n${ctx}\n\nCreate:\n1. Strategic objective\n2. Key workstreams\n3. 30-day plan\n4. 90-day plan\n5. 6-month plan\n6. 1-year plan\n7. 3-year ambition\n8. Milestones\n9. KPI\n10. Budget logic\n11. Required resources\n12. Key risks\n13. Mitigation plan\n14. Decision gates\n15. Management support required\n\nMake the plan practical, clear, and ready for executive discussion.`,
  challenge: (opp, bm) => `You are a critical strategy advisor.\n\nChallenge the following business opportunity and identify weaknesses before management decision.\n\nOpportunity:\n${opp}\n\nBusiness model:\n${bm}\n\nPlease provide:\n1. Weak assumptions\n2. Missing data\n3. Commercial risks\n4. Operational risks\n5. Regulatory risks\n6. Financial risks\n7. Capability gaps\n8. Competitive threats\n9. Validation questions\n10. Recommendation: proceed, revise, study further, or stop\n\nBe direct, practical, and constructive.`,
  genBrief: (opp, bm, plan, ctx) => `You are an executive strategy advisor.\n\nCreate a one-page executive brief from the following opportunity and business model.\n\nOpportunity:\n${opp}\n\nBusiness model:\n${bm}\n\nStrategic plan:\n${plan}\n\nCompany context:\n${ctx}\n\nUse this format:\n\nTitle:\nDate:\nExecutive Summary:\nWhat Happened:\nWhy It Matters:\nStrategic Implication:\nOpportunity:\nBusiness Model:\nFinancial Logic:\nRisks:\nRecommendation:\nDecision Required:\nNext Steps:\n\nWrite in concise, board-ready, consulting-style language.`,
  translate: (text) => `Translate the following strategic content into Thai. Keep it concise and executive-ready. Preserve structure and numbering.\n\n${text}`,
  rewrite: (text) => `Rewrite the following content for a board-level executive audience: shorter, sharper, decision-oriented, consulting style. Preserve the key facts.\n\n${text}`,
  pitch: (opp, bm) => `Create a 10-slide pitch deck outline for this opportunity. For each slide give a title and 2-3 bullet points.\n\nOpportunity:\n${opp}\n\nBusiness model:\n${bm}`,
};

/* Structured mock generation — used when API is unavailable so the app always demos */
function mockAI(kind, name, lang) {
  const th = lang === "th";
  const H = (en, t) => (th ? t : en);
  const blocks = {
    analyze: [
      [H("1. Short summary","1. สรุปย่อ"), H(`${name} represents a structural market shift relevant to our strategic priorities.`, `${name} สะท้อนการเปลี่ยนแปลงเชิงโครงสร้างของตลาดที่เกี่ยวข้องกับลำดับความสำคัญเชิงกลยุทธ์ของเรา`)],
      [H("2. Why it matters","2. ทำไมจึงสำคัญ"), H("It opens a time-bound window where early movers can lock partnerships and regulatory position.","เปิดหน้าต่างโอกาสที่มีจำกัดด้านเวลา ผู้เริ่มก่อนสามารถล็อกพันธมิตรและตำแหน่งเชิงกำกับดูแลได้")],
      [H("3. Strategic implication","3. นัยยะเชิงกลยุทธ์"), H("Aligns with our energy-transition and recurring-revenue agenda; inaction cedes ground to utilities and new entrants.","สอดคล้องกับวาระการเปลี่ยนผ่านพลังงานและรายได้ประจำของเรา หากไม่ดำเนินการจะเสียพื้นที่ให้คู่แข่ง")],
      [H("4. Potential business impact","4. ผลกระทบทางธุรกิจ"), H("New B2B service revenue with platform economics; supports ESG positioning.","รายได้บริการ B2B ใหม่ในรูปแบบแพลตฟอร์ม และเสริมภาพลักษณ์ ESG")],
      [H("5. Opportunity angle","5. มุมโอกาส"), H("Service platform, JV with technology owner, or staged strategic investment.","แพลตฟอร์มบริการ, การร่วมทุนกับเจ้าของเทคโนโลยี หรือการลงทุนเชิงกลยุทธ์แบบขั้นบันได")],
      [H("6. Risk angle","6. มุมความเสี่ยง"), H("Competitive entry by incumbents; regulatory timing; capability gaps.","การเข้ามาของผู้เล่นรายใหญ่ จังหวะด้านกฎระเบียบ และช่องว่างด้านขีดความสามารถ")],
      [H("7. Urgency level","7. ระดับความเร่งด่วน"), "4 / 5"],
      [H("8. Confidence level","8. ระดับความเชื่อมั่น"), "4 / 5"],
      [H("9. Recommended next action","9. ขั้นตอนถัดไปที่แนะนำ"), H("Convert to opportunity; assign owner; run a 90-day validation sprint.","แปลงเป็นโอกาสทางธุรกิจ กำหนดผู้รับผิดชอบ และทำ validation sprint 90 วัน")],
    ],
    genOpp: [
      [H(`Opportunity A — ${name} Service Platform`,`โอกาส A — แพลตฟอร์มบริการจาก ${name}`), H("Problem: customers lack integrated solution. Solution: bundled platform + service. Revenue: subscription. Next step: 2 anchor pilots.","ปัญหา: ลูกค้าขาดโซลูชันครบวงจร · ทางออก: แพลตฟอร์ม+บริการ · รายได้: subscription · ถัดไป: นำร่อง 2 ราย")],
      [H("Opportunity B — Partnership / JV entry","โอกาส B — เข้าตลาดผ่านพันธมิตร / JV"), H("Problem: capability gap for solo entry. Solution: JV with technology owner. Revenue: revenue sharing. Next step: shortlist 3 partners.","ปัญหา: ช่องว่างขีดความสามารถ · ทางออก: JV กับเจ้าของเทคโนโลยี · รายได้: revenue sharing · ถัดไป: คัดพันธมิตร 3 ราย")],
      [H("Opportunity C — Staged strategic investment","โอกาส C — การลงทุนเชิงกลยุทธ์แบบขั้นบันได"), H("Problem: technology maturity uncertain. Solution: minority stake + pilot rights. Revenue: licensing upside. Next step: diligence sprint.","ปัญหา: เทคโนโลยียังไม่สุก · ทางออก: ถือหุ้นส่วนน้อย + สิทธินำร่อง · รายได้: licensing · ถัดไป: ทำ diligence")],
    ],
    buildBM: [
      [H("Customer segment","กลุ่มลูกค้า"), H("B2B mid-large enterprises in target sectors","องค์กร B2B ขนาดกลาง-ใหญ่ในเซกเตอร์เป้าหมาย")],
      [H("Pain point","จุดเจ็บปวด"), H("High cost, no internal capability, capex aversion","ต้นทุนสูง ขาดขีดความสามารถภายใน ไม่อยากลงทุน capex")],
      [H("Value proposition","คุณค่าที่นำเสนอ"), H("Measurable savings / new revenue with zero-capex onboarding","ผลประหยัดที่วัดได้ / รายได้ใหม่ โดยไม่ต้องลงทุนล่วงหน้า")],
      [H("Product / service","สินค้า / บริการ"), H("Platform + managed service bundle","แพลตฟอร์ม + บริการบริหารจัดการ")],
      [H("Revenue model & pricing","โมเดลรายได้และราคา"), H("Subscription + performance share; tiered by size","Subscription + ส่วนแบ่งผลงาน แบ่งตามขนาดลูกค้า")],
      [H("Cost structure","โครงสร้างต้นทุน"), H("Platform build, delivery team, partner fees","พัฒนาแพลตฟอร์ม ทีมส่งมอบ ค่าพันธมิตร")],
      [H("Key partners / resources / activities","พันธมิตร / ทรัพยากร / กิจกรรมหลัก"), H("Technology OEM, domain engineers, pilot delivery and M&V","OEM เทคโนโลยี วิศวกรเฉพาะทาง การส่งมอบนำร่องและการตรวจวัดผล")],
      [H("Go-to-market","กลยุทธ์เข้าสู่ตลาด"), H("Anchor pilots → association channel → estate bundling","นำร่องกับลูกค้าหลัก → ช่องทางสมาคม → ขายพ่วงนิคม")],
      [H("Investment & expected benefit","การลงทุนและผลตอบแทน"), H("THB 40–120m staged; recurring revenue by year 3","THB 40–120 ล้าน แบบขั้นบันได รายได้ประจำภายในปีที่ 3")],
      [H("Key assumptions & validation plan","สมมติฐานหลักและแผนพิสูจน์"), H("Provable value ≥ target; validate with 2-3 pilots in 6 months","คุณค่าพิสูจน์ได้ตามเป้า ทดสอบด้วยนำร่อง 2-3 รายใน 6 เดือน")],
    ],
    genPlan: [
      [H("Strategic objective","วัตถุประสงค์เชิงกลยุทธ์"), H(`Establish a defensible position in ${name} within 24 months.`,`สร้างตำแหน่งที่แข็งแรงใน ${name} ภายใน 24 เดือน`)],
      [H("30 days","30 วัน"), H("Assign owner, sign pilot LOIs, form core team","กำหนดเจ้าของงาน เซ็น LOI นำร่อง ตั้งทีมหลัก")],
      [H("90 days","90 วัน"), H("Pilots live, MVP ready, baseline measured","นำร่องเริ่มจริง MVP พร้อม วัด baseline")],
      [H("6 months","6 เดือน"), H("Verified results, pricing locked, Gate 4 decision","ผลตรวจวัดยืนยัน ล็อกราคา ตัดสินใจ Gate 4")],
      [H("1 year","1 ปี"), H("Commercial launch, first recurring revenue","เปิดตัวเชิงพาณิชย์ รายได้ประจำก้อนแรก")],
      [H("3 years","3 ปี"), H("Scale to market leadership position; regional study","ขยายสู่ผู้นำตลาด ศึกษาขยายภูมิภาค")],
      [H("KPI","KPI"), H("Customers live · Verified value · Recurring revenue · Gate pass rate","ลูกค้าใช้งานจริง · มูลค่าที่พิสูจน์ได้ · รายได้ประจำ · อัตราผ่านเกต")],
      [H("Risks & mitigation","ความเสี่ยงและการรับมือ"), H("Competitive entry → exclusivity; delivery risk → staged budget with kill criteria","คู่แข่งเข้าตลาด → ล็อก exclusivity; ความเสี่ยงส่งมอบ → งบขั้นบันไดพร้อมเกณฑ์หยุด")],
      [H("Decision gates","เกตการตัดสินใจ"), H("G2 concept (M2) · G3 business case (M5) · G4 pilot approval (M6) · G5 scale (M12)","G2 แนวคิด (ด.2) · G3 business case (ด.5) · G4 อนุมัตินำร่อง (ด.6) · G5 ขยายผล (ด.12)")],
      [H("Management support required","การสนับสนุนจากผู้บริหาร"), H("Budget authority, partner introductions, regulatory engagement","อำนาจงบประมาณ การแนะนำพันธมิตร การประสานหน่วยงานกำกับ")],
    ],
    challenge: [
      [H("Weak assumptions","สมมติฐานที่อ่อน"), H("Adoption pace, willingness to pay, and provable value are asserted, not evidenced.","อัตราการยอมรับ ความยอมจ่าย และมูลค่าที่พิสูจน์ได้ ยังเป็นข้อสมมติ ไม่ใช่หลักฐาน")],
      [H("Missing data","ข้อมูลที่ขาด"), H("Competitor pricing, customer acquisition cost, regulatory timeline confirmation.","ราคาคู่แข่ง ต้นทุนหาลูกค้า และกำหนดเวลากฎระเบียบที่ยืนยันแล้ว")],
      [H("Commercial / operational risks","ความเสี่ยงเชิงพาณิชย์ / ปฏิบัติการ"), H("Long sales cycles; delivery capability gap at scale.","วงจรขายยาว ช่องว่างขีดความสามารถส่งมอบเมื่อขยาย")],
      [H("Regulatory / financial risks","ความเสี่ยงกฎระเบียบ / การเงิน"), H("Rules unfinalized; payback sensitive to churn assumptions.","กฎยังไม่นิ่ง ระยะคืนทุนอ่อนไหวต่อ churn")],
      [H("Capability gaps","ช่องว่างขีดความสามารถ"), H("Software product management and specialized talent.","การบริหารผลิตภัณฑ์ซอฟต์แวร์และบุคลากรเฉพาะทาง")],
      [H("Validation questions","คำถามพิสูจน์"), H("Will 2 anchor customers sign paid pilots in 60 days? Is value ≥ target verifiable by third party?","ลูกค้าหลัก 2 รายจะเซ็นนำร่องแบบจ่ายเงินใน 60 วันหรือไม่? มูลค่าตรวจสอบโดยบุคคลที่สามได้หรือไม่?")],
      [H("Recommendation","ข้อเสนอแนะ"), H("REVISE then proceed: tighten kill criteria, cap pilot budget, re-test pricing before Gate 3.","ปรับปรุงแล้วเดินหน้า: กำหนดเกณฑ์หยุดให้ชัด จำกัดงบนำร่อง ทดสอบราคาใหม่ก่อน Gate 3")],
    ],
    genBrief: [
      ["Title", name],
      [H("Date","วันที่"), today()],
      [H("Executive Summary","สรุปผู้บริหาร"), H(`${name} addresses a structural market shift aligned with our strategy. Recommend a staged pilot with clear kill criteria before scale commitment.`,`${name} ตอบโจทย์การเปลี่ยนแปลงเชิงโครงสร้างที่สอดคล้องกับกลยุทธ์ของเรา เสนอให้นำร่องแบบขั้นบันไดพร้อมเกณฑ์หยุดที่ชัดเจนก่อนขยายผล`)],
      [H("What Happened","เกิดอะไรขึ้น"), H("External signals confirm accelerating demand and an open regulatory/partnership window.","สัญญาณภายนอกยืนยันอุปสงค์เร่งตัวและหน้าต่างพันธมิตร/กฎระเบียบที่เปิดอยู่")],
      [H("Why It Matters","ทำไมจึงสำคัญ"), H("The buyer decision window is time-bound; early movers lock the customer relationship.","หน้าต่างการตัดสินใจของลูกค้ามีจำกัด ผู้เริ่มก่อนจะล็อกความสัมพันธ์ลูกค้า")],
      [H("Strategic Implication","นัยยะเชิงกลยุทธ์"), H("Builds recurring revenue on top of existing capabilities; inaction cedes position.","สร้างรายได้ประจำบนขีดความสามารถเดิม การไม่ทำคือการเสียตำแหน่ง")],
      [H("Opportunity & Business Model","โอกาสและโมเดลธุรกิจ"), H("Platform + service, subscription plus performance share, zero-capex onboarding.","แพลตฟอร์ม+บริการ รายได้ subscription บวกส่วนแบ่งผลงาน ลูกค้าไม่ต้องลงทุนล่วงหน้า")],
      [H("Financial Logic","ตรรกะทางการเงิน"), H("Staged budget; pilot phase small with defined kill criteria; recurring revenue by year 3.","งบขั้นบันได นำร่องวงเงินเล็กพร้อมเกณฑ์หยุด รายได้ประจำภายในปีที่ 3")],
      [H("Risks","ความเสี่ยง"), H("Competitive entry, delivery capability, regulatory timing.","การแข่งขัน ขีดความสามารถส่งมอบ จังหวะกฎระเบียบ")],
      [H("Recommendation","ข้อเสนอแนะ"), H("Approve pilot budget now; scale decision at Gate 4.","อนุมัติงบนำร่องทันที ตัดสินใจขยายที่ Gate 4")],
      [H("Decision Required","การตัดสินใจที่ต้องการ"), H("Pilot budget approval and owner assignment.","อนุมัติงบนำร่องและแต่งตั้งผู้รับผิดชอบ")],
      [H("Next Steps","ขั้นตอนถัดไป"), H("1) Sign pilots in 30 days. 2) Verified results by month 6. 3) Gate 4 review.","1) เซ็นนำร่องใน 30 วัน 2) ผลยืนยันภายในเดือนที่ 6 3) ทบทวน Gate 4")],
    ],
    pitch: [
      [H("Slide 1 — The Shift","สไลด์ 1 — การเปลี่ยนแปลง"), H("Market signal, size, and timing","สัญญาณตลาด ขนาด และจังหวะเวลา")],
      [H("Slide 2 — The Problem","สไลด์ 2 — ปัญหา"), H("Customer pain quantified","ปัญหาลูกค้าเชิงตัวเลข")],
      [H("Slide 3 — Our Solution","สไลด์ 3 — โซลูชันของเรา"), H("Platform + service concept","แนวคิดแพลตฟอร์ม + บริการ")],
      [H("Slide 4 — Why Us","สไลด์ 4 — ทำไมต้องเรา"), H("Capability and relationship advantages","ความได้เปรียบด้านขีดความสามารถและความสัมพันธ์")],
      [H("Slide 5 — Business Model","สไลด์ 5 — โมเดลธุรกิจ"), H("Revenue, pricing, unit economics","รายได้ ราคา และ unit economics")],
      [H("Slide 6 — Market & Competition","สไลด์ 6 — ตลาดและคู่แข่ง"), H("TAM/SAM and landscape","ขนาดตลาดและภูมิทัศน์การแข่งขัน")],
      [H("Slide 7 — Roadmap","สไลด์ 7 — แผนงาน"), H("30/90/180 days to 3 years with gates","30/90/180 วันถึง 3 ปี พร้อมเกต")],
      [H("Slide 8 — Financials","สไลด์ 8 — การเงิน"), H("Investment, revenue ramp, payback","การลงทุน การเติบโตรายได้ ระยะคืนทุน")],
      [H("Slide 9 — Risks & Mitigation","สไลด์ 9 — ความเสี่ยงและการรับมือ"), H("Top risks with kill criteria","ความเสี่ยงหลักพร้อมเกณฑ์หยุด")],
      [H("Slide 10 — The Ask","สไลด์ 10 — ข้อเสนอ"), H("Decision required and next steps","การตัดสินใจที่ต้องการและขั้นตอนถัดไป")],
    ],
  };
  const rows = blocks[kind] || blocks.analyze;
  return rows.map(([h,b]) => `${h}\n${b}`).join("\n\n");
}

async function runAI(kind, prompt, name, lang) {
  try {
    const out = await callGemini(prompt, lang);
    if (out) return { text: out, mode: "live" };
    throw new Error("empty");
  } catch (e) {
    return { text: mockAI(kind, name, lang), mode: "template" };
  }
}

/* ---------------- UI atoms ---------------- */
const statusColor = (s) => ({
  New:C.cyan, Reviewed:C.blue, Converted:C.green, Monitoring:C.amber, Archived:C.faint,
  Idea:C.faint, "Under study":C.cyan, Validation:C.blue, Pilot:C.amber, "Business case":C.blue,
  Approved:C.green, "On hold":C.amber, Rejected:C.red,
  "Not started":C.faint, "On track":C.green, "At risk":C.amber, Delayed:C.red, Completed:C.blue, Stopped:C.faint,
  "Must do now":C.green, "Strategic bet":C.cyan, "Pilot candidate":C.blue, "Study further":C.amber, Monitor:C.faint, Stop:C.red,
}[s] || C.dim);

const Pill = ({ label, color }) => (
  <span style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"2px 10px", borderRadius:999,
    fontSize:11, fontWeight:600, letterSpacing:".02em", color: color||statusColor(label),
    background:(color||statusColor(label))+"1A", border:`1px solid ${(color||statusColor(label))}55` }}>
    <span style={{ width:6, height:6, borderRadius:99, background: color||statusColor(label) }} />{label}
  </span>
);

const Card = ({ children, style, onClick }) => (
  <div onClick={onClick} style={{ background:C.panel, border:`1px solid ${C.line}`, borderRadius:14,
    padding:16, cursor:onClick?"pointer":"default", transition:"border-color .15s, transform .15s", ...style }}
    onMouseEnter={e=>{ if(onClick){ e.currentTarget.style.borderColor=C.blue+"88"; }}}
    onMouseLeave={e=>{ if(onClick){ e.currentTarget.style.borderColor=C.line; }}}>
    {children}
  </div>
);

const SectionTitle = ({ children, right }) => (
  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", margin:"4px 0 12px" }}>
    <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:13, fontWeight:600, letterSpacing:".14em",
      textTransform:"uppercase", color:C.dim }}>{children}</div>
    {right}
  </div>
);

const Btn = ({ children, onClick, kind="ghost", small, disabled, style }) => {
  const base = { border:"none", borderRadius:9, cursor:disabled?"not-allowed":"pointer", fontWeight:600,
    fontFamily:"inherit", fontSize: small?12:13, padding: small?"6px 12px":"9px 16px", opacity:disabled?.5:1,
    transition:"filter .15s", display:"inline-flex", alignItems:"center", gap:6 };
  const kinds = {
    primary:{ background:`linear-gradient(120deg, ${C.blue}, #1E5FD0)`, color:"#fff" },
    cyan:{ background:C.cyan+"22", color:C.cyan, border:`1px solid ${C.cyan}55` },
    ghost:{ background:C.panel2, color:C.ink, border:`1px solid ${C.line}` },
    danger:{ background:C.red+"22", color:C.red, border:`1px solid ${C.red}55` },
    green:{ background:C.green+"22", color:C.green, border:`1px solid ${C.green}55` },
  };
  return <button disabled={disabled} onClick={onClick} style={{ ...base, ...kinds[kind], ...style }}
    onMouseEnter={e=>e.currentTarget.style.filter="brightness(1.15)"}
    onMouseLeave={e=>e.currentTarget.style.filter="none"}>{children}</button>;
};

const Field = ({ label, value, onChange, area, options, placeholder }) => (
  <label style={{ display:"block", marginBottom:10 }}>
    <div style={{ fontSize:11, fontWeight:600, letterSpacing:".08em", textTransform:"uppercase", color:C.faint, marginBottom:4 }}>{label}</div>
    {options ? (
      <select value={value||""} onChange={e=>onChange(e.target.value)} style={inputStyle}>
        {options.map(o=><option key={o} value={o}>{o}</option>)}
      </select>
    ) : area ? (
      <textarea value={value||""} placeholder={placeholder} onChange={e=>onChange(e.target.value)} rows={area===true?3:area} style={{ ...inputStyle, resize:"vertical" }} />
    ) : (
      <input value={value||""} placeholder={placeholder} onChange={e=>onChange(e.target.value)} style={inputStyle} />
    )}
  </label>
);
const inputStyle = { width:"100%", boxSizing:"border-box", background:C.bg, border:`1px solid ${C.line}`,
  borderRadius:9, padding:"9px 12px", color:C.ink, fontSize:13, fontFamily:"inherit", outline:"none" };

const Modal = ({ title, onClose, children, wide }) => (
  <div style={{ position:"fixed", inset:0, background:"#02050Ecc", backdropFilter:"blur(4px)", zIndex:100,
    display:"flex", alignItems:"flex-start", justifyContent:"center", overflowY:"auto", padding:"5vh 16px" }}
    onClick={onClose}>
    <div onClick={e=>e.stopPropagation()} style={{ background:C.panel, border:`1px solid ${C.line}`,
      borderRadius:16, width:"100%", maxWidth:wide?860:560, padding:22, boxShadow:"0 30px 80px #000a" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:17, fontWeight:600 }}>{title}</div>
        <Btn small onClick={onClose}>✕</Btn>
      </div>
      {children}
    </div>
  </div>
);

const Empty = ({ text }) => (
  <div style={{ padding:"40px 20px", textAlign:"center", color:C.faint, border:`1px dashed ${C.line}`, borderRadius:14 }}>
    <div style={{ fontSize:28, marginBottom:8 }}>◌</div>{text}
  </div>
);

const Spinner = ({ label }) => (
  <div style={{ display:"flex", alignItems:"center", gap:10, color:C.cyan, fontSize:13, padding:"10px 0" }}>
    <div style={{ width:14, height:14, border:`2px solid ${C.cyan}44`, borderTopColor:C.cyan, borderRadius:99, animation:"spin 0.8s linear infinite" }} />
    {label}
  </div>
);

const Bar = ({ value, max=100, color=C.blue, h=6 }) => (
  <div style={{ background:C.line, borderRadius:99, height:h, overflow:"hidden" }}>
    <div style={{ width:`${clamp(100*value/max,0,100)}%`, height:"100%", borderRadius:99,
      background:`linear-gradient(90deg, ${color}, ${color}bb)`, transition:"width .4s" }} />
  </div>
);

const KPI = ({ label, value, color=C.cyan, sub }) => (
  <Card style={{ padding:"14px 16px", minWidth:0 }}>
    <div style={{ fontSize:11, fontWeight:600, letterSpacing:".08em", textTransform:"uppercase", color:C.faint, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{label}</div>
    <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:28, fontWeight:700, color, lineHeight:1.3 }}>{value}</div>
    {sub && <div style={{ fontSize:11, color:C.dim }}>{sub}</div>}
  </Card>
);

/* ---------------- Signature element: Opportunity Radar (SVG) ---------------- */
function RadarMap({ opps, onSelect, size=380 }) {
  const cx=size/2, cy=size/2, rMax=size/2-24;
  const rings = [ ["Near-term",0.32], ["Medium-term",0.58], ["Long-term",0.82], ["Watchlist",1.0] ];
  const ringR = Object.fromEntries(rings.map(([h,f])=>[h, rMax*f]));
  const groups = {};
  opps.forEach(o=>{ (groups[o.horizon]=groups[o.horizon]||[]).push(o); });
  const blips=[];
  Object.entries(groups).forEach(([h, list])=>{
    list.forEach((o,i)=>{
      const a = (-90 + (360/(list.length+1))*(i+1) + (h==="Medium-term"?30:h==="Long-term"?60:h==="Watchlist"?15:0)) * Math.PI/180;
      const r = (ringR[h]||rMax) - rMax*0.12;
      blips.push({ o, x:cx+r*Math.cos(a), y:cy+r*Math.sin(a) });
    });
  });
  return (
    <svg viewBox={`0 0 ${size} ${size}`} style={{ width:"100%", maxWidth:size, display:"block", margin:"0 auto" }}>
      <defs>
        <radialGradient id="radbg" cx="50%" cy="50%">
          <stop offset="0%" stopColor={C.blue} stopOpacity="0.16" />
          <stop offset="100%" stopColor={C.blue} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={rMax} fill="url(#radbg)" />
      {rings.map(([h,f])=>(
        <g key={h}>
          <circle cx={cx} cy={cy} r={rMax*f} fill="none" stroke={C.line} strokeDasharray={h==="Watchlist"?"4 5":"none"} />
          <text x={cx+6} y={cy-rMax*f+13} fill={C.faint} fontSize="9" fontFamily="'Space Grotesk',sans-serif" letterSpacing="1.5">{h.toUpperCase()}</text>
        </g>
      ))}
      {[0,45,90,135].map(d=>(
        <line key={d} x1={cx-rMax*Math.cos(d*Math.PI/180)} y1={cy-rMax*Math.sin(d*Math.PI/180)}
          x2={cx+rMax*Math.cos(d*Math.PI/180)} y2={cy+rMax*Math.sin(d*Math.PI/180)} stroke={C.line} strokeOpacity="0.5" />
      ))}
      <g style={{ transformOrigin:`${cx}px ${cy}px`, animation:"sweep 7s linear infinite" }}>
        <path d={`M ${cx} ${cy} L ${cx} ${cy-rMax} A ${rMax} ${rMax} 0 0 1 ${cx+rMax*0.5} ${cy-rMax*0.866} Z`} fill={C.cyan} opacity="0.10" />
        <line x1={cx} y1={cy} x2={cx} y2={cy-rMax} stroke={C.cyan} strokeOpacity="0.55" />
      </g>
      {blips.map(({o,x,y})=>(
        <g key={o.id} onClick={()=>onSelect && onSelect(o)} style={{ cursor:"pointer" }}>
          <circle cx={x} cy={y} r={11} fill={statusColor(o.priority_level)} opacity="0.18">
            <animate attributeName="r" values="9;13;9" dur="2.6s" repeatCount="indefinite" />
          </circle>
          <circle cx={x} cy={y} r={5} fill={statusColor(o.priority_level)} stroke={C.bg} strokeWidth="1.5" />
          <text x={x} y={y-11} textAnchor="middle" fill={C.ink} fontSize="9" fontWeight="600">
            {o.name.length>26 ? o.name.slice(0,24)+"…" : o.name}
          </text>
        </g>
      ))}
      <circle cx={cx} cy={cy} r={3} fill={C.cyan} />
    </svg>
  );
}

/* ---------------- Heatmap (category × urgency) ---------------- */
function Heatmap({ signals }) {
  const cats = CATEGORIES.filter(c=>signals.some(s=>s.category===c));
  return (
    <div style={{ display:"grid", gap:4 }}>
      {cats.map(cat=>{
        const rows = signals.filter(s=>s.category===cat);
        return (
          <div key={cat} style={{ display:"grid", gridTemplateColumns:"minmax(120px,1.4fr) repeat(5, 1fr)", gap:4, alignItems:"center" }}>
            <div style={{ fontSize:11, color:C.dim, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{cat}</div>
            {[1,2,3,4,5].map(u=>{
              const n = rows.filter(s=>s.urgency_level===u).length;
              const col = u>=4?C.red:u===3?C.amber:C.cyan;
              return <div key={u} title={`${cat} · urgency ${u}: ${n}`} style={{ height:20, borderRadius:5,
                background: n? col + (n>1?"AA":"55") : C.panel2, border:`1px solid ${C.line}`,
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700,
                color: n? "#fff":C.faint }}>{n||""}</div>;
            })}
          </div>
        );
      })}
      <div style={{ display:"grid", gridTemplateColumns:"minmax(120px,1.4fr) repeat(5, 1fr)", gap:4, marginTop:2 }}>
        <div style={{ fontSize:10, color:C.faint }}>urgency →</div>
        {[1,2,3,4,5].map(u=><div key={u} style={{ fontSize:10, color:C.faint, textAlign:"center" }}>{u}</div>)}
      </div>
    </div>
  );
}

/* ---------------- 2×2 Priority Matrix ---------------- */
function Matrix({ opps, onSelect }) {
  const W=520, H=380, pad=46;
  const px = v => pad + (clamp(v,1,5)-1)/4*(W-2*pad);
  const py = v => H-pad - (clamp(v,1,5)-1)/4*(H-2*pad);
  const quad = [
    { x:W*0.75, y:H*0.22, label:"PRIORITY", col:C.green },
    { x:W*0.28, y:H*0.22, label:"STRATEGIC BET", col:C.cyan },
    { x:W*0.75, y:H*0.82, label:"OPPORTUNISTIC", col:C.amber },
    { x:W*0.28, y:H*0.82, label:"DEPRIORITIZE", col:C.faint },
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width:"100%", display:"block" }}>
      <rect x={px(3)} y={pad} width={W-pad-px(3)} height={py(3)-pad} fill={C.green} opacity="0.05" />
      <rect x={pad} y={pad} width={px(3)-pad} height={py(3)-pad} fill={C.cyan} opacity="0.05" />
      {quad.map(q=><text key={q.label} x={q.x} y={q.y} textAnchor="middle" fill={q.col} opacity="0.8" fontSize="11" fontWeight="700" letterSpacing="2" fontFamily="'Space Grotesk',sans-serif">{q.label}</text>)}
      <line x1={pad} y1={py(3)} x2={W-pad} y2={py(3)} stroke={C.line} strokeDasharray="4 4" />
      <line x1={px(3)} y1={pad} x2={px(3)} y2={H-pad} stroke={C.line} strokeDasharray="4 4" />
      <line x1={pad} y1={H-pad} x2={W-pad} y2={H-pad} stroke={C.line} />
      <line x1={pad} y1={pad} x2={pad} y2={H-pad} stroke={C.line} />
      <text x={W/2} y={H-12} textAnchor="middle" fill={C.dim} fontSize="11">Feasibility →</text>
      <text x={14} y={H/2} textAnchor="middle" fill={C.dim} fontSize="11" transform={`rotate(-90 14 ${H/2})`}>Attractiveness →</text>
      {opps.map(o=>{
        const sc = computeScores(o.scores);
        return (
          <g key={o.id} onClick={()=>onSelect && onSelect(o)} style={{ cursor:"pointer" }}>
            <circle cx={px(sc.F)} cy={py(sc.A)} r={9+sc.riskAdj} fill={statusColor(sc.priority)} opacity="0.22" />
            <circle cx={px(sc.F)} cy={py(sc.A)} r={5} fill={statusColor(sc.priority)} stroke={C.bg} strokeWidth="1.5" />
            <text x={px(sc.F)} y={py(sc.A)-13} textAnchor="middle" fill={C.ink} fontSize="10" fontWeight="600">
              {o.name.length>24?o.name.slice(0,22)+"…":o.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------- AI output panel ---------------- */
function AIPanel({ title, busy, result, mode, onChange, onSave, onCopy, t }) {
  const [copied, setCopied] = useState(false);
  if (!busy && !result) return null;
  return (
    <Card style={{ marginTop:14, borderColor:C.cyan+"55", background:`linear-gradient(180deg, ${C.cyan}0D, transparent 120px), ${C.panel}` }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8, flexWrap:"wrap", gap:8 }}>
        <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, color:C.cyan, fontSize:13, letterSpacing:".08em", textTransform:"uppercase" }}>⟡ {title}</div>
        {result && <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <Pill label={mode==="live"?"Claude live":"Template mode"} color={mode==="live"?C.green:C.amber} />
          <Btn small onClick={()=>{ navigator.clipboard && navigator.clipboard.writeText(result); setCopied(true); setTimeout(()=>setCopied(false),1500); }}>{copied?t.copied:t.copy}</Btn>
          {onSave && <Btn small kind="cyan" onClick={onSave}>{t.save} → Library</Btn>}
        </div>}
      </div>
      {busy ? <Spinner label={t.generating} /> :
        <textarea value={result} onChange={e=>onChange(e.target.value)} rows={Math.min(22, Math.max(8, result.split("\n").length+1))}
          style={{ ...inputStyle, background:C.bg+"cc", lineHeight:1.55, fontSize:13 }} />}
    </Card>
  );
}

/* ================= PAGES ================= */

/* ---------------- Dashboard ---------------- */
function Dashboard({ db, t, nav }) {
  const { signals, opps, briefs, initiatives, agents } = db;
  const newToday = signals.filter(s=>s.created_at===today() && s.status==="New").length;
  const hi = signals.filter(s=>s.signal_score>=75).length;
  const pilots = opps.filter(o=>computeScores(o.scores).priority==="Pilot candidate" || o.status==="Pilot").length;
  const bets = opps.filter(o=>computeScores(o.scores).priority==="Strategic bet").length;
  const delayed = initiatives.filter(i=>i.status==="Delayed"||i.status==="At risk").length;
  const topSignals = [...signals].filter(s=>s.status!=="Archived").sort((a,b)=>b.signal_score-a.signal_score).slice(0,5);
  const topOpps = [...opps].sort((a,b)=>computeScores(b.scores).riskAdj - computeScores(a.scores).riskAdj).slice(0,4);
  const gates = [...initiatives].sort((a,b)=>a.gate_date.localeCompare(b.gate_date)).slice(0,4);
  const pipeline = OPP_STATUSES.map(s=>[s, opps.filter(o=>o.status===s).length]).filter(([,n])=>n>0);

  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(140px,1fr))", gap:10, marginBottom:18 }}>
        <KPI label={t.totalSignals} value={signals.length} />
        <KPI label={t.newSignalsToday} value={newToday} color={C.blue} />
        <KPI label={t.highImpact} value={hi} color={C.amber} />
        <KPI label={t.oppsCreated} value={opps.length} color={C.green} />
        <KPI label={t.pilotCandidates} value={pilots} color={C.blue} />
        <KPI label={t.strategicBets} value={bets} color={C.cyan} />
        <KPI label={t.delayed} value={delayed} color={delayed?C.red:C.green} />
        <KPI label={t.briefsGenerated} value={briefs.length} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(320px,1fr))", gap:14 }}>
        <Card>
          <SectionTitle right={<Btn small onClick={()=>nav("signals")}>{t.signals} →</Btn>}>{t.topSignals}</SectionTitle>
          {topSignals.map(s=>(
            <div key={s.id} onClick={()=>nav("signalDetail", s.id)} style={{ display:"flex", gap:10, alignItems:"center",
              padding:"9px 8px", borderRadius:9, cursor:"pointer", borderBottom:`1px solid ${C.line}` }}
              onMouseEnter={e=>e.currentTarget.style.background=C.panel2} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:15, minWidth:34, textAlign:"center",
                color: s.signal_score>=75?C.amber:C.cyan }}>{s.signal_score}</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{s.title}</div>
                <div style={{ fontSize:11, color:C.faint }}>{s.category} · {s.source_name}</div>
              </div>
              <Pill label={s.status} />
            </div>
          ))}
        </Card>

        <Card>
          <SectionTitle right={<Btn small onClick={()=>nav("radar")}>{t.radar} →</Btn>}>{t.highPriorityOpps}</SectionTitle>
          {topOpps.map(o=>{
            const sc = computeScores(o.scores);
            return (
              <div key={o.id} onClick={()=>nav("radar", o.id)} style={{ padding:"9px 8px", borderRadius:9, cursor:"pointer", borderBottom:`1px solid ${C.line}` }}
                onMouseEnter={e=>e.currentTarget.style.background=C.panel2} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <div style={{ display:"flex", justifyContent:"space-between", gap:8, alignItems:"center" }}>
                  <div style={{ fontSize:13, fontWeight:600 }}>{o.name}</div>
                  <Pill label={sc.priority} />
                </div>
                <div style={{ display:"flex", gap:14, marginTop:5, fontSize:11, color:C.dim }}>
                  <span>A {sc.A}</span><span>F {sc.F}</span><span>Risk-adj <b style={{color:C.cyan}}>{sc.riskAdj}</b></span>
                  <span style={{ marginLeft:"auto" }}>{o.owner}</span>
                </div>
              </div>
            );
          })}
          <div style={{ marginTop:12 }}>
            <SectionTitle>{t.pipeline}</SectionTitle>
            {pipeline.map(([s,n])=>(
              <div key={s} style={{ display:"grid", gridTemplateColumns:"110px 1fr 22px", gap:8, alignItems:"center", marginBottom:6 }}>
                <div style={{ fontSize:11, color:C.dim }}>{s}</div>
                <Bar value={n} max={Math.max(...pipeline.map(p=>p[1]))} color={statusColor(s)} />
                <div style={{ fontSize:11, color:C.ink, textAlign:"right" }}>{n}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle>{t.heatmap}</SectionTitle>
          <Heatmap signals={signals.filter(s=>s.status!=="Archived")} />
        </Card>

        <Card>
          <SectionTitle right={<Btn small onClick={()=>nav("radar")}>Open radar →</Btn>}>Opportunity radar</SectionTitle>
          <RadarMap opps={opps} size={340} onSelect={(o)=>nav("radar", o.id)} />
        </Card>

        <Card>
          <SectionTitle>{t.alerts}</SectionTitle>
          {[
            ...initiatives.filter(i=>i.status==="Delayed"||i.status==="At risk").map(i=>({ icon:"▲", col: i.status==="Delayed"?C.red:C.amber, text:`${i.name}: ${i.key_issue!=="—"?i.key_issue:i.status}` })),
            ...signals.filter(s=>s.urgency_level>=4 && s.status==="New").map(s=>({ icon:"◆", col:C.cyan, text:`High-urgency signal: ${s.title}` })),
          ].slice(0,6).map((a,i)=>(
            <div key={i} style={{ display:"flex", gap:9, padding:"8px 0", borderBottom:`1px solid ${C.line}`, fontSize:12.5 }}>
              <span style={{ color:a.col }}>{a.icon}</span><span style={{ color:C.ink }}>{a.text}</span>
            </div>
          ))}
          <div style={{ marginTop:14 }}>
            <SectionTitle>{t.gates}</SectionTitle>
            {gates.map(g=>(
              <div key={g.id} style={{ display:"flex", justifyContent:"space-between", gap:8, padding:"7px 0", borderBottom:`1px solid ${C.line}`, fontSize:12 }}>
                <span style={{ color:C.dim }}>{g.gate}</span>
                <span style={{ color:C.ink, whiteSpace:"nowrap" }}>{g.gate_date}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle right={<Btn small onClick={()=>nav("agents")}>{t.agents} →</Btn>}>{t.agentStatus}</SectionTitle>
          {agents.slice(0,5).map(a=>(
            <div key={a.id} style={{ display:"flex", gap:10, alignItems:"center", padding:"7px 0", borderBottom:`1px solid ${C.line}` }}>
              <span style={{ fontSize:18 }}>{a.emoji}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:12.5, fontWeight:600 }}>{a.name} <span style={{ color:C.faint, fontWeight:400 }}>· {a.role}</span></div>
                <div style={{ fontSize:11, color:C.dim, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{a.current_task}</div>
              </div>
              <Pill label={a.status} color={C.cyan} />
            </div>
          ))}
          <div style={{ marginTop:12, display:"flex", gap:8 }}>
            <Btn small kind="primary" onClick={()=>nav("briefs")}>⚡ {t.genBrief}</Btn>
            <Btn small onClick={()=>nav("portfolio")}>{t.portfolioStatus} →</Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ---------------- Signals ---------------- */
const blankSignal = () => ({ id:uid(), title:"", source_name:"", source_url:"", published_date:today(),
  category:CATEGORIES[0], geography:"Thailand", sector:"", company:"", summary:"", key_facts:"",
  strategic_meaning:"", business_impact:"", opportunity_angle:"", risk_angle:"", confidence_level:3,
  signal_score:50, urgency_level:3, status:"New", tags:[], created_at:today(), updated_at:today() });

function SignalForm({ initial, onSave, onClose, t }) {
  const [f, setF] = useState(initial);
  const set = (k)=>(v)=>setF(p=>({ ...p, [k]:v }));
  return (
    <Modal title={initial.title? t.edit+": "+initial.title.slice(0,40) : t.addSignal} onClose={onClose} wide>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))", gap:"0 14px" }}>
        <div style={{ gridColumn:"1/-1" }}><Field label="Title" value={f.title} onChange={set("title")} /></div>
        <Field label="Source name" value={f.source_name} onChange={set("source_name")} />
        <Field label="Source URL" value={f.source_url} onChange={set("source_url")} placeholder="https://… (paste article link)" />
        <Field label="Published date" value={f.published_date} onChange={set("published_date")} />
        <Field label="Category" value={f.category} onChange={set("category")} options={CATEGORIES} />
        <Field label="Geography" value={f.geography} onChange={set("geography")} />
        <Field label="Sector" value={f.sector} onChange={set("sector")} />
        <Field label="Company involved" value={f.company} onChange={set("company")} />
        <Field label="Status" value={f.status} onChange={set("status")} options={SIGNAL_STATUSES} />
        <div style={{ gridColumn:"1/-1" }}><Field label="Short summary" value={f.summary} onChange={set("summary")} area /></div>
        <div style={{ gridColumn:"1/-1" }}><Field label="Key facts" value={f.key_facts} onChange={set("key_facts")} area /></div>
        <Field label="Strategic meaning" value={f.strategic_meaning} onChange={set("strategic_meaning")} area />
        <Field label="Business impact" value={f.business_impact} onChange={set("business_impact")} area />
        <Field label="Opportunity angle" value={f.opportunity_angle} onChange={set("opportunity_angle")} area />
        <Field label="Risk angle" value={f.risk_angle} onChange={set("risk_angle")} area />
        <Field label="Signal score (0–100)" value={f.signal_score} onChange={v=>set("signal_score")(clamp(+v||0,0,100))} />
        <Field label="Urgency (1–5)" value={f.urgency_level} onChange={v=>set("urgency_level")(clamp(+v||1,1,5))} />
        <Field label="Confidence (1–5)" value={f.confidence_level} onChange={v=>set("confidence_level")(clamp(+v||1,1,5))} />
        <Field label="Tags (comma separated)" value={Array.isArray(f.tags)?f.tags.join(", "):f.tags} onChange={v=>set("tags")(v.split(",").map(x=>x.trim()).filter(Boolean))} />
      </div>
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:6 }}>
        <Btn onClick={onClose}>{t.cancel}</Btn>
        <Btn kind="primary" disabled={!f.title} onClick={()=>onSave({ ...f, updated_at:today() })}>{t.save}</Btn>
      </div>
    </Modal>
  );
}

function SignalsPage({ db, setDb, t, nav, q }) {
  const [filterCat, setFilterCat] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [view, setView] = useState("table");
  const [editing, setEditing] = useState(null);
  const list = db.signals.filter(s =>
    (filterCat==="All"||s.category===filterCat) &&
    (filterStatus==="All"||s.status===filterStatus) &&
    (!q || (s.title+s.summary+s.category+(s.tags||[]).join(" ")).toLowerCase().includes(q.toLowerCase()))
  ).sort((a,b)=>b.signal_score-a.signal_score);

  const save = (sig) => {
    setDb(d=>({ ...d, signals: d.signals.some(x=>x.id===sig.id) ? d.signals.map(x=>x.id===sig.id?sig:x) : [sig, ...d.signals] }));
    setEditing(null);
  };

  return (
    <div>
      <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:14, alignItems:"center" }}>
        <select value={filterCat} onChange={e=>setFilterCat(e.target.value)} style={{ ...inputStyle, width:"auto" }}>
          <option>All</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}
        </select>
        <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} style={{ ...inputStyle, width:"auto" }}>
          <option>All</option>{SIGNAL_STATUSES.map(s=><option key={s}>{s}</option>)}
        </select>
        <div style={{ display:"flex", border:`1px solid ${C.line}`, borderRadius:9, overflow:"hidden" }}>
          {["table","cards"].map(v=><button key={v} onClick={()=>setView(v)} style={{ background:view===v?C.blue:C.panel2, color:view===v?"#fff":C.dim, border:"none", padding:"7px 14px", cursor:"pointer", fontSize:12, fontWeight:600 }}>{v}</button>)}
        </div>
        <div style={{ marginLeft:"auto" }}><Btn kind="primary" onClick={()=>setEditing(blankSignal())}>＋ {t.addSignal}</Btn></div>
      </div>

      {list.length===0 ? <Empty text={t.empty} /> :
      view==="table" ? (
        <Card style={{ padding:0, overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12.5, minWidth:760 }}>
            <thead><tr style={{ color:C.faint, textAlign:"left", fontSize:11, textTransform:"uppercase", letterSpacing:".07em" }}>
              {["Score","Signal","Category","Urgency","Confidence","Status","Source",""].map(h=><th key={h} style={{ padding:"11px 12px", borderBottom:`1px solid ${C.line}` }}>{h}</th>)}
            </tr></thead>
            <tbody>{list.map(s=>(
              <tr key={s.id} style={{ borderBottom:`1px solid ${C.line}`, cursor:"pointer" }}
                onMouseEnter={e=>e.currentTarget.style.background=C.panel2} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <td style={{ padding:"10px 12px", fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, color:s.signal_score>=75?C.amber:C.cyan }} onClick={()=>nav("signalDetail", s.id)}>{s.signal_score}</td>
                <td style={{ padding:"10px 12px", fontWeight:600, maxWidth:340 }} onClick={()=>nav("signalDetail", s.id)}>{s.title}</td>
                <td style={{ padding:"10px 12px", color:C.dim }} onClick={()=>nav("signalDetail", s.id)}>{s.category}</td>
                <td style={{ padding:"10px 12px" }} onClick={()=>nav("signalDetail", s.id)}><Bar value={s.urgency_level} max={5} color={s.urgency_level>=4?C.red:C.amber} /></td>
                <td style={{ padding:"10px 12px", color:C.dim }} onClick={()=>nav("signalDetail", s.id)}>{s.confidence_level}/5</td>
                <td style={{ padding:"10px 12px" }} onClick={()=>nav("signalDetail", s.id)}><Pill label={s.status} /></td>
                <td style={{ padding:"10px 12px" }}><a href={s.source_url} target="_blank" rel="noreferrer" style={{ color:C.blue, textDecoration:"none", fontSize:12 }}>{s.source_name} ↗</a></td>
                <td style={{ padding:"10px 12px" }}><Btn small onClick={()=>setEditing(s)}>{t.edit}</Btn></td>
              </tr>
            ))}</tbody>
          </table>
        </Card>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:12 }}>
          {list.map(s=>(
            <Card key={s.id} onClick={()=>nav("signalDetail", s.id)}>
              <div style={{ display:"flex", justifyContent:"space-between", gap:8, marginBottom:8 }}>
                <Pill label={s.status} />
                <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, color:s.signal_score>=75?C.amber:C.cyan }}>{s.signal_score}</span>
              </div>
              <div style={{ fontWeight:600, fontSize:14, marginBottom:6 }}>{s.title}</div>
              <div style={{ fontSize:12, color:C.dim, marginBottom:8 }}>{s.summary.slice(0,120)}…</div>
              <div style={{ fontSize:11, color:C.faint }}>{s.category} · {s.source_name} · {s.published_date}</div>
            </Card>
          ))}
        </div>
      )}
      {editing && <SignalForm initial={editing} onSave={save} onClose={()=>setEditing(null)} t={t} />}
    </div>
  );
}

/* ---------------- Signal Detail ---------------- */
function SignalDetail({ id, db, setDb, t, nav, lang }) {
  const s = db.signals.find(x=>x.id===id);
  const [busy, setBusy] = useState(false);
  const [aiTitle, setAiTitle] = useState("");
  const [aiOut, setAiOut] = useState("");
  const [aiMode, setAiMode] = useState("live");
  const [editing, setEditing] = useState(false);
  if (!s) return <Empty text="Signal not found" />;
  const ctx = companyContext(db.settings);
  const sigText = `${s.title}\nSummary: ${s.summary}\nKey facts: ${s.key_facts}\nCategory: ${s.category} · ${s.geography} · ${s.sector}`;

  const run = async (kind, title, prompt) => {
    setBusy(true); setAiTitle(title); setAiOut("");
    const r = await runAI(kind, prompt, s.title, lang);
    setAiOut(r.text); setAiMode(r.mode); setBusy(false);
    setDb(d=>({ ...d, logs:[{ id:uid(), at:new Date().toISOString(), text:`AI ${title} on signal: ${s.title}` }, ...d.logs] }));
  };

  const convert = () => {
    const opp = { id:uid(), signal_id:s.id, name: s.title.length>60? s.title.slice(0,57)+"…" : s.title,
      strategic_theme:s.category, customer_problem:"", solution_concept:s.opportunity_angle, target_customer:"",
      revenue_model:REVENUE_MODELS[0], market_potential:"", strategic_fit:s.strategic_meaning,
      required_capabilities:"", partners:"", risks:s.risk_angle, validation_questions:"", next_step:"Define validation sprint",
      owner:"Unassigned", status:"Idea", horizon:"Near-term", priority_level:"Study further",
      scores:{strategic_fit:3,market:3,revenue:3,feasibility:3,capability:3,investment:3,speed:3,risk:3,regulatory:3,partnership:3,advantage:3,impact:3},
      created_at:today(), updated_at:today() };
    setDb(d=>({ ...d, opps:[opp, ...d.opps],
      signals:d.signals.map(x=>x.id===s.id?{...x, status:"Converted", updated_at:today()}:x),
      logs:[{ id:uid(), at:new Date().toISOString(), text:`Converted signal → opportunity: ${opp.name}` }, ...d.logs] }));
    nav("radar", opp.id);
  };

  const InfoBlock = ({ label, value, color }) => value ? (
    <div style={{ marginBottom:12 }}>
      <div style={{ fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:".08em", color:color||C.faint, marginBottom:3 }}>{label}</div>
      <div style={{ fontSize:13.5, lineHeight:1.6, whiteSpace:"pre-wrap" }}>{value}</div>
    </div>
  ) : null;

  return (
    <div>
      <Btn small onClick={()=>nav("signals")}>← {t.signals}</Btn>
      <div style={{ display:"grid", gridTemplateColumns:"minmax(0,1.7fr) minmax(260px,1fr)", gap:14, marginTop:12 }} className="detail-grid">
        <div>
          <Card>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:10 }}>
              <Pill label={s.status} /><Pill label={s.category} color={C.blue} />
              <Pill label={`Urgency ${s.urgency_level}/5`} color={s.urgency_level>=4?C.red:C.amber} />
              <Pill label={`Confidence ${s.confidence_level}/5`} color={C.cyan} />
            </div>
            <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:21, margin:"4px 0 8px", lineHeight:1.35 }}>{s.title}</h2>
            <div style={{ fontSize:12, color:C.faint, marginBottom:14 }}>
              <a href={s.source_url} target="_blank" rel="noreferrer" style={{ color:C.blue, textDecoration:"none" }}>{s.source_name} ↗</a>
              {" · "}{s.published_date} · {s.geography} · {s.sector}{s.company && s.company!=="—" ? " · "+s.company : ""}
            </div>
            <InfoBlock label="Summary" value={s.summary} />
            <InfoBlock label="Key facts" value={s.key_facts} />
            <InfoBlock label="Why it matters / strategic meaning" value={s.strategic_meaning} color={C.cyan} />
            <InfoBlock label="Business impact" value={s.business_impact} />
            <InfoBlock label="Opportunity angle" value={s.opportunity_angle} color={C.green} />
            <InfoBlock label="Risk angle" value={s.risk_angle} color={C.red} />
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginTop:6 }}>
              {(s.tags||[]).map(tg=><span key={tg} style={{ fontSize:11, color:C.dim, background:C.panel2, border:`1px solid ${C.line}`, borderRadius:99, padding:"2px 10px" }}>#{tg}</span>)}
            </div>
          </Card>
          <AIPanel title={aiTitle} busy={busy} result={aiOut} mode={aiMode} onChange={setAiOut} t={t}
            onSave={()=>setDb(d=>({ ...d, knowledge:[{ id:uid(), type:"AI analysis", title:`${aiTitle}: ${s.title}`, content:aiOut, tags:[s.category], linked:s.id, date:today() }, ...d.knowledge] }))} />
        </div>

        <div>
          <Card>
            <SectionTitle>Signal score</SectionTitle>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:40, fontWeight:700, color:s.signal_score>=75?C.amber:C.cyan }}>{s.signal_score}</div>
            <Bar value={s.signal_score} color={s.signal_score>=75?C.amber:C.cyan} h={8} />
          </Card>
          <Card style={{ marginTop:12 }}>
            <SectionTitle>AI actions</SectionTitle>
            <div style={{ display:"grid", gap:8 }}>
              <Btn kind="cyan" disabled={busy} onClick={()=>run("analyze", t.analyze, PROMPTS.analyze(sigText, ctx))}>🔬 {t.analyze}</Btn>
              <Btn kind="cyan" disabled={busy} onClick={()=>run("genOpp", t.genOpp, PROMPTS.genOpp(sigText, ctx))}>💡 {t.genOpp}</Btn>
              <Btn kind="cyan" disabled={busy} onClick={()=>run("genBrief", t.genBrief, PROMPTS.genBrief(sigText, "(not built yet)", "(not built yet)", ctx))}>📄 {t.genBrief}</Btn>
              <Btn kind="cyan" disabled={busy} onClick={()=>run("pitch", "Pitch deck outline", PROMPTS.pitch(sigText, "(from signal)"))}>🎬 Pitch deck outline</Btn>
              <Btn kind="cyan" disabled={busy||!aiOut} onClick={()=>run("translate", t.translate, PROMPTS.translate(aiOut||sigText))}>🇹🇭 {t.translate}</Btn>
              <Btn kind="cyan" disabled={busy||!aiOut} onClick={()=>run("rewrite", "Rewrite for executive", PROMPTS.rewrite(aiOut))}>✒️ Rewrite for executive</Btn>
            </div>
          </Card>
          <Card style={{ marginTop:12 }}>
            <SectionTitle>Workflow</SectionTitle>
            <div style={{ display:"grid", gap:8 }}>
              <Btn kind="primary" onClick={convert} disabled={s.status==="Converted"}>→ {t.convert}</Btn>
              <Btn onClick={()=>setEditing(true)}>{t.edit}</Btn>
              <Btn kind="danger" onClick={()=>{ setDb(d=>({ ...d, signals:d.signals.map(x=>x.id===s.id?{...x,status:"Archived"}:x) })); nav("signals"); }}>{t.archive}</Btn>
            </div>
          </Card>
        </div>
      </div>
      {editing && <SignalForm initial={s} t={t} onClose={()=>setEditing(false)}
        onSave={(sig)=>{ setDb(d=>({ ...d, signals:d.signals.map(x=>x.id===sig.id?sig:x) })); setEditing(false); }} />}
    </div>
  );
}

/* ---------------- Opportunity Radar ---------------- */
function OppForm({ initial, onSave, onClose, t }) {
  const [f, setF] = useState(initial);
  const set = (k)=>(v)=>setF(p=>({ ...p, [k]:v }));
  const fields = [
    ["name","Opportunity name"],["strategic_theme","Strategic theme"],["customer_problem","Customer problem",1],
    ["solution_concept","Proposed solution",1],["target_customer","Target customer"],["market_potential","Market potential"],
    ["strategic_fit","Strategic fit",1],["required_capabilities","Required capabilities"],["partners","Possible partners"],
    ["risks","Key risks",1],["validation_questions","Validation questions",1],["next_step","Recommended next step"],["owner","Owner"],
  ];
  return (
    <Modal title={f.name||"New opportunity"} onClose={onClose} wide>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))", gap:"0 14px" }}>
        {fields.map(([k,l,a])=><div key={k} style={a?{gridColumn:"1/-1"}:{}}><Field label={l} value={f[k]} onChange={set(k)} area={!!a} /></div>)}
        <Field label="Revenue model" value={f.revenue_model} onChange={set("revenue_model")} options={REVENUE_MODELS} />
        <Field label="Status" value={f.status} onChange={set("status")} options={OPP_STATUSES} />
        <Field label="Radar horizon" value={f.horizon} onChange={set("horizon")} options={HORIZONS} />
      </div>
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:6 }}>
        <Btn onClick={onClose}>{t.cancel}</Btn>
        <Btn kind="primary" disabled={!f.name} onClick={()=>onSave({ ...f, updated_at:today() })}>{t.save}</Btn>
      </div>
    </Modal>
  );
}

function RadarPage({ db, setDb, t, nav, q, focusId, lang }) {
  const [view, setView] = useState(focusId ? "detail" : "cards");
  const [selId, setSelId] = useState(focusId || null);
  const [editing, setEditing] = useState(null);
  useEffect(()=>{ if(focusId){ setSelId(focusId); setView("detail"); } }, [focusId]);
  const opps = db.opps.filter(o=>!q || (o.name+o.strategic_theme+o.owner).toLowerCase().includes(q.toLowerCase()));
  const sel = db.opps.find(o=>o.id===selId);
  const save = (o)=>{ setDb(d=>({ ...d, opps: d.opps.some(x=>x.id===o.id)? d.opps.map(x=>x.id===o.id?o:x) : [o, ...d.opps] })); setEditing(null); };

  if (view==="detail" && sel) return <OppDetail opp={sel} db={db} setDb={setDb} t={t} nav={nav} lang={lang} back={()=>setView("cards")} />;

  return (
    <div>
      <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:14 }}>
        <div style={{ display:"flex", border:`1px solid ${C.line}`, borderRadius:9, overflow:"hidden" }}>
          {["cards","kanban","radar","table"].map(v=><button key={v} onClick={()=>setView(v)} style={{ background:view===v?C.blue:C.panel2, color:view===v?"#fff":C.dim, border:"none", padding:"7px 14px", cursor:"pointer", fontSize:12, fontWeight:600 }}>{v}</button>)}
        </div>
        <div style={{ marginLeft:"auto" }}>
          <Btn kind="primary" onClick={()=>setEditing({ id:uid(), signal_id:null, name:"", strategic_theme:"", customer_problem:"", solution_concept:"", target_customer:"", revenue_model:REVENUE_MODELS[0], market_potential:"", strategic_fit:"", required_capabilities:"", partners:"", risks:"", validation_questions:"", next_step:"", owner:"Unassigned", status:"Idea", horizon:"Near-term", priority_level:"Study further", scores:{strategic_fit:3,market:3,revenue:3,feasibility:3,capability:3,investment:3,speed:3,risk:3,regulatory:3,partnership:3,advantage:3,impact:3}, created_at:today(), updated_at:today() })}>＋ New opportunity</Btn>
        </div>
      </div>

      {opps.length===0 ? <Empty text={t.empty} /> :
      view==="radar" ? (
        <Card><RadarMap opps={opps} size={520} onSelect={o=>{ setSelId(o.id); setView("detail"); }} /></Card>
      ) : view==="kanban" ? (
        <div style={{ display:"flex", gap:10, overflowX:"auto", paddingBottom:8 }}>
          {OPP_STATUSES.map(st=>{
            const col = opps.filter(o=>o.status===st);
            return (
              <div key={st} style={{ minWidth:230, flex:"0 0 230px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8, padding:"0 4px" }}>
                  <Pill label={st} /><span style={{ fontSize:11, color:C.faint }}>{col.length}</span>
                </div>
                <div style={{ display:"grid", gap:8 }}>
                  {col.map(o=>(
                    <Card key={o.id} style={{ padding:12 }} onClick={()=>{ setSelId(o.id); setView("detail"); }}>
                      <div style={{ fontSize:13, fontWeight:600, marginBottom:6 }}>{o.name}</div>
                      <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:C.dim }}>
                        <span>{o.owner}</span><span style={{ color:C.cyan }}>{computeScores(o.scores).riskAdj}</span>
                      </div>
                    </Card>
                  ))}
                  {col.length===0 && <div style={{ fontSize:11, color:C.faint, textAlign:"center", padding:12, border:`1px dashed ${C.line}`, borderRadius:10 }}>—</div>}
                </div>
              </div>
            );
          })}
        </div>
      ) : view==="table" ? (
        <Card style={{ padding:0, overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12.5, minWidth:720 }}>
            <thead><tr style={{ color:C.faint, textAlign:"left", fontSize:11, textTransform:"uppercase" }}>
              {["Opportunity","Horizon","Status","Owner","A","F","Risk-adj","Priority"].map(h=><th key={h} style={{ padding:"11px 12px", borderBottom:`1px solid ${C.line}` }}>{h}</th>)}
            </tr></thead>
            <tbody>{opps.map(o=>{ const sc=computeScores(o.scores); return (
              <tr key={o.id} style={{ borderBottom:`1px solid ${C.line}`, cursor:"pointer" }} onClick={()=>{ setSelId(o.id); setView("detail"); }}
                onMouseEnter={e=>e.currentTarget.style.background=C.panel2} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <td style={{ padding:"10px 12px", fontWeight:600 }}>{o.name}</td>
                <td style={{ padding:"10px 12px", color:C.dim }}>{o.horizon}</td>
                <td style={{ padding:"10px 12px" }}><Pill label={o.status} /></td>
                <td style={{ padding:"10px 12px", color:C.dim }}>{o.owner}</td>
                <td style={{ padding:"10px 12px" }}>{sc.A}</td><td style={{ padding:"10px 12px" }}>{sc.F}</td>
                <td style={{ padding:"10px 12px", color:C.cyan, fontWeight:700 }}>{sc.riskAdj}</td>
                <td style={{ padding:"10px 12px" }}><Pill label={sc.priority} /></td>
              </tr> ); })}</tbody>
          </table>
        </Card>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))", gap:12 }}>
          {opps.map(o=>{ const sc=computeScores(o.scores); const sig=db.signals.find(s=>s.id===o.signal_id); return (
            <Card key={o.id} onClick={()=>{ setSelId(o.id); setView("detail"); }}>
              <div style={{ display:"flex", justifyContent:"space-between", gap:8, marginBottom:8 }}>
                <Pill label={o.status} /><Pill label={sc.priority} />
              </div>
              <div style={{ fontWeight:600, fontSize:14.5, marginBottom:5 }}>{o.name}</div>
              {sig && <div style={{ fontSize:11, color:C.faint, marginBottom:8 }}>⚡ from: {sig.title.slice(0,60)}…</div>}
              <div style={{ fontSize:12, color:C.dim, marginBottom:10 }}>{(o.solution_concept||"").slice(0,110)}…</div>
              <div style={{ display:"flex", gap:12, fontSize:11.5, color:C.dim, alignItems:"center" }}>
                <span>A <b style={{color:C.ink}}>{sc.A}</b></span><span>F <b style={{color:C.ink}}>{sc.F}</b></span>
                <span>Adj <b style={{color:C.cyan}}>{sc.riskAdj}</b></span>
                <span style={{ marginLeft:"auto" }}>{o.horizon}</span>
              </div>
            </Card> ); })}
        </div>
      )}
      {editing && <OppForm initial={editing} onSave={save} onClose={()=>setEditing(null)} t={t} />}
    </div>
  );
}

/* ---------------- Opportunity Detail (scoring + AI workflow hub) ---------------- */
function OppDetail({ opp, db, setDb, t, nav, lang, back }) {
  const [busy, setBusy] = useState(false);
  const [aiTitle, setAiTitle] = useState("");
  const [aiOut, setAiOut] = useState("");
  const [aiMode, setAiMode] = useState("live");
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState("overview");
  const ctx = companyContext(db.settings);
  const sc = computeScores(opp.scores);
  const bm = db.bms.find(b=>b.opportunity_id===opp.id);
  const plan = db.plans.find(p=>p.opportunity_id===opp.id);
  const oppText = `${opp.name}\nProblem: ${opp.customer_problem}\nSolution: ${opp.solution_concept}\nTarget: ${opp.target_customer}\nRevenue model: ${opp.revenue_model}\nMarket: ${opp.market_potential}\nFit: ${opp.strategic_fit}\nRisks: ${opp.risks}`;
  const bmText = bm ? `Value prop: ${bm.value_proposition}\nRevenue: ${bm.revenue_model} · ${bm.pricing_logic}\nInvestment: ${bm.investment_requirement}\nBenefit: ${bm.expected_benefit}` : "(no business model yet)";
  const planText = plan ? `Objective: ${plan.objective}\nTimeline: ${plan.timeline}\nBudget: ${plan.budget}` : "(no strategic plan yet)";

  const run = async (kind, title, prompt) => {
    setBusy(true); setAiTitle(title); setAiOut("");
    const r = await runAI(kind, prompt, opp.name, lang);
    setAiOut(r.text); setAiMode(r.mode); setBusy(false);
    setDb(d=>({ ...d, logs:[{ id:uid(), at:new Date().toISOString(), text:`AI ${title} on opportunity: ${opp.name}` }, ...d.logs] }));
  };
  const update = (patch) => setDb(d=>({ ...d, opps:d.opps.map(o=>o.id===opp.id?{...o, ...patch, updated_at:today()}:o) }));
  const setScore = (k,v) => update({ scores:{ ...opp.scores, [k]:clamp(+v,1,5) } });

  const makeBM = () => {
    if (bm) { nav("builder", bm.id); return; }
    const nb = { id:uid(), opportunity_id:opp.id, customer_segment:opp.target_customer, pain_point:opp.customer_problem,
      value_proposition:"", product_service:opp.solution_concept, revenue_model:opp.revenue_model, pricing_logic:"",
      cost_structure:"", key_partners:opp.partners, key_resources:"", key_activities:"", go_to_market:"",
      competitive_advantage:opp.strategic_fit, regulatory_considerations:"", investment_requirement:"", expected_benefit:"",
      assumptions:"", validation_plan:opp.validation_questions, created_at:today(), updated_at:today() };
    setDb(d=>({ ...d, bms:[nb, ...d.bms] })); nav("builder", nb.id);
  };
  const makePlan = () => {
    if (plan) { nav("plans", plan.id); return; }
    const np = { id:uid(), opportunity_id:opp.id, objective:"", workstreams:"", milestones:"", timeline:"", budget:"",
      resources:"", kpi:"", owner:opp.owner, dependencies:"", risks:opp.risks, mitigation:"", decision_gates:GATES[0], status:"Draft", created_at:today(), updated_at:today() };
    setDb(d=>({ ...d, plans:[np, ...d.plans] })); nav("plans", np.id);
  };
  const makeInitiative = () => {
    const ni = { id:uid(), opportunity_id:opp.id, name:opp.name, owner:opp.owner, status:"Not started", progress:0,
      budget:"TBD", timeline:"TBD", kpi:"", next_milestone:"Kickoff", key_issue:"—", risk:"Medium",
      management_support_required:"", gate:GATES[0], gate_date:today(), created_at:today(), updated_at:today() };
    setDb(d=>({ ...d, initiatives:[ni, ...d.initiatives], opps:d.opps.map(o=>o.id===opp.id?{...o,status:"Approved"}:o) }));
    nav("portfolio");
  };

  const Info = ({ label, value }) => value ? (
    <div style={{ marginBottom:11 }}>
      <div style={{ fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:".08em", color:C.faint, marginBottom:2 }}>{label}</div>
      <div style={{ fontSize:13.5, lineHeight:1.55, whiteSpace:"pre-wrap" }}>{value}</div>
    </div>
  ) : null;

  return (
    <div>
      <Btn small onClick={back}>← {t.radar}</Btn>
      <div style={{ display:"grid", gridTemplateColumns:"minmax(0,1.7fr) minmax(260px,1fr)", gap:14, marginTop:12 }} className="detail-grid">
        <div>
          <Card>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:10 }}>
              <Pill label={opp.status} /><Pill label={sc.priority} /><Pill label={opp.horizon} color={C.blue} />
            </div>
            <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:21, margin:"4px 0 12px" }}>{opp.name}</h2>
            <div style={{ display:"flex", gap:6, marginBottom:14, borderBottom:`1px solid ${C.line}` }}>
              {["overview","scoring"].map(tb=>(
                <button key={tb} onClick={()=>setTab(tb)} style={{ background:"none", border:"none", cursor:"pointer",
                  padding:"8px 14px", fontSize:13, fontWeight:600, color:tab===tb?C.cyan:C.dim,
                  borderBottom:tab===tb?`2px solid ${C.cyan}`:"2px solid transparent" }}>{tb}</button>
              ))}
            </div>
            {tab==="overview" ? (<>
              <Info label="Strategic theme" value={opp.strategic_theme} />
              <Info label="Customer problem" value={opp.customer_problem} />
              <Info label="Proposed solution" value={opp.solution_concept} />
              <Info label="Target customer" value={opp.target_customer} />
              <Info label="Revenue model" value={opp.revenue_model} />
              <Info label="Market potential" value={opp.market_potential} />
              <Info label="Strategic fit" value={opp.strategic_fit} />
              <Info label="Required capabilities" value={opp.required_capabilities} />
              <Info label="Possible partners" value={opp.partners} />
              <Info label="Key risks" value={opp.risks} />
              <Info label="Validation questions" value={opp.validation_questions} />
              <Info label="Recommended next step" value={opp.next_step} />
            </>) : (
              <div>
                {SCORE_CRITERIA.map(([k,label,grp])=>(
                  <div key={k} style={{ display:"grid", gridTemplateColumns:"minmax(150px,1fr) 130px 34px", gap:12, alignItems:"center", marginBottom:9 }}>
                    <div style={{ fontSize:12.5, color:C.dim }}>{label} <span style={{ color:grp==="A"?C.green:grp==="F"?C.blue:C.red, fontSize:10 }}>({grp})</span></div>
                    <input type="range" min={1} max={5} step={1} value={opp.scores[k]||3} onChange={e=>setScore(k, e.target.value)} style={{ accentColor:C.cyan }} />
                    <div style={{ fontWeight:700, color:C.cyan, textAlign:"center" }}>{opp.scores[k]||3}</div>
                  </div>
                ))}
                <div style={{ display:"flex", gap:16, marginTop:14, flexWrap:"wrap" }}>
                  {[["Attractiveness",sc.A,C.green],["Feasibility",sc.F,C.blue],["Risk factor",sc.R,C.red],["Total",sc.total,C.ink],["Risk-adjusted",sc.riskAdj,C.cyan]].map(([l,v,c])=>(
                    <div key={l}><div style={{ fontSize:10.5, color:C.faint, textTransform:"uppercase" }}>{l}</div>
                      <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:700, color:c }}>{v}</div></div>
                  ))}
                  <div style={{ marginLeft:"auto", alignSelf:"center" }}><Pill label={sc.priority} /></div>
                </div>
              </div>
            )}
          </Card>
          <AIPanel title={aiTitle} busy={busy} result={aiOut} mode={aiMode} onChange={setAiOut} t={t}
            onSave={()=>setDb(d=>({ ...d, knowledge:[{ id:uid(), type:"AI output", title:`${aiTitle}: ${opp.name}`, content:aiOut, tags:[opp.strategic_theme], linked:opp.id, date:today() }, ...d.knowledge] }))} />
        </div>

        <div>
          <Card>
            <SectionTitle>Workflow: Sense → Pitch</SectionTitle>
            <div style={{ display:"grid", gap:8 }}>
              <Btn kind="primary" onClick={makeBM}>{bm?"Open business model →":"1 · "+t.buildBM}</Btn>
              <Btn kind={"ghost"} onClick={()=>setTab("scoring")}>2 · {t.score}</Btn>
              <Btn kind="primary" onClick={makePlan}>{plan?"Open strategic plan →":"3 · "+t.genPlan}</Btn>
              <Btn kind="green" onClick={makeInitiative}>4 · Approve → track as initiative</Btn>
            </div>
          </Card>
          <Card style={{ marginTop:12 }}>
            <SectionTitle>AI actions</SectionTitle>
            <div style={{ display:"grid", gap:8 }}>
              <Btn kind="cyan" disabled={busy} onClick={()=>run("buildBM", t.buildBM, PROMPTS.buildBM(oppText, ctx))}>🧱 {t.buildBM} (AI)</Btn>
              <Btn kind="cyan" disabled={busy} onClick={()=>run("genPlan", t.genPlan, PROMPTS.genPlan(oppText, bmText, ctx))}>🗺️ {t.genPlan} (AI)</Btn>
              <Btn kind="cyan" disabled={busy} onClick={()=>run("challenge", t.challenge, PROMPTS.challenge(oppText, bmText))}>⚔️ {t.challenge}</Btn>
              <Btn kind="cyan" disabled={busy} onClick={()=>run("genBrief", t.genBrief, PROMPTS.genBrief(oppText, bmText, planText, ctx))}>📄 {t.genBrief}</Btn>
              <Btn kind="cyan" disabled={busy} onClick={()=>run("pitch", "Pitch deck outline", PROMPTS.pitch(oppText, bmText))}>🎬 Pitch deck outline</Btn>
              <Btn kind="cyan" disabled={busy||!aiOut} onClick={()=>run("translate", t.translate, PROMPTS.translate(aiOut))}>🇹🇭 {t.translate}</Btn>
            </div>
          </Card>
          <Card style={{ marginTop:12 }}>
            <SectionTitle>Meta</SectionTitle>
            <Field label="Owner" value={opp.owner} onChange={v=>update({ owner:v })} />
            <Field label="Status" value={opp.status} onChange={v=>update({ status:v })} options={OPP_STATUSES} />
            <Field label="Horizon" value={opp.horizon} onChange={v=>update({ horizon:v })} options={HORIZONS} />
            <Btn small onClick={()=>setEditing(true)}>{t.edit} details</Btn>
          </Card>
        </div>
      </div>
      {editing && <OppForm initial={opp} t={t} onClose={()=>setEditing(false)}
        onSave={(o)=>{ setDb(d=>({ ...d, opps:d.opps.map(x=>x.id===o.id?o:x) })); setEditing(false); }} />}
    </div>
  );
}

/* ---------------- Business Model Builder (canvas) ---------------- */
function BuilderPage({ db, setDb, t, nav, focusId, lang }) {
  const [selId, setSelId] = useState(focusId || (db.bms[0] && db.bms[0].id));
  useEffect(()=>{ if(focusId) setSelId(focusId); }, [focusId]);
  const bm = db.bms.find(b=>b.id===selId);
  const [busy, setBusy] = useState(false);
  const [aiOut, setAiOut] = useState(""); const [aiMode, setAiMode] = useState("live");
  if (!db.bms.length) return <Empty text="No business models yet — open an opportunity and click Build business model." />;
  const opp = bm && db.opps.find(o=>o.id===bm.opportunity_id);
  const upd = (k)=>(v)=>setDb(d=>({ ...d, bms:d.bms.map(b=>b.id===bm.id?{...b,[k]:v,updated_at:today()}:b) }));
  const canvas = [
    ["Customer", C.blue, [["customer_segment","Customer segment"],["pain_point","Customer pain point"]]],
    ["Value proposition", C.cyan, [["value_proposition","Value proposition"],["product_service","Product / service concept"]]],
    ["Revenue", C.green, [["revenue_model","Revenue model"],["pricing_logic","Pricing logic"]]],
    ["Partners & resources", C.amber, [["key_partners","Key partners"],["key_resources","Key resources"],["key_activities","Key activities"]]],
    ["Cost & investment", C.red, [["cost_structure","Cost structure"],["investment_requirement","Investment requirement"]]],
    ["Go-to-market", C.blue, [["go_to_market","Go-to-market approach"],["competitive_advantage","Competitive advantage"]]],
    ["Regulatory & benefit", C.cyan, [["regulatory_considerations","Regulatory considerations"],["expected_benefit","Expected benefit"]]],
    ["Validation", C.green, [["assumptions","Key assumptions"],["validation_plan","Validation plan"]]],
  ];
  return (
    <div>
      <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:14, flexWrap:"wrap" }}>
        <select value={selId||""} onChange={e=>setSelId(e.target.value)} style={{ ...inputStyle, width:"auto", maxWidth:380 }}>
          {db.bms.map(b=>{ const o=db.opps.find(x=>x.id===b.opportunity_id); return <option key={b.id} value={b.id}>{o?o.name:"(unlinked model)"}</option>; })}
        </select>
        {opp && <Pill label={opp.status} />}
        <div style={{ marginLeft:"auto", display:"flex", gap:8 }}>
          <Btn kind="cyan" disabled={busy} onClick={async ()=>{ setBusy(true); setAiOut("");
            const r = await runAI("buildBM", PROMPTS.buildBM(opp?opp.name+"\n"+opp.solution_concept:"", companyContext(db.settings)), opp?opp.name:"", lang);
            setAiOut(r.text); setAiMode(r.mode); setBusy(false); }}>⟡ AI draft full model</Btn>
          {opp && <Btn onClick={()=>nav("radar", opp.id)}>Open opportunity →</Btn>}
        </div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:12 }}>
        {canvas.map(([title, col, fields])=>(
          <Card key={title} style={{ borderTop:`3px solid ${col}` }}>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:12, fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", color:col, marginBottom:10 }}>{title}</div>
            {fields.map(([k,l])=> k==="revenue_model"
              ? <Field key={k} label={l} value={bm[k]} onChange={upd(k)} options={REVENUE_MODELS} />
              : <Field key={k} label={l} value={bm[k]} onChange={upd(k)} area={2} />)}
          </Card>
        ))}
      </div>
      <AIPanel title="AI business model draft" busy={busy} result={aiOut} mode={aiMode} onChange={setAiOut} t={t}
        onSave={()=>setDb(d=>({ ...d, knowledge:[{ id:uid(), type:"Business model", title:`AI BM draft: ${opp?opp.name:""}`, content:aiOut, tags:["business model"], linked:bm.id, date:today() }, ...d.knowledge] }))} />
    </div>
  );
}

/* ---------------- Strategic Plans ---------------- */
function PlansPage({ db, setDb, t, nav, focusId, lang }) {
  const [selId, setSelId] = useState(focusId || (db.plans[0] && db.plans[0].id));
  useEffect(()=>{ if(focusId) setSelId(focusId); }, [focusId]);
  const plan = db.plans.find(p=>p.id===selId);
  const [busy, setBusy] = useState(false);
  const [aiOut, setAiOut] = useState(""); const [aiMode, setAiMode] = useState("live");
  if (!db.plans.length) return <Empty text="No strategic plans yet — open an opportunity and click Generate strategic plan." />;
  const opp = plan && db.opps.find(o=>o.id===plan.opportunity_id);
  const upd = (k)=>(v)=>setDb(d=>({ ...d, plans:d.plans.map(p=>p.id===plan.id?{...p,[k]:v,updated_at:today()}:p) }));
  const fields = [
    ["objective","Strategic objective",2],["workstreams","Workstreams",2],["milestones","Milestones",3],
    ["timeline","Timeline (30d / 90d / 6m / 1y / 3y)",3],["budget","Budget estimate",2],["resources","Required resources",2],
    ["kpi","KPI",2],["owner","Owner",0],["dependencies","Dependencies",2],["risks","Risks",2],
    ["mitigation","Mitigation plan",2],["decision_gates","Decision gates",2],
  ];
  return (
    <div>
      <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:14, flexWrap:"wrap" }}>
        <select value={selId||""} onChange={e=>setSelId(e.target.value)} style={{ ...inputStyle, width:"auto", maxWidth:380 }}>
          {db.plans.map(p=>{ const o=db.opps.find(x=>x.id===p.opportunity_id); return <option key={p.id} value={p.id}>{o?o.name:"(plan)"}</option>; })}
        </select>
        <Pill label={plan.status||"Draft"} color={plan.status==="Active"?C.green:C.amber} />
        <div style={{ marginLeft:"auto", display:"flex", gap:8 }}>
          <Btn kind="cyan" disabled={busy} onClick={async ()=>{ setBusy(true); setAiOut("");
            const r = await runAI("genPlan", PROMPTS.genPlan(opp?opp.name:"", "(see model)", companyContext(db.settings)), opp?opp.name:"", lang);
            setAiOut(r.text); setAiMode(r.mode); setBusy(false); }}>⟡ AI draft plan</Btn>
          {opp && <Btn onClick={()=>nav("radar", opp.id)}>Open opportunity →</Btn>}
        </div>
      </div>
      <Card>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:"0 16px" }}>
          {fields.map(([k,l,a])=><div key={k} style={a>=2?{gridColumn:"1/-1"}:{}}><Field label={l} value={plan[k]} onChange={upd(k)} area={a||false} /></div>)}
        </div>
        <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginTop:6 }}>
          {["30 days","90 days","6 months","1 year","3 years"].map((p,i)=>(
            <div key={p} style={{ flex:1, minWidth:100, textAlign:"center", padding:"10px 6px", background:C.panel2, borderRadius:10, border:`1px solid ${C.line}` }}>
              <div style={{ fontSize:10, color:C.faint, textTransform:"uppercase", letterSpacing:".08em" }}>Phase {i+1}</div>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, color:C.cyan }}>{p}</div>
            </div>
          ))}
        </div>
      </Card>
      <AIPanel title="AI strategic plan draft" busy={busy} result={aiOut} mode={aiMode} onChange={setAiOut} t={t}
        onSave={()=>setDb(d=>({ ...d, knowledge:[{ id:uid(), type:"Strategic plan", title:`AI plan draft: ${opp?opp.name:""}`, content:aiOut, tags:["plan"], linked:plan.id, date:today() }, ...d.knowledge] }))} />
    </div>
  );
}

/* ---------------- Prioritization ---------------- */
function PriorityPage({ db, setDb, t, nav }) {
  const [selId, setSelId] = useState(null);
  const opps = db.opps;
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))", gap:14 }}>
      <Card>
        <SectionTitle>Attractiveness × Feasibility</SectionTitle>
        <Matrix opps={opps} onSelect={o=>setSelId(o.id)} />
        <div style={{ fontSize:11, color:C.faint, marginTop:6 }}>Blip size = risk-adjusted score · click a blip to inspect</div>
      </Card>
      <Card style={{ padding:0, overflowX:"auto" }}>
        <div style={{ padding:"16px 16px 0" }}><SectionTitle>Scoring table</SectionTitle></div>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12.5, minWidth:520 }}>
          <thead><tr style={{ color:C.faint, textAlign:"left", fontSize:11, textTransform:"uppercase" }}>
            {["Opportunity","A","F","R","Total","Risk-adj","Priority"].map(h=><th key={h} style={{ padding:"9px 12px", borderBottom:`1px solid ${C.line}` }}>{h}</th>)}
          </tr></thead>
          <tbody>{[...opps].map(o=>({o, sc:computeScores(o.scores)})).sort((a,b)=>b.sc.riskAdj-a.sc.riskAdj).map(({o,sc})=>(
            <tr key={o.id} style={{ borderBottom:`1px solid ${C.line}`, cursor:"pointer", background:selId===o.id?C.panel2:"transparent" }}
              onClick={()=>nav("radar", o.id)}>
              <td style={{ padding:"10px 12px", fontWeight:600, maxWidth:220 }}>{o.name}</td>
              <td style={{ padding:"10px 12px", color:C.green }}>{sc.A}</td>
              <td style={{ padding:"10px 12px", color:C.blue }}>{sc.F}</td>
              <td style={{ padding:"10px 12px", color:C.red }}>{sc.R}</td>
              <td style={{ padding:"10px 12px" }}>{sc.total}/60</td>
              <td style={{ padding:"10px 12px", color:C.cyan, fontWeight:700 }}>{sc.riskAdj}</td>
              <td style={{ padding:"10px 12px" }}><Pill label={sc.priority} /></td>
            </tr>
          ))}</tbody>
        </table>
        <div style={{ padding:14, fontSize:12, color:C.dim, lineHeight:1.7 }}>
          <b style={{ color:C.ink }}>Recommendation logic:</b> High A + High F → Priority ("Must do now") · High A + Low F → Strategic bet · Low A + High F → Opportunistic ("Pilot candidate") · Low A + Low F → Deprioritize. Risk-adjusted score discounts by risk & regulatory complexity.
        </div>
      </Card>
    </div>
  );
}

/* ---------------- Executive Briefs ---------------- */
const BRIEF_SECTIONS = [["title","Title"],["executive_summary","Executive Summary"],["what_happened","What Happened"],
  ["why_it_matters","Why It Matters"],["strategic_implication","Strategic Implication"],["opportunity","Opportunity"],
  ["business_model","Business Model"],["financial_logic","Financial Logic"],["risks","Risks"],
  ["recommendation","Recommendation"],["decision_required","Decision Required"],["next_steps","Next Steps"]];

function briefToText(b) {
  return BRIEF_SECTIONS.map(([k,l])=>`${l}:\n${b[k]||""}`).join("\n\n") + `\n\nDate: ${b.created_at} · Language: ${b.language==="th"?"Thai":"English"}`;
}

function BriefsPage({ db, setDb, t, lang }) {
  const [selId, setSelId] = useState(db.briefs[0] && db.briefs[0].id);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [genOpp, setGenOpp] = useState(db.opps[0] && db.opps[0].id);
  const [genLang, setGenLang] = useState(lang);
  const [mode, setMode] = useState("live");
  const brief = db.briefs.find(b=>b.id===selId);
  const upd = (k)=>(v)=>setDb(d=>({ ...d, briefs:d.briefs.map(b=>b.id===brief.id?{...b,[k]:v,updated_at:today()}:b) }));

  const generate = async () => {
    const opp = db.opps.find(o=>o.id===genOpp); if (!opp) return;
    const bm = db.bms.find(b=>b.opportunity_id===opp.id);
    const plan = db.plans.find(p=>p.opportunity_id===opp.id);
    setBusy(true);
    const prompt = PROMPTS.genBrief(
      `${opp.name}\n${opp.customer_problem}\n${opp.solution_concept}\nMarket: ${opp.market_potential}`,
      bm?`${bm.value_proposition}\n${bm.revenue_model} · ${bm.pricing_logic}\nInvestment: ${bm.investment_requirement}`:"(none)",
      plan?`${plan.objective}\n${plan.timeline}\nBudget: ${plan.budget}`:"(none)",
      companyContext(db.settings));
    const r = await runAI("genBrief", prompt, opp.name, genLang);
    // parse into sections when possible; otherwise put full text in executive_summary
    const nb = { id:uid(), opportunity_id:opp.id, language:genLang, created_at:today(), updated_at:today() };
    BRIEF_SECTIONS.forEach(([k])=>nb[k]="");
    nb.title = `${opp.name} — Executive Brief`;
    let matched = 0;
    BRIEF_SECTIONS.forEach(([k,l])=>{
      const re = new RegExp(l.replace(/ /g,"\\s+") + "\\s*:\\s*([\\s\\S]*?)(?=\\n\\s*(?:" + BRIEF_SECTIONS.map(s=>s[1].replace(/ /g,"\\s+")).join("|") + ")\\s*:|$)", "i");
      const m = r.text.match(re);
      if (m && m[1].trim()) { nb[k] = m[1].trim(); matched++; }
    });
    if (matched < 4) nb.executive_summary = r.text;
    setDb(d=>({ ...d, briefs:[nb, ...d.briefs], logs:[{ id:uid(), at:new Date().toISOString(), text:`Generated executive brief: ${nb.title}` }, ...d.logs] }));
    setSelId(nb.id); setMode(r.mode); setBusy(false);
  };

  return (
    <div>
      <Card style={{ marginBottom:14, display:"flex", gap:10, alignItems:"center", flexWrap:"wrap" }}>
        <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, color:C.cyan }}>⟡ One-click brief</div>
        <select value={genOpp||""} onChange={e=>setGenOpp(e.target.value)} style={{ ...inputStyle, width:"auto", maxWidth:320 }}>
          {db.opps.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
        <div style={{ display:"flex", border:`1px solid ${C.line}`, borderRadius:9, overflow:"hidden" }}>
          {[["en","EN"],["th","ไทย"]].map(([v,l])=><button key={v} onClick={()=>setGenLang(v)} style={{ background:genLang===v?C.blue:C.panel2, color:genLang===v?"#fff":C.dim, border:"none", padding:"7px 14px", cursor:"pointer", fontSize:12, fontWeight:600 }}>{l}</button>)}
        </div>
        <Btn kind="primary" disabled={busy||!genOpp} onClick={generate}>{busy?t.loading:"Generate brief"}</Btn>
        {busy && <Spinner label={t.generating} />}
        {!busy && brief && <Pill label={mode==="live"?"Claude live":"Template mode"} color={mode==="live"?C.green:C.amber} />}
      </Card>

      <div style={{ display:"grid", gridTemplateColumns:"minmax(220px,0.8fr) minmax(0,2fr)", gap:14 }} className="detail-grid">
        <div style={{ display:"grid", gap:8, alignContent:"start" }}>
          {db.briefs.map(b=>(
            <Card key={b.id} style={{ padding:12, borderColor:selId===b.id?C.cyan+"77":C.line }} onClick={()=>setSelId(b.id)}>
              <div style={{ fontSize:12.5, fontWeight:600, marginBottom:4 }}>{b.title}</div>
              <div style={{ fontSize:11, color:C.faint }}>{b.created_at} · {b.language==="th"?"ไทย":"EN"}</div>
            </Card>
          ))}
          {!db.briefs.length && <Empty text={t.empty} />}
        </div>
        {brief ? (
          <Card>
            <div style={{ display:"flex", gap:8, justifyContent:"flex-end", marginBottom:10, flexWrap:"wrap" }}>
              <Btn small onClick={()=>{ navigator.clipboard && navigator.clipboard.writeText(briefToText(brief)); setCopied(true); setTimeout(()=>setCopied(false),1500); }}>{copied?t.copied:t.copy}</Btn>
              <Btn small onClick={()=>{ const w=window.open("","_blank"); if(w){ w.document.write(`<pre style="font-family:Georgia,serif;white-space:pre-wrap;max-width:720px;margin:40px auto;line-height:1.7">${briefToText(brief).replace(/</g,"&lt;")}</pre>`); w.document.close(); w.print(); } }}>Export / Print</Btn>
              <Btn small kind="danger" onClick={()=>{ setDb(d=>({ ...d, briefs:d.briefs.filter(x=>x.id!==brief.id) })); setSelId(db.briefs.find(x=>x.id!==brief.id)?.id||null); }}>Delete</Btn>
            </div>
            {BRIEF_SECTIONS.map(([k,l])=>(
              <div key={k} style={{ marginBottom:10 }}>
                <div style={{ fontSize:11, fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", color:C.cyan, marginBottom:3 }}>{l}</div>
                <textarea value={brief[k]||""} onChange={e=>upd(k)(e.target.value)}
                  rows={k==="title"?1:Math.max(2, Math.ceil((brief[k]||"").length/110))}
                  style={{ ...inputStyle, background:"transparent", border:"1px solid transparent", lineHeight:1.6, fontSize:13.5, resize:"vertical" }}
                  onFocus={e=>e.target.style.borderColor=C.line} onBlur={e=>e.target.style.borderColor="transparent"} />
              </div>
            ))}
          </Card>
        ) : <Empty text={t.empty} />}
      </div>
    </div>
  );
}

/* ---------------- Agent Room ---------------- */
function AgentRoom({ db, t }) {
  return (
    <div>
      <Card style={{ marginBottom:14, background:`linear-gradient(120deg, ${C.blue}14, ${C.cyan}0A), ${C.panel}` }}>
        <div style={{ display:"flex", gap:14, alignItems:"center", flexWrap:"wrap" }}>
          <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:15, fontWeight:600 }}>Operating loop</div>
          {["Sense","Interpret","Create","Validate","Prioritize","Pitch","Execute","Learn"].map((s,i)=>(
            <React.Fragment key={s}>
              <span style={{ fontSize:12, fontWeight:600, color:C.cyan, background:C.cyan+"14", border:`1px solid ${C.cyan}44`, borderRadius:99, padding:"3px 12px" }}>{s}</span>
              {i<7 && <span style={{ color:C.faint }}>→</span>}
            </React.Fragment>
          ))}
        </div>
      </Card>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:12 }}>
        {db.agents.map(a=>(
          <Card key={a.id} style={{ position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", top:-30, right:-30, width:110, height:110, borderRadius:99, background:C.cyan+"0E" }} />
            <div style={{ display:"flex", gap:12, alignItems:"center", marginBottom:10 }}>
              <div style={{ width:46, height:46, borderRadius:12, background:`linear-gradient(135deg, ${C.blue}33, ${C.cyan}22)`, border:`1px solid ${C.cyan}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>{a.emoji}</div>
              <div>
                <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:16 }}>{a.name}</div>
                <div style={{ fontSize:11.5, color:C.dim }}>{a.role}</div>
              </div>
              <div style={{ marginLeft:"auto" }}><Pill label={a.status} color={C.cyan} /></div>
            </div>
            <div style={{ fontSize:12.5, color:C.ink, marginBottom:8, lineHeight:1.5 }}>▸ {a.current_task}</div>
            <div style={{ fontSize:12, color:C.dim, marginBottom:10, background:C.bg+"88", border:`1px solid ${C.line}`, borderRadius:9, padding:"8px 10px" }}>{a.output}</div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ display:"flex", gap:3 }}>{[1,2,3,4,5].map(i=><div key={i} style={{ width:14, height:5, borderRadius:99, background: i<=a.confidence_level? C.green : C.line }} />)}</div>
              <div style={{ fontSize:11, color:C.faint }}>{a.last_update}</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Portfolio Monitor ---------------- */
function PortfolioPage({ db, setDb, t }) {
  const inits = db.initiatives;
  const byStatus = INIT_STATUSES.map(s=>[s, inits.filter(i=>i.status===s).length]);
  const upd = (id,k,v)=>setDb(d=>({ ...d, initiatives:d.initiatives.map(i=>i.id===id?{...i,[k]:v,updated_at:today()}:i) }));
  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))", gap:10, marginBottom:16 }}>
        <KPI label="Total initiatives" value={inits.length} />
        {byStatus.filter(([,n])=>n>0).map(([s,n])=><KPI key={s} label={s} value={n} color={statusColor(s)} />)}
      </div>
      <div style={{ display:"grid", gap:12 }}>
        {inits.map(i=>(
          <Card key={i.id}>
            <div style={{ display:"grid", gridTemplateColumns:"minmax(0,2fr) minmax(200px,1fr)", gap:16 }} className="detail-grid">
              <div>
                <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap", marginBottom:8 }}>
                  <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:15 }}>{i.name}</div>
                  <Pill label={i.status} />
                  <span style={{ fontSize:11.5, color:C.faint }}>{i.owner} · {i.timeline} · {i.budget}</span>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                  <div style={{ flex:1 }}><Bar value={i.progress} color={statusColor(i.status)} h={8} /></div>
                  <span style={{ fontSize:12, fontWeight:700, color:C.cyan }}>{i.progress}%</span>
                  <input type="range" min={0} max={100} step={5} value={i.progress} onChange={e=>upd(i.id,"progress",+e.target.value)} style={{ accentColor:C.cyan, width:90 }} />
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:8, fontSize:12 }}>
                  <div><span style={{ color:C.faint }}>KPI: </span>{i.kpi}</div>
                  <div><span style={{ color:C.faint }}>Next milestone: </span>{i.next_milestone}</div>
                  <div><span style={{ color:C.faint }}>Key issue: </span><span style={{ color:i.key_issue!=="—"?C.amber:C.dim }}>{i.key_issue}</span></div>
                  <div><span style={{ color:C.faint }}>Mgmt support: </span>{i.management_support_required||"—"}</div>
                </div>
              </div>
              <div style={{ borderLeft:`1px solid ${C.line}`, paddingLeft:16 }} className="init-side">
                <div style={{ fontSize:11, color:C.faint, textTransform:"uppercase", letterSpacing:".08em", marginBottom:4 }}>Decision gate</div>
                <div style={{ fontSize:12.5, fontWeight:600, marginBottom:2 }}>{i.gate}</div>
                <div style={{ fontSize:12, color:C.cyan, marginBottom:10 }}>{i.gate_date}</div>
                <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:8 }}>
                  <span style={{ fontSize:11, color:C.faint }}>Risk:</span>
                  <Pill label={i.risk} color={i.risk==="High"?C.red:i.risk==="Medium"?C.amber:C.green} />
                </div>
                <select value={i.status} onChange={e=>upd(i.id,"status",e.target.value)} style={{ ...inputStyle, padding:"6px 10px", fontSize:12 }}>
                  {INIT_STATUSES.map(s=><option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </Card>
        ))}
        {!inits.length && <Empty text={t.empty} />}
      </div>
    </div>
  );
}

/* ---------------- Knowledge Library ---------------- */
function KnowledgePage({ db, t, q, nav }) {
  const [type, setType] = useState("All");
  const items = [
    ...db.signals.map(s=>({ id:s.id, type:"Signal", title:s.title, content:s.summary, tags:s.tags||[], date:s.created_at, go:()=>nav("signalDetail", s.id), link:s.source_url })),
    ...db.opps.map(o=>({ id:o.id, type:"Opportunity", title:o.name, content:o.solution_concept, tags:[o.strategic_theme], date:o.created_at, go:()=>nav("radar", o.id) })),
    ...db.bms.map(b=>{ const o=db.opps.find(x=>x.id===b.opportunity_id); return { id:b.id, type:"Business model", title:(o?o.name:"Model"), content:b.value_proposition, tags:["canvas"], date:b.created_at, go:()=>nav("builder", b.id) }; }),
    ...db.plans.map(p=>{ const o=db.opps.find(x=>x.id===p.opportunity_id); return { id:p.id, type:"Strategic plan", title:(o?o.name:"Plan"), content:p.objective, tags:["roadmap"], date:p.created_at, go:()=>nav("plans", p.id) }; }),
    ...db.briefs.map(b=>({ id:b.id, type:"Executive brief", title:b.title, content:b.executive_summary, tags:[b.language], date:b.created_at, go:()=>nav("briefs") })),
    ...db.knowledge.map(k=>({ ...k, go:null })),
  ].filter(i =>
    (type==="All"||i.type===type) &&
    (!q || (i.title+" "+(i.content||"")+" "+(i.tags||[]).join(" ")).toLowerCase().includes(q.toLowerCase()))
  ).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const types = ["All","Signal","Opportunity","Business model","Strategic plan","Executive brief","AI analysis","AI output"];
  return (
    <div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:14 }}>
        {types.map(tp=><button key={tp} onClick={()=>setType(tp)} style={{ background:type===tp?C.blue:C.panel2, color:type===tp?"#fff":C.dim, border:`1px solid ${type===tp?C.blue:C.line}`, borderRadius:99, padding:"5px 14px", cursor:"pointer", fontSize:12, fontWeight:600 }}>{tp}</button>)}
      </div>
      {!items.length ? <Empty text={t.empty} /> : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:12 }}>
          {items.map(i=>(
            <Card key={i.type+i.id} onClick={i.go||undefined}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                <Pill label={i.type} color={C.blue} /><span style={{ fontSize:11, color:C.faint }}>{i.date}</span>
              </div>
              <div style={{ fontWeight:600, fontSize:13.5, marginBottom:6 }}>{i.title}</div>
              <div style={{ fontSize:12, color:C.dim, marginBottom:8, maxHeight:60, overflow:"hidden" }}>{(i.content||"").slice(0,150)}</div>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                {(i.tags||[]).filter(Boolean).map(tg=><span key={tg} style={{ fontSize:10.5, color:C.cyan, background:C.cyan+"12", borderRadius:99, padding:"2px 9px" }}>#{tg}</span>)}
                {i.link && <a href={i.link} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()} style={{ fontSize:10.5, color:C.blue, marginLeft:"auto", textDecoration:"none" }}>source ↗</a>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- Settings ---------------- */
function SettingsPage({ db, setDb, t }) {
  const st = db.settings;
  const upd = (k)=>(v)=>setDb(d=>({ ...d, settings:{ ...d.settings, [k]:v } }));
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(320px,1fr))", gap:14 }}>
      <Card>
        <SectionTitle>Company profile — used as AI context</SectionTitle>
        <Field label="Company name" value={st.company_name} onChange={upd("company_name")} />
        <Field label="Business description" value={st.business_description} onChange={upd("business_description")} area />
        <Field label="Strategic priorities" value={st.strategic_priorities} onChange={upd("strategic_priorities")} area />
        <Field label="Core capabilities" value={st.core_capabilities} onChange={upd("core_capabilities")} area />
        <Field label="Target sectors" value={st.target_sectors} onChange={upd("target_sectors")} />
        <Field label="Geographic focus" value={st.geographic_focus} onChange={upd("geographic_focus")} />
        <Field label="Investment appetite" value={st.investment_appetite} onChange={upd("investment_appetite")} />
        <Field label="Risk appetite" value={st.risk_appetite} onChange={upd("risk_appetite")} />
      </Card>
      <div>
        <Card>
          <SectionTitle>AI & output</SectionTitle>
          <Field label="Default AI language" value={st.ai_language==="th"?"Thai":"English"} onChange={v=>upd("ai_language")(v==="Thai"?"th":"en")} options={["English","Thai"]} />
          <Field label="Output style" value={st.output_style} onChange={upd("output_style")} area />
          <div style={{ fontSize:12, color:C.dim, lineHeight:1.6 }}>
            AI generation runs live through Claude. If the API is unreachable, the system automatically switches to structured template mode so every workflow can still be demonstrated.
          </div>
        </Card>
        <Card style={{ marginTop:14 }}>
          <SectionTitle>Activity log</SectionTitle>
          <div style={{ maxHeight:260, overflowY:"auto" }}>
            {db.logs.slice(0,30).map(l=>(
              <div key={l.id} style={{ fontSize:12, color:C.dim, padding:"6px 0", borderBottom:`1px solid ${C.line}` }}>
                <span style={{ color:C.faint }}>{l.at.slice(11,16)}</span> · {l.text}
              </div>
            ))}
            {!db.logs.length && <div style={{ fontSize:12, color:C.faint }}>No activity yet.</div>}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ---------------- App root ---------------- */
const NAV = [
  ["dashboard","◧","dashboard"],["signals","⚡","signals"],["radar","◎","radar"],["builder","🧱","builder"],
  ["plans","🗺","plans"],["priority","▦","priority"],["briefs","📄","briefs"],["agents","🤖","agents"],
  ["portfolio","▤","portfolio"],["knowledge","📚","knowledge"],["settings","⚙","settings"],
];

export default function App() {
  const [db, setDb] = useState({
    signals: SAMPLE_SIGNALS, opps: SAMPLE_OPPS, bms: SAMPLE_BMS, plans: SAMPLE_PLANS,
    briefs: SAMPLE_BRIEFS, agents: SAMPLE_AGENTS, initiatives: SAMPLE_INITIATIVES,
    knowledge: [], logs: [], settings: DEFAULT_SETTINGS,
  });
  const [page, setPage] = useState("dashboard");
  const [focusId, setFocusId] = useState(null);
  const [lang, setLang] = useState("en");
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [sync, setSync] = useState("loading"); // loading | saved | saving | offline
  const loadedRef = React.useRef(false);
  const timerRef = React.useRef(null);
  const t = T[lang];
  const nav = (p, id=null) => { setPage(p); setFocusId(id); setMenuOpen(false); window.scrollTo(0,0); };

  // Load persisted state from Supabase (via /api/state) on first mount
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/state");
        if (r.ok) {
          const j = await r.json();
          if (j.data && j.data.signals) setDb(d => ({ ...d, ...j.data }));
          setSync("saved");
        } else setSync("offline");
      } catch { setSync("offline"); }
      loadedRef.current = true;
    })();
  }, []);

  // Debounced autosave (1.5s after last change)
  useEffect(() => {
    if (!loadedRef.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    setSync(s => (s === "offline" ? "offline" : "saving"));
    timerRef.current = setTimeout(async () => {
      try {
        const r = await fetch("/api/state", {
          method: "PUT", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: db }),
        });
        setSync(r.ok ? "saved" : "offline");
      } catch { setSync("offline"); }
    }, 1500);
    return () => timerRef.current && clearTimeout(timerRef.current);
  }, [db]);

  const dateStr = new Date().toLocaleDateString(lang==="th"?"th-TH":"en-GB", { weekday:"short", day:"numeric", month:"short", year:"numeric" });

  return (
    <div style={{ minHeight:"100vh", background:`radial-gradient(1100px 500px at 80% -10%, ${C.blue}14, transparent), radial-gradient(800px 400px at -10% 110%, ${C.cyan}0C, transparent), ${C.bg}`,
      color:C.ink, fontFamily:"'IBM Plex Sans','Noto Sans Thai',system-ui,sans-serif", fontSize:14 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=Noto+Sans+Thai:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes sweep { to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { width: 9px; height: 9px; }
        ::-webkit-scrollbar-thumb { background: ${C.line}; border-radius: 99px; }
        ::-webkit-scrollbar-track { background: transparent; }
        select option { background: ${C.panel}; color: ${C.ink}; }
        input:focus, textarea:focus, select:focus { border-color: ${C.blue}88 !important; }
        @media (max-width: 900px) {
          .detail-grid { grid-template-columns: 1fr !important; }
          .init-side { border-left: none !important; padding-left: 0 !important; border-top: 1px solid ${C.line}; padding-top: 12px; }
          .side-nav { position: fixed !important; z-index: 90; height: 100vh; transform: translateX(var(--navx)); transition: transform .2s; box-shadow: 24px 0 60px #000a; }
          .main-pad { margin-left: 0 !important; }
          .hide-mobile { display: none !important; }
        }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
      `}</style>

      {/* Side navigation */}
      <div className="side-nav" style={{ position:"fixed", top:0, left:0, bottom:0, width:216, background:C.panel,
        borderRight:`1px solid ${C.line}`, padding:"18px 12px", display:"flex", flexDirection:"column", gap:2,
        "--navx": menuOpen? "0" : "-100%" }}>
        <div style={{ padding:"4px 10px 16px" }}>
          <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:15, letterSpacing:".02em" }}>
            <span style={{ color:C.cyan }}>◎</span> COMMAND ROOM
          </div>
          <div style={{ fontSize:10.5, color:C.faint, letterSpacing:".14em", marginTop:2 }}>AI STRATEGIC DEVELOPMENT</div>
        </div>
        {NAV.map(([id, icon, key])=>(
          <button key={id} onClick={()=>nav(id)} style={{ display:"flex", alignItems:"center", gap:11, background: page===id||(id==="signals"&&page==="signalDetail") ? `linear-gradient(90deg, ${C.blue}2E, transparent)` : "none",
            border:"none", borderLeft:`3px solid ${page===id||(id==="signals"&&page==="signalDetail")?C.cyan:"transparent"}`, borderRadius:"0 9px 9px 0",
            color: page===id||(id==="signals"&&page==="signalDetail")?C.ink:C.dim, padding:"9px 12px", cursor:"pointer", fontSize:13, fontWeight:600, textAlign:"left", fontFamily:"inherit" }}>
            <span style={{ width:18, textAlign:"center" }}>{icon}</span>{t[key]}
          </button>
        ))}
        <div style={{ marginTop:"auto", padding:"12px 10px", fontSize:10.5, color:C.faint, lineHeight:1.6 }}>
          Sense → Interpret → Create →<br/>Validate → Prioritize → Pitch →<br/>Execute → Learn
        </div>
      </div>

      {/* Main */}
      <div className="main-pad" style={{ marginLeft:216, padding:"0 18px 40px" }}>
        {/* Top bar */}
        <div style={{ position:"sticky", top:0, zIndex:50, background:C.bg+"E6", backdropFilter:"blur(8px)",
          borderBottom:`1px solid ${C.line}`, display:"flex", alignItems:"center", gap:12, padding:"12px 2px", marginBottom:18, flexWrap:"wrap" }}>
          <button onClick={()=>setMenuOpen(m=>!m)} style={{ background:C.panel2, border:`1px solid ${C.line}`, borderRadius:9, color:C.ink, padding:"7px 11px", cursor:"pointer", display:"none" }} className="menu-btn">☰</button>
          <style>{`@media (max-width:900px){ .menu-btn{ display:block !important; } }`}</style>
          <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:17 }}>
            {page==="signalDetail" ? t.signals : t[NAV.find(n=>n[0]===page)?.[2]] || t.dashboard}
          </div>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder={t.search}
            style={{ ...inputStyle, width:220, maxWidth:"40vw" }} />
          <div style={{ marginLeft:"auto", display:"flex", gap:10, alignItems:"center" }}>
            <span title={sync==="offline"?"Database unreachable — changes not persisted":"Cloud sync"} style={{ fontSize:11, fontWeight:700, letterSpacing:".04em", padding:"3px 10px", borderRadius:99,
              color: sync==="saved"?C.green: sync==="saving"||sync==="loading"?C.amber:C.red,
              background: (sync==="saved"?C.green: sync==="saving"||sync==="loading"?C.amber:C.red)+"1A",
              border:`1px solid ${(sync==="saved"?C.green: sync==="saving"||sync==="loading"?C.amber:C.red)}44` }}>
              {sync==="saved"?"● SYNCED": sync==="saving"?"● SAVING": sync==="loading"?"● LOADING":"● OFFLINE"}
            </span>
            <span className="hide-mobile" style={{ fontSize:12, color:C.dim }}>{dateStr}</span>
            <div style={{ display:"flex", border:`1px solid ${C.line}`, borderRadius:99, overflow:"hidden" }}>
              {[["en","EN"],["th","ไทย"]].map(([v,l])=>(
                <button key={v} onClick={()=>setLang(v)} style={{ background:lang===v?C.blue:C.panel2, color:lang===v?"#fff":C.dim, border:"none", padding:"6px 13px", cursor:"pointer", fontSize:12, fontWeight:700 }}>{l}</button>
              ))}
            </div>
            <Btn small kind="primary" onClick={()=>nav("signals")}>＋ {t.addSignal}</Btn>
            <div className="hide-mobile" style={{ width:34, height:34, borderRadius:99, background:`linear-gradient(135deg, ${C.blue}, ${C.cyan})`,
              display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:13, color:"#fff" }}>K</div>
          </div>
        </div>

        {page==="dashboard" && <Dashboard db={db} t={t} nav={nav} />}
        {page==="signals" && <SignalsPage db={db} setDb={setDb} t={t} nav={nav} q={q} />}
        {page==="signalDetail" && <SignalDetail id={focusId} db={db} setDb={setDb} t={t} nav={nav} lang={lang} />}
        {page==="radar" && <RadarPage db={db} setDb={setDb} t={t} nav={nav} q={q} focusId={focusId} lang={lang} />}
        {page==="builder" && <BuilderPage db={db} setDb={setDb} t={t} nav={nav} focusId={focusId} lang={lang} />}
        {page==="plans" && <PlansPage db={db} setDb={setDb} t={t} nav={nav} focusId={focusId} lang={lang} />}
        {page==="priority" && <PriorityPage db={db} setDb={setDb} t={t} nav={nav} />}
        {page==="briefs" && <BriefsPage db={db} setDb={setDb} t={t} lang={lang} />}
        {page==="agents" && <AgentRoom db={db} t={t} />}
        {page==="portfolio" && <PortfolioPage db={db} setDb={setDb} t={t} />}
        {page==="knowledge" && <KnowledgePage db={db} t={t} q={q} nav={nav} />}
        {page==="settings" && <SettingsPage db={db} setDb={setDb} t={t} />}
      </div>
    </div>
  );
}
