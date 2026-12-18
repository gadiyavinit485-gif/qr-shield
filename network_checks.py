import requests
import tldextract
from datetime import datetime
from brands import REAL_DOMAINS

SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "cutt.ly",
              "rb.gy", "is.gd", "shorturl.at", "ow.ly"]


def registered_domain(link):
    parts = tldextract.extract(link)
    if parts.suffix == "":
        return ""
    return (parts.domain + "." + parts.suffix).lower()


def check_shortener(link):
    if registered_domain(link) in SHORTENERS:
        return 20, ["Short link hides the real destination"]
    return 0, []


def check_redirect(link):
    start = registered_domain(link)
    if start == "" or start in REAL_DOMAINS:
        return 0, []
    try:
        response = requests.head(link, allow_redirects=True, timeout=5)
    except Exception:
        return 0, []
    end = registered_domain(response.url)
    if end != "" and end != start:
        return 25, ["Link redirects to a different website: " + end]
    return 0, []


def check_domain_age(link):
    domain = registered_domain(link)
    if domain == "" or domain in REAL_DOMAINS:
        return 0, []
    try:
        import whois
        created = whois.whois(domain).creation_date
    except Exception:
        return 0, []

    if isinstance(created, list):
        created = created[0] if created else None
    if not isinstance(created, datetime):
        return 0, []

    age = (datetime.now() - created.replace(tzinfo=None)).days
    if age < 30:
        return 35, ["Website is only " + str(age) + " days old"]
    if age < 180:
        return 15, ["Website is less than 6 months old"]
    return 0, []