import os
import re
import pickle
import numpy as np
import pandas as pd
import tensorflow as tf
import matplotlib.pyplot as plt
import seaborn as sns
import sacrebleu
from pymongo import MongoClient
from sklearn.manifold import TSNE
from sklearn.metrics import confusion_matrix
from tensorflow.keras.layers import Input, Embedding, Dense, LayerNormalization, MultiHeadAttention
from tensorflow.keras.models import Model
from tensorflow.keras.preprocessing.text import Tokenizer
from tensorflow.keras.preprocessing.sequence import pad_sequences
from tensorflow.keras.callbacks import EarlyStopping

# ==============================================================
# 1. SETUP & PATHS
# ==============================================================
DATASET_PATH = r"D:\Final_year\Datasets.csv"
SENTENCE_PATH = r"D:\Final_year\Sentence.csv"
MODEL_DIR = "model"
MODEL_PATH = os.path.join(MODEL_DIR, "tamil_transformer.keras")
TOKENIZER_PATH = os.path.join(MODEL_DIR, "tokenizers.pkl")

os.makedirs(MODEL_DIR, exist_ok=True)

# MongoDB Connection
MONGO_URI = "mongodb+srv://220701095_db_user:Jagan9597@cluster0.oj6ax5e.mongodb.net/LexiTamil?retryWrites=true&w=majority"
client = MongoClient(MONGO_URI)
db = client["LexiTamil"]

# ==============================================================
# 2. DATA PREPARATION
# ==============================================================
# Use on_bad_lines='skip' to avoid the ParserError we saw earlier
df = pd.read_csv(DATASET_PATH, engine="python", on_bad_lines="skip").dropna(subset=['english_word', 'tamil_phonetic', 'native_tamil'])
src_texts = df['tamil_phonetic'].astype(str).tolist()
tgt_texts = df['native_tamil'].astype(str).tolist()
eng_words = df['english_word'].astype(str).tolist()

normalization_dict = dict(zip(src_texts, tgt_texts))
tgt_in = ['<' + t for t in tgt_texts]
tgt_out = [t + '>' for t in tgt_texts]

src_tok = Tokenizer(char_level=True, filters='')
tgt_tok = Tokenizer(char_level=True, filters='')
src_tok.fit_on_texts(src_texts)
tgt_tok.fit_on_texts(tgt_in + tgt_out)

X = pad_sequences(src_tok.texts_to_sequences(src_texts), padding="post")
Y_in = pad_sequences(tgt_tok.texts_to_sequences(tgt_in), padding="post", maxlen=X.shape[1])
Y_out = pad_sequences(tgt_tok.texts_to_sequences(tgt_out), padding="post", maxlen=X.shape[1])

src_vocab = len(src_tok.word_index) + 1
tgt_vocab = len(tgt_tok.word_index) + 1
max_len = X.shape[1]

# ==============================================================
# 3. TRANSFORMER MODEL ARCHITECTURE
# ==============================================================
def positional_encoding(length, depth):
    depth //= 2
    pos = np.arange(length)[:, None]
    i = np.arange(depth)[None, :]
    angles = pos / np.power(10000, (2 * i) / depth)
    pe = np.concatenate([np.sin(angles), np.cos(angles)], axis=-1)
    return tf.cast(pe, tf.float32)

def transformer_block(x, dim, heads, ff_dim, is_decoder=False, enc_out=None):
    attn = MultiHeadAttention(num_heads=heads, key_dim=dim)(x, x, use_causal_mask=is_decoder)
    x = LayerNormalization()(x + attn)
    if is_decoder and enc_out is not None:
        attn2 = MultiHeadAttention(num_heads=heads, key_dim=dim)(x, enc_out)
        x = LayerNormalization()(x + attn2)
    ff = Dense(ff_dim, activation="relu")(x)
    ff = Dense(dim)(ff)
    return LayerNormalization()(x + ff)

embed_dim, heads, ff_dim = 64, 4, 128
e_in = Input(shape=(max_len,), name="encoder_input")
e_emb = Embedding(src_vocab, embed_dim, name="tanglish_embedding")(e_in) + positional_encoding(max_len, embed_dim)
e_out = transformer_block(e_emb, embed_dim, heads, ff_dim)

d_in = Input(shape=(max_len,), name="decoder_input")
d_emb = Embedding(tgt_vocab, embed_dim, name="tamil_embedding")(d_in) + positional_encoding(max_len, embed_dim)
d_out = transformer_block(d_emb, embed_dim, heads, ff_dim, is_decoder=True, enc_out=e_out)

outputs = Dense(tgt_vocab, activation="softmax")(d_out)
model = Model([e_in, d_in], outputs)
model.compile(optimizer='adam', loss='sparse_categorical_crossentropy')

# ==============================================================
# 4. TRAINING
# ==============================================================
print("🚀 Training Transformer Model...")
model.fit([X, Y_in], np.expand_dims(Y_out, -1), epochs=40, batch_size=32, validation_split=0.2, 
          callbacks=[EarlyStopping(patience=5, restore_best_weights=True)])

model.save(MODEL_PATH)
with open(TOKENIZER_PATH, "wb") as f:
    pickle.dump({"src_tok": src_tok, "tgt_tok": tgt_tok, "normalization_dict": normalization_dict}, f)

# ==============================================================
# 5. VISUALIZATION & METRICS
# ==============================================================

# A. t-SNE (Fixed for 3D array error)
print("📊 Generating t-SNE...")
emb_layer = model.get_layer("tanglish_embedding")
emb_weights = emb_layer.get_weights()[0] 
# Ensure weights are 2D: (vocab_size, embed_dim)
if len(emb_weights.shape) > 2:
    emb_weights = np.squeeze(emb_weights)

tsne = TSNE(n_components=2, random_state=42, perplexity=min(30, len(emb_weights)-1))
reduced = tsne.fit_transform(emb_weights)

plt.figure(figsize=(10,6))
plt.scatter(reduced[:,0], reduced[:,1], s=25, alpha=0.6)
for char, idx in src_tok.word_index.items():
    if idx < len(reduced): plt.annotate(char, (reduced[idx,0], reduced[idx,1]))
plt.title("t-SNE: Tanglish Sound Clusters"); plt.show()

# B. Inference Helper
reverse_tgt = {v: k for k, v in tgt_tok.word_index.items()}
def predict_tamil(word):
    if word in normalization_dict: return normalization_dict[word]
    s = pad_sequences(src_tok.texts_to_sequences([word]), maxlen=max_len, padding="post")
    t = np.zeros((1, max_len)); t[0,0] = tgt_tok.word_index.get("<", 1)
    res = ""
    for i in range(1, max_len):
        p = model.predict([s, t], verbose=0)
        idx = np.argmax(p[0, i-1])
        char = reverse_tgt.get(idx, "")
        if char in [">", ""]: break
        res += char; t[0, i] = idx
    return res

# C. Confusion Matrix
print("📊 Generating Confusion Matrix...")
y_true = [t[0] for t in tgt_texts[:50]]
y_pred = [predict_tamil(s)[0] if predict_tamil(s) else '?' for s in src_texts[:50]]
cm = confusion_matrix(y_true, y_pred, labels=sorted(list(set(y_true + y_pred))))
plt.figure(figsize=(10,8)); sns.heatmap(cm, annot=True, cmap='Blues'); plt.show()

# ==============================================================
# 6. MONGODB SYNC & SAMPLE OUTPUT
# ==============================================================
def split_tamil(word):
    signs = "ாிீுூெேைொோௌ்"
    parts = []; i = 0
    while i < len(word):
        if i+1 < len(word) and word[i+1] in signs:
            parts.append(word[i:i+2]); i += 2
        else: parts.append(word[i]); i += 1
    return parts

# Clean collections before fresh insert
db["pickword_questions"].delete_many({})
db["dragword_questions"].delete_many({})
db["error_questions"].delete_many({})

pw_list, dd_list, pred_samples = [], [], []

print("\n🚀 Syncing Games to MongoDB...")
for i in range(len(src_texts[:100])): 
    phon = src_texts[i]
    tam = predict_tamil(phon)
    
    if i < 5: pred_samples.append(tam)
    
    # PickWord Data
    pw_list.append({
        "roman": phon, 
        "correct": tam, 
        "wrong": [tam[:-1], tam + "்"] if not tam.endswith("்") else [tam[:-1], tam + "ா"]
    })
    
    # DragDrop Data
    pts = split_tamil(tam)
    if len(pts) >= 2: dd_list.append({"answer": tam, "parts": pts})

db["pickword_questions"].insert_many(pw_list)
db["dragword_questions"].insert_many(dd_list)

# Sentence Error Sync
sent_df = pd.read_csv(SENTENCE_PATH, engine="python", on_bad_lines="skip").dropna()
db["error_questions"].insert_many(sent_df.to_dict('records'))

# ==============================================================
# 7. FINAL SAMPLE PREDICTIONS
# ==============================================================
print("\nSample Predictions:\n")
for i in range(min(5, len(eng_words))):
    print(f"{i+1}. English Word: {eng_words[i]}")
    print(f"   Tanglish: {src_texts[i]}")
    print(f"   Native Tamil (Actual): {tgt_texts[i]}")
    print(f"   Predicted Tamil: {pred_samples[i]}")
    print("-" * 60)

print(f"✅ Pipeline Complete. Model trained and MongoDB synced.")