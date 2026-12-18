from url_rules import check_link

links = [
    "https://www.wikipedia.org",
    "http://paytm-verify.xyz/login",
    "https://google.com@evil.com/login",
    "http://192.168.1.5/login-verify",
    "https://secure.login.paytm.com.example.xyz/update",

]

for link in links:
    score, reasons = check_link(link)
    print("Link:   ", link)
    print("Score:  ", score)
    print("Reasons:", reasons)
    print()