  /* ===== Reports: one model behind PDF, CSV, Excel, Copy and Share ===== */
  var SKIP = /^(Copy result|Copy estimate|Copy|PDF|Print|Share|Save|CSV|Excel|\$|[A-Z])$/;
  var VAL = /^([−\-+=$]?\s?[\d$=.,]|Under \d|\d)/;
  function cleanLines(t) { return t.split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return l && !SKIP.test(l); }); }
  function today() { return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); }
  function stamp() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function toolName() { var h = document.querySelector('h1'); return (h ? h.innerText : document.title.split('|')[0]).replace(/\s+/g, ' ').trim(); }
  function to12(t) { if (!t) return ''; var a = t.split(':'), h = +a[0], m = a[1]; return ((h % 12) || 12) + ':' + m + (h < 12 ? ' AM' : ' PM'); }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  /* "$1,030.50" -> {v:1030.5,f:'money'}, "7.75" -> {v:7.75,f:'num'} */
  function asCell(s) {
    if (typeof s !== 'string') return s;
    var t = s.replace(/−/g, '-').trim(), m;
    if ((m = /^(-?)\$\s?(-?[\d,]+(?:\.\d+)?)$/.exec(t))) return { v: +(m[1] + m[2].replace(/,/g, '')), f: 'money' };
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
      var l = el.closest('label'), t = l ? (l.querySelector('.lbl,span') || l).innerText : '';
      if (!t) { var p = el.parentElement; for (var i = 0; i < 3 && p && !t; i++) { t = (p.querySelector('.lbl,span') || {}).innerText || ''; p = p.parentElement; } }
      t = (t || '').split('\n')[0].trim();
      var v = el.tagName === 'SELECT' ? (el.options[el.selectedIndex] || {}).text : el.value;
      if (v === '' || v == null) return;
      var g = groups[groups.length - 1];
      if (g && g.label === t && g.vals.length < 3) g.vals.push(v); else groups.push({ label: t, vals: [v] });
    });
    var n = 0;
    groups.forEach(function (g) {
      if (g.vals.length > 1) { n++; inputs.push(['Entry ' + n, g.vals[0] + ' h ' + g.vals[1] + ' min', g.label]); }
      else if (g.label && !seen[g.label]) { seen[g.label] = 1; inputs.push([g.label, g.vals[0]]); }
    });
    var res = rootEl.querySelector('[data-result]'), lines = cleanLines(res ? res.innerText : ''), pairs = [], notes = [];
    for (var i = 0; i < lines.length; i++) {
      if (i + 1 < lines.length && !VAL.test(lines[i]) && VAL.test(lines[i + 1])) { pairs.push([lines[i], lines[i + 1]]); i++; }
      else notes.push(lines[i]);
    }
    return { kind: 'tool', title: toolName(), tool: toolName(), headline: pairs[0] || null, results: pairs.slice(1), inputs: inputs, notes: notes };
  }
  function buildReport(cur) { return cur.c.state && cur.c.state.days && cur.c.calc ? timecardReport(cur.c) : genericReport(cur.rootEl); }

  var DISCLAIMER = 'Estimates for planning, not payroll, tax or legal advice. Check your state’s rules.';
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
        ['Hourly rate', { v: t.rate, f: 'money' }], [{ v: 'Estimated gross pay', f: 'b' }, { v: t.gross, f: 'bmoney' }]);
    } else {
      if (r.headline) rows.push([{ v: r.headline[0], f: 'b' }, (function (c) { if (c && c.v != null) c.f = c.f === 'money' ? 'bmoney' : 'bnum'; return c; })(asCell(r.headline[1]))]);
      r.results.forEach(function (p) { rows.push([p[0], asCell(p[1])]); });
      if (r.inputs.length) { rows.push([], [{ v: 'Your inputs', f: 'b' }]); r.inputs.forEach(function (p) { rows.push([p[0], asCell(p[1])].concat(p[2] ? [p[2]] : [])); }); }
    }
    var notes = r.notes.filter(Boolean);
    if (notes.length) { rows.push([], [{ v: 'Notes', f: 'b' }]); notes.forEach(function (n) { rows.push([n]); }); }
    rows.push([], [DISCLAIMER], ['Made with TimeAndWage.com']);
    return rows;
  }
  function plain(v) { if (v && typeof v === 'object') return v.f === 'money' || v.f === 'bmoney' || v.f === 'num' || v.f === 'bnum' ? (+v.v).toFixed(2) : v.v; return v == null ? '' : v; }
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
    var old = document.getElementById('tw-print'); if (old) old.remove();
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
    if (act === 'print') doPrint();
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
