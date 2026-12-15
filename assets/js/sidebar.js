/**
 * Shared Retractable Sidebar, Mobile Topbar & Instant Mode Controller
 * Handles Mode switching, sidebar retraction, low-power detection, and bfcache/tab sync
 * immediately—without waiting for 3D bundles or DOMContentLoaded.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'sk_sidebar_collapsed';
  const MODE_KEY = 'sk_interactive_mode';

  function detectLowPower() {
    try {
      const mem = navigator.deviceMemory;
      const cores = navigator.hardwareConcurrency;
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      const saveData = !!(conn && conn.saveData);
      const slowNet = !!(conn && typeof conn.effectiveType === 'string' && /(2g|slow-2g)/i.test(conn.effectiveType));
      return Boolean(saveData || slowNet || (mem && mem <= 4) || (cores && cores <= 4) || window.innerWidth <= 760);
    } catch {
      return window.innerWidth <= 760;
    }
  }

  function getSavedMode() {
    if (document.body.getAttribute('data-page') === 'gamer') {
      localStorage.setItem(MODE_KEY, 'gamer');
      return 'gamer';
    }
    return localStorage.getItem(MODE_KEY) === 'gamer' ? 'gamer' : 'artist';
  }

  function applyMode(mode, allowRedirect) {
    const normalized = mode === 'gamer' ? 'gamer' : 'artist';
    localStorage.setItem(MODE_KEY, normalized);
    document.body.classList.toggle('theme-gamer', normalized === 'gamer');

    const gamerTab = document.getElementById('nav-gamer-cave');
    if (gamerTab) {
      gamerTab.style.display = normalized === 'gamer' ? 'flex' : 'none';
    }

    document.querySelectorAll('[data-bg-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-bg-mode') === normalized);
    });

    window.dispatchEvent(new CustomEvent('sk:modechange', { detail: normalized }));

    if (allowRedirect && normalized === 'artist' && document.body.getAttribute('data-page') === 'gamer') {
      window.location.href = 'index.html';
    }
  }

  window.setInteractiveMode = function (mode) {
    applyMode(mode, true);
  };

  window.getInteractiveMode = function () {
    return localStorage.getItem(MODE_KEY) === 'gamer' ? 'gamer' : 'artist';
  };

  // Apply pre-paint classes immediately
  if (detectLowPower()) {
    document.body.classList.add('low-power');
  }

  const isCollapsed = localStorage.getItem(STORAGE_KEY) === 'true';
  if (isCollapsed && window.innerWidth > 991) {
    document.body.classList.add('sidebar-collapsed');
  }

  const savedMode = getSavedMode();
  document.body.classList.toggle('theme-gamer', savedMode === 'gamer');

  const currentPage = document.body.getAttribute('data-page') || 'home';

  const navItems = [
    { id: 'home', href: 'index.html', icon: 'bi-house-door', label: 'Home' },
    { id: 'about', href: 'about.html', icon: 'bi-person', label: 'About & Skills' },
    { id: 'resume', href: 'resume.html', icon: 'bi-file-earmark-text', label: 'Resume & Certs' },
    { id: 'projects', href: 'projects.html', icon: 'bi-grid-1x2', label: 'Projects' },
    { id: 'contact', href: 'contact.html', icon: 'bi-send', label: 'Contact' }
  ];

  const navHTML = navItems.map((item) => {
    const activeClass = item.id === currentPage ? ' active' : '';
    const ariaCurrent = item.id === currentPage ? ' aria-current="page"' : '';
    return `
      <a href="${item.href}" class="nav-link${activeClass}" data-tooltip="${item.label}"${ariaCurrent}>
        <i class="bi ${item.icon}"></i>
        <span>${item.label}</span>
      </a>
    `;
  }).join('');

  const gamerActive = currentPage === 'gamer' ? ' active' : '';
  const gamerVisible = savedMode === 'gamer' ? 'flex' : 'none';
  const gamerNavHTML = `
    <a href="gamer.html" id="nav-gamer-cave" class="nav-link${gamerActive}" data-tooltip="Gamer Cave" style="display:${gamerVisible};"${currentPage === 'gamer' ? ' aria-current="page"' : ''}>
      <i class="bi bi-controller"></i>
      <span>Gamer Cave</span>
    </a>
  `;

  const shellHTML = `
    <header class="mobile-topbar">
      <a href="index.html" class="mobile-brand">
        <img src="assets/img/Avatar.png" alt="Shubham Kharote" draggable="false">
        <span>Shubham Kharote</span>
      </a>
      <button type="button" id="mobile-menu-btn" class="mobile-menu-btn" aria-label="Toggle navigation menu" aria-expanded="false">
        <i class="bi bi-list"></i>
      </button>
    </header>

    <div id="sidebar-backdrop" class="sidebar-backdrop" aria-hidden="true"></div>

    <aside id="sidebar" class="sidebar" aria-label="Primary Navigation">
      <button type="button" id="sidebar-retract-btn" class="sidebar-retract-btn" title="Retract / Expand Sidebar (Ctrl+B)" aria-label="Toggle sidebar width">
        <i class="bi bi-chevron-left"></i>
      </button>

      <div class="sidebar-top">
        <a href="index.html" class="sidebar-brand">
          <div class="avatar-wrap">
            <img src="assets/img/Avatar.png" alt="Shubham Kharote Avatar" draggable="false">
            <span class="status-dot" title="Software Developer @ LST Consultancy"></span>
          </div>
          <div class="brand-meta">
            <span class="brand-name">Shubham Kharote</span>
            <span class="brand-role">Salesforce &amp; NetSuite</span>
          </div>
        </a>

        <nav class="sidebar-nav">
          <div class="nav-section-label">Navigation</div>
          ${navHTML}
          ${gamerNavHTML}
        </nav>

        <div class="mode-switcher-box">
          <div class="mode-switcher-label">
            <span>Mode</span>
            <i class="bi bi-sliders2"></i>
          </div>
          <div class="mode-toggle-group">
            <button type="button" class="mode-btn${savedMode === 'artist' ? ' active' : ''}" data-bg-mode="artist" title="Professional Portfolio">
              <i class="bi bi-briefcase"></i>
              <span>Professional</span>
            </button>
            <button type="button" class="mode-btn${savedMode === 'gamer' ? ' active' : ''}" data-bg-mode="gamer" title="Gamer Mode &amp; Gamer Cave">
              <i class="bi bi-controller"></i>
              <span>Gamer</span>
            </button>
          </div>
        </div>
      </div>

      <div class="sidebar-bottom">
        <div class="availability-pill" title="Software Developer at LST Consultancy">
          <span class="pulse-dot"></span>
          <span>Dev @ LST Consultancy</span>
        </div>

        <div class="sidebar-socials">
          <a href="https://github.com/ShubhamKharote" data-protected-link="github" target="_blank" rel="noopener noreferrer" class="social-icon-btn" title="GitHub" aria-label="GitHub">
            <i class="bi bi-github"></i>
          </a>
          <a href="https://www.linkedin.com/in/shubham-kharote-73b23218b/" data-protected-link="linkedin" target="_blank" rel="noopener noreferrer" class="social-icon-btn" title="LinkedIn" aria-label="LinkedIn">
            <i class="bi bi-linkedin"></i>
          </a>
          <a href="https://www.youtube.com/@wreckersklive" data-protected-link="youtube" target="_blank" rel="noopener noreferrer" class="social-icon-btn" title="YouTube Gaming" aria-label="YouTube">
            <i class="bi bi-youtube"></i>
          </a>
          <a href="https://www.instagram.com/kharote_shubham/" data-protected-link="instagram" target="_blank" rel="noopener noreferrer" class="social-icon-btn" title="Instagram" aria-label="Instagram">
            <i class="bi bi-instagram"></i>
          </a>
          <a href="contact.html" class="social-icon-btn" title="Send Email" aria-label="Contact Page">
            <i class="bi bi-envelope"></i>
          </a>
        </div>
      </div>
    </aside>
  `;

  const mount = document.getElementById('sidebar-mount');
  if (mount) {
    mount.outerHTML = shellHTML;
  }

  function closeMobileDrawer() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    if (!sidebar || !backdrop || !mobileMenuBtn) return;
    sidebar.classList.remove('mobile-open');
    backdrop.classList.remove('active');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    mobileMenuBtn.innerHTML = '<i class="bi bi-list"></i>';
  }

  function toggleMobileDrawer() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    if (!sidebar || !backdrop || !mobileMenuBtn) return;
    const isOpen = sidebar.classList.toggle('mobile-open');
    backdrop.classList.toggle('active', isOpen);
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileMenuBtn.innerHTML = isOpen ? '<i class="bi bi-x-lg"></i>' : '<i class="bi bi-list"></i>';
  }

  function toggleDesktopSidebar() {
    const collapsed = document.body.classList.toggle('sidebar-collapsed');
    localStorage.setItem(STORAGE_KEY, String(collapsed));
  }

  // Instant delegated click controls (active immediately, independent of deferred 3D bundles)
  document.addEventListener('click', (e) => {
    const modeBtn = e.target.closest('[data-bg-mode]');
    if (modeBtn) {
      applyMode(modeBtn.getAttribute('data-bg-mode'), true);
      return;
    }
    if (e.target.closest('#sidebar-retract-btn')) {
      toggleDesktopSidebar();
      return;
    }
    if (e.target.closest('#mobile-menu-btn')) {
      toggleMobileDrawer();
      return;
    }
    if (e.target.closest('#sidebar-backdrop')) {
      closeMobileDrawer();
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        if (window.innerWidth > 991) {
          toggleDesktopSidebar();
        } else {
          toggleMobileDrawer();
        }
      }
    }
    if (e.key === 'Escape') {
      closeMobileDrawer();
    }
  });

  // Sync mode/sidebar when returning from another tab or bfcache
  function syncFromStorage() {
    const mode = localStorage.getItem(MODE_KEY) === 'gamer' ? 'gamer' : 'artist';
    applyMode(mode, false);
    const collapsed = localStorage.getItem(STORAGE_KEY) === 'true';
    if (window.innerWidth > 991) {
      document.body.classList.toggle('sidebar-collapsed', collapsed);
    }
  }

  window.addEventListener('storage', (e) => {
    if (e.key === MODE_KEY || e.key === STORAGE_KEY) {
      syncFromStorage();
    }
  });

  window.addEventListener('pageshow', () => {
    syncFromStorage();
  });
})();
