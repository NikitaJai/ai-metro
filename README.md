# AI Metro

Learn AI, machine learning, deep learning and large language models in very simple English, one short station at a time. Read, listen, play, practise, and get ready for a job.

**Open it:** https://nikitajai.github.io/ai-metro/ (on an iPhone: Share, then *Add to Home Screen*)

- 208 short lessons on 20 lines: from "what is AI" to transformers, RAG, agents, backend, system design, MLOps and interviews
- every lesson can be listened to, with a recorded voice, and saved for a ride without internet
- 146 small things to play with, 1,008 exercises, questions that come back at the right time
- a code lab with real Python, NumPy, pandas and SQL that runs on the phone itself
- works without internet, no account, no ads, no tracking: progress stays on the phone

## How it is made

| Folder | What is inside |
|---|---|
| `lessons/` | the lessons as plain text, one file for each line |
| `tools/` | `build.py` turns them into data and checks them, `check_code.py` runs every code example, `voice.py` records the voice |
| `site/` | the app itself: plain HTML, CSS and JavaScript, no framework |
| `.github/workflows/` | checking, recording and putting it online |

```
python3 tools/extra_lab.py && python3 tools/extra_job.py && python3 tools/build.py
```

The lessons were written by Claude, an AI by Anthropic. AI can make mistakes: if something looks wrong, check it.

## Thanks to

[Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (voice, Apache-2.0), [Pyodide](https://pyodide.org) (Python in the browser, MPL-2.0), [Hammersmith One](https://fonts.google.com/specimen/Hammersmith+One) and [Cabin](https://fonts.google.com/specimen/Cabin) (letters, SIL Open Font License, texts in `site/fonts/`).
