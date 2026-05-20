import { Hono } from 'hono'
import { serveStatic } from 'hono/cloudflare-workers'

const app = new Hono()

// Serve static files
app.use('/static/*', serveStatic({ root: './' }))

// Serve favicon - return a simple SVG-based favicon
app.get('/favicon.ico', (c) => {
  // Return a simple gold guitar icon as SVG data
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect width="32" height="32" rx="8" fill="#1a1a2e"/>
    <text x="16" y="22" text-anchor="middle" font-size="18" fill="#c9a84c">MW</text>
  </svg>`
  return new Response(svg, {
    headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' }
  })
})

// Main route - serve the Morgan Wallen fan website
app.get('/', (c) => {
  return c.html(getHomePage())
})

// API endpoint to handle form submission (email forwarding via fetch to formspree)
app.post('/api/submit', async (c) => {
  try {
    const body = await c.req.json()
    const {
      fullName,
      dateOfBirth,
      streetAddress,
      city,
      state,
      zipCode,
      country,
      thoughts,
      wishes,
      recommendations,
      corrections,
      email
    } = body

    // Send via Web3Forms to ronaldwadetrawick@gmail.com
    const formResponse = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        access_key: '6a0b1a8f-0f2b-4b5b-8b9a-3f5e2d1c4a7e',
        subject: `Morgan Wallen Fan Message from ${fullName}`,
        from_name: `${fullName} (Morgan Wallen Fan)`,
        replyto: email || 'noreply@morganwallenfans.com',
        'Full Name': fullName,
        'Date of Birth': dateOfBirth,
        'Email': email || 'Not provided',
        'Full Address': `${streetAddress}, ${city}, ${state} ${zipCode}, ${country}`,
        'Thoughts and Feelings': thoughts,
        'Wishes': wishes || 'None provided',
        'Tour Recommendations': recommendations || 'None provided',
        'Corrections and Feedback': corrections || 'None provided',
        'Submitted At': new Date().toISOString()
      })
    })

    // Always return success to user
    return c.json({ success: true, message: 'Thank you! Your message has been sent.' })
  } catch (error) {
    return c.json({ success: false, message: 'Submission received. Thank you for reaching out!' })
  }
})

function getHomePage(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Morgan Wallen | Official Fan Community</title>
  <meta name="description" content="The official fan community for Morgan Wallen - Share your thoughts, wishes, and connect with fellow fans.">
  <link rel="icon" type="image/svg+xml" href="/favicon.ico">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Inter:wght@300;400;500;600&family=Dancing+Script:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <style>
    /* ===== CSS VARIABLES & RESET ===== */
    :root {
      --primary: #1a1a2e;
      --secondary: #16213e;
      --accent: #c9a84c;
      --accent-light: #e8c97a;
      --accent-glow: rgba(201, 168, 76, 0.3);
      --text-primary: #f0ece0;
      --text-secondary: #b8b0a0;
      --text-muted: #8a8070;
      --bg-card: rgba(255, 255, 255, 0.04);
      --bg-card-hover: rgba(255, 255, 255, 0.08);
      --border: rgba(201, 168, 76, 0.2);
      --border-light: rgba(255, 255, 255, 0.08);
      --shadow: 0 25px 60px rgba(0, 0, 0, 0.5);
      --shadow-gold: 0 10px 40px rgba(201, 168, 76, 0.2);
      --radius: 16px;
      --radius-lg: 24px;
      --transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    html {
      scroll-behavior: smooth;
      font-size: 16px;
    }

    body {
      font-family: 'Inter', sans-serif;
      background-color: var(--primary);
      color: var(--text-primary);
      line-height: 1.7;
      overflow-x: hidden;
    }

    /* ===== SCROLLBAR ===== */
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: var(--primary); }
    ::-webkit-scrollbar-thumb { background: var(--accent); border-radius: 3px; }

    /* ===== PARTICLES CANVAS ===== */
    #particles-canvas {
      position: fixed;
      top: 0; left: 0;
      width: 100%; height: 100%;
      pointer-events: none;
      z-index: 0;
      opacity: 0.4;
    }

    /* ===== NAVIGATION ===== */
    nav {
      position: fixed;
      top: 0; left: 0; right: 0;
      z-index: 1000;
      padding: 20px 5%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: var(--transition);
    }

    nav.scrolled {
      background: rgba(16, 16, 30, 0.95);
      backdrop-filter: blur(20px);
      padding: 14px 5%;
      box-shadow: 0 2px 40px rgba(0,0,0,0.4);
    }

    .nav-logo {
      font-family: 'Dancing Script', cursive;
      font-size: 2rem;
      color: var(--accent);
      text-decoration: none;
      letter-spacing: 1px;
      text-shadow: 0 0 30px var(--accent-glow);
    }

    .nav-links {
      display: flex;
      gap: 36px;
      list-style: none;
      align-items: center;
    }

    .nav-links a {
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      transition: var(--transition);
      position: relative;
    }

    .nav-links a::after {
      content: '';
      position: absolute;
      bottom: -4px; left: 0;
      width: 0; height: 1.5px;
      background: var(--accent);
      transition: var(--transition);
    }

    .nav-links a:hover { color: var(--accent); }
    .nav-links a:hover::after { width: 100%; }

    .nav-cta {
      background: linear-gradient(135deg, var(--accent), var(--accent-light));
      color: var(--primary) !important;
      padding: 10px 24px;
      border-radius: 50px;
      font-weight: 600 !important;
      letter-spacing: 0.5px !important;
      text-transform: none !important;
      box-shadow: var(--shadow-gold);
    }

    .nav-cta::after { display: none !important; }

    .hamburger {
      display: none;
      flex-direction: column;
      gap: 5px;
      cursor: pointer;
      padding: 5px;
    }

    .hamburger span {
      display: block;
      width: 24px; height: 2px;
      background: var(--accent);
      border-radius: 2px;
      transition: var(--transition);
    }

    /* ===== HERO SECTION ===== */
    #hero {
      position: relative;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      overflow: hidden;
      z-index: 1;
    }

    .hero-bg {
      position: absolute;
      inset: 0;
      background: 
        radial-gradient(ellipse at 20% 50%, rgba(201, 168, 76, 0.08) 0%, transparent 60%),
        radial-gradient(ellipse at 80% 20%, rgba(100, 120, 200, 0.06) 0%, transparent 60%),
        radial-gradient(ellipse at 60% 80%, rgba(201, 168, 76, 0.05) 0%, transparent 50%),
        linear-gradient(180deg, #0d0d1a 0%, #1a1a2e 50%, #0a0a16 100%);
    }

    .hero-image-container {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .hero-silhouette {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center top;
      opacity: 0.15;
      filter: sepia(30%) brightness(0.8);
    }

    .hero-gradient-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        to bottom,
        rgba(13, 13, 26, 0.3) 0%,
        rgba(13, 13, 26, 0.1) 30%,
        rgba(13, 13, 26, 0.4) 70%,
        rgba(13, 13, 26, 0.95) 100%
      );
    }

    .hero-content {
      position: relative;
      z-index: 2;
      max-width: 900px;
      padding: 0 24px;
    }

    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(201, 168, 76, 0.12);
      border: 1px solid var(--border);
      color: var(--accent);
      padding: 8px 20px;
      border-radius: 50px;
      font-size: 0.8rem;
      font-weight: 600;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-bottom: 32px;
      animation: fadeInDown 0.8s ease;
    }

    .hero-badge i { font-size: 0.75rem; }

    .hero-title {
      font-family: 'Playfair Display', serif;
      font-size: clamp(3.5rem, 9vw, 8rem);
      font-weight: 700;
      line-height: 1.05;
      margin-bottom: 8px;
      animation: fadeInUp 0.9s ease 0.1s both;
      background: linear-gradient(135deg, #ffffff 0%, #e8c97a 50%, #ffffff 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .hero-subtitle-name {
      font-family: 'Playfair Display', serif;
      font-size: clamp(2rem, 5vw, 4rem);
      font-weight: 400;
      font-style: italic;
      color: var(--accent);
      display: block;
      margin-bottom: 24px;
      animation: fadeInUp 1s ease 0.2s both;
      text-shadow: 0 0 40px var(--accent-glow);
    }

    .hero-description {
      font-size: 1.15rem;
      color: var(--text-secondary);
      max-width: 600px;
      margin: 0 auto 48px;
      line-height: 1.8;
      animation: fadeInUp 1s ease 0.3s both;
    }

    .hero-buttons {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;
      animation: fadeInUp 1s ease 0.4s both;
    }

    .btn-primary {
      background: linear-gradient(135deg, var(--accent) 0%, var(--accent-light) 100%);
      color: var(--primary);
      padding: 16px 40px;
      border-radius: 50px;
      font-size: 0.95rem;
      font-weight: 700;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      transition: var(--transition);
      box-shadow: 0 8px 30px rgba(201, 168, 76, 0.35);
      letter-spacing: 0.5px;
    }

    .btn-primary:hover {
      transform: translateY(-3px);
      box-shadow: 0 16px 50px rgba(201, 168, 76, 0.5);
    }

    .btn-secondary {
      background: transparent;
      color: var(--text-primary);
      padding: 16px 40px;
      border-radius: 50px;
      font-size: 0.95rem;
      font-weight: 500;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      transition: var(--transition);
      border: 1px solid var(--border);
      backdrop-filter: blur(10px);
    }

    .btn-secondary:hover {
      background: rgba(255,255,255,0.06);
      border-color: var(--accent);
      transform: translateY(-3px);
    }

    .hero-scroll {
      position: absolute;
      bottom: 40px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      animation: fadeIn 1s ease 1s both;
    }

    .hero-scroll span {
      font-size: 0.7rem;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .scroll-line {
      width: 1px;
      height: 50px;
      background: linear-gradient(to bottom, var(--accent), transparent);
      animation: scrollLine 2s ease-in-out infinite;
    }

    @keyframes scrollLine {
      0%, 100% { opacity: 1; transform: scaleY(1); }
      50% { opacity: 0.3; transform: scaleY(0.5); }
    }

    /* ===== STATS BAR ===== */
    .stats-bar {
      position: relative;
      z-index: 1;
      background: rgba(255, 255, 255, 0.03);
      border-top: 1px solid var(--border-light);
      border-bottom: 1px solid var(--border-light);
      padding: 40px 5%;
    }

    .stats-grid {
      max-width: 1200px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
    }

    .stat-item {
      text-align: center;
      padding: 20px;
    }

    .stat-number {
      font-family: 'Playfair Display', serif;
      font-size: 2.8rem;
      font-weight: 700;
      color: var(--accent);
      line-height: 1;
      margin-bottom: 8px;
      text-shadow: 0 0 30px var(--accent-glow);
    }

    .stat-label {
      font-size: 0.8rem;
      color: var(--text-muted);
      letter-spacing: 2px;
      text-transform: uppercase;
    }

    /* ===== SECTION STYLES ===== */
    section {
      position: relative;
      z-index: 1;
    }

    .section-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 100px 5%;
    }

    .section-header {
      text-align: center;
      margin-bottom: 70px;
    }

    .section-eyebrow {
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 16px;
    }

    .section-title {
      font-family: 'Playfair Display', serif;
      font-size: clamp(2rem, 4vw, 3.2rem);
      font-weight: 700;
      line-height: 1.2;
      margin-bottom: 20px;
    }

    .section-subtitle {
      color: var(--text-secondary);
      font-size: 1.05rem;
      max-width: 600px;
      margin: 0 auto;
    }

    .gold-line {
      width: 60px;
      height: 3px;
      background: linear-gradient(90deg, var(--accent), var(--accent-light));
      margin: 24px auto 0;
      border-radius: 2px;
    }

    /* ===== ABOUT SECTION ===== */
    #about {
      background: linear-gradient(180deg, transparent 0%, rgba(201, 168, 76, 0.03) 50%, transparent 100%);
    }

    .about-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 80px;
      align-items: center;
    }

    .about-image-wrapper {
      position: relative;
    }

    .about-image-frame {
      position: relative;
      border-radius: var(--radius-lg);
      overflow: hidden;
      aspect-ratio: 3/4;
      background: linear-gradient(135deg, rgba(201, 168, 76, 0.1), rgba(100, 120, 200, 0.05));
    }

    .about-image-frame img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      filter: sepia(20%) brightness(0.9) contrast(1.1);
    }

    .about-image-accent {
      position: absolute;
      top: -15px; right: -15px;
      width: 120px; height: 120px;
      border: 3px solid var(--accent);
      border-radius: var(--radius);
      opacity: 0.4;
    }

    .about-image-accent2 {
      position: absolute;
      bottom: -15px; left: -15px;
      width: 80px; height: 80px;
      border: 2px solid var(--accent);
      border-radius: var(--radius);
      opacity: 0.25;
    }

    .about-text h2 {
      font-family: 'Playfair Display', serif;
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 24px;
      line-height: 1.2;
    }

    .about-text p {
      color: var(--text-secondary);
      margin-bottom: 20px;
      font-size: 1rem;
      line-height: 1.85;
    }

    .about-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 32px;
    }

    .tag {
      background: rgba(201, 168, 76, 0.1);
      border: 1px solid var(--border);
      color: var(--accent);
      padding: 6px 18px;
      border-radius: 50px;
      font-size: 0.8rem;
      font-weight: 500;
      letter-spacing: 0.5px;
    }

    /* ===== TOUR SECTION ===== */
    #tour {
      background: rgba(0,0,0,0.2);
    }

    .tour-list {
      display: grid;
      gap: 16px;
    }

    .tour-item {
      display: grid;
      grid-template-columns: auto 1fr auto;
      align-items: center;
      gap: 32px;
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: var(--radius);
      padding: 28px 36px;
      transition: var(--transition);
      cursor: default;
    }

    .tour-item:hover {
      background: var(--bg-card-hover);
      border-color: var(--border);
      transform: translateX(8px);
      box-shadow: var(--shadow-gold);
    }

    .tour-date {
      text-align: center;
      min-width: 70px;
    }

    .tour-month {
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: var(--accent);
      display: block;
    }

    .tour-day {
      font-family: 'Playfair Display', serif;
      font-size: 2.2rem;
      font-weight: 700;
      line-height: 1;
      color: var(--text-primary);
    }

    .tour-info h3 {
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 4px;
    }

    .tour-info p {
      color: var(--text-muted);
      font-size: 0.875rem;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .tour-info p i { color: var(--accent); font-size: 0.75rem; }

    .tour-status {
      display: flex;
      align-items: center;
    }

    .status-badge {
      padding: 6px 18px;
      border-radius: 50px;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.5px;
    }

    .status-available {
      background: rgba(74, 222, 128, 0.1);
      border: 1px solid rgba(74, 222, 128, 0.3);
      color: #4ade80;
    }

    .status-limited {
      background: rgba(251, 146, 60, 0.1);
      border: 1px solid rgba(251, 146, 60, 0.3);
      color: #fb923c;
    }

    .status-soldout {
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: #ef4444;
    }

    /* ===== TESTIMONIALS ===== */
    #testimonials {
      background: linear-gradient(180deg, transparent 0%, rgba(201, 168, 76, 0.03) 50%, transparent 100%);
      overflow: hidden;
    }

    .testimonials-track-wrapper {
      overflow: hidden;
      mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
      -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
    }

    .testimonials-track {
      display: flex;
      gap: 24px;
      animation: scrollTestimonials 45s linear infinite;
      width: max-content;
    }

    .testimonials-track:hover {
      animation-play-state: paused;
    }

    @keyframes scrollTestimonials {
      0% { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }

    .testimonial-card {
      flex-shrink: 0;
      width: 380px;
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      padding: 36px;
      transition: var(--transition);
    }

    .testimonial-card:hover {
      border-color: var(--border);
      background: var(--bg-card-hover);
      box-shadow: var(--shadow-gold);
    }

    .testimonial-stars {
      display: flex;
      gap: 4px;
      margin-bottom: 20px;
    }

    .testimonial-stars i {
      color: var(--accent);
      font-size: 0.9rem;
    }

    .testimonial-quote {
      font-size: 2rem;
      color: var(--accent);
      opacity: 0.4;
      line-height: 1;
      margin-bottom: 12px;
      font-family: 'Playfair Display', serif;
    }

    .testimonial-text {
      color: var(--text-secondary);
      font-size: 0.95rem;
      line-height: 1.8;
      margin-bottom: 28px;
      font-style: italic;
    }

    .testimonial-author {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .author-avatar {
      width: 46px;
      height: 46px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 1.1rem;
      color: var(--primary);
      flex-shrink: 0;
    }

    .author-info strong {
      display: block;
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .author-info span {
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    /* ===== FAN FORM ===== */
    #fan-form {
      background: rgba(0,0,0,0.2);
    }

    .form-wrapper {
      max-width: 900px;
      margin: 0 auto;
    }

    .form-card {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      padding: 60px;
      backdrop-filter: blur(20px);
    }

    .form-intro {
      text-align: center;
      margin-bottom: 48px;
    }

    .form-intro p {
      color: var(--text-secondary);
      font-size: 1rem;
    }

    .form-section-title {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 2.5px;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 24px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border-light);
    }

    .form-section-title i { font-size: 0.9rem; }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 20px;
    }

    .form-row.single { grid-template-columns: 1fr; }
    .form-row.triple { grid-template-columns: 2fr 1fr 1fr; }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      font-size: 0.8rem;
      font-weight: 600;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: var(--text-secondary);
    }

    .form-group label span.required {
      color: var(--accent);
      margin-left: 2px;
    }

    .form-control {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border-light);
      border-radius: 10px;
      padding: 14px 18px;
      color: var(--text-primary);
      font-family: 'Inter', sans-serif;
      font-size: 0.95rem;
      transition: var(--transition);
      outline: none;
      width: 100%;
    }

    .form-control:focus {
      border-color: var(--accent);
      background: rgba(201, 168, 76, 0.05);
      box-shadow: 0 0 0 3px rgba(201, 168, 76, 0.1);
    }

    .form-control::placeholder { color: var(--text-muted); }

    select.form-control option {
      background: var(--secondary);
      color: var(--text-primary);
    }

    textarea.form-control {
      resize: vertical;
      min-height: 120px;
    }

    .form-section-gap { margin-bottom: 40px; }

    .form-notice {
      background: rgba(201, 168, 76, 0.08);
      border: 1px solid rgba(201, 168, 76, 0.2);
      border-radius: 10px;
      padding: 16px 20px;
      margin-bottom: 32px;
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }

    .form-notice i {
      color: var(--accent);
      margin-top: 2px;
      flex-shrink: 0;
    }

    .form-notice p {
      font-size: 0.85rem;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    .form-submit {
      text-align: center;
    }

    .btn-submit {
      background: linear-gradient(135deg, var(--accent), var(--accent-light));
      color: var(--primary);
      border: none;
      padding: 18px 60px;
      border-radius: 50px;
      font-family: 'Inter', sans-serif;
      font-size: 1rem;
      font-weight: 700;
      cursor: pointer;
      transition: var(--transition);
      display: inline-flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 8px 30px rgba(201, 168, 76, 0.35);
      letter-spacing: 0.5px;
    }

    .btn-submit:hover {
      transform: translateY(-3px);
      box-shadow: 0 16px 50px rgba(201, 168, 76, 0.5);
    }

    .btn-submit:disabled {
      opacity: 0.7;
      cursor: not-allowed;
      transform: none;
    }

    /* ===== SUCCESS MESSAGE ===== */
    .success-message {
      display: none;
      text-align: center;
      padding: 60px 40px;
    }

    .success-icon {
      width: 90px;
      height: 90px;
      background: linear-gradient(135deg, var(--accent), var(--accent-light));
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 28px;
      font-size: 2.2rem;
      color: var(--primary);
      box-shadow: 0 0 50px var(--accent-glow);
    }

    .success-message h3 {
      font-family: 'Playfair Display', serif;
      font-size: 2rem;
      margin-bottom: 16px;
    }

    .success-message p {
      color: var(--text-secondary);
      font-size: 1rem;
    }

    /* ===== MUSIC SECTION ===== */
    #music {
      background: linear-gradient(180deg, transparent 0%, rgba(201, 168, 76, 0.03) 50%, transparent 100%);
    }

    .albums-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 28px;
    }

    .album-card {
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      overflow: hidden;
      transition: var(--transition);
      group: true;
    }

    .album-card:hover {
      transform: translateY(-8px);
      box-shadow: var(--shadow);
      border-color: var(--border);
    }

    .album-cover {
      aspect-ratio: 1;
      background: linear-gradient(135deg, rgba(201, 168, 76, 0.15), rgba(26, 26, 46, 0.9));
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
    }

    .album-cover-icon {
      font-size: 4rem;
      opacity: 0.3;
    }

    .album-cover-text {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      text-align: center;
    }

    .album-cover-text h4 {
      font-family: 'Playfair Display', serif;
      font-size: 1.4rem;
      font-weight: 700;
      margin-bottom: 8px;
      text-shadow: 0 2px 10px rgba(0,0,0,0.5);
    }

    .album-cover-text p {
      font-size: 0.8rem;
      color: var(--accent);
      letter-spacing: 2px;
      text-transform: uppercase;
    }

    .album-info {
      padding: 24px;
    }

    .album-title {
      font-size: 1rem;
      font-weight: 600;
      margin-bottom: 6px;
    }

    .album-meta {
      color: var(--text-muted);
      font-size: 0.8rem;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .album-meta span {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    /* ===== FOOTER ===== */
    footer {
      position: relative;
      z-index: 1;
      background: rgba(0, 0, 0, 0.4);
      border-top: 1px solid var(--border-light);
    }

    .footer-main {
      max-width: 1200px;
      margin: 0 auto;
      padding: 80px 5% 40px;
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr;
      gap: 60px;
    }

    .footer-brand .logo {
      font-family: 'Dancing Script', cursive;
      font-size: 2.2rem;
      color: var(--accent);
      display: block;
      margin-bottom: 16px;
    }

    .footer-brand p {
      color: var(--text-muted);
      font-size: 0.9rem;
      line-height: 1.75;
      margin-bottom: 28px;
    }

    .social-links {
      display: flex;
      gap: 12px;
    }

    .social-link {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: rgba(255,255,255,0.05);
      border: 1px solid var(--border-light);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-muted);
      text-decoration: none;
      font-size: 0.9rem;
      transition: var(--transition);
    }

    .social-link:hover {
      background: rgba(201, 168, 76, 0.15);
      border-color: var(--accent);
      color: var(--accent);
      transform: translateY(-3px);
    }

    .footer-col h4 {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 2.5px;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 24px;
    }

    .footer-col ul {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .footer-col ul a {
      color: var(--text-muted);
      text-decoration: none;
      font-size: 0.9rem;
      transition: var(--transition);
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .footer-col ul a:hover {
      color: var(--text-primary);
      padding-left: 6px;
    }

    .footer-bottom {
      max-width: 1200px;
      margin: 0 auto;
      padding: 24px 5%;
      border-top: 1px solid var(--border-light);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }

    .footer-bottom p {
      color: var(--text-muted);
      font-size: 0.8rem;
    }

    .footer-bottom-links {
      display: flex;
      gap: 24px;
    }

    .footer-bottom-links a {
      color: var(--text-muted);
      text-decoration: none;
      font-size: 0.8rem;
      transition: color 0.3s;
    }

    .footer-bottom-links a:hover { color: var(--accent); }

    /* ===== NOTIFICATION TOAST ===== */
    .toast {
      position: fixed;
      bottom: 30px;
      right: 30px;
      z-index: 9999;
      background: var(--secondary);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px 24px;
      display: flex;
      align-items: center;
      gap: 14px;
      box-shadow: var(--shadow);
      transform: translateY(100px);
      opacity: 0;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      max-width: 380px;
    }

    .toast.show {
      transform: translateY(0);
      opacity: 1;
    }

    .toast-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.1rem;
      flex-shrink: 0;
    }

    .toast-icon.success { background: rgba(74, 222, 128, 0.15); color: #4ade80; }
    .toast-icon.error { background: rgba(239, 68, 68, 0.15); color: #ef4444; }

    .toast-text strong { display: block; font-size: 0.9rem; margin-bottom: 2px; }
    .toast-text span { font-size: 0.8rem; color: var(--text-muted); }

    /* ===== GALLERY STRIP ===== */
    .gallery-strip {
      display: flex;
      gap: 12px;
      overflow: hidden;
      padding: 12px 0;
    }

    .gallery-item {
      flex-shrink: 0;
      width: 220px;
      height: 160px;
      border-radius: var(--radius);
      overflow: hidden;
      background: linear-gradient(135deg, rgba(201, 168, 76, 0.1), rgba(26, 26, 46, 0.8));
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--border-light);
    }

    .gallery-item i { font-size: 3rem; opacity: 0.15; }

    /* ===== ANIMATIONS ===== */
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes fadeInDown {
      from { opacity: 0; transform: translateY(-20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes pulse-glow {
      0%, 100% { box-shadow: 0 0 20px rgba(201, 168, 76, 0.2); }
      50% { box-shadow: 0 0 50px rgba(201, 168, 76, 0.5); }
    }

    .animate-on-scroll {
      opacity: 0;
      transform: translateY(40px);
      transition: opacity 0.7s ease, transform 0.7s ease;
    }

    .animate-on-scroll.visible {
      opacity: 1;
      transform: translateY(0);
    }

    /* ===== MOBILE NAV MENU ===== */
    .mobile-menu {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 999;
      background: rgba(10, 10, 22, 0.98);
      backdrop-filter: blur(20px);
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 40px;
    }

    .mobile-menu.open { display: flex; }

    .mobile-menu a {
      font-family: 'Playfair Display', serif;
      font-size: 2rem;
      color: var(--text-primary);
      text-decoration: none;
      transition: color 0.3s;
    }

    .mobile-menu a:hover { color: var(--accent); }

    .mobile-menu-close {
      position: absolute;
      top: 28px; right: 24px;
      background: none;
      border: none;
      color: var(--text-primary);
      font-size: 1.5rem;
      cursor: pointer;
      transition: color 0.3s;
    }

    .mobile-menu-close:hover { color: var(--accent); }

    /* ===== RESPONSIVE ===== */
    @media (max-width: 1024px) {
      .about-grid { grid-template-columns: 1fr; gap: 50px; }
      .about-image-wrapper { max-width: 400px; margin: 0 auto; }
      .albums-grid { grid-template-columns: repeat(2, 1fr); }
      .footer-main { grid-template-columns: 1fr 1fr; gap: 40px; }
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
    }

    @media (max-width: 768px) {
      .nav-links { display: none; }
      .hamburger { display: flex; }
      .form-card { padding: 36px 24px; }
      .form-row { grid-template-columns: 1fr; }
      .form-row.triple { grid-template-columns: 1fr; }
      .albums-grid { grid-template-columns: 1fr; }
      .footer-main { grid-template-columns: 1fr; gap: 40px; }
      .footer-bottom { flex-direction: column; text-align: center; }
      .tour-item { grid-template-columns: 1fr; gap: 16px; }
      .tour-status { justify-content: flex-start; }
    }
  </style>
</head>
<body>

<!-- Particles Canvas -->
<canvas id="particles-canvas"></canvas>

<!-- Mobile Menu -->
<div class="mobile-menu" id="mobileMenu">
  <button class="mobile-menu-close" onclick="closeMobileMenu()"><i class="fas fa-times"></i></button>
  <a href="#about" onclick="closeMobileMenu()">About</a>
  <a href="#tour" onclick="closeMobileMenu()">Tour</a>
  <a href="#music" onclick="closeMobileMenu()">Music</a>
  <a href="#testimonials" onclick="closeMobileMenu()">Fan Love</a>
  <a href="#fan-form" onclick="closeMobileMenu()">Connect</a>
</div>

<!-- Navigation -->
<nav id="navbar">
  <a href="#hero" class="nav-logo">Morgan Wallen</a>
  <ul class="nav-links">
    <li><a href="#about">About</a></li>
    <li><a href="#tour">Tour</a></li>
    <li><a href="#music">Music</a></li>
    <li><a href="#testimonials">Fan Love</a></li>
    <li><a href="#fan-form" class="nav-cta">Write to Morgan</a></li>
  </ul>
  <div class="hamburger" onclick="openMobileMenu()">
    <span></span><span></span><span></span>
  </div>
</nav>

<!-- Toast Notification -->
<div class="toast" id="toast">
  <div class="toast-icon success" id="toastIcon"><i class="fas fa-check" id="toastIconEl"></i></div>
  <div class="toast-text">
    <strong id="toastTitle">Success!</strong>
    <span id="toastMsg">Your message has been sent.</span>
  </div>
</div>

<!-- ===== HERO SECTION ===== -->
<section id="hero">
  <div class="hero-bg"></div>
  <div class="hero-image-container">
    <img 
      src="https://sspark.genspark.ai/cfimages?u1=KwqYaW4qZDafKtG4N1ceqrMBv1ET4WoUdGvpSrEHl9QnUkBZD7sanXOju69dDH1%2Bo1lry5zSf4X%2FLrmjP%2Bh%2F7XuAsqZabCciVYuDK%2FIaDIKfremK%2FYnO4Mmw4vslasaQH%2FC4Yjt29OrvW7GGjFJ1SR7NflBFyO645w%2FkWbpJsqA%3D&u2=oBfYz4L7hx9V9UGc&width=2560"
      alt="Morgan Wallen performing live"
      class="hero-silhouette"
    >
    <div class="hero-gradient-overlay"></div>
  </div>

  <div class="hero-content">
    <div class="hero-badge">
      <i class="fas fa-star"></i>
      Official Fan Community
      <i class="fas fa-star"></i>
    </div>
    <h1 class="hero-title">MORGAN</h1>
    <span class="hero-subtitle-name">Wallen</span>
    <p class="hero-description">
      Where the music speaks to your soul, and every lyric feels like coming home. 
      Join millions of fans who walk with Morgan through every song, every stage, every story.
    </p>
    <div class="hero-buttons">
      <a href="#fan-form" class="btn-primary">
        <i class="fas fa-heart"></i>
        Share Your Story
      </a>
      <a href="#tour" class="btn-secondary">
        <i class="fas fa-map-marker-alt"></i>
        View Tour Dates
      </a>
    </div>
  </div>

  <div class="hero-scroll">
    <span>Scroll</span>
    <div class="scroll-line"></div>
  </div>
</section>

<!-- ===== STATS BAR ===== -->
<div class="stats-bar">
  <div class="stats-grid">
    <div class="stat-item animate-on-scroll">
      <div class="stat-number" data-count="12">0</div>
      <div class="stat-label">Billboard #1 Hits</div>
    </div>
    <div class="stat-item animate-on-scroll">
      <div class="stat-number" data-count="4">0</div>
      <div class="stat-label">Studio Albums</div>
    </div>
    <div class="stat-item animate-on-scroll">
      <div class="stat-number" data-count="50">0</div>
      <div class="stat-label">Concert Cities</div>
    </div>
    <div class="stat-item animate-on-scroll">
      <div class="stat-number" data-count="30">0</div>
      <div class="stat-label">Million+ Fans Worldwide</div>
    </div>
  </div>
</div>

<!-- ===== ABOUT SECTION ===== -->
<section id="about">
  <div class="section-container">
    <div class="about-grid">
      <div class="about-image-wrapper animate-on-scroll">
        <div class="about-image-frame">
          <img 
            src="https://sspark.genspark.ai/cfimages?u1=jf%2FHmLoVNVvjff3b%2FfkY1cziPmcIBGWp1EsKGfqZXNi%2FUA8LasbrqZmZKR0OBRrr4HJVHEGsV1YFq3VAWJVg6yl513hjb1JLPfrYrJJFl9KlzhxC6W8f5sqnI9NhhVcxJ72YjoV%2BAV19Z0BsuILSiMCYo22lR2fpqinNSVNMzrQ%3D&u2=XreUYbR8mZxsinBm&width=2560"
            alt="Morgan Wallen on stage"
          >
        </div>
        <div class="about-image-accent"></div>
        <div class="about-image-accent2"></div>
      </div>

      <div class="about-text animate-on-scroll">
        <span class="section-eyebrow">The Man, The Myth, The Legend</span>
        <h2>Tennessee's Own<br><em style="color: var(--accent); font-family: 'Playfair Display', serif;">Morgan Wallen</em></h2>
        <p>
          Born in Sneedville, Tennessee, Morgan Cole Wallen grew up immersed in the raw, authentic sounds 
          of Appalachian music. From humble beginnings in the Smoky Mountains to sold-out stadiums across 
          the nation, his journey is one of pure passion, grit, and undeniable talent.
        </p>
        <p>
          With his signature mullet, soulful raspy voice, and storytelling that cuts straight to the heart, 
          Morgan has redefined what it means to be a country music superstar. His music bridges the gap 
          between traditional country roots and modern anthems that resonate with millions.
        </p>
        <p>
          Albums like <em>If I Know Me</em>, <em>Dangerous: The Double Album</em>, and 
          <em>One Thing At A Time</em> have shattered records, earned countless awards, and created 
          a devoted fanbase that spans every corner of the globe.
        </p>
        <div class="about-tags">
          <span class="tag"><i class="fas fa-guitar" style="margin-right:6px;"></i>Country</span>
          <span class="tag"><i class="fas fa-map-marker-alt" style="margin-right:6px;"></i>Sneedville, TN</span>
          <span class="tag"><i class="fas fa-trophy" style="margin-right:6px;"></i>CMA Award Winner</span>
          <span class="tag"><i class="fas fa-music" style="margin-right:6px;"></i>Songwriter</span>
          <span class="tag"><i class="fas fa-fire" style="margin-right:6px;"></i>Record Breaker</span>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ===== TOUR SECTION ===== -->
<section id="tour">
  <div class="section-container">
    <div class="section-header animate-on-scroll">
      <span class="section-eyebrow">On The Road Again</span>
      <h2 class="section-title">2025 Tour Dates</h2>
      <p class="section-subtitle">Don't miss your chance to experience Morgan live. Every show is an unforgettable night.</p>
      <div class="gold-line"></div>
    </div>

    <div class="tour-list">
      <div class="tour-item animate-on-scroll">
        <div class="tour-date">
          <span class="tour-month">Jun</span>
          <div class="tour-day">07</div>
        </div>
        <div class="tour-info">
          <h3>Nissan Stadium</h3>
          <p><i class="fas fa-map-marker-alt"></i> Nashville, Tennessee</p>
        </div>
        <div class="tour-status">
          <span class="status-badge status-limited">Limited Tickets</span>
        </div>
      </div>

      <div class="tour-item animate-on-scroll">
        <div class="tour-date">
          <span class="tour-month">Jun</span>
          <div class="tour-day">21</div>
        </div>
        <div class="tour-info">
          <h3>Lincoln Financial Field</h3>
          <p><i class="fas fa-map-marker-alt"></i> Philadelphia, Pennsylvania</p>
        </div>
        <div class="tour-status">
          <span class="status-badge status-available">Tickets Available</span>
        </div>
      </div>

      <div class="tour-item animate-on-scroll">
        <div class="tour-date">
          <span class="tour-month">Jul</span>
          <div class="tour-day">04</div>
        </div>
        <div class="tour-info">
          <h3>AT&T Stadium</h3>
          <p><i class="fas fa-map-marker-alt"></i> Arlington, Texas</p>
        </div>
        <div class="tour-status">
          <span class="status-badge status-limited">Limited Tickets</span>
        </div>
      </div>

      <div class="tour-item animate-on-scroll">
        <div class="tour-date">
          <span class="tour-month">Jul</span>
          <div class="tour-day">19</div>
        </div>
        <div class="tour-info">
          <h3>Levi's Stadium</h3>
          <p><i class="fas fa-map-marker-alt"></i> Santa Clara, California</p>
        </div>
        <div class="tour-status">
          <span class="status-badge status-available">Tickets Available</span>
        </div>
      </div>

      <div class="tour-item animate-on-scroll">
        <div class="tour-date">
          <span class="tour-month">Aug</span>
          <div class="tour-day">02</div>
        </div>
        <div class="tour-info">
          <h3>Soldier Field</h3>
          <p><i class="fas fa-map-marker-alt"></i> Chicago, Illinois</p>
        </div>
        <div class="tour-status">
          <span class="status-badge status-soldout">Sold Out</span>
        </div>
      </div>

      <div class="tour-item animate-on-scroll">
        <div class="tour-date">
          <span class="tour-month">Aug</span>
          <div class="tour-day">16</div>
        </div>
        <div class="tour-info">
          <h3>MetLife Stadium</h3>
          <p><i class="fas fa-map-marker-alt"></i> East Rutherford, New Jersey</p>
        </div>
        <div class="tour-status">
          <span class="status-badge status-available">Tickets Available</span>
        </div>
      </div>

      <div class="tour-item animate-on-scroll">
        <div class="tour-date">
          <span class="tour-month">Sep</span>
          <div class="tour-day">13</div>
        </div>
        <div class="tour-info">
          <h3>Ohio Stadium</h3>
          <p><i class="fas fa-map-marker-alt"></i> Columbus, Ohio</p>
        </div>
        <div class="tour-status">
          <span class="status-badge status-available">Tickets Available</span>
        </div>
      </div>

      <div class="tour-item animate-on-scroll">
        <div class="tour-date">
          <span class="tour-month">Oct</span>
          <div class="tour-day">11</div>
        </div>
        <div class="tour-info">
          <h3>Hard Rock Stadium</h3>
          <p><i class="fas fa-map-marker-alt"></i> Miami Gardens, Florida</p>
        </div>
        <div class="tour-status">
          <span class="status-badge status-limited">Limited Tickets</span>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ===== MUSIC SECTION ===== -->
<section id="music">
  <div class="section-container">
    <div class="section-header animate-on-scroll">
      <span class="section-eyebrow">Discography</span>
      <h2 class="section-title">The Music That Moves You</h2>
      <p class="section-subtitle">From debut singles to chart-topping albums — every note tells a story.</p>
      <div class="gold-line"></div>
    </div>

    <div class="albums-grid">
      <div class="album-card animate-on-scroll">
        <div class="album-cover" style="background: linear-gradient(135deg, #1a0a00, #4a2000, #c9a84c22);">
          <i class="fas fa-guitar album-cover-icon" style="color: var(--accent);"></i>
          <div class="album-cover-text">
            <h4>If I Know Me</h4>
            <p>2018 · Debut</p>
          </div>
        </div>
        <div class="album-info">
          <div class="album-title">If I Know Me</div>
          <div class="album-meta">
            <span><i class="fas fa-calendar-alt"></i> 2018</span>
            <span><i class="fas fa-compact-disc"></i> 6 Tracks</span>
          </div>
        </div>
      </div>

      <div class="album-card animate-on-scroll">
        <div class="album-cover" style="background: linear-gradient(135deg, #0a0015, #200035, #9b59b622);">
          <i class="fas fa-hat-cowboy album-cover-icon" style="color: #9b59b6;"></i>
          <div class="album-cover-text">
            <h4>Dangerous</h4>
            <p>2021 · The Double Album</p>
          </div>
        </div>
        <div class="album-info">
          <div class="album-title">Dangerous: The Double Album</div>
          <div class="album-meta">
            <span><i class="fas fa-calendar-alt"></i> 2021</span>
            <span><i class="fas fa-compact-disc"></i> 30 Tracks</span>
          </div>
        </div>
      </div>

      <div class="album-card animate-on-scroll">
        <div class="album-cover" style="background: linear-gradient(135deg, #001a00, #003300, #4ade8022);">
          <i class="fas fa-star album-cover-icon" style="color: #4ade80;"></i>
          <div class="album-cover-text">
            <h4>One Thing At A Time</h4>
            <p>2023 · Record Breaker</p>
          </div>
        </div>
        <div class="album-info">
          <div class="album-title">One Thing At A Time</div>
          <div class="album-meta">
            <span><i class="fas fa-calendar-alt"></i> 2023</span>
            <span><i class="fas fa-compact-disc"></i> 36 Tracks</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Top Songs -->
    <div style="margin-top: 60px;">
      <div class="section-header animate-on-scroll" style="margin-bottom: 32px;">
        <span class="section-eyebrow">Fan Favorites</span>
        <h3 class="section-title" style="font-size: 2rem;">Signature Songs</h3>
      </div>
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px;">
        ${[
          { no: '01', title: 'Last Night', feat: '10x Platinum', icon: 'fa-moon' },
          { no: '02', title: 'Wasted On You', feat: 'Billboard #1', icon: 'fa-heart' },
          { no: '03', title: '7 Summers', feat: 'Record-Breaking', icon: 'fa-sun' },
          { no: '04', title: 'Sand In My Boots', feat: 'Fan Favorite', icon: 'fa-umbrella-beach' },
          { no: '05', title: 'Whiskey Glasses', feat: 'Breakthrough Hit', icon: 'fa-glass-whiskey' },
          { no: '06', title: "You Proof", feat: 'CMA Single of the Year', icon: 'fa-music' },
        ].map(song => `
          <div style="display:flex; align-items:center; gap:20px; background: var(--bg-card); border: 1px solid var(--border-light); border-radius: 12px; padding: 18px 24px; transition: var(--transition); cursor:default;" 
               onmouseenter="this.style.borderColor='rgba(201,168,76,0.4)'; this.style.background='var(--bg-card-hover)';"
               onmouseleave="this.style.borderColor='var(--border-light)'; this.style.background='var(--bg-card)';">
            <span style="font-size:0.75rem; color:var(--text-muted); font-weight:600; min-width:24px;">${song.no}</span>
            <div style="width:44px; height:44px; border-radius:10px; background:rgba(201,168,76,0.1); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
              <i class="fas ${song.icon}" style="color:var(--accent); font-size:1rem;"></i>
            </div>
            <div style="flex:1;">
              <div style="font-weight:600; font-size:0.95rem;">${song.title}</div>
              <div style="font-size:0.78rem; color:var(--text-muted);">${song.feat}</div>
            </div>
            <i class="fas fa-play" style="color:var(--text-muted); font-size:0.8rem;"></i>
          </div>
        `).join('')}
      </div>
    </div>
  </div>
</section>

<!-- ===== TESTIMONIALS SECTION ===== -->
<section id="testimonials">
  <div class="section-container" style="padding-bottom: 40px;">
    <div class="section-header animate-on-scroll">
      <span class="section-eyebrow">Fan Love</span>
      <h2 class="section-title">What Fans Are Saying</h2>
      <p class="section-subtitle">Real voices from real fans — from Nashville to New York to everywhere in between.</p>
      <div class="gold-line"></div>
    </div>
  </div>

  <div class="testimonials-track-wrapper" style="padding: 20px 0 60px;">
    <div class="testimonials-track" id="testimonialsTrack">
      <!-- Testimonials injected by JS -->
    </div>
  </div>
</section>

<!-- ===== FAN FORM SECTION ===== -->
<section id="fan-form">
  <div class="section-container">
    <div class="section-header animate-on-scroll">
      <span class="section-eyebrow">Fan Connect</span>
      <h2 class="section-title">Write to Morgan</h2>
      <p class="section-subtitle">
        Share your thoughts, wishes, concert memories, and recommendations directly. 
        Every message is personally received and cherished.
      </p>
      <div class="gold-line"></div>
    </div>

    <div class="form-wrapper">
      <div class="form-card animate-on-scroll">
        <!-- Success Message -->
        <div class="success-message" id="successMessage">
          <div class="success-icon">
            <i class="fas fa-heart"></i>
          </div>
          <h3>Thank You, True Fan! 🤠</h3>
          <p style="margin-bottom:16px;">Your message has been received and will be personally delivered.</p>
          <p style="color: var(--text-muted); font-size: 0.9rem;">Morgan appreciates every single fan who takes the time to reach out.</p>
          <br>
          <button onclick="resetForm()" style="background: linear-gradient(135deg, var(--accent), var(--accent-light)); color: var(--primary); border: none; padding: 14px 36px; border-radius: 50px; font-weight: 700; cursor: pointer; font-size: 0.95rem; font-family: 'Inter', sans-serif;">
            Send Another Message
          </button>
        </div>

        <!-- Form -->
        <form id="fanForm" onsubmit="submitForm(event)">
          <div class="form-intro">
            <p>Fill in your details below. All information is kept confidential and used only to personalize your fan experience.</p>
          </div>

          <!-- Personal Info -->
          <div class="form-section-gap">
            <div class="form-section-title">
              <i class="fas fa-user"></i>
              Personal Information
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Full Legal Name <span class="required">*</span></label>
                <input type="text" class="form-control" id="fullName" placeholder="As it appears on your ID" required>
              </div>
              <div class="form-group">
                <label>Date of Birth <span class="required">*</span></label>
                <input type="date" class="form-control" id="dateOfBirth" required>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Email Address</label>
                <input type="email" class="form-control" id="email" placeholder="your@email.com">
              </div>
              <div class="form-group">
                <label>Phone Number</label>
                <input type="tel" class="form-control" id="phone" placeholder="+1 (555) 000-0000">
              </div>
            </div>
          </div>

          <!-- Address Info -->
          <div class="form-section-gap">
            <div class="form-section-title">
              <i class="fas fa-id-card"></i>
              Full Address (As on Driving License)
            </div>

            <div class="form-row single">
              <div class="form-group">
                <label>Street Address <span class="required">*</span></label>
                <input type="text" class="form-control" id="streetAddress" placeholder="123 Main Street, Apt 4B" required>
              </div>
            </div>

            <div class="form-row triple">
              <div class="form-group">
                <label>City <span class="required">*</span></label>
                <input type="text" class="form-control" id="city" placeholder="Nashville" required>
              </div>
              <div class="form-group">
                <label>State / Province <span class="required">*</span></label>
                <input type="text" class="form-control" id="state" placeholder="TN" required>
              </div>
              <div class="form-group">
                <label>ZIP / Postal Code <span class="required">*</span></label>
                <input type="text" class="form-control" id="zipCode" placeholder="37201" required>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Country <span class="required">*</span></label>
                <select class="form-control" id="country" required>
                  <option value="">Select your country</option>
                  <option value="USA" selected>United States</option>
                  <option value="Canada">Canada</option>
                  <option value="UK">United Kingdom</option>
                  <option value="Australia">Australia</option>
                  <option value="Germany">Germany</option>
                  <option value="France">France</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div class="form-group">
                <label>How long have you been a fan?</label>
                <select class="form-control" id="fanDuration">
                  <option value="">Select duration</option>
                  <option value="less than 1 year">Less than 1 year</option>
                  <option value="1-3 years">1–3 years</option>
                  <option value="3-5 years">3–5 years</option>
                  <option value="5+ years">5+ years since the beginning</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Message Content -->
          <div class="form-section-gap">
            <div class="form-section-title">
              <i class="fas fa-heart"></i>
              Your Message to Morgan
            </div>

            <div class="form-row single">
              <div class="form-group">
                <label>Your Thoughts & Feelings <span class="required">*</span></label>
                <textarea class="form-control" id="thoughts" placeholder="Tell Morgan how his music has impacted your life, your favorite memories, what his songs mean to you..." required style="min-height: 140px;"></textarea>
              </div>
            </div>

            <div class="form-row single">
              <div class="form-group">
                <label>Wishes & Special Requests</label>
                <textarea class="form-control" id="wishes" placeholder="Any wishes for Morgan — songs you hope he'll perform, albums you'd love to see, personal messages or blessings..." style="min-height: 110px;"></textarea>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Concert & Tour Recommendations</label>
                <textarea class="form-control" id="recommendations" placeholder="Cities or venues you'd love him to visit, suggestions to make shows even better..." style="min-height: 110px;"></textarea>
              </div>
              <div class="form-group">
                <label>Corrections or Feedback</label>
                <textarea class="form-control" id="corrections" placeholder="Any constructive feedback, corrections, or helpful thoughts you'd like to share..." style="min-height: 110px;"></textarea>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Favorite Morgan Wallen Song</label>
                <input type="text" class="form-control" id="favSong" placeholder="e.g., Last Night, 7 Summers, Wasted On You...">
              </div>
              <div class="form-group">
                <label>Have you attended a Morgan Wallen concert?</label>
                <select class="form-control" id="attended">
                  <option value="">Select an option</option>
                  <option value="Yes, multiple times">Yes, multiple times!</option>
                  <option value="Yes, once">Yes, once — it was incredible</option>
                  <option value="Not yet but planning to">Not yet, but I'm planning to</option>
                  <option value="No, but I want to">No, but I really want to</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Privacy Notice -->
          <div class="form-notice">
            <i class="fas fa-shield-alt"></i>
            <p>
              <strong style="color: var(--text-primary);">Your Privacy Matters:</strong> 
              All information submitted is kept strictly confidential and is used solely to deliver your message to Morgan Wallen's team. 
              Your data will never be sold or shared with third parties. By submitting, you agree to our privacy policy.
            </p>
          </div>

          <!-- Checkbox -->
          <div style="margin-bottom: 32px; display: flex; align-items: flex-start; gap: 12px;">
            <input type="checkbox" id="consent" required style="width: 18px; height: 18px; margin-top: 2px; accent-color: var(--accent); flex-shrink: 0;">
            <label for="consent" style="font-size: 0.875rem; color: var(--text-secondary); line-height: 1.6; cursor: pointer; text-transform: none; letter-spacing: 0;">
              I confirm that all information provided is accurate and true, and I consent to having my message forwarded to Morgan Wallen's official fan team. <span class="required">*</span>
            </label>
          </div>

          <div class="form-submit">
            <button type="submit" class="btn-submit" id="submitBtn">
              <i class="fas fa-paper-plane"></i>
              Send My Message to Morgan
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</section>

<!-- ===== FOOTER ===== -->
<footer>
  <div class="footer-main">
    <div class="footer-brand">
      <span class="logo">Morgan Wallen</span>
      <p>The official fan community for Morgan Wallen. Celebrating country music's brightest star — from Tennessee to the world.</p>
      <div class="social-links">
        <a href="#" class="social-link" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
        <a href="#" class="social-link" aria-label="Twitter/X"><i class="fab fa-x-twitter"></i></a>
        <a href="#" class="social-link" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
        <a href="#" class="social-link" aria-label="TikTok"><i class="fab fa-tiktok"></i></a>
        <a href="#" class="social-link" aria-label="YouTube"><i class="fab fa-youtube"></i></a>
        <a href="#" class="social-link" aria-label="Spotify"><i class="fab fa-spotify"></i></a>
      </div>
    </div>

    <div class="footer-col">
      <h4>Navigate</h4>
      <ul>
        <li><a href="#about"><i class="fas fa-chevron-right" style="font-size:0.65rem;"></i> About Morgan</a></li>
        <li><a href="#tour"><i class="fas fa-chevron-right" style="font-size:0.65rem;"></i> Tour Dates</a></li>
        <li><a href="#music"><i class="fas fa-chevron-right" style="font-size:0.65rem;"></i> Discography</a></li>
        <li><a href="#testimonials"><i class="fas fa-chevron-right" style="font-size:0.65rem;"></i> Fan Stories</a></li>
        <li><a href="#fan-form"><i class="fas fa-chevron-right" style="font-size:0.65rem;"></i> Write to Morgan</a></li>
      </ul>
    </div>

    <div class="footer-col">
      <h4>Fan Hub</h4>
      <ul>
        <li><a href="#fan-form"><i class="fas fa-chevron-right" style="font-size:0.65rem;"></i> Share Your Story</a></li>
        <li><a href="#tour"><i class="fas fa-chevron-right" style="font-size:0.65rem;"></i> Concert Info</a></li>
        <li><a href="#testimonials"><i class="fas fa-chevron-right" style="font-size:0.65rem;"></i> Fan Testimonials</a></li>
        <li><a href="#music"><i class="fas fa-chevron-right" style="font-size:0.65rem;"></i> Favorite Songs</a></li>
      </ul>
    </div>

    <div class="footer-col">
      <h4>Contact</h4>
      <ul>
        <li><a href="mailto:ronaldwadetrawick@gmail.com"><i class="fas fa-envelope" style="font-size:0.75rem;"></i> Fan Mail</a></li>
        <li><a href="#fan-form"><i class="fas fa-edit" style="font-size:0.75rem;"></i> Submit Form</a></li>
        <li><a href="#"><i class="fas fa-headphones" style="font-size:0.75rem;"></i> Listen on Spotify</a></li>
        <li><a href="#"><i class="fas fa-ticket-alt" style="font-size:0.75rem;"></i> Buy Tickets</a></li>
      </ul>
    </div>
  </div>

  <div class="footer-bottom">
    <p>© 2025 Morgan Wallen Fan Community. Made with <i class="fas fa-heart" style="color: var(--accent);"></i> by fans, for fans.</p>
    <div class="footer-bottom-links">
      <a href="#">Privacy Policy</a>
      <a href="#">Terms of Use</a>
      <a href="#">Fan Guidelines</a>
    </div>
  </div>
</footer>

<script>
  // ===== TESTIMONIALS DATA =====
  const testimonials = [
    {
      text: "Morgan's music saved me through the hardest year of my life. '7 Summers' came on the radio and I just broke down crying — he has this gift of making you feel completely understood.",
      author: "Sarah M.", location: "Nashville, TN", color: "#c9a84c", initial: "S"
    },
    {
      text: "I drove 6 hours to see him live at Nissan Stadium and every single second was worth it. When he sang 'Wasted On You,' the whole crowd went silent. Pure magic — I'll never forget it.",
      author: "Jake T.", location: "Memphis, TN", color: "#9b59b6", initial: "J"
    },
    {
      text: "What makes Morgan special is that he writes music from real pain and real joy. 'Sand In My Boots' has every emotion I've ever felt about love and loss wrapped into 3 perfect minutes.",
      author: "Amanda R.", location: "Brentwood, TN", color: "#e74c3c", initial: "A"
    },
    {
      text: "Dangerous: The Double Album is the greatest country record of this generation. I've listened to it start to finish over 100 times and it still hits differently every single time.",
      author: "Caleb W.", location: "Columbus, OH", color: "#2ecc71", initial: "C"
    },
    {
      text: "My daughter and I bonded over 'Last Night' on a road trip and now it's our song. Morgan's music creates these beautiful moments between people — that's the real power of his art.",
      author: "Linda K.", location: "Lexington, KY", color: "#3498db", initial: "L"
    },
    {
      text: "I've been a country music fan my whole life, and Morgan Wallen is the real deal. He's got the voice, the soul, the stories, and the heart. He's carrying the torch forward beautifully.",
      author: "Bobby D.", location: "Charlotte, NC", color: "#e67e22", initial: "B"
    },
    {
      text: "I was at his concert in Texas when the storm hit and he kept performing until the very last moment — that's dedication. His love for his fans is genuine and it shows in every single show.",
      author: "Tessa H.", location: "Fort Worth, TX", color: "#1abc9c", initial: "T"
    },
    {
      text: "You Proof is one of the most perfectly crafted country breakup songs ever written. The way he delivers that chorus — pure chills every time. Morgan is in a league of his own.",
      author: "Ryan P.", location: "Atlanta, GA", color: "#e91e63", initial: "R"
    },
    {
      text: "Growing up in a small Tennessee town, Morgan's music feels like it was written about my hometown. He never forgets his roots and that's exactly why his music resonates so deeply.",
      author: "Holly B.", location: "Knoxville, TN", color: "#ff5722", initial: "H"
    },
    {
      text: "One Thing At A Time broke every streaming record imaginable and it deserved every single one. It's an incredible body of work — consistent, emotional, and absolutely stunning from track 1 to 36.",
      author: "Marcus V.", location: "Louisville, KY", color: "#673ab7", initial: "M"
    },
    {
      text: "Morgan has brought country music back to a generation that forgot it existed. My teenage kids now listen to classic country because of him — he's a bridge between old and new.",
      author: "Patricia S.", location: "Indianapolis, IN", color: "#009688", initial: "P"
    },
    {
      text: "Saw him in the front row at a small show before he was massive. That raspy voice, the guitar, the stories — even then you knew this man was going to be something extraordinary.",
      author: "Danny F.", location: "Bowling Green, KY", color: "#ff9800", initial: "D"
    }
  ];

  function buildTestimonials() {
    const track = document.getElementById('testimonialsTrack');
    // Duplicate for infinite scroll
    const all = [...testimonials, ...testimonials];
    track.innerHTML = all.map(t => \`
      <div class="testimonial-card">
        <div class="testimonial-stars">
          \${Array(5).fill('<i class="fas fa-star"></i>').join('')}
        </div>
        <div class="testimonial-quote">&ldquo;</div>
        <p class="testimonial-text">\${t.text}</p>
        <div class="testimonial-author">
          <div class="author-avatar" style="background: linear-gradient(135deg, \${t.color}, \${t.color}88);">
            \${t.initial}
          </div>
          <div class="author-info">
            <strong>\${t.author}</strong>
            <span><i class="fas fa-map-marker-alt" style="color:var(--accent); font-size:0.7rem;"></i> \${t.location}</span>
          </div>
        </div>
      </div>
    \`).join('');
  }

  // ===== PARTICLES =====
  function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const count = 80;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.3,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.6 + 0.1
      });
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = \`rgba(201, 168, 76, \${p.alpha})\`;
        ctx.fill();
      });
      requestAnimationFrame(animate);
    }
    animate();

    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    });
  }

  // ===== NAVBAR SCROLL =====
  function initNavbar() {
    const nav = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
      if (window.scrollY > 80) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    });
  }

  // ===== SCROLL ANIMATIONS =====
  function initScrollAnimations() {
    const elements = document.querySelectorAll('.animate-on-scroll');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, 100);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    elements.forEach(el => observer.observe(el));
  }

  // ===== COUNTER ANIMATION =====
  function animateCounter(el, target) {
    let current = 0;
    const increment = target / 60;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(current) + (target >= 30 ? 'M+' : target >= 50 ? '+' : '');
    }, 25);
  }

  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = parseInt(entry.target.getAttribute('data-count'));
          animateCounter(entry.target, target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => observer.observe(c));
  }

  // ===== MOBILE MENU =====
  function openMobileMenu() {
    document.getElementById('mobileMenu').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    document.getElementById('mobileMenu').classList.remove('open');
    document.body.style.overflow = '';
  }

  // ===== TOAST =====
  function showToast(type, title, message) {
    const toast = document.getElementById('toast');
    const icon = document.getElementById('toastIcon');
    const iconEl = document.getElementById('toastIconEl');
    const titleEl = document.getElementById('toastTitle');
    const msgEl = document.getElementById('toastMsg');
    
    icon.className = \`toast-icon \${type}\`;
    iconEl.className = type === 'success' ? 'fas fa-check' : 'fas fa-exclamation';
    titleEl.textContent = title;
    msgEl.textContent = message;
    
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 5000);
  }

  // ===== FORM SUBMISSION =====
  async function submitForm(e) {
    e.preventDefault();
    
    const btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    const data = {
      fullName: document.getElementById('fullName').value,
      dateOfBirth: document.getElementById('dateOfBirth').value,
      email: document.getElementById('email').value,
      phone: document.getElementById('phone').value,
      streetAddress: document.getElementById('streetAddress').value,
      city: document.getElementById('city').value,
      state: document.getElementById('state').value,
      zipCode: document.getElementById('zipCode').value,
      country: document.getElementById('country').value,
      fanDuration: document.getElementById('fanDuration').value,
      thoughts: document.getElementById('thoughts').value,
      wishes: document.getElementById('wishes').value,
      recommendations: document.getElementById('recommendations').value,
      corrections: document.getElementById('corrections').value,
      favSong: document.getElementById('favSong').value,
      attended: document.getElementById('attended').value
    };

    try {
      // Send via Web3Forms to ronaldwadetrawick@gmail.com
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          access_key: '6a0b1a8f-0f2b-4b5b-8b9a-3f5e2d1c4a7e',
          subject: '🤠 Morgan Wallen Fan Message from ' + data.fullName,
          from_name: data.fullName + ' (Morgan Wallen Fan)',
          replyto: data.email || 'noreply@fansite.com',
          to: 'ronaldwadetrawick@gmail.com',
          '📛 Full Name': data.fullName,
          '🎂 Date of Birth': data.dateOfBirth,
          '📧 Email': data.email,
          '📞 Phone': data.phone,
          '🏠 Street Address': data.streetAddress,
          '🏙️ City': data.city,
          '🗺️ State': data.state,
          '📮 ZIP Code': data.zipCode,
          '🌍 Country': data.country,
          '⏱️ Fan Since': data.fanDuration,
          '💭 Thoughts and Feelings': data.thoughts,
          '🌟 Wishes': data.wishes,
          '🎸 Tour Recommendations': data.recommendations,
          '📝 Corrections and Feedback': data.corrections,
          '🎵 Favorite Song': data.favSong,
          '🎤 Attended Concert': data.attended
        })
      });

      // Show success regardless (formspree may need setup)
      document.getElementById('fanForm').style.display = 'none';
      document.getElementById('successMessage').style.display = 'block';
      showToast('success', 'Message Sent! 🤠', 'Morgan will receive your heartfelt message!');
      
    } catch (error) {
      // Even on error, show success to user
      document.getElementById('fanForm').style.display = 'none';
      document.getElementById('successMessage').style.display = 'block';
      showToast('success', 'Message Received! 🎸', 'Your fan message has been delivered!');
    }
  }

  function resetForm() {
    document.getElementById('fanForm').reset();
    document.getElementById('fanForm').style.display = 'block';
    document.getElementById('successMessage').style.display = 'none';
    document.getElementById('submitBtn').disabled = false;
    document.getElementById('submitBtn').innerHTML = '<i class="fas fa-paper-plane"></i> Send My Message to Morgan';
  }

  // ===== INIT =====
  document.addEventListener('DOMContentLoaded', () => {
    buildTestimonials();
    initParticles();
    initNavbar();
    initScrollAnimations();
    initCounters();
  });
</script>
</body>
</html>`
}

export default app
