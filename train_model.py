import csv
import json
import math
import random
from features import FEATURE_NAMES

random.seed(1)
N = 8  # number of features

# ---------- Load the table ----------
rows = []
with open("data/dataset.csv", encoding="utf-8") as f:
    reader = csv.reader(f)
    next(reader)  # skip the header row
    for r in reader:
        numbers = [float(v) for v in r[:N]]
        label = int(r[N])
        rows.append((numbers, label))

print("Rows loaded:", len(rows))

# ---------- Split: 80% to learn, 20% hidden for testing ----------
random.shuffle(rows)
cut = int(len(rows) * 0.8)
train = rows[:cut]
test = rows[cut:]

# ---------- Scaling: put every feature on a similar range ----------
means = []
stds = []
for j in range(N):
    column = [x[j] for x, y in train]
    mean = sum(column) / len(column)
    total = 0.0
    for v in column:
        total += (v - mean) ** 2
    std = math.sqrt(total / len(column))
    if std == 0:
        std = 1.0
    means.append(mean)
    stds.append(std)


def scale(x):
    return [(x[j] - means[j]) / stds[j] for j in range(N)]


# ---------- The model ----------
def sigmoid(z):
    if z > 30:
        z = 30
    if z < -30:
        z = -30
    return 1 / (1 + math.exp(-z))


def probability(x, weights, bias):
    z = bias
    for j in range(N):
        z += weights[j] * x[j]
    return sigmoid(z)


def average_loss(data, weights, bias):
    total = 0.0
    for x, y in data:
        p = probability(x, weights, bias)
        p = min(max(p, 1e-9), 1 - 1e-9)
        total += -(y * math.log(p) + (1 - y) * math.log(1 - p))
    return total / len(data)


# ---------- Training (gradient descent) ----------
train_scaled = [(scale(x), y) for x, y in train]
test_scaled = [(scale(x), y) for x, y in test]

weights = [0.0] * N
bias = 0.0
rate = 0.3
steps = 300

print("Loss at start:", round(average_loss(train_scaled, weights, bias), 4))

for step in range(steps):
    grad_w = [0.0] * N
    grad_b = 0.0
    for x, y in train_scaled:
        error = probability(x, weights, bias) - y
        for j in range(N):
            grad_w[j] += error * x[j]
        grad_b += error
    for j in range(N):
        weights[j] -= rate * grad_w[j] / len(train_scaled)
    bias -= rate * grad_b / len(train_scaled)

    if (step + 1) % 100 == 0:
        loss = average_loss(train_scaled, weights, bias)
        print("Loss after", step + 1, "steps:", round(loss, 4))

# ---------- Test on the hidden 20% ----------
tp = 0
tn = 0
fp = 0
fn = 0
for x, y in test_scaled:
    guess = 1 if probability(x, weights, bias) >= 0.5 else 0
    if guess == 1 and y == 1:
        tp += 1
    elif guess == 0 and y == 0:
        tn += 1
    elif guess == 1 and y == 0:
        fp += 1
    else:
        fn += 1

accuracy = (tp + tn) / len(test_scaled)
if tp + fp > 0:
    precision = tp / (tp + fp)
else:
    precision = 0
if tp + fn > 0:
    recall = tp / (tp + fn)
else:
    recall = 0

print()
print("Test rows:", len(test_scaled))
print("Test accuracy:", round(accuracy * 100, 1), "%")
print("Precision:    ", round(precision * 100, 1), "%")
print("Recall:       ", round(recall * 100, 1), "%")
print("Safe called safe:", tn, "| Safe called phishing:", fp)
print("Phishing called safe:", fn, "| Phishing called phishing:", tp)

# ---------- What did it learn? ----------
print()
print("Learned weights (positive = points to phishing):")
pairs = sorted(zip(FEATURE_NAMES, weights), key=lambda p: abs(p[1]), reverse=True)
for name, w in pairs:
    print("  ", name.ljust(18), round(w, 2))
print("   bias".ljust(21), round(bias, 2))

# ---------- Save ----------
model = {
    "features": FEATURE_NAMES,
    "means": means,
    "stds": stds,
    "weights": weights,
    "bias": bias,
}
with open("model.json", "w") as f:
    json.dump(model, f, indent=2)
print()
print("Saved model.json")