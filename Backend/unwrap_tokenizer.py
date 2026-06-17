import pickle
import os

PKL_PATH = "model/tokenizers.pkl"

print("🔍 Checking file path...")
print("Absolute path:", os.path.abspath(PKL_PATH))

if not os.path.exists(PKL_PATH):
    print("❌ tokenizers.pkl NOT FOUND")
    exit()

print("✅ tokenizers.pkl FOUND")

print("\n📦 Loading PKL file...")
with open(PKL_PATH, "rb") as f:
    data = pickle.load(f)

print("✅ PKL Loaded")
print("Keys inside PKL:", data.keys())

src_tok = data.get("src_tok")
tgt_tok = data.get("tgt_tok")
normalization_dict = data.get("normalization_dict")

print("\n==============================")
print("📘 Normalization Dictionary")
print("==============================")
print("Total entries:", len(normalization_dict))

print("\n🔹 First 10 entries:")
for i, (k, v) in enumerate(normalization_dict.items()):
    print(f"{i+1}. {k}  →  {v}")
    if i == 9:
        break

print("\n==============================")
print("📗 Source Tokenizer")
print("==============================")
print("Vocabulary size:", len(src_tok.word_index))
print("Sample tokens:")
for k, v in list(src_tok.word_index.items())[:10]:
    print(f"{k} : {v}")

print("\n==============================")
print("📕 Target Tokenizer")
print("==============================")
print("Vocabulary size:", len(tgt_tok.word_index))
print("Sample tokens:")
for k, v in list(tgt_tok.word_index.items())[:10]:
    print(f"{k} : {v}")

print("\n PKL CONTENTS PRINTED")
