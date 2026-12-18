import qrcode

text="https://www.wikipedia.org"   # http://paytm-verify.xyz/login (testing)  https://www.wikipedia.org upi://pay?pa=shop@okaxis&pn=Ravi&am=500
image= qrcode.make(text)
image.save("test.png")
print("Qr created for",text)