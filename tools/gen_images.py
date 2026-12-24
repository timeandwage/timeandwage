"""Featured images (1200x630) for guides. Run: python3 tools/gen_images.py (needs the local server on :8765 serving site/)."""
import os
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = __file__.rsplit('/tools/', 1)[0]
OUT = ROOT + '/site/assets/img/guides/'
IMGS = {
 'how-to-calculate-hours-worked': ('Guide · Hours worked', 'How to Calculate<br>Hours Worked', 'Clock out − clock in − unpaid break', [('IN', '8:30 AM'), ('OUT', '5:15 PM'), ('BREAK', '− 0:30')], ('TOTAL', '8.25 h')),
 'how-many-weeks-in-a-year': ('Guide · Work calendar', 'How Many Weeks<br>Are in a Year?', '365 ÷ 7 = 52 weeks + 1 day', [('2027', '52 weeks'), ('WORK WEEKS', '50'), ('FRIDAYS', '53')], ('LEAP YEAR', '52 + 2 days')),
 'how-many-hours-is-part-time': ('Guide · Work hours', 'How Many Hours<br>Is Part-Time?', 'No federal number. Two federal lines matter.', [('FLSA', 'Not defined'), ('ACA FULL-TIME', '30 h / week'), ('BLS FULL-TIME', '35 h / week')], ('TYPICAL PART-TIME', '20–29 h')),
 'exempt-vs-non-exempt': ('Guide · Overtime rules', 'Exempt vs<br>Non-Exempt', 'Salary basis + salary level + duties', [('SALARY LEVEL', '$684 / week'), ('PER YEAR', '$35,568'), ('NON-EXEMPT OT', '1.5× over 40 h')], ('CALIFORNIA 2026', '$70,304')),
 'how-to-calculate-overtime-pay': ('Guide · Overtime pay', 'How to Calculate<br>Overtime Pay', 'Regular rate × 1.5 × hours over 40', [('RATE', '$20.00 / h'), ('OVERTIME RATE', '$30.00 / h'), ('46 HOURS', '40 + 6 OT')], ('WEEK TOTAL', '$980.00')),
 'guides': ('TimeAndWage Guides', 'Hours and Pay,<br>Explained', 'Answer first. Worked examples. Official sources.', [('OVERTIME PAY', 'Guide'), ('PART-TIME', 'Guide'), ('EXEMPT STATUS', 'Guide')], ('WEEKS IN 2027', '52 + 1 day')),
}
def html(k, title, sub, rows, total):
    r = ''.join(f'<div class="row"><span>{a}</span><b>{b}</b></div>' for a, b in rows)
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:G;src:url(/assets/fonts/Geist-Variable.woff2)}}@font-face{{font-family:M;src:url(/assets/fonts/GeistMono-Variable.woff2)}}
*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;overflow:hidden;font-family:G;background:#041C5F;color:#fff;position:relative}}
.bg{{position:absolute;inset:0;background:radial-gradient(70% 90% at 100% 0,rgba(0,84,251,.7),transparent 62%),radial-gradient(50% 60% at 0 100%,rgba(61,126,255,.25),transparent 70%),radial-gradient(rgba(165,180,252,.16) 1.4px,transparent 1.4px);background-size:auto,auto,26px 26px}}
.ruler{{position:absolute;left:0;right:0;bottom:0;height:26px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 2px,transparent 2px 24px);opacity:.5}}
.l{{position:absolute;left:72px;top:64px;width:600px}}
.brand{{display:flex;align-items:center;gap:12px;font:700 26px G;letter-spacing:-.02em}}.brand img{{height:44px}}.brand i{{font-style:normal;color:#7EAAFF}}
.k{{margin-top:58px;font:700 18px G;letter-spacing:.14em;text-transform:uppercase;color:#FCD34D}}
h1{{margin-top:16px;font:800 70px/1.02 G;letter-spacing:-.045em}}
.s{{margin-top:24px;font:500 24px/1.35 G;color:#C9D1EA}}
.card{{position:absolute;right:70px;top:96px;width:400px;background:#F9F8F3;border-radius:18px;overflow:hidden;transform:rotate(2deg);box-shadow:0 40px 80px rgba(0,0,0,.45)}}
.top{{background:#0054FB;padding:20px 24px;font:700 18px M;letter-spacing:.2em;display:flex;justify-content:space-between}}.top span{{font-size:13px;color:#C7D2FE;letter-spacing:.1em}}
.body{{padding:14px 24px 22px;color:#041C5F}}.row{{display:flex;justify-content:space-between;padding:13px 0;font:600 18px M;border-bottom:1px solid #E6E3D8}}.row span{{font-size:14px;letter-spacing:.1em;color:#5A6478;align-self:center}}.row b{{color:#0F766E}}
.tot{{border-top:2px dashed #041C5F;margin-top:12px;padding-top:16px;display:flex;justify-content:space-between;align-items:baseline}}.tot span{{font:700 14px M;letter-spacing:.14em}}.tot b{{font:800 34px M}}
.url{{position:absolute;left:72px;bottom:56px;font:600 18px M;color:#AEB8D6;letter-spacing:.04em}}
</style></head><body><div class="bg"></div><div class="ruler"></div>
<div class="l"><div class="brand"><img src="/assets/img/logo-mark-white.png"><span>TimeAnd<i>Wage</i></span></div><p class="k">{k}</p><h1>{title}</h1><p class="s">{sub}</p></div>
<div class="card"><div class="top">TIMEANDWAGE<span>2026</span></div><div class="body">{r}<div class="tot"><span>{total[0]}</span><b>{total[1]}</b></div></div></div>
<p class="url">timeandwage.com</p></body></html>'''
os.makedirs(OUT, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg = b.new_page(viewport={'width': 1200, 'height': 630})
    for slug, a in IMGS.items():
        open(ROOT + '/site/_img.html', 'w', encoding='utf-8').write(html(*a))
        pg.goto('http://localhost:8765/_img.html?' + slug); pg.wait_for_timeout(500)
        png = OUT + slug + '.png'; pg.screenshot(path=png)
        Image.open(png).convert('RGB').save(OUT + slug + '.webp', 'WEBP', quality=86)
        print(slug, os.path.getsize(png) // 1024, 'KB png', os.path.getsize(OUT + slug + '.webp') // 1024, 'KB webp')
    b.close()
os.remove(ROOT + '/site/_img.html')
