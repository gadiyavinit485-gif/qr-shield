from classifier import classify
from url_rules import check_link
from upi_rules import parse_upi, check_upi
from wifi_rules import parse_wifi, check_wifi
from brands import check_brand
from network_checks import check_shortener, check_redirect, check_domain_age
from text_rules import check_text, check_phone, check_sms
from ml_model import ml_probability


def get_verdict(score):
    if score < 30:
        return "SAFE"
    elif score < 60:
        return "SUSPICIOUS"
    else:
        return "DANGEROUS"


def analyze(text, network=True):
    text = text.strip()
    kind = classify(text)
    details = {}
    ml = None

    if kind == "Payment":
        score, reasons = check_upi(text)
        details = parse_upi(text)
    elif kind == "Wi-Fi":
        score, reasons = check_wifi(text)
        details = parse_wifi(text)
    else:
        low = text.lower()
        if low.startswith(("http://", "https://")):
            score, reasons = check_link(text)
            checks = [check_brand, check_shortener]
            if network:
                checks += [check_redirect, check_domain_age]
            for check in checks:
                s, r = check(text)
                score += s
                reasons += r
            ml = ml_probability(text)
        elif low.startswith("tel:"):
            score, reasons = check_phone(text)
        elif low.startswith(("sms:", "smsto:")):
            score, reasons = check_sms(text)
        elif low.startswith("mailto:"):
            score, reasons = 0, []
        else:
            score, reasons = check_text(text)

    score = min(score, 100)
    if len(reasons) == 0:
        reasons = ["No red flags found"]

    return {
        "type": kind,
        "content": text,
        "details": details,
        "score": score,
        "verdict": get_verdict(score),
        "reasons": reasons,
        "ml": ml,
    }