from urllib.parse import urlparse, parse_qs


def parse_upi(text):
    query = parse_qs(urlparse(text.strip()).query)
    details = {
        "upi_id": query.get("pa", [""])[0],
        "name": query.get("pn", [""])[0],
        "amount": query.get("am", [""])[0],
        "note": query.get("tn", [""])[0],
    }
    return details


def check_upi(text):
    score = 0
    reasons = []

    details = parse_upi(text)
    action = urlparse(text.strip()).netloc.lower()

    # Rule 1: UPI ID missing or wrongly formed
    if details["upi_id"] == "":
        score += 40
        reasons.append("No UPI ID found in this payment QR")
    elif "@" not in details["upi_id"]:
        score += 25
        reasons.append("UPI ID is not in the form name@bank")

    # Rule 2: no payee name
    if details["name"] == "":
        score += 15
        reasons.append("No payee name is shown")

    # Rule 3 and 4: amount
    if details["amount"] != "":
        score += 20
        reasons.append("Amount is pre-filled: " + details["amount"])
        try:
            if float(details["amount"]) > 10000:
                score += 15
                reasons.append("Large amount (above 10000)")
        except ValueError:
            score += 10
            reasons.append("Amount is not a valid number")

    # Rule 5: collect request
    if action == "collect":
        score += 40
        reasons.append("Collect request: you would be paying, not receiving")

    # Rule 6: bait words in name or note
    bait = ["refund", "prize", "reward", "cashback", "lottery", "winner"]
    words_text = (details["name"] + " " + details["note"]).lower()
    found = []
    for w in bait:
        if w in words_text:
            found.append(w)
    if len(found) > 0:
        score += 20
        reasons.append("Bait words in name or note: " + ", ".join(found))

    return score, reasons