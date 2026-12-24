/* Build the TimeAndWage static site from the design files. */
const fs = require('fs'), path = require('path');
const TW = require('./app.js');
const nav = require('./nav.js');
global.DCLogic = TW.DCLogic;
const SRC = path.join(__dirname, '../design/'), OUT = path.join(__dirname, '../site/'), SITE = 'https://timeandwage.com';
const TODAY = '2026-12-17';

const GUIDE = '/guides/how-to-calculate-hours-worked/';
const PAGES = [
  { f: 'Main.dc.html', url: '/', key: 'time-card', name: 'Time Card Calculator', crumb: null, type: 'tool',
    title: 'Time Card Calculator: Free Timesheet With Overtime | TimeAndWage',
    desc: 'Free time card calculator: enter clock-in and clock-out times, lunch breaks and overnight shifts. Get weekly or biweekly totals, overtime and gross pay, then export to CSV or Excel.' },
  { f: 'Hours.dc.html', url: '/hours-and-minutes-calculator/', key: 'hours-minutes', name: 'Hours and Minutes Calculator', type: 'tool',
    title: 'Hours and Minutes Calculator: Add and Subtract Time | TimeAndWage',
    desc: 'Add and subtract hours and minutes, or find the time between two clock times. Totals keep counting past 24 hours and show as h:mm, decimal hours and minutes.' },
  { f: 'Decimal.dc.html', url: '/hours-to-decimal-calculator/', key: 'hours-decimal', name: 'Hours to Decimal Calculator', type: 'tool',
    title: 'Hours to Decimal Calculator (and Decimal to Hours) | TimeAndWage',
    desc: 'Convert hours and minutes to decimal hours for payroll, or decimal hours back to h:mm. Includes a 1–60 minute chart, the Excel formula and a pay-stub check.' },
  { f: 'Overtime.dc.html', url: '/overtime-calculator/', key: 'overtime', name: 'Overtime Calculator', type: 'tool',
    title: 'Overtime Calculator: Time and a Half and Double Time | TimeAndWage',
    desc: 'Calculate overtime pay at 1.5× or 2×, and include bonuses and shift differentials in the weighted regular rate that federal overtime rules require.' },
  { f: 'NoTaxOvertime.dc.html', url: '/no-tax-on-overtime-calculator/', key: 'no-tax-overtime', name: 'No Tax on Overtime Calculator', type: 'tool',
    title: 'No Tax on Overtime Calculator: 2025–2028 Deduction | TimeAndWage',
    desc: 'Estimate the federal overtime deduction: only the half-time premium counts, capped at $12,500 ($25,000 joint) and reduced above $150,000 MAGI. See your real tax saving.' },
  { f: 'Pto.dc.html', url: '/pto-calculator/', key: 'pto', name: 'PTO Calculator', type: 'tool',
    title: 'PTO Calculator: Accrual per Hour, Pay Period and Payout | TimeAndWage',
    desc: 'Calculate PTO accrual per hour worked, per pay period or per year. Project your balance with an accrual cap and estimate the payout value of unused PTO.' },
  { f: 'Guide.dc.html', url: GUIDE, key: 'guide-hours', name: 'How to Calculate Hours Worked', type: 'article', parent: ['Guides', '/guides/'], img: 'how-to-calculate-hours-worked',
    title: 'How to Calculate Hours Worked: Breaks, Overnight and Excel | TimeAndWage',
    desc: 'Subtract clock-in from clock-out, remove unpaid breaks and divide minutes by 60. Worked examples, overnight shifts, which breaks are paid, and the Excel formula.' },
  { f: 'HoursFromNow.dc.html', url: '/hours-from-now/', key: 'hours-from-now', name: 'Hours From Now Calculator', type: 'tool', date: '2026-12-21',
    title: 'Hours From Now Calculator: What Time Will It Be? | TimeAndWage',
    desc: 'Add hours and minutes to the current time or any start time and see the clock time, date and weekday. Count hours ago, and add a break to see when a shift ends.' },
  { f: 'HoursFromNow8.dc.html', url: '/hours-from-now/8-hours/', key: 'hours-from-now-8', name: '8 Hours From Now', type: 'tool', parent: ['Hours from now', '/hours-from-now/'], date: '2026-12-21',
    title: '8 Hours From Now: What Time Will It Be in 8 Hours? | TimeAndWage',
    desc: 'The exact time 8 hours from now, plus a table for every start hour, 8-hour shift end times with lunch, and the time 8 hours ago.' },
  { f: 'HoursFromNow72.dc.html', url: '/hours-from-now/72-hours/', key: 'hours-from-now-72', name: '72 Hours From Now', type: 'tool', parent: ['Hours from now', '/hours-from-now/'], date: '2026-12-21',
    title: '72 Hours From Now: Date and Time in 3 Days | TimeAndWage',
    desc: '72 hours from now is exactly 3 days later at the same clock time. See the live date, every weekday, 72 hours vs 3 business days, and 72 work hours of overtime.' },
  { f: 'WeeksInYear.dc.html', url: '/guides/how-many-weeks-in-a-year/', key: 'guide-weeks', name: 'How Many Weeks Are in a Year?', type: 'article', parent: ['Guides', '/guides/'], img: 'how-many-weeks-in-a-year', date: '2026-12-21',
    title: 'How Many Weeks in a Year? 2027 Weeks, Work Weeks and Paychecks | TimeAndWage',
    desc: 'A year has 52 weeks and 1 day; a leap year has 52 weeks and 2 days. See weeks for 2024–2030, 53-week years, work weeks after holidays and 53 Friday paydays in 2027.' },
  { f: 'GuidesHub.dc.html', url: '/guides/', key: 'guides', name: 'Guides', type: 'hub', img: 'guides', date: '2026-12-21',
    title: 'Hours and Pay Guides: Part-Time, Overtime, Work Weeks | TimeAndWage',
    desc: 'Guides to U.S. hours and pay: how to calculate hours worked, part-time hours, exempt vs non-exempt status and weeks in a year, each with the math and official sources.' },
  { f: 'PartTime.dc.html', url: '/guides/how-many-hours-is-part-time/', key: 'guide-part-time', name: 'How Many Hours Is Part-Time?', type: 'article', parent: ['Guides', '/guides/'], img: 'how-many-hours-is-part-time', date: '2026-12-21',
    title: 'How Many Hours Is Part-Time? ACA 30 Hours vs BLS 35 Hours | TimeAndWage',
    desc: 'No federal law sets part-time hours. See the ACA 30-hour and 130-hour rule, the BLS 35-hour line, common schedules, overtime, benefits and yearly pay for part-time work.' },
  { f: 'Exempt.dc.html', url: '/guides/exempt-vs-non-exempt/', key: 'guide-exempt', name: 'Exempt vs Non-Exempt: What It Means for Your Pay', type: 'article', parent: ['Guides', '/guides/'], img: 'exempt-vs-non-exempt', date: '2026-12-21',
    title: 'Exempt vs Non-Exempt Employees: 2026 Rules and the $684 Test | TimeAndWage',
    desc: 'Non-exempt workers earn overtime after 40 hours; exempt workers do not. Learn the salary basis, $684-a-week salary level and duties tests, exemption types and salaried overtime math.' },
  { f: 'OvertimeGuide.dc.html', url: '/guides/how-to-calculate-overtime-pay/', key: 'guide-overtime', name: 'How to Calculate Overtime Pay: Time and a Half Formula and Examples', type: 'article', parent: ['Guides', '/guides/'], img: 'how-to-calculate-overtime-pay', date: '2026-12-25',
    title: 'How to Calculate Overtime Pay: Time and a Half Formula + Examples | TimeAndWage',
    desc: 'Overtime pay = regular rate × 1.5 × hours over 40. See a time-and-a-half table and worked examples for bonuses, shift differentials, two pay rates, biweekly pay, double time and taxes.' },
  { f: 'About.dc.html', url: '/about/', key: 'about', name: 'About', type: 'about',
    title: 'About TimeAndWage and Founder Afzaal Zafar',
    desc: 'TimeAndWage is a free site of U.S. wage and hour calculators built and tested by Afzaal Zafar, with every rule linked to its official source.' },
  { f: 'Methodology.dc.html', url: '/methodology/', key: 'methodology', name: 'Methodology', type: 'page',
    title: 'How Our Calculators Work: Sources and Testing | TimeAndWage',
    desc: 'The official sources, tests and rounding rules behind every TimeAndWage calculator, and how we correct mistakes.' },
  { f: 'Contact.dc.html', url: '/contact/', key: 'contact', name: 'Contact', type: 'contact',
    title: 'Contact TimeAndWage',
    desc: 'Report a calculation error, suggest a new calculator or send a privacy request to TimeAndWage.' },
  { f: 'Privacy.dc.html', url: '/privacy-policy/', key: 'privacy', name: 'Privacy Policy', type: 'page',
    title: 'Privacy Policy | TimeAndWage',
    desc: 'What TimeAndWage collects, how advertising cookies work, and the choices you have.' },
  { f: 'Terms.dc.html', url: '/terms/', key: 'terms', name: 'Terms of Use', type: 'page',
    title: 'Terms of Use | TimeAndWage',
    desc: 'The rules for using TimeAndWage calculators and content.' }
];

const LINKS = {
  'Time card': '/', 'Hours': '/hours-and-minutes-calculator/', 'Overtime': '/overtime-calculator/', 'PTO': '/pto-calculator/',
  'Guides': '/guides/', 'Start my time card': '/#calc', 'Time card calculator': '/', 'Hours & minutes calculator': '/hours-and-minutes-calculator/',
  'Hours to decimal': '/hours-to-decimal-calculator/', 'Overtime calculator': '/overtime-calculator/', 'No tax on overtime': '/no-tax-on-overtime-calculator/',
  'PTO calculator': '/pto-calculator/', 'About': '/about/', 'Methodology': '/methodology/', 'Contact': '/contact/', 'Privacy': '/privacy-policy/',
  'Terms': '/terms/', 'How our calculators work': '/methodology/', 'About the author': '/about/#founder', 'Contact Afzaal': '/contact/',
  'Read the hours worked guide': GUIDE, 'Open the time card calculator': '/', 'TimeAndWage': '/'
};
const SOURCES = {
  'U.S. Department of Labor': 'https://www.dol.gov/agencies/whd/overtime',
  'U.S. DOL, FLSA section 7': 'https://www.dol.gov/agencies/whd/overtime',
  '29 CFR Part 778': 'https://www.ecfr.gov/current/title-29/subtitle-B/chapter-V/subchapter-B/part-778',
  'U.S. DOL, 29 CFR 785.48': 'https://www.ecfr.gov/current/title-29/subtitle-B/chapter-V/subchapter-B/part-785/subpart-C/subject-group-ECFR4c9b0c4b4c2b4f0/section-785.48',
  'California Labor Code § 510': 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=510',
  'Cal. Labor Code § 227.3': 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=227.3',
  'U.S. DOL': 'https://www.dol.gov/general/topic/workhours/vacation_leave',
  'IRS: What to know about the No Tax on Overtime deduction': 'https://www.irs.gov/newsroom/what-to-know-about-the-no-tax-on-overtime-deduction',
  'IRS Fact Sheet FS-2026-01': 'https://www.irs.gov/newsroom/questions-and-answers-about-the-new-deduction-for-qualified-overtime-compensation'
};
SOURCES['U.S. DOL, 29 CFR 785.48'] = 'https://www.ecfr.gov/current/title-29/section-785.48';

const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
function findCloseTag(str, tag, from) {
  const re = new RegExp('<(/?)' + tag + '\\b', 'g'); re.lastIndex = from; let d = 1, m;
  while ((m = re.exec(str))) { if (m[1]) { if (!--d) return m.index; } else d++; }
  return -1;
}
function regionBounds(body) {
  const i = body.indexOf('data-app');
  const start = body.lastIndexOf('<', i), tag = /^<([a-z0-9-]+)/.exec(body.slice(start))[1];
  const gt = body.indexOf('>', i), close = findCloseTag(body, tag, gt + 1);
  return [start, close + tag.length + 3];
}

function editMain(body, js) {
  body = body.replace('<div class="up d2" style="display:flex;flex-wrap:wrap;gap:20px;align-items:stretch;background:#fff;border-radius:26px', '<div data-app class="up d2" style="display:flex;flex-wrap:wrap;gap:20px;align-items:stretch;background:#fff;border-radius:26px');
  body = body.replace(/<button type="button" class="lift"[^>]*>(?:(?!<\/button>).)*?Split shift<\/button>\n?/s, '');
  body = body.replace(/<button type="button" class="lift"[^>]*>(?:(?!<\/button>).)*?Import CSV \/ Excel<\/button>\n?/s, '');
  body = body.replace('>Total this week<', '>{{periodLabel}}<');
  body = body.replace('<div style="margin-top:16px;overflow-x:auto">',
    '<sc-if value="{{isCustom}}" hint-placeholder-val="{{ false }}"><div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:14px;padding:14px;border:1px solid #E6EAF3;border-radius:12px;background:#F6F8FC">' +
    '<label style="flex:1 1 200px"><span class="lbl">Daily overtime after (hours, 0 = none)</span><input class="f num" type="number" min="0" step="0.5" value="{{dly}}" onChange="{{setDly}}"></label>' +
    '<label style="flex:1 1 200px"><span class="lbl">Weekly overtime after (hours)</span><input class="f num" type="number" min="0" step="0.5" value="{{wkly}}" onChange="{{setWkly}}"></label></div></sc-if>\n<div style="margin-top:16px;overflow-x:auto">');
  body = body.replace('Overnight and split shifts', 'Overnight shifts').replace('Work 10 PM to 6 AM, or two shifts in one day. The hours still add up correctly.', 'Work 10 PM to 6 AM and the hours still add up correctly, counted as the next day.');
  body = body.replace('A clean timesheet with signature lines for your manager, plus spreadsheet files for payroll.', 'A clean printable timesheet for your manager, plus CSV and Excel files for payroll.');
  body = body.replace(/<aside aria-label="Results"/, '<aside data-result aria-label="Results"');
  const acts = { PDF: 'print', CSV: 'csv', Excel: 'xlsx', Print: 'print', Share: 'share', Save: 'save' };
  body = body.replace(/<button type="button" style="cursor:pointer;height:44px;border-radius:12px;([^"]*)">(PDF|CSV|Excel|Print|Share|Save)<\/button>/g,
    (m, st, l) => '<button type="button" data-act="' + (l === 'PDF' ? 'pdf' : acts[l]) + '" style="cursor:pointer;height:44px;border-radius:12px;' + st + '">' + l + '</button>');
  // FAQ: static <details>
  const fi = body.indexOf('<sc-for list="{{faqs}}"'), fe = findCloseTag(body, 'sc-for', body.indexOf('>', fi) + 1);
  body = body.slice(0, fi) + '{{{faqHtml}}}' + body.slice(fe + 9);
  js = js.replace("rule: 'federal', period: 'weekly', round: 0, rate: '22', faq: 0, lunch: 30,", "rule: 'federal', period: 'weekly', round: 0, rate: '22', lunch: 30, dly: '8', wkly: '40',");
  js = js.replace(/  calc\(\) \{[\s\S]*?\n  \}\n  hm\(m\)/, `  num(v) { const n = parseFloat(v); return isFinite(n) ? n : 0; }
  setPeriod(p) {
    const s = this.state; let days = s.days.slice(0, 7);
    if (p === 'biweekly') days = days.concat(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((n) => ({ name: n + ' 2', in: '', out: '', brk: '' })));
    this.setState({ period: p, days });
  }
  calc() {
    const s = this.state, ms = s.days.map((d) => this.mins(d));
    const total = ms.reduce((a, b) => a + b, 0) / 60;
    let reg = 0, ot = 0, dt = 0;
    for (let w = 0; w < ms.length; w += 7) {
      const wk = ms.slice(w, w + 7); let r = 0, o = 0, d2 = 0;
      if (s.rule === 'california') {
        wk.forEach((m, i) => { const h = m / 60, seventh = i === 6 && wk.slice(0, 6).every((x) => x > 0);
          if (seventh) { d2 += Math.max(0, h - 8); o += Math.min(h, 8); }
          else { d2 += Math.max(0, h - 12); o += Math.max(0, Math.min(h, 12) - 8); r += Math.min(h, 8); } });
        if (r > 40) { o += r - 40; r = 40; }
      } else if (s.rule === 'custom') {
        const D = this.num(s.dly), W = this.num(s.wkly) || 40;
        wk.forEach((m) => { const h = m / 60; if (D > 0) { o += Math.max(0, h - D); r += Math.min(h, D); } else r += h; });
        if (r > W) { o += r - W; r = W; }
      } else { const h = wk.reduce((a, b) => a + b, 0) / 60; r = Math.min(h, 40); o = Math.max(0, h - 40); }
      reg += r; ot += o; dt += d2;
    }
    const rate = +s.rate || 0;
    return { ms, total, reg, ot, dt, gross: reg * rate + ot * rate * 1.5 + dt * rate * 2 };
  }
  exportRows() {
    const s = this.state, c = this.calc(), r2 = (n) => Math.round(n * 100) / 100;
    const rows = [['TimeAndWage time card', '', '', '', '', ''], ['Day', 'Clock in', 'Clock out', 'Unpaid break (min)', 'Worked (h:mm)', 'Worked (decimal)']];
    s.days.forEach((d, i) => rows.push([d.name, d.in, d.out, d.brk === '' ? '' : +d.brk, c.ms[i] ? this.hm(c.ms[i]) : '', r2(c.ms[i] / 60)]));
    rows.push([], ['Total hours', '', '', '', this.hm(c.total * 60), r2(c.total)], ['Regular hours', '', '', '', '', r2(c.reg)], ['Overtime hours (1.5×)', '', '', '', '', r2(c.ot)],
      ['Double-time hours (2×)', '', '', '', '', r2(c.dt)], ['Hourly rate', '', '', '', '', +s.rate || 0], ['Estimated gross pay', '', '', '', '', r2(c.gross)],
      ['Overtime rule', s.rule], ['Results are estimates, not payroll or legal advice.']);
    return rows;
  }
  hm(m)`);
  js = js.replace(/const regL = Math\.min\(c\.reg, 40\) \/ 40 \* C, otL = Math\.min\(c\.ot \+ c\.dt, 40\) \/ 40 \* C;/,
    'const cap = 40 * Math.ceil(s.days.length / 7), regL = Math.min(c.reg, cap) / cap * C, otL = Math.min(c.ot + c.dt, cap) / cap * C;');
  js = js.replace("pick: () => this.setState({ period: p[0] }) }))", "pick: () => this.setPeriod(p[0]) }))");
  js = js.replace("ruleNote: s.rule === 'california' ? 'California: overtime after 8 h a day, double time after 12 h a day, then over 40 h a week.' : 'Federal FLSA: 1.5× pay for hours over 40 in the workweek.',",
    "ruleNote: s.rule === 'california' ? 'California: 1.5× after 8 h a day and 40 h a week, 2× after 12 h a day, plus seventh-day rules.' : s.rule === 'custom' ? 'Custom: 1.5× after ' + (this.num(s.dly) ? this.num(s.dly) + ' h a day and ' : '') + (this.num(s.wkly) || 40) + ' h a week.' : 'Federal FLSA: 1.5× pay for hours over 40 in each workweek.',\n      isCustom: s.rule === 'custom', dly: s.dly, wkly: s.wkly, setDly: (e) => this.setState({ dly: e.target.value }), setWkly: (e) => this.setState({ wkly: e.target.value }),\n      periodLabel: s.period === 'weekly' ? 'Total this week' : 'Total for 2 weeks',");
  js = js.replace("{ t: 'Federal, California and custom overtime', d: 'Daily and weekly thresholds, double time and your own multipliers.'", "{ t: 'Federal, California and custom overtime', d: 'Daily and weekly thresholds, double time and the California seventh-day rule.'");
  js = js.replace("{ t: 'Weekly and biweekly', d: 'A 14-day card with overtime split correctly by workweek.'", "{ t: 'Weekly and biweekly', d: 'A 14-day card with overtime counted separately for each workweek.'");
  return [body, js];
}

function postLinks(html) {
  // remove pages that do not exist yet
  html = html.replace(/<a href="#" style="color:#AEB8D6;text-decoration:none">Paycheck<\/a>/g, '');
  html = html.replace(/<a href="#" class="lift"([^>]*)>((?:(?!<\/a>).)*?)Hourly paycheck((?:(?!<\/a>).)*?)<\/a>/gs, (m, a, b, c) => '<a href="/hours-from-now/" class="lift"' + a + '>' + b + 'Hours from now' + c.replace('Take-home pay', 'What time it will be') + '</a>');
  html = html.replace(/Read the (time card|overtime|overtime tax|PTO) guide/g, (m, k) => k === 'time card' ? 'Read the hours worked guide' : 'How our calculators work');
  const keys = Object.keys(LINKS).sort((a, b) => b.length - a.length);
  html = html.replace(/<a href="#"([^>]*)>([\s\S]*?)<\/a>/g, (m, attrs, inner) => {
    const t = strip(inner);
    let url = null;
    if (/<img/.test(inner) && !t) url = '/';
    else for (const k of keys) if (t === k || t.startsWith(k + ' ') || (t.startsWith(k) && /^[A-Z]/.test(t.slice(k.length)))) { url = LINKS[k]; break; }
    if (!url && /<img[^>]+mark-white/.test(inner)) url = '/';
    return url ? '<a href="' + url + '"' + attrs + '>' + inner + '</a>' : m;
  });
  html = html.replace(/(<p style="margin:0 0 18px;font-size:13px;color:#AEB8D6">)Home /g, '$1<a href="/" style="color:inherit;text-decoration:none">Home</a> ');
  for (const [name, url] of Object.entries(SOURCES)) {
    const e = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    html = html.replace(new RegExp('(<p style="margin:0;font-weight:700;font-size:14px">)' + e + '</p>', 'g'), '$1<a href="' + url + '" rel="noopener" target="_blank" style="color:inherit">' + name + '</a></p>');
  }
  html = html.replace(/<strong>U\.S\. Department of Labor<\/strong>, 29 CFR Part 785, Hours Worked/, '<strong>U.S. Department of Labor</strong>, <a href="https://www.ecfr.gov/current/title-29/subtitle-B/chapter-V/subchapter-B/part-785" rel="noopener" target="_blank">29 CFR Part 785, Hours Worked</a>');
  html = html.replace(/<strong>U\.S\. Department of Labor<\/strong>, Fair Labor Standards Act, section 7 \(overtime\)/, '<strong>U.S. Department of Labor</strong>, <a href="https://www.dol.gov/agencies/whd/overtime" rel="noopener" target="_blank">Fair Labor Standards Act, section 7 (overtime)</a>');
  html = html.replace(/<strong>U\.S\. Department of Labor<\/strong>, Fact Sheet #22: Hours Worked Under the FLSA/, '<strong>U.S. Department of Labor</strong>, <a href="https://www.dol.gov/agencies/whd/fact-sheets/22-flsa-hours-worked" rel="noopener" target="_blank">Fact Sheet #22: Hours Worked Under the FLSA</a>');
  html = html.replace("by visiting Google's Ads Settings", 'by visiting <a href="https://adssettings.google.com" rel="noopener" target="_blank">Google\'s Ads Settings</a>');
  html = html.replace('for personalized advertising at aboutads.info.', 'for personalized advertising at <a href="https://www.aboutads.info/choices" rel="noopener" target="_blank">aboutads.info</a>.');
  html = html.replace(/use the contact page/g, 'use the <a href="/contact/">contact page</a>').replace(/through the contact page/g, 'through the <a href="/contact/">contact page</a>');
  html = html.replace('See the privacy policy for how', 'See the <a href="/privacy-policy/">privacy policy</a> for how').replace('See the privacy policy.', 'See the <a href="/privacy-policy/">privacy policy</a>.');
  return html;
}

function postAssets(html) {
  html = html.replace(/\/_blob\/72ca438a1f2661793a6aa5e2c5f2c34f/g, '/assets/img/afzaal-zafar.webp');
  html = html.replace(/\/_blob\/2876f91ab95a16e9c5be9e93f754b2b8/g, '/assets/img/logo-mark-white.png');
  html = html.replace(/<div aria-label="Advertisement"[^>]*><span[^>]*>Advertisement<\/span><\/div>/g, '');
  html = html.replace(/<img src="\/assets\/img\/logo-mark-white\.png" alt=""/g, '<img src="/assets/img/logo-mark-white.png" alt="TimeAndWage logo"');
  html = html.replace(/<img src="\/assets\/img\/afzaal-zafar\.webp"([^>]*?)>/g, (m, a) => /width=/.test(a) ? m : '<img src="/assets/img/afzaal-zafar.webp" width="440" height="440"' + a + '>');
  return html;
}

function toolActs(html) {
  const acts = { 'Copy result': 'copy', 'Copy': 'copy', 'Copy estimate': 'copy', 'PDF': 'print', 'Print': 'print', 'Share': 'share' };
  html = html.replace(/<button type="button" style="flex:1 1 0;cursor:pointer;height:42px;([^"]*)">(Copy result|Copy estimate|Copy|PDF|Print|Share)<\/button>/g,
    (m, st, l) => '<button type="button" data-act="' + (l === 'PDF' || l === 'Print' ? 'pdf' : acts[l]) + '" style="flex:1 1 0;cursor:pointer;height:42px;' + st + '">' + (l === 'Print' ? 'PDF' : l) + '</button>');
  // second row: spreadsheet files and save, after the Share button
  const sec = 'flex:1 1 0;cursor:pointer;height:34px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#C9D4F2;font:600 12.5px Geist,sans-serif';
  if (!/data-act="csv"/.test(html)) html = html.replace(/(<button type="button" data-act="share"[^>]*>Share<\/button>)/,
    '$1<div style="flex:1 1 100%;display:flex;gap:8px">' +
    '<button type="button" data-act="csv" title="Download a CSV file" style="' + sec + '">CSV</button>' +
    '<button type="button" data-act="xlsx" title="Download an Excel file" style="' + sec + '">Excel</button>' +
    '<button type="button" data-act="print" title="Print this result" style="' + sec + '">Print</button>' +
    '<button type="button" data-act="save" title="Keep these numbers on this device" style="' + sec + '">Save</button></div>');
  return html;
}

function schema(p, faqs) {
  const org = { '@type': 'Organization', '@id': SITE + '/#org', name: 'TimeAndWage', url: SITE + '/', logo: SITE + '/android-chrome-512x512.png', founder: { '@id': SITE + '/about/#afzaal' } };
  const person = { '@type': 'Person', '@id': SITE + '/about/#afzaal', name: 'Afzaal Zafar', url: SITE + '/about/', image: SITE + '/assets/img/afzaal-zafar.webp', jobTitle: 'Founder and editor', sameAs: ['https://www.linkedin.com/in/afzaalzafar/'], knowsAbout: ['Semantic SEO', 'AI search optimization', 'AI automation', 'Wage and hour calculations'], worksFor: { '@id': SITE + '/#org' } };
  const site = { '@type': 'WebSite', '@id': SITE + '/#website', name: 'TimeAndWage', url: SITE + '/', publisher: { '@id': SITE + '/#org' } };
  const g = [org, site];
  const url = SITE + p.url;
  const crumbs = [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }];
  if (p.url !== '/') {
    if (p.parent) crumbs.push({ '@type': 'ListItem', position: 2, name: p.parent[0], item: SITE + p.parent[1] });
    crumbs.push({ '@type': 'ListItem', position: crumbs.length + 1, name: p.name, item: url });
    g.push({ '@type': 'BreadcrumbList', itemListElement: crumbs });
  }
  if (p.type === 'tool') {
    g.push({ '@type': 'WebApplication', name: p.name, url, description: p.desc, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, author: { '@id': SITE + '/about/#afzaal' }, publisher: { '@id': SITE + '/#org' } });
    g.push(person);
  }
  if (p.type === 'article') {
    g.push({ '@type': 'Article', headline: p.name, description: p.desc, url, mainEntityOfPage: url, datePublished: p.date || TODAY, dateModified: p.date || TODAY, image: { '@type': 'ImageObject', url: SITE + '/assets/img/guides/' + p.img + '.png', width: 1200, height: 630 },
      author: { '@id': SITE + '/about/#afzaal' }, publisher: { '@id': SITE + '/#org' } });
    g.push(person);
  }
  if (p.type === 'about') g.push({ '@type': 'AboutPage', url, mainEntity: { '@id': SITE + '/#org' } }, Object.assign({}, person, { description: 'Semantic SEO expert working in SEO, AI search optimization, AI automation and AI tools. Builds and tests the calculators on TimeAndWage.' }));
  if (p.type === 'hub') g.push({ '@type': 'CollectionPage', name: p.name, url, description: p.desc, isPartOf: { '@id': SITE + '/#website' }, mainEntity: { '@type': 'ItemList', itemListElement: PAGES.filter((x) => x.type === 'article').map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + x.url, name: x.name })) } });
  if (p.type === 'contact') g.push({ '@type': 'ContactPage', url, mainEntity: { '@id': SITE + '/#org' } });
  if (faqs && faqs.length) g.push({ '@type': 'FAQPage', mainEntity: faqs.map((q) => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c');
}

const CSS_HREF = '/assets/site.css?v=6', JS_HREF = '/assets/app.js?v=6';
let siteCss = null;

const OGI = (p) => p.img ? SITE + '/assets/img/guides/' + p.img + '.png' : SITE + '/og-image.png';
function head(p, ld) {
  const url = SITE + p.url;
  return `<!doctype html>
<html lang="en-US">
<head>
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-KZC6XT4X"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${p.desc.replace(/"/g, '&quot;')}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="author" content="Afzaal Zafar">
<meta name="theme-color" content="#041C5F">
<meta property="og:type" content="${p.type === 'article' ? 'article' : 'website'}">${p.type === 'article' ? `\n<meta property="article:published_time" content="${p.date || TODAY}">\n<meta property="article:author" content="${SITE}/about/">` : ''}
<meta property="og:site_name" content="TimeAndWage">
<meta property="og:title" content="${p.title.replace(/ \| TimeAndWage$/, '').replace(/"/g, '&quot;')}">
<meta property="og:description" content="${p.desc.replace(/"/g, '&quot;')}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${OGI(p)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/png">
<meta property="og:image:alt" content="${p.img ? p.name.replace(/"/g, '&quot;') : 'TimeAndWage: free time card, overtime and paycheck calculators'}">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${p.title.replace(/ \| TimeAndWage$/, '').replace(/"/g, '&quot;')}">
<meta name="twitter:description" content="${p.desc.replace(/"/g, '&quot;')}">
<meta name="twitter:image" content="${OGI(p)}">
<meta name="twitter:image:alt" content="${p.img ? p.name.replace(/"/g, '&quot;') : 'TimeAndWage: free time card, overtime and paycheck calculators'}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/Geist-Variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${CSS_HREF}">
<script type="application/ld+json">${ld}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
`;
}

const sitemap = [], lastmod = {};
for (const p of PAGES) {
  const raw = fs.readFileSync(SRC + p.f, 'utf8');
  if (!siteCss && p.f === 'Hours.dc.html') siteCss = /<style>([\s\S]*?)<\/style>/.exec(raw)[1];
  let body = raw.slice(raw.indexOf('</helmet>') + 9, raw.indexOf('</x-dc>'));
  let js = /data-dc-script[^>]*>\s*([\s\S]*?)<\/script>/.exec(raw)[1];
  if (p.f === 'Main.dc.html') [body, js] = editMain(body, js);
  else if (body.includes('<section id="calc"')) body = body.replace('<section id="calc"', '<section id="calc" data-app');
  body = body.replace('Workers on Reddit report this one again and again.', 'Workers ask about this one again and again.');
  if (p.f === 'Hours.dc.html') js = js.replace("excel: '=TIME(' + Math.floor(Math.abs(t) / 60) + ',' + Math.round(Math.abs(t) % 60) + ',0)'", "excel: '=' + Math.floor(Math.abs(t) / 60) + '/24+' + Math.round(Math.abs(t) % 60) + '/1440'");
  if (p.type === 'tool') body = body.replace('<div style="flex:1 1 340px;background:#041C5F', '<div data-result style="flex:1 1 340px;background:#041C5F');
  // instantiate component for prerender
  const Component = new Function('DCLogic', js + '\nreturn Component;')(TW.DCLogic);
  const comp = new Component({});
  TW.settle(comp);
  const vals = comp.renderVals();
  let faqs = [];
  if (vals.faqs) {
    faqs = vals.faqs.map((q) => [q.q, q.a]);
    vals.faqHtml = vals.faqs.map((q, i) => '<details ' + (i === 0 ? 'open ' : '') + 'style="border-top:' + (i === 0 ? '0' : '1px solid #EEF1F8') + '"><summary style="display:flex;justify-content:space-between;align-items:center;gap:16px;padding:20px 22px;font:600 16px Geist,sans-serif;color:#041C5F">' + q.q + '<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5A6478" stroke-width="2" aria-hidden="true" style="flex:none"><path d="m6 9 6 6 6-6"></path></svg></summary><p class="ans" style="margin:0;padding:0 22px 20px;font-size:15px;line-height:1.65;color:#475569">' + q.a + '</p></details>').join('');
  } else {
    const re = /<summary[^>]*>([\s\S]*?)<svg[\s\S]*?<\/summary><p class="ans"[^>]*>([\s\S]*?)<\/p><\/details>/g; let m;
    while ((m = re.exec(body))) faqs.push([strip(m[1]), strip(m[2])]);
  }
  let tpl = '';
  if (body.includes('data-app')) { const [a, b] = regionBounds(body); tpl = body.slice(a, b); }
  let html = TW.render(body, Object.assign(Object.create(null), vals), null);
  html = postAssets(postLinks(html));
  if (p.type === 'tool') html = toolActs(html);
  html = html.replace(/(<header[\s\S]*?)<nav[\s\S]*?<\/nav>/, (m, a) => a + nav(p));
  html = html.replace('<main ', '<main id="main" ').replace(/<main id="main" id="calc"/, '<main id="main"');
  if (!/id="main"/.test(html)) html = html.replace('</header>', '</header>\n<div id="main"></div>');
  if (p.f === 'Main.dc.html') html = html.replace('<div data-app', '<div id="calc" data-app');
  if (p.f === 'Privacy.dc.html') html = html.replace('If you send a message, we receive your name, email and message.', 'If you send a message through the contact form, we receive your name, email and message. The form is delivered to our inbox by FormSubmit (formsubmit.co), an email delivery service.');
  if (p.f === 'Contact.dc.html') {
    html = html.replace('<form class="card rv" onsubmit="return false"', '<form class="card rv" data-contact="hello@timeandwage.com" novalidate');
    html = html.replace('<label style="display:block"><span class="lbl">Topic</span>', '<input type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0"><label style="display:block"><span class="lbl">Topic</span>');
    html = html.replace('<input class="f" type="text" placeholder="Jordan Lee">', '<input class="f" type="text" name="name" autocomplete="name" required maxlength="100" placeholder="Jordan Lee">');
    html = html.replace('<input class="f" type="email" placeholder="you@example.com">', '<input class="f" type="email" name="email" autocomplete="email" required maxlength="200" placeholder="you@example.com">');
    html = html.replace('<select class="f">', '<select class="f" name="topic">').replace('<textarea class="f"', '<textarea class="f" name="message" required');
    html = html.replace('We use your email only to reply.', 'Your message goes straight to our inbox. We use your email only to reply.');
    html = html.replace('hello@timeandwage.com</p>', '<a href="mailto:hello@timeandwage.com">hello@timeandwage.com</a></p>');
  }
  html = html.replace('<a href="/hours-to-decimal-calculator/" style="color:#AEB8D6">Hours to decimal</a></div>', '<a href="/hours-to-decimal-calculator/" style="color:#AEB8D6">Hours to decimal</a><a href="/hours-from-now/" style="color:#AEB8D6">Hours from now</a></div>\n<div style="display:flex;flex-direction:column;gap:8px"><span style="color:#fff;font-weight:600">Guides</span><a href="/guides/how-to-calculate-hours-worked/" style="color:#AEB8D6">Hours worked</a><a href="/guides/how-many-weeks-in-a-year/" style="color:#AEB8D6">Weeks in a year</a><a href="/guides/how-many-hours-is-part-time/" style="color:#AEB8D6">Part-time hours</a><a href="/guides/exempt-vs-non-exempt/" style="color:#AEB8D6">Exempt vs non-exempt</a><a href="/guides/how-to-calculate-overtime-pay/" style="color:#AEB8D6">Overtime pay</a><a href="/guides/" style="color:#fff">All guides</a></div>');
  if (p.type === 'article' && p.img && !html.includes('/assets/img/guides/')) html = html.replace(/(<article class="prose"[^>]*>)/, '$1<figure style="margin:0 0 30px"><img src="/assets/img/guides/' + p.img + '.webp" alt="' + p.name + '" width="1200" height="630" style="display:block;width:100%;height:auto;border-radius:20px;border:1px solid #E1E6F0"></figure>');
  if (p.type === 'article') html = html.replace(/(<span style="color:#7088C4">\/<\/span>) Guides \/ /, '$1 <a href="/guides/" style="color:inherit;text-decoration:none">Guides</a> <span style="color:#7088C4">/</span> ');
  const ld = schema(p, faqs);
  let tail = '';
  if (tpl) {
    // the live template must carry the same edits as the prerendered markup
    let t = postAssets(postLinks(tpl)); if (p.type === 'tool') t = toolActs(t);
    if (p.f === 'Main.dc.html') t = t.replace('<div data-app', '<div id="calc" data-app');
    tail = `<script src="${JS_HREF}"></script>\n<script>\n${js}\nTW.boot(Component, ${JSON.stringify(t).replace(/<\//g, '<\\/')}, ${JSON.stringify(p.key)});\n</script>\n`;
  } else tail = `<script src="${JS_HREF}" defer></script>\n`;
  const doc = head(p, ld) + html.trim() + '\n' + tail + '</body>\n</html>\n';
  const dir = OUT + p.url; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), doc);
  sitemap.push(p.url); lastmod[p.url] = p.date || TODAY;
  console.log(p.url.padEnd(40), (doc.length / 1024).toFixed(1) + ' KB', 'faqs:' + faqs.length, tpl ? 'live' : 'static', (html.match(/href="#"/g) || []).length ? 'UNLINKED:' + (html.match(/href="#"/g) || []).length : '');
}

/* site CSS */
const FONT_CSS = `@font-face{font-family:Geist;src:url(/assets/fonts/Geist-Variable.woff2) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Geist Mono";src:url(/assets/fonts/GeistMono-Variable.woff2) format("woff2");font-weight:100 900;font-display:swap}
`;
const EXTRA = `
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
img{max-width:100%}
a:focus-visible,button:focus-visible,summary:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #FCD34D;outline-offset:2px}
.skip{position:absolute;left:-9999px;top:8px;z-index:100;background:#FCD34D;color:#041C5F;padding:10px 14px;border-radius:10px;font-weight:700}.skip:focus{left:8px}
#calc{scroll-margin-top:80px}
.tw-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:200;background:#041C5F;color:#fff;padding:12px 18px;border-radius:12px;font:600 14px Geist,sans-serif;box-shadow:0 20px 40px rgba(4,28,95,.3);animation:up .3s ease both}.tw-toast.out{opacity:0;transition:opacity .4s}
.prose a,.card a{color:#0047D6}
@media (max-width:760px){
 header>div{padding:12px 16px!important}
 [style*="width:330px"]{width:100%!important;max-width:330px}
 .float1{left:0!important}.float2{right:0!important}
 h1{font-size:40px!important;line-height:1.08!important}
 .h2,section h2{font-size:30px!important}
 main{padding-left:16px!important;padding-right:16px!important}
 section[style*="padding:52px 28px"]{padding-left:16px!important;padding-right:16px!important}
 .prose h2{font-size:26px!important}
 aside[style*="flex:0 0 220px"],aside[style*="flex:0 0 260px"]{flex:1 1 100%!important}
 .toc{position:static!important}
}
@media (max-width:480px){ h1{font-size:34px!important} p[style*="font:500 25px"],p[style*="font:500 24px"]{font-size:19px!important} }
@media screen{#tw-print{display:none!important}}
@media print{
 @page{margin:12mm}
 html,body{background:#fff!important;margin:0!important;padding:0!important}
 body>*:not(#tw-print){display:none!important}
 #tw-print{display:block!important}
}
#tw-print{font:400 11.5px/1.45 Geist,Inter,Arial,sans-serif;color:#0B1530;-webkit-print-color-adjust:exact;print-color-adjust:exact}
#tw-print .pt-head{display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:2.5px solid #0054FB;margin-bottom:16px}
#tw-print .pt-head img{width:160px;height:auto}
#tw-print .pt-doc{text-align:right}
#tw-print .pt-doc b{display:block;font-size:19px;color:#041C5F;letter-spacing:-.01em}
#tw-print .pt-doc span{color:#5B6684;font-size:11px}
#tw-print .pt-fields,#tw-print .pt-sign{display:grid;grid-template-columns:1fr 1fr;gap:16px 28px;margin:0 0 16px}
#tw-print .pt-fields div,#tw-print .pt-sign div{border-bottom:1px solid #9AA6C3;height:34px;position:relative}
#tw-print .pt-fields span,#tw-print .pt-sign span{position:absolute;left:0;bottom:-16px;font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;color:#5B6684}
#tw-print .pt-fields span{bottom:auto;top:0}
#tw-print .pt-sign{grid-template-columns:2fr 1fr;margin-top:34px;gap:30px 28px}
#tw-print .pt-table{width:100%;border-collapse:collapse;margin:6px 0 16px;font-variant-numeric:tabular-nums}
#tw-print .pt-table th{background:#041C5F;color:#fff;font-weight:600;font-size:10.5px;text-align:left;padding:8px 10px}
#tw-print .pt-table th:first-child{border-radius:6px 0 0 0}#tw-print .pt-table th:last-child{border-radius:0 6px 0 0}
#tw-print .pt-table td{padding:8px 10px;border-bottom:1px solid #E3E8F2}
#tw-print .pt-table tbody tr:nth-child(even) td{background:#F6F8FC}
#tw-print .pt-table tr.pt-off td{color:#9AA6C3}
#tw-print .pt-table tr.pt-wk td{background:#EAF0FF!important;color:#0054FB;font-weight:600;font-size:10px;letter-spacing:.06em;text-transform:uppercase;padding:5px 10px}
#tw-print .pt-table td:nth-child(n+5),#tw-print .pt-table th:nth-child(n+5){text-align:right}
#tw-print .pt-table tfoot td{font-weight:700;color:#041C5F;border-top:2px solid #041C5F;border-bottom:0}
#tw-print .pt-kv td:first-child{color:#5B6684;width:55%}
#tw-print .pt-kv td{text-align:left!important}#tw-print .pt-kv td:last-child{text-align:right!important;font-weight:600}
#tw-print .pt-kv i{color:#5B6684;font-style:normal;font-weight:400}
#tw-print .pt-grid{display:grid;grid-template-columns:1fr 1.25fr;gap:14px;align-items:stretch;margin-bottom:14px;break-inside:avoid}
#tw-print .pt-hero{background:#EAF0FF;border:1px solid #BFD0FF;border-left:5px solid #0054FB;border-radius:10px;padding:14px 16px;display:flex;flex-direction:column;justify-content:center}
#tw-print .pt-hero span{font-size:10px;letter-spacing:.07em;text-transform:uppercase;color:#0054FB;font-weight:600}
#tw-print .pt-hero b{font-size:30px;color:#041C5F;letter-spacing:-.02em;margin-top:4px;font-variant-numeric:tabular-nums}
#tw-print .pt-dl{margin:0;border:1px solid #E3E8F2;border-radius:10px;padding:4px 14px}
#tw-print .pt-dl div{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid #EEF1F7}
#tw-print .pt-dl div:last-child{border-bottom:0}
#tw-print .pt-dl dt{color:#5B6684}#tw-print .pt-dl dd{margin:0;font-weight:600;color:#041C5F;font-variant-numeric:tabular-nums}
#tw-print .pt-h3{font-size:12px;color:#041C5F;margin:6px 0 2px}
#tw-print .pt-notes{margin:4px 0 0;padding-left:16px;color:#3A4563;font-size:10.5px}
#tw-print .pt-foot{display:flex;justify-content:space-between;gap:16px;margin-top:22px;padding-top:9px;border-top:1px solid #E3E8F2;color:#7A85A3;font-size:9.5px}

`;
fs.mkdirSync(OUT + 'assets', { recursive: true });
fs.writeFileSync(OUT + 'assets/site.css', FONT_CSS + siteCss.trim() + EXTRA + fs.readFileSync(path.join(__dirname, 'header.css'), 'utf8'));
fs.copyFileSync(path.join(__dirname, 'app.js'), OUT + 'assets/app.js');
fs.mkdirSync(OUT + 'assets/img', { recursive: true });
fs.copyFileSync(path.join(__dirname, 'logo-print.png'), OUT + 'assets/img/logo-print.png');

/* sitemap, robots, llms.txt */
fs.writeFileSync(OUT + 'sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sitemap.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${lastmod[u]}</lastmod></url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(OUT + 'robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(OUT + 'ads.txt', 'google.com, pub-9311163528373573, DIRECT, f08c47fec0942fa0\n');
fs.writeFileSync(OUT + 'llms.txt', `# TimeAndWage

> Free U.S. wage and hour calculators: time cards, hours and minutes, decimal hours, overtime (including the weighted regular rate), the no tax on overtime deduction and PTO accrual. Built and tested by Afzaal Zafar. Every legal or tax rule links to its official source (U.S. DOL, IRS, state law). Results are estimates, not payroll, tax or legal advice.

## Calculators
` + PAGES.filter((p) => p.type === 'tool').map((p) => `- [${p.name}](${SITE}${p.url}): ${p.desc}`).join('\n') + `

## Guides
` + PAGES.filter((p) => p.type === 'article').map((p) => `- [${p.name}](${SITE}${p.url}): ${p.desc}`).join('\n') + `

## About
- [About and author](${SITE}/about/)
- [Methodology: sources and testing](${SITE}/methodology/)
- [Contact](${SITE}/contact/)
`);
console.log('done');
