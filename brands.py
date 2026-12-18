import re
import tldextract
from rapidfuzz.distance import Levenshtein

# Real websites of well-known brands
REAL_DOMAINS = [
    "paytm.com", "phonepe.com", "sbi.co.in", "onlinesbi.sbi",
    "hdfcbank.com", "icicibank.com", "axisbank.com", "kotak.com",
    "irctc.co.in", "amazon.in", "amazon.com", "flipkart.com",
    "google.com", "npci.org.in", "bhimupi.org.in", "jio.com",
    "airtel.in", "myntra.com", "swiggy.com", "zomato.com",
]

# Brand names only: "paytm", "sbi", "amazon", ...
BRAND_NAMES = []
for d in REAL_DOMAINS:
    name = d.split(".")[0]
    if name not in BRAND_NAMES:
        BRAND_NAMES.append(name)


def normalize(name):
    name = name.replace("rn", "m")
    name = name.replace("vv", "w")
    name = name.replace("0", "o")
    name = name.replace("1", "l")
    return name


def check_brand(link):
    parts = tldextract.extract(link)

    # IP addresses and unknown endings have no brand to compare
    if parts.suffix == "":
        return 0, []

    registered = (parts.domain + "." + parts.suffix).lower()
    if registered in REAL_DOMAINS:
        return 0, []

    name = parts.domain.lower()

    # Check 1: look-alike characters (paytrn -> paytm, amaz0n -> amazon)
    fixed = normalize(name)
    if fixed != name and fixed in BRAND_NAMES:
        return 40, ["Looks like '" + fixed + "' but is a different website (possible fake)"]

    # Check 2: one-letter typo of a brand (gooogle -> google)
    for brand in BRAND_NAMES:
        if len(brand) >= 5 and Levenshtein.distance(name, brand) == 1:
            return 40, ["Name is one letter away from '" + brand + "' (possible fake)"]

    # Check 3: brand name used inside someone else's domain
    pieces = re.split(r"[.\-]", parts.subdomain.lower() + "." + name)
    for brand in BRAND_NAMES:
        if brand in pieces:
            return 35, ["Contains the brand name '" + brand + "' but is not the real website"]

    return 0, []