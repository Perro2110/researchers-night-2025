# Researchers' Night 2025

A web app made for the European Researchers' Night 2025. It shows how a machine can tell from a recording whether a person is healthy or has pneumonia, using decision trees you can actually read.

## What you can do

- **Listen** to twelve recordings, six from healthy people and six from ill ones, and see the rules behind each classification.
- **Take the challenge**: listen to five recordings, guess healthy or ill, and compare your score with that of a random forest.
- **Learn** how a decision tree is trained, step by step.
- **Listen to birds**: the last recordings are bird calls.

The interface is in Italian.

## Run

It is a static page with no build step:

```bash
python3 -m http.server
```

Then open <http://localhost:8000/NotteRicercatori.html>. The challenge is in [`challenge.html`](challenge.html).

## Authors

Marco Perrotta and [KingllamaTheIII](https://github.com/KingllamaTheIII).
