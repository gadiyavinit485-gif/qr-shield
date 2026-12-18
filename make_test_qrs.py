import os
import cv2
import qrcode
from engine import analyze

tests = [
    # (file name, QR text, expected score)
    # ---- Normal: websites, text, phone ----
    ("web_wikipedia", "https://www.wikipedia.org", 0),
    ("web_irctc", "https://www.irctc.co.in/nget/train-search", 15),
    ("web_long_honest", "https://www.example.com/products/category/electronics/mobiles/accessories/page1", 10),
    ("web_paytm_verify", "http://paytm-verify.xyz/login", 50),
    ("web_at_trick", "https://google.com@evil.com/login", 40),
    ("web_ip_login", "http://192.168.1.5/login-verify", 65),
    ("web_ip_port", "http://10.0.0.7:8080/pay", 50),
    ("web_subdomains", "https://secure.login.paytm.com.example.xyz/update", 45),
    ("web_prize_click", "http://win-free-prize.click/claim-reward", 50),
    ("web_lookalike_gap", "https://paytrn.com/login", 15),
    ("web_shortener_gap", "https://bit.ly/3xyz", 0),
    ("text_plain", "Hello, this is just text", 20),
    ("phone_tel", "tel:+919876543210", 20),
    # ---- Payment: UPI ----
    ("upi_shop_real", "upi://pay?pa=9876543210@paytm&pn=Anil%20Tea%20Stall&cu=INR", 0),
    ("upi_named", "upi://pay?pa=ravi.kumar@okhdfcbank&pn=Ravi%20Kumar", 0),
    ("upi_amount", "upi://pay?pa=shop@okaxis&pn=Sharma%20Store&am=250&tn=Groceries", 20),
    ("upi_big", "upi://pay?pa=biz@upi&pn=Big%20Mart&am=25000", 35),
    ("upi_bad_amount", "upi://pay?pa=shop@okaxis&pn=Shop&am=abc", 30),
    ("upi_no_name_bait", "upi://pay?pa=shop@okaxis&am=5000&tn=Prize", 55),
    ("upi_collect_scam", "upi://collect?pa=refund.helpdesk@upi&pn=Refund%20Desk&am=4999&tn=Cashback", 80),
    ("upi_no_id", "upi://pay?pn=Ravi", 40),
    ("upi_bad_id", "upi://pay?pa=ravi&pn=Ravi", 25),
    # ---- Wi-Fi ----
    ("wifi_home", "WIFI:T:WPA;S:HomeNet;P:pass1234;;", 0),
    ("wifi_wpa2", "WIFI:T:WPA2;S:OfficeNet;P:Office@123;;", 0),
    ("wifi_open_cafe", "WIFI:T:nopass;S:Cafe_Guest;;", 40),
    ("wifi_free_airport", "WIFI:T:nopass;S:Free_Airport_WiFi;;", 55),
    ("wifi_wep", "WIFI:T:WEP;S:OldRouter;P:12345;;", 30),
    ("wifi_public_hidden", "WIFI:T:WPA;S:Public_Net;P:abc12345;H:true;;", 25),
    ("wifi_worst", "WIFI:T:nopass;S:Free_Public_WiFi;H:true;;", 65),
    ("wifi_no_security", "WIFI:S:NoSecurity;;", 40),
]

os.makedirs("test_qrs", exist_ok=True)
detector = cv2.QRCodeDetector()
passed = 0

for name, text, expected in tests:
    path = "test_qrs/" + name + ".png"
    qrcode.make(text).save(path)

    image = cv2.imread(path)
    read_text, points, _ = detector.detectAndDecode(image)

    result = analyze(text)
    score_ok = (result["score"] == expected)
    read_ok = (read_text == text)

    if score_ok and read_ok:
        passed += 1
        status = "PASS"
    else:
        status = "FAIL"

    print(status, name, "| type:", result["type"], "| score:", result["score"],
          "| expected:", expected, "| read back:", read_ok)

print()
print(passed, "of", len(tests), "passed")