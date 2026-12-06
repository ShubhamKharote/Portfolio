/**
 * Client-Side Security & Asset Protection Layer
 * - Blocks image context-menu download, drag-to-save, and selection
 * - Guards inputs & URL query parameters against SQLi / XSS patterns
 * - Locks verified outbound links via MutationObserver + Object.freeze
 * - Assembles contact relay endpoint at runtime rather than raw HTML markup
 */
(function () {
  'use strict';

  // Base64-encoded runtime tokens (keeps raw email/endpoint out of plain HTML)
  const _t = Object.freeze({
    u: 'a2hhcm90ZXNodWJoYW0yMDAz',
    d: 'QGdtYWlsLmNvbQ==',
    r: 'aHR0cHM6Ly9mb3Jtc3VibWl0LmNvL2FqYXgv'
  });

  const IMMUTABLE_LINKS = Object.freeze({
    github: 'https://github.com/ShubhamKharote',
    linkedin: 'https://www.linkedin.com/in/shubham-kharote-73b23218b/',
    youtube: 'https://www.youtube.com/@wreckersklive',
    instagram: 'https://www.instagram.com/kharote_shubham/'
  });

  function decodeToken(b64) {
    try {
      return atob(b64);
    } catch {
      return '';
    }
  }

  function getProtectedEmail() {
    return decodeToken(_t.u) + decodeToken(_t.d);
  }

  function getProtectedRelayUrl() {
    return decodeToken(_t.r) + getProtectedEmail();
  }

  // SQL Injection & XSS pattern detector
  const SQLI_XSS_PATTERNS = [
    /(\b(union|select|insert|update|delete|drop|alter|create|truncate|exec|execute)\b[\s\S]*?\b(from|into|table|database|where|values)\b)/i,
    /('|"|;)\s*(--|#|\/\*|\b(or|and)\b\s+\d+\s*=\s*\d+)/i,
    /\b(or|and)\b\s+['"]?\w+['"]?\s*=\s*['"]?\w+['"]?/i,
    /(xp_cmdshell|sp_executesql|information_schema|benchmark\s*\(|sleep\s*\()/i,
    /<\s*script\b|javascript:|on(error|load|click|mouseover)\s*=/i
  ];

  function hasSuspiciousPayload(value) {
    if (typeof value !== 'string') return false;
    return SQLI_XSS_PATTERNS.some((rx) => rx.test(value));
  }

  function sanitizeText(value) {
    if (typeof value !== 'string') return '';
    return value
      .replace(/[<>]/g, '')
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .trim();
  }

  function getSafeQueryParam(name, allowedKeys) {
    const params = new URLSearchParams(window.location.search);
    const val = params.get(name);
    if (!val || hasSuspiciousPayload(val)) return null;
    if (Array.isArray(allowedKeys) && !allowedKeys.includes(val)) return null;
    return val;
  }

  // Prevent image drag, right-click save, and copy on images
  function initImageProtection() {
    document.addEventListener('contextmenu', (e) => {
      if (e.target && (e.target.tagName === 'IMG' || e.target.closest('.protected-media'))) {
        e.preventDefault();
      }
    });

    document.addEventListener('dragstart', (e) => {
      if (e.target && e.target.tagName === 'IMG') {
        e.preventDefault();
      }
    });

    document.querySelectorAll('img').forEach((img) => {
      img.setAttribute('draggable', 'false');
    });
  }

  // Lock verified external links against DOM tampering
  function initLinkIntegrity() {
    function enforce(anchor) {
      const key = anchor.getAttribute('data-protected-link');
      const expected = IMMUTABLE_LINKS[key];
      if (!expected) return;
      if (anchor.getAttribute('href') !== expected) {
        anchor.setAttribute('href', expected);
      }
      anchor.setAttribute('rel', 'noopener noreferrer');
    }

    document.querySelectorAll('a[data-protected-link]').forEach(enforce);

    if ('MutationObserver' in window) {
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((m) => {
          if (m.type === 'attributes' && m.target.matches('a[data-protected-link]')) {
            enforce(m.target);
          }
        });
      });
      observer.observe(document.body, {
        subtree: true,
        attributes: true,
        attributeFilter: ['href', 'rel']
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initImageProtection();
    initLinkIntegrity();
  });

  window.SKSecurity = Object.freeze({
    getProtectedEmail,
    getProtectedRelayUrl,
    hasSuspiciousPayload,
    sanitizeText,
    getSafeQueryParam,
    links: IMMUTABLE_LINKS
  });
})();
