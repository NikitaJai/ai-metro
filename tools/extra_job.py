#!/usr/bin/env python3
"""The Job tab and the extra interview questions. Writes lessons/extra/job.json and lessons/extra/bank.json."""
import json
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent / "lessons" / "extra"

ROLES = [
    dict(id="ai", name="AI engineer", short="Builds apps with ready language models", day="Chatbots, search over documents, agents. You connect models, data and backend, and you measure the answers.",
         lines=dict(ST=1, PY=3, LM=3, AP=3, BE=3, JB=3, SD=2, TR=2, OP=2, ML=2, SA=2, DA=1, NN=1, TX=1, GE=1)),
    dict(id="ml", name="ML engineer", short="Trains models and brings them live", day="Data pipelines, training, serving, speed. You write solid code, and your models work every day.",
         lines=dict(ST=1, PY=3, DA=3, ML=3, NN=3, OP=3, SD=3, JB=3, MA=2, CL=2, TR=2, BE=2, LM=2, CV=1, TX=1, AP=1, SA=1)),
    dict(id="ds", name="Data scientist", short="Answers questions with data and tests", day="Statistics, experiments, models and clear stories for people who decide.",
         lines=dict(ST=1, PY=3, MA=3, DA=3, ML=3, CL=3, JB=3, SA=2, NN=1, LM=1, AP=1, OP=1, SD=1, FR=1)),
    dict(id="da", name="Data analyst", short="SQL, reports, dashboards", day="You find out what is going on in a company and show it so that everybody understands it. A classic way into data.",
         lines=dict(ST=2, PY=3, DA=3, JB=3, MA=2, ML=2, CL=1, AP=1, SA=1)),
    dict(id="ops", name="MLOps engineer", short="Pipelines, servers, monitoring", day="You make sure that models are trained, tested, updated and watched, without anybody doing it by hand.",
         lines=dict(ST=1, PY=3, BE=3, SD=3, OP=3, JB=3, ML=2, DA=1, NN=1, LM=1, AP=1, SA=1)),
    dict(id="res", name="Research", short="Invents and tests new methods", day="Reading papers, building experiments, writing. Often with a master's degree or a PhD, but not always.",
         lines=dict(ST=1, PY=3, MA=3, ML=3, NN=3, TR=3, LM=3, GE=2, RL=2, CV=2, TX=2, FR=2, SA=2, JB=2, CL=1)),
]

PROJECTS = [
    dict(id="rag", t="Ask my documents", s="A search assistant that answers from your own texts", time="3 to 4 weekends",
         what="Take 50 to 300 documents about something that you know well: rules of a housing society, manuals of machines, recipes of a family, the timetable rules of a railway. People ask questions, your app answers and shows the **source**.",
         shows="RAG, embeddings, evaluation, a small backend. This is one of the most asked skills for AI engineers.",
         tools="Python, an embedding model, a vector store such as pgvector, Chroma or FAISS, an LLM API or a small open model, FastAPI",
         data="Your own texts, or public ones: government pages, manuals, Wikipedia. No private data of other people.",
         steps=["Collect the documents and write down **who** has which question", "Write **60 test questions** with the right answer and the right source, before you build anything", "Simplest version: cut into pieces, embed, take the best 5, answer with source", "Measure two things: is the right piece among the 5, and is the answer right?", "Improve one thing at a time: chunk size, keyword search in addition, a reranker. Write each result in a table", "Teach it to say \"I do not know\", and test that with 15 questions that have no answer", "Put it online with FastAPI and a simple page, with a limit for costs", "README with a picture, the table and three honest weak points"],
         code='''# Step 4: measure the search before you touch anything else
def recall_at_k(questions, search, k=5):
    hits = 0
    for q in questions:
        found = [d["id"] for d in search(q["text"], k)]
        hits += q["source_id"] in found
    return hits / len(questions)

questions = [
    {"text": "How long are guests allowed to park?", "source_id": "rules-12"},
    {"text": "Who pays for a broken window?", "source_id": "rules-31"},
]
# print(recall_at_k(questions, my_search))''',
         cv="Built a question assistant over **[220]** documents that answers **[87%]** of **[120]** real test questions correctly with a source, up from **[61%]** in the first version.",
         ask=["How did you choose the size of the pieces?", "How do you know if the search or the model was wrong?", "What happens if the answer is not in the documents?", "What would you change for one million documents?"], **{"for": ["ai", "ml", "ops"]}),
    dict(id="agent", t="A helper with tools", s="An agent that really does something, safely", time="2 to 3 weekends",
         what="An assistant with three or four tools for one clear job. For example: it reads a list of expenses, calculates, looks up exchange rates and writes a small report. Before it changes anything, it **asks**.",
         shows="Tool calling, the agent loop, limits, tests, logging",
         tools="Python, an LLM with tool calling, SQLite, plain functions as tools",
         data="A small database that you invent yourself, with 100 rows",
         steps=["Choose one job, and write down 25 tasks with the right result", "Write the tools as normal Python functions with clear names and error texts, and test them without a model", "Build the loop yourself: model, tool, result, model, until it is done. At most 8 rounds", "Log every step: which tool, which input, how long, how expensive", "Ask before every step that changes or deletes something", "Run the 25 tasks and count: solved, wrong, too many rounds", "Try to trick it with a text that contains an instruction, and write down what happens", "README with a short film of one complete run"],
         code='''# The heart of every agent. ask_model() is the call to the model of your choice.
def run_agent(task, tools, ask_model, max_rounds=8):
    messages = [{"role": "user", "content": task}]
    for _ in range(max_rounds):
        reply = ask_model(messages, tools)
        if reply["type"] == "answer":
            return reply["text"]
        name, args = reply["tool"], reply["input"]
        try:
            result = tools[name](**args)
        except Exception as e:                 # the model reads the error and tries again
            result = f"error: {e}"
        messages.append({"role": "assistant", "content": f"called {name} with {args}"})
        messages.append({"role": "user", "content": f"result: {result}"})
    return "stopped: too many rounds"''',
         cv="Built a tool-using assistant that solves **[21 of 25]** fixed tasks on its own, with a limit of 8 steps, full logging and a question before every change.",
         ask=["When would you not use an agent?", "What happens if a tool fails?", "How do you stop it from running for ever?", "How do you protect it against instructions inside a document?"], **{"for": ["ai"]}),
    dict(id="tab", t="Predict something from daily life", s="A classic ML project, from raw data to an API", time="3 weekends",
         what="Choose a number or a yes/no question that you care about: delay of a bus, price of a used scooter, will a shop customer come back? Collect or find data, compare simple and strong models, and put the best one behind an API.",
         shows="Data cleaning, features, honest evaluation, scikit-learn, serving",
         tools="pandas, scikit-learn, LightGBM or XGBoost, FastAPI, Docker",
         data="Your own notes for some weeks, data.gov.in, Kaggle or the UCI repository. Not Titanic, not house prices.",
         steps=["Write in one sentence what is predicted, for whom, and what a mistake costs", "Look at the data: 5 charts, 5 surprises", "Baseline first: always say the average, or the most common class", "Pipeline with cleaning and model, checked with cross-validation. If time plays a role, split by time", "Compare three models in one table", "Look at the 30 worst mistakes by hand, and make one new feature from what you see", "Explain the model with feature importance or SHAP", "API with input check, a Docker image, and a page on which one can try it"],
         code='''from sklearn.compose import make_column_transformer
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder

def compare(X, y, text_columns):
    prepare = make_column_transformer(
        (OneHotEncoder(handle_unknown="ignore", sparse_output=False), text_columns),
        remainder="passthrough")
    for name, model in {"always the average": DummyRegressor(),
                        "boosted trees": HistGradientBoostingRegressor()}.items():
        s = cross_val_score(make_pipeline(prepare, model), X, y,
                            scoring="neg_mean_absolute_error", cv=5)
        print(f"{name}: off by {-s.mean():.2f} on average")''',
         cv="Predicted **[bus delays]** with an average error of **[2.1]** minutes instead of **[4.8]** for the simple baseline, and served the model as an API with input checks and Docker.",
         ask=["How did you make sure that nothing leaked?", "Why this metric?", "What did the errors have in common?", "How would you notice that the model gets worse?"], **{"for": ["ml", "ds", "ops", "da"]}),
    dict(id="story", t="A data story", s="One question, SQL, five charts, one decision", time="1 to 2 weekends",
         what="Answer one real question with data, so that a person without a technical background can decide something. For example: at which stations of my city should a new bus line start?",
         shows="SQL, clear charts, statistics, writing",
         tools="SQL (SQLite or DuckDB), pandas, matplotlib or a dashboard tool, a good text",
         data="Open data of your city or country, data.gov.in, Our World in Data",
         steps=["Ask **one** question, and say who would decide something with the answer", "Load the data into a database, and write at least 8 queries, one of them with a window function", "Check the data: missing, double, impossible values. Write down what you did with them", "At most 5 charts. Each title says what one sees: \"Mondays are the slowest\"", "Say how sure you are: how much data, which other reasons are possible?", "Two pages of text: answer first, then the reasons, then the limits", "Show it to somebody without a technical background, and repair what was not understood"],
         cv="Analysed **[1.2 million]** bus trips with SQL and showed that **[three]** stops cause **[40%]** of all delays, presented in a two-page report with a clear proposal.",
         ask=["What was the most difficult problem in the data?", "Which other explanation is possible for your result?", "What would you check with an experiment?"], **{"for": ["da", "ds"]}),
    dict(id="eye", t="Your own image recogniser", s="Train on your own photos, use it on the phone", time="2 weekends",
         what="Teach a model to distinguish 5 to 8 things that you can photograph: plants, spices, coins, types of waste. You take the photos yourself. That is exactly what makes it interesting.",
         shows="Transfer learning, augmentation, looking at errors, a small app",
         tools="PyTorch, torchvision or timm, a free GPU notebook, Gradio",
         data="About 100 photos for each class, taken in **different** light and in different places",
         steps=["Choose the classes and take 20 photos of each. Train a first version on the same day", "Split by **place or day**, not at random. Otherwise the same table is in training and test", "Pre-trained model, train only the last layer, write down the result", "Augmentation, then train the upper layers with a small learning rate", "Look at the confusion matrix and all wrong photos. Which ones would you get wrong yourself?", "Collect more photos exactly where it fails, and measure again", "Add \"I am not sure\" for low scores", "Put it online with Gradio and try it with friends"],
         code='''import torch, torchvision
from torch import nn

model = torchvision.models.resnet18(weights="DEFAULT")   # already trained on many photos
for p in model.parameters():
    p.requires_grad = False                              # keep what it knows
model.fc = nn.Linear(model.fc.in_features, 6)            # new last layer for 6 classes

optimizer = torch.optim.AdamW(model.fc.parameters(), lr=1e-3)
loss_fn = nn.CrossEntropyLoss()''',
         cv="Trained an image classifier on **[640]** photos that I took myself: **[93%]** on photos from new places, up from **[71%]**, after targeted collection for the two weakest classes.",
         ask=["Why is a random split wrong here?", "Why does training only the last layer work with so few photos?", "What does the model do with a photo of something else?"], **{"for": ["ml", "res", "ds"]}),
    dict(id="tune", t="Prompt or fine-tune?", s="An honest comparison on one small task", time="2 weekends",
         what="Take a clear task, for example sorting customer messages into 8 groups in a fixed format. Compare: a simple prompt, a good prompt with examples, and a small open model with LoRA. Which one wins on quality, price and speed?",
         shows="Fine-tuning with LoRA, evaluation, thinking about cost",
         tools="Hugging Face transformers, peft and datasets, a free GPU notebook, an LLM API for the comparison",
         data="500 to 2,000 examples from an open dataset, plus 150 that you check by hand",
         steps=["150 test examples, checked by hand, and **never** used for anything else", "Simple prompt: measure accuracy, price for 1,000 messages, time", "Good prompt with 5 examples: measure the same three things", "Small open model with LoRA: watch training and validation loss", "Draw one chart: quality against price", "Look at 30 mistakes of each version. Do they make the same ones?", "Write one page: when would I choose which one?"],
         cv="Compared prompting and LoRA fine-tuning on **[150]** hand-checked cases: the small tuned model reached **[91%]** at about **[1/12]** of the cost for each message.",
         ask=["Why LoRA and not full fine-tuning?", "How did you notice overfitting?", "When would you still choose the large model?"], **{"for": ["ai", "ml", "res"]}),
    dict(id="care", t="A model that looks after itself", s="Pipeline, tests, monitoring, rollback", time="3 weekends",
         what="Take a simple model, for example your scooter prices, and build everything **around** it: automatic training, checks, a release only if it is better, monitoring and a way back.",
         shows="MLOps from end to end. Few applicants can show this.",
         tools="Git, GitHub Actions, Docker, MLflow, FastAPI, a small dashboard",
         data="Any small table. Change it on purpose to imitate drift.",
         steps=["Training as **one** command with a settings file", "Check the data before training: columns, ranges, share of missing values", "Save every experiment with settings, data version and result", "Tests run with every push. If the new model is worse than the old one, the release stops", "API in Docker with a health check and logs of the inputs", "A report each night: have the inputs changed?", "Imitate drift: raise one input by 20%, for example the kilometres, and show that the alarm comes", "Practise going back to the old version, and measure how long it takes"],
         code='''# A gate for the release: only a better model may go live
import json, sys

def gate(new, old, min_gain=0.0, max_latency_ms=100):
    if new["mae"] >= old["mae"] - min_gain:
        return False, f"not better: {new['mae']} against {old['mae']}"
    if new["p95_ms"] > max_latency_ms:
        return False, f"too slow: {new['p95_ms']} ms"
    return True, "release"

ok, why = gate({"mae": 2.1, "p95_ms": 40}, {"mae": 2.4, "p95_ms": 38})
print(ok, why)''',
         cv="Automated training, testing and release of a model with GitHub Actions and Docker: a worse model is blocked, drift raises an alarm within a day, and rollback takes **[2]** minutes.",
         ask=["What exactly do you check before a release?", "How do you notice drift without labels?", "What happens if the pipeline itself breaks?"], **{"for": ["ops", "ml"]}),
    dict(id="gpt", t="A tiny GPT from zero", s="Build the transformer yourself, line by line", time="3 to 4 weekends",
         what="Write a small language model in PyTorch without ready-made transformer parts, and train it on one book or on Shakespeare. The texts will be funny, and you will never be afraid of the attention question again.",
         shows="Deep understanding: attention, training, debugging, reading papers",
         tools="PyTorch, a free GPU notebook",
         data="A book whose copyright has ended, for example from Project Gutenberg, or Tiny Shakespeare",
         steps=["Letters as tokens, batches of inputs and targets shifted by one", "Baseline: a bigram model. Write down its loss", "One attention head with a mask, then many heads", "Block with feed-forward, residual connections and layer norm. Stack 4 to 6", "Training with warm-up, and a sample of text every 500 steps", "Turn off one part at a time: no residual, no positions, no mask. What happens?", "Compare the loss with the number of parameters in a chart", "Write an article about it: what surprised me"],
         code='''import torch
from torch import nn
import torch.nn.functional as F

class Head(nn.Module):
    """One attention head that may only look back."""
    def __init__(self, width, size):
        super().__init__()
        self.q, self.k, self.v = (nn.Linear(width, size, bias=False) for _ in range(3))

    def forward(self, x):                       # x: batch, time, width
        T = x.shape[1]
        q, k, v = self.q(x), self.k(x), self.v(x)
        s = q @ k.transpose(-2, -1) / k.shape[-1] ** 0.5
        mask = torch.tril(torch.ones(T, T, dtype=torch.bool, device=x.device))
        s = s.masked_fill(~mask, float("-inf"))
        return F.softmax(s, dim=-1) @ v''',
         cv="Wrote a GPT-style transformer from scratch in PyTorch (**[4]** layers, **[2.6 million]** parameters) and measured what each part contributes by switching it off.",
         ask=["Why divide by the square root of the size?", "What happened without residual connections?", "How would you make it twice as fast?"], **{"for": ["res", "ml", "ai"]}),
    dict(id="test", t="An honest experiment", s="Plan and analyse an A/B test", time="1 weekend",
         what="Analyse an open A/B test, or simulate one yourself. The point: a clear recommendation with numbers, and an open list of what could be wrong.",
         shows="Statistics, clean thinking, writing for bosses",
         tools="Python, NumPy, pandas, statsmodels or SciPy",
         data="Open A/B test data on Kaggle, or a simulation in which you know the truth",
         steps=["Write down the question, the metric and the smallest effect that would matter, **before** you look", "Calculate how many people you need", "Check the split: are the groups equally large and similar?", "Calculate the difference with a confidence interval", "Check two or three groups of users, and explain why ten would be too many", "Simulate 1,000 tests without any effect. How often do you find one? (About 5%)", "Write half a page: do it, do not do it, or test longer"],
         code='''import numpy as np

def difference(conv_a, n_a, conv_b, n_b):
    """Difference between two rates with a 95% interval."""
    a, b = conv_a / n_a, conv_b / n_b
    se = np.sqrt(a * (1 - a) / n_a + b * (1 - b) / n_b)
    return b - a, (b - a - 1.96 * se, b - a + 1.96 * se)

d, (low, high) = difference(400, 10000, 460, 10000)
print(f"{d:.2%}, between {low:.2%} and {high:.2%}")''',
         cv="Planned and analysed an A/B test with **[48,000]** users: found a rise of **[0.6]** points (95% interval **[0.2 to 1.0]**) and recommended the change, with two open risks.",
         ask=["Why may you not stop as soon as the result looks good?", "What is a p-value, in simple words?", "What do you do if the groups are not equally large?"], **{"for": ["ds", "da"]}),
]

TEXTS = [
    dict(t="CV: the two lines at the top", s="Who you are, what you can prove, what you look for", x="[AI engineer] with [2] finished projects in [search assistants and evaluation]. Built [an assistant that answers 87% of 120 real questions correctly].\nBefore that, [5 years in accounting], so I know [how messy real data is]. Looking for a role in which I can [bring LLM products to real users]."),
    dict(t="CV: one project", s="Three lines are enough", x="[Ask my documents], [link]\n• Built [a question assistant over 220 documents] with [Python, FastAPI, pgvector].\n• Raised [correct answers from 61% to 87%] on [120 hand-made test questions] by [better chunking and a reranker].\n• Put it online with [cost limits and logging]; [35 neighbours] use it [every week]."),
    dict(t="LinkedIn: headline and about", s="People find you by these words", x="Headline:\n[AI engineer] | [RAG, Python, FastAPI, evaluation] | built [an assistant that answers from 220 documents]\n\nAbout:\nI build [tools that answer questions from documents, and I measure if they are right].\n\nMy latest project: [one sentence, one number, one link].\n\nBefore that I worked [in accounting for 5 years]. That is where I learned [that numbers without a check are dangerous].\n\nI am looking for [a role as an AI engineer in a team that ships]. Write to me about [search quality, evals, or good chai]."),
    dict(t="Message to someone in the company", s="Short, true, easy to answer", x="Hi [name], your [article about testing assistants] helped me with my own project: [recall went from 71% to 83%].\nI would like to apply for the [AI engineer] role in your team. May I ask you two short questions about it?\nThank you either way, [your name]"),
    dict(t="Asking for a referral", s="After a short talk, not before it", x="Hi [name], thank you again for your time [on Tuesday]. After our talk I am even more interested in the [role].\nWould you feel comfortable recommending me? If not, that is completely fine.\nTo make it easy, here are three lines you can use:\n[Name] built [project] with [result]. Knows [three skills from the advert]. Link: [GitHub].\nCV is attached."),
    dict(t="Short cover letter", s="Only if they ask for one", x="Dear [name or team],\n\nyou are looking for [someone who brings LLM features to customers]. I have done that on a small scale: [my assistant answers 87% of 120 real questions correctly and is used by 35 people every week].\n\nWhat I bring: [skill 1 with proof], [skill 2 with proof], and [5 years of experience in your field].\nWhat I still learn: [large systems]. That is one reason why I would like to work with you.\n\nI would be glad to talk. Best regards,\n[name]"),
    dict(t="Thank you after the interview", s="On the same day, three sentences", x="Hi [name], thank you for the talk today. I liked our discussion about [how you test new model versions].\nI thought about your question on [cost] again: [one good additional idea in one sentence].\nI would be very happy to join. Best, [your name]"),
    dict(t="No answer for a week", s="Friendly, once", x="Hi [name], I hope you are well. I wanted to ask if there is any news about the [role]. I am still very interested.\nIn the meantime I have [added a reranker to my project: 87% instead of 83%]. Best, [your name]"),
    dict(t="Asking for a better offer", s="Thank, number, reason, silence", x="Hi [name], thank you for the offer. I am very happy about it, and I would love to join.\nBased on the role and [my experience with RAG systems], I was hoping for [14] lakh fixed. Is there room for that?\nIf we can agree on it, I am ready to sign [this week]. Best, [your name]"),
    dict(t="README for a project", s="Copy it into every repository", x="# [Name of the project]\n[One sentence: what it does, and for whom.]\n\n![picture]([link])\n**Try it:** [link]\n\n## Result\n[87% of 120 test questions correct (first version: 61%).]\n\n## How it works\n[Three sentences or one drawing.]\n\n## Start it\n```\ngit clone [link]\npip install -r requirements.txt\npython app.py\n```\n\n## What I tried\n| Change | Result |\n|---|---|\n| [first version] | [61%] |\n| [larger pieces] | [68%] |\n| [reranker] | [87%] |\n\n## Limits\n- [what does not work yet]\n- [what I would do next]"),
]

DAY = ["**10 minutes:** the daily ticket in Practice. It brings back what you would forget.", "**15 minutes:** one or two new stations.", "**20 minutes:** one exercise in the code lab, typed by yourself.", "**On the way:** listen to yesterday's stations again.", "**Weekend:** two hours for your project, and four interview answers out loud."]

BANK = []


def group(gid, title, text):
    """Questions start with '? ', every other line is a paragraph of the answer."""
    q = []
    for line in text.strip().split("\n"):
        line = line.strip()
        if not line: continue
        if line.startswith("? "): q.append([line[2:]])
        else: q[-1].append(line)
    assert all(len(x) >= 2 for x in q), title
    BANK.append(dict(id=gid, t=title, q=q))


group("you", "About you", """
? Tell me about yourself.
Do not read out your CV. Four steps, one minute: who you are now, what you built, the result as a number, why you are here.
"I am an AI engineer who came from accounting. In the last eight months I built an assistant over 220 documents. It answers 87% of 120 real questions correctly. I am here because your team brings such systems to real customers, and that is what I want to learn next."
? What are your strengths?
Name two that fit the role, and prove each one with a small story. "I test early. In my last project I wrote the test questions before the first line of code. That is how I noticed after one day that the search was the problem and not the model."
A strength without a story is only a word.
? What is your greatest weakness?
A real one that does not break the role, and what you do about it. "I used to dive into details for too long. Now I write down at the start of the day what must be ready in the evening, and I show half-finished work earlier."
Do not say "I am a perfectionist". They have heard it a thousand times.
? Tell me about a failure.
Tell a real one, short, without blaming anyone. "I showed a demo with my three favourite questions. In front of the users, half of the answers were wrong. I had never tested with their questions."
Then what you changed: "Since then, I collect 50 real questions first. It is the reason why my next project worked."
? Tell me about a time when you had to learn something quickly.
Say why it was urgent, how you learned (a small project, a question to an expert, the documentation), and what you could do at the end.
"I needed Docker in three days. I packed the smallest possible app first, then my own. On day three it ran on the server, and I wrote the steps down for the others."
? How do you deal with a task that is not clear?
I ask three questions: for whom is it, what would be better afterwards, and by when? Then I write down in a few sentences how I understood it and send it back.
After that, I show a small first version early. A wrong idea that is found after two days is cheap. After two months it is expensive.
? How do you decide what to do first?
I ask what helps the user most and what blocks others. Then I compare effect and effort: a large effect with little effort comes first.
If two important things collide, I do not decide in secret. I show both options with their consequences to the person who is responsible.
? What do you do if you disagree with your boss?
I say it early, in private and with a reason, ideally with numbers: "I am worried about X, because in our test Y happened. Could we try both on 50 cases?"
If the decision is still different, I support it fully, unless it is illegal or harms people. Then I would not take part, and I would say so.
? Why do you want to leave your job, or why is there a gap in your CV?
Look forward, not back: "I have learned a lot there. Now I want to work on AI products every day, and that is not possible in my current role."
A gap is nothing bad. Say in one sentence what it was and what you did in that time, then go on to the project. Never speak badly about the old company.
? Where do you see yourself in five years?
Show a direction that fits this company: "I want to be someone who can bring an AI product from the idea to safe daily use, and who helps newer colleagues."
You do not need a fixed plan. An honest "the field changes fast, but I know what kind of work I want to do" is a good answer too.
? How do you keep up with new things in AI?
Name two or three real sources, and above all what you **do** with them: "I read one paper or technical article each week and write five sentences about it. If something looks useful, I try it on my own test set."
Add that you do not follow every trend: "I ask what it would change in my project. Mostly nothing, sometimes a lot."
? Would you build something that you find ethically wrong?
Be calm and concrete: "I would first ask what the goal is and who could be harmed. Often there is a better way, for example with a person who checks the decision, or without sensitive data."
"If real harm to people remained, I would say no and explain why." Companies ask this because it happens.
""")

group("stat", "Statistics and experiments", """
? What is the central limit theorem, and why is it useful?
If you take many samples and calculate the average of each, these averages form a bell curve. This is true even if the original data look completely different, as long as the samples are large enough and the spread is finite.
It is useful because it lets us say how uncertain an average is. Confidence intervals and many tests rest on it.
? What is a confidence interval?
A range that shows how uncertain an estimate is. "The conversion is 4.2%, with a 95% interval from 3.8% to 4.6%."
The exact meaning: if we repeated the study many times, about 95% of the intervals calculated in this way would contain the true value. More data make the interval narrower.
? What are type I and type II errors?
**Type I**: a false alarm. The test says there is an effect, but there is none. **Type II**: a miss. There is an effect, but we do not find it.
We choose how often false alarms may happen, usually 5%. We reduce misses with more data. Which one is worse depends on the case: with a dangerous illness, a miss is worse.
? How do you calculate how many users an A/B test needs?
You need four things: today's value, for example 4% conversion, the smallest effect that would matter, the false alarm rate (usually 5%), and the power (usually 80%).
The rule: half the effect needs about **four times** as many users. For a change from 4.0% to 4.4%, you need roughly 40,000 users in each group. That is why one should not test tiny effects on small sites.
? Why may you not stop an A/B test as soon as the result is significant?
Because results go up and down at first. If you look every day and stop at the first good moment, you often catch a lucky day. The false alarm rate can rise from 5% to 20% or more.
Solution: fix the length or the number of users in advance, or use methods that were made for looking often, called sequential tests.
? Correlation is not causation. Give an example and say how to find the cause.
Ice cream sales and sunburn rise together. Ice cream does not cause sunburn. The sun causes both. That hidden third thing is called a confounder.
The best way to find a cause is a random experiment. If this is not possible, you compare similar people, or use methods such as difference-in-differences, and you say clearly which assumptions remain.
? What is the difference between maximum likelihood and MAP?
**Maximum likelihood** chooses the parameters that make the data most probable. **MAP** also takes into account what we believed before, the prior.
Example: after 3 heads in 3 throws, maximum likelihood says "always heads". MAP with a sensible prior says "probably a fairly normal coin". L2 regularisation is the same as MAP with a bell curve around zero as the prior.
? What is Simpson's paradox?
A trend appears in every group but turns around when you mix the groups. Hospital A can be better for easy cases **and** better for hard cases, and still look worse overall, because it treats many more hard cases.
So always look at important groups separately, and ask how the mixture came about.
? What is a p-hacking problem, and how do you avoid it?
If you test 20 things without any effect at the 5% level, you will find about one "significant" result by pure chance. Whoever reports only that one is fooling themselves and others.
Avoid it: write down the question and the metric in advance, correct for the number of tests, for example with Bonferroni, and repeat the interesting finding with new data.
? When do you use a t-test, and when something else?
A **t-test** compares averages of two groups. With large samples it also works when the data are not a perfect bell curve.
For shares, such as click or no click, use a test for proportions. For more than two groups, use ANOVA. If there are strong outliers, use a test based on ranks, or the **bootstrap**: draw from your own data again and again, and look at how much the result varies. With very few data, the bootstrap is not reliable: it looks more certain than it is. There, the t-test is better if the data look roughly like a bell curve.
? Explain the bootstrap.
You have only one sample. So you imitate many: draw at random **with putting back** from your own data until you have as many as before, calculate your number, and repeat this 1,000 times or more.
The spread of these 1,000 numbers shows how uncertain your result is. It works for almost everything, also for the median or an F1 score, for which there is no simple formula.
""")

group("ml", "Machine learning, quick", """
? What is the curse of dimensionality?
With many features, the space becomes huge and the data become thin. All points are far away from each other, and "near" hardly means anything any more. Methods with distances, such as k-NN, suffer most.
What helps: fewer and better features, PCA or embeddings, more data, or models that choose features by themselves, such as trees.
? What is the difference between a parameter and a hyperparameter?
**Parameters** are learned from the data: the weights. **Hyperparameters** are chosen by you before training: learning rate, depth of a tree, number of layers.
You choose hyperparameters with the validation data, for example by random search. Never with the test data.
? Grid search or random search?
**Grid search** tries all combinations. It gets expensive quickly. **Random search** tries random combinations and is usually better for the same time, because often only one or two settings really matter, and it tries more different values of these.
Even smarter is Bayesian optimisation. It learns from the attempts so far where to look next. Tools like Optuna do that.
? ROC curve or precision-recall curve?
If the positive cases are rare, take the **precision-recall curve**. ROC looks good too easily there, because the many negative cases make the false positive rate tiny.
Example: 1 fraud in 1,000. A false positive rate of 1% sounds great, but it means about 10 false alarms for every real fraud. Precision shows this at once.
? What does it mean that a model is calibrated?
If it says "70% rain" a hundred times, it should rain about 70 times. Then it is calibrated. You check it with a reliability plot: predicted chance against real share.
It is important as soon as you calculate with the chance, for example expected costs. You can repair it afterwards with Platt scaling, isotonic regression or temperature scaling.
? How do you find out which features are important?
Three ways: the model's own importance (fast, but can mislead), **permutation importance** (mix up one column and see how much worse it gets), and **SHAP** (contribution for each prediction).
Be careful with features that say the same thing: they share the importance, and each one looks unimportant. And importance is not cause.
? What do you do with outliers?
First find out what they are. A typing mistake: repair or remove it. A rare but real case: keep it, it may be the most important one.
Then choose methods that can cope with them: median instead of average, MAE or Huber loss instead of MSE, trees instead of linear models, or a log of the value. Never delete them only because the result looks better.
? What is multicollinearity, and is it a problem?
Two features say almost the same thing, for example height in cm and in inches. For the **prediction** it is usually harmless.
For the **explanation** it is a problem: a linear model cannot decide which one gets the weight, and the numbers jump around. What helps: remove one of them, combine them, or use ridge regression.
? What is the difference between bagging, boosting and stacking?
**Bagging**: many models next to each other on random samples, then a vote. It makes the result calmer. Example: random forest.
**Boosting**: one after the other, each one repairs the mistakes so far. Example: XGBoost. **Stacking**: different kinds of models, and a further model learns how to mix them.
? Is accuracy a good metric?
Only if the classes are about equally common and both mistakes are equally bad. With 1% fraud, a model that always says "no fraud" has 99% accuracy and is useless.
So I ask first what each mistake costs. Then I choose precision, recall, F1, or directly the expected cost.
? Your model takes three days to train. What do you do?
First check where the time goes: often the GPU waits for the data. More loading processes, better file formats and larger batches help a lot.
Then: mixed precision, a smaller sample for the first experiments, early stopping, a pre-trained model instead of starting from zero. More GPUs come last, because they are the most expensive.
? How much data do you need?
There is no fixed number. Draw a **learning curve**: train with 10%, 30%, 100% of the data and look at the validation. If the curve still rises, more data help. If it is flat, you need better features or a different model.
As a rough guide: for a table with 20 features, a few thousand rows are a good start. With a pre-trained image model, 100 photos for each class are often enough.
? How do you explain your model's result to someone without a technical background?
Start with what it means for them, not with the method: "When we call 100 customers from the new list, about 30 of them really wanted to leave. With the old list, it was only 8."
Then say honestly how often it is wrong and what happens in that case. One picture, no formula. And ask at the end: "What would you decide with this?"
""")

group("llm", "LLMs and apps, quick", """
? Is the answer always the same with temperature 0?
Almost, but do not rely on it. The most likely token is always taken, but tiny differences in the calculation on the GPU, the batch, or a new model version can change it.
So tests should check whether the **meaning** or the format is right, not whether the text is identical letter by letter.
? Long context or RAG?
If everything fits and there are only a few documents, putting it all into the context is simple and good, especially with prompt caching.
RAG is better for many documents, for changing data, for permissions for each user, and for costs. Often both together: search for the best parts, then give them generously. Test with your own questions, because in very long contexts, details can be overlooked.
? What is MCP?
The Model Context Protocol is an open standard for connecting AI applications with tools and data. Think of a common plug: a tool is built once as a server, and every app that speaks MCP can use it.
It does not solve safety by itself. You still need permissions, a check of the inputs, and caution with texts from foreign sources.
? How do you choose an embedding model?
I test two or three on **my** data: 50 to 100 questions with the right document, then recall@5. Public rankings are only a first hint.
In addition: languages, maximum length of the text, size of the vectors (storage and speed), price, and whether it may run on our own servers. Important: if you change the model, you must calculate all vectors again.
? What does a reranker do?
The first search is fast but rough: question and document are turned into vectors separately. The reranker reads question and document **together** and sorts the best 50 again. This is slower but much more exact.
So: first search 50, then rerank, then give the best 5 to the model. It is often the largest improvement for the least work.
? How do you test an agent?
First the **result**: 30 to 50 tasks with a check at the end, for example "is the booking in the database correct?" Then the **way**: how many steps, wrong tools, cost.
Because the results vary, I run every task several times and report the success rate. I also test the tools alone, and dangerous cases: does it ask before deleting?
? How do you use an LLM as a judge, and what can go wrong?
A strong model compares the answer with clear criteria and gives a verdict with a reason. It is fast and cheap.
Known weaknesses: it can prefer longer answers, the first of two answers, or its own style. So use clear yes/no criteria, swap the order, and check about 50 verdicts against those of people before you trust it.
? How do you estimate the monthly cost of an LLM feature?
Requests a day × (input tokens × input price + output tokens × output price) × 30. Example with invented prices: 10,000 requests with 2,000 tokens in and 300 out, at 1 dollar and 5 dollars for one million tokens: 20 + 15 = 35 dollars a day, about 1,050 a month.
Then look at what costs most. Often it is the long input: prompt caching, fewer documents, or a smaller model for easy cases.
? How do you deal with rate limits and errors of an LLM API?
Repeat with a waiting time that grows, plus a little chance, and only for errors that can pass. A time limit for each request. A queue for work that can wait.
For important features: a second model as a reserve, and an honest message to the user. And always count: how often does it happen, and is it getting more?
? What do you do with personal data in prompts?
As little as possible. Remove or replace names, numbers and addresses before the call, and put them back afterwards. Check the contract: is the data stored or used for training, and in which country?
Never write complete prompts with private data into logs. And check access: the assistant may only show what **this** user is allowed to see.
? What is the difference between fine-tuning and RAG in one sentence each?
**RAG** gives the model an open book: good for facts that change and for sources.
**Fine-tuning** trains a habit: good for a style, a format or a special task. For new facts it is a poor choice, because the model does not learn them reliably, and you cannot name a source.
? How do you create training data for fine-tuning?
Quality before quantity: a few hundred to a few thousand very good examples, as different as the real cases. Real data first, checked by people. A larger model can write drafts, which you then check. Look at the licence and the terms.
Remove duplicates, take out a test set **before** you start, and look at 100 examples yourself. Mistakes in the data become habits of the model.
? A user says: "Your chatbot told me something wrong." What do you do?
First help the user, and correct it. Then look at the log: what was the question, which documents were found, what did the model answer?
Three possibilities: the document is wrong or old, the search did not find it, or the model made something up. Each one has a different solution. At the end, the case goes into the test set, so that it does not happen again unnoticed.
? When would you use several agents instead of one?
Rarely at the start. One agent with good tools is easier to test, cheaper and easier to understand.
Several are useful if parts can run at the same time, for example ten searches, if a separate context helps, or if one checks the work of the other. The price: more tokens, and information gets lost when it is handed over.
""")

group("py", "Python, quick", """
? What is the difference between a list and a tuple?
A list can be changed, a tuple cannot. That is why a tuple can be a key in a dictionary, and a list cannot.
In daily work: lists for many things of the same kind, tuples for a fixed small group, such as a point (x, y) or several return values.
? Why is `def f(x, items=[])` dangerous?
The default list is created only **once**, when the function is defined. All calls share it. If you append something, it is still there at the next call.
Better: `items=None`, and inside: `if items is None: items = []`.
? What is the difference between a shallow and a deep copy?
A **shallow** copy copies only the outer box. The lists inside are still the same ones. If you change something in there, the original changes too. A **deep** copy copies everything, also what is inside.
`list(a)` and `a.copy()` are shallow, `copy.deepcopy(a)` is deep. Similar in NumPy: a slice is not a copy at all but a view of the same data.
? What is a generator, and when do you use one?
A function with `yield`. It delivers one value after the other and remembers where it was. So it needs hardly any memory, even for a file with 100 GB.
Typical: reading large files line by line, or batches for training. You can go through it only once.
? What is a decorator?
A function that wraps another function and adds something, without changing its code: measure time, repeat on errors, check a login, remember results.
You know it from `@app.get("/")` in FastAPI and `@lru_cache`. Inside, use `functools.wraps`, so that the name and the help text stay.
? What is the GIL?
A lock in standard Python: only one thread runs Python code at a time. So threads do not speed up pure calculation. For waiting, such as network and files, they are still useful.
For calculation, use several processes, or libraries like NumPy and PyTorch, which calculate outside Python and release the lock. Newer versions also offer a build without the GIL.
? When do you use async?
When a program mostly **waits**: 100 calls to an API, many users at the same time. With `async`, one thread uses the waiting time for other work.
It does not help with heavy calculation, there it even blocks everything. For 100 LLM calls: `asyncio.gather` together with a semaphore as a limit.
? What does `with open(...)` do that `open(...)` does not do?
It closes the file automatically, even if an error happens in between. This is called a context manager.
The same pattern is good for everything that must be tidied up: database connections, locks, or `torch.no_grad()`.
? How fast is looking something up in a list, a set and a dictionary?
In a **list**, Python must look through it: O(n). In a **set** or **dictionary** it calculates the place directly: O(1) on average.
With one million entries, this is the difference between milliseconds and much less than a microsecond. So for many "is it in there?" questions, first make a set.
? How do you test Python code?
With pytest: small functions, each with a clear case. The normal one, the empty one, the wrong one. I replace foreign services such as an LLM API with a fake, so that the tests are fast and free.
For ML code also: does the shape fit, does the loss fall on one small batch, does the same input give the same features in training and live?
""")

group("sql", "SQL and data, quick", """
? Explain the kinds of joins.
**INNER**: only rows with a partner in both tables. **LEFT**: all from the left, and NULL where there is no partner. **RIGHT**: the same the other way round. **FULL**: all from both. **CROSS**: each with each.
The most common trap: if the key appears several times on the right side, rows double, and sums become too high. So always count the rows before and after.
? How do you find duplicates?
`SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1`
To keep only the newest one: `ROW_NUMBER() OVER (PARTITION BY email ORDER BY created_at DESC)`, and then take only number 1.
? How does NULL behave?
NULL means "unknown". So `NULL = NULL` is not true but unknown. You must write `IS NULL`. `COUNT(column)` skips NULL, `COUNT(*)` does not. `AVG` leaves NULL out too.
A classic trap: `NOT IN (…)` with a NULL in the list returns no rows at all. `NOT EXISTS` is safer.
? What is a window function?
It calculates over a group of rows **without** squeezing them into one. Each row stays. Examples: running total, rank, difference to the day before.
`SUM(amount) OVER (PARTITION BY customer ORDER BY day)` gives the total up to that day for each customer. With GROUP BY, you would get only one row for each customer.
? A query is slow. What do you do?
Look at the plan with `EXPLAIN`: where does it read the whole table? Often an index on the columns in WHERE and JOIN is missing, or a function around the column prevents its use.
Then: fetch only the columns you need, filter early, check whether a join multiplies rows. For reports that are needed again and again: a table that is calculated in advance.
? What is normalisation, and when do you do the opposite?
Each fact is stored only once: customers in one table, orders in another. Then nothing can contradict itself.
For analysis, one often does the opposite: large, wide tables with everything in them. This stores data twice but saves joins and is fast to read.
? What is the difference between a data warehouse and a normal database?
A normal database (OLTP) is made for many small changes: save an order, read a user. It stores row by row.
A warehouse (OLAP) is made for large questions: income by month over five years. It stores column by column, reads only what is needed, and compresses well. The data are usually copied into it regularly.
? How do you calculate retention with SQL?
First find the first day of each user (`MIN(day)`, grouped by user). Then join it with all activities and calculate the distance in days or weeks.
Then count for each starting week: how many different users were still active in week 1, 2, 3, divided by the size of the group. Use `COUNT(DISTINCT user_id)`.
""")

group("be", "Backend and design, quick", """
? SQL or NoSQL?
I start with SQL, usually PostgreSQL: clear structure, transactions, flexible questions. It is enough for much more than people think.
NoSQL when there is a clear reason: extremely many writes, data without a fixed structure, or simple access by key at very large scale. I say which questions the app will ask, because that decides it.
? How do you design a rate limiter?
The usual method is the **token bucket**: each user has a bucket with, say, 10 tokens, and one is added each second. A request takes one. Empty: answer 429 and say when to try again.
With several servers, the counters are kept in Redis, with an operation that cannot be interrupted. Then decide: what happens if Redis is down? Mostly let requests through, but be strict where it costs money.
? Design a URL shortener.
Two ways to use it: create a short link, and follow it. Reading happens much more often, perhaps 100 to 1. The code: a running number written in base 62. Seven characters are enough for more than 3 trillion links.
Table with code, long address, owner, date. Cache for popular links, copies of the database for reading. Weak spots: abuse for harmful sites, and counting clicks, which goes through a queue so that forwarding stays fast.
? What does a load balancer do?
It spreads the requests over several servers and takes broken ones out by asking regularly: "Are you healthy?" So one can also update servers one after the other without a break.
Simple methods are in turn, or to the one with the fewest open requests. For LLM servers, the second one is much better, because requests take very different amounts of time.
? What is the difference between horizontal and vertical scaling?
**Vertical**: a larger machine. Simple, but there is an upper limit, and if it fails, everything stands still. **Horizontal**: more machines. Nearly without limit and safer against failures, but the servers must not keep anything important in their own memory.
Often one starts vertical and goes horizontal when it is needed.
? How do you make sure that a payment is not booked twice?
With an **idempotency key**: the app sends a unique number with the payment. The server stores it with the result. If the same number comes again, it returns the old result and books nothing.
The storing and the booking must happen in one transaction, and the key must be unique in the database.
? REST, gRPC or WebSocket?
**REST**: simple, readable, good for public interfaces. **gRPC**: compact and fast, with fixed types, good between your own services. **WebSocket**: an open line in both directions, for chat or games.
For the answer of an LLM word by word, **server-sent events** are often enough: one direction, normal HTTP, simple.
? How do you update a database without a break?
In small steps that also work with the old program: first **add** the new column, then the program writes both, then copy the old data, then read from the new one, and delete the old one at the very end.
Every step except the last one can be undone. Renaming a column directly would break all servers that still run the old version.
? What do you log, and what not?
Log: time, a number for the request, who called what, how long it took, result or error. For models in addition: version, important inputs, score. With the same number in all services, you can follow one request all the way.
Never: passwords, keys, complete private data. And decide how long logs are kept.
? What is the difference between authentication and authorisation?
**Authentication**: who are you? For example with a password or a login through another service. **Authorisation**: what are you allowed to do?
Many security holes are of the second kind: someone is logged in correctly, changes a number in the address, and sees the invoice of another person. So the server must check with **each** request whether this data belongs to this user.
""")

group("case", "Cases: think aloud", """
? The number of daily users fell by 10% yesterday. What do you do?
First check whether it is real: is tracking broken, are data missing, was it a holiday? Then narrow it down: all countries, all phones, all versions? New or old users?
Then compare with what happened: a new version, a price change, a failure, a competitor. I say what I would check first because it is cheap and likely, and what I would do at once if it is real.
? How would you measure whether a new "recommended for you" row is a success?
One main metric close to the goal, for example hours watched per user or returning after 7 days. Not only clicks, because sensational titles get clicks too.
Plus protection metrics: loading time, complaints, variety. Then an A/B test, long enough for people to get used to it. And I would look at whether it only takes views away from other rows.
? How would you predict which customers will leave?
First define it: what does "leave" mean, for example 30 days without a purchase, and how early do we need to know? Then features from the time **before**: how often, how recently, complaints. Split by time, not at random.
Then the important question: what do we do with the list? If we give discounts, we want to find people whom a discount would **change**, not only those who are at risk. Test it with a control group.
? Design the estimated delivery time for a food app.
Split it up: preparing in the kitchen, waiting for the rider, the ride. Features: restaurant, dish, time of day, orders at the moment, distance, traffic, rain. Gradient boosting is a strong start.
Being too late annoys more than being too early. So do not predict the average but, for example, the value that is kept in 80% of cases (quantile loss). Measure: share of orders on time, and whether fewer people order when the time shown is longer.
? The test says: more clicks, but less revenue. What now?
Do not celebrate the clicks. First check whether both numbers are certain or only chance. Then look at **who** clicks **what**: perhaps the new design leads people to cheaper products.
Ask what the goal of the company is. Usually revenue or long-term customers count more than clicks. My recommendation would be: do not launch, find out the reason, change it, test again.
? How would you find fake reviews?
Signals beside the text: many reviews in a short time, new accounts, always five stars, the same device or address, very similar texts (embeddings). Then a graph: groups that always review the same shops.
There are few certain labels, so start with rules and anomaly detection, and let people check the most suspicious ones. That creates labels for a model. And think about mistakes: deleting an honest review hurts. Better to hide it and let people object.
? We want a chatbot for our shop. How do you start?
Not with the model. First read 200 real customer questions and count: what do people ask? Often a few topics cover most of them, and some need no AI but a better page.
Then the first small version for the three most common topics, with sources, with a way to a human at any time, and a test set from the real questions. First help the staff with suggestions, then slowly open it for customers. Measure solved cases, not talks.
? How would you set the price of a taxi ride?
Base: distance, time, type of car. Then demand and supply: with many requests and few drivers, the price rises, so that more drivers come and only those ride who really need it.
Think about limits: an upper bound, no rise in emergencies, and no unfair differences between areas. Test by region or by time of day, not by single user, because all share the same drivers and would influence each other.
? You have 10,000 unlabelled images and money for 1,000 labels. Which ones do you label?
A few hundred at random first, for the test set. Then a first model on a small part, and next the images on which it is most **unsure**, mixed with ones that are different from each other. This is called active learning.
Before that, use a pre-trained model. Its embeddings also show groups and duplicates. And have some images labelled by two people: if they disagree, the instructions are not clear.
? The boss wants a deep learning model. You think a simple one is enough. What do you do?
I would build the simple one in a few days as a baseline, and agree with the boss on how we measure "better", including cost, speed and effort for maintenance.
Then the numbers decide. Perhaps the large model wins by 5 points, and this is worth it. Perhaps it is 0.2 points for ten times the cost. In both cases, we have a working version early.
""")

def curly(x, keep=("code", "id", "x")):
    """Straight quotes become curly ones in everything that people read, but not in code and in texts to copy."""
    import re
    if isinstance(x, str):      # odd parts are `code`
        parts = x.split("`")
        parts[::2] = [re.sub(r'(^|[\s(\[*])"', lambda m: m[1] + "\u201c", t).replace('"', "\u201d") for t in parts[::2]]
        return "`".join(parts)
    if isinstance(x, list): return [curly(v, keep) for v in x]
    if isinstance(x, dict): return {k: (v if k in keep else curly(v, keep)) for k, v in x.items()}
    return x


OUT.mkdir(parents=True, exist_ok=True)
PROJECTS, BANK = curly(PROJECTS), curly(BANK)
ids = [p["id"] for p in PROJECTS]; assert len(ids) == len(set(ids))
for p in PROJECTS: assert all(f in {r["id"] for r in ROLES} for f in p["for"]), p["id"]
(OUT / "job.json").write_text(json.dumps(dict(roles=ROLES, projects=PROJECTS, texts=TEXTS, day=DAY), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
(OUT / "bank.json").write_text(json.dumps(BANK, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"{len(ROLES)} jobs, {len(PROJECTS)} projects, {len(TEXTS)} texts, {sum(len(g['q']) for g in BANK)} extra questions in {len(BANK)} groups")
for r in ROLES: print(f"  {r['name']}: {sum(r['id'] in p['for'] for p in PROJECTS)} projects")
