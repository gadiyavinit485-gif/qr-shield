from features import get_host, extract_features, FEATURE_NAMES

links = [
    "https://paytm-verify.xyz/login",
    "https://www.wikipedia.org",
    "https://amaz0n.in/offer",
    "https://secure.login.paytm.com.example.xyz/update",
]

print(FEATURE_NAMES)
for link in links:
    host = get_host(link)
    print(extract_features(host), "|", host)