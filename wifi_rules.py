def parse_wifi(text):
    body = text.strip()[5:]
    details = {"security": "", "name": "", "password": "", "hidden": ""}

    for part in body.split(";"):
        if part.startswith("T:"):
            details["security"] = part[2:]
        elif part.startswith("S:"):
            details["name"] = part[2:]
        elif part.startswith("P:"):
            details["password"] = part[2:]
        elif part.startswith("H:"):
            details["hidden"] = part[2:]

    return details


def check_wifi(text):
    score = 0
    reasons = []

    details = parse_wifi(text)
    security = details["security"].upper()
    name = details["name"].lower()

    # Rule 1 and 2: weak or no security
    if security in ("", "NOPASS"):
        score += 40
        reasons.append("Open network: no password, others can spy on your data")
    elif security == "WEP":
        score += 30
        reasons.append("WEP security is old and easy to break")

    # Rule 3: no network name
    if details["name"] == "":
        score += 20
        reasons.append("Network has no name")

    # Rule 4: bait names
    bait = ["free", "public"]
    found = []
    for w in bait:
        if w in name:
            found.append(w)
    if len(found) > 0:
        score += 15
        reasons.append("Network name looks like bait: " + ", ".join(found))

    # Rule 5: hidden network
    if details["hidden"].lower() == "true":
        score += 10
        reasons.append("Hidden network")

    return score, reasons