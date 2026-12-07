/**
 * Collapsible Gemini-style Navigation Sidebar for Boom AI
 */
(function () {
  'use strict';
  if (window.__boomSidebarLoaded) return;
  window.__boomSidebarLoaded = true;

  const COLLAPSE_KEY = 'boom_sidebar_collapsed';
  const RECENT_KEY = 'boom_recent_notes';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  window.recordRecentNote = function (note) {
    if (!note || !note.id) return;
    try {
      let list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      list = list.filter(item => item.id !== note.id);
      list.unshift({
        id: note.id,
        topic: note.topic || 'Untitled note',
        subject: note.subject || ''
      });
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
    } catch (e) {}
  };

  function getRecentNotes() {
    try {
      const v = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }

  function getStreakCount() {
    try {
      const data = JSON.parse(localStorage.getItem('boom_streak') || '{}');
      return data.count || 1;
    } catch (e) { return 1; }
  }

  function initSidebar() {
    document.body.classList.add('has-sidebar');
    if (localStorage.getItem(COLLAPSE_KEY) === 'true') {
      document.body.classList.add('sidebar-collapsed');
    }

    const path = location.pathname.split('/').pop() || 'index.html';
    const currentGrade = localStorage.getItem('selectedGrade') || 'Grade 8';
    const recentNotes = getRecentNotes();
    const streak = getStreakCount();

    const recentHtml = recentNotes.length
      ? recentNotes.map(n =>
          `<a class="sb-recent-item" href="detail.html?noteId=${encodeURIComponent(n.id)}" title="${esc(n.topic)}">${esc(n.topic)}</a>`
        ).join('')
      : `<span class="sb-recent-item" style="color:var(--text-muted); pointer-events:none;">No recent notes yet</span>`;

    const hasTools = typeof window.toggleSettingsModal === 'function';

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <button type="button" class="sidebar-mobile-trigger" id="sbMobileBtn" aria-label="Open menu">
        <i class="fas fa-bars"></i>
      </button>
      <div class="sidebar-backdrop" id="sbBackdrop"></div>
      <aside class="boom-sidebar" id="boomSidebar" aria-label="Main navigation">
        <div class="sb-header">
          <div class="sb-brand" aria-label="Boom AI">
            <img src="boom-ai-logo.png" alt="Boom AI — Learn via Smart Mind" class="sb-brand-logo">
          </div>
          <button type="button" class="sb-toggle-btn" id="sbDesktopToggle" aria-label="Toggle sidebar" title="Collapse or expand menu">
            <i class="fas fa-table-columns"></i>
          </button>
        </div>

        <div class="sb-scroll">
          <nav class="sb-nav">
            <a class="sb-item ${path === 'landing.html' ? 'active' : ''}" href="landing.html">
              <i class="fas fa-graduation-cap" aria-hidden="true"></i><span class="sb-label">Grades (${esc(currentGrade)})</span>
            </a>
            <a class="sb-item ${path === 'subjects.html' ? 'active' : ''}" href="subjects.html">
              <i class="fas fa-book" aria-hidden="true"></i><span class="sb-label">Subjects</span>
            </a>
            <a class="sb-item ${path === 'favorites.html' ? 'active' : ''}" href="favorites.html">
              <i class="fas fa-heart" aria-hidden="true"></i><span class="sb-label">Favourites</span>
            </a>
          </nav>

          ${hasTools ? `
          <div class="sb-group">
            <p class="sb-section-title">Utilities</p>
            <nav class="sb-nav" aria-label="Utilities">
              <button type="button" class="sb-item" data-util="calculator">
                <i class="fas fa-calculator" aria-hidden="true"></i><span class="sb-label">Calculator</span>
              </button>
              <button type="button" class="sb-item" data-util="converter">
                <i class="fas fa-ruler" aria-hidden="true"></i><span class="sb-label">Unit converter</span>
              </button>
            </nav>
          </div>` : ''}

          <div class="sb-recent-list">
            <p class="sb-section-title">Recent Notes</p>
            ${recentHtml}
          </div>
        </div>

        <div class="sb-footer">
          <div class="sb-item" style="cursor:default;">
            <i class="fas fa-fire" style="color:var(--accent);" aria-hidden="true"></i>
            <span class="sb-label">${streak}-day streak</span>
          </div>
          ${hasTools ? `
          <button type="button" class="sb-item" data-util="settings">
            <i class="fas fa-gear" aria-hidden="true"></i><span class="sb-label">Settings & Themes</span>
          </button>` : ''}
        </div>
      </aside>
    `;

    while (wrapper.firstChild) document.body.appendChild(wrapper.firstChild);

    const sidebar = document.getElementById('boomSidebar');
    const backdrop = document.getElementById('sbBackdrop');

    function closeMobileDrawer() {
      sidebar.classList.remove('mobile-open');
      backdrop.classList.remove('open');
    }

    document.getElementById('sbDesktopToggle').addEventListener('click', () => {
      if (window.innerWidth < 900) {
        closeMobileDrawer();
      } else {
        const collapsed = document.body.classList.toggle('sidebar-collapsed');
        localStorage.setItem(COLLAPSE_KEY, collapsed);
      }
    });

    document.getElementById('sbMobileBtn').addEventListener('click', () => {
      sidebar.classList.add('mobile-open');
      backdrop.classList.add('open');
    });

    backdrop.addEventListener('click', closeMobileDrawer);

    // Utilities (calculator, converter) and Settings open their popups, then close the mobile drawer
    sidebar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-util]');
      if (!btn) return;
      const which = btn.dataset.util;
      if (which === 'calculator' && window.toggleCalculator) window.toggleCalculator();
      else if (which === 'converter' && window.toggleConverter) window.toggleConverter();
      else if (which === 'settings' && window.toggleSettingsModal) window.toggleSettingsModal();
      closeMobileDrawer();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sidebar.classList.contains('mobile-open')) {
        closeMobileDrawer();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initSidebar);
})();
