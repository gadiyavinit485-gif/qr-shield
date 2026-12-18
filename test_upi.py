from upi_rules import parse_upi, check_upi

samples = [
    "upi://pay?pa=shop@okaxis&pn=Ravi",
    "upi://pay?pa=shop@okaxis&pn=Ravi&am=500&tn=Lunch",
    "upi://pay?pa=abc@upi&pn=Shop&am=25000",
    "upi://collect?pa=abc@upi&pn=Shop&am=999",
    "upi://pay?pa=abc@upi&am=5000&tn=Refund",
    "upi://pay?pn=Ravi",
    "upi://pay?pa=ravi&pn=Ravi",
]

for s in samples:
    score, reasons = check_upi(s)
    print("QR:     ", s)
    print("Details:", parse_upi(s))
    print("Score:  ", score)
    print("Reasons:", reasons)
    print()