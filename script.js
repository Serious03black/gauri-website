/* ==========================================================================
   DESIGN ELECTRONICS — SINGLE-PAGE INTERACTIVITY
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. STICKY HEADER & MOBILE DRAWER
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");

  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  };
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("open");
      mobileBtn.setAttribute("aria-expanded", String(isOpen));
      mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("open");
        mobileBtn.setAttribute("aria-expanded", "false");
        mobileDrawer.setAttribute("aria-hidden", "true");
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. HERO BACKGROUND SLIDESHOW
     ------------------------------------------------------------------------ */
  const heroSlides = Array.from(document.querySelectorAll(".hero-slide"));
  let heroIndex = 0;

  if (heroSlides.length > 1) {
    setInterval(() => {
      heroSlides[heroIndex].classList.remove("active");
      heroIndex = (heroIndex + 1) % heroSlides.length;
      heroSlides[heroIndex].classList.add("active");
    }, 6500);
  }

  /* ------------------------------------------------------------------------
     3. INTERACTIVE COMPANY VIDEO PLAYER (CANVAS SHOWCASE REEL)
     ------------------------------------------------------------------------ */
  const videoCard = document.getElementById("video-card");
  const centerPlay = document.getElementById("video-center-play");
  const vcPlay = document.getElementById("vc-play");
  const vcMute = document.getElementById("vc-mute");
  const vcFullscreen = document.getElementById("vc-fullscreen");
  const vcTime = document.getElementById("vc-time");
  const vcProgress = document.getElementById("vc-progress");
  const vcProgressFill = document.getElementById("vc-progress-fill");
  const reelCanvas = document.getElementById("reel-canvas");

  if (videoCard && reelCanvas) {
    const ctx = reelCanvas.getContext("2d");
    const iconPlay = vcPlay.querySelector(".icon-play");
    const iconPause = vcPlay.querySelector(".icon-pause");
    const duration = 24; // seconds loop
    let isPlaying = false;
    let currentTime = 0;
    let lastTs = 0;
    let rafId = null;

    const scenes = [
      { title: "RESIDENTIAL AUTOMATION", sub: "Effortless Control Over Lighting, Climate & Audio" },
      { title: "CORPORATE AV INTEGRATION", sub: "Unified Boardrooms & Collaboration Environments" },
      { title: "COMMAND & CONTROL CENTERS", sub: "Mission-Critical Monitoring & Video Walls" },
      { title: "IMAGINE • INVENT • INTEGRATE", sub: "Niagara • Mississauga • Toronto • Worldwide" }
    ];

    const renderReel = (t) => {
      const w = reelCanvas.width;
      const h = reelCanvas.height;
      const sceneIdx = Math.floor((t / duration) * scenes.length) % scenes.length;
      const scene = scenes[sceneIdx];

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#101217");
      grad.addColorStop(1, "#1e222b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Animated subtle grid + waves
      ctx.strokeStyle = "rgba(243, 139, 22, 0.22)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 24) {
          const y = h * 0.62 + Math.sin(x * 0.012 + t * (1.4 + i * 0.35) + i) * (20 + i * 8);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.fillStyle = "#f38b16";
      ctx.font = "600 13px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("DESIGN ELECTRONICS SHOWCASE", w / 2, h * 0.36);

      ctx.fillStyle = "#ffffff";
      ctx.font = "300 26px Inter, sans-serif";
      ctx.fillText(scene.title, w / 2, h * 0.48);

      ctx.fillStyle = "#cfd2d8";
      ctx.font = "400 14px Inter, sans-serif";
      ctx.fillText(scene.sub, w / 2, h * 0.57);
    };

    const updateUI = () => {
      const mins = Math.floor(currentTime / 60);
      const secs = Math.floor(currentTime % 60)
        .toString()
        .padStart(2, "0");
      vcTime.textContent = `${mins}:${secs}`;
      const pct = Math.min(100, (currentTime / duration) * 100);
      vcProgressFill.style.width = `${pct}%`;
      vcProgress.setAttribute("aria-valuenow", String(Math.round(pct)));
    };

    const tick = (ts) => {
      if (!isPlaying) return;
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      currentTime = (currentTime + dt) % duration;
      renderReel(currentTime);
      updateUI();
      rafId = requestAnimationFrame(tick);
    };

    const togglePlay = () => {
      isPlaying = !isPlaying;
      videoCard.classList.toggle("playing", isPlaying);
      iconPlay.style.display = isPlaying ? "none" : "block";
      iconPause.style.display = isPlaying ? "block" : "none";
      if (isPlaying) {
        lastTs = 0;
        renderReel(currentTime);
        rafId = requestAnimationFrame(tick);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };

    centerPlay.addEventListener("click", togglePlay);
    vcPlay.addEventListener("click", togglePlay);
    reelCanvas.addEventListener("click", togglePlay);

    vcProgress.addEventListener("click", (e) => {
      const rect = vcProgress.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      currentTime = ratio * duration;
      renderReel(currentTime);
      updateUI();
    });

    vcMute.addEventListener("click", () => {
      vcMute.classList.toggle("muted");
      vcMute.style.opacity = vcMute.classList.contains("muted") ? "0.4" : "0.9";
    });

    vcFullscreen.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        videoCard.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. SOLUTIONS SHOWCASE CAROUSEL
     ------------------------------------------------------------------------ */
  const solutionsData = [
    {
      label: "CORPORATE",
      title: "Corporate<br />Solutions",
      image: "assets/corporate-lounge.jpg",
      desc: "Implement a custom commercial audio video installation or building automation system into your Toronto-area business or institution to improve efficiency and enhance the experience for employees and clients alike. Collaboration, security, and more will all be at your fingertips with a single interface."
    },
    {
      label: "GOVERNMENT",
      title: "Government<br />Solutions",
      image: "assets/sector-command.jpg",
      desc: "Deliver secure, reliable communications across council chambers, civic auditoriums, and municipal facilities with encrypted AV distribution, automated recording, and intuitive operator touch panels."
    },
    {
      label: "ENTERTAINMENT & ATTRACTIONS",
      title: "Entertainment &<br />Attractions",
      image: "assets/sector-entertainment.jpg",
      desc: "Captivate audiences in museums, theme parks, and experiential venues with synchronized multi-channel projection, spatial audio, architectural show lighting, and rock-solid show control."
    },
    {
      label: "GAMING",
      title: "Gaming &<br />Hospitality",
      image: "assets/banner-theater.jpg",
      desc: "Elevate casino floors, VIP lounges, and sportsbooks with ultra-bright LED video walls, dynamic digital signage, distributed audio zones, and centralized building automation."
    },
    {
      label: "COMMAND & CONTROL CENTERS",
      title: "Command &<br />Control Centers",
      image: "assets/sector-command.jpg",
      desc: "Maintain 24/7 situational awareness in mission-critical operations centers with low-latency KVM switching, redundant AV-over-IP routing, and expansive multi-source video walls."
    },
    {
      label: "HIGHER EDUCATION",
      title: "Higher Education<br />Solutions",
      image: "assets/sector-education.jpg",
      desc: "Empower faculty and students with hybrid-ready lecture halls, one-touch smart podiums, automated lecture capture, and campus-wide room scheduling and remote AV management."
    },
    {
      label: "RESIDENTIAL",
      title: "Residential<br />Solutions",
      image: "assets/project-manor.jpg",
      desc: "Unify whole-home lighting, motorized shading, multi-room audio, private cinema rooms, and enterprise-grade security inside a tailored Crestron or Savant interface."
    }
  ];

  const dotsWrap = document.getElementById("solutions-dots");
  const solMedia = document.getElementById("solutions-media");
  const solTitle = document.getElementById("solutions-title");
  const solDesc = document.getElementById("solutions-desc");
  const solLinksWrap = document.getElementById("solutions-links");
  let activeSolution = 0;

  const renderSolutions = (idx) => {
    activeSolution = idx;
    const item = solutionsData[idx];
    solMedia.style.backgroundImage = `url('${item.image}')`;
    solTitle.innerHTML = item.title;
    solDesc.textContent = item.desc;

    Array.from(dotsWrap.children).forEach((dot, i) => {
      dot.classList.toggle("active", i === idx);
      dot.setAttribute("aria-selected", String(i === idx));
    });

    // Build orange links excluding or highlighting active
    solLinksWrap.innerHTML = "";
    const linkItems = solutionsData.filter((_, i) => i !== idx && i < 6);
    linkItems.forEach((entry, pos) => {
      const actualIdx = solutionsData.indexOf(entry);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "solution-tab-btn";
      btn.textContent = entry.label;
      btn.addEventListener("click", () => renderSolutions(actualIdx));
      solLinksWrap.appendChild(btn);

      if (pos < linkItems.length - 1) {
        const sep = document.createElement("span");
        sep.className = "solution-sep";
        sep.textContent = "|";
        solLinksWrap.appendChild(sep);
      }
    });
  };

  if (dotsWrap) {
    solutionsData.forEach((s, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", `Show ${s.label}`);
      dot.addEventListener("click", () => renderSolutions(i));
      dotsWrap.appendChild(dot);
    });
    renderSolutions(0);
  }

  // Allow header/footer commercial links to jump directly to a slide
  document.querySelectorAll("[data-slide-target]").forEach((el) => {
    el.addEventListener("click", () => {
      const target = Number(el.getAttribute("data-slide-target"));
      if (!Number.isNaN(target) && solutionsData[target]) {
        renderSolutions(target);
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. SECTORS HORIZONTAL CARD SCROLL & DRAG
     ------------------------------------------------------------------------ */
  const track = document.getElementById("sectors-track");
  const prevBtn = document.getElementById("sectors-prev");
  const nextBtn = document.getElementById("sectors-next");

  if (track && prevBtn && nextBtn) {
    prevBtn.addEventListener("click", () => {
      track.scrollBy({ left: -362, behavior: "smooth" });
    });
    nextBtn.addEventListener("click", () => {
      track.scrollBy({ left: 362, behavior: "smooth" });
    });

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    track.addEventListener("mousedown", (e) => {
      isDown = true;
      track.classList.add("dragging");
      startX = e.pageX - track.offsetLeft;
      scrollLeft = track.scrollLeft;
    });

    window.addEventListener("mouseup", () => {
      isDown = false;
      track.classList.remove("dragging");
    });

    track.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.4;
      track.scrollLeft = scrollLeft - walk;
    });
  }

  /* ------------------------------------------------------------------------
     6. INTERACTIVE MODAL (SERVICES, BRANDS, BLOG, SECTORS, TOURS)
     ------------------------------------------------------------------------ */
  const modal = document.getElementById("info-modal");
  const modalClose = document.getElementById("modal-close");
  const modalKicker = document.getElementById("modal-kicker");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalCta = document.getElementById("modal-cta");

  const modalContent = {
    about: {
      kicker: "ABOUT DESIGN ELECTRONICS",
      title: "Imagine • Invent • Integrate",
      html: `<p>Serving Niagara, Mississauga, Toronto, and clients worldwide, Design Electronics engineers end-to-end audio-video, lighting, security, and building automation environments.</p>
      <ul><li>HTA Certified residential technology integrators</li><li>In-house engineering, CAD design, programming &amp; commissioning</li><li>Dedicated 24/7 client support &amp; preventative care</li></ul>`
    },
    services: {
      kicker: "OUR SERVICES",
      title: "Full-Lifecycle Integration Services",
      html: `<p>Every project moves seamlessly from architectural collaboration to post-installation care:</p>
      <ul><li>Consultation, system engineering &amp; acoustical modeling</li><li>Custom Crestron, Lutron &amp; Savant programming</li><li>Structured cabling, rack fabrication &amp; clean installation</li><li>Ongoing remote monitoring and service agreements</li></ul>`
    },
    brands: {
      kicker: "PARTNER ECOSYSTEM",
      title: "Industry-Leading Technology Brands",
      html: `<p>We specify proven commercial and luxury residential manufacturers for unmatched reliability:</p>
      <ul><li><strong>Control &amp; Automation:</strong> Crestron, Savant, Lutron</li><li><strong>Audio &amp; Cinema:</strong> Sonos, Bowers &amp; Wilkins, McIntosh, Sony, Barco</li><li><strong>Networking &amp; Security:</strong> Cisco, Ruckus, Axis Communications</li></ul>`
    },
    blog: {
      kicker: "INSIGHTS & NEWS",
      title: "Latest From Design Electronics",
      html: `<p>Explore expert perspectives from our engineering team:</p>
      <ul><li><strong>Human-Centric Lighting:</strong> Tuning circadian wellness across home &amp; office spaces.</li><li><strong>Hybrid Boardrooms:</strong> Designing zero-friction Microsoft Teams &amp; Zoom Rooms.</li><li><strong>Private Cinema Acoustics:</strong> Achieving reference-grade sound isolation in custom homes.</li></ul>`
    },
    tourResidential: {
      kicker: "VIRTUAL SMART HOME TOUR",
      title: "A Seamless Approach to Your Routines",
      html: `<p>Walk through a typical day powered by unified home automation:</p>
      <ul><li><strong>Morning:</strong> Motorized shades rise gently while kitchen audio plays your morning briefing.</li><li><strong>Afternoon:</strong> Smart climate zones optimize comfort and energy automatically.</li><li><strong>Evening:</strong> A single "Movie Night" tap dims architectural lighting and powers on the theater.</li></ul>`
    },
    tourCommercial: {
      kicker: "VIRTUAL WORKPLACE TOUR",
      title: "Embrace a Seamless Work Environment",
      html: `<p>Discover how intelligent commercial integration elevates daily operations:</p>
      <ul><li><strong>One-Touch Meetings:</strong> Walk into any room and launch video calls within seconds.</li><li><strong>Smart Occupancy:</strong> Automated lighting and HVAC adjust dynamically to room usage.</li><li><strong>Enterprise Security:</strong> Unified access control, surveillance, and digital signage management.</li></ul>`
    },
    sectorResidential: {
      kicker: "RESIDENTIAL INTEGRATION",
      title: "Luxury Smart Home Automation",
      html: `<p>Experience comfort, convenience, and luxury with a custom home tailored to your lifestyle.</p>
      <ul><li>Crestron &amp; Savant whole-home touch control</li><li>Architectural lighting &amp; motorized window treatments</li><li>Private Reference Home Theaters &amp; multi-room audio</li></ul>`
    },
    sectorCommand: {
      kicker: "MISSION-CRITICAL AV",
      title: "Command & Control Centers",
      html: `<p>Maintain 24/7 operational awareness with redundant, ultra-low-latency visualization.</p>
      <ul><li>Seamless multi-source LED &amp; LCD video walls</li><li>Secure KVM matrix switching &amp; operator consoles</li><li>Centralized surveillance &amp; alert routing</li></ul>`
    },
    sectorCorporate: {
      kicker: "COMMERCIAL AV",
      title: "Corporate Integration",
      html: `<p>Streamline collaboration across boardrooms, huddle spaces, and executive lounges.</p>
      <ul><li>Zero-touch Microsoft Teams &amp; Zoom conferencing</li><li>Digital signage &amp; room scheduling panels</li><li>Enterprise building lighting &amp; climate automation</li></ul>`
    },
    sectorEducation: {
      kicker: "CAMPUS TECHNOLOGY",
      title: "Higher Education Solutions",
      html: `<p>Engage students with intuitive classroom and lecture hall technology.</p>
      <ul><li>One-touch smart lecterns &amp; dual-projection displays</li><li>Automated lecture capture &amp; hybrid streaming</li><li>Campus-wide networked AV monitoring</li></ul>`
    },
    sectorEntertainment: {
      kicker: "EXPERIENTIAL VENUES",
      title: "Entertainment & Attractions",
      html: `<p>Bring museums, attractions, and immersive exhibits to life with synchronized media.</p>
      <ul><li>Curved panoramic projection &amp; spatial audio</li><li>Automated show control &amp; theatrical lighting</li><li>Ruggedized commercial displays for high-traffic spaces</li></ul>`
    }
  };

  const openModal = (key) => {
    const data = modalContent[key];
    if (!data || !modal) return;
    modalKicker.textContent = data.kicker;
    modalTitle.textContent = data.title;
    modalBody.innerHTML = data.html;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  };

  document.querySelectorAll("[data-modal]").forEach((trigger) => {
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(trigger.getAttribute("data-modal"));
    });
  });

  document.querySelectorAll("[data-tour]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const type = btn.getAttribute("data-tour");
      openModal(type === "residential" ? "tourResidential" : "tourCommercial");
    });
  });

  const sectorKeyMap = {
    residential: "sectorResidential",
    command: "sectorCommand",
    corporate: "sectorCorporate",
    education: "sectorEducation",
    entertainment: "sectorEntertainment"
  };

  document.querySelectorAll("[data-sector]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const key = sectorKeyMap[link.getAttribute("data-sector")];
      if (key) openModal(key);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalCta) modalCta.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  /* ------------------------------------------------------------------------
     7. VERIFICATION CODE GENERATOR & CONTACT FORM VALIDATION
     ------------------------------------------------------------------------ */
  const captchaCanvas = document.getElementById("captcha-canvas");
  const captchaRefresh = document.getElementById("captcha-refresh");
  const captchaInput = document.getElementById("captcha-input");
  const contactForm = document.getElementById("contact-form");
  const formFeedback = document.getElementById("form-feedback");

  let activeCode = "4ABS6C";

  const drawCaptcha = (code) => {
    if (!captchaCanvas) return;
    const ctx = captchaCanvas.getContext("2d");
    const w = captchaCanvas.width;
    const h = captchaCanvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    ctx.font = "italic 600 28px Georgia, serif";
    ctx.fillStyle = "#181a1f";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(code, w / 2, h / 2 + 2);

    // Subtle strike-through lines matching reference style
    ctx.strokeStyle = "#22242a";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(42, h * 0.44);
    ctx.lineTo(w - 40, h * 0.56);
    ctx.moveTo(46, h * 0.58);
    ctx.lineTo(w - 42, h * 0.42);
    ctx.stroke();
  };

  const generateCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 6; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  };

  drawCaptcha(activeCode);

  if (captchaRefresh) {
    captchaRefresh.addEventListener("click", () => {
      activeCode = generateCode();
      drawCaptcha(activeCode);
      captchaInput.value = "";
      formFeedback.textContent = "";
      formFeedback.className = "form-feedback";
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const firstName = document.getElementById("first-name").value.trim();
      const lastName = document.getElementById("last-name").value.trim();
      const email = document.getElementById("email").value.trim();
      const message = document.getElementById("message").value.trim();
      const enteredCode = captchaInput.value.trim().toUpperCase();

      formFeedback.className = "form-feedback error";

      if (!firstName || !lastName || !email || !message) {
        formFeedback.textContent = "Please fill in all required fields.";
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        formFeedback.textContent = "Please enter a valid email address.";
        return;
      }

      if (enteredCode !== activeCode) {
        formFeedback.textContent = "Verification code does not match. Please try again.";
        return;
      }

      formFeedback.className = "form-feedback success";
      formFeedback.textContent = `Thank you, ${firstName}! A Design Electronics specialist will connect with you shortly.`;
      contactForm.reset();
      activeCode = generateCode();
      drawCaptcha(activeCode);
    });
  }

  /* ------------------------------------------------------------------------
     8. FOOTER ACCORDIONS & BACK TO TOP
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".footer-acc-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const parent = btn.closest(".footer-acc");
      const open = parent.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  const backToTop = document.getElementById("back-to-top");
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
