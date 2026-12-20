"""Generate design files for new pages: hours-from-now hub, 8 and 72 hours, and the weeks-in-a-year guide.
Run: python3 tools/gen_new_pages.py  (writes design/*.dc.html)"""
import re, datetime as D, calendar, html as H
ROOT = __file__.rsplit('/tools/', 1)[0]
src = open(ROOT + '/design/Hours.dc.html').read()
HEAD = src[:src.index('</helmet>') + 9]          # doctype .. helmet
BODY = src[src.index('</helmet>') + 9:src.index('</x-dc>')]
HEADER = BODY[:BODY.index('</header>') + 9]
FOOTER = BODY[BODY.index('<footer'):]
AUTHOR = BODY[BODY.index('<section class="rv" style="margin-top:80px;background:#fff;border:1px solid #E1E6F0;border-radius:26px'):]
AUTHOR = AUTHOR[:AUTHOR.index('</section>') + 10]
GUIDE_SRC = open(ROOT + '/design/Guide.dc.html').read()
GHEAD = GUIDE_SRC[:GUIDE_SRC.index('</helmet>') + 9]

ARR = '<svg class="arr" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"></path></svg>'
ARR18 = '<svg class="arr" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0047D6" stroke-width="2" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"></path></svg>'
CHEV = '<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5A6478" stroke-width="2" aria-hidden="true" style="flex:none"><path d="m6 9 6 6 6-6"></path></svg>'

def t12(m):
    m %= 1440; h, mi = divmod(m, 60)
    return f"{(h % 12) or 12}:{mi:02d} {'AM' if h < 12 else 'PM'}"
def dayword(d):
    return 'Same day' if d == 0 else 'Next day' if d == 1 else 'Previous day' if d == -1 else (f'+{d} days' if d > 0 else f'{d} days')
def plus(start, mins):
    t = start + mins; return t12(t), t // 1440

def table(head, rows, cls=None):
    th = ''.join(f'<th>{h}</th>' for h in head)
    tr = ''.join('<tr>' + ''.join(f'<td class="{"" if j == 0 else "num"}">{c}</td>' for j, c in enumerate(r)) + '</tr>' for r in rows)
    return f'<div class="card" style="overflow:hidden"><table class="tbl"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>'

def faq(items):
    out = []
    for i, (q, a) in enumerate(items):
        out.append(f'<details {"open " if i == 0 else ""}style="border-top:{"0" if i == 0 else "1px solid #EEF1F8"}"><summary style="display:flex;justify-content:space-between;align-items:center;gap:16px;padding:20px 22px;font:600 16px Geist,sans-serif;color:#041C5F">{q}{CHEV}</summary><p class="ans" style="margin:0;padding:0 22px 20px;font-size:15px;line-height:1.65;color:#475569">{a}</p></details>')
    return ''.join(out)

def card_link(href, t, d):
    return f'<a href="{href}" class="lift" style="text-decoration:none;background:#fff;border:1px solid #E1E6F0;border-radius:18px;padding:18px;display:flex;justify-content:space-between;align-items:center;color:#041C5F"><span><span style="display:block;font-weight:700">{t}</span><span style="display:block;margin-top:4px;font-size:13px;color:#5A6478">{d}</span></span>{ARR18}</a>'

def more_tools(title, links):
    return f'<section class="rv" style="margin-top:72px"><h2 style="margin:0;font:800 38px/1.1 Geist,sans-serif;letter-spacing:-.035em">{title}</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin-top:20px">' + ''.join(card_link(*l) for l in links) + '</div></section>'

def header(active):
    h = HEADER.replace('<a href="#" style="color:#fff;text-decoration:none">Hours</a>', '<a href="#" style="color:#AEB8D6;text-decoration:none">Hours</a>')
    if active: h = h.replace(f'<a href="#" style="color:#AEB8D6;text-decoration:none">{active}</a>', f'<a href="#" style="color:#fff;text-decoration:none">{active}</a>')
    return h

# ---------------- hours-from-now component ----------------
def component_js(default_h):
    return r"""class Component extends DCLogic {
  constructor(p) { super(p); this.state = { h: '%H%', m: '0', dir: 'from', start: 'now', sd: '', st: '', brk: '0', tick: 0 }; }
  componentDidMount() { this.setState({ tick: Date.now() }); this.iv = setInterval(() => this.setState({ tick: Date.now() }), 15000); }
  componentWillUnmount() { if (this.iv) clearInterval(this.iv); }
  num(v) { const n = parseFloat(v); return isFinite(n) && n >= 0 ? n : 0; }
  set(k) { return (e) => this.setState({ [k]: e.target.value }); }
  chips(list, cur, key) { return list.map((p) => { const on = String(p[0]) === String(cur); return { label: p[1], bg: on ? '#041C5F' : '#fff', fg: on ? '#fff' : '#041C5F', bd: on ? '#041C5F' : '#D9DFEB', pick: () => this.setState({ [key]: String(p[0]) }) }; }); }
  live() { return typeof document !== 'undefined' && this.state.tick > 0; }
  base() {
    const s = this.state;
    if (s.start === 'custom' && s.sd && s.st) { const a = s.sd.split('-').map(Number), b = s.st.split(':').map(Number); return new Date(a[0], a[1] - 1, a[2], b[0], b[1]); }
    if (!this.live()) return new Date(2026, 11, 21, 9, 0);
    return new Date();
  }
  fmtT(d) { return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
  fmtD(d) { return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); }
  pad(n) { return (n < 10 ? '0' : '') + n; }
  renderVals() {
    const s = this.state, b = this.base(), mins = Math.round(this.num(s.h) * 60 + this.num(s.m)) + Math.round(this.num(s.brk));
    const sign = s.dir === 'ago' ? -1 : 1, r = new Date(b.getTime() + sign * mins * 60000);
    const day0 = new Date(b.getFullYear(), b.getMonth(), b.getDate()), day1 = new Date(r.getFullYear(), r.getMonth(), r.getDate());
    const dd = Math.round((day1 - day0) / 86400000);
    let tz = ''; try { tz = r.toLocaleTimeString('en-US', { timeZoneName: 'short' }).split(' ').pop(); } catch (e) {}
    const example = !this.live() && s.start !== 'custom';
    return {
      dirs: this.chips([['from', 'From now'], ['ago', 'Ago']], s.dir, 'dir'),
      quick: this.chips([[1, '1 h'], [2, '2 h'], [4, '4 h'], [6, '6 h'], [8, '8 h'], [10, '10 h'], [12, '12 h'], [24, '24 h'], [48, '48 h'], [72, '72 h']], s.m === '0' ? s.h : '', 'h'),
      starts: this.chips([['now', 'Start now'], ['custom', 'Pick a start time']], s.start, 'start'),
      isCustom: s.start === 'custom', h: s.h, m: s.m, brk: s.brk, sd: s.sd, st: s.st,
      setH: this.set('h'), setM: this.set('m'), setBrk: this.set('brk'), setSd: this.set('sd'), setSt: this.set('st'),
      resultLabel: (example ? 'Example from 9:00 AM: ' : '') + (this.num(s.h) || this.num(s.m) ? (this.num(s.h) ? s.h + ' h ' : '') + (this.num(s.m) ? s.m + ' min ' : '') : '0 h ') + (s.dir === 'ago' ? 'ago' : 'from ' + (s.start === 'custom' ? 'your start' : 'now')),
      time: this.fmtT(r), date: this.fmtD(r), shift: dd === 0 ? 'Same day' : dd === 1 ? 'Tomorrow' : dd === -1 ? 'Yesterday' : dd > 0 ? dd + ' days later' : -dd + ' days earlier',
      clock24: this.pad(r.getHours()) + ':' + this.pad(r.getMinutes()), total: mins.toLocaleString('en-US') + ' min',
      startLabel: b.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + this.fmtT(b), tz: example ? 'your time zone' : (tz || 'Local'),
      brkNote: this.num(s.brk) ? 'Includes ' + Math.round(this.num(s.brk)) + ' min of break time on the clock.' : 'Uses the clock and time zone of your device.'
    };
  }
}""".replace('%H%', str(default_h))

TOOL = """<section id="calc" class="up" style="background:#fff;border:1px solid #E1E6F0;border-radius:28px;box-shadow:0 40px 90px rgba(4,28,95,.16);padding:14px;display:flex;flex-wrap:wrap;gap:14px"><div style="flex:999 1 560px;min-width:0;padding:16px 16px 12px"><div style="display:flex;flex-wrap:wrap;gap:8px"><sc-for list="{{dirs}}" as="c" hint-placeholder-count="2"><button type="button" class="chip" onClick="{{c.pick}}" style="border:1px solid {{c.bd}};background:{{c.bg}};color:{{c.fg}}">{{c.label}}</button></sc-for></div><div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:22px"><label style="display:block;flex:1 1 150px;min-width:0"><span class="lbl">Hours</span><span style="position:relative;display:block"><input class="f num" type="number" min="0" step="any" value="{{h}}" onChange="{{setH}}"><span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:#5A6478;font-size:13px;font-weight:600">h</span></span></label><label style="display:block;flex:1 1 150px;min-width:0"><span class="lbl">Minutes</span><span style="position:relative;display:block"><input class="f num" type="number" min="0" step="1" value="{{m}}" onChange="{{setM}}"><span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:#5A6478;font-size:13px;font-weight:600">min</span></span></label><label style="display:block;flex:1 1 150px;min-width:0"><span class="lbl">Unpaid break (optional)</span><span style="position:relative;display:block"><input class="f num" type="number" min="0" step="1" value="{{brk}}" onChange="{{setBrk}}"><span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:#5A6478;font-size:13px;font-weight:600">min</span></span></label></div><p style="margin:18px 0 8px;font-size:12px;font-weight:600;color:#5A6478">Quick picks</p><div style="display:flex;flex-wrap:wrap;gap:8px"><sc-for list="{{quick}}" as="c" hint-placeholder-count="10"><button type="button" class="chip" onClick="{{c.pick}}" style="border:1px solid {{c.bd}};background:{{c.bg}};color:{{c.fg}};padding:0 12px">{{c.label}}</button></sc-for></div><p style="margin:18px 0 8px;font-size:12px;font-weight:600;color:#5A6478">Start time</p><div style="display:flex;flex-wrap:wrap;gap:8px"><sc-for list="{{starts}}" as="c" hint-placeholder-count="2"><button type="button" class="chip" onClick="{{c.pick}}" style="border:1px solid {{c.bd}};background:{{c.bg}};color:{{c.fg}}">{{c.label}}</button></sc-for></div><sc-if value="{{isCustom}}" hint-placeholder-val="{{ false }}"><div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:14px"><label style="flex:1 1 180px"><span class="lbl">Start date</span><input class="f" type="date" value="{{sd}}" onChange="{{setSd}}"></label><label style="flex:1 1 160px"><span class="lbl">Start time</span><input class="f" type="time" value="{{st}}" onChange="{{setSt}}"></label></div></sc-if><p style="margin:16px 0 0;font-size:12px;color:#5A6478">Add a break to see when a shift ends: an 8-hour shift with a 30-minute unpaid lunch lasts 8 hours 30 minutes on the clock.</p></div><div style="flex:1 1 340px;background:#041C5F;background-image:radial-gradient(rgba(165,180,252,.10) 1px,transparent 1px);background-size:18px 18px;border-radius:22px;padding:26px;color:#fff;display:flex;flex-direction:column;gap:16px"><p style="margin:0;font-size:13px;color:#AEB8D6">{{resultLabel}}</p><p class="num" style="margin:-6px 0 0;font:800 54px 'Geist Mono',monospace;letter-spacing:-.02em">{{time}}</p><p style="margin:-8px 0 0;font-size:15px;color:#FCD34D">{{date}}</p><div style="display:flex;gap:10px;flex-wrap:wrap"><div style="flex:1 1 0;min-width:110px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:12px 14px"><p style="margin:0;font-size:12px;color:#AEB8D6;display:flex;align-items:center;gap:6px"><span style="width:7px;height:7px;border-radius:2px;background:#14B8A6"></span>Day</p><p class="num" style="margin:6px 0 0;font-size:19px;font-weight:700">{{shift}}</p></div><div style="flex:1 1 0;min-width:110px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:12px 14px"><p style="margin:0;font-size:12px;color:#AEB8D6;display:flex;align-items:center;gap:6px"><span style="width:7px;height:7px;border-radius:2px;background:#818CF8"></span>24-hour clock</p><p class="num" style="margin:6px 0 0;font-size:19px;font-weight:700">{{clock24}}</p></div></div><div style="background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:14px 16px"><p style="margin:0;font-size:12px;color:#AEB8D6">Start</p><p class="num" style="margin:6px 0 0;font-size:15px;color:#fff">{{startLabel}}</p><p style="margin:10px 0 0;font-size:12px;color:#AEB8D6">Total added</p><p class="num" style="margin:6px 0 0;font-size:15px;color:#fff">{{total}} · {{tz}}</p><p style="margin:10px 0 0;font-size:12px;color:#AEB8D6">{{brkNote}}</p></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto"><button type="button" style="flex:1 1 0;cursor:pointer;height:42px;border-radius:12px;border:0;background:#FCD34D;color:#041C5F;font:600 14px Geist,sans-serif">Copy result</button><button type="button" style="flex:1 1 0;cursor:pointer;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:transparent;color:#fff;font:600 14px Geist,sans-serif">PDF</button><button type="button" style="flex:1 1 0;cursor:pointer;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:transparent;color:#fff;font:600 14px Geist,sans-serif">Share</button></div></div></section>"""

def hero(crumb, badge, h1, sub, intro, stats, card_title, card_tag, card_rows, card_total, f1, f2):
    st = ''.join(f'<div style="{"" if i == 0 else "padding-left:24px;border-left:1px solid #1E3F95"}"><p class="num" style="margin:0;font:700 22px \'Geist Mono\',monospace;color:#fff">{a}</p><p style="margin:4px 0 0;font-size:13px;color:#AEB8D6">{b}</p></div>' for i, (a, b) in enumerate(stats))
    rows = ''.join(f'<div style="display:flex;justify-content:space-between;gap:12px;padding:9px 0;font:600 14px \'Geist Mono\',monospace;color:#0F766E"><span style="color:#041C5F">{a}</span><span>{b}</span></div>' for a, b in card_rows)
    return f'''<section style="position:relative;background:#041C5F;background-image:radial-gradient(rgba(165,180,252,.14) 1px,transparent 1px);background-size:24px 24px;padding:52px 28px 190px"><div class="ruler" aria-hidden="true" style="position:absolute;left:0;right:0;bottom:150px;height:22px;opacity:.6"></div><div style="position:relative;max-width:1240px;margin:0 auto;display:flex;flex-wrap:wrap;gap:40px;align-items:center;justify-content:space-between"><div style="flex:999 1 560px;min-width:0"><p style="margin:0 0 18px;font-size:13px;color:#AEB8D6">{crumb}</p><span class="up" style="display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#C7D2FE;background:rgba(0,84,251,.18);border:1px solid rgba(129,140,248,.4);border-radius:999px;padding:6px 12px"><span class="pulse" style="width:7px;height:7px;border-radius:999px;background:#FCD34D"></span>{badge}</span><h1 class="up d1" style="margin:20px 0 0;font:800 62px/1.03 Geist,sans-serif;letter-spacing:-.045em;color:#fff">{h1}</h1><p class="up d2" style="margin:16px 0 0;font:500 24px/1.35 Geist,sans-serif;letter-spacing:-.015em;color:#DDE3F5">{sub}</p><p class="up d2" style="margin:16px 0 0;max-width:600px;font-size:16px;line-height:1.65;color:#AEB8D6">{intro}</p><div class="up d3" style="display:flex;flex-wrap:wrap;gap:24px;margin-top:30px">{st}</div></div><div class="up d2" style="flex:1 1 340px;display:flex;justify-content:center"><div style="position:relative;width:340px;max-width:100%"><div style="background:#F9F8F3;border-radius:14px;overflow:hidden;box-shadow:0 40px 80px rgba(0,0,0,.45);transform:rotate(1.5deg)"><div style="background:#0054FB;padding:16px 20px;display:flex;justify-content:space-between;align-items:center"><span style="font:700 16px 'Geist Mono',monospace;letter-spacing:.2em;color:#fff">{card_title}</span><span class="num" style="font-size:11px;color:#C7D2FE">{card_tag}</span></div><div style="padding:12px 20px 18px">{rows}<div style="border-top:2px dashed #041C5F;margin-top:10px;padding-top:14px;display:flex;justify-content:space-between;align-items:baseline"><span style="font:700 12px 'Geist Mono',monospace;letter-spacing:.14em;color:#041C5F">{card_total[0]}</span><span class="num stamp" style="font:800 26px 'Geist Mono',monospace;color:#041C5F">{card_total[1]}</span></div></div></div><div class="float1" style="position:absolute;left:-30px;bottom:-62px;background:#fff;border-radius:16px;padding:12px 16px;box-shadow:0 20px 40px rgba(0,0,0,.28);display:flex;gap:12px;align-items:center"><span style="width:30px;height:30px;border-radius:999px;border:2px solid #F59E0B;display:flex;align-items:center;justify-content:center"><span style="width:8px;height:8px;border-radius:9px;background:#F59E0B"></span></span><span><span style="display:block;font-size:11px;color:#5A6478">{f1[0]}</span><span class="num" style="display:block;font-weight:700;color:#B45309">{f1[1]}</span></span></div><div class="float2" style="position:absolute;right:-26px;top:-50px;background:#fff;border-radius:14px;padding:10px 14px;box-shadow:0 20px 40px rgba(0,0,0,.28)"><span style="display:block;font-size:11px;color:#5A6478">{f2[0]}</span><span class="num" style="display:block;font-weight:700;font-size:19px;color:#041C5F">{f2[1]}</span></div></div></div></div></section>'''

def define(h2, lead, rest, know):
    k = ''.join(f'<div style="padding:12px 0;border-top:{"0" if i == 0 else "1px solid #EEF1F8"}"><p style="margin:0;font-weight:700;font-size:14px">{a}</p><p style="margin:3px 0 0;font-size:13px;color:#5A6478">{b}</p></div>' for i, (a, b) in enumerate(know))
    return f'<section class="rv" style="margin-top:28px;display:flex;flex-wrap:wrap;gap:20px;align-items:stretch"><div class="card" style="flex:999 1 560px;min-width:0;padding:26px 28px"><h2 style="margin:0;font:800 24px/1.2 Geist,sans-serif;letter-spacing:-.02em">{h2}</h2><p style="margin:12px 0 0;font-size:16px;line-height:1.7;color:#334155"><strong style="color:#041C5F">{lead}</strong> {rest}</p></div><div class="card" style="flex:1 1 300px;padding:22px 24px"><p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#5A6478">Good to know</p>{k}</div></section>'

def block(kicker, h2, intro, inner):
    return f'<section class="rv" style="margin-top:80px"><p class="kicker">{kicker}</p><h2 class="h2">{h2}</h2>' + (f'<p style="margin:12px 0 0;max-width:720px;font-size:16px;line-height:1.65;color:#5A6478">{intro}</p>' if intro else '') + f'<div style="margin-top:22px">{inner}</div></section>'

def steps(lead, ex_html, ex_note, worked, items):
    cards = ''.join(f'<div style="background:#fff;border:1px solid #E1E6F0;border-radius:18px;padding:18px 20px;display:flex;gap:16px;align-items:flex-start"><span class="num" style="flex:none;width:36px;height:36px;border-radius:10px;background:{bg};color:{fg};font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center">{i+1:02d}</span><div><p style="margin:0;font-weight:700">{a}</p><p class="num" style="margin:4px 0 0;font-size:13px;color:#5A6478">{b}</p></div></div>' for i, (a, b, bg, fg) in enumerate(items))
    return f'<div style="display:flex;flex-wrap:wrap;gap:24px;align-items:stretch"><div style="flex:999 1 560px;min-width:0;display:flex;flex-direction:column;gap:16px"><p style="margin:0;font-size:17px;line-height:1.7;color:#334155;max-width:680px">{lead}</p><div class="card" style="padding:22px"><div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;font:700 26px \'Geist Mono\',monospace">{ex_html}</div><p style="margin:12px 0 0;font-size:14px;color:#5A6478">{ex_note}</p></div><div style="background:#041C5F;color:#DDE3F5;border-radius:20px;padding:20px 22px;font-size:15px;line-height:1.7">{worked}</div></div><div style="flex:1 1 320px;display:flex;flex-direction:column;gap:12px">{cards}</div></div>'

def faq_section(intro, items, cta):
    return f'<section class="rv" style="margin-top:80px;display:flex;flex-wrap:wrap;gap:40px;align-items:flex-start"><div style="flex:1 1 300px"><p class="kicker">FAQ</p><h2 class="h2">Common questions</h2><p style="margin:14px 0 0;font-size:16px;line-height:1.65;color:#5A6478">{intro}</p><a href="{cta[0]}" class="lift" style="text-decoration:none;display:inline-flex;align-items:center;gap:8px;margin-top:20px;height:44px;padding:0 18px;border-radius:12px;border:1px solid #D9DFEB;background:#fff;color:#041C5F;font-weight:600;font-size:14px">{cta[1]}{ARR}</a></div><div style="flex:999 1 560px;min-width:0;background:#fff;border:1px solid #E1E6F0;border-radius:22px;overflow:hidden">{faq(items)}</div></section>'

def page(title, active, hero_html, main_html, js, height=4600):
    h = HEAD.replace('<title>Hours and Minutes Calculator — TimeAndWage</title>', f'<title>{title} — TimeAndWage</title>')
    body = '<div style="min-height:100vh;overflow:hidden">\n' + header(active) + '\n' + hero_html + '<main style="position:relative;max-width:1240px;margin:-130px auto 0;padding:0 28px 96px">' + main_html + '</main>\n' + FOOTER
    return h + body + '</x-dc>\n<script type="text/x-dc" data-dc-script data-props=\'{"$preview": {"width": 1440, "height": %d}}\'>\n' % height + js + '\n</script>\n</body>\n</html>\n'

# shared tables
OFFS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 18, 20, 24, 36, 48, 72]
def offset_rows():
    rows = []
    for h in OFFS:
        cells = [f'{h} hour{"s" if h > 1 else ""}']
        for st in (9 * 60, 17 * 60, 23 * 60):
            t, d = plus(st, h * 60); cells.append(t + ('' if d == 0 else f' <span style="color:#5A6478">(+{d} day{"s" if d > 1 else ""})</span>'))
        rows.append(cells)
    return rows

TOOLS_MORE = [('/', 'Time card calculator', 'Weekly hours and pay'), ('/hours-and-minutes-calculator/', 'Hours & minutes calculator', 'Add and subtract time'),
              ('/hours-to-decimal-calculator/', 'Hours to decimal', 'Convert for payroll'), ('/overtime-calculator/', 'Overtime calculator', 'Weighted regular rate')]

# =============== HUB ===============
def hub():
    hero_html = hero('Home <span style="color:#7088C4">/</span> Hours from now', 'Free · Live clock · Any start time', 'Hours From Now Calculator',
        'What time will it be in <span style="color:#FCD34D">any number of hours?</span>',
        'Add hours and minutes to the current time, or to any start time, and see the clock time, the date and the day of the week. Count backward with “ago”, and add a break to find when a shift ends.',
        [('Live', 'updates with your clock'), ('+ or −', 'from now or ago'), ('12 h + 24 h', 'both clock formats')],
        'FROM 9 AM', 'LIVE', [('+ 1 hour', '10:00 AM'), ('+ 8 hours', '5:00 PM'), ('+ 12 hours', '9:00 PM'), ('+ 16 hours', '1:00 AM')], ('+ 24 HOURS', '9:00 AM'),
        ('Next day', '+1 day'), ('Minutes', '1,440'))
    shifts = []
    for st in (6 * 60, 7 * 60, 8 * 60, 9 * 60, 14 * 60, 22 * 60):
        row = [t12(st)]
        for L in (8, 10, 12):
            t, d = plus(st, L * 60 + 30); row.append(t + ('' if d == 0 else ' <span style="color:#5A6478">(next day)</span>'))
        shifts.append(row)
    main = TOOL + define('What is an hours from now calculator?',
        'An hours from now calculator adds a number of hours and minutes to the current time and returns the clock time, date and weekday when that moment arrives.',
        'Every 24 hours returns the same clock time one day later, so 8 hours from 9:00 PM is 5:00 AM the next day, and 72 hours from Monday at noon is Thursday at noon.',
        [('24 hours = 1 day', 'Same clock time, next day.'), ('Your device clock', 'Results use your time zone.'), ('Daylight saving', 'Counts real elapsed hours across the change.')]) + \
        block('Quick answers', 'What time will it be in X hours?', 'The offsets people look up most, worked out from three common start times.', table(['Hours from now', 'From 9:00 AM', 'From 5:00 PM', 'From 11:00 PM'], offset_rows())) + \
        block('The method', 'How to work out the time X hours from now', None, steps(
            '<strong style="color:#041C5F">Add the hours to the current hour on a 24-hour clock, subtract 24 for every full day you pass, then convert back to AM or PM.</strong> Minutes add the same way: every 60 minutes carry into 1 hour.',
            '<span>19:30</span><span style="color:#0F766E">+</span><span>8:00</span><span style="color:#5A6478">=</span><span style="color:#5A6478;text-decoration:line-through">27:30</span><span style="color:#5A6478">→</span><span style="background:#041C5F;color:#FCD34D;border-radius:10px;padding:4px 12px">3:30 AM</span>',
            '27:30 is past 24:00, so take away 24 hours and move to the next day.',
            '<strong style="color:#fff">Worked example:</strong> 7:30 PM is 19:30. 19:30 + 8 hours = 27:30. 27:30 − 24:00 = <strong class="num" style="color:#FCD34D">3:30 AM the next day</strong>.',
            [('Use 24-hour time', '7:30 PM → 19:30', '#EEF2FF', '#0047D6'), ('Add the hours', '19 + 8 = 27', '#EEF2FF', '#0047D6'), ('Pass midnight?', '27 − 24 = 3, next day', '#FEF3C7', '#B45309'), ('Back to 12-hour', '3:30 → 3:30 AM', '#CCFBF1', '#0F766E')])) + \
        block('Shift planning', 'When will my shift end?', 'End times for 8, 10 and 12 hours of paid work with a 30-minute unpaid lunch, so each shift lasts 30 minutes longer on the clock. Total the week in the <a href="/">time card calculator</a>.',
              table(['Start', '8 h + 30 min lunch', '10 h + 30 min lunch', '12 h + 30 min lunch'], shifts)) + \
        block('Popular', 'Hours from now, worked out in full', None, '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px">' + card_link('/hours-from-now/8-hours/', '8 hours from now', 'Every start time, shift ends and 8 hours ago') + card_link('/hours-from-now/72-hours/', '72 hours from now', 'Three days later, deadlines and overtime') + '</div>') + \
        AUTHOR + faq_section('Quick answers about counting hours forward and back from now.', [
            ('What time will it be in 8 hours?', 'Add 8 hours to the current time. From 9:00 AM that is 5:00 PM the same day; from 7:00 PM it is 3:00 AM the next day.'),
            ('How do I calculate hours ago?', 'Subtract the hours from the current time. If the result is below 0:00, add 24 hours and move back one day: 8 hours before 3:00 AM is 7:00 PM the previous day.'),
            ('Does the calculator use my time zone?', 'Yes. It reads the clock and time zone of your device, so the result matches the time where you are.'),
            ('What happens across daylight saving time?', 'The calculator counts real elapsed hours. On the night clocks change, the result can read one hour earlier or later than simple clock math.'),
            ('How do I find when my shift ends?', 'Enter your paid hours and add your unpaid break in minutes. An 8-hour shift starting at 9:00 AM with a 30-minute lunch ends at 5:30 PM.')],
            ('/hours-and-minutes-calculator/', 'Open the hours and minutes calculator')) + more_tools('More wage and hour tools', TOOLS_MORE)
    return page('Hours From Now Calculator', None, hero_html, main, component_js(8))

# =============== 8 HOURS ===============
def eight():
    hero_html = hero('Home <span style="color:#7088C4">/</span> <a href="/hours-from-now/" style="color:inherit;text-decoration:none">Hours from now</a> <span style="color:#7088C4">/</span> 8 hours', 'Live clock · Shift end times · 8 hours ago', '8 Hours From Now',
        'What time will it be <span style="color:#FCD34D">in 8 hours?</span>',
        'See the exact time and date 8 hours from now, or from any start time. The tables below cover every start hour, 8-hour shift end times with lunch, and 8 hours ago.',
        [('480', 'minutes'), ('1/3', 'of a day'), ('After 4 PM', 'ends the next day')],
        '+8 HOURS', 'LIVE', [('6:00 AM', '2:00 PM'), ('9:00 AM', '5:00 PM'), ('3:00 PM', '11:00 PM'), ('10:00 PM', '6:00 AM')], ('9 PM →', '5:00 AM'),
        ('8 hours ago', '−480 min'), ('Seconds', '28,800'))
    rows = []
    for hh in range(24):
        st = hh * 60; f, d = plus(st, 480); b, db = plus(st, -480)
        rows.append([t12(st), f + ('' if d == 0 else ' <span style="color:#5A6478">(next day)</span>'), b + ('' if db == 0 else ' <span style="color:#5A6478">(previous day)</span>')])
    shift = []
    for st in (5 * 60, 6 * 60, 7 * 60, 8 * 60, 9 * 60, 14 * 60, 15 * 60, 22 * 60, 23 * 60):
        r = [t12(st)]
        for brk in (0, 30, 60):
            t, d = plus(st, 480 + brk); r.append(t + ('' if d == 0 else ' <span style="color:#5A6478">(next day)</span>'))
        shift.append(r)
    sleep = []
    for st in (21 * 60, 21 * 60 + 30, 22 * 60, 22 * 60 + 30, 23 * 60, 23 * 60 + 30, 0, 60):
        t, d = plus(st, 480); sleep.append([t12(st), t])
    main = TOOL + define('What is 8 hours from now?',
        '8 hours from now is the current time plus 8 hours, which is 480 minutes or one third of a day.',
        'From 9:00 AM it is 5:00 PM the same day. Any start time from 4:00 PM onward passes midnight, so 7:00 PM plus 8 hours is 3:00 AM the next day.',
        [('8 hours = 480 minutes', '28,800 seconds, 0.333 days.'), ('Start after 4 PM', 'The result lands on the next day.'), ('8 hours ago', 'Same math, counted backward.')]) + \
        block('Every start time', '8 hours from every hour of the day', 'Find your start time on the left. The middle column is 8 hours later and the right column is 8 hours earlier.', table(['Start time', '8 hours later', '8 hours earlier'], rows)) + \
        block('Shift planning', 'When does an 8-hour shift end?', 'An 8-hour shift means 8 paid hours. An unpaid lunch adds to the time on the clock, so a 30-minute lunch makes the shift last 8 hours 30 minutes. California pays overtime after 8 hours in a workday; see the <a href="/overtime-calculator/">overtime calculator</a>.',
              table(['Start', 'No lunch', '30-min unpaid lunch', '60-min unpaid lunch'], shift)) + \
        block('Sleep', '8 hours of sleep: what time to wake up', 'Clock math only: the time 8 hours after you fall asleep.', table(['Asleep at', '8 hours later'], sleep)) + \
        AUTHOR + faq_section('Quick answers about counting 8 hours forward and back.', [
            ('What time will it be in 8 hours?', 'Add 8 hours to the current time. At 10:00 AM, 8 hours from now is 6:00 PM; at 9:00 PM, it is 5:00 AM the next day.'),
            ('What time was it 8 hours ago?', 'Subtract 8 hours. At 3:00 AM, 8 hours ago was 7:00 PM the previous day.'),
            ('How many minutes are in 8 hours?', '8 hours equal 480 minutes, or 28,800 seconds.'),
            ('When does an 8-hour shift starting at 9 AM end?', 'With no unpaid break it ends at 5:00 PM. With a 30-minute unpaid lunch it ends at 5:30 PM.'),
            ('Is 8 hours a third of a day?', 'Yes. A day has 24 hours, and 8 ÷ 24 = 1/3, so three 8-hour shifts cover a full day.')],
            ('/hours-from-now/', 'Open the hours from now calculator')) + \
        more_tools('Related calculators', [('/hours-from-now/', 'Hours from now calculator', 'Any number of hours'), ('/hours-from-now/72-hours/', '72 hours from now', 'Three days later'), ('/', 'Time card calculator', 'Weekly hours and pay'), ('/overtime-calculator/', 'Overtime calculator', 'Weighted regular rate')])
    return page('8 Hours From Now', None, hero_html, main, component_js(8))

# =============== 72 HOURS ===============
def seventytwo():
    hero_html = hero('Home <span style="color:#7088C4">/</span> <a href="/hours-from-now/" style="color:inherit;text-decoration:none">Hours from now</a> <span style="color:#7088C4">/</span> 72 hours', 'Live clock · 3 days later · 72 hours ago', '72 Hours From Now',
        'What time will it be <span style="color:#FCD34D">in 72 hours?</span>',
        'See the exact date and time 72 hours from now, or from any start time. 72 hours is exactly 3 days, so the clock time stays the same and the date moves forward 3 days.',
        [('3 days', 'same clock time'), ('4,320', 'minutes'), ('259,200', 'seconds')],
        '+72 HOURS', 'LIVE', [('Mon 2:00 PM', 'Thu 2:00 PM'), ('Wed 9:00 AM', 'Sat 9:00 AM'), ('Fri 5:00 PM', 'Mon 5:00 PM'), ('Sat 8:00 PM', 'Tue 8:00 PM')], ('3 DAYS', '72:00'),
        ('72 hours ago', '−3 days'), ('Work weeks', '1.8 × 40 h'))
    days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    drows = [[d + ', 9:00 AM', days[(i + 3) % 7] + ', 9:00 AM', days[(i - 3) % 7] + ', 9:00 AM'] for i, d in enumerate(days)]
    pay = [['40 hours at straight time', '40 × $20.00', '$800.00'], ['32 overtime hours at 1.5×', '32 × $30.00', '$960.00'], ['<strong>Gross for 72 hours</strong>', '', '<strong>$1,760.00</strong>']]
    notice = [['Monday, 5:00 PM', 'Thursday, 5:00 PM', 'Thursday, 5:00 PM'], ['Wednesday, 5:00 PM', 'Saturday, 5:00 PM', 'Monday, 5:00 PM'], ['Thursday, 5:00 PM', 'Sunday, 5:00 PM', 'Tuesday, 5:00 PM'], ['Friday, 5:00 PM', 'Monday, 5:00 PM', 'Wednesday, 5:00 PM']]
    main = TOOL + define('What is 72 hours from now?',
        '72 hours from now is exactly 3 days later at the same clock time.',
        'If it is Monday at 2:00 PM, 72 hours from now is Thursday at 2:00 PM, and 72 hours ago was Friday at 2:00 PM. The only exception is a daylight saving change, when the clock can read one hour off.',
        [('72 hours = 3 days', '4,320 minutes, 259,200 seconds.'), ('Same clock time', 'Only the date moves.'), ('Not 3 business days', 'Weekends count in 72 hours.')]) + \
        block('By weekday', '72 hours from each day of the week', 'Read across: the day 72 hours later and the day 72 hours earlier, at the same time.', table(['Start', '72 hours later', '72 hours earlier'], drows)) + \
        block('Deadlines', '72 hours vs 3 business days', 'A 72-hour window runs through weekends. A 3-business-day window skips Saturday and Sunday, so the two end on different days when the window crosses a weekend.', table(['Starts', 'Ends after 72 hours', 'Ends after 3 business days'], notice)) + \
        block('Work hours', '72 hours of work in one week', '72 hours is 1.8 standard 40-hour weeks, nine 8-hour shifts or six 12-hour shifts. Under federal overtime rules, every hour over 40 in a workweek is paid at 1.5× the regular rate, so 72 hours in one week includes 32 overtime hours. Example at $20 an hour; try your own numbers in the <a href="/overtime-calculator/">overtime calculator</a>.', table(['Hours', 'Math', 'Pay'], pay)) + \
        AUTHOR + faq_section('Quick answers about counting 72 hours forward and back.', [
            ('What day will it be in 72 hours?', 'Three days from today, at the same clock time. Monday becomes Thursday and Friday becomes Monday.'),
            ('How many days is 72 hours?', 'Exactly 3 days, because 72 ÷ 24 = 3.'),
            ('Is 72 hours the same as 3 business days?', 'No. 72 hours includes weekends, while 3 business days counts only Monday to Friday. From Friday at 5:00 PM, 72 hours ends Monday at 5:00 PM and 3 business days ends Wednesday at 5:00 PM.'),
            ('How many minutes are in 72 hours?', '72 hours equal 4,320 minutes, or 259,200 seconds.'),
            ('How much overtime is 72 hours in one week?', 'Under federal rules, 32 hours: everything over 40 hours in the workweek is paid at time and a half.')],
            ('/hours-from-now/', 'Open the hours from now calculator')) + \
        more_tools('Related calculators', [('/hours-from-now/', 'Hours from now calculator', 'Any number of hours'), ('/hours-from-now/8-hours/', '8 hours from now', 'Shift end times'), ('/overtime-calculator/', 'Overtime calculator', 'Weighted regular rate'), ('/', 'Time card calculator', 'Weekly hours and pay')])
    return page('72 Hours From Now', None, hero_html, main, component_js(72))

if __name__ == '__main__':
    for name, fn in (('HoursFromNow', hub), ('HoursFromNow8', eight), ('HoursFromNow72', seventytwo)):
        open(f'{ROOT}/design/{name}.dc.html', 'w').write(fn()); print('wrote', name)

# =============== GUIDE: weeks in a year ===============
def weeks_guide():
    G = GUIDE_SRC[GUIDE_SRC.index('</helmet>') + 9:GUIDE_SRC.index('</x-dc>')]
    gheader = G[:G.index('</header>') + 9]
    gfooter = G[G.index('<footer'):]
    author = G[G.index('<div style="max-width:1240px;margin:-40px auto 0;padding:0 28px 96px">'):G.index('<footer')]
    author = author[:author.index('<section class="rv" style="margin-top:72px">')]  # keep author box, replace calculators section
    years = []
    for y in range(2024, 2031):
        d0 = D.date(y, 1, 1); leap = calendar.isleap(y); n = 366 if leap else 365
        iso = D.date(y, 12, 28).isocalendar()[1]
        cnt = {}
        for i in range(n): k = (d0 + D.timedelta(i)).strftime('%A'); cnt[k] = cnt.get(k, 0) + 1
        extra = ' and '.join(k for k, v in cnt.items() if v == 53)
        years.append([str(y) + (' <span style="color:#5A6478">(leap)</span>' if leap else ''), d0.strftime('%A'), str(n), '52 weeks + ' + ('2 days' if leap else '1 day'), str(iso), extra])
    tbl = lambda head, rows: '<div class="card" style="overflow:hidden;margin:0 0 22px"><table class="tbl"><thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td class="{"" if j == 0 else "num"}">{c}</td>' for j, c in enumerate(r)) + '</tr>' for r in rows) + '</tbody></table></div>'
    tip = lambda t, b: f'<div style="margin:0 0 22px;border-radius:18px;background:#EEF2FF;border-left:4px solid #0047D6;padding:18px 22px"><p style="margin:0;font-weight:700;color:#041C5F">{t}</p><p style="margin:6px 0 0;font-size:16px;line-height:1.7;color:#334155">{b}</p></div>'
    formula = lambda a, b: f'<div class="card" style="margin:0 0 22px;padding:22px 24px"><p style="margin:0;font:700 22px/1.5 \'Geist Mono\',monospace;color:#041C5F">{a}</p><p style="margin:10px 0 0;font:600 16px \'Geist Mono\',monospace;color:#5A6478">{b}</p></div>'
    toc = [('formula', 'The formula'), ('by-year', 'Weeks in 2024–2030'), ('53-weeks', 'Years with 53 weeks'), ('work-weeks', 'Work weeks in a year'), ('hours', 'Hours in a year'), ('paychecks', '52 or 53 paychecks'), ('months', 'Weeks in a month'), ('sources', 'Sources')]
    side = [('/', 'Time card calculator', 'Weekly hours and pay'), ('/pto-calculator/', 'PTO calculator', 'Accrual and payout'), ('/hours-to-decimal-calculator/', 'Hours to decimal', 'Convert for payroll'), ('/overtime-calculator/', 'Overtime calculator', 'Weighted regular rate'), ('/hours-from-now/', 'Hours from now', 'What time it will be')]
    hero_html = '<section style="position:relative;background:#041C5F;background-image:radial-gradient(rgba(165,180,252,.14) 1px,transparent 1px);background-size:24px 24px;padding:52px 28px 76px"><div class="ruler" aria-hidden="true" style="position:absolute;left:0;right:0;bottom:0;height:16px;opacity:.5"></div><div style="position:relative;max-width:1240px;margin:0 auto"><p style="margin:0 0 18px;font-size:13px;color:#AEB8D6">Home <span style="color:#7088C4">/</span> Guides / Weeks in a year</p><p class="up" style="margin:0;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#FCD34D">Guide · Work calendar</p><h1 class="up d1" style="margin:12px 0 0;max-width:900px;font:800 56px/1.05 Geist,sans-serif;letter-spacing:-.045em;color:#fff">How Many Weeks Are in a Year?</h1><p class="up d2" style="margin:18px 0 0;max-width:720px;font-size:18px;line-height:1.65;color:#C9D1EA">A year has 52 weeks and 1 day. This guide shows the exact count for 2024 to 2030, why some years have 53 numbered weeks, how many work weeks and work hours fit in 2027, and why 2027 brings 53 Friday paydays.</p><div class="up d3" style="display:flex;align-items:center;gap:14px;margin-top:26px"><img src="/_blob/72ca438a1f2661793a6aa5e2c5f2c34f" alt="Afzaal Zafar" style="width:46px;height:46px;border-radius:999px;object-fit:cover;object-position:50% 12%;border:2px solid #0054FB"><div><p style="margin:0;font-weight:600;color:#fff">Afzaal Zafar</p><p style="margin:2px 0 0;font-size:13px;color:#AEB8D6">Published December 21, 2026 · 6 min read · Holiday dates checked against OPM</p></div></div></div></section>'
    art = f'''<div style="border-radius:20px;background:#fff;border:1px solid #E1E6F0;padding:22px 24px;margin:0 0 30px"><p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#0047D6">Short answer</p><p style="margin:0;font-size:18px;line-height:1.7;color:#041C5F"><strong>A year has 52 weeks and 1 day, or 52.14 weeks.</strong> A leap year has 52 weeks and 2 days, or 52.29 weeks. 2027 is a common year of 365 days, so 2027 has 52 weeks plus 1 day.</p></div>
<h2 id="formula">How to calculate the weeks in a year</h2><p>The number of weeks in a year equals the number of days in the year divided by 7. A common year has 365 days, and 365 ÷ 7 = 52 remainder 1.</p>{formula('weeks in a year = days in the year ÷ 7', '365 ÷ 7 = 52.1429 → 52 weeks + 1 day')}{tbl(['Type of year', 'Days', 'Weeks (decimal)', 'Weeks and days'], [['Common year', '365', '52.1429', '52 weeks + 1 day'], ['Leap year', '366', '52.2857', '52 weeks + 2 days'], ['Average Gregorian year', '365.2425', '52.1775', '52 weeks + 1.24 days']])}<p>The extra day is the reason a date moves one weekday each year: January 1, 2026 was a Thursday, and January 1, 2027 is a Friday.</p>
<h2 id="by-year">How many weeks are in 2024 to 2030?</h2><p>Every year from 2024 to 2030 has 52 full weeks. The table shows the leftover days, the ISO week count used by many payroll and planning systems, and the weekday that appears 53 times.</p>{tbl(['Year', 'Starts on', 'Days', 'Weeks', 'ISO weeks', 'Occurs 53 times'], years)}
<h2 id="53-weeks">Why some years have 53 weeks</h2><p><strong>A year has 53 numbered weeks when it starts on a Thursday, or when it is a leap year that starts on a Wednesday.</strong> The rule comes from the ISO 8601 week system, where weeks start on Monday and week 1 is the week that holds the year's first Thursday.</p><p>2026 started on a Thursday, so 2026 has 53 ISO weeks. Week 53 of 2026 runs from Monday, December 28, 2026 to Sunday, January 3, 2027. 2027 starts on a Friday, so 2027 has 52 ISO weeks.</p>{tip('Calendar weeks vs ISO weeks', 'A calendar year always holds 52 full weeks plus 1 or 2 days. The 53 only appears when you number weeks, because the leftover days at the edges of the year are grouped into a week of their own.')}
<h2 id="work-weeks">How many work weeks are in a year?</h2><p><strong>A full-time worker has about 50 work weeks in 2027 after the 11 federal holidays, before any vacation days.</strong> 2027 has 261 weekdays. The 11 federal holidays all fall on weekdays when observed, which leaves 250 working days, or 50 five-day weeks.</p>{tbl(['Time off in 2027', 'Working days', 'Work weeks', 'Hours at 8 a day'], [['11 federal holidays only', '250', '50', '2,000'], ['Holidays + 10 PTO days', '240', '48', '1,920'], ['Holidays + 15 PTO days', '235', '47', '1,880'], ['Holidays + 20 PTO days', '230', '46', '1,840']])}<p>Federal employees lose one more day: New Year's Day 2028 falls on a Saturday, so it is observed on Friday, December 31, 2027. Private employers set their own holiday calendars, so count the paid holidays your employer actually gives. Track the PTO you earn with the <a href="/pto-calculator/">PTO calculator</a>.</p>
<div style="margin:30px 0;border-radius:22px;background:#041C5F;background-image:radial-gradient(rgba(165,180,252,.12) 1px,transparent 1px);background-size:18px 18px;padding:26px 28px;display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:space-between"><div><p style="margin:0;font:800 22px Geist,sans-serif;color:#fff">Count the hours you actually work</p><p style="margin:6px 0 0;font-size:15px;color:#AEB8D6">The time card calculator totals each week, breaks and overtime.</p></div><a href="/" class="lift" style="text-decoration:none;display:inline-flex;align-items:center;gap:8px;height:46px;padding:0 20px;border-radius:12px;background:#FCD34D;color:#041C5F;font-weight:700">Open the time card calculator{ARR}</a></div>
<h2 id="hours">How many hours are in a year?</h2><p>A common year has 8,760 hours (365 × 24) and a leap year has 8,784 hours. Work schedules use a smaller number: <strong>a full-time year is 2,080 hours, which is 52 weeks × 40 hours.</strong></p>{formula('hourly rate = annual salary ÷ 2,080', '$52,000 ÷ 2,080 = $25.00 an hour')}<p>The 2,080-hour year counts paid holidays and paid time off as paid hours. 2027 holds 261 weekdays, or 2,088 hours at 8 hours a day; take away the 11 federal holidays (88 hours) and 2,000 hours remain on the job. To total the hours you work in a real week, see <a href="/guides/how-to-calculate-hours-worked/">how to calculate hours worked</a>.</p>
<h2 id="paychecks">52 or 53 paychecks: pay periods in 2027</h2><p><strong>2027 has 53 Fridays because it starts and ends on a Friday.</strong> A weekly payroll that pays on Fridays issues 53 paychecks in 2027 instead of the usual 52. Every other weekday occurs 52 times in 2027.</p>{tbl(['Pay schedule', 'Paychecks in 2027'], [['Weekly, paid on Friday', '53'], ['Weekly, paid on any other weekday', '52'], ['Biweekly, first Friday payday January 1', '27'], ['Biweekly, first Friday payday January 8', '26'], ['Semi-monthly', '24'], ['Monthly', '12']])}<p>An extra paycheck does not raise an annual salary. A salaried employee paid biweekly receives the same yearly pay divided across 27 checks, so each check can be smaller unless the employer pays the 27th as extra.</p>
<h2 id="months">How many weeks are in a month?</h2><p>An average month has 4.345 weeks, which is 52.14 weeks ÷ 12 months. Only February in a common year is exactly 4 weeks long. A 30-day month has 4 weeks and 2 days, and a 31-day month has 4 weeks and 3 days.</p>{formula('monthly pay = weekly pay × 52 ÷ 12', '$1,000 a week × 52 ÷ 12 = $4,333.33 a month')}<p>Multiplying weekly pay by 4 undercounts a month by about 4 days of pay. For planning, half a year is 26 weeks and a quarter is 13 weeks.</p>
<h2 id="sources">Sources</h2><ol style="font-size:15px"><li><strong>U.S. Office of Personnel Management</strong>, <a href="https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/" rel="noopener" target="_blank">Federal Holidays, 2027 and 2028 schedules</a></li><li><strong>timeanddate.com</strong>, <a href="https://www.timeanddate.com/date/week-numbers.html" rel="noopener" target="_blank">ISO week numbers</a></li><li><strong>Paychex</strong>, <a href="https://www.paychex.com/articles/payroll-taxes/payroll-calendar" rel="noopener" target="_blank">Payroll calendar: 2027 pay periods</a></li></ol><p style="font-size:14px;color:#5A6478">Day counts, weekday counts and ISO week numbers were calculated by TimeAndWage from the Gregorian calendar and checked on December 21, 2026. See <a href="/methodology/">how our calculators work</a>.</p>'''
    tocs = ''.join(f'<a href="#{i}">{t}</a>' for i, t in toc)
    sides = ''.join(f'<a href="{h}" class="lift" style="text-decoration:none;background:#fff;border:1px solid #E1E6F0;border-radius:14px;padding:12px 14px;color:#041C5F"><span style="display:block;font-weight:700;font-size:14px">{t}</span><span style="display:block;margin-top:2px;font-size:12px;color:#5A6478">{d}</span></a>' for h, t, d in side)
    main = f'<main style="max-width:1240px;margin:0 auto;padding:56px 28px 96px;display:flex;flex-wrap:wrap;gap:48px;align-items:flex-start"><aside style="flex:0 0 220px"><nav class="toc" aria-label="Table of contents" style="position:sticky;top:96px"><p style="margin:0 0 10px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#5A6478">On this page</p>{tocs}</nav></aside><article class="prose" style="flex:1 1 560px;min-width:0;max-width:760px">{art}</article><aside style="flex:0 0 260px"><div style="position:sticky;top:96px;display:flex;flex-direction:column;gap:10px"><p style="margin:0 0 2px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#5A6478">Calculators</p>{sides}</div></aside></main>'
    more = more_tools('Calculators for this guide', [('/', 'Time card calculator', 'Weekly hours and pay'), ('/pto-calculator/', 'PTO calculator', 'Accrual and payout'), ('/hours-to-decimal-calculator/', 'Hours to decimal', 'Convert for payroll'), ('/hours-from-now/', 'Hours from now', 'What time it will be')]).replace('margin-top:72px', 'margin-top:72px')
    body = '<div style="min-height:100vh;overflow:hidden">\n' + gheader + hero_html + main + author + more + '</div>\n' + gfooter
    h = GHEAD
    h = re.sub(r'<title>[^<]*</title>', '<title>How Many Weeks Are in a Year — TimeAndWage</title>', h, count=1)
    return h + body + '</x-dc>\n<script type="text/x-dc" data-dc-script data-props=\'{"$preview": {"width": 1440, "height": 5200}}\'>\nclass Component extends DCLogic {\n  renderVals() { return {}; }\n}\n</script>\n</body>\n</html>\n'

if __name__ == '__main__':
    open(f'{ROOT}/design/WeeksInYear.dc.html', 'w').write(weeks_guide()); print('wrote WeeksInYear')
