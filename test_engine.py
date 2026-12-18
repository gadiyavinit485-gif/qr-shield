from engine import analyze

samples = [
    "https://www.wikipedia.org",
    "http://paytm-verify.xyz/login",
    "upi://pay?pa=shop@okaxis&pn=Ravi",
    "upi://collect?pa=abc@upi&pn=Shop&am=999",
    "WIFI:T:nopass;S:Free_Airport_WiFi;;",
    "WIFI:T:WPA;S:HomeNet;P:pass1234;;",
]

for s in samples:
    r = analyze(s)
    print("Type:   ", r["type"])
    print("Content:", r["content"])
    print("Details:", r["details"])
    print("Score:  ", r["score"], "->", r["verdict"])
    print("Reasons:", r["reasons"])
    print()