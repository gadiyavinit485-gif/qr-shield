import re
def check_link(link):
    score = 0
    reasons = []

    # Rule 1: no HTTPS
    if not link.lower().startswith("https://"):
        score += 20
        reasons.append("Link does not use HTTPS")

    # Rule 2: @ symbol can hide the real website
    if "@" in link:
        score += 25
        reasons.append("Contains @, which can hide the real website")

    # Rule 3: very long link
    if len(link) > 75:
        score += 10
        reasons.append("Unusually long link")

    # Rule 4: suspicious words
    words = ["login", "verify", "update", "kyc", "reward",
             "secure", "refund", "prize"]
    found = []
    for w in words:
        if w in link.lower():
            found.append(w)
    if len(found) > 0:
        score += 15
        reasons.append("Suspicious words: " + ", ".join(found))

        # Get the domain (website name) from the link
    domain = link.split("//")[-1].split("/")[0].lower()

    # Rule 5: IP address instead of a website name
    if re.fullmatch(r"[\d.]+(:\d+)?", domain):
        score += 30
        reasons.append("Uses an IP address instead of a website name")

    # Rule 6: too many dots (many subdomains)
    elif domain.count(".") >= 3:
        score += 15
        reasons.append("Too many subdomains in the website name")

    # Rule 7: ending often used by scammers
    bad_endings = [".xyz", ".top", ".tk", ".ml", ".click", ".buzz"]
    for ending in bad_endings:
        if domain.endswith(ending):
            score += 15
            reasons.append("Website ending " + ending + " is often used by scammers")

    return score, reasons
