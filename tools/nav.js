/* Site navigation: Home · Tools (mega) · Guides (mega) · Methodology · About · Contact */
const I = {
  card: '<path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  dec: '<path d="M4 20 20 4M7 6h.01M17 18h.01"/><circle cx="7" cy="6" r="2.5"/><circle cx="17" cy="18" r="2.5"/>',
  fwd: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/>',
  ot: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
  tax: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  pto: '<path d="M12 3v3M5.6 5.6l2.1 2.1M3 12h3M18 12h3M16.3 7.7l2.1-2.1"/><path d="M7 17a5 5 0 0 1 10 0"/><path d="M3 21h18"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h7z"/>',
  cal: '<path d="M3 9h18M7 3v4M17 3v4"/><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 14h3v3H8z"/>',
  half: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" opacity=".35"/>',
  badge: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'
};
const ico = (k) => `<span class="tw-ico" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg></span>`;
const CHEV = '<svg class="tw-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const ARR = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';

const TOOLS = [
  ['Time & hours', [['/', 'card', 'Time card calculator', 'Weekly hours, breaks and pay'], ['/hours-and-minutes-calculator/', 'clock', 'Hours & minutes calculator', 'Add and subtract time'],
    ['/hours-to-decimal-calculator/', 'dec', 'Hours to decimal', 'Convert minutes for payroll'], ['/hours-from-now/', 'fwd', 'Hours from now', 'What time it will be']]],
  ['Pay & overtime', [['/overtime-calculator/', 'ot', 'Overtime calculator', 'Time and a half, double time'], ['/no-tax-on-overtime-calculator/', 'tax', 'No tax on overtime', '2025–2028 deduction estimate'],
    ['/pto-calculator/', 'pto', 'PTO calculator', 'Accrual, balance and payout']]]
];
const GUIDES = [
  ['Hours & time', [['/guides/how-to-calculate-hours-worked/', 'book', 'How to calculate hours worked', 'Breaks, overnight shifts, Excel'], ['/guides/how-many-weeks-in-a-year/', 'cal', 'How many weeks in a year', 'Work weeks and paychecks in 2027'],
    ['/guides/how-many-hours-is-part-time/', 'half', 'How many hours is part-time', 'BLS 35 hours, ACA 30 hours']]],
  ['Pay rules', [['/guides/how-to-calculate-overtime-pay/', 'ot', 'How to calculate overtime pay', 'Time and a half, worked examples'], ['/guides/exempt-vs-non-exempt/', 'badge', 'Exempt vs non-exempt', 'Who gets overtime, the $684 test']]]
];

function items(cols, cur) {
  return cols.map(([h, list]) => `<div class="tw-col"><p class="tw-col-h">${h}</p>` + list.map(([u, k, t, d]) =>
    `<a href="${u}" class="tw-item"${u === cur ? ' aria-current="page"' : ''}>${ico(k)}<span><span class="tw-t">${t}</span><span class="tw-d">${d}</span></span></a>`).join('') + '</div>').join('');
}
function promo(kicker, title, text, chips, href, cta) {
  return `<div class="tw-promo"><p class="tw-promo-k">${kicker}</p><p class="tw-promo-t">${title}</p><p class="tw-promo-p">${text}</p><div class="tw-chips">${chips.map((c) => `<span>${c}</span>`).join('')}</div><a href="${href}" class="tw-promo-a">${cta}${ARR}</a></div>`;
}

module.exports = function nav(p) {
  const cur = p.url;
  const sec = cur === '/' ? 'home' : p.type === 'tool' ? 'tools' : (p.type === 'article' || p.type === 'hub') ? 'guides' : cur.replace(/\//g, '');
  const top = (href, label, key) => `<a href="${href}" class="tw-top"${sec === key ? ' aria-current="page"' : ''}>${label}</a>`;
  const dd = (key, label, href, panel) => `<div class="tw-dd" data-dd>` +
    (href ? `<a href="${href}" class="tw-top tw-has"${sec === key ? ' aria-current="page"' : ''}>${label}</a><button type="button" class="tw-tog" aria-expanded="false" aria-controls="tw-${key}" aria-label="Show ${label.toLowerCase()} menu">${CHEV}</button>`
      : `<button type="button" class="tw-top tw-tog tw-btn" aria-expanded="false" aria-controls="tw-${key}"${sec === key ? ' data-current' : ''}>${label}${CHEV}</button>`) +
    `<div class="tw-mega" id="tw-${key}" role="region" aria-label="${label}"><div class="tw-mega-in">${panel}</div></div></div>`;
  const tools = items(TOOLS, cur) + promo('Free · No sign-up', 'Every result shows the rule behind it', 'Calculators follow U.S. wage-and-hour rules and link to the official source.', ['FLSA overtime', 'California rules', 'IRS deduction', 'Payroll rounding'], '/methodology/', 'How our calculators work');
  const guides = items(GUIDES, cur) + promo('Guides', 'Plain answers to hours and pay questions', 'Answer first, worked examples, and the official source for every rule.', ['Overtime pay', 'Hours worked', 'Part-time', 'Exempt status'], '/guides/', 'See all guides');
  return `<nav class="tw-nav" aria-label="Main">` +
    `<button type="button" class="tw-burger" aria-expanded="false" aria-controls="tw-menu" aria-label="Open menu"><span></span><span></span><span></span></button>` +
    `<div class="tw-menu" id="tw-menu">` + top('/', 'Home', 'home') + dd('tools', 'Tools', null, tools) + dd('guides', 'Guides', '/guides/', guides) +
    top('/methodology/', 'Methodology', 'methodology') + top('/about/', 'About', 'about') + top('/contact/', 'Contact', 'contact') +
    `<a href="/#calc" class="tw-cta">Start my time card</a></div></nav>`;
};
