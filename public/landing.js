function loadGLB(url, onLoad, onError) {
  fetch(url)
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
    .then(ab => new THREE.GLTFLoader().parse(ab, '', onLoad, onError))
    .catch(e => { if (onError) onError(e); else console.warn('GLB load failed:', url, e); });
}

const $=s=>document.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const T=['Maruti Suzuki','Hyundai','Tata','Mahindra','Kia','Toyota','Honda','Skoda','Volkswagen','MG'];
$('#mq').innerHTML=[...T,...T].map(t=>`<span>${t}</span><i></i>`).join('');

// 1. Rich Feature Cards
const F=[
  {
    tag: 'RTO & State Road Tax',
    badgeClass: 'green',
    title: 'Real On-Road Price Transparency',
    desc: 'Ex-showroom prices are identical across India, but on-road varies by up to ₹3.5 Lakhs! Live RTO tax slabs for Karnataka (18%), Maharashtra (11-13%), Delhi (10% + EV exemption), Tamil Nadu, Telangana, and UP, plus insurance, FASTag & TCS.',
    metric: '📍 Live RTO Tax Slabs for 28 States'
  },
  {
    tag: 'Fuel Efficiency',
    badgeClass: 'amber',
    title: 'Real-World Mileage vs ARAI Claims',
    desc: 'Lab test cycles never reflect Indian gridlock. We benchmark real bumper-to-bumper city commute mileage with 100% AC against 100 km/h expressway highway cruising for Petrol, Diesel, Strong Hybrid, and Electric range.',
    metric: '🚦 City Traffic vs Highway Cruise Benchmarks'
  },
  {
    tag: 'Crash Test Verification',
    badgeClass: 'green',
    title: 'Bharat NCAP & Global NCAP Safety Index',
    desc: 'Standard 6 airbags, Electronic Stability Program (ESP), and ISOFIX mounts are our non-negotiable baseline. We audit structural crash ratings, pedestrian protection, and Level 2 ADAS radar/camera reliability on Indian roads.',
    metric: '🛡️ 5-Star BNCAP Adult & Child Scores'
  },
  {
    tag: '5-Year Ownership',
    badgeClass: 'amber',
    title: '5-Year True Total Cost of Ownership (TCO)',
    desc: 'The sticker price is only 40% of the true cost. We model brand resale retention (Toyota/Maruti ~70% vs luxury ~50%), scheduled 10k/30k/50k km maintenance, zero-depreciation insurance renewals, and tyre replacements.',
    metric: '📉 Depreciation Curves & Maintenance Audits'
  },
  {
    tag: 'Indian Road Reality',
    badgeClass: '',
    title: 'Monsoon Wading & Ground Clearance',
    desc: 'Aggressive speed breakers and waterlogged monsoon roads demand minimum 180mm–215mm unladen clearance. We assess underbody protection, suspension damping, and approach/departure angles across all models.',
    metric: '🌊 180mm–215mm Speed-Breaker Clearance'
  },
  {
    tag: 'Family Cabin Space',
    badgeClass: '',
    title: 'Real Luggage & Family Space Matrix',
    desc: 'Boot space measured in actual luggage sets (2 large 28\" bags + 2 cabin bags + stroller), not deceptive brochure litres. True 3rd-row adult knee room and headroom evaluated with full passenger loads.',
    metric: '🧳 Real Suitcase Fitment & 3rd-Row Testing'
  }
];

const fxContainer=$('#fx-cards');
if(fxContainer){
  fxContainer.innerHTML=F.map((f,i)=>`
    <div class="fx-card rv" style="--d:${i*0.1}s">
      <div>
        <span class="badge ${f.badgeClass}">${f.tag}</span>
        <h3>${f.title}</h3>
        <p>${f.desc}</p>
      </div>
      <div>
        <span class="metric-pill">${f.metric}</span>
      </div>
    </div>
  `).join('');
}

// 2. Streamlined Steps
const S=[
  ['Define Your Commute & Budget','Enter your budget bracket (₹5L to ₹50L+), monthly kilometers, typical family passenger count, and daily road conditions (potholes, highways, monsoon waterlogging).'],
  ['AI Multi-Factor Match Engine','Our algorithmic engine powered by Gemini AI weights your priorities across Safety, Fuel Economy, Cabin Space, Maintenance, and Performance.'],
  ['5-Year On-Road & TCO Audit','Review the exact on-road price for your state, insurance options, projected periodic service schedule, and 5-year fuel/charging expenses.'],
  ['Side-by-Side Compare & Test-Drive','Get a direct comparison matrix, pros & cons trade-off analysis, and a structured dealer test-drive questionnaire to take to the showroom.']
];
$('#steps').innerHTML=S.map((x,i)=>`<li class="rv" style="--d:${i*.1}s"><div><h3>${x[0]}</h3><p>${x[1]}</p></div></li>`).join('');

// 3. Ownership Points in #own
const C=[
  ['Depreciation & Resale Retention','Maruti Suzuki and Toyota models retain 65–72% of their purchase value after 5 years, whereas German luxury brands can lose over 50% in the same period.'],
  ['Fuel & Electricity Running Costs','At 1,500 km/month, a 12 km/l petrol SUV consumes ~₹12,000/month. A Strong Hybrid drops this to ~₹5,800/month, and an EV runs for only ~₹1,800/month.'],
  ['Periodic Service & Parts Pricing','We audit 10,000 km, 30,000 km and 50,000 km scheduled maintenance costs including oil grades, brake pads, and wear items.'],
  ['Insurance Renewals with Zero-Depreciation','Estimates for 5 years of comprehensive policy renewals factoring in No Claim Bonus (NCB) tier progression from 20% to 50%.'],
  ['Battery & Tyre Replacement Lifecycles','Battery warranty tracking for EVs/Hybrids (8 years / 1,60,000 km) and Indian terrain tyre life expectations (40,000–55,000 km).']
];
$('#cost').innerHTML=C.map((f,i)=>`<div class="r2 rv" style="--d:${i*.1}s"><h3>${f[0]}</h3><p>${f[1]}</p></div>`).join('');

// 4. Interactive 5-Year TCO Comparison Widget
const TCO_DATA={
  10: [
    { row: 'Ex-Showroom & Indicative On-Road', p: '₹14.80 L', h: '₹18.20 L', e: '₹16.50 L' },
    { row: '5-Yr Fuel / Electricity (50,000 km)', p: '₹4,00,000', h: '₹2,05,000', e: '₹62,500' },
    { row: '5-Yr Scheduled Service & Oil', p: '₹48,000', h: '₹52,000', e: '₹26,000' },
    { row: '5-Yr Insurance (with NCB)', p: '₹1,45,000', h: '₹1,58,000', e: '₹1,48,000' },
    { row: 'Year-5 Estimated Resale Retention', p: '-₹8,50,000', h: '-₹11,50,000', e: '-₹8,80,000' },
    { row: 'Net 5-Year Cost of Ownership', p: '₹12,23,000', h: '₹10,85,000', e: '₹10,06,500', total: true }
  ],
  20: [
    { row: 'Ex-Showroom & Indicative On-Road', p: '₹14.80 L', h: '₹18.20 L', e: '₹16.50 L' },
    { row: '5-Yr Fuel / Electricity (100,000 km)', p: '₹8,00,000', h: '₹4,10,000', e: '₹1,25,000' },
    { row: '5-Yr Scheduled Service & Oil', p: '₹95,000', h: '₹1,02,000', e: '₹48,000' },
    { row: '5-Yr Insurance (with NCB)', p: '₹1,45,000', h: '₹1,58,000', e: '₹1,48,000' },
    { row: 'Year-5 Estimated Resale Retention', p: '-₹7,00,000', h: '-₹10,00,000', e: '-₹7,50,000' },
    { row: 'Net 5-Year Cost of Ownership', p: '₹18,20,000', h: '₹14,90,000', e: '₹12,21,000', total: true }
  ]
};

function renderTco(km){
  const d=TCO_DATA[km];
  const c=$('#tco-content');
  if(!c)return;
  let html=`
    <div class="tco-row"><div class="tco-cell head">Cost Component</div><div class="tco-cell head">1.5L Petrol</div><div class="tco-cell head">Strong Hybrid</div><div class="tco-cell head">Electric EV</div></div>
  `;
  d.forEach(r=>{
    const cls=r.total?'total':'';
    html+=`
      <div class="tco-row">
        <div class="tco-cell ${cls}">${r.row}</div>
        <div class="tco-cell ${cls}">${r.p}</div>
        <div class="tco-cell ${cls}">${r.h}</div>
        <div class="tco-cell ${cls} winner">${r.e}</div>
      </div>
    `;
  });
  c.innerHTML=html;
  const callout=$('#tco-callout');
  if(callout){
    if(km===20){
      callout.innerHTML='<i>💡</i><div><b>Heavy Running Advantage:</b> At 20,000 km/year, an EV saves over ₹6,75,000 compared to a standard petrol SUV in fuel alone!</div>';
    }else{
      callout.innerHTML='<i>💡</i><div><b>Strong Hybrid & EV Advantage:</b> Even at 10,000 km/year, Strong Hybrids & EVs save ₹2,00,000+ in fuel and periodic maintenance over 5 years.</div>';
    }
  }
}
renderTco(10);
const tb10=$('#tb-10'),tb20=$('#tb-20');
if(tb10&&tb20){
  tb10.onclick=()=>{tb10.classList.add('on');tb20.classList.remove('on');renderTco(10)};
  tb20.onclick=()=>{tb20.classList.add('on');tb10.classList.remove('on');renderTco(20)};
}

// 5. Head-to-Head Showdown Dilemma Cards
const SHOWDOWNS=[
  {
    title: 'Micro-SUV vs City Hatchback',
    tag: 'Budget ₹6L - ₹10L',
    carA: { name: 'Tata Punch', sub: '5★ BNCAP • 187mm Ground Clearance' },
    carB: { name: 'Maruti Swift', sub: '25.75 km/l ARAI • Ultra-Nimble' },
    verdict: 'Choose <b>Tata Punch</b> for rugged monsoon roads and top-tier crash safety. Choose <b>Swift</b> if your priority is effortless city parking and maximum fuel economy.'
  },
  {
    title: 'Turbo Performance vs Strong Hybrid',
    tag: 'Mid-SUV ₹11L - ₹20L',
    carA: { name: 'Hyundai Creta', sub: '160PS Turbo • Panoramic Cockpit' },
    carB: { name: 'Grand Vitara', sub: '27.97 km/l Hybrid • e-CVT Smooth' },
    verdict: 'Choose <b>Creta</b> for punchy highway overtaking and luxury tech. Choose <b>Grand Vitara Hybrid</b> to cut fuel bills by 50% in bumper-to-bumper city traffic.'
  },
  {
    title: 'High-Speed SUV vs Executive 7-Seater',
    tag: 'Family ₹14L - ₹30L',
    carA: { name: 'Mahindra XUV700', sub: '200PS Power • AWD & ADAS L2' },
    carB: { name: 'Innova Hycross', sub: '23.24 km/l Hybrid • Ottoman Seats' },
    verdict: 'Choose <b>XUV700</b> for enthusiastic driving dynamics and AWD traction. Choose <b>Innova Hycross</b> for bulletproof reliability and unmatched 2nd/3rd-row family comfort.'
  },
  {
    title: 'Long-Range Leader vs Rear Lounge Space',
    tag: 'Electric EV ₹13L - ₹18L',
    carA: { name: 'Tata Nexon.ev', sub: '465 km Range • Proven Network' },
    carB: { name: 'MG Windsor EV', sub: '135° Reclining Aero Lounge' },
    verdict: 'Choose <b>Nexon.ev</b> for all-India highway charging ecosystem and 5-Star BNCAP safety. Choose <b>Windsor EV</b> for chauffeur-driven rear-seat executive space.'
  }
];

const vsContainer=$('#vs-cards');
if(vsContainer){
  vsContainer.innerHTML=SHOWDOWNS.map((s,i)=>`
    <div class="vs-card rv" style="--d:${i*0.1}s">
      <div>
        <div class="vs-head">
          <span class="badge">${s.tag}</span>
        </div>
        <h3 style="margin:0 0 10px;font:700 1.1rem 'Unbounded',sans-serif">${s.title}</h3>
        <div class="vs-matchup">
          <div class="vs-car"><b>${s.carA.name}</b><small>${s.carA.sub}</small></div>
          <div class="vs-vs">VS</div>
          <div class="vs-car"><b>${s.carB.name}</b><small>${s.carB.sub}</small></div>
        </div>
        <p class="vs-verdict">${s.verdict}</p>
      </div>
      <div style="margin-top:14px">
        <a class="btn g sm" href="/app" style="width:100%;text-align:center">Compare Full Specs in App →</a>
      </div>
    </div>
  `).join('');
}

// 6. Comprehensive FAQ Accordion
const FAQS=[
  {
    q: 'Should I buy a Strong Hybrid, pure EV, or Turbo-Petrol in 2026?',
    a: 'It fundamentally depends on your monthly mileage and charging access. If you have dedicated home/office charging and drive 1,000+ km/month in the city, an EV delivers the lowest per-km running cost (~₹1.20/km). If you frequently travel long highway stretches without planned fast-chargers, a Strong Hybrid (like Grand Vitara or Hycross) delivers 23-28 km/l with zero charging hassle. If your running is under 700 km/month, standard petrol remains the most financially sensible due to its lower initial purchase cost.'
  },
  {
    q: 'Why is the on-road price ₹2-3 Lakhs higher in Karnataka/Maharashtra vs Delhi/Haryana?',
    a: 'Ex-showroom prices set by the manufacturer are uniform across India, but Road Tax (RTO) is levied independently by each state government. Karnataka charges up to 18-20% life-time road tax on cars above ₹10L, and Maharashtra charges 11-13%. Meanwhile, Delhi, Haryana and Chandigarh have lower tax slabs, and Delhi waives road tax on electric vehicles. CarSuggest automatically computes these exact state RTO slabs, TCS (1% above ₹10L), FASTag, and insurance with zero-depreciation.'
  },
  {
    q: 'How accurate are ARAI fuel economy claims in bumper-to-bumper city traffic?',
    a: 'ARAI tests vehicles on a controlled chassis dynamometer with minimal air conditioning load and steady speeds. In real Indian bumper-to-bumper city traffic with continuous AC, petrol engines typically deliver 30% to 45% less than the ARAI claim (e.g. an 18 km/l claim often translates to 10-12 km/l in Bangalore or Mumbai traffic). Strong hybrids, conversely, maintain ~85% of their ARAI claim in city traffic because electric motors take over stop-and-go acceleration.'
  },
  {
    q: 'Are modern 3-cylinder turbo-petrol engines reliable for 10+ years on Indian highways?',
    a: 'Yes, modern 3-cylinder direct-injection turbo-petrol engines (from Volkswagen/Skoda, Hyundai, and Tata) are engineered for long highway lifespans. However, their longevity strictly requires adherence to recommended synthetic oil grades, keeping to annual service intervals, and observing a 30-second idle period after sustained high-speed driving to protect the turbocharger bearing.'
  },
  {
    q: 'What is the difference between Bharat NCAP and Global NCAP ratings?',
    a: 'Bharat NCAP (BNCAP) is India’s official automotive safety testing protocol launched by MoRTH in late 2023, tailored specifically to Indian crash dynamics. It adopts testing criteria similar to Global NCAP’s updated 2022 protocol—evaluating adult occupant protection, child occupant safety (ISOFIX), side-pole impact testing, and mandatory ESC. 5 stars under either test indicates strong structural passenger compartment integrity.'
  },
  {
    q: 'Is ADAS Level 2 practical or frustrating on chaotic Indian city streets?',
    a: 'Adaptive Cruise Control and Lane Keep Assist are exceptional for relaxed driving on access-controlled expressways (like Samruddhi Mahamarg, Delhi-Mumbai, or Bangalore-Mysore). In congested city traffic, however, Lane Keep Assist can cause steering resistance as two-wheelers cut in. We recommend cars where ADAS sensitivity can be customized and lane assist can be easily toggled.'
  },
  {
    q: 'How does the 5-Year Total Cost of Ownership studio calculate resale value?',
    a: 'Our resale retention algorithm models depreciation curves drawn from 5 years of verified used-car market transactions across Indian metros. Brands with extensive nationwide service networks (Toyota and Maruti Suzuki) retain 65-72% value, whereas luxury or niche brands typically retain 45-55%.'
  }
];

const faqContainer=$('#faq-list');
if(faqContainer){
  faqContainer.innerHTML=FAQS.map(f=>`
    <details>
      <summary>${f.q}</summary>
      <p>${f.a}</p>
    </details>
  `).join('');
}

// 7. Expanded Cars Lineup for Interactive Live Finder
const CARS=[
  { name: 'Tata Punch', price: 6.13, fuel: 'PCE', trans: 'MA', seats: '5', usage: 'cr', safety: '5★ BNCAP', mileage: '20.1 km/l', tag: 'Micro SUV', highlight: '187mm Ground Clearance & 5-Star Crash Safety' },
  { name: 'Maruti Swift', price: 6.49, fuel: 'PC', trans: 'MA', seats: '5', usage: 'c', safety: '3★ GNCAP', mileage: '25.75 km/l', tag: 'Hatchback', highlight: 'Z-Series Engine & Highest City Mileage' },
  { name: 'Hyundai Exter', price: 6.13, fuel: 'PC', trans: 'MA', seats: '5', usage: 'c', safety: '3★ GNCAP', mileage: '19.4 km/l', tag: 'Micro SUV', highlight: '6 Airbags Standard & Factory Dashcam' },
  { name: 'Tata Tiago.ev', price: 7.99, fuel: 'E', trans: 'A', seats: '5', usage: 'c', safety: '4★ GNCAP', mileage: '315 km Range', tag: 'City EV', highlight: '₹1.1/km Running Cost & DC Fast Charging' },
  { name: 'Maruti Baleno', price: 6.66, fuel: 'PC', trans: 'MA', seats: '5', usage: 'c', safety: '3★ GNCAP', mileage: '22.9 km/l', tag: 'Premium Hatch', highlight: 'Heads-up Display & 360° Camera' },
  { name: 'Maruti Fronx', price: 7.52, fuel: 'PC', trans: 'MA', seats: '5', usage: 'ch', safety: '3★ GNCAP', mileage: '22.8 km/l', tag: 'Crossover', highlight: '1.0L Turbo Boosterjet & Coupe Styling' },
  { name: 'Tata Nexon', price: 8.00, fuel: 'PDCE', trans: 'MA', seats: '5', usage: 'chr', safety: '5★ BNCAP', mileage: '24.1 km/l', tag: 'Compact SUV', highlight: '5-Star BNCAP & 208mm Ground Clearance' },
  { name: 'Maruti Brezza', price: 8.34, fuel: 'PC', trans: 'MA', seats: '5', usage: 'ch', safety: '4★ GNCAP', mileage: '19.8 km/l', tag: 'Compact SUV', highlight: '1.5L 4-Cylinder Refinement & High Resale' },
  { name: 'Mahindra XUV 3XO', price: 7.79, fuel: 'PD', trans: 'MA', seats: '5', usage: 'chr', safety: '5★ BNCAP', mileage: '20.6 km/l', tag: 'Compact SUV', highlight: 'Level 2 ADAS & Dual-zone AC' },
  { name: 'Kia Sonet', price: 7.99, fuel: 'PD', trans: 'MA', seats: '5', usage: 'ch', safety: '3★ GNCAP', mileage: '18.8 km/l', tag: 'Compact SUV', highlight: 'Ventilated Seats & Diesel Automatic' },
  { name: 'Tata Curvv', price: 9.99, fuel: 'PDE', trans: 'MA', seats: '5', usage: 'ch', safety: '5★ BNCAP', mileage: '502 km Range', tag: 'SUV Coupe', highlight: 'Futuristic Coupe Styling & 500L Boot' },
  { name: 'Hyundai Creta', price: 11.00, fuel: 'PD', trans: 'MA', seats: '5', usage: 'ch', safety: '3★ GNCAP', mileage: '18.4 km/l', tag: 'Mid SUV', highlight: 'Panoramic Sunroof & 160PS Turbo Engine' },
  { name: 'Maruti Grand Vitara', price: 10.80, fuel: 'PHC', trans: 'MA', seats: '5', usage: 'ch', safety: '4★ GNCAP', mileage: '27.97 km/l', tag: 'Strong Hybrid', highlight: 'Strong Hybrid e-CVT & AllGrip AWD' },
  { name: 'Toyota Hyryder', price: 11.14, fuel: 'PHC', trans: 'MA', seats: '5', usage: 'ch', safety: '4★ GNCAP', mileage: '27.97 km/l', tag: 'Strong Hybrid', highlight: 'Japanese Hybrid Engineering & High Resale' },
  { name: 'Kia Seltos', price: 10.90, fuel: 'PD', trans: 'MA', seats: '5', usage: 'ch', safety: '3★ GNCAP', mileage: '18.0 km/l', tag: 'Mid SUV', highlight: 'Dual 10.25\" Displays & Level 2 ADAS' },
  { name: 'Honda Elevate', price: 11.69, fuel: 'P', trans: 'MA', seats: '5', usage: 'chr', safety: '4★ GNCAP', mileage: '16.9 km/l', tag: 'Mid SUV', highlight: '220mm Ground Clearance & 1.5L i-VTEC' },
  { name: 'MG Windsor EV', price: 13.50, fuel: 'E', trans: 'A', seats: '5', usage: 'c', safety: '4★ GNCAP', mileage: '332 km Range', tag: 'Aero Lounge', highlight: '135° Reclining Rear Seats & Glass Roof' },
  { name: 'Honda City', price: 11.82, fuel: 'PH', trans: 'MA', seats: '5', usage: 'h', safety: '4★ GNCAP', mileage: '27.13 km/l', tag: 'Sedan', highlight: 'e:HEV Hybrid & Legendary Backseat Comfort' },
  { name: 'Skoda Slavia', price: 10.69, fuel: 'P', trans: 'MA', seats: '5', usage: 'h', safety: '5★ GNCAP', mileage: '19.3 km/l', tag: 'Sedan', highlight: '5-Star GNCAP & 1.5L TSI 150PS Turbo' },
  { name: 'Volkswagen Virtus', price: 11.56, fuel: 'P', trans: 'MA', seats: '5', usage: 'h', safety: '5★ GNCAP', mileage: '19.4 km/l', tag: 'Sedan', highlight: '521L Boot & High-Speed Highway Stability' },
  { name: 'Hyundai Verna', price: 11.00, fuel: 'P', trans: 'MA', seats: '5', usage: 'h', safety: '5★ GNCAP', mileage: '20.6 km/l', tag: 'Sedan', highlight: '5-Star GNCAP, 160PS Turbo & ADAS L2' },
  { name: 'Tata Nexon.ev', price: 12.49, fuel: 'E', trans: 'A', seats: '5', usage: 'ch', safety: '5★ BNCAP', mileage: '465 km Range', tag: 'Electric SUV', highlight: 'India’s #1 EV & Vehicle-to-Load Charging' },
  { name: 'Mahindra Scorpio-N', price: 13.85, fuel: 'PD', trans: 'MA', seats: '7', usage: 'hr', safety: '5★ GNCAP', mileage: '16.2 km/l', tag: 'Rugged 7-Seater', highlight: 'Ladder-Frame 4x4 & 175PS mHawk Diesel' },
  { name: 'Mahindra XUV700', price: 13.99, fuel: 'PD', trans: 'MA', seats: '57', usage: 'hr', safety: '5★ GNCAP', mileage: '16.6 km/l', tag: 'Family SUV', highlight: '200PS mStallion Power, AWD & ADAS L2' },
  { name: 'Tata Harrier', price: 14.99, fuel: 'D', trans: 'MA', seats: '5', usage: 'hr', safety: '5★ BNCAP', mileage: '16.8 km/l', tag: 'Premium SUV', highlight: 'Land Rover Derived D8 Platform & 5★ BNCAP' },
  { name: 'Tata Safari', price: 15.49, fuel: 'D', trans: 'MA', seats: '7', usage: 'hr', safety: '5★ BNCAP', mileage: '16.3 km/l', tag: 'Flagship 7-Seater', highlight: 'Ventilated 1st & 2nd Row Captain Seats' },
  { name: 'Toyota Innova Hycross', price: 19.77, fuel: 'PH', trans: 'A', seats: '7', usage: 'h', safety: '5★ ASEAN', mileage: '23.24 km/l', tag: 'Executive MPV', highlight: 'Ottoman Lounge Seats & Japanese Hybrid' },
  { name: 'Toyota Fortuner', price: 33.43, fuel: 'PD', trans: 'MA', seats: '7', usage: 'hr', safety: '5★ ANCAP', mileage: '14.4 km/l', tag: 'Heavy 4x4', highlight: '500Nm Diesel Torque & Bulletproof Resale' }
];

const UN={c:'City Commute',h:'Highway Trips',r:'Rough / Broken Roads'},A={},rg=$('#rg'),qi=$('#qi');

function render(){
  const v=+rg.value;
  $('#ex').textContent=v>=50?'50+':v;
  const q=(qi&&qi.value||'').trim().toLowerCase();
  
  const filtered=CARS.filter(c=>{
    if(c.price>v)return false;
    if(A.f&&!c.fuel.includes(A.f))return false;
    if(A.t&&!c.trans.includes(A.t))return false;
    if(A.s&&!c.seats.includes(A.s))return false;
    if(A.t==='A'&&'HE'.includes(A.f)&&c.trans!=='A'&&!c.trans.includes('A'))return false;
    if(q){
      const match=c.name.toLowerCase().includes(q)||c.tag.toLowerCase().includes(q)||c.highlight.toLowerCase().includes(q)||c.fuel.toLowerCase().includes(q);
      if(!match)return false;
    }
    return true;
  }).sort((a,b)=>{
    if(A.u){
      const suA=a.usage.includes(A.u)?1:0,suB=b.usage.includes(A.u)?1:0;
      if(suA!==suB)return suB-suA;
    }
    return b.price-a.price;
  });

  const mc=$('#match-count');
  if(mc)mc.textContent=`${filtered.length} Matching Cars`;

  const topPicks=filtered.slice(0,4);
  const sl=$('#sl');
  if(!sl)return;
  if(!topPicks.length){
    sl.innerHTML=`<div class="car-item"><div class="car-item-head"><h3>No direct match in this filter</h3></div><p class="car-desc">Try increasing the budget slider or relaxing the fuel/transmission filter.</p></div>`;
    return;
  }

  sl.innerHTML=topPicks.map(c=>`
    <div class="car-item">
      <div class="car-item-head">
        <div>
          <h3>${c.name} <span class="badge" style="font-size:.68rem;padding:2px 8px;margin-left:6px">${c.tag}</span></h3>
        </div>
        <div class="car-price">from ₹${c.price.toFixed(2)} Lakh</div>
      </div>
      <div class="car-pills">
        <span class="car-pill" style="color:var(--green);font-weight:700">${c.safety}</span>
        <span class="car-pill">${c.mileage}</span>
        <span class="car-pill">${c.seats}-Seater</span>
        <span class="car-pill">${c.usage.includes(A.u)?'✓ '+UN[A.u]:'All-round'}</span>
      </div>
      <p class="car-desc">${c.highlight}</p>
      <div class="car-action">
        <small>Indicative On-Road: ~₹${(c.price*1.16).toFixed(1)}L</small>
        <a class="btn g sm" href="/app">Inspect Specs in App →</a>
      </div>
    </div>
  `).join('');
}

// Chip filter listeners
document.querySelectorAll('.chips[data-g]').forEach(g=>{
  const pick=c=>{
    g.querySelectorAll('.chip').forEach(x=>{
      x.classList.toggle('on',x===c);
      x.setAttribute('aria-pressed',x===c);
    });
    A[g.dataset.g]=c.dataset.v;
    render();
  };
  pick(g.querySelector('.on'));
  g.onclick=e=>{
    const c=e.target.closest('.chip');
    if(c)pick(c);
  };
});

rg.oninput=render;
if(qi)qi.oninput=render;
render();

// Popular searches trigger live filter and scroll
const qs=$('#qs');
if(qs){
  qs.onsubmit=e=>{
    e.preventDefault();
    render();
    const tryElem=$('#try');
    if(tryElem)tryElem.scrollIntoView({behavior:'smooth'});
  };
}

document.querySelectorAll('#pop .chip').forEach(c=>{
  c.onclick=()=>{
    const q=c.dataset.q||c.textContent;
    if(qi)qi.value=q;
    if(q.includes('SUV'))A.s='5';
    if(q.includes('7-Seater'))A.s='7';
    if(q.includes('Automatic'))A.t='A';
    if(q.includes('EV'))A.f='E';
    if(q.includes('Hybrid'))A.f='H';
    if(q.includes('15 Lakh'))rg.value=15;
    render();
    const tryElem=$('#try');
    if(tryElem)tryElem.scrollIntoView({behavior:'smooth'});
  };
});

// Intersection observer for smooth reveals
const io=new IntersectionObserver(es=>es.forEach(x=>{
  if(x.isIntersecting){
    x.target.classList.add('in');
    io.unobserve(x.target);
  }
}),{threshold:.02,rootMargin:'0px 0px -20px 0px'});
document.querySelectorAll('.rv').forEach(e=>{
  const r=e.getBoundingClientRect();
  if(r.top<innerHeight)e.classList.add('in');
  else io.observe(e);
});

let tmx=0,tmy=0,mx=0,my=0,boost=0;
addEventListener('pointermove',e=>{tmx=e.clientX/innerWidth*2-1;tmy=e.clientY/innerHeight*2-1});

try{
const dk=document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
const BL=dk?THREE.AdditiveBlending:THREE.NormalBlending;
const R=new THREE.WebGLRenderer({canvas:$('#c'),alpha:true,antialias:true});R.setClearColor(0,0);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(38,1,.1,200);
S.add(new THREE.HemisphereLight(0xffffff,0x334466,.35));
const L1=new THREE.DirectionalLight(0xffffff,.8);L1.position.set(4,8,6);S.add(L1);
const L2=new THREE.PointLight(0xffffff,.9,40);L2.position.set(-5,2,-4);S.add(L2);
const L3=new THREE.PointLight(0xdbe6ff,.7,40);L3.position.set(5,2,5);S.add(L3);
const car=new THREE.Group();S.add(car);
try{const ec=document.createElement('canvas');ec.width=512;ec.height=256;const eg=ec.getContext('2d'),egr=eg.createLinearGradient(0,0,0,256);
egr.addColorStop(0,'#d6e4ff');egr.addColorStop(.48,'#8d98ad');egr.addColorStop(.52,'#2b2e38');egr.addColorStop(1,'#0b0c10');eg.fillStyle=egr;eg.fillRect(0,0,512,256);
eg.fillStyle='#fff';[[40,40,100,24],[210,28,120,20],[390,46,90,26],[130,104,70,10],[320,100,80,10]].forEach(r=>eg.fillRect(r[0],r[1],r[2],r[3]));
const pmrem=new THREE.PMREMGenerator(R);S.environment=pmrem.fromEquirectangular(new THREE.CanvasTexture(ec)).texture;pmrem.dispose()}catch(e){}
const body=new THREE.MeshPhysicalMaterial({color:0xe8eaed,metalness:.1,roughness:.32,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.9});
const glassM=new THREE.MeshPhysicalMaterial({color:0x0a121c,metalness:.2,roughness:.04,clearcoat:1,envMapIntensity:1.6,transparent:true,opacity:.88});
const plastic=new THREE.MeshStandardMaterial({color:0x111216,roughness:.7,metalness:.1}),chrome=new THREE.MeshStandardMaterial({color:0xdfe4ec,metalness:1,roughness:.12}),archM=new THREE.MeshBasicMaterial({color:0x050507});
const lamp=(c,n)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:n,roughness:.2});
const bm=c=>new THREE.MeshBasicMaterial({color:c});
const put=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);car.add(o);return o};
const ex=(draw,d,bs,bt)=>{const sh=new THREE.Shape();draw(sh);const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:bs,bevelThickness:bt,bevelSegments:6,curveSegments:14});g.translate(0,0,-d/2);return g};
put(ex(p=>{p.moveTo(-1.9,.35);p.lineTo(1.9,.35);p.quadraticCurveTo(2.05,.35,2.05,.5);p.lineTo(2.05,.7);p.quadraticCurveTo(2.05,.85,1.8,.87);p.lineTo(1.05,.93);p.lineTo(-1.75,.93);p.quadraticCurveTo(-2.05,.93,-2.05,.78);p.lineTo(-2.05,.5);p.quadraticCurveTo(-2.05,.35,-1.9,.35)},1.7,.1,.16),body);
put(ex(p=>{p.moveTo(-1.6,.98);p.lineTo(-1.1,1.55);p.quadraticCurveTo(-1,1.62,-.85,1.62);p.lineTo(.4,1.63);p.quadraticCurveTo(.55,1.63,.65,1.52);p.lineTo(1.15,.98)},1.36,.03,.04),glassM);
put(ex(p=>{p.moveTo(-1.15,1.55);p.lineTo(-.9,1.69);p.lineTo(.45,1.7);p.lineTo(.72,1.55)},1.4,.05,.06),body);
const pil=(x1,y1,x2,y2)=>[1,-1].forEach(sd=>{const m=put(new THREE.BoxGeometry(Math.hypot(x2-x1,y2-y1),.075,.09),body,(x1+x2)/2,(y1+y2)/2,sd*.73);m.rotation.z=Math.atan2(y2-y1,x2-x1)});
pil(1.15,.98,.68,1.55);pil(-1.6,.98,-1.12,1.55);pil(-.3,.98,-.3,1.6);
put(new THREE.BoxGeometry(.08,.12,1.5),plastic,2.1,.4,0);put(new THREE.BoxGeometry(.04,.2,.85),plastic,2.14,.64,0);put(new THREE.BoxGeometry(.045,.025,.85),chrome,2.14,.72,0);
put(new THREE.BoxGeometry(.02,.13,.4),bm(0xf2f2ee),2.17,.46,0);put(new THREE.BoxGeometry(.02,.14,.42),bm(0xf2f2ee),-2.17,.55,0);
put(new THREE.BoxGeometry(.04,.04,.7),lamp(0xff1133,1.6),-2.16,.84,0);
[1,-1].forEach(sd=>{
put(new THREE.BoxGeometry(3.5,.13,.03),plastic,0,.4,sd*1.02);
const hl=put(new THREE.SphereGeometry(.2,20,12),lamp(0xfff4dd,1.6),2.08,.84,sd*.63);hl.scale.set(.35,.5,2.1);
put(new THREE.BoxGeometry(.03,.02,.46),lamp(0xffffff,2),2.15,.76,sd*.63);
const tl=put(new THREE.SphereGeometry(.2,20,12),lamp(0xff1133,2.2),-2.12,.84,sd*.64);tl.scale.set(.3,.45,2);
const mr=put(new THREE.SphereGeometry(.1,16,10),body,.78,1.12,sd*.84);mr.scale.set(1.1,.7,1.5);put(new THREE.BoxGeometry(.05,.04,.12),plastic,.78,1.1,sd*.77);
[.95,-.3,-1.45].forEach(x=>put(new THREE.BoxGeometry(.012,.55,.01),bm(0x07080a),x,.66,sd*1.02));
[-.1,-1.25].forEach(x=>put(new THREE.BoxGeometry(.18,.025,.03),chrome,x,.86,sd*1.025));
const b=new THREE.Mesh(new THREE.ConeGeometry(1.3,7,24,1,true),new THREE.MeshBasicMaterial({color:0xfff2d0,transparent:true,opacity:.1,blending:BL,depthWrite:false,side:THREE.DoubleSide}));
b.rotation.z=Math.PI/2;b.position.set(5.7,.7,sd*.63);});
const tireM=new THREE.MeshStandardMaterial({color:0x121216,roughness:.9}),tireG=new THREE.LatheGeometry([[.29,-.15],[.38,-.16],[.435,-.12],[.45,0],[.435,.12],[.38,.16],[.29,.15]].map(q=>new THREE.Vector2(q[0],q[1])),40);tireG.rotateX(Math.PI/2);
const wheels=[];
[[1.3,.88],[1.3,-.88],[-1.3,.88],[-1.3,-.88]].forEach(q=>{const w=new THREE.Group(),side=Math.sign(q[1]);
w.add(new THREE.Mesh(tireG,tireM));
const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.2,32),plastic);barrel.rotation.x=Math.PI/2;w.add(barrel);
const face=new THREE.Group();face.position.z=side*.13;
face.add(new THREE.Mesh(new THREE.TorusGeometry(.285,.024,8,40),chrome));
const hub=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.05,20),chrome);hub.rotation.x=Math.PI/2;face.add(hub);
for(let n=0;n<6;n++){const pv=new THREE.Group();pv.rotation.z=n*Math.PI/3;const spk=new THREE.Mesh(new THREE.BoxGeometry(.05,.24,.03),chrome);spk.position.y=.16;pv.add(spk);face.add(pv)}
w.add(face);w.position.set(q[0],.45,q[1]);car.add(w);wheels.push(w);
const arch=put(new THREE.CircleGeometry(.48,32,0,Math.PI),archM,q[0],.45,side*1.02);if(side<0)arch.rotation.y=Math.PI});
const shC=document.createElement('canvas');shC.width=shC.height=128;const shG=shC.getContext('2d'),shR=shG.createRadialGradient(64,64,4,64,64,64);shR.addColorStop(0,'rgba(0,0,0,.55)');shR.addColorStop(1,'rgba(0,0,0,0)');shG.fillStyle=shR;shG.fillRect(0,0,128,128);
const shadow=put(new THREE.PlaneGeometry(6,3.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shC),transparent:true,depthWrite:false}),0,.015,0);shadow.rotation.x=-Math.PI/2;
let hazard=null,fort=null,crt=null,plo=null,swt=null,safari=null,sel=0,want=0,loading=false,fw=[],cw=[],pw=[],tw=[],sww=[],swPaintMats=[],hazP=null,hazS=null;
const loadingMap={};
function setLoaderPill(msg){
  let el=document.getElementById('model-loader-pill');
  if(!msg){if(el)el.remove();return;}
  if(!el){
    el=document.createElement('div');
    el.id='model-loader-pill';
    el.style.cssText='position:fixed;top:76px;left:5vw;z-index:98;padding:8px 16px;border-radius:99px;background:var(--card);border:1px solid var(--acc);color:var(--fg);font:600 .85rem "Hanken Grotesk",sans-serif;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 8px 24px -6px var(--acc-glow);pointer-events:none;';
    document.body.appendChild(el);
  }
  el.textContent=msg;
}
if(THREE.GLTFLoader){try{
const proc=car.children.filter(o=>o!==shadow&&!o.userData.keep);

const std=(c,m,r,e)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,envMapIntensity:e||1});
const amber=new THREE.MeshStandardMaterial({color:0x6b3a00,emissive:0xff9a00,emissiveIntensity:0,roughness:.35,metalness:0}),lens=new THREE.MeshPhysicalMaterial({color:0xdfe8f5,metalness:0,roughness:.05,transparent:true,opacity:.4,envMapIntensity:2,depthWrite:false});
const MT={carpaint:body,black:std(0x101114,.2,.5),chrome:chrome,chrome_only:chrome,o:chrome,rim:std(0xc2c7d0,.9,.28,1.2),tire:std(0x121216,0,.92),'Material #18':std(0x2a2c31,.7,.5),grey:std(0x9aa0a8,.6,.4),windows_glass:glassM,r_glass:glassM,'Material #8':lens,r_tailight:lamp(0xd0121f,1),ind_tailighjt:amber,indicator_signal:amber,indicator_arrow:amber,'Material #164':plastic};
body.side=glassM.side=THREE.DoubleSide;
loadGLB('/models/fortuner.glb',g=>{g.scene.traverse(o=>{if(o.isMesh)o.material=MT[o.material.name]||plastic});
proc.forEach(o=>o.visible=false);const fwheels=[];g.scene.traverse(o=>{if(/^wheel/.test(o.name))fwheels.push(o)});fw=fwheels.slice();fort=g.scene;fort.visible=(want===0);car.add(fort);if(want===0){wheels.length=0;wheels.push(...fw);sel=0;}
const gt=document.createElement('canvas');gt.width=gt.height=64;const gc=gt.getContext('2d'),gg=gc.createRadialGradient(32,32,0,32,32,32);
gg.addColorStop(0,'rgba(255,230,160,1)');gg.addColorStop(.25,'rgba(255,170,20,.8)');gg.addColorStop(1,'rgba(255,140,0,0)');gc.fillStyle=gg;gc.fillRect(0,0,64,64);
const gm=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gt),transparent:true,depthWrite:false,blending:BL,opacity:0});
[[2.08,.5,.58,.5],[2.08,.5,-.58,.5],[-2.11,1.07,.59,.45],[-2.11,1.07,-.59,.45],[.62,1.18,.9,.3],[.62,1.18,-.9,.3]].forEach(q=>{const sp3=new THREE.Sprite(gm);sp3.position.set(q[0],q[1],q[2]);sp3.scale.set(q[3],q[3],1);car.add(sp3)});
const hf=new THREE.PointLight(0xffa000,0,4),hr=new THREE.PointLight(0xffa000,0,4);hf.position.set(2.3,.55,0);hr.position.set(-2.3,1,0);car.add(hf,hr);
hazard={m:amber,gm,l:[hf,hr]}})}catch(err2){console.warn('Fortuner model failed',err2)}}
/* Hyundai Creta, Maruti Swift and Tata Safari load on first selection, then share the same scroll-driven scene. */
const sw=$('#cs');
/* Creta hazards: same recipe as the Fortuner (pulsing amber lamps, glow sprites, two warm point lights), placed on the Creta's own
   corners: front bumper pods, outer tail-lamp blocks and the mirrors. Everything stays in the scene and is only faded, so switching cars never recompiles shaders. */
let hazC=null;
function makeCretaHazard(amberC){
const gt=document.createElement('canvas');gt.width=gt.height=64;const gc=gt.getContext('2d'),gg=gc.createRadialGradient(32,32,0,32,32,32);
gg.addColorStop(0,'rgba(255,230,160,1)');gg.addColorStop(.25,'rgba(255,170,20,.8)');gg.addColorStop(1,'rgba(255,140,0,0)');gc.fillStyle=gg;gc.fillRect(0,0,64,64);
const gm=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gt),transparent:true,depthWrite:false,blending:BL,opacity:0});
[[1.84,.54,.65,.34],[1.84,.54,-.65,.34],[-1.9,1.03,.63,.34],[-1.9,1.03,-.63,.34],[.66,1.07,.86,.22],[.66,1.07,-.86,.22]].forEach(q=>{const sp=new THREE.Sprite(gm);sp.position.set(q[0],q[1],q[2]);sp.scale.set(q[3],q[3],1);car.add(sp)});
const hf=new THREE.PointLight(0xffa000,0,4),hr=new THREE.PointLight(0xffa000,0,4);hf.position.set(2.05,.55,0);hr.position.set(-2.05,1,0);car.add(hf,hr);
hazC={m:amberC,gm,l:[hf,hr],k:[.4,.45,.35]}}   /* k scales lamp glow, halo and point light: a calmer flash than the Fortuner's */
function loadCreta(){if(loadingMap.creta||!THREE.GLTFLoader)return;loadingMap.creta=true;setLoaderPill('Loading Hyundai Creta 3D…');

loadGLB('/models/creta.glb',g=>{const amberC=new THREE.MeshStandardMaterial({color:0x6b3a00,emissive:0xff9a00,emissiveIntensity:0,roughness:.35,metalness:0});
g.scene.traverse(o=>{if(o.isMesh){const n=o.material.name;if(n==='BODYY')o.material=body;else if(n==='glass')o.material=glassM;else if(n==='indicator')o.material=amberC}});
cw=[];g.scene.traverse(o=>{if(/^wheel/.test(o.name))cw.push(o)});crt=g.scene;crt.visible=false;car.add(crt);makeCretaHazard(amberC);loadingMap.creta=false;setCar(want)},e=>{loadingMap.creta=false;setLoaderPill(null);console.warn('Creta model failed',e)})}
/* Volkswagen Polo GTI: parsed on first pick, like the Creta. Same wheels-roll, click-to-repaint and hazard behaviour. Its glow sprites and lights sit on the Polo's own
   indicators: the LED strips under the headlights, the lower bars of the tail lamps and the mirror caps. */
function makePoloHazard(amberP){
const gt=document.createElement('canvas');gt.width=gt.height=64;const gc=gt.getContext('2d'),gg=gc.createRadialGradient(32,32,0,32,32,32);
gg.addColorStop(0,'rgba(255,230,160,1)');gg.addColorStop(.25,'rgba(255,170,20,.8)');gg.addColorStop(1,'rgba(255,140,0,0)');gc.fillStyle=gg;gc.fillRect(0,0,64,64);
const gm=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gt),transparent:true,depthWrite:false,blending:BL,opacity:0});
[[1.64,.6,.62,.3],[1.64,.6,-.62,.3],[-1.68,.765,.61,.3],[-1.68,.765,-.61,.3],[.46,.93,.87,.2],[.46,.93,-.87,.2]].forEach(q=>{const sp=new THREE.Sprite(gm);sp.position.set(q[0],q[1],q[2]);sp.scale.set(q[3],q[3],1);car.add(sp)});
const hf=new THREE.PointLight(0xffa000,0,4),hr=new THREE.PointLight(0xffa000,0,4);hf.position.set(1.95,.6,0);hr.position.set(-1.95,.8,0);car.add(hf,hr);
hazP={m:amberP,gm,l:[hf,hr],k:[.4,.45,.35]}}
function loadPolo(){if(loadingMap.polo||!THREE.GLTFLoader)return;loadingMap.polo=true;setLoaderPill('Loading Volkswagen Polo 3D…');

loadGLB('/models/polo.glb',g=>{const amberP=new THREE.MeshStandardMaterial({color:0x6b3a00,emissive:0xff9a00,emissiveIntensity:0,roughness:.35,metalness:0});
g.scene.traverse(o=>{if(o.isMesh){const n=o.material.name;if(n==='BODYY')o.material=body;else if(n==='glass')o.material=glassM;else if(n==='indicator')o.material=amberP}});
pw=[];g.scene.traverse(o=>{if(/^wheel/.test(o.name))pw.push(o)});plo=g.scene;plo.visible=false;car.add(plo);makePoloHazard(amberP);loadingMap.polo=false;setCar(want)},e=>{loadingMap.polo=false;setLoaderPill(null);console.warn('Polo model failed',e)})}
/* The Swift file keeps the whole wheel set inside three meshes (tyre, rim, mechanics). Split every
   part into four wheels, so each tyre can roll on its hub and the front pair can steer. */
function splitSwiftWheel(node){
  const meshes=[];node.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position)meshes.push(o)});
  if(!meshes.length)return[];
  const spinners=[],v=new THREE.Vector3();
  meshes.forEach(m=>{
    const g=m.geometry,pos=g.attributes.position,index=g.index?g.index.array:null,total=index?index.length:pos.count;
    /* the Swift file stores positions as packed integers; getX() returns the raw value, so
       scale it to the real unit the shader uses (the material is normalised). */
    const arr=pos.array,nrm=pos.normalized||arr instanceof Int16Array||arr instanceof Int8Array;
    const k=nrm?(arr instanceof Int16Array?1/32767:arr instanceof Int8Array?1/127:1):1;
    const bb=new THREE.Box3().setFromBufferAttribute(pos);
    const cx=((bb.min.x+bb.max.x)/2)*k,cy=((bb.min.y+bb.max.y)/2)*k;
    const lists=[[],[],[],[]],boxes=[new THREE.Box3(),new THREE.Box3(),new THREE.Box3(),new THREE.Box3()];
    for(let i=0;i+2<total;i+=3){
      const a=index?index[i]:i,b=index?index[i+1]:i+1,c=index?index[i+2]:i+2;
      const q=((pos.getX(a)+pos.getX(b)+pos.getX(c))/3>=cx/k?1:0)+((pos.getY(a)+pos.getY(b)+pos.getY(c))/3>=cy/k?2:0);
      lists[q].push(a,b,c);
      boxes[q].expandByPoint(v.set(pos.getX(a)*k,pos.getY(a)*k,pos.getZ(a)*k));
      boxes[q].expandByPoint(v.set(pos.getX(b)*k,pos.getY(b)*k,pos.getZ(b)*k));
      boxes[q].expandByPoint(v.set(pos.getX(c)*k,pos.getY(c)*k,pos.getZ(c)*k));
    }
    const mat=Array.isArray(m.material)?m.material[0]:m.material;
    /* the mesh stays as the frame for the four new wheels, but it stops drawing its own copy */
    const hide=mat.clone();hide.visible=false;m.material=hide;
    lists.forEach((list,q)=>{
      if(!list.length)return;
      const centre=boxes[q].getCenter(new THREE.Vector3());
      const ng=new THREE.BufferGeometry();
      Object.keys(g.attributes).forEach(k=>ng.setAttribute(k,g.attributes[k]));
      ng.setIndex(list);
      const spin=new THREE.Group();spin.position.copy(centre);spin.userData.steerAxis='z';m.add(spin);
      const sub=new THREE.Mesh(ng,mat);sub.position.copy(centre).negate();spin.add(sub);
      spinners.push(spin);
    });
  });
  return spinners;
}
function loadSwift(){if(loadingMap.swift||!THREE.GLTFLoader)return;loadingMap.swift=true;setLoaderPill('Loading Maruti Suzuki Swift 3D…');

loadGLB('/models/swift.glb',g=>{const bounds=new THREE.Box3().setFromObject(g.scene),center=bounds.getCenter(new THREE.Vector3()),floor=bounds.min.y,sz=bounds.getSize(new THREE.Vector3()),maxDim=Math.max(sz.x,sz.y,sz.z)||1;
g.scene.position.set(-center.x,-floor,-center.z);swt=new THREE.Group();swt.scale.setScalar(3.84/maxDim);swt.rotation.y=Math.PI/2;swt.add(g.scene);swt.visible=false;car.add(swt);
swPaintMats=[];g.scene.traverse(o=>{if(o.isMesh){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(/carpaint/i.test(m.name||'')){m.emissive.setRGB(0,0,0);swPaintMats.push(m)}if(m.name==='Plast_Parts'||m.name==='Black_Plst_Parts'){m.emissive.setRGB(0,0,0);m.color.setHex(m.name==='Plast_Parts'?0x171a1f:0x101216);m.roughness=.62}if(m.emissive&&m.emissive.b>m.emissive.r*1.25&&m.emissive.b>m.emissive.g*1.15)m.emissive.setRGB(0,0,0);if(m.name==='Light_Black_Plst_AO'){m.color.setHex(0x101216)}if(m.name==='HeadLight'){m.color.setHex(0xfff5dc);m.emissive.setHex(0xffdfa0);m.emissiveIntensity=1.1}})}});swPaintMats.forEach(m=>m.color.copy(SWRED));
const amberS=new THREE.MeshStandardMaterial({color:0x6b3a00,emissive:0xff9a00,emissiveIntensity:0,roughness:.35,metalness:0});
const gt=document.createElement('canvas');gt.width=gt.height=64;const gc=gt.getContext('2d'),gg=gc.createRadialGradient(32,32,0,32,32,32);gg.addColorStop(0,'rgba(255,230,160,1)');gg.addColorStop(.25,'rgba(255,170,20,.8)');gg.addColorStop(1,'rgba(255,140,0,0)');gc.fillStyle=gg;gc.fillRect(0,0,64,64);
const gm=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gt),transparent:true,depthWrite:false,blending:BL,opacity:0});
[[1.72,.56,.62,.32],[1.72,.56,-.62,.32],[-1.72,.72,.62,.32],[-1.72,.72,-.62,.32],[.48,1.05,.88,.2],[.48,1.05,-.88,.2]].forEach(q=>{const sp=new THREE.Sprite(gm);sp.position.set(q[0],q[1],q[2]);sp.scale.set(q[3],q[3],1);car.add(sp)});
const hf=new THREE.PointLight(0xffa000,0,4),hr=new THREE.PointLight(0xffa000,0,4);hf.position.set(1.9,.55,0);hr.position.set(-1.9,.75,0);car.add(hf,hr);hazS={m:amberS,gm,l:[hf,hr],k:[.5,.5,.4]};
/* split the one-piece wheel meshes into four separate wheels before the car is shown */
const wheelNodes=[];g.scene.traverse(o=>{if(/WHEEL/i.test(o.name||''))wheelNodes.push(o)});
const inner=n=>{for(let p=n.parent;p;p=p.parent)if(wheelNodes.indexOf(p)>=0)return true;return false};
sww=[];wheelNodes.filter(n=>!inner(n)).forEach(n=>{sww.push(...splitSwiftWheel(n))});
loadingMap.swift=false;setCar(want)},e=>{loadingMap.swift=false;setLoaderPill(null);console.warn('Swift model failed',e)})}
const SAFARI_PAINT={black:0x090b0f,gold:0xb28636,white:0xe9e7e1};
const SAFARI_FINISH={black:{metalness:.14,roughness:.31},gold:{metalness:.43,roughness:.29},white:{metalness:.1,roughness:.34}};
let safariPaintKind='black',safariPaintMats=[];
function setSafariPaint(kind){safariPaintKind=Object.prototype.hasOwnProperty.call(SAFARI_PAINT,kind)?kind:'black';const spec=SAFARI_FINISH[safariPaintKind];safariPaintMats.forEach(m=>{m.color.setHex(SAFARI_PAINT[safariPaintKind]);m.metalness=spec.metalness;m.roughness=spec.roughness;m.envMapIntensity=1.05});}
function loadSafari(){if(loadingMap.safari||!THREE.GLTFLoader)return;loadingMap.safari=true;setLoaderPill('Loading Tata Safari 3D…');loadGLB('/models/safari.glb',g=>{const bounds=new THREE.Box3().setFromObject(g.scene),center=bounds.getCenter(new THREE.Vector3()),floor=bounds.min.y,sz=bounds.getSize(new THREE.Vector3()),maxDim=Math.max(sz.x,sz.y,sz.z)||1;g.scene.position.set(-center.x,-floor,-center.z);safariPaintMats=[];g.scene.traverse(o=>{if(o.isMesh){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.name==='primary'){safariPaintMats.push(m)}if(/front.*light|headlight|headlamp/i.test(m.name)){m.map=null;m.color.setHex(0xfff3dc);m.emissive.setHex(0xffdda6);m.emissiveIntensity=.9;m.needsUpdate=true}if(/rear.*light|tailight|taillight/i.test(m.name)){m.color.setHex(0xff3025);m.emissive.setHex(0xff241a);m.emissiveIntensity=.42}})}});const lightGlassNames=['headlight_glass','lights_1','safari_bo_lights_glass'];lightGlassNames.forEach(n=>{const q=g.scene.getObjectByName(n);if(q&&q.isMesh){q.material=Array.isArray(q.material)?q.material.map(m=>m.clone()):q.material.clone();const arr=Array.isArray(q.material)?q.material:[q.material];arr.forEach(m=>{m.map=null;m.color.setHex(0xffffff);m.transparent=true;m.opacity=.22;m.depthWrite=false;m.metalness=0;m.roughness=.2;m.needsUpdate=true})}});setSafariPaint(safariPaintKind);safari=new THREE.Group();safari.scale.setScalar(4.65/maxDim);safari.rotation.y=-Math.PI/2;safari.add(g.scene);

safari.visible=false;car.add(safari);tw=[];g.scene.traverse(o=>{if(/^wheel_(?:fr|fl|rr|rl)$/i.test(o.name))tw.push(o)});loadingMap.safari=false;setCar(want)},e=>{loadingMap.safari=false;setLoaderPill(null);console.warn('Safari model failed',e)})}const hon=new THREE.Group(),hw=[];hon.visible=false;car.add(hon);
const hp=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);hon.add(o);return o};
hp(ex(p=>{p.moveTo(-2.1,.36);p.lineTo(2.05,.36);p.quadraticCurveTo(2.22,.38,2.22,.55);p.lineTo(2.2,.74);p.quadraticCurveTo(2.15,.88,1.9,.9);p.lineTo(1.1,.96);p.lineTo(-1.55,.98);p.lineTo(-2,.96);p.quadraticCurveTo(-2.24,.92,-2.24,.7);p.lineTo(-2.22,.5);p.quadraticCurveTo(-2.2,.36,-2.1,.36)},1.72,.08,.14),body);
hp(ex(p=>{p.moveTo(1.12,1);p.lineTo(.5,1.45);p.quadraticCurveTo(.4,1.5,.2,1.5);p.lineTo(-.55,1.5);p.quadraticCurveTo(-.8,1.48,-1,1.34);p.lineTo(-1.5,1)},1.42,.03,.04),glassM);
hp(ex(p=>{p.moveTo(.48,1.45);p.lineTo(.2,1.56);p.lineTo(-.55,1.56);p.lineTo(-.95,1.38)},1.44,.04,.05),body);
const pl=(a,b,c,d)=>[1,-1].forEach(k=>{const m=hp(new THREE.BoxGeometry(Math.hypot(c-a,d-b),.07,.09),body,(a+c)/2,(b+d)/2,k*.72);m.rotation.z=Math.atan2(d-b,c-a)});pl(1.12,1,.5,1.45);pl(-1.5,1,-.95,1.38);pl(-.3,1,-.3,1.5);
hp(new THREE.BoxGeometry(.06,.14,1.3),plastic,2.2,.46,0);hp(new THREE.BoxGeometry(.04,.05,1.1),chrome,2.24,.62,0);hp(new THREE.BoxGeometry(.02,.08,.12),bm(0xcc0000),2.26,.64,0);hp(new THREE.BoxGeometry(.03,.04,.8),lamp(0xff1133,1.6),-2.25,.86,0);
[1,-1].forEach(k=>{hp(new THREE.SphereGeometry(.2,20,12),lamp(0xfff4dd,1.6),2.14,.82,k*.62).scale.set(.35,.45,2);hp(new THREE.SphereGeometry(.2,20,12),lamp(0xff1133,2),-2.2,.84,k*.64).scale.set(.3,.4,2);hp(new THREE.BoxGeometry(3.4,.12,.03),plastic,0,.42,k*.88);hp(new THREE.SphereGeometry(.1,16,10),body,.75,1.1,k*.84).scale.set(1.1,.7,1.5)});
[[1.35,.86],[1.35,-.86],[-1.35,.86],[-1.35,-.86]].forEach(q=>{const w=new THREE.Group();w.add(new THREE.Mesh(tireG,tireM));const r=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.2,32),chrome);r.rotation.x=Math.PI/2;w.add(r);for(let n=0;n<5;n++){const sp=new THREE.Mesh(new THREE.BoxGeometry(.05,.5,.03),plastic);sp.rotation.z=n*Math.PI/2.5;sp.position.z=Math.sign(q[1])*.11;w.add(sp)}w.position.set(q[0],.45,q[1]);hon.add(w);hw.push(w)});
const BR={toyota:[0,'Toyota Fortuner','Full-size SUV, 7 seats'],suzuki:[3,'Maruti Suzuki Swift','Hatchback, 5 seats'],honda:[5,'Honda City','Sedan, 5 seats'],vw:[2,'Volkswagen Polo','Hatchback, 5 seats'],tata:[4,'Tata Safari','Full-size SUV, 6 to 7 seats']};
let VIEW=false,vyaw=-.6,vdrag=false,lx=0,vmv=0;const vw=$('#vw');
function showBrand(k){const b=BR[k];setCar(b[0]);$('#vn').textContent=b[1];$('#vs').textContent=b[2];$('#vl').innerHTML=document.querySelector('.bb[data-b="'+k+'"] svg').outerHTML;const m=$('#vm');m.hidden=false;const t=setInterval(()=>{if(sel===b[0]||!VIEW){m.hidden=true;clearInterval(t)}},150)}
function openBrand(k){VIEW=true;vyaw=-.6;document.body.classList.add('vwing');vw.hidden=false;showBrand(k);$('#vb').focus()}
function closeBrand(){VIEW=false;document.body.classList.remove('vwing');vw.hidden=true}
function switchBg(k){const b=BR[k];setCar(b[0]);window.scrollTo({top:0,behavior:'smooth'});}document.querySelectorAll('.bb').forEach(b=>b.onclick=()=>switchBg(b.dataset.b));$('#vb').onclick=closeBrand;
addEventListener('keydown',e=>{if(e.key==='Escape'&&VIEW)closeBrand()});
vw.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;vdrag=true;vmv=0;lx=e.clientX});
addEventListener('pointermove',e=>{if(vdrag){vyaw+=(e.clientX-lx)*.012;vmv+=Math.abs(e.clientX-lx);lx=e.clientX}});
addEventListener('pointerup',()=>{if(vdrag&&vmv>4)addEventListener('click',e=>e.stopImmediatePropagation(),{capture:true,once:true});vdrag=false});
const seg=$('#seg');seg.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;setCar(+b.dataset.i)};
const IDX_TO_BRAND={0:'toyota',2:'vw',3:'suzuki',4:'tata',5:'honda'};
function setCar(i){want=i;sw.querySelectorAll('button').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',k===i)});
seg.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',+c.dataset.i===i));
const bk=IDX_TO_BRAND[i];document.querySelectorAll('.bb').forEach(x=>x.classList.toggle('active',x.dataset.b===bk));
if(i===1&&!crt)return loadCreta();if(i===2&&!plo)return loadPolo();if(i===3&&!swt)return loadSwift();if(i===4&&!safari)return loadSafari();setLoaderPill(null);sel=i;if(fort)fort.visible=i===0;if(crt)crt.visible=i===1;if(plo)plo.visible=i===2;if(swt)swt.visible=i===3;if(safari)safari.visible=i===4;if(hon)hon.visible=i===5;wheels.length=0;wheels.push(...(i===0?fw:i===1?cw:i===2?pw:i===3?sww:i===4?tw:i===5?hw:[]))}
sw.onclick=e=>{const b=e.target.closest('button');if(b){if(VIEW&&b.dataset.b)showBrand(b.dataset.b);else setCar(+b.dataset.i)}};
const flC=document.createElement('canvas');flC.width=flC.height=256;const flX=flC.getContext('2d'),flG=flX.createRadialGradient(128,128,0,128,128,128);
flG.addColorStop(0,dk?'rgba(120,145,190,.30)':'rgba(255,255,255,.9)');flG.addColorStop(.55,dk?'rgba(120,145,190,.10)':'rgba(255,255,255,.35)');flG.addColorStop(1,'rgba(255,255,255,0)');flX.fillStyle=flG;flX.fillRect(0,0,256,256);
const studioFloor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(flC),transparent:true,depthWrite:false}));studioFloor.rotation.x=-Math.PI/2;studioFloor.position.y=.004;S.add(studioFloor);
const cl=(a,l,h)=>Math.min(Math.max(a,l),h),ss=a=>a*a*(3-2*a);
/* The camera stays put. The car drives along a curve that is tied to scroll position:
   top-left of the screen at the top of the page, through the middle, to the bottom at the end.
   PTS are the spots on screen (-1..1) where the car touches the ground; they are projected onto
   the ground plane, so the path keeps its shape on every screen size. */
const CAM={h:4.2,d:12.5,ly:1.15},CB=new THREE.PerspectiveCamera(38,1,.1,200),PL=new THREE.Plane(new THREE.Vector3(0,1,0),0),RR=new THREE.Raycaster(),q2=new THREE.Vector2();
const PTS=[[.34,-.06],[-.36,-.05],[.32,-.12],[-.36,-.18],[.32,-.25],[.06,-.52]];
const crm=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
const curve=u=>{const n=PTS.length-1,f=cl(u,0,1)*n,i=Math.min(Math.floor(f),n-1),t=f-i,P=j=>PTS[cl(j,0,n)];return[0,1].map(k=>crm(P(i-1)[k],P(i)[k],P(i+1)[k],P(i+2)[k],t))};
let XS=1;
const spot=(u,o)=>{const c=curve(u);RR.setFromCamera(q2.set(c[0]*XS,c[1]),CB);RR.ray.intersectPlane(PL,o);return o};
const goE=$('#go'),prog=()=>cl(scrollY/Math.max(1,goE.offsetTop+goE.offsetHeight-innerHeight),0,1);
const size=()=>{R.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.5),2));R.setSize(innerWidth,innerHeight);const a=innerWidth/innerHeight;C.aspect=CB.aspect=a;XS=a<1?.78:1;C.updateProjectionMatrix();CB.updateProjectionMatrix();
CB.position.set(0,CAM.h,CAM.d);CB.lookAt(0,CAM.ly,0);CB.updateMatrixWorld(true)};
addEventListener('resize',size);size();
const RC=new THREE.Raycaster(),mv2=new THREE.Vector2(),IA='a,button,input,select,textarea,label,summary,[role=button],.chip',PW=new THREE.Color(0xe8eaed),PB=new THREE.Color(0x0c0d10),SWRED=new THREE.Color(0xc4162b),SWBLUE=new THREE.Color(0x003cff);
let paintT=0,paint=0,swiftPaintT=0,swiftPaint=0,hvT=0;
const onCar=(x,y)=>{mv2.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);RC.setFromCamera(mv2,C);
return RC.intersectObject(car,true).some(h=>{if(h.object.isSprite||h.object===shadow)return false;for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true})};
addEventListener('click',e=>{if(e.target.closest&&e.target.closest(IA))return;if(String(getSelection()))return;if(onCar(e.clientX,e.clientY)){if(sel===3)swiftPaintT=swiftPaintT?0:1;else if(sel===4)setSafariPaint(({black:'gold',gold:'white',white:'black'})[safariPaintKind]);else if(sel<3||sel===5)paintT=paintT?0:1}});
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const n=performance.now();if(n-hvT<90)return;hvT=n;
document.documentElement.style.cursor=!(e.target.closest&&e.target.closest(IA))&&onCar(e.clientX,e.clientY)?'pointer':''});
let t0=performance.now(),born=t0,ph=Math.PI*.25,pit=0,vs=0,ppx=null,ppz=0,sYaw=0,lastYaw=0,steer=0;
const wv=new THREE.Vector3();
const W0=new THREE.Vector3(),W1=new THREE.Vector3(),W2=new THREE.Vector3();
car.rotation.order='YZX';
function frame(now){requestAnimationFrame(frame);
const dt=Math.min((now-t0)/1000,.05)||.016;t0=now;
const ie=reduce?1:1-Math.pow(1-Math.min((now-born)/2800,1),3);
boost*=Math.exp(-dt*1.5);if(VIEW&&!vdrag&&!reduce)vyaw+=dt*.45;
const mFact=1-Math.exp(-dt*4.5);mx+=(tmx-mx)*mFact;my+=(tmy-my)*mFact;
/* scroll position -> place on the path (smoothed, so the car glides and coasts to a stop) */
/* The car runs right to left, then back again, on a soft bend. The road is never a straight
   line: the nose swings round at each end, so the car turns and drives back the other way. */
if(!reduce)ph+=dt*.35;
const ar=innerWidth/innerHeight,portrait=ar<1;
const PX=portrait?2.6:4.8,PZ=portrait?.8:1.1;
const tYaw=VIEW?vyaw:Math.atan2(PZ*Math.sin(ph),PX*Math.cos(ph));
if(Math.abs(tYaw-sYaw)>Math.PI)sYaw+=Math.sign(tYaw-sYaw)*2*Math.PI;sYaw+=(tYaw-sYaw)*(1-Math.exp(-dt*7));
const yaw=sYaw,px=VIEW?0:PX*Math.sin(ph),pz=VIEW?0:-6.2+PZ*Math.cos(ph);
if(ppx===null){ppx=px;ppz=pz}
const ds=(px-ppx)*Math.cos(yaw)-(pz-ppz)*Math.sin(yaw);ppx=px;ppz=pz;   /* signed distance driven along the car's heading this frame */
const vp=ds/dt;vs+=(vp-vs)*.08;pit+=(cl((vp-vs)*.012,-.035,.035)-pit)*.1;
car.scale.setScalar(VIEW?cl(ar*.85,.7,1.45):1);
car.position.set(px,reduce?0:Math.sin(now/90)*.004*cl(Math.abs(vp),0,3),pz);
car.rotation.y=yaw+mx*.1;car.rotation.z=pit-mx*.02;car.rotation.x=0;
studioFloor.position.set(px,.004,pz);L2.position.set(px-5,2,pz-4);L3.position.set(px+5,2,pz+5);
C.position.set(CB.position.x+mx*.7,CB.position.y-my*.4,CB.position.z);C.lookAt(0,CAM.ly,0);
/* wheels roll by the real distance driven: forward when scrolling down, backward when scrolling up */
const spin=cl(ds/(sel===2?.292:.34),-.6,.6);wheels.forEach(w=>{if(sel===4)w.rotation.x-=spin;else if(sel===3)w.rotation.x+=spin;else w.rotation.z-=spin});
/* steering: as the car turns, its front wheels turn with it, like a real car */
const dYaw=(yaw-lastYaw)/(dt||.016);lastYaw=yaw;
const wantSteer=VIEW?0:cl(dYaw*.22,-.55,.55);steer+=(wantSteer-steer)*(1-Math.exp(-dt*9));
car.updateMatrixWorld(true);
wheels.forEach(w=>{
  w.getWorldPosition(wv);car.worldToLocal(wv);
  const s=wv.x>0?steer:0;
  if(w.userData.steerAxis==='z'){w.rotation.z=s;return}
  if(w.userData.baseY===undefined)w.userData.baseY=w.rotation.y||0;
  w.rotation.y=w.userData.baseY+s});
const hv=reduce?.8:cl(Math.sin(now/111.4)*3+.5,0,1);   /* hazards blink on the car on show; the other car's glow and lights are held at zero */
[[hazard,sel===0],[hazC,sel===1],[hazP,sel===2],[hazS,sel===3]].forEach(([h,on])=>{if(h){const v=on?hv:0,k=h.k||[1,1,1];h.m.emissiveIntensity=v*2.2*k[0];h.gm.opacity=v*(dk?.75:.45)*k[1];h.l.forEach(l=>l.intensity=v*.9*k[2])}});
if(Math.abs(paintT-paint)>.002){paint+=(paintT-paint)*(1-Math.exp(-dt*7));body.color.copy(PW).lerp(PB,paint);body.roughness=.32-.12*paint;body.metalness=.1+.25*paint}swiftPaint+=(swiftPaintT-swiftPaint)*(1-Math.exp(-dt*7));swPaintMats.forEach(m=>m.color.copy(SWRED).lerp(SWBLUE,swiftPaint));
R.render(S,C)}
requestAnimationFrame(frame);
}catch(err){console.warn('3D scene unavailable',err)}
