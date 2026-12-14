
/* account.js - Account entry in the More menu (profile picture) + full screen account page. */
(function () {
  'use strict'; if (window.__mbAcc) return; window.__mbAcc = 1;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function prof() { try { return JSON.parse(localStorage.getItem('mb_profile') || 'null') || {}; } catch (e) { return {}; } }
  function nameOf(p) { return p.displayName || (p.email ? p.email.split('@')[0] : ''); }
  function uid() { try { var u = window.getCloudUser && window.getCloudUser(); return (u && u.uid) || localStorage.getItem('mb_uid') || ''; } catch (e) { return ''; } }
  function provider(p) { return p.provider === 'google.com' ? 'Google' : p.provider === 'github.com' ? 'GitHub' : p.provider === 'password' ? 'Email and password' : ''; }
  function toast(m, t) { if (window.showToast) window.showToast(m, t); }

  var PERSON = '<svg viewBox="0 0 24 24" width="55%" height="55%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
  function avatar(p, size) {
    var n = nameOf(p), inner = n ? '<span style="font-weight:800">' + esc(n.charAt(0).toUpperCase()) + '</span>' : PERSON;
    return '<span class="mbav" style="position:relative;display:inline-grid;place-items:center;width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * 0.42) + 'px;border-radius:50%;background:#2f3a52;color:#cfe0ff;overflow:hidden;flex-shrink:0">' + inner +
      (p.photoURL ? '<img src="' + esc(p.photoURL) + '" alt="" referrerpolicy="no-referrer" onerror="this.remove()" style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover">' : '') + '</span>';
  }

  /* ---- the hidden button the More menu clicks (its icon is the profile picture) ---- */
  var last = null;
  function paint() {
    var row = document.querySelector('.editor-toolbar .et-actions') || document.querySelector('.editor-toolbar');
    if (!row) return;
    var b = $('editorAccountBtn');
    if (!b) {
      b = document.createElement('button'); b.id = 'editorAccountBtn'; b.type = 'button'; b.className = 'editor-btn';
      b.title = 'Account'; b.setAttribute('aria-label', 'Account');
      b.addEventListener('click', openPage); row.appendChild(b); last = null;
    }
    var key = localStorage.getItem('mb_profile') || '';
    if (key !== last) { last = key; b.innerHTML = avatar(prof(), 22); }
  }
  paint(); setInterval(paint, 2000);

  /* ---- full screen account page ---- */
  function row(label, value, extra) {
    return '<div style="display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #1d1e24"><div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:800;letter-spacing:1.2px;color:#8f919b">' + label + '</div><div style="font-size:15px;color:#fff;margin-top:3px;overflow-wrap:anywhere">' + value + '</div></div>' + (extra || '') + '</div>';
  }
  function openPage() {
    if ($('mbAccPage')) return;
    var p = prof(), id = uid(), signed = !!(p.email || p.displayName || id);
    var ov = document.createElement('div'); ov.id = 'mbAccPage';
    ov.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;z-index:10060;background:#0b0c0f;color:#fff;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:system-ui,-apple-system,sans-serif;padding-top:max(env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px));padding-bottom:max(env(safe-area-inset-bottom,0px),24px)';
    var h = '<div style="display:flex;align-items:center;gap:6px;padding:4px 8px"><button id="mbAccBack" type="button" aria-label="Back" style="border:0;background:transparent;color:#fff;font-size:46px;line-height:1;padding:0 12px 6px;cursor:pointer">&#8249;</button><div style="font-size:18px;font-weight:800">Account</div></div>';
    if (!signed) {
      h += '<div style="padding:60px 24px;text-align:center;color:#8f919b;font-size:15px">You are not signed in.</div>';
    } else {
      var pcount = ''; try { pcount = localStorage.getItem('mb_pcount') || ''; } catch (e) {}
      h += '<div style="display:flex;flex-direction:column;align-items:center;padding:18px 20px 22px">' + avatar(p, 96) +
        '<div style="font-size:22px;font-weight:800;margin-top:14px;text-align:center;overflow-wrap:anywhere">' + esc(nameOf(p) || 'Signed in') + '</div>' +
        (p.email ? '<div style="font-size:14px;color:#8f919b;margin-top:4px;text-align:center;overflow-wrap:anywhere">' + esc(p.email) + '</div>' : '') + '</div>';
      h += '<div style="margin:0 14px;border:1px solid #232326;border-radius:5px;background:linear-gradient(180deg,#141416 0%,#0a0a0b 100%);overflow:hidden">' +
        (nameOf(p) ? row('NAME', esc(nameOf(p))) : '') +
        (p.email ? row('EMAIL', esc(p.email)) : '') +
        (provider(p) ? row('SIGNED IN WITH', esc(provider(p))) : '') +
        (pcount ? row('PROJECTS', esc(pcount) + ' / 20') : '') +
        (id ? row('USER ID', esc(id), '<button id="mbAccCopy" type="button" style="border:1px solid #2a2a2e;background:#0c0c0e;color:#e9e7e2;border-radius:6px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer">Copy</button>') : '') +
        '</div>';
      h += '<div style="padding:18px 14px 0"><button id="mbAccOut" type="button" style="width:100%;padding:14px;border-radius:6px;border:1px solid #5a1a20;background:#2a0f13;color:#ff8a93;font-size:15px;font-weight:800;cursor:pointer">Sign out</button></div>';
    }
    ov.innerHTML = h; document.body.appendChild(ov);
    function close() { ov.remove(); }
    $('mbAccBack').onclick = close;
    var cp = $('mbAccCopy');
    if (cp) cp.onclick = function () {
      function ok() { cp.textContent = 'Copied'; toast('User ID copied'); setTimeout(function () { cp.textContent = 'Copy'; }, 1500); }
      try { navigator.clipboard.writeText(id).then(ok, function () { old(); }); } catch (e) { old(); }
      function old() { var t = document.createElement('textarea'); t.value = id; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); ok(); }
    };
    var out = $('mbAccOut');
    if (out) out.onclick = function () { close(); if (typeof window.signOutGoogle === 'function') window.signOutGoogle(); };
  }
  window.openAccountPage = openPage;
})();
