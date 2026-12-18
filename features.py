import re
import tldextract

BAD_ENDINGS = ["xyz", "top", "tk", "ml", "click", "buzz"]
WORDS = ["login", "verify", "update", "kyc", "reward",
         "secure", "refund", "prize", "bank"]

FEATURE_NAMES = [
    "host_length", "dots", "hyphens", "digits_in_name",
    "subdomain_labels", "bad_ending", "suspicious_word", "is_ip",
]


def get_host(link):
    rest = link.split("//")[-1].split("/")[0].lower()
    rest = rest.split("@")[-1]
    return rest.split(":")[0]


def extract_features(host):
    parts = tldextract.extract(host)
    labels = parts.subdomain.split(".") if parts.subdomain else []

    has_word = 0
    for w in WORDS:
        if w in host:
            has_word = 1

    return [
        len(host),
        host.count("."),
        host.count("-"),
        sum(1 for c in parts.domain if c.isdigit()),
        len(labels),
        1 if parts.suffix in BAD_ENDINGS else 0,
        has_word,
        1 if re.fullmatch(r"[\d.]+", host) else 0,
    ]