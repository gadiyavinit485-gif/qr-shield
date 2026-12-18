def classify(text):
    low = text.strip().lower()

    if low.startswith("upi://"):
        return "Payment"
    if low.startswith("wifi:"):
        return "Wi-Fi"
    return "Normal"