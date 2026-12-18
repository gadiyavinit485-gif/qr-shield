from classifier import classify

samples = [
    "https://www.wikipedia.org",
    "upi://pay?pa=shop@okaxis&pn=Ravi&am=500",
    "UPI://pay?pa=shop@okaxis",
    "WIFI:T:WPA;S:HomeNet;P:pass1234;;",
    "  wifi:T:nopass;S:Free_WiFi;;  ",
    "Hello, this is just text",
    "tel:+919876543210",
]

for s in samples:
    print(classify(s), "<-", s)