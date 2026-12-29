---
title: "How much more reliable is it?"
description: "What we have seen local models do on VB Harness, what we have not measured yet, and how to read the numbers."
sidebar:
  order: 1
---

**The short answer: enough to matter.** In 22 runs with a small local model, the harness stopped well over 100 mistakes
before they reached the project, and **3 of the 10 tasks it finished only got there because something was refused
and tried again**.

## What it caught

**This is the harness healing the harness.** MiniCPM5 15B (a mixture-of-experts model, Q4, 16K context) used VB Harness
1.3 to fix and improve VB Harness's own code. All the numbers in this section come from that work:

| Mistake | Times caught |
| --- | --- |
| Edits and commands that could not be carried out, such as replacing text that is not in the file | 98 |
| Plans sent back, for example too big for the model or naming a check that does not exist | 32 |
| The model going in circles or not finishing, and being stopped | 15 |
| Review claims the model made about problems that did not hold up | 11 |
| Changes that failed the project's own checks, and so were not kept as they were | 4 |

Without a harness, each of these is something you would have to notice yourself.

## What it got done

- **17 tasks were started and 10 were committed.** 7 of those went through cleanly. 3 needed the harness to refuse
  something first.
- After three faults in the harness itself were fixed, **7 small one-file fixes in a row passed the checks**, with no
  repair rounds and no edits by hand.
- Each of those fixes named the file and the goal and came with a failing test, written beforehand with help from
  larger online models.
- Passing was not the same as correct: larger models reviewing the same changes found problems the small model's own
  review missed.
- A two-line fix took about 5 minutes with light review and about 18 minutes with full review.

## Earlier results, from the alpha versions

These ran on harness 0.1.34 to 0.1.44. **Today's harness is far more capable**, so read them as a starting point, not
as what you will get now. They are ten website tasks with tests the harness never sees ([Evaluation](/concepts/evaluation/)).

| Model | What was run | Passed the hidden tests | Speed |
| --- | --- | --- | --- |
| Tiel-Coder 35B (mixture of experts, IQ3) | all 10, pipeline mode | 2 of 10 | about 7 hours in total |
| Tiel-Coder 35B | all 10, agent mode | 4 of 10 | about 9 hours in total |
| Qwopus3.8 27B (dense, Q4) | 4 chosen tasks, agent mode | 4 of 4 | 1½ to 3 hours per task |

The two Tiel modes ran on different versions, and the four Qwopus tasks were picked, so don't compare the rows
directly.

## How to read this

- All of it comes from one home PC: 24 GB RAM and 6 GB of graphics memory.
- The counts show what the harness caught. They are not a side-by-side run of the same model without it.
- **Works well:** small, clearly described changes with a test that fails before the change.
- **Still weak:** finding problems by itself, changes across many files, and reviewing its own work.

The full reports, including the failed runs, are in
[this issue](https://github.com/V-and-Bruno/vb-harness-for-agentic-building/issues/1). Tried another model? Add your
results there.
