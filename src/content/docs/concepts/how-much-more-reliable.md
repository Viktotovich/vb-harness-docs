---
title: "How much more reliable is it?"
description: "What we have seen local models do on VB Harness, what we have not measured yet, and how to read the numbers."
sidebar:
  order: 1
---

**The short answer: we don't have that number yet.** We have not run the same tasks on the same model with and
without the harness, so we can't say "X times more reliable".

What we do have is a record of how local models did **with** the harness, on one home PC: 24 GB RAM and 6 GB of
graphics memory. Each result is a single run, so small differences may be noise.

## What the harness does for reliability

A change is kept only when your project's checks pass. That stops a broken change from being kept without you
knowing. It only reaches as far as the checks do: "done" means the checks passed, not that the change is right.

## Results so far

### Ten website tasks with hidden tests

The harness never sees these tests while it works. See [Evaluation](/concepts/evaluation/).

| Model | What was run | Passed the hidden tests | Speed |
| --- | --- | --- | --- |
| Tiel-Coder 35B (mixture of experts, IQ3) | all 10, pipeline mode | 2 of 10 | about 7 hours in total |
| Tiel-Coder 35B | all 10, agent mode | 4 of 10 | about 9 hours in total |
| Qwopus3.8 27B (dense, Q4) | 4 chosen tasks, agent mode | 4 of 4 | 1½ to 3 hours per task |

The harness changed between these runs, and the two Tiel modes ran on different versions, so they are not a clean
comparison. The four Qwopus tasks were picked, so 4 of 4 can't be set against 4 of 10.

### Small bug fixes: MiniCPM5 15B (mixture of experts, Q4)

This model worked on the harness's own code, with a 16K context.

- After three faults in the harness itself were fixed, **7 small one-file fixes in a row passed the checks**, with
  no repair rounds and no edits by hand.
- **The hard part was done for it.** Each task named the file and the goal and came with a failing test, written
  beforehand with help from larger online models.
- **Passing was not the same as correct.** Larger models reviewing the same changes found problems that the small
  model's own strict review missed, such as a wrong escape inside a text template.
- Across all 22 runs when this was written, 9 finished as done. Others had their plan rejected, failed, were stopped
  or ran out of time, some because of faults in the harness.
- A two-line fix took about 5 minutes with light review and about 18 minutes with full review.

## How to read this

- **Works well:** small, clearly described changes with a test that fails before the change.
- **Still weak:** finding problems by itself, changes across many files, and reviewing its own work.
- **A good split:** let the local model build, and have someone else, or a stronger model, review the result.

The full reports, including the failed runs, are in
[this issue](https://github.com/V-and-Bruno/vb-harness-for-agentic-building/issues/1). Tried another model? Add your
results there.
