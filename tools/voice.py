#!/usr/bin/env python3
"""Makes the recorded voice on GitHub's computers (see .github/workflows/voice.yml). Never needed on the laptop.

  voice.py say                       print what the voice will really say, unit by unit (no model needed)
  voice.py plan OLD.json SHARDS      print "shards=[...]" for the workflow: which parts have work to do
  voice.py make OLD.json SHARDS N DIR    record part N into DIR (Kokoro-82M, Apache-2.0)
  voice.py check DIR                 listen back with Whisper and list words that came out wrong
  voice.py collect DIR INDEX.json    join the parts into one index
"""
import hashlib, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VERSION = "1"                       # raise it to record everything again
NARRATOR, INTERVIEWER, SPEED, RATE = "af_heart", "am_michael", 0.95, 24000

# ---------------------------------------------------------------- how things are spoken
# exact pieces of text, before any rule
PIECES = {
    # words that are written the same but sound different: "reed" and "red" make the voice say "read" in the right way
    "If you read “mAP": "If you reed “mAP", "You read this sentence word": "You reed this sentence word", "imagine you read a whole page": "imagine you reed a whole page", "You read a menu": "You reed a menu", "I read real or": "I reed real or",
    "new models read a sentence": "new models reed a sentence", "Experts read in three": "Experts reed in three", "friends read the same": "friends reed the same", "you only read the answers": "you only reed the answers", "like Mamba read with": "like Mamba reed with",
    "They read cleaner data": "They reed cleaner data", "Reranker: read the best": "Reranker: reed the best", "like Whisper read the": "like Whisper reed the", "add read replicas": "add reed replicas", "The model read: “speed limit": "The model red: “speed limit",
    "alone when lives or a lot": "alone when people's lives or a lot", "Perfect for GPUs.": "That is perfect for GPUs.", "Perfect for sorting": "That is perfect for sorting", "Empty is NULL: use IS NULL.": "Empty is null. You use: is null.",
    "Use parameters: execute(": "Instead, use parameters: execute(", "explain, use, own experience": "explain it, use it, own experience", "called .gitignore, and": "called dot git ignore, and",
    "Here the log is ln and not log₂.": "Here the log is the natural one, l n, and not the log to the base 2.",
    "the logarithm of p / (1 − p)": "the logarithm of p divided by 1 minus p", "X · Wᵀ + b": "X times W transposed, plus b",
    "a batch of (64, 784) and gives (64, 128)": "a batch of 64 by 784, and gives 64 by 128",
    "If the user asks “and on Sunday?”, the model needs": "If the user asks: and on Sunday? Then the model needs",
    "“You have never paid this person before. Are you sure?” costs little": "The question: you have never paid this person before, are you sure? It costs little",
    "The = sign does not mean": "The equals sign does not mean",
    "= stores, print shows.": "The equals sign stores, print shows.",
    "What is the difference between = and == in Python?": "What is the difference between one equals sign and two equals signs in Python?",
    "like x = 5.": "like x equals 5.", "x == 5 asks": "x double equals 5 asks",
    "prices[0]": "prices, with a zero in square brackets",
    "List: [1, 2, 3], ordered, counting starts at 0, [-1] is the last.": "List: in square brackets, ordered, counting starts at 0, minus 1 is the last.",
    "Slice x[a:b]: from a up to": "Slice, x with a colon b: from a up to",
    "Dictionary: {key: value}, finds": "Dictionary: key, colon, value. Finds",
    "if / elif / else:": "if, else if, else:",
    "[f(x) for x in list if ...] builds": "The square bracket with a for inside builds",
    "for example [p * 2 for p in prices if p < 50].": "for example: p times 2, for p in prices, if p is less than 50.",
    "clean_text(x) needs": "clean text needs", "def name(inputs): makes": "def, a name, and the inputs in brackets makes",
    'f"Summarise this text: {text}".': "Summarise this text, and then the variable in curly brackets.",
    'f-strings put values into text: f"Hello {name}".': "f strings put values into text, for example hello, and then the name in curly brackets.",
    'moti.learn("sit") quietly becomes Dog.learn(moti, "sit").': "moti dot learn sit quietly becomes: dog dot learn, with moti and sit in the brackets.",
    "self.name": "self dot name", "__init__ runs": "The init method runs",
    "model = LinearRegression() creates an object, and after model.fit(X, y) this": "Calling it creates an object, and after model dot fit this",
    "Print x.shape first": "Print x dot shape first", "axis=0 goes": "axis zero goes", "axis=1 goes": "axis one goes",
    'df = pd.read_csv("sales.csv").': "d f equals p d dot reed c s v, and the name of the file.",
    'Filter with a condition in brackets: df[df["sold"] > 20].': "Filter with a condition in square brackets, for example: sold is greater than 20.",
    "amount = NULL never works. You write amount IS NULL.": "amount equals null never works. You write: amount is null.",
    "HAVING COUNT(*) > 5 keeps": "having count star greater than 5 keeps",
    "DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) in a WITH block": "dense rank, over, partition by department, order by salary descending, in a with block",
    "DENSE_RANK": "dense rank", "ROW_NUMBER": "row number",
    "The sign Σ is called sigma.": "The sign that looks like an angular E is called sigma.", "Σ means": "Sigma means",
    "Write it as a list: [8, 6, 3]. That is a vector.": "Write it as a list: eight, six, three. That is a vector.",
    "A house can be [size, rooms, age].": "A house can be: size, rooms, age.",
    "[1, 2] + [3, 1] = [4, 3].": "One, two, plus three, one, gives four, three.",
    "2 × [1, 2] = [2, 4].": "Two times one, two, gives two, four.",
    "Chai A is [8, 6, 3], chai B is [7, 6, 4].": "Chai A is eight, six, three. Chai B is seven, six, four.",
    "Asha likes [action 0.9, romance 0.1]. Film one is [0.8, 0.2]. Film two is [0.1, 0.9].": "Asha likes action 0.9, and romance 0.1. Film one is 0.8 and 0.2. Film two is 0.1 and 0.9.",
    "Shapes: (a × b) · (b × c) → (a × c).": "Shapes: a by b, times b by c, gives a by c.",
    "with the shape 1000 × 5": "with the shape 1000 by 5", "rows × columns": "rows by columns",
    "y = 2x + 1: put in 3": "y equals two x plus one: put in 3", "log₂(8) asks": "The log to the base 2 of 8 asks",
    "with the number e ≈ 2.718": "with the number e, about 2.718", "−ln(0.9) is small, −ln(0.01) is big": "minus log of 0.9 is small, minus log of 0.01 is big",
    "log(a × b) = log(a) + log(b): multiplying": "The log of a times b is the log of a plus the log of b: multiplying",
    "The slope of x² is 2x.": "The slope of x squared is two x.", "you mostly see ln, the log": "you mostly see l n, the log",
    "written P(rain | clouds). The line means": "written: P of rain, a line, clouds. The line means",
    "P(spam | these words), P(next word | the words so far)": "the chance of spam, given these words. The chance of the next word, given the words so far",
    "P(A | B): the chance": "P of A given B: the chance", "−log(probability)": "minus the log of the probability",
    "(size in m² and in square feet)": "(size in square metres and in square feet)", "ReLU: max(0, z).": "ReLU: the larger one of zero and z.",
    "Batch norm needs eval() mode in use.": "Batch norm needs eval mode in use.", "output = layer(x) + x": "output equals layer of x, plus x",
    "ln(number of classes)": "log of the number of classes", "model.train(): dropout on": "model dot train: dropout on", "model.eval(): dropout off": "model dot eval: dropout off",
    "torch.no_grad()": "torch dot no grad", "model.eval()": "model dot eval", "model.train()": "model dot train", "Loop: zero_grad,": "Loop: zero grad,", "train() and eval() switch": "train and eval switch",
    "Size = (n − f + 2p) / s + 1.": "Size equals: n minus f plus two p, divided by s, plus one.",
    "“mAP@50”": "M A P at fifty", "Score by query · key": "Score by query times key", "Score (Q·K), scale (√d), softmax, mix (V).": "Score, scale, softmax, mix.",
    "root of d_k, times V": "root of d k, times V", "variance d_k": "variance d k", "For large d_k": "For large d k", "root of d_k brings": "root of d k brings",
    "Block = attention (talk) + small network (think).": "A block is attention, that is talking, plus a small network, that is thinking.",
    "“I drink hot [?] in the morning.”": "I drink hot, something, in the morning.", "attention is O(n²)": "attention is big O of n squared",
    "The price: n² pairs.": "The price: n squared pairs.", "for example <document> … </document>.": "for example the word document in angle brackets, before and after the text.",
    "max_tokens": "max tokens", "delivery_date, not d2": "delivery date, not d 2", "Recall@k: how": "Recall at k: how", "Precision@k: how": "Precision at k: how", "recall@k": "recall at k", "precision@k": "precision at k", "recall@5": "recall at five",
    "V(s): how good": "V of s: how good", "Q(s, a): how good": "Q of s and a: how good", "called gamma, γ.": "called gamma.", "α, alpha, is the learning rate": "Alpha is the learning rate", "called epsilon, ε.": "called epsilon.",
    'Somebody sends {"size": "big"}.': "Somebody sends the word big as the size.", "by itself: 422, size": "by itself, error four twenty-two: size",
    'execute("… WHERE name = ?", (name,)).': "a question mark in the command, and the value separately.",
    "“2 × dosa, table 7”": "Two dosas, table 7", "p99 = 2 seconds means": "p ninety-nine of 2 seconds means", "N + 1: always": "N plus one: always",
    "model_final.pkl, model_final2.pkl, model_really_final.pkl.": "Model final. Model final two. Model really final.",
    "On day 3, p = 0.04.": "On day 3, p is 0.04.", "“umbrellas: +10 for rain”": "umbrellas: plus ten for rain",
    "“test2_new.ipynb”": "test two new", "A requirements.txt with": "A requirements file with", "json.loads turns": "json loads turns",
    "“AI engineer | RAG, Python, FastAPI | built an assistant for …”": "AI engineer. RAG, Python, FastAPI. Built an assistant for, and so on",
    "so the time is O(n).": "so the time is big O of n.", "so the memory is O(n) too": "so the memory is big O of n too", "That is O(n log n) in time": "That is big O of n log n in time", "slow, n².": "slow, n squared.",
    "many n² solutions into n": "many n squared solutions into n", "like “un” + “happi” + “ness”": "like un, happy, ness",
    "2 to 5 times the average": "two to five times the average", "→ “Paris”": ". Paris", "small < medium < large": "small, then medium, then large", "School < Bachelor < Master": "School, then Bachelor, then Master", "bits / 8": "bits, divided by 8",
    "max(0, z)": "the larger one of zero and z", "n_neighbors": "n neighbors", "value_counts": "value counts", "read_csv": "reed c s v", "range(5)": "range five", "range(n)": "range n", "k-means++": "k means plus plus",
    "Photo → patches → vectors → adapter → LLM.": "Photo, patches, vectors, adapter, language model.", "CI/CD": "C I C D", "A/B": "A B", "A/A": "A A", "ZeRO / FSDP": "Zero and F S D P",
}
# whole words. /…/ = the exact sounds (Misaki's alphabet)
WORDS = {
    "LoRA": "/lˈɔɹə/", "QLoRA": "Q /lˈɔɹə/", "ReLU": "/ɹˈAlu/", "GELU": "/ʤˈɛlu/", "SwiGLU": "/swˈɪɡlu/", "NumPy": "/nˈʌmpˌI/", "numpy": "/nˈʌmpˌI/", "PyTorch": "/pˈItˌɔɹʧ/", "SQL": "/sˈikwəl/", "NoSQL": "no /sˈikwəl/", "PostgreSQL": "/pˈOstɡɹˌɛs/",
    "JSON": "/ʤˈAsən/", "json": "/ʤˈAsən/", "Json": "/ʤˈAsən/", "t-SNE": "/tˈisnˌi/", "UMAP": "/jˈumˌæp/", "DBSCAN": "D B scan", "HDBSCAN": "H D B scan", "SMOTE": "smoat", "SARSA": "/sˈɑɹsə/", "XGBoost": "X G boost", "LightGBM": "light G B M", "CatBoost": "cat boost",
    "AdamW": "Adam W", "RoPE": "rope", "RMSNorm": "R M S norm", "GGUF": "G G U F", "vLLM": "V L L M", "ONNX": "/ˈɑnɪks/", "YOLO": "/jˈOlO/", "mAP": "M A P", "IoU": "I O U", "ViT": "V I T", "ViTs": "V I Ts", "U-Net": "you net", "ResNet": "/ɹˈɛznˌɛt/", "ResNets": "/ɹˈɛznˌɛts/",
    "AlexNet": "Alex net", "LeNet": "/lənˈɛt/", "GoogLeNet": "Google net", "ImageNet": "image net", "MobileNet": "mobile net", "EfficientNet": "efficient net", "ControlNet": "control net", "MoE": "M O E", "MLOps": "M L ops", "LLMOps": "L L M ops", "DevOps": "dev ops", "MLflow": "M L flow",
    "FastAPI": "fast A P I", "GitHub": "git hub", "TF-IDF": "T F I D F", "BM25": "B M twenty-five", "k-NN": "k N N", "kNN": "k N N", "F1": "F one", "GPT-2": "G P T two", "GPT-3": "G P T three", "T5": "T five", "L1": "L one", "L2": "L two", "p95": "p ninety-five", "p99": "p ninety-nine",
    "INT8": "int eight", "bf16": "B F sixteen", "GSM8K": "G S M eight K", "Neo4j": "Neo four J", "word2vec": "word to veck", "Word2vec": "word to veck", "wav2vec": "wave to veck", "arXiv": "archive", "NeurIPS": "/nˈʊɹɪps/", "GraphSAGE": "graph sage", "REINFORCE": "reinforce", "GAN": "/ɡˈæn/", "GANs": "/ɡˈænz/", "SHAP": "/ʃˈæp/",
    "MAPE": "/mˈAp/", "DAG": "dag", "README": "reed me", "VRAM": "V ram", "TensorRT": "tensor R T", "TensorFlow": "tensor flow", "JAX": "jacks", "AVG": "average", "DESC": "descending", "np": "N P", "nn": "N N", "df": "D F", "Df": "D F", "src": "source", "str": "string", "elif": "/ˈɛlˌɪf/", "Elif": "/ˈɛlˌɪf/", "async": "/ˈAsˌɪŋk/", "bcrypt": "B crypt", "pgvector": "P G vector",
    "Argon2": "argon two", "Pydantic": "/pIdˈæntɪk/", "Qdrant": "quadrant", "Weaviate": "/wˈivˌiAt/", "logits": "/lˈOʤɪts/", "Logits": "/lˈOʤɪts/", "softmax": "soft max", "Softmax": "Soft max", "YouTube": "You Tube", "ChatGPT": "chat G P T", "DeepMind": "deep mind", "AlphaGo": "alpha go", "AlphaFold": "alpha fold", "AlphaZero": "alpha zero",
    "DreamBooth": "dream booth", "DynamoDB": "dynamo D B", "MongoDB": "mongo D B", "FlashAttention": "flash attention", "HumanEval": "human /ˈivˌæl/", "JavaScript": "java script", "LambdaMART": "lambda mart", "LangSmith": "lang smith", "LinearRegression": "linear regression", "DataFrame": "data frame", "CrossEntropyLoss": "cross entropy loss", "ValueError": "value error",
    "ModernBERT": "modern bert", "PR-AUC": "P R A U C", "R-CNN": "R C N N", "SWE-bench": "swee bench", "iPhone": "I phone", "PhD": "P H D", "LeCun": "/ləkˈʌn/", "DINO": "/dˈInO/", "E-4012": "E 40 12", "FR3E": "F R three E", "XR-2014": "X R 20 14", "XR-2041": "X R 20 41", "BERT": "bert", "CLIP": "clip", "RAG": "rag", "RAGs": "rags", "ACID": "acid", "CAP": "cap", "REST": "rest", "RESTful": "restful",
    "Pune": "/pˈunA/", "Nagpur": "/nˈɑɡpˌʊɹ/", "lakh": "/lˈɑk/", "Diwali": "/dɪwˈɑli/", "Zoya": "/zˈYə/", "Meera": "/mˈɪɹə/", "Asha": "/ˈɑʃə/", "Kabir": "/kəbˈɪɹ/", "Ravi": "/ɹˈɑvi/", "Moti": "/mˈOti/", "moti": "/mˈOti/", "dosa": "/dˈOsə/", "dosas": "/dˈOsəz/", "chai": "/ʧˈI/", "Chai": "/ʧˈI/", "Sharma": "/ʃˈɑɹmə/",
    "scikit-learn": "/sˈIkɪt/ learn", "safetensors": "safe tensors", "Moravec": "/mˈɔɹəvˌɛk/", "Moravec’s": "/mˈɔɹəvˌɛks/", "eval": "/ˈivˌæl/", "evals": "/ˈivˌælz/", "Evals": "/ˈivˌælz/", "groupby": "group by", "idempotency": "/ˌIdəmpˈOtᵊnsi/", "Kubeflow": "/kjˈubflˌO/",
    "AWS": "A W S", "PSI": "P S I", "tanh": "tan H", "Tanh": "Tan H", "epoch": "/ˈɛpˌɑk/", "Epoch": "/ˈɛpˌɑk/", "epochs": "/ˈɛpˌɑks/", "backend": "/bˈækˌɛnd/", "Backend": "/bˈækˌɛnd/", "pretrained": "/pɹˌitɹˈAnd/", "Goodfellow": "/ɡˈʊdfˌɛlO/",
    "preprocessing": "/pɹˌipɹˈɑsˌɛsɪŋ/", "Preprocessing": "/pɹˌipɹˈɑsˌɛsɪŋ/", "backtesting": "/bˈæktˌɛstɪŋ/", "Backtesting": "/bˈæktˌɛstɪŋ/", "reparameterisation": "/ɹˌipəɹˌæməTəɹəzˈAʃən/", "superposition": "/sˌupəɹpəzˈɪʃən/", "Superposition": "/sˌupəɹpəzˈɪʃən/",
    "rerank": "/ɹˌiɹˈæŋk/", "reranker": "/ɹˌiɹˈæŋkəɹ/", "Reranker": "/ɹˌiɹˈæŋkəɹ/", "reranking": "/ɹˌiɹˈæŋkɪŋ/", "Reranking": "/ɹˌiɹˈæŋkɪŋ/",
    "Laplace": "/ləplˈɑs/", "Optuna": "/ɑptˈunə/", "Redis": "/ɹˈɛdɪs/", "CASP": "/kˈæsp/", "recall": "/ɹˈikˌɔl/", "Recall": "/ɹˈikˌɔl/", "refund": "/ɹˈifˌʌnd/", "alternate": "/ˈɔltəɹnˌAt/",
    "ln": "L N", "vs": "versus", "e.g.": "for example", "KB": "kilobytes", "MB": "megabytes", "GB": "gigabytes", "TB": "terabytes", "PB": "petabytes", "ms": "milliseconds", "AUC": "A U C", "EDA": "E D A", "USA": "U S A", "PIN": "pin", "OK": "okay",
    "NULL": "null", "NULLs": "nulls", "SUM": "sum", "COUNT": "count", "MIN": "min", "MAX": "max", "BY": "by", "IS": "is", "ON": "on", "IN": "in", "GET": "get", "POST": "post", "PUT": "put", "DELETE": "delete", "SELECT": "select", "FROM": "from", "WHERE": "where", "GROUP": "group", "HAVING": "having", "ORDER": "order", "OVER": "over", "PARTITION": "partition",
    "WITH": "with", "JOIN": "join", "LEFT": "left", "INNER": "inner", "BEGIN": "begin", "COMMIT": "commit", "ROLLBACK": "roll back", "STAR": "star", "NUMBER": "number", "RANK": "rank", "ROW": "row", "DENSE": "dense", "XOR": "X or", "ZeRO": "zero", "IT": "I T",
}
SIGNS = [(r"(?<![\d./])(\d+|n)\s*×\s*\1(?!\d|\.\d|/)", r"\1 by \1"), (r"…\s+(?=[A-Z])", ". "), (r"(\d)\s*×\s*(\d+)\s*(pixels|filter|layers?|see|see an|table|grid)", r"\1 by \2 \3"), ("×", " times "), ("÷", " divided by "), ("≈", " is about "), ("≥", " at least "), ("≤", " at most "), ("ŷ", " y hat "), ("bias²", "bias squared"), ("R²", "R squared"), ("n²", "n squared"), ("²", " squared"), ("³", " cubed"),
         (r"√d\b", " the square root of d"), ("√", " the square root of "), ("λ", " lambda "), ("γ", " gamma "), ("α", " alpha "), ("ε", " epsilon "), ("Σ", " the sum of "), (r"₹\s?([\d,.]+)", r"\1 rupees"), (r"(\d)\s?%", r"\1 percent"), ("%", " percent "), (r"(\d)\s*[–-]\s*(\d)", r"\1 to \2"), (r"\s[−–—]\s", " minus "),
         (r"[−](?=\d|\w)", "minus "), (r"(^|[\s(“])[+](\d)", r"\1plus \2"), (r"\s\+\s", " plus "), (r"(\d+)/(\d+)", r"\1 over \2"), (r"\s=\s", " equals "), (r"\s·\s", " times "), (r"(\w)·(\w)", r"\1 times \2"), (r"\s→\s", ", then "), (r"\s<\s", " is less than "), (r"\s>\s", " is greater than "), (r"(\w)@(\w)", r"\1 at \2"),
         ("_", " "), (r"\s\|\s", ", "), (r"…\s*$", "."), ("…", ", "), (r"\(\)", ""), (r"[{}\[\]*`<>]", " "), (r"\s/\s", ", or "), ("&", " and "), (r"(\d)\s?x\b", r"\1 x")]
UK = [(r"\b(\w*(?:token|normal|general|optim|quant|regular|standard|vector|random|minim|maxim|recogn|summar|initial|parameter|priorit|synchron|apolog|author|local|critic|organ|factor|memor|real|special|visual|categor|util|penal|personal|final|custom))is(e|ed|es|er|ers|ing|ation|ations)\b", r"\1iz\2"),
      (r"\b([Cc]ol|[Nn]eighb|[Bb]ehavi|[Ff]av|[Hh]on|[Hh]arb|[Tt]um|[Ff]lav|[Ll]ab|[Rr]um)our", r"\1or"), (r"\b([Cc]ent|[Mm]et|[Kk]ilomet|[Ll]it)re(s?)\b", r"\1er\2"), (r"\b([Pp])ractis", r"\1ractic"), (r"\blicence", "license"), (r"\bjudgement", "judgment"), (r"\bunlabelled", "unlabeled"), (r"\blabelled", "labeled"), (r"\bdistil\b", "distill"), (r"\bfulfils?\b", "fulfill")]


def say(text):
    t = text
    for a, b in PIECES.items(): t = t.replace(a, b)
    hidden = []

    def word(m):
        w = WORDS.get(m[0])
        if w is None: return m[0]
        # words given as sounds are hidden until the end, so that no rule touches them
        out = re.sub(r"/([^/]+)/", lambda s: hidden.append((m[0], s[1])) or f"\x01{len(hidden) - 1}\x02", w)
        return out
    names = sorted(WORDS, key=len, reverse=True)
    t = re.sub(r"(?<![\w-])(" + "|".join(map(re.escape, names)) + r")(?![\w]|-\d)", word, t)
    for a, b in SIGNS: t = re.sub(a, b, t)
    for a, b in UK: t = re.sub(a, b, t)
    t = t.replace("“", "").replace("”", "").replace('"', "").replace("’", "'").replace("‘", "'")
    t = re.sub(r"\s+([,.;:!?])", r"\1", re.sub(r"\s{2,}", " ", t)).strip()
    t = re.sub(r"\(\s*", "(", t); t = re.sub(r"\s*\)", ")", t)
    t = re.sub(r"^[,.;:]\s*", "", t)
    # a colon in the middle is read as a short stop, brackets as commas
    t = re.sub(r"\s*\(([^()]+)\)", r", \1,", t); t = re.sub(r",\s*([,.;:!?])", r"\1", t); t = re.sub(r"([.;:!?]),", r"\1", t)
    if t and t[-1] not in ".!?:": t = t.rstrip(",;") + "."
    if t.endswith(":"): t = t[:-1] + "."
    t = re.sub(r"(?<!\.)\.\.(?!\.)", ".", t); t = re.sub(r"\.{4,}", "...", t)
    return re.sub("\x01(\\d+)\x02", lambda m: "[%s](/%s/)" % (re.sub(r"\W", "", hidden[int(m[1])][0]), hidden[int(m[1])][1]), t)


def lessons():
    plan = json.loads((ROOT / "tools" / "voice-plan.json").read_text(encoding="utf-8"))
    for p in plan:
        u = [[w, say(t)] for w, t in p["u"]]
        p["intro"] = say(f"{p['name']}, station {p['n']}. {p['t']}{'' if p['t'][-1] in '.?!' else '.'}")
        p["k"] = hashlib.sha1(json.dumps([VERSION, NARRATOR, INTERVIEWER, SPEED, p["intro"], u, p["cards"]], ensure_ascii=False).encode()).hexdigest()[:12]
        p["u"] = u
    return plan


def shard_of(todo, n):
    """spread the work evenly: the longest lesson first, always to the part with the least work"""
    box = [[0, []] for _ in range(n)]
    for p in sorted(todo, key=lambda p: -sum(len(t) for _, t in p["u"])):
        b = min(box, key=lambda b: b[0]); b[0] += sum(len(t) for _, t in p["u"]); b[1].append(p)
    return [b[1] for b in box]


def todo(old): return [p for p in lessons() if old.get(p["id"], {}).get("k") != p["k"]]


def make(old, n, i, out):
    import numpy as np, soundfile as sf, time
    from kokoro import KPipeline
    pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    mine = shard_of(todo(old), n)[i]; out.mkdir(parents=True, exist_ok=True); index = {}; t0 = time.time(); total = 0

    def speak(text, voice):
        parts = [r.audio.numpy() if hasattr(r.audio, "numpy") else np.asarray(r.audio) for r in pipe(text, voice=voice, speed=SPEED, split_pattern=r"\n+") if r.audio is not None]
        if not parts: return np.zeros(int(.05 * RATE), dtype=np.float32)
        a = np.concatenate(parts).astype(np.float32); loud = np.where(np.abs(a) > .004)[0]
        if len(loud): a = a[max(0, loud[0] - int(.03 * RATE)):loud[-1] + int(.06 * RATE)]
        rms = float(np.sqrt(np.mean(a[np.abs(a) > .01] ** 2))) if (np.abs(a) > .01).any() else 0
        return a * (.085 / rms) if rms > 0 else a          # both voices equally loud
    hush = lambda s: np.zeros(int(s * RATE), dtype=np.float32)
    for p in mine:
        sound = [hush(.25), speak(p["intro"], NARRATOR), hush(.8)]; at = sum(map(len, sound)); start = []
        for k, (who, text) in enumerate(p["u"]):
            a = speak(text, INTERVIEWER if who else NARRATOR); start.append(round(at / RATE, 2) if k else 0)
            new = k + 1 < len(p["u"]) and p["cards"][k + 1] != p["cards"][k]; head = k == 0 or p["cards"][k - 1] != p["cards"][k]
            gap = hush(1.2 if who else .95 if new else .5 if head and len(text) < 60 else .42); sound += [a, gap]; at += len(a) + len(gap)
        sound.append(hush(1.2)); x = np.clip(np.concatenate(sound), -.97, .97); wav = out / f"{p['id']}.wav"; mp3 = out / f"{p['id']}.mp3"
        sf.write(wav, x, RATE); subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-ac", "1", "-c:a", "libmp3lame", "-b:a", "48k", str(mp3)], check=True); wav.unlink()
        index[p["id"]] = {"h": p["h"], "k": p["k"], "d": round(len(x) / RATE, 1), "m": start, "s": mp3.stat().st_size}; total += len(x) / RATE
        print(f"{p['id']}: {len(x) / RATE:.0f} s of voice, {time.time() - t0:.0f} s of work", flush=True)
    (out / f"part-{i}.json").write_text(json.dumps(index, separators=(",", ":")))
    print(f"part {i}: {len(mine)} lessons, {total / 60:.0f} minutes of voice")


def check(out):
    """Whisper writes down what it hears. Words that differ often point to a wrong pronunciation."""
    import collections, difflib
    import numpy as np
    from faster_whisper import WhisperModel
    model = WhisperModel("small.en", device="cpu", compute_type="int8"); plan = {p["id"]: p for p in lessons()}; wrong = collections.Counter(); lines = []
    DIGIT = {w: str(i) for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve".split())}

    def tidy(t):
        t = re.sub(r"\[([^\]]+)\]\(/[^/]+/\)", r"\1", t).lower().replace(",", "").replace("%", " percent").replace("-", " ").replace("’", "'"); t = re.sub(r"\bree?d me\b", "readme", re.sub(r"\breed\b", "read", t))
        t = re.sub(r"\b(?:[a-z] )+[a-z]\b", lambda m: m[0].replace(" ", "") if len(m[0]) > 3 or m[0] not in ("a", "i") else m[0], t)       # "a p i" is "api"
        return [DIGIT.get(w, w) for w in re.findall(r"\d+\.\d+|[a-z0-9']+", t)]

    def hear(f):
        # ffmpeg reads the file, because the reader inside the listener breaks with new versions of its library
        x = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(f), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout, np.float32)
        try: return " ".join(s.text for s in model.transcribe(x, language="en", beam_size=1, vad_filter=True)[0])
        except Exception as e: print("without the silence filter:", e); return " ".join(s.text for s in model.transcribe(x, language="en", beam_size=1)[0])
    where = {}
    for f in sorted(out.glob("*.mp3")):
        p = plan[f.stem]; want = tidy(" ".join([p["intro"]] + [t for _, t in p["u"]])); got = tidy(hear(f)); same = 0
        for op, a, b, c, d in difflib.SequenceMatcher(None, want, got, autojunk=False).get_opcodes():
            if op == "equal": same += b - a
            else:
                pair = (" ".join(want[a:b])[:60], " ".join(got[c:d])[:60]); wrong[pair] += 1
                where.setdefault(pair, f"{f.stem}: {' '.join(want[max(0, a - 5):a])} [{pair[0]}] {' '.join(want[b:b + 5])}")
        lines.append((same / max(1, len(want)), f.stem, len(want), len(got)))
    lines.sort(); (out / "check.txt").write_text("\n".join(f"{n}\t{a}\t{b}\t{where[(a, b)]}" for (a, b), n in wrong.most_common()) + "\n--\n" + "\n".join(f"{s:.3f}\t{i}\t{a}\t{b}" for s, i, a, b in lines))
    print("least alike:", *[f"{s:.0%} {i} ({a} words, heard {b})" for s, i, a, b in lines[:12]], sep="\n  ")
    print("average", f"{sum(s for s, *_ in lines) / max(1, len(lines)):.1%}")
    print("DIFFERENT|" + "|".join(f"{a} > {b} x{n}" for (a, b), n in wrong.most_common(400)))


def sounds(file):
    """Writes down which sounds the voice will make: for every word that is not in its dictionary, and for words that can be said in two ways."""
    from kokoro import KPipeline
    g2p = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M", model=False).g2p; seen, two = {}, {}
    TWO = set("""read reads live lives lead leads close closes use uses separate separates content contents record records object objects present presents minute minutes tear tears wind row rows subject project projects produce
        progress contract conflict conflicts contrast increase increases decrease decreases estimate estimates graduate graduates approximate alternate duplicate duplicates house excuse abuse perfect permit refuse reject rejects suspect transfer
        transfers transform transforms update updates upset import imports export insert inserts extract extracts compound compact console invalid moderate deliberate attribute attributes combine compress conduct contest converse convert defect
        discount discounts document documents impact incline learned resume resumes supplement associate associates appropriate advocate coordinate coordinates aggregate aggregates delegate syndicate axes bass does dove job polish wound sow bow number a
        address research process processes report reports detail details overlap overlaps repeat repeats reset upgrade upgrades download downloads test default defaults output outputs input inputs""".split())
    for p in lessons():
        for t in [p["intro"]] + [t for _, t in p["u"]]:
            toks = [k for k in g2p(t)[1] if k.phonemes and re.search("[A-Za-z]", k.text)]
            for i, k in enumerate(toks):
                w, near = k.text.lower(), " ".join(x.text for x in toks[max(0, i - 4):i + 5]); rate = getattr(getattr(k, "_", None), "rating", None)
                e = seen.setdefault((w, k.phonemes), [0, rate, k.tag, p["id"], near]); e[0] += 1
                if w in TWO: two.setdefault(w, {}).setdefault(k.phonemes, []).append((k.tag, p["id"], near))
    with open(file, "w", encoding="utf-8") as f:
        f.write("== not in the big dictionary\n")
        for (w, ps), (n, rate, tag, i, near) in sorted(seen.items(), key=lambda x: (str(x[1][1]), x[0])):
            if rate not in (4, 5): f.write(f"{rate}\t{n}\t{w}\t{ps}\t{tag}\t{i}\t{near}\n")
        f.write("== given by hand\n")
        for (w, ps), (n, rate, tag, i, near) in sorted(seen.items()):
            if rate == 5: f.write(f"{n}\t{w}\t{ps}\t{i}\n")
        f.write("== two ways to say it\n")
        for w, forms in sorted(two.items()):
            if w == "a": forms = {ps: L for ps, L in forms.items() if "A" in ps}          # the name of the letter, where the little word may be meant
            if len(forms) > 1 or w in ("a", "read", "live", "lead", "close", "separate", "content", "learned", "resume", "axes", "minute"):
                for ps, L in sorted(forms.items(), key=lambda x: -len(x[1])):
                    f.write(f"{w}\t{ps}\t{len(L)}\n"); f.writelines(f"\t{t}\t{i}\t{near}\n" for t, i, near in L[:60])
    print(len(seen), "different words")


if __name__ == "__main__":
    cmd, *a = sys.argv[1:] or ["say"]
    if cmd == "say":
        for p in lessons():
            print(f"\n== {p['id']}: {p['intro']}")
            for w, t in p["u"]: print(("? " if w else "  ") + t)
    elif cmd == "plan":
        old = json.loads(Path(a[0]).read_text() or "{}"); n = min(int(a[1]), max(1, len(todo(old)))); print("shards=" + json.dumps([i for i, s in enumerate(shard_of(todo(old), n)) if s]))
        print(f"parts={n}")
    elif cmd == "make": make(json.loads(Path(a[0]).read_text() or "{}"), int(a[1]), int(a[2]), Path(a[3]))
    elif cmd == "check": check(Path(a[0]))
    elif cmd == "sounds": sounds(a[0])
    elif cmd == "collect":
        d, index = Path(a[0]), Path(a[1]); known = {p["id"]: p for p in lessons()}; old = json.loads(index.read_text()) if index.exists() else {}
        for f in d.glob("part-*.json"): old.update(json.loads(f.read_text())); f.unlink()
        for f in d.glob("*.mp3"):
            if f.stem not in known: f.unlink()
        old = {i: v for i, v in old.items() if i in known and (d / f"{i}.mp3").exists()}
        index.write_text(json.dumps(old, separators=(",", ":"))); print(len(old), "of", len(known), "lessons have a voice,", round(sum(v["d"] for v in old.values()) / 3600, 1), "hours,", round(sum(v["s"] for v in old.values()) / 1e6), "MB")
