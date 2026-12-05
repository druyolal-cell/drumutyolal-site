import copy
import functools
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit
import xml.etree.ElementTree as ET
from bs4 import BeautifulSoup, Comment, NavigableString
from argostranslate import package, translate

BASE = "https://drumutyolal.com"
LANGS = {"tr": "Türkçe", "en": "English", "fr": "Français"}
LABELS = {"tr": "Site dili", "en": "Website language", "fr": "Langue du site"}
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
ET.register_namespace("", NS)

def install_models():
    package.update_package_index()
    available = {(p.from_code, p.to_code): p for p in package.get_available_packages()}
    if ("tr", "en") not in available or ("en", "fr") not in available:
        raise RuntimeError("The required translation models are unavailable")
    pairs = [("tr", "en"), ("tr", "fr") if ("tr", "fr") in available else ("en", "fr")]
    for pair in pairs:
        package.install_from_path(available[pair].download())

@functools.lru_cache(maxsize=None)
def translated(text, target):
    if not any(c.isalpha() for c in text):
        return text
    return translate.translate(text, "tr", target)

def document_path(url):
    return Path("index.html" if url == "/" else url.strip("/") + ".html")

def localized(path, lang):
    if lang == "tr":
        return path
    return "/" + lang + ("" if path == "/" else path)

def normalize(path):
    if path == "/index.html":
        return "/"
    return path.rstrip("/").removesuffix(".html") or "/"

def make_picker(soup, lang, path):
    nav = soup.select_one("header .nav-wrap")
    if nav is None:
        raise RuntimeError(f"No header on {path}")
    for item in soup.select(".header-language, .site-language, [aria-label='Diğer dillerde iletişim bilgileri'], [aria-label='Dil seçenekleri']"):
        item.decompose()
    widget = soup.new_tag("details", attrs={"class": "header-language", "translate": "no"})
    summary = soup.new_tag("summary", attrs={"aria-label": f"{LABELS[lang]}: {LANGS[lang]}"})
    summary.string = lang.upper()
    widget.append(summary)
    menu = soup.new_tag("div")
    for language, label in LANGS.items():
        link = soup.new_tag("a", href=localized(path, language), lang=language, hreflang=language)
        link.string = label
        if language == lang:
            link["aria-current"] = "page"
        menu.append(link)
    widget.append(menu)
    nav.append(widget)
    if not soup.select_one("link[href*='language-menu.css']"):
        soup.head.append(soup.new_tag("link", rel="stylesheet", href="/css/language-menu.css?v=2"))

def url_metadata(soup, lang, route):
    for link in soup.select('link[rel="alternate"][hreflang], link[rel="canonical"]'):
        link.decompose()
    soup.head.append(soup.new_tag("link", rel="canonical", href=BASE + localized(route, lang)))
    for language in LANGS:
        soup.head.append(soup.new_tag("link", rel="alternate", hreflang=language, href=BASE + localized(route, language)))
    soup.head.append(soup.new_tag("link", rel="alternate", hreflang="x-default", href=BASE + route))

def translate_html(soup, lang):
    skip = {"script", "style", "noscript", "svg", "code", "pre"}
    for node in list(soup.find_all(string=True)):
        parent = node.parent
        value = str(node)
        if isinstance(node, Comment) or not value.strip() or parent is None:
            continue
        if any(p.name in skip or p.get("translate") == "no" for p in [parent, *parent.parents]):
            continue
        trimmed = value.strip()
        if "@" in trimmed or trimmed.startswith(("http://", "https://")):
            continue
        idx = value.index(trimmed)
        node.replace_with(NavigableString(value[:idx] + translated(trimmed, lang) + value[idx + len(trimmed):]))
    for tag in soup.find_all(True):
        if tag.name in skip or tag.get("translate") == "no":
            continue
        for key in ("alt", "placeholder", "aria-label", "title"):
            if tag.get(key) and not tag.get("class", []) == ["header-language"]:
                tag[key] = translated(tag[key], lang)
        if tag.name == "meta" and (tag.get("name") == "description" or tag.get("property") in ("og:title", "og:description")):
            if tag.get("content"):
                tag["content"] = translated(tag["content"], lang)
    for tag in soup.select('script[type="application/ld+json"]'):
        tag.decompose()

def rewrite_assets(soup):
    for tag in soup.find_all(["img", "script", "source", "link"]):
        attrs = ("src", "href") if tag.name == "link" else ("src",)
        for attr in attrs:
            val = tag.get(attr)
            if val and val.startswith(("../", "./", "css/", "images/", "js/")):
                tag[attr] = "/" + val.removeprefix("./").removeprefix("../")
        if tag.get("srcset"):
            candidates = tag["srcset"].split(",")
            tag["srcset"] = ",".join(part.replace("../images/", "/images/") for part in candidates)

def rewrite_links(soup, lang, routes):
    for a in soup.select("a[href]"):
        if a.find_parent(class_="header-language"):
            continue
        parts = urlsplit(a["href"])
        if parts.netloc not in ("", "drumutyolal.com", "www.drumutyolal.com") or parts.scheme not in ("", "https", "http"):
            continue
        if not parts.path.startswith("/"):
            continue
        route = normalize(parts.path)
        if route in routes:
            a["href"] = urlunsplit(("", "", localized(route, lang), parts.query, parts.fragment))

def main():
    install_models()
    sitemap = ET.parse("sitemap.xml")
    root = sitemap.getroot()
    routes = {}
    for entry in list(root):
        link = entry.find(f"{{{NS}}}loc").text
        route = urlsplit(link).path
        if route.split("/")[1] in ("en", "fr"):
            root.remove(entry)
            continue
        routes[route] = entry
    if len(routes) != 36:
        raise RuntimeError(f"Expected 36 source URLs, found {len(routes)}")

    originals = {p: document_path(p).read_text(encoding="utf-8") for p in routes}
    for route, html in originals.items():
        for lang in LANGS:
            destination = localized(route, lang)
            page = BeautifulSoup(html, "html.parser")
            if lang != "tr":
                translate_html(page, lang)
                rewrite_assets(page)
                rewrite_links(page, lang, routes)
                page.html["lang"] = lang
                for meta in page.select('meta[property="og:url"]'):
                    meta["content"] = BASE + destination
            make_picker(page, lang, route)
            url_metadata(page, lang, route)
            path = document_path(destination)
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(str(page), encoding="utf-8")
            if lang != "tr":
                item = copy.deepcopy(routes[route])
                item.find(f"{{{NS}}}loc").text = BASE + destination
                root.append(item)
        print(f"Generated three versions: {route}", flush=True)
    if len(root) != 108:
        raise RuntimeError(f"Expected 108 URLs, found {len(root)}")
    ET.indent(sitemap, space="  ")
    sitemap.write("sitemap.xml", encoding="UTF-8", xml_declaration=True)

if __name__ == "__main__":
    main()
