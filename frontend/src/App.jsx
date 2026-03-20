import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function App() {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(null);
  const [navScrolled, setNavScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setNavScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, observerOptions);

    document.querySelectorAll('.fade-up').forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const features = [
    { icon: '💰', name: 'Cost Estimator', desc: 'Itemized AI cost breakdowns in seconds. Labor, materials, equipment, contingency.', tag: 'GenAI Core' },
    { icon: '📅', name: 'Schedule Optimizer', desc: 'Phase-wise Gantt timelines with critical path analysis and resource allocation.', tag: 'GenAI Core' },
    { icon: '⚠️', name: 'Failure Predictor', desc: 'ML model predicts budget overrun and delay probability before day one.', tag: '★ New', isNew: true },
    { icon: '🗺️', name: 'Location Intelligence', desc: 'Google Maps + AI site risk analysis for seismic, flood, and environmental factors.', tag: 'GenAI Core' },
    { icon: '🛡️', name: 'Resilience Score', desc: 'Composite multi-dimension safety rating for earthquake, flood, heat, climate risk.', tag: 'GenAI Core' },
    { icon: '📐', name: 'Blueprint Generator', desc: 'AI-generated floor plans and architectural layouts from project specifications.', tag: '★ New', isNew: true },
    { icon: '🤖', name: 'AI Copilot', desc: 'Conversational planning assistant with full project context and recommendations.', tag: 'GenAI Core' },
    { icon: '🔄', name: 'What-If Analysis', desc: 'Compare scenarios side-by-side. Adjust variables and see instant impact on estimates.', tag: 'GenAI Core' }
  ];

  const faqs = [
    { q: 'How accurate are the cost estimates?', a: 'Our Random Forest model trained on 50,000+ verified Indian construction projects achieves 94% accuracy. It accounts for regional material costs, labor rates, logistics, and inflation patterns specific to your location.' },
    { q: 'Is the Failure Predictor a real ML model?', a: 'Yes. We use gradient boosting (XGBoost) on verified historical project data. The model predicts cost overrun, schedule delay, and safety risks using 15+ project parameters, historical performance, and live market conditions.' },
    { q: 'How does weather data affect predictions?', a: 'We integrate live weather APIs to model monsoon risk, temperature extremes, and construction window availability. This data feeds directly into schedule and cost predictions, making them location and season-specific.' },
    { q: 'Can I use this for international projects?', a: 'Currently, BuildAtlas is optimized for Indian construction markets with regional cost data, regulatory compliance, and climate patterns. International expansion is in our roadmap.' },
    { q: 'What building types are supported?', a: 'We support residential (2-50 stories), commercial office, retail, warehouses, hospitality, and institutional buildings. Specialized structures (hospitals, data centers) require custom model training.' },
    { q: 'How do I deploy this for my team?', a: 'Enterprise customers can deploy BuildAtlas on-premise, via private cloud, or use our managed SaaS. We handle migration, training, and integration with your existing tools (Revit, Excel, project management software).' }
  ];

  const styles = {
    body: { fontFamily: "'DM Sans', sans-serif", background: '#080A0F', color: '#F0F2F8', lineHeight: 1.6, position: 'relative', overflow: 'hidden' },
    noiseOverlay: { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='400' height='400' filter='url(%23noiseFilter)' opacity='0.03'/%3E%3C/svg%3E\")", pointerEvents: 'none', zIndex: 1 },
    container: { maxWidth: '1280px', margin: '0 auto', padding: isMobile ? '0 1rem' : '0 2rem', position: 'relative', zIndex: 2 },
    nav: { position: 'sticky', top: 0, zIndex: 100, background: 'rgba(8, 10, 15, 0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid transparent', transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)' },
    navScrolled: { borderBottomColor: 'rgba(255, 255, 255, 0.06)' },
    navContent: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.5rem 0' },
    logo: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem', textDecoration: 'none', color: '#F0F2F8' },
    logoAccent: { color: '#F5A623' },
    navCenter: { display: isMobile ? 'none' : 'flex', gap: '2rem', position: 'absolute', left: '50%', transform: 'translateX(-50%)' },
    navLink: { color: '#6B7280', textDecoration: 'none', fontWeight: 500, transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)', cursor: 'pointer' },
    navRight: { display: isMobile ? 'none' : 'flex', gap: '1rem' },
    hamburger: { display: isMobile ? 'flex' : 'none', flexDirection: 'column', gap: '0.4rem', background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.5rem' },
    hamburgerLine: { width: '24px', height: '2px', background: '#F0F2F8', borderRadius: '1px', transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)' },
    mobileMenu: { display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem 0', borderTop: '1px solid rgba(255, 255, 255, 0.06)', background: 'rgba(8, 10, 15, 0.95)', backdropFilter: 'blur(10px)' },
    mobileMenuLink: { color: '#6B7280', textDecoration: 'none', fontWeight: 500, padding: '0.75rem 0', transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)', cursor: 'pointer', borderBottom: '1px solid rgba(255, 255, 255, 0.03)' },
    button: { fontFamily: "'Syne', sans-serif", fontWeight: 700, cursor: 'pointer', transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)', border: 'none', borderRadius: '8px', padding: isMobile ? '0.75rem 1.5rem' : '0.875rem 1.75rem', fontSize: isMobile ? '0.85rem' : '0.95rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' },
    btnPrimary: { background: '#F5A623', color: '#000', boxShadow: '0 4px 16px rgba(245, 166, 35, 0.2)' },
    btnGhost: { background: 'transparent', color: '#F0F2F8', border: '1px solid rgba(255, 255, 255, 0.06)' },
    hero: { minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: isMobile ? '2rem 0' : '4rem 0', position: 'relative', overflow: 'hidden' },
    heroBg: { position: 'absolute', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(245, 166, 35, 0.08) 0%, transparent 70%)', borderRadius: '50%', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none', zIndex: 0 },
    heroBadge: { marginBottom: '1.5rem' },
    badge: { display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '20px', background: 'rgba(245, 166, 35, 0.08)', border: '1px solid rgba(245, 166, 35, 0.2)', fontSize: '0.75rem', fontFamily: "'JetBrains Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.05em', color: '#F5A623' },
    dotPulse: { display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#22C55E', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' },
    h1: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: isMobile ? '2rem' : '4.5rem', lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: '1.5rem', position: 'relative', zIndex: 1 },
    h2: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: isMobile ? '1.75rem' : '2.5rem', lineHeight: 1.2, letterSpacing: '-0.02em' },
    h3: { fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: isMobile ? '1.25rem' : '1.5rem', marginBottom: '1.5rem' },
    accent: { color: '#F5A623' },
    heroSubtext: { fontSize: isMobile ? '0.95rem' : '1.125rem', color: '#6B7280', marginBottom: '2.5rem', lineHeight: 1.7, position: 'relative', zIndex: 1, maxWidth: '560px', margin: '0 auto 2.5rem' },
    heroButtons: { display: 'flex', gap: '1rem', justifyContent: isMobile ? 'flex-start' : 'center', marginBottom: '4rem', flexWrap: 'wrap', position: 'relative', zIndex: 1 },
    playIcon: { width: '20px', height: '20px', borderRadius: '50%', border: '1.5px solid currentColor', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px' },
    mockupCard: { background: '#111827', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '12px', padding: '2rem', backdropFilter: 'blur(10px)', boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4)', animation: 'float 4s ease-in-out infinite', maxWidth: '800px' },
    mockupBar: { display: 'flex', gap: '1rem', marginBottom: '1.5rem' },
    mockupItem: { flex: 1, height: '3rem', background: 'linear-gradient(135deg, rgba(245, 166, 35, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' },
    mockupContent: { height: '12rem', background: 'linear-gradient(180deg, rgba(245, 166, 35, 0.03) 0%, transparent 100%)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' },
    stats: { display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(200px, 1fr))', gap: isMobile ? '2rem' : '3rem', padding: '3rem 0', borderTop: '1px solid rgba(255, 255, 255, 0.06)', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', margin: '4rem 0', textAlign: 'center' },
    statItem: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
    statNumber: { fontFamily: "'Syne', sans-serif", fontSize: '2rem', fontWeight: 800, color: '#F5A623', marginBottom: '0.5rem', textShadow: '0 0 30px rgba(245, 166, 35, 0.3)' },
    statLabel: { fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', textTransform: 'uppercase', color: '#6B7280', letterSpacing: '0.05em' },
    mono: { fontFamily: "'JetBrains Mono', monospace", fontWeight: 500, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#F5A623', display: 'block', marginBottom: '0.5rem' },
    sectionLabel: { textAlign: 'center', marginBottom: '1rem' },
    featuresGrid: { display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginBottom: '4rem' },
    fadeUp: { opacity: 0, transform: 'translateY(30px)' },
    howItWorks: { textAlign: 'center', marginBottom: '4rem' },
    steps: { display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? '2rem' : '3rem', marginTop: '3rem', position: 'relative' },
    step: { position: 'relative', zIndex: 1 },
    stepBadge: { width: '60px', height: '60px', borderRadius: '50%', background: '#F5A623', color: '#000', fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 8px 24px rgba(245, 166, 35, 0.3)' },
    stepTitle: { fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '1.15rem', marginBottom: '0.5rem' },
    stepDesc: { color: '#6B7280', fontSize: '0.9rem' },
    showcase: { display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? '2rem' : '4rem', alignItems: 'center', margin: isMobile ? '3rem 0' : '6rem 0' },
    showcaseReversed: { display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? '2rem' : '4rem', alignItems: 'center', margin: isMobile ? '3rem 0' : '6rem 0', direction: isMobile ? 'ltr' : 'rtl' },
    showcaseText: { direction: 'ltr' },
    showcasePara: { color: '#6B7280', marginBottom: '1.5rem', lineHeight: 1.8 },
    showcaseList: { listStyle: 'none' },
    showcaseVisual: { background: '#111827', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '12px', padding: '2rem', minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'space-around' },
    pricing: { margin: isMobile ? '3rem 0' : '6rem 0', textAlign: 'center' },
    pricingCards: { display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '3rem' },
    faq: { margin: isMobile ? '3rem 0' : '6rem 0', maxWidth: '700px', marginLeft: 'auto', marginRight: 'auto' },
    faqItem: { border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '8px', marginBottom: '1rem', overflow: 'hidden', transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)', cursor: 'pointer' },
    faqItemOpen: { borderColor: 'rgba(255, 255, 255, 0.12)' },
    faqQuestion: { padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255, 255, 255, 0.01)', transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)', fontFamily: "'Syne', sans-serif", fontWeight: 600 },
    faqToggle: { color: '#F5A623', fontWeight: 700, fontSize: '1.5rem', transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)' },
    faqToggleOpen: { transform: 'rotate(45deg)' },
    faqAnswer: { padding: '0 1.5rem 1.5rem', color: '#6B7280', lineHeight: 1.8, animation: 'slideDown 300ms ease-out' },
    ctaBanner: { background: '#111827', border: '2px solid #F5A623', borderRadius: '12px', padding: '3rem', textAlign: 'center', margin: '6rem 0', position: 'relative', overflow: 'hidden', boxShadow: '0 0 40px rgba(245, 166, 35, 0.1)' },
    ctaButtons: { display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' },
    footer: { borderTop: '1px solid rgba(255, 255, 255, 0.06)', padding: '3rem 0', marginTop: '6rem', color: '#6B7280' },
    footerContent: { display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr repeat(3, 1fr)', gap: isMobile ? '2rem' : '3rem', marginBottom: '3rem' },
    footerBrand: { color: '#6B7280' },
    footerCol: { color: '#6B7280' },
    footerLink: { color: '#6B7280', textDecoration: 'none', fontSize: '0.9rem', transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)', cursor: 'pointer' },
    footerBottom: { borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '2rem', display: 'flex', justifyContent: isMobile ? 'flex-start' : 'space-between', alignItems: isMobile ? 'flex-start' : 'center', flexWrap: 'wrap', gap: '1rem', fontSize: isMobile ? '0.75rem' : '0.85rem', flexDirection: isMobile ? 'column' : 'row' },
    socialLinks: { display: 'flex', gap: '1.5rem' },
    socialLink: { width: '32px', height: '32px', borderRadius: '50%', border: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6B7280', textDecoration: 'none', transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)' }
  };

  return (
    <div style={styles.body}>
      <div style={styles.noiseOverlay}></div>
      
      <nav style={{...styles.nav, ...(navScrolled && styles.navScrolled)}}>
        <div style={styles.container}>
          <div style={styles.navContent}>
            <a href="#" style={styles.logo}>Build<span style={styles.logoAccent}>Atlas</span></a>
            {!isMobile && (<><div style={styles.navCenter}><a href="#features" style={styles.navLink}>Platform</a><a href="#features" style={styles.navLink}>Features</a><a href="#pricing" style={styles.navLink}>Pricing</a><a href="#faq" style={styles.navLink}>Docs</a></div><div style={styles.navRight}><button style={{...styles.button, ...styles.btnGhost}}>Sign in</button><button style={{...styles.button, ...styles.btnPrimary}}>Start Free</button></div></>)}
            {isMobile && (<button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={styles.hamburger}><span style={styles.hamburgerLine}></span><span style={styles.hamburgerLine}></span><span style={styles.hamburgerLine}></span></button>)}
          </div>
          {isMobile && mobileMenuOpen && (<div style={styles.mobileMenu}><a href="#features" style={styles.mobileMenuLink} onClick={() => setMobileMenuOpen(false)}>Platform</a><a href="#features" style={styles.mobileMenuLink} onClick={() => setMobileMenuOpen(false)}>Features</a><a href="#pricing" style={styles.mobileMenuLink} onClick={() => setMobileMenuOpen(false)}>Pricing</a><a href="#faq" style={styles.mobileMenuLink} onClick={() => setMobileMenuOpen(false)}>Docs</a><button style={{...styles.button, ...styles.btnGhost, width: '100%', marginTop: '0.5rem'}}>Sign in</button><button style={{...styles.button, ...styles.btnPrimary, width: '100%', marginTop: '0.5rem'}}>Start Free</button></div>)}
        </div>
      </nav>

      <section style={styles.hero}>
        <div style={styles.heroBg}></div>
        <div style={styles.container}>
          <div className="fade-up" style={{...styles.fadeUp, opacity: 0}}>
            <div style={styles.heroBadge}><span style={styles.badge}><span style={styles.dotPulse}></span>Now in Beta — AI Construction Intelligence</span></div>
            <h1 style={styles.h1}>Build Smarter. Plan Faster. <span style={styles.accent}>Risk Less.</span></h1>
            <p style={styles.heroSubtext}>BuildAtlas transforms raw project specs into intelligent cost estimates, optimized schedules, and ML-powered risk predictions — in seconds.</p>
            <div style={styles.heroButtons}>
              <button onClick={() => navigate('/app')} style={{...styles.button, ...styles.btnPrimary}}>Start Planning Free →</button>
              <button style={{...styles.button, ...styles.btnGhost}}><span style={styles.playIcon}>▶</span>Watch Demo</button>
            </div>
          </div>
          <div className="fade-up" style={{...styles.fadeUp, marginTop: '3rem', opacity: 0}}>
            <div style={styles.mockupCard}>
              <div style={styles.mockupBar}><div style={styles.mockupItem}></div><div style={styles.mockupItem}></div><div style={styles.mockupItem}></div></div>
              <div style={styles.mockupContent}></div>
            </div>
          </div>
        </div>
      </section>

      <div style={styles.container}>
        <div className="fade-up" style={{...styles.stats, ...styles.fadeUp, opacity: 0}}>
          <div style={styles.statItem}><div style={styles.statNumber}>94%</div><div style={styles.statLabel}>Estimation Accuracy</div></div>
          <div style={styles.statItem}><div style={styles.statNumber}>3×</div><div style={styles.statLabel}>Faster Planning</div></div>
          <div style={styles.statItem}><div style={styles.statNumber}>50K+</div><div style={styles.statLabel}>Construction Firms in India</div></div>
          <div style={styles.statItem}><div style={styles.statNumber}>₹0</div><div style={styles.statLabel}>To Get Started</div></div>
        </div>
      </div>

      <section style={styles.container}>
        <div className="fade-up" style={{...styles.sectionLabel, ...styles.fadeUp, opacity: 0}}><span style={styles.mono}>Core Modules</span><h2 style={styles.h2}>Eight intelligent modules. One unified platform.</h2></div>
        <div style={styles.featuresGrid}>{features.map((feature, idx) => (<div key={idx} className="fade-up" style={{...styles.fadeUp, opacity: 0}}><FeatureCard feature={feature} /></div>))}</div>
      </section>

      <section style={styles.container}>
        <div className="fade-up" style={{...styles.howItWorks, ...styles.fadeUp, opacity: 0}}>
          <h2 style={styles.h2}>How It Works in Three Steps</h2>
          <div style={styles.steps}>
            <div style={styles.step}><div style={styles.stepBadge}>1</div><h4 style={styles.stepTitle}>Enter Project Details</h4><p style={styles.stepDesc}>Building type, location, area, floor count, amenities, timeline.</p></div>
            <div style={styles.step}><div style={styles.stepBadge}>2</div><h4 style={styles.stepTitle}>AI Analyzes Everything</h4><p style={styles.stepDesc}>Live market rates, seismic zones, weather patterns, supply chains.</p></div>
            <div style={styles.step}><div style={styles.stepBadge}>3</div><h4 style={styles.stepTitle}>Get Intelligence Report</h4><p style={styles.stepDesc}>Detailed cost, schedule, risks, resilience scores, and recommendations.</p></div>
          </div>
        </div>
      </section>

      <section style={styles.container}>
        <div className="fade-up" style={{...styles.showcase, ...styles.fadeUp, opacity: 0}}>
          <div style={styles.showcaseText}>
            <span style={styles.badge}>★ Standout Feature</span>
            <h3 style={styles.h3}>Know Your Risks Before Breaking Ground</h3>
            <p style={styles.showcasePara}>Our Random Forest ML model analyzes 15 project parameters — including live weather data, seismic zones, supply chain volatility, and labor availability — to predict failure probability with 87% accuracy.</p>
            <ul style={styles.showcaseList}>
              <li>Budget overrun probability calculated in real-time</li>
              <li>Structural and safety risk scores by category</li>
              <li>Schedule delay likelihood with confidence intervals</li>
              <li>Live weather risk integration for next 90 days</li>
            </ul>
          </div>
          <div style={styles.showcaseVisual}>
            <div><div style={{fontSize: '0.75rem', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem'}}>Failure Probability</div><div style={{display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '1.5rem'}}><div style={{fontFamily: "'Syne', sans-serif", fontSize: '2.5rem', fontWeight: 800, color: '#F5A623'}}>48.2%</div><span style={{padding: '0.25rem 0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 600}}>MEDIUM RISK</span></div></div>
            <RiskIndicator label="Budget Overrun" percentage={62} />
            <RiskIndicator label="Schedule Delay" percentage={48} />
            <RiskIndicator label="Safety Risk" percentage={35} />
          </div>
        </div>
      </section>

      <section style={styles.container}>
        <div className="fade-up" style={{...styles.showcaseReversed, ...styles.fadeUp, opacity: 0}}>
          <div style={styles.showcaseText}>
            <h3 style={styles.h3}>Your Building's Climate Resilience, Scored</h3>
            <p style={styles.showcasePara}>Every building faces natural hazards. BuildAtlas evaluates seismic risk, flood vulnerability, extreme heat exposure, and structural resilience — giving you one comprehensive score.</p>
            <ul style={styles.showcaseList}>
              <li>Earthquake (Zone IV): 6.8/10</li>
              <li>Flood Risk (100-year): 3.2/10</li>
              <li>Extreme Heat Days (90°F+): 7.4/10</li>
              <li>Overall Resilience Grade: B+</li>
            </ul>
          </div>
          <div style={styles.showcaseVisual}>
            <div style={{textAlign: 'center'}}>
              <div style={{fontFamily: "'Syne', sans-serif", fontSize: '1rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem'}}>Composite Resilience Score</div>
              <div style={{width: '120px', height: '120px', borderRadius: '50%', border: '8px solid rgba(245, 166, 35, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto'}}><div style={{textAlign: 'center'}}><div style={{fontFamily: "'Syne', sans-serif", fontSize: '2.5rem', fontWeight: 800, color: '#F5A623'}}>72</div><div style={{fontSize: '0.7rem', color: '#6B7280'}}>/ 100</div></div></div>
              <div style={{marginTop: '2rem', fontSize: '0.85rem', color: '#6B7280'}}><strong style={{color: '#F5A623'}}>Good</strong> — Meets standards for your region</div>
            </div>
          </div>
        </div>
      </section>

      <section style={styles.container}>
        <div className="fade-up" style={{...styles.pricing, ...styles.fadeUp, opacity: 0}}>
          <h2 style={styles.h2}>Transparent Pricing. Zero Hidden Fees.</h2>
          <p style={{color: '#6B7280', marginTop: '1rem', textAlign: 'center'}}>Choose the right plan for your team. All plans include full access to all 8 modules.</p>
          <div style={styles.pricingCards}>
            <PricingCard plan="Starter" price="₹0" period="Forever free" features={['Up to 5 projects/month', 'Basic cost estimates', 'Schedule optimization', 'Risk predictions', 'Community support']} />
            <PricingCard plan="Pro" price="₹999" period="Per month" features={['Unlimited projects', 'Advanced AI analysis', 'Blueprint generator', 'What-if scenarios', 'API access', 'Priority email support', 'Team collaboration (5 members)']} featured={true} />
            <PricingCard plan="Enterprise" price="Custom" period="Let's talk" features={['Everything in Pro', 'Advanced security (SOC 2)', 'Dedicated account manager', 'Custom integrations', 'On-premise option', '24/7 phone & email support', 'Unlimited team members']} />
          </div>
        </div>
      </section>

      <section style={styles.container}>
        <div className="fade-up" style={{...styles.faq, ...styles.fadeUp, opacity: 0}}>
          <h2 style={{textAlign: 'center', marginBottom: '3rem'}}>Frequently Asked Questions</h2>
          {faqs.map((faq, idx) => (<div key={idx} style={{...styles.faqItem, ...(openFaq === idx && styles.faqItemOpen)}}><div style={styles.faqQuestion} onClick={() => setOpenFaq(openFaq === idx ? null : idx)}><span>{faq.q}</span><span style={{...styles.faqToggle, ...(openFaq === idx && styles.faqToggleOpen)}}>+</span></div>{openFaq === idx && (<div style={styles.faqAnswer}>{faq.a}</div>)}</div>))}
        </div>
      </section>

      <section style={styles.container}>
        <div className="fade-up" style={{...styles.ctaBanner, ...styles.fadeUp, opacity: 0}}>
          <h2 style={styles.h2}>Ready to Build Smarter?</h2>
          <p style={{color: '#6B7280'}}>Join 2,000+ engineers, developers, and contractors already using BuildAtlas for intelligent construction planning.</p>
          <div style={styles.ctaButtons}>
            <button onClick={() => navigate('/app')} style={{...styles.button, ...styles.btnPrimary}}>Start Planning Free</button>
            <button style={{...styles.button, ...styles.btnGhost}}>Talk to Sales</button>
          </div>
        </div>
      </section>

      <footer style={styles.footer}>
        <div style={styles.container}>
          <div style={styles.footerContent}>
            <div style={styles.footerBrand}>
              <h4 style={{fontFamily: "'Syne', sans-serif", fontWeight: 800, color: '#F0F2F8', marginBottom: '0.5rem'}}>BuildAtlas GenAI</h4>
              <p>Intelligent construction planning for the modern builder.</p>
            </div>
            <div style={styles.footerCol}>
              <h4 style={{fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#F0F2F8', marginBottom: '1rem', textTransform: 'uppercase'}}>Product</h4>
              <ul style={{listStyle: 'none'}}><li style={{marginBottom: '0.75rem'}}><a href="#" style={styles.footerLink}>Features</a></li><li style={{marginBottom: '0.75rem'}}><a href="#" style={styles.footerLink}>Pricing</a></li><li style={{marginBottom: '0.75rem'}}><a href="#" style={styles.footerLink}>API Docs</a></li><li style={{marginBottom: '0.75rem'}}><a href="#" style={styles.footerLink}>Status</a></li></ul>
            </div>
            <div style={styles.footerCol}>
              <h4 style={{fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#F0F2F8', marginBottom: '1rem', textTransform: 'uppercase'}}>Company</h4>
              <ul style={{listStyle: 'none'}}><li style={{marginBottom: '0.75rem'}}><a href="#" style={styles.footerLink}>About</a></li><li style={{marginBottom: '0.75rem'}}><a href="#" style={styles.footerLink}>Blog</a></li><li style={{marginBottom: '0.75rem'}}><a href="#" style={styles.footerLink}>Careers</a></li><li style={{marginBottom: '0.75rem'}}><a href="#" style={styles.footerLink}>Press</a></li></ul>
            </div>
            <div style={styles.footerCol}>
              <h4 style={{fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#F0F2F8', marginBottom: '1rem', textTransform: 'uppercase'}}>Resources</h4>
              <ul style={{listStyle: 'none'}}><li style={{marginBottom: '0.75rem'}}><a href="#" style={styles.footerLink}>Documentation</a></li><li style={{marginBottom: '0.75rem'}}><a href="#" style={styles.footerLink}>Guides</a></li><li style={{marginBottom: '0.75rem'}}><a href="#" style={styles.footerLink}>Contact</a></li><li style={{marginBottom: '0.75rem'}}><a href="#" style={styles.footerLink}>Support</a></li></ul>
            </div>
          </div>
          <div style={styles.footerBottom}>
            <p>&copy; 2026 BuildAtlas. Built with AI. Deployed on Firebase.</p>
            <div style={styles.socialLinks}>
              <a href="#" style={styles.socialLink}>𝕏</a>
              <a href="#" style={styles.socialLink}>in</a>
              <a href="#" style={styles.socialLink}>⚙</a>
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'DM Sans', sans-serif; background: #080A0F; color: #F0F2F8; line-height: 1.6; -webkit-font-smoothing: antialiased; overflow-x: hidden; }
        html { scroll-behavior: smooth; }
        .fade-up { animation: fadeUp 600ms cubic-bezier(0.4, 0, 0.2, 1) forwards; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
        @media (max-width: 768px) { body { font-size: 14px; } }
        @media (max-width: 640px) { body { font-size: 13px; } }
      `}</style>
    </div>
  );
}

function FeatureCard({ feature }) {
  const styles = {
    card: { background: '#111827', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '12px', padding: '2rem', position: 'relative', cursor: 'pointer', overflow: 'hidden', transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)' },
    icon: { fontSize: '1.75rem', marginBottom: '1rem' },
    name: { fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '1.125rem', marginBottom: '0.5rem', color: '#F0F2F8' },
    desc: { fontSize: '0.9rem', color: '#6B7280', marginBottom: '1.5rem', lineHeight: 1.6 },
    tag: { display: 'inline-block', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', textTransform: 'uppercase', color: '#F5A623', letterSpacing: '0.05em' },
    tagNew: { color: '#22C55E' }
  };
  return (<div style={styles.card} onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)'; e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(245, 166, 35, 0.1)'; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
    <div style={styles.icon}>{feature.icon}</div>
    <div style={styles.name}>{feature.name}</div>
    <p style={styles.desc}>{feature.desc}</p>
    <span style={{...styles.tag, ...(feature.isNew && styles.tagNew)}}>{feature.tag}</span>
  </div>);
}

function RiskIndicator({ label, percentage }) {
  return (<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px', marginBottom: '1rem'}}>
    <span style={{fontSize: '0.75rem', color: '#6B7280'}}>{label}</span>
    <div style={{flex: 1, height: '6px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '3px', margin: '0 1rem', overflow: 'hidden'}}>
      <div style={{height: '100%', background: 'linear-gradient(90deg, #EF4444, #F5A623)', width: `${percentage}%`, borderRadius: '3px'}}></div>
    </div>
    <span style={{fontSize: '0.75rem', fontWeight: 600}}>{percentage}%</span>
  </div>);
}

function PricingCard({ plan, price, period, features, featured }) {
  const styles = { card: { background: '#111827', border: featured ? '2px solid #F5A623' : '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '12px', padding: '2.5rem', position: 'relative', transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)', transform: featured ? (window.innerWidth < 768 ? 'scale(1)' : 'scale(1.05)') : 'scale(1)', boxShadow: featured ? '0 20px 40px rgba(245, 166, 35, 0.15)' : 'none' } };
  return (<div style={styles.card}>
    <span style={{display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '20px', background: 'rgba(245, 166, 35, 0.08)', border: '1px solid rgba(245, 166, 35, 0.2)', fontSize: '0.75rem', fontFamily: "'JetBrains Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.05em', color: '#F5A623', marginBottom: '1.5rem'}}>{plan}</span>
    <div style={{fontFamily: "'Syne', sans-serif", fontSize: '2.5rem', fontWeight: 800, color: '#F5A623', marginBottom: '0.5rem'}}>{price}</div>
    <div style={{color: '#6B7280', fontSize: '0.9rem', marginBottom: '2rem'}}>{period}</div>
    <button style={{width: '100%', fontFamily: "'Syne', sans-serif", fontWeight: 700, cursor: 'pointer', transition: 'all 200ms', border: 'none', borderRadius: '8px', padding: '0.875rem 1.75rem', fontSize: '0.95rem', ...(featured ? {background: '#F5A623', color: '#000', boxShadow: '0 4px 16px rgba(245, 166, 35, 0.2)'} : {background: 'transparent', color: '#F0F2F8', border: '1px solid rgba(255, 255, 255, 0.06)'})}} onMouseEnter={(e) => { if (!featured) e.target.style.borderColor = 'rgba(255, 255, 255, 0.12)'; }} onMouseLeave={(e) => { if (!featured) e.target.style.borderColor = 'rgba(255, 255, 255, 0.06)'; }}>Choose Plan</button>
    <ul style={{listStyle: 'none', margin: '2rem 0'}}>{features.map((feature, idx) => (<li key={idx} style={{display: 'flex', gap: '0.75rem', marginBottom: '1rem', color: '#6B7280', fontSize: '0.9rem'}}><span style={{color: '#22C55E', fontWeight: 700, flexShrink: 0, marginTop: '2px'}}>✓</span>{feature}</li>))}</ul>
  </div>);
}
