import json
import math
import os
from features import get_host, extract_features

MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model.json")

try:
    with open(MODEL_PATH) as f:
        MODEL = json.load(f)
except Exception:
    MODEL = None


def sigmoid(z):
    if z > 30:
        z = 30
    if z < -30:
        z = -30
    return 1 / (1 + math.exp(-z))


def ml_probability(link):
    if MODEL is None:
        return None

    host = get_host(link)
    if host.startswith("www."):
        host = host[4:]
    if host == "":
        return None

    x = extract_features(host)
    z = MODEL["bias"]
    for j in range(len(x)):
        scaled = (x[j] - MODEL["means"][j]) / MODEL["stds"][j]
        z += MODEL["weights"][j] * scaled

    return round(sigmoid(z) * 100)