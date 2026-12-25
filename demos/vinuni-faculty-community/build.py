"""Builds the self-contained demo pages from src/.

    python3 build.py

Both pages share the same code; MODE switches between the proposal as
written and the version with the suggested changes.
"""
import base64
import json
import hashlib
import os
import secrets
import mimetypes
import re
from pathlib import Path

HERE = Path(__file__).parent
SRC = HERE / "src"

PAGES = {
    "proposal-as-written.html": ("proposal", "Faculty Community · Proposal Demo"),
    "with-suggested-changes.html": ("revised", "Faculty Community · Revised Demo"),
    "tester.html": ("tester", "Faculty Community · Try It"),
}

FEEDBACK_URL = os.environ.get("IFC_FEEDBACK_URL", "")  # the form faculty send feedback to


def extra_js(mode: str) -> str:
    """Constants only the tester build needs: live dates and the feedback form link."""
    if mode != "tester":
        return ""
    return f"const DEMO_LIVE_DATE = true;\nconst FEEDBACK_URL = {json.dumps(FEEDBACK_URL)};"


def embed_assets(text: str) -> str:
    """Replaces {{ASSET:name}} with a data URI so each page stays one file."""
    def data_uri(match: re.Match) -> str:
        path = SRC / "assets" / match.group(1)
        mime = mimetypes.guess_type(path.name)[0]
        return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()
    return re.sub(r"\{\{ASSET:([\w./-]+)\}\}", data_uri, text)


# The hosted preview leaves out the university's name, logo and campus photos.
PUBLIC_TEXT = [
    ("const UNI = { name: 'VinUniversity', short: 'VinUni' };", "const UNI = { name: 'the university', short: 'the university' };"),
    ('<b>VinUniversity</b><span>International Faculty Community</span>', '<b>International Faculty</b><span>Community · concept demo</span>'),
    ('aria-label="VinUniversity"', 'aria-label="International Faculty Community"'),
    ('Not an official VinUniversity system', 'Not an official university system'),
    ('Signed in with VinUniversity SSO', 'Signed in with university SSO'),
    ('Faculty sign in with VinUniversity single sign-on', 'Faculty sign in with university single sign-on'),
    ('with a VinUniversity Microsoft account', 'with a university Microsoft account'),
    ('in the VinUniversity directory. Only VinUniversity faculty', 'in the university directory. Only university faculty'),
    ('with a VinUniversity account', 'with a university account'),
    ('Your VinUniversity account', 'Your university account'),
    ('your VinUniversity account', 'your university account'),
    ('VinUni SSO takes over', 'University SSO takes over'),
    ('<label>VinUniversity email', '<label>University email'),
    ('to VinUniversity processing', 'to the university processing'),
    ('Sofia leaves VinUniversity', 'Sofia leaves the university'),
    ('official VinUniversity guidance', 'official university guidance'),
    ('official VinUniversity endorsements', 'official university endorsements'),
    ('a VinUniversity endorsement', 'a university endorsement'),
    ('Official · VinUniversity', 'Official · University'),
    ('their VinUni account starts', 'their university account starts'),
    ('licences does VinUniversity already have', 'licences does the university already have'),
    ('their VinUniversity identity', 'their university identity'),
    ('before a VinUni account exists', 'before a university account exists'),
    ('her VinUni account exists', 'her university account exists'),
    ('Has no VinUni account', 'Has no university account'),
    ('employed by VinUni', 'employed by the university'),
    ('VinUni can arrange', 'The university can arrange'),
    ('`<div class="banner ph-fountain mb16"><span>VinUniversity campus, Gia Lâm, Hanoi</span></div>`', "''"),
    ("'@vinuni.edu.vn'", "'@university.example'"),
    ('linh.tran@vinuni.example', 'linh.tran@university.example'),
    ("'vinuni-ifc-demo-'", "'ifc-demo-'"),
]
PUBLIC_CSS = """
/* Hosted preview: no university logo or campus photos */
:root { --img-lawn: none; --img-facade: none; --img-fountain: none; }
.brand-mark { background: var(--navy-700); display: grid; place-items: center; }
.brand-mark::after { content: "IF"; color: #fff; font-family: var(--serif); font-weight: 700; font-size: 17px; }
.logo-full { display: none; }
.av.official { background: var(--red); }
.av.official::after { content: "U"; color: #fff; }
.hero.ph { background: radial-gradient(1200px 400px at 90% -40%, rgba(199,32,39,.45), transparent 60%), linear-gradient(120deg, var(--navy-900), var(--navy-700)); }
.signin-art { background: radial-gradient(900px 500px at 100% 0%, rgba(199,32,39,.45), transparent 60%), linear-gradient(150deg, var(--navy-950), var(--navy-700)) !important; }
"""


def build_public(css: str, data: str, tour: str, app: str) -> None:
    """Writes public/international-faculty-community.html for the hosted preview."""
    css = re.sub(r"url\(\{\{ASSET:(?!fonts/)[\w./-]+\}\}\)", "none", css) + PUBLIC_CSS
    js = data + "\n" + tour + "\n" + app
    for old, new in PUBLIC_TEXT:
        assert old in js, old
        js = js.replace(old, new)
    assert "vinuni" not in js.lower(), "university name left in the hosted build"
    shell = (SRC / "shell-public.html").read_text(encoding="utf-8")
    page = embed_assets(shell.replace("{{CSS}}", css).replace("{{DATA}}\n{{TOUR}}\n{{APP}}", js))
    page = page.replace("{{GATE}}", "").replace("{{MODE}}", "revised")
    out = HERE / "public" / "international-faculty-community-unbranded.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(page, encoding="utf-8")
    print(f"wrote public/{out.name} ({len(page) // 1024} KB)")


def write_site(filename: str, html: str) -> None:
    """site/ is what Vercel serves: the three pages, kept out of search results.
    site/vercel.json makes the revised demo the home page."""
    site = HERE / "site"
    site.mkdir(exist_ok=True)
    tag = '<meta name="robots" content="noindex">'
    html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + tag, 1)
    assert tag in html, filename
    (site / filename).write_text(html, encoding="utf-8")


def build_gated(css: str, data: str, tour: str, app: str) -> None:
    """Writes the branded, password-protected tester build for hosting.

    Runs only when IFC_DEMO_PASSWORD is set. The password itself is never
    written anywhere; the page holds a salted SHA-256 fingerprint of it.
    """
    password = os.environ.get("IFC_DEMO_PASSWORD")
    if not password:
        print("skipped public/international-faculty-community.html (set IFC_DEMO_PASSWORD to build it)")
        return
    salt = secrets.token_hex(8)
    digest = hashlib.sha256((salt + password).encode()).hexdigest()
    gate = f'const GATE_HASH = "{digest}";\nconst GATE_SALT = "{salt}";\n' + extra_js("tester")
    shell = (SRC / "shell-public.html").read_text(encoding="utf-8")
    page = shell.replace("{{CSS}}", css).replace("{{DATA}}\n{{TOUR}}\n{{APP}}", data + "\n" + tour + "\n" + app)
    page = embed_assets(page.replace("{{GATE}}", gate).replace("{{MODE}}", "tester"))
    assert password not in page
    out = HERE / "public" / "international-faculty-community.html"
    out.write_text(page, encoding="utf-8")
    print(f"wrote public/{out.name} ({len(page) // 1024} KB, password-protected)")


HUB = SRC / "hub"
HUB_BRAND = {
    "branded": ('const BRAND = { name: "VinUniversity", short: "VinUni", mark: "{{ASSET:vinuni-v.png}}", logo: "{{ASSET:vinuni-logo.png}}", '
                'photo: "{{ASSET:facade.webp}}", rail: "VINUNIVERSITY", portal: "VinUni portal", portalVi: "cổng thông tin VinUni", '
                'domain: "vinuni.edu.vn", years: n => n + (n === 1 ? " year" : " years") + " at VinUni" };'),
    "public": ('const BRAND = { name: "University", short: "Campus", mark: "", logo: "", photo: "", rail: "FACULTY HUB", '
               'portal: "university portal", portalVi: "cổng thông tin trường", domain: "university.example", '
               'years: n => n + (n === 1 ? " year" : " years") + " here" };'),
}


def build_hub() -> None:
    """Faculty Hub demo (v3 plan: a faculty channel in the university portal).
    faculty-hub.html is branded, for meetings; public/faculty-hub*.html leave out the university's
    name and logo for the hosted preview. The gated copy is built only when IFC_DEMO_PASSWORD is set."""
    app_js = (SRC / "app.js").read_text(encoding="utf-8")
    icons = re.search(r"const ICONS = \{.*?\n\};", app_js, re.S).group(0)
    sha = re.search(r"function sha256hex\(msg\) \{.*?\n\}\n", app_js, re.S).group(0)
    css = (SRC / "fonts.css").read_text(encoding="utf-8") + (HUB / "hub.css").read_text(encoding="utf-8")
    shell = (HUB / "shell.html").read_text(encoding="utf-8")
    data = (HUB / "data.js").read_text(encoding="utf-8")
    app = (HUB / "hub.js").read_text(encoding="utf-8")

    def page(brand: str, gate: str = "") -> str:
        icon = '<link rel="icon" href="{{ASSET:vinuni-v.png}}">' if brand == "branded" else ""
        html = (shell.replace("{{ICON}}", icon).replace("{{CSS}}", css).replace("{{BRAND}}", HUB_BRAND[brand])
                .replace("{{GATE}}", gate).replace("{{ICONS}}", icons).replace("{{SHA}}", sha)
                .replace("{{DATA}}", data).replace("{{APP}}", app))
        return embed_assets(html)

    html = page("branded")
    (HERE / "faculty-hub.html").write_text(html, encoding="utf-8")
    write_site("faculty-hub.html", html)
    print(f"wrote faculty-hub.html ({len(html) // 1024} KB)")
    pub = page("public")
    assert "vinuni" not in pub.lower(), "university name left in the hosted Faculty Hub build"
    (HERE / "public" / "faculty-hub-unbranded.html").write_text(pub, encoding="utf-8")
    print(f"wrote public/faculty-hub-unbranded.html ({len(pub) // 1024} KB)")
    password = os.environ.get("IFC_DEMO_PASSWORD")
    if not password:
        print("skipped public/faculty-hub.html (set IFC_DEMO_PASSWORD to build it)")
        return
    salt = secrets.token_hex(8)
    digest = hashlib.sha256((salt + password).encode()).hexdigest()
    gated = page("public", f'const GATE_HASH = "{digest}";\nconst GATE_SALT = "{salt}";')
    assert "vinuni" not in gated.lower()
    (HERE / "public" / "faculty-hub.html").write_text(gated, encoding="utf-8")
    print(f"wrote public/faculty-hub.html ({len(gated) // 1024} KB, password-protected)")


def main() -> None:
    shell = (SRC / "shell.html").read_text(encoding="utf-8")
    css = (SRC / "fonts.css").read_text(encoding="utf-8") + (SRC / "styles.css").read_text(encoding="utf-8")
    data = (SRC / "data.js").read_text(encoding="utf-8")
    app = (SRC / "app.js").read_text(encoding="utf-8")
    tour = (SRC / "tour.js").read_text(encoding="utf-8")
    for filename, (mode, title) in PAGES.items():
        html = (shell.replace("{{TITLE}}", title).replace("{{MODE}}", mode).replace("{{EXTRA}}", extra_js(mode))
                .replace("{{CSS}}", css).replace("{{DATA}}", data).replace("{{TOUR}}", tour)
                .replace("{{APP}}", app))
        html = embed_assets(html)
        (HERE / filename).write_text(html, encoding="utf-8")
        write_site(filename, html)
        print(f"wrote {filename} ({len(html) // 1024} KB)")
    build_public(css, data, tour, app)
    build_gated(css, data, tour, app)
    compare = (SRC / "compare.html").read_text(encoding="utf-8")
    compare = embed_assets(compare.replace("{{CSS}}", css).replace("{{TOUR}}", tour))
    (HERE / "compare.html").write_text(compare, encoding="utf-8")
    write_site("compare.html", compare)
    print("wrote compare.html")
    build_hub()


if __name__ == "__main__":
    main()
