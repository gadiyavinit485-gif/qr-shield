// =====================================================
// QR Shield - script.js  (3 languages + simple view)
// =====================================================

const STORAGE_KEY = "qrshield_guardian";
const LANG_KEY = "qrshield_lang";
const SIMPLE_KEY = "qrshield_simple";
const ALERT_LIMIT = 50;
const SPEECH_LANG = { en: "en-IN", hi: "hi-IN", mr: "mr-IN" };
const EMOJI = { SAFE: "✅", SUSPICIOUS: "⚠️", DANGEROUS: "⛔" };

// ---------- Texts in each language ----------
const STRINGS = {
  en: {
    settings: "Settings",
    simpleLabel: "Simple view", on: "On", off: "Off",
    checkTitle: "Check a QR code",
    checkSub: "Scan or upload a QR code before you trust it.",
    scan: "Scan QR", stopScan: "Stop scanning", upload: "Upload QR",
    pointCamera: "Point the camera at a QR code.",
    threat: "Threat level", safeEnd: "0% safe", dangerEnd: "100% dangerous",
    details: "Details", why: "Why this result",
    listen: "Listen", showFull: "Show full details", hideFull: "Hide full details",
    type_Payment: "Payment", type_WiFi: "Wi-Fi", type_Normal: "Normal",
    verdict_SAFE: "SAFE", verdict_SUSPICIOUS: "SUSPICIOUS", verdict_DANGEROUS: "DANGEROUS",
    advice_SAFE: "Low risk. No major warning signs found.",
    advice_SUSPICIOUS: "Medium risk. Be careful before you continue.",
    advice_DANGEROUS: "High risk. Do not pay, connect or open this.",
    mlLine: "ML estimate: {n}% (based on the website name only, experimental)",
    lblPayee: "Payee name", lblUpi: "UPI ID", lblAmount: "Amount", lblNote: "Note",
    lblNetwork: "Network name", lblSecurity: "Security", lblHidden: "Hidden network",
    simple_SAFE: "This looks safe.",
    simple_SUSPICIOUS_Payment: "Be careful. Do not pay until you ask someone you trust.",
    simple_SUSPICIOUS_WiFi: "Be careful. Do not connect to this Wi-Fi without asking someone you trust.",
    simple_SUSPICIOUS_Normal: "Be careful. Do not open this until you ask someone you trust.",
    simple_DANGEROUS_Payment: "Danger! Do not pay. This may be a scam.",
    simple_DANGEROUS_WiFi: "Danger! Do not connect to this Wi-Fi.",
    simple_DANGEROUS_Normal: "Danger! Do not open this. It may be a scam.",
    pinNote: "Never share your PIN or OTP with anyone.",
    guardianMsg: "Risky scan ({score}%). Tell {name} now.",
    btnWhatsapp: "Send WhatsApp message", btnSms: "Send SMS", btnCall: "Call guardian",
    waMessage: "Your elderly person or child has scanned a QR code that has a threat level of {score}% ({type}). Please contact them and see what they are doing.",
    roleTitle: "Who is using this app?",
    roleSub: "Choose one. You can change this later in Settings.",
    roleNeed: "I need a guardian", roleGuardian: "I am a guardian", close: "Close",
    guardianTitle: "Your guardian",
    guardianSub: "This person gets an alert option when a scan is risky.",
    nameLabel: "Guardian name", phoneLabel: "Guardian mobile number",
    phonePlaceholder: "10-digit mobile number",
    save: "Save", back: "Back",
    errName: "Please enter the guardian's name.",
    errPhone: "Enter a valid 10-digit Indian mobile number.",
    errSave: "Could not save settings in this browser.",
    errServer: "Could not reach the server. Is it running?",
    errCamera: "Could not open the camera. Allow camera permission and open this page in Chrome.",
    errLib: "Scanner library did not load. Check your internet connection.",
    errNoText: "No text given",
    errNoImage: "No image was uploaded",
    errBadImage: "This file is not a readable image",
    errNoQr: "No QR code found in this image"
  },

  hi: {
    settings: "सेटिंग्स",
    simpleLabel: "सरल दृश्य", on: "चालू", off: "बंद",
    checkTitle: "QR कोड जाँचें",
    checkSub: "भरोसा करने से पहले QR कोड स्कैन करें या अपलोड करें।",
    scan: "QR स्कैन करें", stopScan: "स्कैन रोकें", upload: "QR अपलोड करें",
    pointCamera: "कैमरा QR कोड की ओर रखें।",
    threat: "ख़तरे का स्तर", safeEnd: "0% सुरक्षित", dangerEnd: "100% ख़तरनाक",
    details: "विवरण", why: "यह नतीजा क्यों",
    listen: "सुनें", showFull: "पूरा विवरण दिखाएँ", hideFull: "विवरण छिपाएँ",
    type_Payment: "भुगतान", type_WiFi: "वाई-फ़ाई", type_Normal: "सामान्य",
    verdict_SAFE: "सुरक्षित", verdict_SUSPICIOUS: "संदिग्ध", verdict_DANGEROUS: "ख़तरनाक",
    advice_SAFE: "कम जोखिम। कोई बड़ा चेतावनी संकेत नहीं मिला।",
    advice_SUSPICIOUS: "मध्यम जोखिम। आगे बढ़ने से पहले सावधान रहें।",
    advice_DANGEROUS: "उच्च जोखिम। इसे न खोलें, न भुगतान करें, न जुड़ें।",
    mlLine: "ML अनुमान: {n}% (केवल वेबसाइट के नाम पर आधारित, प्रायोगिक)",
    lblPayee: "पाने वाले का नाम", lblUpi: "UPI ID", lblAmount: "राशि", lblNote: "संदेश",
    lblNetwork: "नेटवर्क का नाम", lblSecurity: "सुरक्षा", lblHidden: "छिपा नेटवर्क",
    simple_SAFE: "यह सुरक्षित लगता है।",
    simple_SUSPICIOUS_Payment: "सावधान! किसी भरोसेमंद व्यक्ति से पूछे बिना भुगतान न करें।",
    simple_SUSPICIOUS_WiFi: "सावधान! किसी भरोसेमंद व्यक्ति से पूछे बिना इस वाई-फ़ाई से न जुड़ें।",
    simple_SUSPICIOUS_Normal: "सावधान! किसी भरोसेमंद व्यक्ति से पूछे बिना इसे न खोलें।",
    simple_DANGEROUS_Payment: "ख़तरा! भुगतान न करें। यह धोखा हो सकता है।",
    simple_DANGEROUS_WiFi: "ख़तरा! इस वाई-फ़ाई से न जुड़ें।",
    simple_DANGEROUS_Normal: "ख़तरा! इसे न खोलें। यह धोखा हो सकता है।",
    pinNote: "अपना पिन या OTP कभी किसी को न बताएँ।",
    guardianMsg: "जोखिम वाला स्कैन ({score}%)। अभी {name} को बताएँ।",
    btnWhatsapp: "WhatsApp संदेश भेजें", btnSms: "SMS भेजें", btnCall: "अभिभावक को कॉल करें",
    waMessage: "आपके बुज़ुर्ग या बच्चे ने एक QR कोड स्कैन किया है जिसका ख़तरे का स्तर {score}% है ({type})। कृपया उनसे संपर्क करें और देखें कि वे क्या कर रहे हैं।",
    roleTitle: "इस ऐप का उपयोग कौन कर रहा है?",
    roleSub: "एक चुनें। आप इसे बाद में सेटिंग्स में बदल सकते हैं।",
    roleNeed: "मुझे अभिभावक चाहिए", roleGuardian: "मैं अभिभावक हूँ", close: "बंद करें",
    guardianTitle: "आपके अभिभावक",
    guardianSub: "जब स्कैन जोखिम भरा हो, तो इस व्यक्ति को अलर्ट भेजने का विकल्प मिलता है।",
    nameLabel: "अभिभावक का नाम", phoneLabel: "अभिभावक का मोबाइल नंबर",
    phonePlaceholder: "10 अंकों का मोबाइल नंबर",
    save: "सहेजें", back: "वापस",
    errName: "कृपया अभिभावक का नाम लिखें।",
    errPhone: "10 अंकों का सही भारतीय मोबाइल नंबर लिखें।",
    errSave: "इस ब्राउज़र में सेटिंग्स सहेजी नहीं जा सकीं।",
    errServer: "सर्वर से संपर्क नहीं हो सका।",
    errCamera: "कैमरा नहीं खुल सका। कैमरे की अनुमति दें और यह पेज Chrome में खोलें।",
    errLib: "स्कैनर लोड नहीं हुआ। इंटरनेट जाँचें।",
    errNoText: "कोई टेक्स्ट नहीं दिया गया",
    errNoImage: "कोई छवि अपलोड नहीं की गई",
    errBadImage: "यह फ़ाइल पढ़ने योग्य छवि नहीं है",
    errNoQr: "इस छवि में कोई QR कोड नहीं मिला"
  },

  mr: {
    settings: "सेटिंग्ज",
    simpleLabel: "सोपे दृश्य", on: "चालू", off: "बंद",
    checkTitle: "QR कोड तपासा",
    checkSub: "विश्वास ठेवण्यापूर्वी QR कोड स्कॅन करा किंवा अपलोड करा.",
    scan: "QR स्कॅन करा", stopScan: "स्कॅन थांबवा", upload: "QR अपलोड करा",
    pointCamera: "कॅमेरा QR कोडकडे धरा.",
    threat: "धोक्याची पातळी", safeEnd: "0% सुरक्षित", dangerEnd: "100% धोकादायक",
    details: "तपशील", why: "हा निकाल का",
    listen: "ऐका", showFull: "संपूर्ण तपशील दाखवा", hideFull: "तपशील लपवा",
    type_Payment: "पेमेंट", type_WiFi: "वाय-फाय", type_Normal: "सामान्य",
    verdict_SAFE: "सुरक्षित", verdict_SUSPICIOUS: "संशयास्पद", verdict_DANGEROUS: "धोकादायक",
    advice_SAFE: "कमी धोका. कोणतीही मोठी धोक्याची चिन्हे आढळली नाहीत.",
    advice_SUSPICIOUS: "मध्यम धोका. पुढे जाण्यापूर्वी सावध रहा.",
    advice_DANGEROUS: "उच्च धोका. हे उघडू नका, पैसे देऊ नका, जोडू नका.",
    mlLine: "ML अंदाज: {n}% (फक्त वेबसाइटच्या नावावर आधारित, प्रायोगिक)",
    lblPayee: "पैसे घेणाऱ्याचे नाव", lblUpi: "UPI ID", lblAmount: "रक्कम", lblNote: "संदेश",
    lblNetwork: "नेटवर्कचे नाव", lblSecurity: "सुरक्षा", lblHidden: "लपवलेले नेटवर्क",
    simple_SAFE: "हे सुरक्षित दिसते.",
    simple_SUSPICIOUS_Payment: "सावध रहा! विश्वासू व्यक्तीला विचारल्याशिवाय पैसे देऊ नका.",
    simple_SUSPICIOUS_WiFi: "सावध रहा! विश्वासू व्यक्तीला विचारल्याशिवाय या वाय-फायशी जोडू नका.",
    simple_SUSPICIOUS_Normal: "सावध रहा! विश्वासू व्यक्तीला विचारल्याशिवाय हे उघडू नका.",
    simple_DANGEROUS_Payment: "धोका! पैसे देऊ नका. ही फसवणूक असू शकते.",
    simple_DANGEROUS_WiFi: "धोका! या वाय-फायशी जोडू नका.",
    simple_DANGEROUS_Normal: "धोका! हे उघडू नका. ही फसवणूक असू शकते.",
    pinNote: "तुमचा पिन किंवा OTP कधीही कोणालाही सांगू नका.",
    guardianMsg: "धोकादायक स्कॅन ({score}%). आत्ताच {name} यांना सांगा.",
    btnWhatsapp: "WhatsApp संदेश पाठवा", btnSms: "SMS पाठवा", btnCall: "पालकांना कॉल करा",
    waMessage: "तुमच्या वृद्ध व्यक्तीने किंवा मुलाने एक QR कोड स्कॅन केला आहे ज्याची धोक्याची पातळी {score}% आहे ({type}). कृपया त्यांच्याशी संपर्क साधा आणि ते काय करत आहेत ते पाहा.",
    roleTitle: "हे अ‍ॅप कोण वापरत आहे?",
    roleSub: "एक निवडा. तुम्ही हे नंतर सेटिंग्जमध्ये बदलू शकता.",
    roleNeed: "मला पालक हवा आहे", roleGuardian: "मी पालक आहे", close: "बंद करा",
    guardianTitle: "तुमचे पालक",
    guardianSub: "स्कॅन धोकादायक असल्यास या व्यक्तीला अलर्ट पाठवण्याचा पर्याय मिळतो.",
    nameLabel: "पालकांचे नाव", phoneLabel: "पालकांचा मोबाइल नंबर",
    phonePlaceholder: "10 अंकी मोबाइल नंबर",
    save: "जतन करा", back: "मागे",
    errName: "कृपया पालकांचे नाव लिहा.",
    errPhone: "10 अंकी योग्य भारतीय मोबाइल नंबर लिहा.",
    errSave: "या ब्राउझरमध्ये सेटिंग्ज जतन करता आल्या नाहीत.",
    errServer: "सर्व्हरशी संपर्क होऊ शकला नाही.",
    errCamera: "कॅमेरा उघडता आला नाही. कॅमेऱ्याची परवानगी द्या आणि हे पेज Chrome मध्ये उघडा.",
    errLib: "स्कॅनर लोड झाला नाही. इंटरनेट तपासा.",
    errNoText: "मजकूर दिलेला नाही",
    errNoImage: "कोणतेही चित्र अपलोड केले नाही",
    errBadImage: "ही फाइल वाचता येण्याजोगे चित्र नाही",
    errNoQr: "या चित्रात QR कोड सापडला नाही"
  }
};

// Server error messages (English) -> text key
const SERVER_ERRORS = {
  "No text given": "errNoText",
  "No image was uploaded": "errNoImage",
  "This file is not a readable image": "errBadImage",
  "No QR code found in this image": "errNoQr"
};

// Reasons from the server: [pattern, Hindi, Marathi]. $1 is the part the server fills in.
const REASONS = [
  [/^Link does not use HTTPS$/, "लिंक HTTPS का उपयोग नहीं करता", "लिंक HTTPS वापरत नाही"],
  [/^Contains @, which can hide the real website$/, "इसमें @ है, जो असली वेबसाइट छिपा सकता है", "यात @ आहे, जो खरी वेबसाइट लपवू शकतो"],
  [/^Unusually long link$/, "असामान्य रूप से लंबा लिंक", "असामान्यपणे लांब लिंक"],
  [/^Suspicious words: (.*)$/, "संदिग्ध शब्द: $1", "संशयास्पद शब्द: $1"],
  [/^Uses an IP address instead of a website name$/, "वेबसाइट के नाम की जगह IP पते का उपयोग", "वेबसाइटच्या नावाऐवजी IP पत्ता वापरला आहे"],
  [/^Too many subdomains in the website name$/, "वेबसाइट के नाम में बहुत ज़्यादा उप-डोमेन", "वेबसाइटच्या नावात खूप जास्त उप-डोमेन"],
  [/^Website ending (\S+) is often used by scammers$/, "वेबसाइट का अंत $1 अक्सर ठग इस्तेमाल करते हैं", "वेबसाइटचा शेवट $1 अनेकदा फसवणूक करणारे वापरतात"],
  [/^Looks like '(.*)' but is a different website \(possible fake\)$/, "'$1' जैसा दिखता है, लेकिन यह अलग वेबसाइट है (नकली हो सकती है)", "'$1' सारखे दिसते, पण ही वेगळी वेबसाइट आहे (बनावट असू शकते)"],
  [/^Name is one letter away from '(.*)' \(possible fake\)$/, "नाम '$1' से सिर्फ़ एक अक्षर अलग है (नकली हो सकती है)", "नाव '$1' पेक्षा फक्त एक अक्षर वेगळे आहे (बनावट असू शकते)"],
  [/^Contains the brand name '(.*)' but is not the real website$/, "इसमें ब्रांड का नाम '$1' है, लेकिन यह असली वेबसाइट नहीं है", "यात ब्रँडचे नाव '$1' आहे, पण ही खरी वेबसाइट नाही"],
  [/^Short link hides the real destination$/, "छोटा लिंक असली मंज़िल छिपाता है", "लहान लिंक खरे ठिकाण लपवते"],
  [/^Link redirects to a different website: (.*)$/, "लिंक दूसरी वेबसाइट पर भेजता है: $1", "लिंक दुसऱ्या वेबसाइटकडे नेते: $1"],
  [/^Website is only (\d+) days old$/, "वेबसाइट सिर्फ़ $1 दिन पुरानी है", "वेबसाइट फक्त $1 दिवस जुनी आहे"],
  [/^Website is less than 6 months old$/, "वेबसाइट 6 महीने से कम पुरानी है", "वेबसाइट 6 महिन्यांपेक्षा कमी जुनी आहे"],
  [/^No UPI ID found in this payment QR$/, "इस पेमेंट QR में UPI ID नहीं मिली", "या पेमेंट QR मध्ये UPI ID सापडली नाही"],
  [/^UPI ID is not in the form name@bank$/, "UPI ID का रूप name@bank जैसा नहीं है", "UPI ID चे स्वरूप name@bank असे नाही"],
  [/^No payee name is shown$/, "पाने वाले का नाम नहीं दिखाया गया", "पैसे घेणाऱ्याचे नाव दिलेले नाही"],
  [/^Amount is pre-filled: (.*)$/, "राशि पहले से भरी है: $1", "रक्कम आधीच भरलेली आहे: $1"],
  [/^Large amount \(above 10000\)$/, "बड़ी राशि (10000 से ऊपर)", "मोठी रक्कम (10000 पेक्षा जास्त)"],
  [/^Amount is not a valid number$/, "राशि सही संख्या नहीं है", "रक्कम योग्य संख्या नाही"],
  [/^Collect request: you would be paying, not receiving$/, "पैसे माँगने का अनुरोध: आप पैसे पाएँगे नहीं, चुकाएँगे", "पैसे मागण्याची विनंती: तुम्हाला पैसे मिळणार नाहीत, तुम्ही द्याल"],
  [/^Bait words in name or note: (.*)$/, "नाम या संदेश में लालच वाले शब्द: $1", "नावात किंवा संदेशात आमिष दाखवणारे शब्द: $1"],
  [/^Open network: no password, others can spy on your data$/, "खुला नेटवर्क: पासवर्ड नहीं, दूसरे आपका डेटा देख सकते हैं", "खुले नेटवर्क: पासवर्ड नाही, इतर तुमचा डेटा पाहू शकतात"],
  [/^WEP security is old and easy to break$/, "WEP सुरक्षा पुरानी है और आसानी से तोड़ी जा सकती है", "WEP सुरक्षा जुनी आहे आणि सहज तोडता येते"],
  [/^Network has no name$/, "नेटवर्क का कोई नाम नहीं है", "नेटवर्कला नाव नाही"],
  [/^Network name looks like bait: (.*)$/, "नेटवर्क का नाम लालच जैसा लगता है: $1", "नेटवर्कचे नाव आमिषासारखे दिसते: $1"],
  [/^Hidden network$/, "छिपा हुआ नेटवर्क", "लपवलेले नेटवर्क"],
  [/^Text contains a web address without http or https$/, "टेक्स्ट में http या https के बिना वेब पता है", "मजकुरात http किंवा https शिवाय वेब पत्ता आहे"],
  [/^Pressure or bait words: (.*)$/, "दबाव या लालच वाले शब्द: $1", "दबाव किंवा आमिष दाखवणारे शब्द: $1"],
  [/^Phone number has an unusual length$/, "फ़ोन नंबर की लंबाई असामान्य है", "फोन नंबरची लांबी असामान्य आहे"],
  [/^International number outside India$/, "भारत के बाहर का अंतरराष्ट्रीय नंबर", "भारताबाहेरील आंतरराष्ट्रीय नंबर"],
  [/^QR will prepare an SMS\. Check the number and message before sending$/, "यह QR एक SMS तैयार करेगा। भेजने से पहले नंबर और संदेश जाँचें", "हा QR एक SMS तयार करेल. पाठवण्यापूर्वी नंबर आणि संदेश तपासा"],
  [/^SMS text contains a link$/, "SMS के संदेश में लिंक है", "SMS च्या संदेशात लिंक आहे"],
  [/^No red flags found$/, "कोई चेतावनी संकेत नहीं मिला", "कोणतेही धोक्याचे संकेत आढळले नाहीत"]
];

// Which details to show: [key in data, text key for the label]
const detailLabels = {
  "Payment": [
    ["name", "lblPayee"],
    ["upi_id", "lblUpi"],
    ["amount", "lblAmount"],
    ["note", "lblNote"]
  ],
  "Wi-Fi": [
    ["name", "lblNetwork"],
    ["security", "lblSecurity"],
    ["hidden", "lblHidden"]
  ]
};

// ---------- Page elements ----------
const fileInput = document.getElementById("fileInput");
const errorText = document.getElementById("errorText");
const scanBtn = document.getElementById("scanBtn");
const scannerBox = document.getElementById("scannerBox");
const langSelect = document.getElementById("langSelect");
const simpleBtn = document.getElementById("simpleBtn");

const resultCard = document.getElementById("resultCard");
const simpleBox = document.getElementById("simpleBox");
const bigEmoji = document.getElementById("bigEmoji");
const bigVerdict = document.getElementById("bigVerdict");
const bigAction = document.getElementById("bigAction");
const pinNote = document.getElementById("pinNote");
const listenBtn = document.getElementById("listenBtn");
const techBox = document.getElementById("techBox");
const toggleFullBtn = document.getElementById("toggleFullBtn");

const typeText = document.getElementById("typeText");
const scoreText = document.getElementById("scoreText");
const verdictText = document.getElementById("verdictText");
const meterFill = document.getElementById("meterFill");
const adviceText = document.getElementById("adviceText");
const mlText = document.getElementById("mlText");
const contentText = document.getElementById("contentText");
const detailHead = document.getElementById("detailHead");
const detailList = document.getElementById("detailList");
const reasonList = document.getElementById("reasonList");

const roleModal = document.getElementById("roleModal");
const roleNeedBtn = document.getElementById("roleNeedBtn");
const roleGuardianBtn = document.getElementById("roleGuardianBtn");
const roleCloseBtn = document.getElementById("roleCloseBtn");
const guardianModal = document.getElementById("guardianModal");
const guardianName = document.getElementById("guardianName");
const guardianPhone = document.getElementById("guardianPhone");
const guardianError = document.getElementById("guardianError");
const guardianSaveBtn = document.getElementById("guardianSaveBtn");
const guardianCancelBtn = document.getElementById("guardianCancelBtn");
const settingsBtn = document.getElementById("settingsBtn");
const guardianAlert = document.getElementById("guardianAlert");
const guardianMsg = document.getElementById("guardianMsg");
const whatsappLink = document.getElementById("whatsappLink");
const smsLink = document.getElementById("smsLink");
const callLink = document.getElementById("callLink");

// ---------- Small helpers ----------
function recall(key) {
  try {
    return localStorage.getItem(key);
  } catch (err) {
    return null;
  }
}

function store(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    // storage blocked: the app still works for this visit
  }
}

function detectLang() {
  const saved = recall(LANG_KEY);
  if (saved && STRINGS[saved]) {
    return saved;
  }
  const nav = (navigator.language || "en").toLowerCase();
  if (nav.startsWith("hi")) {
    return "hi";
  }
  if (nav.startsWith("mr")) {
    return "mr";
  }
  return "en";
}

let currentLang = detectLang();
let simpleOn = recall(SIMPLE_KEY) === "1";
let simpleChosen = recall(SIMPLE_KEY) !== null;
let lastResult = null;
let fullOpen = false;

function t(key) {
  const row = STRINGS[currentLang];
  if (row && row[key] !== undefined) {
    return row[key];
  }
  if (STRINGS.en[key] !== undefined) {
    return STRINGS.en[key];
  }
  return key;
}

function fill(text, values) {
  let out = text;
  for (const k in values) {
    out = out.split("{" + k + "}").join(values[k]);
  }
  return out;
}

function typeKey(type) {
  return type === "Wi-Fi" ? "WiFi" : type;
}

function translateReason(reason) {
  if (currentLang === "en") {
    return reason;
  }
  for (const entry of REASONS) {
    if (entry[0].test(reason)) {
      return reason.replace(entry[0], currentLang === "hi" ? entry[1] : entry[2]);
    }
  }
  return reason;
}

function simpleSentence(data) {
  if (data.verdict === "SAFE") {
    return t("simple_SAFE");
  }
  return t("simple_" + data.verdict + "_" + typeKey(data.type));
}

// ---------- Language and simple view ----------
function refreshView() {
  if (simpleOn && !fullOpen) {
    techBox.classList.add("collapsed");
  } else {
    techBox.classList.remove("collapsed");
  }
  toggleFullBtn.textContent = fullOpen ? t("hideFull") : t("showFull");
}

function applySimple() {
  if (simpleOn) {
    document.body.classList.add("simple");
  } else {
    document.body.classList.remove("simple");
  }
  simpleBtn.textContent = t("simpleLabel") + ": " + (simpleOn ? t("on") : t("off"));
  refreshView();
}

function setSimple(on) {
  simpleOn = on;
  simpleChosen = true;
  store(SIMPLE_KEY, on ? "1" : "0");
  applySimple();
}

function applyLanguage() {
  document.documentElement.lang = currentLang;
  langSelect.value = currentLang;

  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
    el.placeholder = t(el.getAttribute("data-i18n-ph"));
  });

  scanBtn.textContent = running ? t("stopScan") : t("scan");
  errorText.textContent = "";
  guardianError.textContent = "";
  applySimple();

  if (lastResult) {
    showResult(lastResult);
  }
}

langSelect.addEventListener("change", function () {
  currentLang = langSelect.value;
  store(LANG_KEY, currentLang);
  applyLanguage();
});

simpleBtn.addEventListener("click", function () {
  setSimple(!simpleOn);
});

toggleFullBtn.addEventListener("click", function () {
  fullOpen = !fullOpen;
  refreshView();
});

// ---------- Listen (read aloud) ----------
if (!("speechSynthesis" in window)) {
  listenBtn.classList.add("hidden");
}

listenBtn.addEventListener("click", function () {
  if (!("speechSynthesis" in window)) {
    return;
  }
  const text = bigVerdict.textContent + ". " + bigAction.textContent + ". " + pinNote.textContent;
  window.speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = SPEECH_LANG[currentLang];
  window.speechSynthesis.speak(speech);
});

// ---------- Showing results ----------
function addItem(list, text) {
  const li = document.createElement("li");
  li.textContent = text;
  list.appendChild(li);
}

function showErrorText(message) {
  errorText.textContent = message;
  resultCard.classList.add("hidden");
}

function showServerError(message) {
  const key = SERVER_ERRORS[message];
  showErrorText(key ? t(key) : message);
}

function showResult(data) {
  lastResult = data;
  const v = data.verdict;
  const verdictClass = v.toLowerCase();

  bigEmoji.textContent = EMOJI[v];
  bigVerdict.textContent = t("verdict_" + v);
  bigAction.textContent = simpleSentence(data);
  pinNote.textContent = t("pinNote");

  typeText.textContent = t("type_" + typeKey(data.type));
  scoreText.textContent = data.score + "%";
  meterFill.style.width = data.score + "%";
  verdictText.textContent = t("verdict_" + v);
  adviceText.textContent = t("advice_" + v);
  contentText.textContent = data.content;

  if (data.ml === null || data.ml === undefined) {
    mlText.classList.add("hidden");
  } else {
    mlText.textContent = fill(t("mlLine"), { n: data.ml });
    mlText.classList.remove("hidden");
  }

  resultCard.classList.remove("safe", "suspicious", "dangerous");
  resultCard.classList.add(verdictClass);
  meterFill.classList.remove("safe", "suspicious", "dangerous");
  meterFill.classList.add(verdictClass);

  detailList.textContent = "";
  const fields = detailLabels[data.type] || [];
  fields.forEach(function (field) {
    const value = data.details[field[0]];
    if (value) {
      addItem(detailList, t(field[1]) + ": " + value);
    }
  });
  if (detailList.children.length === 0) {
    detailHead.classList.add("hidden");
  } else {
    detailHead.classList.remove("hidden");
  }

  reasonList.textContent = "";
  data.reasons.forEach(function (reason) {
    addItem(reasonList, translateReason(reason));
  });

  updateGuardianAlert(data);
  refreshView();
  resultCard.classList.remove("hidden");
}

function handleResult(data) {
  fullOpen = false;
  showResult(data);
}

async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    showServerError(data.error);
  } else {
    handleResult(data);
  }
}

// ---------- Sending text to the server ----------
async function analyzeText(text) {
  errorText.textContent = "";
  try {
    const response = await fetch("/analyze-text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text })
    });
    await handleResponse(response);
  } catch (err) {
    showErrorText(t("errServer"));
  }
}

// ---------- Upload ----------
function shrinkImage(file) {
  return new Promise(function (resolve) {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = function () {
      const maxSide = 1600;
      let w = img.width;
      let h = img.height;
      if (Math.max(w, h) > maxSide) {
        const k = maxSide / Math.max(w, h);
        w = Math.round(w * k);
        h = Math.round(h * k);
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      canvas.toBlob(function (blob) {
        resolve(blob || file);
      }, "image/jpeg", 0.92);
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

fileInput.addEventListener("change", async function () {
  const file = fileInput.files[0];
  if (!file) {
    return;
  }

  errorText.textContent = "";

  const toSend = await shrinkImage(file);
  const formData = new FormData();
  formData.append("qr_image", toSend, "qr.jpg");

  try {
    const response = await fetch("/upload", {
      method: "POST",
      body: formData
    });
    await handleResponse(response);
  } catch (err) {
    showErrorText(t("errServer"));
  }

  fileInput.value = "";
});

// ---------- Live camera ----------
let scanner = null;
let running = false;

async function stopScanner() {
  if (running) {
    running = false;
    try {
      await scanner.stop();
    } catch (err) {
      // camera was already stopped
    }
  }
  scannerBox.classList.add("hidden");
  scanBtn.textContent = t("scan");
}

async function startScanner() {
  errorText.textContent = "";
  if (typeof Html5Qrcode === "undefined") {
    showErrorText(t("errLib"));
    return;
  }

  scannerBox.classList.remove("hidden");
  scanBtn.textContent = t("stopScan");
  scanner = new Html5Qrcode("reader");
  running = true;

  try {
    await scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 250, height: 250 } },
      async function (decodedText) {
        if (!running) {
          return;
        }
        await stopScanner();
        await analyzeText(decodedText);
      },
      function () {}
    );
  } catch (err) {
    running = false;
    scannerBox.classList.add("hidden");
    scanBtn.textContent = t("scan");
    showErrorText(t("errCamera"));
  }
}

scanBtn.addEventListener("click", function () {
  if (running) {
    stopScanner();
  } else {
    startScanner();
  }
});

// ---------- Guardian mode ----------
function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch (err) {
    return false;
  }
}

function cleanPhone(value) {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  if (digits.length !== 10 || !/^[6-9]/.test(digits)) {
    return "";
  }
  return "91" + digits;
}

function openRoleModal(canClose) {
  if (canClose) {
    roleCloseBtn.classList.remove("hidden");
  } else {
    roleCloseBtn.classList.add("hidden");
  }
  roleModal.classList.remove("hidden");
}

function updateGuardianAlert(data) {
  guardianAlert.classList.add("hidden");

  const settings = loadSettings();
  if (!settings || settings.role !== "need") {
    return;
  }
  if (data.score <= ALERT_LIMIT) {
    return;
  }

  const message = fill(t("waMessage"), {
    score: data.score,
    type: t("type_" + typeKey(data.type))
  });

  guardianMsg.textContent = fill(t("guardianMsg"), { score: data.score, name: settings.name });
  whatsappLink.href = "https://wa.me/" + settings.phone + "?text=" + encodeURIComponent(message);
  smsLink.href = "sms:+" + settings.phone + "?body=" + encodeURIComponent(message);
  callLink.href = "tel:+" + settings.phone;
  guardianAlert.classList.remove("hidden");
}

roleNeedBtn.addEventListener("click", function () {
  roleModal.classList.add("hidden");
  const settings = loadSettings();
  guardianName.value = settings && settings.name ? settings.name : "";
  guardianPhone.value = settings && settings.phone ? settings.phone.slice(2) : "";
  guardianError.textContent = "";
  guardianModal.classList.remove("hidden");
});

roleGuardianBtn.addEventListener("click", function () {
  saveSettings({ role: "guardian", name: "", phone: "" });
  roleModal.classList.add("hidden");
});

roleCloseBtn.addEventListener("click", function () {
  roleModal.classList.add("hidden");
});

guardianSaveBtn.addEventListener("click", function () {
  const name = guardianName.value.trim();
  const phone = cleanPhone(guardianPhone.value);

  if (name === "") {
    guardianError.textContent = t("errName");
    return;
  }
  if (phone === "") {
    guardianError.textContent = t("errPhone");
    return;
  }
  if (!saveSettings({ role: "need", name: name, phone: phone })) {
    guardianError.textContent = t("errSave");
    return;
  }
  if (!simpleChosen) {
    setSimple(true);
  }
  guardianModal.classList.add("hidden");
});

guardianCancelBtn.addEventListener("click", function () {
  guardianModal.classList.add("hidden");
  openRoleModal(loadSettings() !== null);
});

settingsBtn.addEventListener("click", function () {
  openRoleModal(loadSettings() !== null);
});

// ---------- Start ----------
applyLanguage();

// First launch: nothing saved yet, so ask who is using the app
if (loadSettings() === null) {
  openRoleModal(false);
}