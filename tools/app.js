/* TimeAndWage runtime: template rendering, live calculators, save/share/export. */
(function (root) {
  'use strict';
  var TW = {};

  function esc(v) {
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function get(scope, path) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    var v = scope, parts = path.split('.');
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function interp(text, scope, h) {
    text = text.replace(/\son(Click|Change|Input)="\{\{([^}]+)\}\}"/g, function (_, ev, p) {
      if (!h) return '';
      var fn = get(scope, p);
      if (typeof fn !== 'function') return '';
      return ' data-on' + ev.toLowerCase() + '="' + (h.push(fn) - 1) + '"';
    });
    text = text.replace(/\{\{\{([^}]+)\}\}\}/g, function (_, p) { var v = get(scope, p); return v == null ? '' : String(v); });
    return text.replace(/\{\{([^}]+)\}\}/g, function (_, p) { var v = get(scope, p); return v == null ? '' : esc(v); });
  }
  function findClose(str, tag, from) {
    var depth = 1, re = new RegExp('<(/?)' + tag + '\\b', 'g'), m;
    re.lastIndex = from;
    while ((m = re.exec(str))) {
      if (m[1]) { depth--; if (!depth) return m.index; } else depth++;
    }
    return -1;
  }
  function render(str, scope, h) {
    var out = '', pos = 0;
    while (true) {
      var a = str.indexOf('<sc-for', pos), b = str.indexOf('<sc-if', pos), i, tag;
      if (a < 0 && b < 0) { out += interp(str.slice(pos), scope, h); break; }
      if (a >= 0 && (b < 0 || a < b)) { i = a; tag = 'sc-for'; } else { i = b; tag = 'sc-if'; }
      out += interp(str.slice(pos, i), scope, h);
      var gt = str.indexOf('>', i), open = str.slice(i, gt + 1), close = findClose(str, tag, gt + 1);
      var inner = str.slice(gt + 1, close);
      if (tag === 'sc-for') {
        var list = get(scope, /list="\{\{([^}]+)\}\}"/.exec(open)[1]) || [], as = /as="([^"]+)"/.exec(open)[1];
        for (var k = 0; k < list.length; k++) { var s = Object.create(scope); s[as] = list[k]; out += render(inner, s, h); }
      } else if (get(scope, /value="\{\{([^}]+)\}\}"/.exec(open)[1])) {
        out += render(inner, scope, h);
      }
      pos = close + tag.length + 3;
    }
    return out;
  }
  TW.render = render;

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (u) {
    Object.assign(this.state, typeof u === 'function' ? u(this.state) : u);
    if (this._schedule) this._schedule();
  };
  TW.DCLogic = DCLogic;

  function settle(c) {
    if (c.state.shown && typeof c.state.shown === 'object' && typeof c.calc === 'function') {
      var r = c.calc(); c.state.shown = { total: r.total, gross: r.gross };
    } else if (typeof c.main === 'function') c.state.shown = c.main();
  }
  TW.settle = settle;

  if (typeof module !== 'undefined' && module.exports) { module.exports = TW; return; }

  /* ---------- browser only ---------- */
  function morph(a, b) {
    if (a.nodeType === 3 || a.nodeType === 8) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    var i, at;
    for (i = a.attributes.length - 1; i >= 0; i--) { at = a.attributes[i]; if (!b.hasAttribute(at.name)) a.removeAttribute(at.name); }
    for (i = 0; i < b.attributes.length; i++) { at = b.attributes[i]; if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value); }
    if (/^(INPUT|TEXTAREA)$/.test(a.tagName) && a !== document.activeElement) {
      var v = b.getAttribute('value'); if (v !== null && a.value !== v) a.value = v;
    }
    var ac = Array.prototype.slice.call(a.childNodes), bc = Array.prototype.slice.call(b.childNodes);
    for (i = 0; i < bc.length; i++) {
      var x = ac[i], y = bc[i];
      if (!x) { a.appendChild(y); continue; }
      if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName) { a.replaceChild(y, x); continue; }
      morph(x, y);
    }
    for (i = bc.length; i < ac.length; i++) a.removeChild(ac[i]);
  }

  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'tw-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('out'); }, 2200);
    setTimeout(function () { t.remove(); }, 2700);
  }
  TW.toast = toast;

  function stateOf(c) { var s = Object.assign({}, c.state); delete s.shown; return s; }
  function download(name, blob) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function csv(rows) {
    return rows.map(function (r) { return r.map(function (c) { c = c == null ? '' : String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
  }
  /* minimal store-only zip for .xlsx */
  var crcT = (function () { var t = [], c; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = crcT[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], off = 0;
    files.forEach(function (f) {
      var name = enc.encode(f[0]), data = enc.encode(f[1]), crc = crc32(data);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint32(14, crc, true);
      h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint32(16, crc, true);
      c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + data.length;
    });
    var csize = central.reduce(function (a, p) { return a + p.length; }, 0);
    var e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, csize, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(central, [new Uint8Array(e.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function xlsx(rows) {
    var col = function (i) { var s = ''; i++; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
    var x = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' +
      rows.map(function (r, ri) {
        return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) {
          var ref = col(ci) + (ri + 1);
          if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"><v>' + v + '</v></c>';
          if (v == null || v === '') return '';
          return '<c r="' + ref + '" t="inlineStr"><is><t>' + x(v) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('') + '</sheetData></worksheet>';
    return zip([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Timesheet" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
      ['xl/worksheets/sheet1.xml', sheet]
    ]);
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {} ta.remove(); return Promise.resolve();
  }

  TW.boot = function (Component, tpl, key) {
    var rootEl = document.querySelector('[data-app]');
    if (!rootEl) return;
    var c = new Component({}), handlers = [], pending = false, store = 'tw:' + key;
    try {
      var saved = null, m = /[#&]s=([^&]+)/.exec(location.hash);
      if (m) saved = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
      else { var ls = localStorage.getItem(store); if (ls) saved = JSON.parse(ls); }
      if (saved && typeof saved === 'object') Object.assign(c.state, saved);
    } catch (e) {}
    settle(c);
    function paint() {
      handlers = [];
      var html = render(tpl, c.renderVals(), handlers), t = document.createElement('template');
      t.innerHTML = html.trim();
      morph(rootEl, t.content.firstElementChild);
    }
    c._schedule = function () {
      if (pending) return; pending = true;
      requestAnimationFrame(function () { pending = false; paint(); if (c.componentDidUpdate) c.componentDidUpdate(); });
    };
    function fire(attr, e) {
      var el = e.target.closest('[' + attr + ']');
      if (el && rootEl.contains(el)) { var fn = handlers[+el.getAttribute(attr)]; if (fn) fn(e); }
    }
    rootEl.addEventListener('click', function (e) { fire('data-onclick', e); });
    rootEl.addEventListener('input', function (e) { fire('data-onchange', e); });
    rootEl.addEventListener('change', function (e) { fire('data-onchange', e); });
    rootEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b || !rootEl.contains(b)) return;
      var act = b.getAttribute('data-act'), panel = rootEl.querySelector('[data-result]') || rootEl;
      var name = 'timeandwage-' + key;
      if (act === 'print') window.print();
      else if (act === 'copy') copy(panel.innerText.replace(/\n{2,}/g, '\n').replace(/\n(Copy|Copy result|PDF|Print|Share|Save|CSV|Excel)(?=\n|$)/g, '').trim() + '\n' + location.href.split('#')[0]).then(function () { toast('Result copied'); });
      else if (act === 'share') {
        var url = location.href.split('#')[0] + '#s=' + encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(stateOf(c))))));
        if (navigator.share) navigator.share({ title: document.title, url: url }).catch(function () {});
        else copy(url).then(function () { toast('Link copied: it opens with your numbers'); });
      } else if (act === 'save') { try { localStorage.setItem(store, JSON.stringify(stateOf(c))); toast('Saved in this browser only'); } catch (e2) { toast('Could not save in this browser'); } }
      else if (act === 'csv' || act === 'xlsx') {
        var rows = c.exportRows ? c.exportRows() : [[document.title], [panel.innerText]];
        if (act === 'csv') download(name + '.csv', new Blob(['\ufeff' + csv(rows)], { type: 'text/csv;charset=utf-8' }));
        else download(name + '.xlsx', xlsx(rows));
      }
    });
    paint();
    rootEl.setAttribute('data-live', '');
    if (c.componentDidMount) c.componentDidMount();
  };


  /* liquid glass header: hide on scroll down, show on scroll up */
  (function () {
    var h = document.querySelector('header'); if (!h) return;
    var last = window.scrollY, ticking = false;
    function upd() {
      var y = window.scrollY;
      h.classList.toggle('tw-scrolled', y > 8);
      if (Math.abs(y - last) > 6) {
        if (y > last && y > 140 && !h.contains(document.activeElement)) h.classList.add('tw-hide');
        else h.classList.remove('tw-hide');
        last = y;
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    h.addEventListener('focusin', function () { h.classList.remove('tw-hide'); });
    upd();
  })();

  /* contact form: open the visitor's email app */
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f.matches('[data-mailto]')) return;
    e.preventDefault();
    var d = new FormData(f), body = (d.get('message') || '') + '\n\n' + (d.get('name') || '') + (d.get('email') ? ' <' + d.get('email') + '>' : '');
    location.href = 'mailto:' + f.getAttribute('data-mailto') + '?subject=' + encodeURIComponent('[TimeAndWage] ' + (d.get('topic') || 'Message')) + '&body=' + encodeURIComponent(body);
  });

  root.TW = TW; root.DCLogic = DCLogic;
})(typeof window !== 'undefined' ? window : this);
