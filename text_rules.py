import re
import tldextract


def check_text(text):
    score = 0
    reasons = []
    low = text.lower()

    # Rule 1: a web address hidden without http (example: "bit.ly/abc", "paytm-verify.xyz")
    looks_like_domain = re.search(r"\b[a-z0-9\-]+(\.[a-z0-9\-]+)*\.[a-z]{2,}(/\S*)?", low)
    if looks_like_domain:
        parts = tldextract.extract(looks_like_domain.group(0))
        if parts.suffix != "":
            score += 15
            reasons.append("Text contains a web address without http or https")

    # Rule 2: pressure words
    words = ["urgent", "verify", "kyc", "otp", "prize", "winner", "lottery",
             "blocked", "suspended", "refund", "reward"]
    found = []
    for w in words:
        if w in low:
            found.append(w)
    if len(found) > 0:
        score += 20
        reasons.append("Pressure or bait words: " + ", ".join(found))

    return score, reasons


def check_phone(text):
    score = 0
    reasons = []
    number = text[4:].strip()
    digits = re.sub(r"\D", "", number)

    # Rule 1: number is too short or too long to be real
    if len(digits) < 7 or len(digits) > 15:
        score += 25
        reasons.append("Phone number has an unusual length")

    # Rule 2: premium or international pattern
    if number.startswith("+") and not number.startswith("+91"):
        score += 15
        reasons.append("International number outside India")

    return score, reasons


def check_sms(text):
    score = 20
    reasons = ["QR will prepare an SMS. Check the number and message before sending"]

    low = text.lower()
    if "http://" in low or "https://" in low or "www." in low:
        score += 20
        reasons.append("SMS text contains a link")

    return score, reasons