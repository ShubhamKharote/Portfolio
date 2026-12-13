/**
 * Main Interactive Portfolio Controller
 * Handles retractable sidebar, interactive canvas mode switcher, card spotlights,
 * typewriter, skills filter, updated project showcase modal, and direct email form.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'sk_sidebar_collapsed';
  function getEmail() {
    return window.SKSecurity ? window.SKSecurity.getProtectedEmail() : '';
  }
  function getRelayUrl() {
    return window.SKSecurity ? window.SKSecurity.getProtectedRelayUrl() : '';
  }

  /* ========================================================================
     1. Retractable Sidebar & Mobile Drawer
     ======================================================================== */
  function initSidebarControls() {
    const retractBtn = document.getElementById('sidebar-retract-btn');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');

    function toggleDesktopSidebar() {
      const collapsed = document.body.classList.toggle('sidebar-collapsed');
      localStorage.setItem(STORAGE_KEY, String(collapsed));
    }

    function openMobileDrawer() {
      if (!sidebar || !backdrop || !mobileMenuBtn) return;
      sidebar.classList.add('mobile-open');
      backdrop.classList.add('active');
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
      mobileMenuBtn.innerHTML = '<i class="bi bi-x-lg"></i>';
    }

    function closeMobileDrawer() {
      if (!sidebar || !backdrop || !mobileMenuBtn) return;
      sidebar.classList.remove('mobile-open');
      backdrop.classList.remove('active');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
      mobileMenuBtn.innerHTML = '<i class="bi bi-list"></i>';
    }

    if (retractBtn) {
      retractBtn.addEventListener('click', toggleDesktopSidebar);
    }

    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener('click', () => {
        if (sidebar.classList.contains('mobile-open')) {
          closeMobileDrawer();
        } else {
          openMobileDrawer();
        }
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', closeMobileDrawer);
    }

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          if (window.innerWidth > 991) {
            toggleDesktopSidebar();
          } else {
            sidebar.classList.contains('mobile-open') ? closeMobileDrawer() : openMobileDrawer();
          }
        }
      }
      if (e.key === 'Escape') {
        closeMobileDrawer();
        closeProjectModal();
      }
    });
  }

  /* ========================================================================
     2. Interactive Background Mode Switcher (Sketch Artist <-> Gamer HUD)
     ======================================================================== */
  function initCanvasModeControls() {
    const buttons = document.querySelectorAll('[data-bg-mode]');
    if (!buttons.length) return;

    const activeMode = (window.getInteractiveMode && window.getInteractiveMode()) || 'artist';
    buttons.forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-bg-mode') === activeMode);
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-bg-mode');
        if (window.setInteractiveMode) {
          window.setInteractiveMode(mode);
        }
      });
    });
  }

  /* ========================================================================
     3. Glass Card Mouse Spotlight & Subtle 3D Tilt
     ======================================================================== */
  function initCardSpotlights() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('.glass-card').forEach((card) => {
      const canTilt = !reducedMotion && card.classList.contains('card-lift');
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const xRatio = (e.clientX - rect.left) / rect.width;
        const yRatio = (e.clientY - rect.top) / rect.height;
        card.style.setProperty('--mouse-x', (xRatio * 100).toFixed(1) + '%');
        card.style.setProperty('--mouse-y', (yRatio * 100).toFixed(1) + '%');

        if (canTilt) {
          const rotY = (xRatio - 0.5) * 5.5;
          const rotX = (0.5 - yRatio) * 5.5;
          card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
        }
      });

      if (canTilt) {
        card.addEventListener('pointerleave', () => {
          card.style.transform = '';
        });
      }
    });
  }

  /* ========================================================================
     4. Home Page Typewriter
     ======================================================================== */
  function initTypewriter() {
    const target = document.querySelector('.typed-target');
    if (!target) return;

    const raw = target.getAttribute('data-roles') || 'Salesforce & NetSuite Developer,AIML Engineer,Sketch Artist,Gamer';
    const roles = raw.split(',').map((s) => s.trim()).filter(Boolean);
    if (!roles.length) return;

    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;

    function tick() {
      const current = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        target.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 72);
      } else {
        charIdx--;
        target.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 40);
      }
    }

    target.textContent = '';
    setTimeout(tick, 400);
  }

  /* ========================================================================
     5. About Page Skills Filter & Animated Bars
     ======================================================================== */
  function initSkillsSection() {
    const skillCards = document.querySelectorAll('.skill-bar-card');
    const filterButtons = document.querySelectorAll('[data-skill-filter]');
    if (!skillCards.length) return;

    function animateBars() {
      skillCards.forEach((card) => {
        const fill = card.querySelector('.skill-fill');
        const level = fill && fill.getAttribute('data-level');
        if (fill && level) {
          requestAnimationFrame(() => {
            fill.style.width = level + '%';
          });
        }
      });
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateBars();
            observer.disconnect();
          }
        });
      }, { threshold: 0.15 });

      const container = document.getElementById('skills-grid');
      if (container) observer.observe(container);
    } else {
      animateBars();
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-skill-filter');

        skillCards.forEach((card) => {
          const cat = card.getAttribute('data-category');
          const show = filter === 'all' || cat === filter;
          card.style.display = show ? '' : 'none';
        });
        animateBars();
      });
    });
  }

  /* ========================================================================
     6. Projects Showcase, Filtering & Detail Modal
     ======================================================================== */
  const PROJECTS_DATA = {
    'data-forge': {
      title: 'Data Forge – Salesforce Data Cloud Customer Intelligence Platform',
      category: 'Salesforce Data Cloud • Feb 2026',
      summary: 'Unified enterprise customer intelligence platform built on Salesforce Data Cloud, integrating multi-source Sales Cloud streams with predictive Einstein models and Agentforce interactions.',
      highlights: [
        'Integrated six Sales Cloud objects into Data Cloud using CRM Connector, Streaming API, and Bulk API.',
        'Configured four Data Model Objects (DMOs) to build unified customer profiles across Accounts, Contacts, Opportunities, Cases, and Events.',
        'Created customer segments, Einstein predictive models, Agentforce interactions, and executive dashboards automating 8 business metrics including CLV, churn risk, and engagement scores.'
      ],
      stack: ['Salesforce Data Cloud', 'Einstein AI', 'Agentforce', 'CRM Connector', 'Streaming API', 'Bulk API'],
      images: []
    },
    'doc-order-mgmt': {
      title: 'Document Processing & Order Management – Salesforce Sales Cloud',
      category: 'Salesforce Sales Cloud • 2025',
      summary: 'Automated document ingestion and order creation pipeline inside Salesforce Sales Cloud with human-in-the-loop Visualforce validation.',
      highlights: [
        'Built a REST API-based document and JSON extraction workflow paired with a Visualforce preview screen for user validation before record creation.',
        'Implemented Apex validation, invalid-email handling, and caching to reliably create Orders and Opportunities with product line items and attachments.'
      ],
      stack: ['Apex', 'Visualforce', 'REST API', 'JSON', 'Sales Cloud'],
      images: []
    },
    'live-weather-lwc': {
      title: 'Live Weather Widget – Salesforce LWC',
      category: 'Salesforce LWC • 2025',
      summary: 'Reusable Lightning Web Component embedded on the Sales Cloud home page delivering real-time weather conditions via Apex callouts.',
      highlights: [
        'Developed a responsive LWC UI with multi-city selection and dynamic weather telemetry.',
        'Built server-side Apex HTTP callouts to fetch and parse external weather API responses cleanly.'
      ],
      stack: ['Lightning Web Components (LWC)', 'Apex Callouts', 'JavaScript', 'Sales Cloud'],
      images: []
    },
    'blockchain-transfer': {
      title: 'Blockchain-Based Secure File Transfer System',
      category: 'Final Year Project • 2025',
      summary: 'Full-stack secure file transfer platform built with Python, FastAPI, and ReactJS featuring blockchain-based integrity verification, multi-factor authentication, and an immutable audit ledger.',
      highlights: [
        'Engineered backend APIs in Python and FastAPI for authenticated uploads and immutable hash verification.',
        'Built a ReactJS frontend with user onboarding, authenticated dashboard, and live blockchain audit explorer.',
        'Research published in IJARSCT (Stage I) and IRJAEM (Stage II) journals.'
      ],
      stack: ['Python', 'FastAPI', 'ReactJS', 'Blockchain', 'MFA'],
      images: [
        'assets/img/portfolio/DE1.png',
        'assets/img/portfolio/DE2.jpg',
        'assets/img/portfolio/DE3.jpg',
        'assets/img/portfolio/DE4.jpg'
      ]
    },
    'movie-recommender': {
      title: 'Bollywood Movie Recommendation System',
      category: 'AI / Machine Learning • Dec 2024',
      summary: 'Content-based machine learning recommendation web app using TF-IDF vectorization and cosine similarity across Bollywood movie metadata.',
      highlights: [
        'Processed movie metadata (genre, cast, director, keywords) with Pandas & NumPy.',
        'Applied TF-IDF vectorization and cosine similarity (Scikit-learn) to compute instant film matches.',
        'Deployed an interactive recommendation interface with Streamlit.'
      ],
      stack: ['Python', 'Scikit-learn', 'TF-IDF', 'Pandas', 'Streamlit'],
      images: ['assets/img/portfolio/IN1.jpg']
    },
    'face-mesh': {
      title: 'Real-Time Screen Capture & Face Mesh',
      category: 'Computer Vision • 2024',
      summary: 'Real-time facial landmark detection pipeline capturing live video/screen feeds and rendering high-density geometric face mesh overlays.',
      highlights: [
        'Detects and tracks facial landmarks smoothly at real-time frame rates.',
        'Demonstrates low-latency image processing and landmark coordinate mapping.'
      ],
      stack: ['Python', 'OpenCV', 'Computer Vision', 'MediaPipe'],
      images: ['assets/img/portfolio/IN2.png']
    },
    'face-wrap': {
      title: 'Real-Time AR Face Wrap Filter',
      category: 'Computer Vision • 2024',
      summary: 'Augmented-reality face tracking filter that warps and overlays custom imagery dynamically onto a tracked face in real time.',
      highlights: [
        'Maps facial anchor points to warp overlay textures accurately across head rotations.',
        'Maintains smooth performance on live video streams.'
      ],
      stack: ['Python', 'OpenCV', 'AR Filters', 'Landmark Tracking'],
      images: ['assets/img/portfolio/IN3.png']
    },
    'diploma-portal': {
      title: 'Web Portal for Diploma Applicants',
      category: 'Diploma Capstone • Feb 2022',
      summary: 'College recommendation and admission consultation portal helping applicants match with eligible colleges by preferred stream, city, and cut-off.',
      highlights: [
        'Built student dashboard, searchable college listings, stream consultation tools, and map-assisted contact page.',
        'Published research paper on the system in the IRJMETS Journal.'
      ],
      stack: ['HTML', 'CSS', 'JavaScript', 'SQL', 'Maps API'],
      images: [
        'assets/img/portfolio/DL1.png',
        'assets/img/portfolio/DL2.png',
        'assets/img/portfolio/DL3.png',
        'assets/img/portfolio/DL4.png'
      ]
    },
    'webforms-suite': {
      title: 'C# Web Forms Interactive Module Suite',
      category: 'Internship • Feb 2024',
      summary: 'Seven interactive applications built in Visual Studio 2022 & C# covering speech synthesis, image processing, graphics rendering, and utilities.',
      highlights: [
        'Image Processing module: resize, transform, and binarize images dynamically.',
        'Speech-to-Text and Text-to-Speech synthesis modules.',
        'Computer Graphics drawing canvas, Regex-validated Registration Form, Calculator, File Handling, and Loading Pages.'
      ],
      stack: ['C#', 'Visual Studio 2022', 'Speech Synthesis', 'Image Binarization', 'Computer Graphics'],
      images: [
        'assets/img/portfolio/WF5.png',
        'assets/img/portfolio/WF6.png',
        'assets/img/portfolio/WF4.png',
        'assets/img/portfolio/WF7.png',
        'assets/img/portfolio/WF2.png',
        'assets/img/portfolio/WF3.png',
        'assets/img/portfolio/WF1.png'
      ]
    }
  };

  function openProjectModal(projectId) {
    const modal = document.getElementById('project-modal');
    const data = PROJECTS_DATA[projectId];
    if (!modal || !data) return;

    document.getElementById('modal-category').textContent = data.category;
    document.getElementById('modal-title').textContent = data.title;
    document.getElementById('modal-summary').textContent = data.summary;

    const highlightsEl = document.getElementById('modal-highlights');
    highlightsEl.innerHTML = data.highlights.map((item) => `<li>${item}</li>`).join('');

    const stackEl = document.getElementById('modal-stack');
    stackEl.innerHTML = data.stack.map((tag) => `<span class="tech-tag accent">${tag}</span>`).join('');

    const galleryEl = document.getElementById('modal-gallery');
    if (data.images && data.images.length) {
      galleryEl.style.display = 'grid';
      galleryEl.innerHTML = data.images.map((src, i) => `
        <img src="${src}" alt="${data.title} screenshot ${i + 1}" loading="lazy" draggable="false">
      `).join('');
    } else {
      galleryEl.style.display = 'none';
      galleryEl.innerHTML = '';
    }

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    const modal = document.getElementById('project-modal');
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function initProjectsPage() {
    const filterBtns = document.querySelectorAll('[data-project-filter]');
    const projectCards = document.querySelectorAll('.project-card');
    const modal = document.getElementById('project-modal');
    const closeBtn = document.getElementById('modal-close-btn');

    if (filterBtns.length && projectCards.length) {
      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          filterBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const filter = btn.getAttribute('data-project-filter');

          projectCards.forEach((card) => {
            const cat = card.getAttribute('data-category');
            if (filter === 'all' || cat === filter) {
              card.classList.remove('hidden-item');
            } else {
              card.classList.add('hidden-item');
            }
          });
        });
      });
    }

    document.querySelectorAll('[data-open-project]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        openProjectModal(trigger.getAttribute('data-open-project'));
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeProjectModal);
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeProjectModal();
      });
    }

    const initialProject = window.SKSecurity
      ? window.SKSecurity.getSafeQueryParam('project', Object.keys(PROJECTS_DATA))
      : null;
    if (initialProject && PROJECTS_DATA[initialProject]) {
      openProjectModal(initialProject);
    }
  }

  /* ========================================================================
     7. Contact Page Direct Email Sending & Copy Email
     ======================================================================== */
  function initProtectedEmails() {
    const recipientEmail = getEmail();
    if (!recipientEmail) return;
    document.querySelectorAll('#protected-email-display, .protected-email-display').forEach((el) => {
      el.textContent = recipientEmail;
    });
  }

  function initContactPage() {
    const recipientEmail = getEmail();

    const copyBtn = document.getElementById('copy-email-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(recipientEmail);
          copyBtn.textContent = 'Copied!';
          setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
        } catch {
          copyBtn.textContent = 'Unavailable';
        }
      });
    }

    const form = document.getElementById('direct-contact-form');
    if (!form) return;

    const statusBox = document.getElementById('contact-form-status');
    const submitBtn = document.getElementById('contact-submit-btn');
    const mailtoFallbackBtn = document.getElementById('mailto-fallback-btn');

    function showStatus(type, text, fallbackHref) {
      statusBox.className = 'form-status ' + type;
      statusBox.textContent = text;
      if (fallbackHref) {
        statusBox.appendChild(document.createTextNode(' '));
        const a = document.createElement('a');
        a.href = fallbackHref;
        a.textContent = 'Open email client instead';
        a.style.textDecoration = 'underline';
        a.style.fontWeight = '600';
        statusBox.appendChild(a);
      }
    }

    function buildMailtoHref(name, email, subject, message) {
      const body = `From: ${name} (${email})\n\n${message}`;
      return `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }

    if (mailtoFallbackBtn) {
      mailtoFallbackBtn.addEventListener('click', () => {
        const clean = (v) => (window.SKSecurity ? window.SKSecurity.sanitizeText(v) : v.trim());
        const name = clean(form.querySelector('#sender-name').value) || 'Portfolio Visitor';
        const email = clean(form.querySelector('#sender-email').value) || '';
        const subject = clean(form.querySelector('#message-subject').value) || 'Portfolio Inquiry';
        const message = clean(form.querySelector('#message-body').value) || '';
        window.location.href = buildMailtoHref(name, email, subject, message);
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const sec = window.SKSecurity;
      const rawName = form.querySelector('#sender-name').value;
      const rawEmail = form.querySelector('#sender-email').value;
      const rawSubject = form.querySelector('#message-subject').value;
      const rawMessage = form.querySelector('#message-body').value;
      const honeypot = form.querySelector('input[name="_honey"]').value;

      if (honeypot) return;

      if (sec && [rawName, rawEmail, rawSubject, rawMessage].some((v) => sec.hasSuspiciousPayload(v))) {
        showStatus('error', 'Security check blocked suspicious query or script syntax in your input.');
        return;
      }

      const name = sec ? sec.sanitizeText(rawName) : rawName.trim();
      const email = sec ? sec.sanitizeText(rawEmail) : rawEmail.trim();
      const subject = (sec ? sec.sanitizeText(rawSubject) : rawSubject.trim()) || `Portfolio Message from ${name}`;
      const message = sec ? sec.sanitizeText(rawMessage) : rawMessage.trim();

      if (!name || !email || !message) {
        showStatus('error', 'Please fill in your name, email address, and message.');
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showStatus('error', 'Please enter a valid email address so I can reply to you.');
        return;
      }

      submitBtn.disabled = true;
      const originalBtnHTML = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> Sending directly...';
      statusBox.className = 'form-status';

      try {
        const response = await fetch(getRelayUrl(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name: name,
            email: email,
            _replyto: email,
            _subject: `[Portfolio] ${subject}`,
            _template: 'table',
            message: message
          })
        });

        const result = await response.json().catch(() => ({}));

        if (response.ok && (result.success === 'true' || result.success === true || !result.message)) {
          showStatus('success', `Message sent! Thank you, ${name}. Your message has been dispatched directly.`);
          form.reset();
        } else {
          throw new Error(result.message || 'Unable to send via relay right now.');
        }
      } catch (err) {
        const mailtoLink = buildMailtoHref(name, email, subject, message);
        showStatus('error', `Could not reach the instant mail relay (${err.message}).`, mailtoLink);
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initProtectedEmails();
    initSidebarControls();
    initCanvasModeControls();
    initCardSpotlights();
    initTypewriter();
    initSkillsSection();
    initProjectsPage();
    initContactPage();
  });
})();
