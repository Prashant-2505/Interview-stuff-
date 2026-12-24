// Unified Firebase Google Sign-In, Analytics, Cloud Firestore Progress Sync
// + Course-Wise Daily Topic Target & Streak Calendar across all 13 courses
(function () {
  'use strict';

  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyBplv8h_fEcoWwxj58dRVQJfOlEx7VZK3o",
    authDomain: "learning-hub-c9616.firebaseapp.com",
    projectId: "learning-hub-c9616",
    storageBucket: "learning-hub-c9616.firebasestorage.app",
    messagingSenderId: "1081382820527",
    appId: "1:1081382820527:web:aee039ec6f452e6489125a",
    measurementId: "G-6BP3CBJR4Y"
  };

  const FB_VER = '11.1.0';
  const FB_CDN = 'https://www.gstatic.com/firebasejs/' + FB_VER;

  const COURSES = [
    { href: 'english-v2.html',     key: 'sd-course-v2-progress',  icon: '🚀', short: 'HLD v2',         title: 'HLD v2 — Tutor Edition',          group: 'v2', total: 176 },
    { href: 'lld-v2.html',         key: 'lld-course-v2-progress', icon: '📐', short: 'LLD v2',         title: 'LLD v2 — Tutor Edition',          group: 'v2', total: 56 },
    { href: 'java-oops-v2.html',   key: 'joop-v2-progress',       icon: '☕', short: 'Java OOP v2',    title: 'Java OOP v2 — Tutor Edition',     group: 'v2', total: 20 },
    { href: 'java-spring-v2.html', key: 'jsb-v2-progress',        icon: '🌱', short: 'Spring Boot v2', title: 'Java + Spring Boot v2',           group: 'v2', total: 30 },
    { href: 'dsa-v2.html',         key: 'dsa-v2-progress',        icon: '🧠', short: 'DSA v2 (C++)',   title: 'DSA v2 — Full C++ Sheet',         group: 'v2', total: 604 },
    { href: 'ai-v2.html',          key: 'ai-v2-progress',         icon: '🤖', short: 'AI v2',          title: 'AI Engineering v2 — Scratch→Int', group: 'v2', total: 38 },
    { href: 'hld-interviews-v2.html', key: 'hld-iv-v2-progress',  icon: '🎯', short: 'HLD Interviews v2', title: 'HLD Interviews v2 — Interactive', group: 'v2', total: 18 },
    { href: 'docker-v2.html',      key: 'docker-v2-progress',     icon: '🐳', short: 'Docker v2',      title: 'Docker v2 — Basic to Advanced',   group: 'v2', total: 30 },
    { href: 'english.html',        key: 'sd-course-progress',     icon: '🇬🇧', short: 'HLD v1',        title: 'HLD English (v1)',                group: 'v1', total: 128 },
    { href: 'hinglish.html',       key: 'sd-course-progress-hi',  icon: '🇮🇳', short: 'HLD Hinglish',  title: 'HLD Hinglish (v1)',               group: 'v1', total: 90 },
    { href: 'lld.html',            key: 'lld-progress',           icon: '📐', short: 'LLD v1',         title: 'LLD & Design Patterns (v1)',      group: 'v1', total: 26 },
    { href: 'java-oops.html',      key: 'java-oops-progress',     icon: '☕', short: 'Java OOP v1',    title: 'Java OOP (v1)',                   group: 'v1', total: 13 },
    { href: 'java-interview.html', key: 'javaint-progress',       icon: '⚡', short: 'Java Int v1',    title: 'Java + Spring Boot — Interview',  group: 'v1', total: 20 },
    { href: 'hld-interviews.html', key: 'hld-iv-progress',        icon: '🎯', short: 'HLD Int v1',     title: 'HLD Interview Questions (v1)',    group: 'v1', total: 24 },
    { href: 'lld-interviews.html', key: 'lld-iv-progress',        icon: '🧩', short: 'LLD Int v1',     title: 'LLD Interview Questions (v1)',    group: 'v1', total: 20 },
  ];

  const V2_COURSES = COURSES.filter((c) => c.group === 'v2');
  const COURSE_BY_KEY = Object.fromEntries(COURSES.map((c) => [c.key, c]));

  const DAILY_LOG_KEY = 'sd-daily-log';
  const DAILY_TARGET_KEY = 'sd-daily-target';
  const DAILY_TRACKED_KEY = 'sd-daily-tracked-courses';
  const isFileProtocol = location.protocol === 'file:';
  const currentFile = (location.pathname.split('/').pop() || '').toLowerCase();
  const currentCourseMeta = COURSES.find((c) => c.href === currentFile) || null;
  const GOOGLE_ICON_SVG = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

  // Immediately lock the page before paint so protected content does not flash
  let gateEl = null;
  let gateFbRef = null;
  let gateStylesInjected = false;

  function injectGateStyles() {
    if (gateStylesInjected) return;
    gateStylesInjected = true;
    const st = document.createElement('style');
    st.id = 'sd-auth-gate-style';
    st.textContent = `
      html.sd-locked, html.sd-locked body {
        overflow: hidden !important;
        height: 100vh !important;
      }
      html.sd-locked body > *:not(#sd-auth-gate) {
        visibility: hidden !important;
        pointer-events: none !important;
        user-select: none !important;
      }
      #sd-auth-gate {
        position: fixed;
        inset: 0;
        z-index: 2147483646;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background:
          radial-gradient(1200px 700px at 15% -10%, #1b2450 0%, transparent 60%),
          radial-gradient(900px 600px at 90% 110%, #2a1b47 0%, transparent 55%),
          #0b1020;
        color: #e8ecff;
        font: 15px/1.6 ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Inter, sans-serif;
        opacity: 1;
        transition: opacity .22s ease;
      }
      #sd-auth-gate.sd-gate-hidden {
        display: none !important;
      }
      .sd-gate-card {
        width: min(460px, 100%);
        background: rgba(21, 29, 59, .92);
        border: 1px solid #2b3869;
        border-radius: 24px;
        padding: 34px 30px 28px;
        text-align: center;
        box-shadow: 0 24px 72px rgba(0, 0, 0, .55), inset 0 1px 0 rgba(255, 255, 255, .06);
        backdrop-filter: blur(12px);
      }
      .sd-gate-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 1.8px;
        text-transform: uppercase;
        color: #6ee7ff;
        background: rgba(110, 231, 255, .1);
        border: 1px solid rgba(110, 231, 255, .32);
        border-radius: 999px;
        padding: 4px 12px;
        margin-bottom: 18px;
      }
      .sd-gate-icon {
        width: 58px;
        height: 58px;
        margin: 0 auto 14px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        background: linear-gradient(135deg, rgba(110, 231, 255, .16), rgba(167, 139, 250, .18));
        border: 1px solid rgba(110, 231, 255, .35);
      }
      .sd-gate-title {
        margin: 0 0 8px;
        font-size: 24px;
        line-height: 1.25;
        letter-spacing: -.3px;
        background: linear-gradient(120deg, #6ee7ff, #a78bfa);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .sd-gate-sub {
        margin: 0 0 22px;
        color: #9aa6d6;
        font-size: 14.2px;
        line-height: 1.55;
      }
      .sd-gate-course {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin: 0 0 18px;
        padding: 6px 12px;
        border-radius: 10px;
        background: #0e1429;
        border: 1px solid #26305c;
        color: #e8ecff;
        font-size: 13px;
        font-weight: 600;
      }
      .sd-gate-btn {
        width: 100%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 12px 20px;
        border-radius: 12px;
        border: 1px solid #6ee7ff99;
        background: linear-gradient(135deg, #1b2852, #232056);
        color: #ffffff;
        font: 700 15px/1.2 inherit;
        cursor: pointer;
        transition: transform .15s ease, border-color .15s ease, box-shadow .15s ease;
      }
      .sd-gate-btn:hover:not(:disabled) {
        transform: translateY(-1px);
        border-color: #6ee7ff;
        box-shadow: 0 10px 26px rgba(110, 231, 255, .18);
      }
      .sd-gate-btn:disabled {
        opacity: .65;
        cursor: wait;
      }
      .sd-gate-status {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        color: #9aa6d6;
        font-size: 13.5px;
        padding: 8px 0 2px;
      }
      .sd-gate-spinner {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 2px solid #2b3869;
        border-top-color: #6ee7ff;
        animation: sdGateSpin .75s linear infinite;
      }
      @keyframes sdGateSpin { to { transform: rotate(360deg); } }
      .sd-gate-err {
        margin-top: 14px;
        padding: 10px 12px;
        border-radius: 10px;
        background: rgba(248, 113, 113, .12);
        border: 1px solid rgba(248, 113, 113, .38);
        color: #fecaca;
        font-size: 12.8px;
        line-height: 1.45;
        text-align: left;
      }
      .sd-gate-meta {
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid #26305c;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 14px;
        flex-wrap: wrap;
        font-size: 12px;
        color: #9aa6d6;
      }
      .sd-gate-meta a {
        color: #6ee7ff;
        text-decoration: none;
        font-weight: 600;
      }
      .sd-gate-meta a:hover { text-decoration: underline; }
      .sd-gate-code {
        background: #0e1429;
        border: 1px solid #26305c;
        border-radius: 6px;
        padding: 1px 6px;
        color: #6ee7ff;
        font-size: 12px;
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  function ensureGateElement() {
    injectGateStyles();
    if (gateEl && gateEl.isConnected) return gateEl;
    gateEl = document.getElementById('sd-auth-gate');
    if (!gateEl) {
      gateEl = document.createElement('div');
      gateEl.id = 'sd-auth-gate';
      gateEl.setAttribute('role', 'dialog');
      gateEl.setAttribute('aria-modal', 'true');
      gateEl.setAttribute('aria-label', 'Sign in required');
      (document.body || document.documentElement).appendChild(gateEl);
    }
    return gateEl;
  }

  function setSiblingsInert(locked) {
    if (!document.body) return;
    Array.from(document.body.children).forEach((child) => {
      if (child.id === 'sd-auth-gate') return;
      if (locked) {
        child.setAttribute('inert', '');
        child.setAttribute('aria-hidden', 'true');
      } else {
        child.removeAttribute('inert');
        child.removeAttribute('aria-hidden');
      }
    });
  }

  function setDrawerClosedIfPresent() {
    const bd = document.getElementById('sd-profile-backdrop');
    const dr = document.getElementById('sd-profile-drawer');
    if (bd) bd.classList.remove('open');
    if (dr) dr.classList.remove('open');
  }

  function bindGoogleSignIn(btn, fb, onError) {
    if (!btn || !fb) return;
    btn.onclick = async () => {
      btn.disabled = true;
      try {
        await fb.authMod.signInWithPopup(fb.auth, fb.provider);
      } catch (err) {
        const code = err && err.code ? err.code : '';
        if (code === 'auth/popup-blocked') {
          try {
            await fb.authMod.signInWithRedirect(fb.auth, fb.provider);
            return;
          } catch (redirErr) {
            btn.disabled = false;
            onError('Sign-in popup was blocked and redirect failed: ' + (redirErr.message || redirErr.code || 'Unknown error'));
            return;
          }
        }
        btn.disabled = false;
        if (code === 'auth/unauthorized-domain') {
          onError('This domain (' + location.hostname + ') is not authorized yet. Add it under Firebase Console → Authentication → Settings → Authorized domains.');
        } else if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
          onError('Sign-in failed: ' + (err.message || code || 'Please try again.'));
        }
      }
    };
  }

  function lockPage(mode, fb, message) {
    if (fb) gateFbRef = fb;
    const el = ensureGateElement();
    document.documentElement.classList.remove('sd-auth-ok');
    document.documentElement.classList.add('sd-locked');
    setDrawerClosedIfPresent();
    setSiblingsInert(true);
    el.classList.remove('sd-gate-hidden');

    const title = currentCourseMeta ? 'Sign in to unlock this course' : 'Sign in to access the hub';
    const sub = currentCourseMeta
      ? 'This course is protected. Sign in with Google to view all chapters, labs, and sync your daily progress.'
      : 'All 15 courses, 1,293 topics, interactive labs, and your Daily Target Calendar are locked until you sign in with Google.';
    const courseBadge = currentCourseMeta
      ? `<div class="sd-gate-course"><span>${currentCourseMeta.icon}</span><span>${escapeHtml(currentCourseMeta.title)}</span></div>`
      : '';
    const backLink = currentCourseMeta ? `<a href="index.html">← Back to Hub</a>` : '';

    let actionHtml = '';
    if (mode === 'loading') {
      actionHtml = `<div class="sd-gate-status"><span class="sd-gate-spinner" aria-hidden="true"></span><span>${escapeHtml(message || 'Checking sign-in session...')}</span></div>`;
    } else if (mode === 'file') {
      actionHtml = `<div class="sd-gate-err">Google Sign-In cannot run from a local <code class="sd-gate-code">file://</code> URL. Open this site over <code class="sd-gate-code">http://localhost</code> or the live HTTPS URL to sign in and unlock content.</div>`;
    } else if (mode === 'error') {
      actionHtml = `<button type="button" class="sd-gate-btn" id="sd-gate-retry">Retry Connection</button>` +
        (message ? `<div class="sd-gate-err">${escapeHtml(message)}</div>` : '');
    } else {
      actionHtml = `<button type="button" class="sd-gate-btn" id="sd-gate-google">${GOOGLE_ICON_SVG}<span>Continue with Google</span></button>` +
        (message ? `<div class="sd-gate-err">${escapeHtml(message)}</div>` : '');
    }

    el.innerHTML = `
      <div class="sd-gate-card">
        <div class="sd-gate-badge">🔒 Members Only</div>
        <div class="sd-gate-icon">${currentCourseMeta ? currentCourseMeta.icon : '🔐'}</div>
        <h1 class="sd-gate-title">${escapeHtml(title)}</h1>
        <p class="sd-gate-sub">${escapeHtml(sub)}</p>
        ${courseBadge}
        ${actionHtml}
        <div class="sd-gate-meta">
          <span>☁️ Synced via Google &amp; Firestore</span>
          ${backLink}
        </div>
      </div>
    `;

    const googleBtn = document.getElementById('sd-gate-google');
    if (googleBtn && gateFbRef) {
      bindGoogleSignIn(googleBtn, gateFbRef, (errMsg) => lockPage('signed-out', gateFbRef, errMsg));
    }
    const retryBtn = document.getElementById('sd-gate-retry');
    if (retryBtn) {
      retryBtn.onclick = () => location.reload();
    }
  }

  function unlockPage() {
    document.documentElement.classList.add('sd-auth-ok');
    document.documentElement.classList.remove('sd-locked');
    setSiblingsInert(false);
    if (gateEl) gateEl.classList.add('sd-gate-hidden');
  }

  // Apply lock immediately as auth-sync.js executes
  lockPage(isFileProtocol ? 'file' : 'loading', null, 'Checking sign-in session...');


  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function todayStr(d) {
    const dt = d || new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatNiceDate(dateKey) {
    const dt = new Date(dateKey + 'T00:00:00');
    if (isNaN(dt.getTime())) return dateKey;
    const isToday = dateKey === todayStr();
    const fmt = dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    return isToday ? `Today · ${fmt}` : fmt;
  }

  function readDailyTarget() {
    const v = parseInt(localStorage.getItem(DAILY_TARGET_KEY) || '3', 10);
    return Number.isFinite(v) && v >= 1 && v <= 50 ? v : 3;
  }

  function writeDailyTarget(val) {
    const clean = Math.max(1, Math.min(50, parseInt(val, 10) || 3));
    localStorage.setItem(DAILY_TARGET_KEY, String(clean));
    return clean;
  }

  function readTrackedCourses() {
    try {
      const raw = JSON.parse(localStorage.getItem(DAILY_TRACKED_KEY) || 'null');
      if (Array.isArray(raw) && raw.length > 0) {
        const valid = raw.filter((k) => COURSE_BY_KEY[k]);
        if (valid.length > 0) return valid;
      }
    } catch {
      // fall through
    }
    return V2_COURSES.map((c) => c.key);
  }

  function writeTrackedCourses(keys) {
    const valid = Array.from(new Set((keys || []).filter((k) => COURSE_BY_KEY[k])));
    const finalKeys = valid.length ? valid : V2_COURSES.map((c) => c.key);
    localStorage.setItem(DAILY_TRACKED_KEY, JSON.stringify(finalKeys));
    return finalKeys;
  }

  // Daily log schema: { "YYYY-MM-DD": [ "courseKey::topicId::optionalTitle", ... ] }
  // Backward-compatible with "courseKey::topicId"
  function parseEntry(raw) {
    const parts = String(raw || '').split('::');
    const ckey = parts[0] || '';
    const tid = parts[1] || '';
    const title = parts.slice(2).join('::') || tid;
    return { ckey, tid, title, sig: `${ckey}::${tid}` };
  }

  function readDailyLog() {
    try {
      const raw = JSON.parse(localStorage.getItem(DAILY_LOG_KEY) || '{}');
      const out = {};
      if (raw && typeof raw === 'object') {
        for (const [dateKey, arr] of Object.entries(raw)) {
          if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && Array.isArray(arr)) {
            const seen = new Map();
            arr.forEach((item) => {
              const p = parseEntry(item);
              if (p.ckey && p.tid) seen.set(p.sig, String(item));
            });
            if (seen.size) out[dateKey] = Array.from(seen.values());
          }
        }
      }
      return out;
    } catch {
      return {};
    }
  }

  function writeDailyLog(log) {
    localStorage.setItem(DAILY_LOG_KEY, JSON.stringify(log || {}));
  }

  function mergeDailyLogs(cloudLog, localLog) {
    const merged = {};
    const dates = new Set([...Object.keys(cloudLog || {}), ...Object.keys(localLog || {})]);
    dates.forEach((d) => {
      const seen = new Map();
      const a = Array.isArray(cloudLog && cloudLog[d]) ? cloudLog[d] : [];
      const b = Array.isArray(localLog && localLog[d]) ? localLog[d] : [];
      [...a, ...b].forEach((item) => {
        const p = parseEntry(item);
        if (p.ckey && p.tid) {
          // Prefer entry that carries a human title
          if (!seen.has(p.sig) || String(item).length > seen.get(p.sig).length) {
            seen.set(p.sig, String(item));
          }
        }
      });
      if (seen.size) merged[d] = Array.from(seen.values());
    });
    return merged;
  }

  function extractTopicTitle(box, topicId) {
    try {
      const card = box.closest('.topic-card, .prob-card, article, .topic, .card, section');
      if (card) {
        const h = card.querySelector('h3, h4, .t-title, .topic-title');
        if (h && h.textContent) return h.textContent.trim().replace(/\s+/g, ' ').slice(0, 64);
      }
      const nav = document.getElementById('nav-' + topicId);
      if (nav && nav.textContent) return nav.textContent.trim().replace(/\s+/g, ' ').slice(0, 64);
    } catch {
      // ignore
    }
    return topicId;
  }

  function recordDailyTopic(courseKey, topicId, checked, title) {
    const log = readDailyLog();
    const d = todayStr();
    const sig = `${courseKey}::${topicId}`;
    const cleanTitle = String(title || topicId).replace(/::/g, ' ').trim();
    const fullEntry = `${sig}::${cleanTitle}`;
    const arr = Array.isArray(log[d]) ? log[d].filter((x) => parseEntry(x).sig !== sig) : [];
    if (checked) {
      arr.push(fullEntry);
      log[d] = arr;
    } else {
      if (arr.length) log[d] = arr;
      else delete log[d];
    }
    writeDailyLog(log);
    return log;
  }

  function getCourseMapForDate(log, dateKey) {
    const byCourse = {};
    const items = (log && log[dateKey]) || [];
    items.forEach((raw) => {
      const p = parseEntry(raw);
      if (!byCourse[p.ckey]) byCourse[p.ckey] = [];
      byCourse[p.ckey].push(p);
    });
    return byCourse;
  }

  function getDaySummary(log, dateKey, target, trackedKeys) {
    const byCourse = getCourseMapForDate(log, dateKey);
    let coursesHit = 0;
    let totalTopicsDone = 0;
    let trackedTopicsDone = 0;
    Object.values(byCourse).forEach((arr) => { totalTopicsDone += arr.length; });
    trackedKeys.forEach((ck) => {
      const cnt = (byCourse[ck] || []).length;
      trackedTopicsDone += Math.min(cnt, target);
      if (cnt >= target) coursesHit++;
    });
    const allHit = trackedKeys.length > 0 && coursesHit === trackedKeys.length;
    return { byCourse, coursesHit, totalTracked: trackedKeys.length, totalTopicsDone, trackedTopicsDone, allHit };
  }

  function readLocalCourse(key) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || '{}');
      const clean = {};
      if (raw && typeof raw === 'object') {
        for (const [k, v] of Object.entries(raw)) {
          if (v) clean[k] = true;
        }
      }
      return clean;
    } catch {
      return {};
    }
  }

  function readAllLocalCourses() {
    const out = {};
    COURSES.forEach((c) => { out[c.key] = readLocalCourse(c.key); });
    return out;
  }

  function writeAllLocalCourses(coursesMap) {
    if (!coursesMap || typeof coursesMap !== 'object') return;
    COURSES.forEach((c) => {
      if (coursesMap[c.key] && typeof coursesMap[c.key] === 'object') {
        localStorage.setItem(c.key, JSON.stringify(coursesMap[c.key]));
      }
    });
  }

  function mergeCourseMaps(cloudMap, localMap) {
    const merged = {};
    COURSES.forEach((c) => {
      const cl = (cloudMap && cloudMap[c.key]) || {};
      const lo = (localMap && localMap[c.key]) || {};
      const combined = {};
      for (const [k, v] of Object.entries(cl)) if (v) combined[k] = true;
      for (const [k, v] of Object.entries(lo)) if (v) combined[k] = true;
      merged[c.key] = combined;
    });
    return merged;
  }

  let fbPromise = null;
  function loadFirebase() {
    if (fbPromise) return fbPromise;
    fbPromise = (async () => {
      const [appMod, authMod, fsMod] = await Promise.all([
        import(FB_CDN + '/firebase-app.js'),
        import(FB_CDN + '/firebase-auth.js'),
        import(FB_CDN + '/firebase-firestore.js'),
      ]);
      const app = appMod.initializeApp(FIREBASE_CONFIG);
      const auth = authMod.getAuth(app);
      const db = fsMod.getFirestore(app);
      const provider = new authMod.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      try {
        await authMod.getRedirectResult(auth);
      } catch {
        // ignore redirect result errors; onAuthStateChanged handles state
      }

      let analytics = null;
      try {
        const anMod = await import(FB_CDN + '/firebase-analytics.js');
        if (await anMod.isSupported()) analytics = anMod.getAnalytics(app);
      } catch {
        // ignore analytics errors
      }
      return { app, auth, db, provider, analytics, authMod, fsMod };
    })();
    return fbPromise;
  }

  async function pullUserDoc(fb, user) {
    const ref = fb.fsMod.doc(fb.db, 'users', user.uid);
    const snap = await fb.fsMod.getDoc(ref);
    return snap.exists() ? (snap.data() || {}) : {};
  }

  async function pushUserState(fb, user, payload) {
    const ref = fb.fsMod.doc(fb.db, 'users', user.uid);
    await fb.fsMod.setDoc(
      ref,
      {
        email: user.email || '',
        name: user.displayName || 'Learner',
        photoURL: user.photoURL || '',
        updatedAt: Date.now(),
        ...payload,
      },
      { merge: true }
    );
  }

  // =========================================================
  // HOME PAGE (index.html): Course-Wise Daily Tracker + Calendar
  // =========================================================
  function initHomePage() {
    const panel = document.getElementById('sd-auth-panel');
    if (!panel) return;

    let currentFb = null;
    let currentUser = null;

    const now = new Date();
    let calYear = now.getFullYear();
    let calMonth = now.getMonth();
    let selectedDate = todayStr(now);

    function computeStreaks(log, target, trackedKeys) {
      // A day counts toward streak if ALL tracked courses hit target
      const datesHit = Object.keys(log)
        .filter((d) => getDaySummary(log, d, target, trackedKeys).allHit)
        .sort();
      let best = 0, run = 0, prev = null;
      datesHit.forEach((d) => {
        const dt = new Date(d + 'T00:00:00');
        if (prev && Math.round((dt - prev) / 86400000) === 1) run++;
        else run = 1;
        if (run > best) best = run;
        prev = dt;
      });
      let current = 0;
      const cursor = new Date();
      cursor.setHours(0, 0, 0, 0);
      if (!getDaySummary(log, todayStr(cursor), target, trackedKeys).allHit) {
        cursor.setDate(cursor.getDate() - 1);
      }
      while (getDaySummary(log, todayStr(cursor), target, trackedKeys).allHit) {
        current++;
        cursor.setDate(cursor.getDate() - 1);
      }
      return { current, best };
    }

    function renderDailyCalendar() {
      const log = readDailyLog();
      const target = readDailyTarget();
      const trackedKeys = readTrackedCourses();
      const todayKey = todayStr();
      const todaySum = getDaySummary(log, todayKey, target, trackedKeys);
      const streaks = computeStreaks(log, target, trackedKeys);

      // Top navbar pill
      const navDaily = document.getElementById('sd-today-pill');
      if (navDaily) {
        navDaily.innerHTML = todaySum.allHit
          ? `<span>🔥</span><span>All ${todaySum.totalTracked} Courses Hit ✓</span>`
          : `<span>📅</span><span>Today: ${todaySum.coursesHit}/${todaySum.totalTracked} Courses (${todaySum.totalTopicsDone} topics)</span>`;
        navDaily.classList.toggle('hit', todaySum.allHit);
      }

      const targetInput = document.getElementById('cal-target-input');
      if (targetInput && document.activeElement !== targetInput) {
        targetInput.value = String(target);
      }

      const stCur = document.getElementById('cal-streak-cur');
      const stBest = document.getElementById('cal-streak-best');
      const stCourses = document.getElementById('cal-courses-hit');
      if (stCur) stCur.textContent = streaks.current + 'd';
      if (stBest) stBest.textContent = streaks.best + 'd';
      if (stCourses) stCourses.textContent = `${todaySum.coursesHit} / ${todaySum.totalTracked}`;

      // Left column: Course-wise breakdown for selectedDate
      const dayTitle = document.getElementById('cal-sel-title');
      const dayBadge = document.getElementById('cal-sel-badge');
      const courseList = document.getElementById('cal-course-list');
      const selSum = getDaySummary(log, selectedDate, target, trackedKeys);

      if (dayTitle) dayTitle.textContent = formatNiceDate(selectedDate);
      if (dayBadge) {
        if (selSum.allHit) {
          dayBadge.className = 'cd-pill hit';
          dayBadge.textContent = `✓ All ${selSum.totalTracked} courses done`;
        } else if (selSum.totalTopicsDone > 0) {
          dayBadge.className = 'cd-pill partial';
          dayBadge.textContent = `${selSum.coursesHit}/${selSum.totalTracked} courses done · ${selSum.totalTopicsDone} topics`;
        } else {
          dayBadge.className = 'cd-pill miss';
          dayBadge.textContent = `0/${selSum.totalTracked} courses done`;
        }
      }

      if (courseList) {
        // Show all V2 courses (with tracked toggle) + any V1 course with activity on selectedDate
        const extraV1 = COURSES.filter((c) => c.group === 'v1' && (selSum.byCourse[c.key] || []).length > 0);
        const displayCourses = [...V2_COURSES, ...extraV1];

        courseList.innerHTML = displayCourses.map((c) => {
          const items = selSum.byCourse[c.key] || [];
          const done = items.length;
          const pending = Math.max(0, target - done);
          const pct = Math.min(100, Math.round((done / target) * 100));
          const isTracked = trackedKeys.includes(c.key);
          const hit = done >= target;
          const rowCls = !isTracked ? 'cw-row untracked' : (hit ? 'cw-row hit' : (done > 0 ? 'cw-row partial' : 'cw-row'));
          const pillHtml = !isTracked
            ? `<span class="cw-pill off">Paused</span>`
            : (hit
              ? `<span class="cw-pill hit">✓ ${done}/${target} Done</span>`
              : `<span class="cw-pill ${done > 0 ? 'partial' : 'pend'}">${done}/${target} · ${pending} pending</span>`);

          const chipsHtml = items.length
            ? `<div class="cw-chips">${items.slice(0, 5).map((it) => `<span class="cw-chip">✓ ${escapeHtml(it.title)}</span>`).join('')}${items.length > 5 ? `<span class="cw-chip">+${items.length - 5} more</span>` : ''}</div>`
            : '';

          return (
            `<div class="${rowCls}">` +
            `  <div class="cw-top">` +
            `    <div class="cw-left">` +
            `      <input type="checkbox" class="cw-chk" title="Include in daily goal" ${isTracked ? 'checked' : ''} onchange="window.SDDailyTracker.toggleCourse('${c.key}', this.checked)">` +
            `      <a class="cw-name" href="${c.href}">${c.icon} ${escapeHtml(c.short)}</a>` +
            `    </div>` +
            `    <div class="cw-right">${pillHtml}</div>` +
            `  </div>` +
            `  <div class="cw-bar"><i style="width:${pct}%"></i></div>` +
            `  ${chipsHtml}` +
            `</div>`
          );
        }).join('');
      }

      // Right column: Compact monthly calendar
      const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
      const mTitle = document.getElementById('cal-month-title');
      if (mTitle) mTitle.textContent = `${monthNames[calMonth]} ${calYear}`;

      const grid = document.getElementById('cal-grid');
      if (!grid) return;

      const firstDay = new Date(calYear, calMonth, 1).getDay();
      const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
      const monthPrefix = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-`;

      const cells = [];
      for (let i = 0; i < firstDay; i++) cells.push('<div class="cal-cell empty"></div>');

      for (let day = 1; day <= daysInMonth; day++) {
        const key = `${monthPrefix}${String(day).padStart(2, '0')}`;
        const dsum = getDaySummary(log, key, target, trackedKeys);
        const isToday = key === todayKey;
        const isSel = key === selectedDate;
        const isPast = key < todayKey;
        let cls = 'cal-cell';
        if (dsum.allHit) cls += ' hit';
        else if (dsum.totalTopicsDone > 0) cls += ' partial';
        else if (isPast) cls += ' miss';
        if (isToday) cls += ' today';
        if (isSel) cls += ' sel';

        const sub = dsum.allHit
          ? `✓ ${dsum.coursesHit}/${dsum.totalTracked}`
          : (dsum.totalTopicsDone > 0 ? `${dsum.coursesHit}/${dsum.totalTracked}` : '');
        cells.push(
          `<button type="button" class="${cls}" onclick="window.SDDailyTracker.selectDate('${key}')" title="${key}: ${dsum.coursesHit}/${dsum.totalTracked} courses hit (${dsum.totalTopicsDone} topics)">` +
          `<span class="cd-num">${day}</span>` +
          `<span class="cd-val">${sub}</span>` +
          `</button>`
        );
      }
      grid.innerHTML = cells.join('');
    }

    async function syncDailyToCloud() {
      if (!currentFb || !currentUser || isFileProtocol) return;
      try {
        await pushUserState(currentFb, currentUser, {
          dailyTarget: readDailyTarget(),
          dailyTrackedCourses: readTrackedCourses(),
          dailyLog: readDailyLog(),
        });
      } catch {
        // ignore offline errors
      }
    }

    window.SDDailyTracker = {
      prevMonth() {
        calMonth--;
        if (calMonth < 0) { calMonth = 11; calYear--; }
        renderDailyCalendar();
      },
      nextMonth() {
        calMonth++;
        if (calMonth > 11) { calMonth = 0; calYear++; }
        renderDailyCalendar();
      },
      goToday() {
        const d = new Date();
        calYear = d.getFullYear();
        calMonth = d.getMonth();
        selectedDate = todayStr(d);
        renderDailyCalendar();
      },
      selectDate(dateKey) {
        selectedDate = dateKey;
        renderDailyCalendar();
      },
      setTarget(val) {
        writeDailyTarget(val);
        renderDailyCalendar();
        syncDailyToCloud();
      },
      toggleCourse(courseKey, checked) {
        const cur = readTrackedCourses();
        const next = checked ? [...cur, courseKey] : cur.filter((k) => k !== courseKey);
        writeTrackedCourses(next);
        renderDailyCalendar();
        syncDailyToCloud();
      },
      render: renderDailyCalendar,
    };

    // Instant live refresh when returning from a course tab or updating localStorage in another tab
    window.addEventListener('storage', () => renderHomeProgress());
    window.addEventListener('focus', () => renderHomeProgress());
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) renderHomeProgress();
    });

    function updateProfileTrigger(user, overallPct) {
      const btn = document.getElementById('sd-profile-trigger');
      if (!btn) return;
      if (user) {
        const firstName = (user.displayName || 'Profile').split(' ')[0];
        const av = user.photoURL
          ? `<img src="${escapeHtml(user.photoURL)}" alt="" referrerpolicy="no-referrer">`
          : `<span class="p-ic">👤</span>`;
        btn.innerHTML = `${av}<span>${escapeHtml(firstName)}</span><span class="p-pct" id="sd-top-pct">${overallPct}%</span>`;
      } else {
        btn.innerHTML = `<span class="p-ic">👤</span><span>Profile · Login</span><span class="p-pct" id="sd-top-pct">${overallPct}%</span>`;
      }
    }

    function renderHomeProgress() {
      let grandDone = 0, grandTotal = 0;
      let v2Done = 0, v2Total = 0;
      let v1Done = 0, v1Total = 0;

      const v2Rows = [];
      const v1Rows = [];

      COURSES.forEach((c) => {
        const st = readLocalCourse(c.key);
        const done = Math.min(Object.keys(st).length, c.total);
        const pct = c.total ? Math.round((done / c.total) * 100) : 0;

        grandDone += done;
        grandTotal += c.total;
        if (c.group === 'v2') { v2Done += done; v2Total += c.total; }
        else { v1Done += done; v1Total += c.total; }

        const card = document.querySelector(`.cards a.card[href="${c.href}"]`);
        if (card) {
          let prog = card.querySelector('.sd-card-prog');
          if (!prog) {
            prog = document.createElement('div');
            prog.className = 'sd-card-prog';
            const goEl = card.querySelector('.go');
            if (goEl) card.insertBefore(prog, goEl);
            else card.appendChild(prog);
          }
          prog.innerHTML =
            `<div class="sd-card-prog-top"><span>${done} / ${c.total} topics</span><b>${pct}%</b></div>` +
            `<div class="sd-card-prog-bar"><i style="width:${pct}%"></i></div>`;
        }

        const rowHtml =
          `<a class="pd-course-item" href="${c.href}">` +
          `  <div class="pd-ci-top"><div>${escapeHtml(c.title)}</div><span>${done}/${c.total} (${pct}%)</span></div>` +
          `  <div class="sd-card-prog-bar"><i style="width:${pct}%"></i></div>` +
          `</a>`;
        if (c.group === 'v2') v2Rows.push(rowHtml);
        else v1Rows.push(rowHtml);
      });

      const v2Pct = v2Total ? Math.round((v2Done / v2Total) * 100) : 0;
      const v1Pct = v1Total ? Math.round((v1Done / v1Total) * 100) : 0;
      const v2Prog = document.getElementById('v2-prog');
      const v1Prog = document.getElementById('v1-prog');
      if (v2Prog) {
        v2Prog.innerHTML =
          `<div class="sd-card-prog-top"><span>V2 Progress · ${v2Done} / ${v2Total} topics</span><b>${v2Pct}%</b></div>` +
          `<div class="sd-card-prog-bar"><i style="width:${v2Pct}%"></i></div>`;
      }
      if (v1Prog) {
        v1Prog.innerHTML =
          `<div class="sd-card-prog-top"><span>V1 Progress · ${v1Done} / ${v1Total} topics</span><b>${v1Pct}%</b></div>` +
          `<div class="sd-card-prog-bar"><i style="width:${v1Pct}%"></i></div>`;
      }

      const overallPct = grandTotal ? Math.round((grandDone / grandTotal) * 100) : 0;
      const ovBar = document.getElementById('sd-ov-bar');
      const ovText = document.getElementById('sd-ov-text');
      const ovPct = document.getElementById('sd-ov-pct');
      if (ovBar) ovBar.style.width = overallPct + '%';
      if (ovText) ovText.textContent = `Overall · ${grandDone} / ${grandTotal} topics`;
      if (ovPct) ovPct.textContent = overallPct + '%';

      updateProfileTrigger(currentUser, overallPct);

      const listEl = document.getElementById('sd-profile-courses');
      if (listEl) {
        listEl.innerHTML =
          `<div class="pd-sec-title">🚀 V2 Resources (${v2Done}/${v2Total} · ${v2Pct}%)</div>` +
          v2Rows.join('') +
          `<div class="pd-sec-title">📚 V1 Resources (${v1Done}/${v1Total} · ${v1Pct}%)</div>` +
          v1Rows.join('');
      }
      renderDailyCalendar();
    }

    function setSyncBadge(text, cls) {
      const el = document.getElementById('sd-sync-state');
      if (!el) return;
      el.textContent = text;
      el.className = 'sd-sync-badge ' + (cls || '');
    }

    function renderSignedOut(fb, noticeMsg) {
      currentUser = null;
      const actionHtml = isFileProtocol
        ? `<div class="sd-hint">Open on <code>http://localhost</code> or the live HTTPS URL to sign in with Google.</div>`
        : `<button type="button" class="sd-btn" id="sd-btn-google" style="display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border-color:#6ee7ff88;background:#1b2852">
             ${GOOGLE_ICON_SVG}
             <span>Sign in with Google</span>
           </button>`;

      panel.innerHTML = `
        <div class="sd-user">
          <div class="sd-avatar sd-avatar-fb">🔒</div>
          <div>
            <div class="sd-uname">Sign in required <span class="sd-sync-badge warn">Locked</span></div>
            <div class="sd-uemail">${escapeHtml(noticeMsg || 'Sign in with Google to unlock all courses and sync progress & calendar across devices.')}</div>
          </div>
        </div>
        <div class="sd-auth-actions">${actionHtml}</div>
        <div class="sd-ov-wrap">
          <div class="sd-ov-head"><span id="sd-ov-text">Loading progress...</span><b id="sd-ov-pct">0%</b></div>
          <div class="sd-ov-track"><i id="sd-ov-bar" style="width:0%"></i></div>
        </div>
      `;
      renderHomeProgress();

      const btn = document.getElementById('sd-btn-google');
      if (btn && fb) {
        bindGoogleSignIn(btn, fb, (errMsg) => {
          renderSignedOut(fb, errMsg);
          lockPage('signed-out', fb, errMsg);
        });
      }
    }

    async function syncHomeCloud(fb, user) {
      setSyncBadge('⏳ Syncing...', 'busy');
      try {
        const docData = await pullUserDoc(fb, user);
        const mergedCourses = mergeCourseMaps(docData.courses || {}, readAllLocalCourses());
        writeAllLocalCourses(mergedCourses);

        const mergedLog = mergeDailyLogs(docData.dailyLog || {}, readDailyLog());
        writeDailyLog(mergedLog);

        const finalTarget = localStorage.getItem(DAILY_TARGET_KEY)
          ? readDailyTarget()
          : (docData.dailyTarget ? writeDailyTarget(docData.dailyTarget) : 3);

        const finalTracked = localStorage.getItem(DAILY_TRACKED_KEY)
          ? readTrackedCourses()
          : (Array.isArray(docData.dailyTrackedCourses) ? writeTrackedCourses(docData.dailyTrackedCourses) : readTrackedCourses());

        await pushUserState(fb, user, {
          courses: mergedCourses,
          dailyLog: mergedLog,
          dailyTarget: finalTarget,
          dailyTrackedCourses: finalTracked,
        });
        renderHomeProgress();
        const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setSyncBadge('☁️ Synced · ' + t, 'ok');
      } catch (err) {
        const msg = err && err.code === 'permission-denied'
          ? '⚠️ Check Firestore rules'
          : '⚠️ Offline (saved locally)';
        setSyncBadge(msg, 'warn');
      }
    }

    function renderSignedIn(fb, user) {
      currentFb = fb;
      currentUser = user;
      unlockPage();
      panel.innerHTML = `
        <div class="sd-user">
          ${user.photoURL ? `<img class="sd-avatar" src="${escapeHtml(user.photoURL)}" alt="" referrerpolicy="no-referrer">` : '<div class="sd-avatar sd-avatar-fb">👤</div>'}
          <div>
            <div class="sd-uname">${escapeHtml(user.displayName || 'Learner')} <span id="sd-sync-state" class="sd-sync-badge ok">☁️ Cloud Sync</span></div>
            <div class="sd-uemail">${escapeHtml(user.email || '')}</div>
          </div>
        </div>
        <div class="sd-auth-actions">
          <button type="button" class="sd-btn" id="sd-btn-sync">↻ Sync Now</button>
          <button type="button" class="sd-btn ghost" id="sd-btn-out">Log out</button>
        </div>
        <div class="sd-ov-wrap">
          <div class="sd-ov-head"><span id="sd-ov-text">Loading progress...</span><b id="sd-ov-pct">0%</b></div>
          <div class="sd-ov-track"><i id="sd-ov-bar" style="width:0%"></i></div>
        </div>
      `;
      renderHomeProgress();
      document.getElementById('sd-btn-sync').onclick = () => syncHomeCloud(fb, user);
      document.getElementById('sd-btn-out').onclick = () => fb.authMod.signOut(fb.auth);
      syncHomeCloud(fb, user);
    }

    if (isFileProtocol) {
      renderSignedOut(null);
      lockPage('file');
      return;
    }

    renderSignedOut(null, 'Checking sign-in session...');
    lockPage('loading', null, 'Checking sign-in session...');
    loadFirebase()
      .then((fb) => {
        currentFb = fb;
        fb.authMod.onAuthStateChanged(fb.auth, (user) => {
          if (user) {
            renderSignedIn(fb, user);
          } else {
            renderSignedOut(fb);
            lockPage('signed-out', fb);
          }
        });
      })
      .catch(() => {
        const msg = 'Could not load Google Sign-In. Check your internet connection or disable content blockers, then retry.';
        renderSignedOut(null, msg);
        lockPage('error', null, msg);
      });
  }

  // =========================================================
  // COURSE PAGES: Live Per-Course Daily Target Pill + Auto Log
  // =========================================================
  function initCoursePage() {
    const file = (location.pathname.split('/').pop() || '').toLowerCase();
    const course = COURSES.find((c) => c.href === file);
    if (!course) return;

    const style = document.createElement('style');
    style.textContent = `
      .sd-pill{position:fixed;right:16px;bottom:16px;z-index:9999;display:flex;align-items:center;gap:8px;
        background:rgba(17,24,47,.95);color:#e8ecff;border:1px solid #2b3869;border-radius:999px;
        padding:6px 13px 6px 9px;font:600 12.5px/1.2 ui-sans-serif,system-ui,-apple-system,sans-serif;
        box-shadow:0 8px 28px rgba(0,0,0,.4);backdrop-filter:blur(8px);text-decoration:none}
      .sd-pill img{width:22px;height:22px;border-radius:50%;object-fit:cover;border:1px solid #6ee7ff55}
      .sd-pill a{color:#6ee7ff;text-decoration:none;margin-left:4px;font-weight:700}
      .sd-pill a:hover{text-decoration:underline}
      .sd-pill .dot{width:8px;height:8px;border-radius:50%;background:#34d399;display:inline-block}
      .sd-pill.busy .dot{background:#fcd34d}
      .sd-pill.warn .dot{background:#f87171}
      .sd-pill .dtgt{padding:3px 9px;border-radius:99px;background:#1b2852;color:#6ee7ff;border:1px solid #2b3869;font-size:11.5px;font-weight:700}
      .sd-pill .dtgt.hit{background:#12291f;color:#34d399;border-color:#1f5340}
      .sd-pill .sd-logout{background:transparent;color:#9aa6d6;border:1px solid #2b3869;border-radius:99px;padding:2px 9px;font:600 11px/1.3 inherit;cursor:pointer;margin-left:2px}
      .sd-pill .sd-logout:hover{color:#fca5a5;border-color:#f8717166}
    `;
    document.head.appendChild(style);

    const pill = document.createElement('div');
    pill.className = 'sd-pill';
    document.body.appendChild(pill);

    let activeFb = null;
    let activeUser = null;

    function renderPill(statusText, cls) {
      pill.className = 'sd-pill ' + (cls || '');
      const log = readDailyLog();
      const tgt = readDailyTarget();
      const byCourse = getCourseMapForDate(log, todayStr());
      const done = (byCourse[course.key] || []).length;
      const pend = Math.max(0, tgt - done);
      const dtHtml = done >= tgt
        ? `<span class="dtgt hit">${course.short}: ${done}/${tgt} ✓</span>`
        : `<span class="dtgt">${course.short}: ${done}/${tgt} (${pend} pending)</span>`;

      if (activeUser) {
        const av = activeUser.photoURL
          ? `<img src="${escapeHtml(activeUser.photoURL)}" alt="" referrerpolicy="no-referrer">`
          : '';
        pill.innerHTML = `${av}<span class="dot"></span>${dtHtml}<span>${escapeHtml(statusText || '☁️ Synced')}</span><a href="index.html#daily-calendar">Calendar</a><button type="button" class="sd-logout" id="sd-pill-out">Log out</button>`;
        const outBtn = document.getElementById('sd-pill-out');
        if (outBtn && activeFb) {
          outBtn.onclick = () => activeFb.authMod.signOut(activeFb.auth);
        }
      } else {
        pill.innerHTML = `${dtHtml}<a href="index.html#daily-calendar" style="margin-left:2px">Calendar</a>`;
      }
    }

    function applyStateToDOM(merged) {
      const boxes = Array.from(document.querySelectorAll('input[type="checkbox"][id^="c-"]'));
      let done = 0;
      boxes.forEach((box) => {
        const id = box.id.slice(2);
        const on = !!merged[id];
        if (on) done++;
        box.checked = on;
        const nv = document.getElementById('nav-' + id);
        if (nv) nv.classList.toggle('done', on);
        const ch = document.getElementById('chip-' + id);
        if (ch) ch.classList.toggle('done', on);
      });
      const pct = boxes.length ? Math.round((done / boxes.length) * 100) : 0;
      const pbar = document.getElementById('pbar');
      const ppct = document.getElementById('ppct');
      const pcount = document.getElementById('pcount');
      if (pbar) pbar.style.width = pct + '%';
      if (ppct) ppct.textContent = pct + '%';
      if (pcount) pcount.textContent = done + ' / ' + boxes.length + ' topics';
    }

    function readDomCourseState() {
      const domState = {};
      document.querySelectorAll('input[type="checkbox"][id^="c-"]').forEach((box) => {
        if (box.checked) domState[box.id.slice(2)] = true;
      });
      return domState;
    }

    let pushTimer = null;
    function schedulePush() {
      const currentState = readDomCourseState();
      localStorage.setItem(course.key, JSON.stringify(currentState));
      applyStateToDOM(currentState);
      renderPill(activeUser ? 'Saving...' : '', activeUser ? 'busy' : '');

      if (!activeFb || !activeUser || isFileProtocol) return;
      clearTimeout(pushTimer);
      pushTimer = setTimeout(async () => {
        try {
          const latestState = readDomCourseState();
          localStorage.setItem(course.key, JSON.stringify(latestState));
          await pushUserState(activeFb, activeUser, {
            courses: { [course.key]: latestState },
            dailyLog: readDailyLog(),
            dailyTarget: readDailyTarget(),
          });
          renderPill('☁️ Synced', '');
        } catch (err) {
          const msg = err && err.code === 'permission-denied'
            ? 'Check Firestore rules'
            : 'Offline (local)';
          renderPill(msg, 'warn');
        }
      }, 350);
    }

    // Capture phase listener guarantees every topic checkbox toggle is counted immediately
    document.addEventListener('change', (e) => {
      const el = e.target;
      if (el && el.matches && el.matches('input[type="checkbox"][id^="c-"]')) {
        const topicId = el.id.slice(2);
        const title = extractTopicTitle(el, topicId);
        recordDailyTopic(course.key, topicId, el.checked, title);
        renderPill(activeUser ? 'Saving...' : '', activeUser ? 'busy' : '');
        setTimeout(schedulePush, 20);
      }
    }, true);

    const origReset = window.resetAll;
    if (typeof origReset === 'function') {
      window.resetAll = function () {
        const res = origReset.apply(this, arguments);
        setTimeout(schedulePush, 30);
        return res;
      };
    }

    renderPill();
    if (isFileProtocol) {
      lockPage('file');
      return;
    }

    lockPage('loading', null, 'Checking sign-in session...');
    loadFirebase()
      .then((fb) => {
        activeFb = fb;
        fb.authMod.onAuthStateChanged(fb.auth, async (user) => {
          activeUser = user;
          if (!user) {
            renderPill();
            lockPage('signed-out', fb);
            return;
          }
          unlockPage();
          renderPill('Syncing...', 'busy');
          try {
            const docData = await pullUserDoc(fb, user);
            const cloudState = (docData.courses && docData.courses[course.key]) || {};
            const localState = readLocalCourse(course.key);
            const merged = { ...cloudState, ...localState };
            localStorage.setItem(course.key, JSON.stringify(merged));
            applyStateToDOM(merged);

            const mergedLog = mergeDailyLogs(docData.dailyLog || {}, readDailyLog());
            writeDailyLog(mergedLog);
            if (!localStorage.getItem(DAILY_TARGET_KEY) && docData.dailyTarget) {
              writeDailyTarget(docData.dailyTarget);
            }

            if (Object.keys(merged).length > Object.keys(cloudState).length) {
              await pushUserState(fb, user, {
                courses: { [course.key]: merged },
                dailyLog: mergedLog,
                dailyTarget: readDailyTarget(),
              });
            }
            renderPill('☁️ Synced', '');
          } catch (err) {
            const msg = err && err.code === 'permission-denied'
              ? 'Check Firestore rules'
              : 'Offline (local)';
            renderPill(msg, 'warn');
          }
        });
      })
      .catch(() => {
        renderPill('Offline (local)', 'warn');
        lockPage('error', null, 'Could not load Google Sign-In. Check your internet connection or disable content blockers, then retry.');
      });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('sd-auth-panel')) {
      initHomePage();
    } else {
      initCoursePage();
    }
  });
})();
