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
  function xlsx(rows, sheetName) {
    var col = function (i) { var s = ''; i++; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
    var x = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var XF = { b: 1, money: 2, num: 3, title: 4, bmoney: 5, th: 6, int: 7, bnum: 8 };
    var widths = [];
    var data = rows.map(function (r, ri) {
      return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) {
        var ref = col(ci) + (ri + 1), f = 0;
        if (v && typeof v === 'object') { f = XF[v.f] || 0; v = v.v; }
        var len = v == null ? 0 : String(v).length;
        if (ri > 0 && len < 60) widths[ci] = Math.max(widths[ci] || 8, len + 2);
        var st = f ? ' s="' + f + '"' : '';
        if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>';
        if (v == null || v === '') return f ? '<c r="' + ref + '"' + st + '/>' : '';
        return '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + x(v) + '</t></is></c>';
      }).join('') + '</row>';
    }).join('');
    var cols = '<cols>' + widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + Math.min(Math.max(w || 10, 10), 48) + '" customWidth="1"/>'; }).join('') + '</cols>';
    var sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews>' + cols + '<sheetData>' + data + '</sheetData><pageMargins left="0.6" right="0.6" top="0.7" bottom="0.7" header="0.3" footer="0.3"/></worksheet>';
    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0.00"/><numFmt numFmtId="165" formatCode="0.00##"/></numFmts>' +
      '<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF041C5F"/><name val="Calibri"/></font><font><b/><sz val="15"/><color rgb="FF041C5F"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>' +
      '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0054FB"/><bgColor indexed="64"/></patternFill></fill></fills>' +
      '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="9"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
      '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
      '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/>' +
      '<xf numFmtId="0" fontId="3" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="1" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
      '<xf numFmtId="165" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/></cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    return zip([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' + (sheetName || 'Sheet1') + '" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', styles],
      ['xl/worksheets/sheet1.xml', sheet]
    ]);
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {} ta.remove(); return Promise.resolve();
  }

  /* ===== Reports: one model behind PDF, CSV, Excel, Copy and Share ===== */
  var SKIP = /^(Copy result|Copy estimate|Copy|PDF|Print|Share|Save|CSV|Excel|\$|[A-Z])$/;
  var VAL = /^([−\-+=$]?\s?[\d$=.,]|Under \d|\d)/;
  /* text of each leaf block, independent of layout (works while the page is in print mode) */
  function leafLines(root) {
    var out = [];
    (function walk(el) {
      if (el.nodeType !== 1 || /^(BUTTON|SVG|svg|SCRIPT|STYLE|INPUT|SELECT)$/.test(el.tagName) || el.hasAttribute('data-act')) return;
      var kids = el.children, inlineOnly = true;
      for (var i = 0; i < kids.length; i++) if (!/^(SPAN|B|STRONG|EM|I|SUB|SUP|SMALL|CODE)$/.test(kids[i].tagName) || kids[i].querySelector('p,div')) { inlineOnly = false; break; }
      if (inlineOnly) { var t = el.textContent.replace(/\s+/g, ' ').trim(); if (t) out.push(t); return; }
      for (var j = 0; j < kids.length; j++) walk(kids[j]);
    })(root);
    return out.filter(function (l) { return !SKIP.test(l); });
  }
  function today() { return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); }
  function stamp() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function toolName() { var h = document.querySelector('h1'); return (h ? h.textContent : document.title.split('|')[0]).replace(/\s+/g, ' ').trim(); }
  function to12(t) { if (!t) return ''; var a = t.split(':'), h = +a[0], m = a[1]; return ((h % 12) || 12) + ':' + m + (h < 12 ? ' AM' : ' PM'); }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  /* "$1,030.50" -> {v:1030.5,f:'money'}, "7.75" -> {v:7.75,f:'num'} */
  function asCell(s) {
    if (typeof s !== 'string') return s;
    var t = s.replace(/−/g, '-').trim(), m;
    if ((m = /^(-?)\$\s?(-?[\d,]+(?:\.\d+)?)$/.exec(t))) return { v: +(m[1] + m[2].replace(/,/g, '')), f: 'money' };
    if ((m = /^(-?[\d,]+(?:\.\d+)?)\s?h$/.exec(t))) return { v: +m[1].replace(/,/g, ''), f: 'num', u: 'hours' };
    if (/^-?[\d,]+(?:\.\d+)?$/.test(t)) return { v: +t.replace(/,/g, ''), f: /\./.test(t) ? 'num' : 'int' };
    return s;
  }
  function shareUrl(c) { return location.href.split('#')[0] + '#s=' + encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(stateOf(c)))))); }

  function timecardReport(c) {
    var s = c.state, k = c.calc(), r2 = function (n) { return Math.round(n * 100) / 100; };
    var rate = +s.rate || 0, two = s.days.length > 7;
    var rules = { federal: 'Federal FLSA: 1.5× pay for hours over 40 in each workweek.', california: 'California: 1.5× over 8 hours a day or 40 a week, 2× over 12 hours a day.', custom: 'Custom: overtime after ' + (s.dly || 0) + ' hours a day (0 = none) and ' + (s.wkly || 40) + ' hours a week.' };
    var days = s.days.map(function (d, i) {
      return { week: two ? (i < 7 ? 1 : 2) : 0, day: d.name, inn: to12(d['in']), out: to12(d.out), brk: d.brk === '' ? '' : +d.brk, hm: k.ms[i] ? c.hm(k.ms[i]) : '', dec: k.ms[i] ? r2(k.ms[i] / 60) : '' };
    });
    var results = [['Total hours', c.hm(k.total * 60) + '  (' + k.total.toFixed(2) + ')'], ['Regular hours', k.reg.toFixed(2)], ['Overtime hours (1.5×)', k.ot.toFixed(2)]];
    if (k.dt > 0 || s.rule === 'california') results.push(['Double-time hours (2×)', k.dt.toFixed(2)]);
    results.push(['Hourly rate', money(rate)]);
    return {
      kind: 'timecard', title: (two ? 'Biweekly' : 'Weekly') + ' time card', tool: toolName(), days: days,
      headline: ['Estimated gross pay', money(k.gross)], results: results,
      notes: [rules[s.rule] || '', +s.round ? 'Punches rounded to the nearest ' + s.round + ' minutes.' : 'Exact minutes, no rounding.'],
      totals: { hm: c.hm(k.total * 60), dec: r2(k.total), reg: r2(k.reg), ot: r2(k.ot), dt: r2(k.dt), rate: rate, gross: r2(k.gross) }
    };
  }

  function genericReport(rootEl) {
    var inputs = [], seen = {}, groups = [];
    rootEl.querySelectorAll('input,select').forEach(function (el) {
      if (el.closest('[data-result]') || el.type === 'hidden' || el.type === 'checkbox' && !el.checked) return;
      var l = el.closest('label'), t = l ? (l.querySelector('.lbl,span') || l).textContent : '';
      if (!t) { var p = el.parentElement; for (var i = 0; i < 3 && p && !t; i++) { t = (p.querySelector('.lbl,span') || {}).textContent || ''; p = p.parentElement; } }
      t = (t || '').split('\n')[0].trim();
      var v = el.tagName === 'SELECT' ? (el.options[el.selectedIndex] || {}).text : el.value;
      if (v === '' || v == null) return;
      var g = groups[groups.length - 1];
      if (g && g.label === t && g.vals.length < 3) g.vals.push(v); else groups.push({ label: t, vals: [v] });
    });
    var n = 0;
    groups.forEach(function (g) {
      if (g.vals.length > 1) { n++; inputs.push(['Entry ' + n, g.vals[0] + ' h ' + g.vals[1] + ' min', g.label]); }
      else if (g.label && !seen[g.label]) { seen[g.label] = 1; var v0 = g.vals[0]; if (/rate|pay\b|income|bonus|differential|salary|wage/i.test(g.label) && /^-?\d+(\.\d+)?$/.test(v0)) v0 = money(+v0); inputs.push([g.label, v0]); }
    });
    var res = rootEl.querySelector('[data-result]'), lines = res ? leafLines(res) : [], pairs = [], notes = [];
    for (var i = 0; i < lines.length; i++) {
      if (i + 1 < lines.length && !VAL.test(lines[i]) && VAL.test(lines[i + 1])) { pairs.push([lines[i], lines[i + 1]]); i++; }
      else notes.push(lines[i]);
    }
    return { kind: 'tool', title: toolName(), tool: toolName(), headline: pairs[0] || null, results: pairs.slice(1), inputs: inputs, notes: notes };
  }
  function buildReport(cur) { return cur.c.state && cur.c.state.days && cur.c.calc ? timecardReport(cur.c) : genericReport(cur.rootEl); }

  var DISCLAIMER = 'Estimates for planning, not payroll, tax or legal advice. Check your state’s rules.';
  function kv(label, cell) {
    if (cell && typeof cell === 'object') { var u = cell.u || (/money/.test(cell.f) ? '$' : ''); if (u && !/\(\$\)|hours/i.test(label)) label += ' (' + u + ')'; }
    return [label, cell];
  }
  function reportRows(r, link) {
    var rows = [[{ v: r.title + ' — TimeAndWage', f: 'title' }], ['Created', today()], ['Open with these numbers', link], []];
    if (r.kind === 'timecard') {
      rows.push([{ v: 'Employee', f: 'b' }, ''], [{ v: 'Week of', f: 'b' }, ''], []);
      var head = ['Day', 'Clock in', 'Clock out', 'Unpaid break (min)', 'Worked (h:mm)', 'Worked (decimal)'];
      if (r.days[0].week) head.unshift('Week');
      rows.push(head.map(function (h) { return { v: h, f: 'th' }; }));
      r.days.forEach(function (d) { var row = [d.day, d.inn, d.out, d.brk, d.hm, d.dec === '' ? '' : { v: d.dec, f: 'num' }]; if (d.week) row.unshift(d.week); rows.push(row); });
      var t = r.totals, pad = r.days[0].week ? [''] : [];
      rows.push(pad.concat([{ v: 'Total', f: 'b' }, '', '', '', { v: t.hm, f: 'b' }, { v: t.dec, f: 'bnum' }]), []);
      rows.push([{ v: 'Summary', f: 'b' }], ['Regular hours', { v: t.reg, f: 'num' }], ['Overtime hours (1.5×)', { v: t.ot, f: 'num' }], ['Double-time hours (2×)', { v: t.dt, f: 'num' }],
        ['Hourly rate ($)', { v: t.rate, f: 'money' }], [{ v: 'Estimated gross pay ($)', f: 'b' }, { v: t.gross, f: 'bmoney' }]);
    } else {
      if (r.headline) { var hc = asCell(r.headline[1]), hl = kv(r.headline[0], hc)[0]; if (hc && hc.v != null) hc.f = hc.f === 'money' ? 'bmoney' : 'bnum'; rows.push([{ v: hl, f: 'b' }, hc]); }
      r.results.forEach(function (p) { rows.push(kv(p[0], asCell(p[1]))); });
      if (r.inputs.length) { rows.push([], [{ v: 'Your inputs', f: 'b' }]); r.inputs.forEach(function (p) { rows.push(kv(p[0], asCell(p[1])).concat(p[2] ? [p[2]] : [])); }); }
    }
    var notes = r.notes.filter(Boolean);
    if (notes.length) { rows.push([], [{ v: 'Notes', f: 'b' }]); notes.forEach(function (n) { rows.push([n]); }); }
    rows.push([], [DISCLAIMER], ['Made with TimeAndWage.com']);
    return rows;
  }
  function plain(v) { if (v && typeof v === 'object') return /money/.test(v.f) ? (+v.v).toFixed(2) : /num/.test(v.f) ? (Math.abs(v.v * 100 - Math.round(v.v * 100)) > 1e-9 ? String(v.v) : (+v.v).toFixed(2)) : v.v; return v == null ? '' : v; }
  function reportText(r, link) {
    var out = [r.title + ' — TimeAndWage'];
    if (r.headline) out.push(r.headline[0] + ': ' + r.headline[1]);
    r.results.forEach(function (p) { out.push(p[0] + ': ' + p[1]); });
    if (r.kind === 'timecard') r.days.forEach(function (d) { if (d.hm) out.push((d.week ? 'Wk' + d.week + ' ' : '') + d.day + ': ' + d.inn + '–' + d.out + (d.brk ? ', ' + d.brk + ' min break' : '') + ' = ' + d.hm); });
    if (r.inputs && r.inputs.length) out.push('Inputs: ' + r.inputs.map(function (p) { return p[0] + ' ' + p[1]; }).join(' · '));
    out.push(link);
    return out.join('\n');
  }

  /* print sheet */
  function h(s) { return esc(s == null ? '' : s); }
  function sheetHtml(r) {
    var top = '<div class="pt-head"><img src="/assets/img/logo-print.png" alt="TimeAndWage" width="160" height="35"><div class="pt-doc"><b>' + h(r.title) + '</b><span>' + h(today()) + '</span></div></div>';
    var hero = r.headline ? '<div class="pt-hero"><span>' + h(r.headline[0]) + '</span><b>' + h(r.headline[1]) + '</b></div>' : '';
    var body = '';
    if (r.kind === 'timecard') {
      body += '<div class="pt-fields"><div><span>Employee name</span></div><div><span>Employee ID</span></div><div><span>Employer / department</span></div><div><span>Week of</span></div></div>';
      var wk = r.days[0].week, rows = '';
      r.days.forEach(function (d, i) {
        if (wk && (i === 0 || i === 7)) rows += '<tr class="pt-wk"><td colspan="6">Week ' + d.week + '</td></tr>';
        rows += '<tr' + (d.hm ? '' : ' class="pt-off"') + '><td>' + h(d.day) + '</td><td>' + h(d.inn) + '</td><td>' + h(d.out) + '</td><td>' + (d.brk === '' ? '' : h(d.brk) + ' min') + '</td><td>' + h(d.hm) + '</td><td>' + (d.dec === '' ? '' : (+d.dec).toFixed(2)) + '</td></tr>';
      });
      body += '<table class="pt-table"><thead><tr><th>Day</th><th>Clock in</th><th>Clock out</th><th>Unpaid break</th><th>Hours</th><th>Decimal</th></tr></thead><tbody>' + rows +
        '</tbody><tfoot><tr><td>Total</td><td></td><td></td><td></td><td>' + h(r.totals.hm) + '</td><td>' + r.totals.dec.toFixed(2) + '</td></tr></tfoot></table>';
      body += '<div class="pt-grid">' + hero + '<dl class="pt-dl">' + r.results.map(function (p) { return '<div><dt>' + h(p[0]) + '</dt><dd>' + h(p[1]) + '</dd></div>'; }).join('') + '</dl></div>';
    } else {
      body += '<div class="pt-grid">' + hero + '<dl class="pt-dl">' + r.results.map(function (p) { return '<div><dt>' + h(p[0]) + '</dt><dd>' + h(p[1]) + '</dd></div>'; }).join('') + '</dl></div>';
      if (r.inputs.length) body += '<h3 class="pt-h3">Your inputs</h3><table class="pt-table pt-kv"><tbody>' + r.inputs.map(function (p) { return '<tr><td>' + h(p[0]) + '</td><td>' + h(p[1]) + (p[2] ? ' <i>= ' + h(p[2]) + '</i>' : '') + '</td></tr>'; }).join('') + '</tbody></table>';
    }
    var notes = r.notes.filter(Boolean);
    if (notes.length) body += '<ul class="pt-notes">' + notes.map(function (n) { return '<li>' + h(n) + '</li>'; }).join('') + '</ul>';
    if (r.kind === 'timecard') body += '<div class="pt-sign"><div><span>Employee signature</span></div><div><span>Date</span></div><div><span>Supervisor signature</span></div><div><span>Date</span></div></div>';
    var foot = '<div class="pt-foot"><span>' + h(DISCLAIMER) + '</span><span>timeandwage.com</span></div>';
    return top + body + foot;
  }
  var printTitle = null;
  function preparePrint() {
    var cur = TW._cur; if (!cur) return;
    if (document.getElementById('tw-print')) return;
    var el = document.createElement('div'); el.id = 'tw-print';
    var r = buildReport(cur); el.innerHTML = sheetHtml(r); document.body.appendChild(el);
    if (printTitle == null) { printTitle = document.title; document.title = 'TimeAndWage ' + r.title + ' ' + stamp(); }
  }
  function cleanupPrint() { var el = document.getElementById('tw-print'); if (el) el.remove(); if (printTitle != null) { document.title = printTitle; printTitle = null; } }
  window.addEventListener('beforeprint', preparePrint);
  window.addEventListener('afterprint', cleanupPrint);
  if (window.matchMedia) { var mq = window.matchMedia('print'); if (mq.addEventListener) mq.addEventListener('change', function (e) { if (e.matches) preparePrint(); else cleanupPrint(); }); }
  function doPrint() {
    preparePrint();
    var img = document.querySelector('#tw-print img');
    var go = function () { window.print(); };
    if (img && !img.complete) { img.onload = img.onerror = go; setTimeout(go, 800); } else go();
  }

  function runAct(act, cur) {
    var c = cur.c, r = buildReport(cur), link = shareUrl(c), name = 'timeandwage-' + cur.key + '-' + stamp();
    if (act === 'print' || act === 'pdf') { if (act === 'pdf') toast('Choose “Save as PDF” as the destination'); setTimeout(doPrint, act === 'pdf' ? 450 : 0); }
    else if (act === 'copy') copy(reportText(r, link)).then(function () { toast('Result copied'); });
    else if (act === 'share') {
      var text = r.headline ? r.title + ': ' + r.headline[0].toLowerCase() + ' ' + r.headline[1] : r.title;
      if (navigator.share) navigator.share({ title: r.title + ' | TimeAndWage', text: text, url: link }).catch(function () {});
      else copy(link).then(function () { toast('Link copied. It opens with your numbers'); });
    } else if (act === 'save') {
      try { localStorage.setItem(cur.store, JSON.stringify(stateOf(c))); toast('Saved on this device. It reopens with your numbers'); } catch (e2) { toast('This browser blocked saving. Use Share to keep a link'); }
    } else if (act === 'csv' || act === 'xlsx') {
      var rows = reportRows(r, link);
      if (act === 'csv') download(name + '.csv', new Blob(['\ufeff' + csv(rows.map(function (row) { return row.map(plain); }))], { type: 'text/csv;charset=utf-8' }));
      else download(name + '.xlsx', xlsx(rows, r.kind === 'timecard' ? 'Timesheet' : 'Result'));
      toast(act === 'csv' ? 'CSV downloaded' : 'Excel file downloaded');
    }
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
    TW._cur = { c: c, rootEl: rootEl, key: key, store: store };
    rootEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b || !rootEl.contains(b)) return;
      runAct(b.getAttribute('data-act'), TW._cur);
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
        if (y > last && y > 140 && !h.contains(document.activeElement) && !h.classList.contains('tw-open') && !h.querySelector('.tw-dd.open')) h.classList.add('tw-hide');
        else h.classList.remove('tw-hide');
        last = y;
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    h.addEventListener('focusin', function () { h.classList.remove('tw-hide'); });
    upd();
  })();


  /* main menu: dropdown panels and mobile burger */
  (function () {
    var h = document.querySelector('header'); if (!h || !h.querySelector('.tw-nav')) return;
    var dds = [].slice.call(h.querySelectorAll('[data-dd]')), burger = h.querySelector('.tw-burger');
    function setDD(dd, on) { dd.classList.toggle('open', on); var b = dd.querySelector('.tw-tog'); if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false'); }
    function closeAll(except) { dds.forEach(function (d) { if (d !== except) setDD(d, false); }); }
    function setMenu(on) { h.classList.toggle('tw-open', on); burger.setAttribute('aria-expanded', on ? 'true' : 'false'); burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); if (!on) closeAll(); }
    dds.forEach(function (dd) {
      dd.querySelector('.tw-tog').addEventListener('click', function (e) { e.stopPropagation(); var on = !dd.classList.contains('open'); closeAll(dd); setDD(dd, on); });
      dd.addEventListener('mouseleave', function () { if (window.innerWidth > 960) setDD(dd, false); });
    });
    burger.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!h.classList.contains('tw-open')); });
    document.addEventListener('click', function (e) { if (!h.contains(e.target)) { closeAll(); if (h.classList.contains('tw-open')) setMenu(false); } });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var open = h.querySelector('.tw-dd.open');
      if (open) { setDD(open, false); open.querySelector('.tw-tog').focus(); } else if (h.classList.contains('tw-open')) { setMenu(false); burger.focus(); }
    });
    h.addEventListener('focusout', function () { setTimeout(function () { if (window.innerWidth > 960 && !h.contains(document.activeElement)) closeAll(); }, 0); });
  })();

  /* contact form: send through FormSubmit (AJAX), fall back to the visitor's email app */
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f.matches('[data-contact]')) return;
    e.preventDefault();
    var to = f.getAttribute('data-contact'), d = new FormData(f), btn = f.querySelector('button[type="submit"]');
    var name = (d.get('name') || '').trim(), email = (d.get('email') || '').trim(), msg = (d.get('message') || '').trim(), topic = d.get('topic') || 'Message';
    var bad = !name ? 'name' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? 'email' : msg.length < 5 ? 'message' : '';
    if (bad) { var el = f.querySelector('[name="' + bad + '"]'); el.focus(); toast(bad === 'email' ? 'Please enter a valid email so we can reply' : bad === 'name' ? 'Please add your name' : 'Please write a short message'); return; }
    if (d.get('_honey')) return;
    var label = btn.textContent; btn.disabled = true; btn.textContent = 'Sending…'; btn.style.opacity = '.7';
    var note = f.querySelector('[data-form-note]');
    if (!note) { note = document.createElement('div'); note.setAttribute('data-form-note', ''); note.setAttribute('role', 'alert'); f.appendChild(note); }
    note.style.display = 'none';
    function fail(text) {
      btn.disabled = false; btn.textContent = label; btn.style.opacity = '';
      note.style.cssText = 'display:block;padding:12px 14px;border-radius:12px;background:#FFF4E5;border:1px solid #F5C98B;color:#7A4B00;font-size:14px';
      note.innerHTML = esc(text) + ' You can also email <a href="mailto:' + to + '">' + to + '</a>.';
    }
    var ctl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    fetch('https://formsubmit.co/ajax/' + to, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined,
      body: JSON.stringify({ name: name, email: email, topic: topic, message: msg, page: location.href, _subject: '[TimeAndWage] ' + topic + ' from ' + name, _replyto: email, _template: 'table', _captcha: 'false' })
    }).then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) {
        clearTimeout(timer);
        if (String(j.success) !== 'true') {
          if (/activat/i.test(j.message || '')) return fail('Our form is being switched on and will accept messages shortly. Please try again in a few minutes.');
          return fail('Your message could not be sent right now. Please try again.');
        }
        f.innerHTML = '<div role="status" style="text-align:center;padding:34px 10px"><div style="width:56px;height:56px;margin:0 auto 16px;border-radius:50%;background:#E7F6EF;display:grid;place-items:center"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10A36B" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
          '<h2 style="margin:0 0 8px;font:700 24px Geist,sans-serif;color:#041C5F">Message sent</h2><p style="margin:0;color:#5A6478">Thanks, ' + esc(name.split(' ')[0]) + '. We usually reply within two business days at <b>' + esc(email) + '</b>.</p></div>';
      })
      .catch(function () { clearTimeout(timer); fail('Your message could not be sent. Check your connection and try again.'); });
  });

  root.TW = TW; root.DCLogic = DCLogic;
})(typeof window !== 'undefined' ? window : this);
