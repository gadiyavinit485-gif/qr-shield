import csv
import random
import zipfile
from features import get_host, extract_features, FEATURE_NAMES

random.seed(1)
MAX_EACH = 5000


def strip_www(host):
    if host.startswith("www."):
        return host[4:]
    return host


# ---------- Phishing hosts ----------
phish_files = ["data/openphish.txt", "data/phishing_links_active.txt"]
phish_set = set()

for path in phish_files:
    try:
        with open(path, encoding="utf-8", errors="ignore") as f:
            for line in f:
                line = line.strip()
                if line.startswith(("http://", "https://")):
                    host = strip_www(get_host(line))
                    if host != "":
                        phish_set.add(host)
    except FileNotFoundError:
        print("Not found, skipped:", path)

phish_hosts = sorted(phish_set)
random.shuffle(phish_hosts)
phish_hosts = phish_hosts[:MAX_EACH]

# ---------- Safe hosts ----------
safe_all = []
with zipfile.ZipFile("data/top-1m.csv.zip") as z:
    inner_name = z.namelist()[0]
    with z.open(inner_name) as f:
        for i, raw in enumerate(f):
            if i >= 50000:
                break
            parts = raw.decode("utf-8").strip().split(",")
            if len(parts) == 2:
                safe_all.append(parts[1].lower())

safe_all = [h for h in safe_all if h not in phish_set]
safe_hosts = random.sample(safe_all, len(phish_hosts))

# ---------- Write the table ----------
with open("data/dataset.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(FEATURE_NAMES + ["label", "host"])
    for h in phish_hosts:
        writer.writerow(extract_features(h) + [1, h])
    for h in safe_hosts:
        writer.writerow(extract_features(h) + [0, h])

print("Phishing hosts:", len(phish_hosts))
print("Safe hosts:    ", len(safe_hosts))
print("Saved data/dataset.csv")