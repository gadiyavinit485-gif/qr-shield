from wifi_rules import parse_wifi, check_wifi

samples = [
    "WIFI:T:WPA;S:HomeNet;P:pass1234;;",
    "WIFI:T:nopass;S:CafeNet;;",
    "WIFI:T:nopass;S:Free_Airport_WiFi;;",
    "WIFI:T:WEP;S:OldRouter;P:12345;;",
    "WIFI:T:WPA;S:Public_Net;P:abc12345;H:true;;",
    "WIFI:T:WPA;P:abc12345;;",
    "wifi:T:nopass;S:Free_WiFi;;",
    "WIFI:S:Cafe;;",
]

for s in samples:
    score, reasons = check_wifi(s)
    print("QR:     ", s)
    print("Details:", parse_wifi(s))
    print("Score:  ", score)
    print("Reasons:", reasons)
    print()