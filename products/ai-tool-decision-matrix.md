# AI Tool Decision Matrix
**Version 1.0 · SoloFlow Lab · Free beta**

A vendor-neutral framework for selecting AI tools by the job you need done, not by popularity.

## 1. Define the job
- **Task:** What exact work should the tool perform?
- **User and frequency:** Who uses it and how often?
- **Input:** What data, files, or permissions are needed?
- **Output:** What does an acceptable result look like?
- **Failure cost:** What happens if the result is wrong, late, or exposed?
- **Current workflow:** What process will it replace?
- **Budget ceiling:** Maximum monthly and annual cost?

Do not compare products until the task is clear.

## 2. Weighted scorecard
Score each criterion from 1 (poor) to 5 (excellent). Multiply by the weight, sum, then divide by 5 for a score out of 100.

| Criterion | Weight | Evidence to collect |
|---|---:|---|
| Output quality for your task | 25 | Representative tests, accuracy, consistency |
| Workflow fit and usability | 15 | Setup, learning curve, integrations |
| Privacy and data controls | 15 | Training use, retention, deletion, access, data location |
| Reliability and support | 10 | Limits, support, export, uptime evidence |
| Total cost | 10 | Subscription, usage, seats, add-ons, overages |
| Capabilities and limits | 10 | Context, file types, quotas, latency |
| Portability and lock-in | 10 | Export formats, APIs, migration |
| Accessibility and language | 5 | Required languages and regional availability |
| **Total** | **100** | |

A high score is a shortlist signal, not a guarantee. A critical risk overrides the numeric score.

## 3. Test plan
1. Choose 5–10 representative tasks, including a difficult edge case.
2. Remove confidential or personal data unless approved terms and settings permit use.
3. Define expected outputs and pass/fail rules before testing.
4. Record quality, time, correction effort, and failure modes.
5. Repeat important tests to check consistency.
6. Record prompts, settings, date, plan, and tool version.
7. Separate your test results from vendor claims and online reviews.

One impressive demo is not enough to call a tool best.

## 4. Privacy and security gate
Verify whether submitted data trains models by default, whether training can be disabled across relevant features, what is retained and how deleted, encryption in transit and at rest, role-based access, audit logs, multi-factor authentication, subprocessors, data regions, data-processing terms, export and permanent deletion, and restrictions on sensitive/customer data.

If a critical answer is unknown, use synthetic or public data only.

## 5. True cost worksheet
| Cost | Monthly | Annual | Notes |
|---|---:|---:|---|
| Base subscription |  |  |  |
| Usage or credits |  |  |  |
| Extra seats |  |  |  |
| Add-ons / integrations |  |  |  |
| Human review and correction |  |  |  |
| Setup and migration |  |  |  |
| **Estimated total** |  |  |  |

Compare like with like. A restricted free tier may cost more in staff time than a paid plan. Check current pricing and terms directly with the vendor.

## 6. Comparison worksheet
| Question | A | B | C |
|---|---|---|---|
| Best-fit task |  |  |  |
| Output quality (1–5) |  |  |  |
| Privacy gate passed? |  |  |  |
| Workflow fit (1–5) |  |  |  |
| Reliability (1–5) |  |  |  |
| Monthly total cost |  |  |  |
| Main limitation |  |  |  |
| Export / exit path |  |  |  |
| Weighted score / 100 |  |  |  |

## 7. Decision rules
- **Adopt:** Strong task fit, privacy gate passed, repeatable quality, measurable benefit.
- **Pilot:** Promising but evidence is limited. Use a small scope and review date.
- **Evaluate further:** One important criterion remains unknown.
- **Reject:** Critical privacy, security, legal, reliability, or cost issue, or no meaningful advantage over the current process.

## 8. Trial scorecard
| Test | Expected result | Actual result | Time / corrections | Pass? |
|---|---|---|---|---|
| Typical task |  |  |  |  |
| Complex task |  |  |  |  |
| Edge case |  |  |  |  |
| Repeatability |  |  |  |  |
| Export / recovery |  |  |  |  |

## 9. Decision record
- Selected tool and plan:
- Task it will handle:
- Tasks it must not handle:
- Evidence from testing:
- Privacy/security review owner:
- Expected benefit and measurement:
- Monthly cost ceiling:
- Fallback process:
- Review date:
- Cancellation triggers:

Re-evaluate when price, terms, data practices, capabilities, regional availability, team needs, or failure rates change. Re-run representative tests instead of relying on old rankings.

**Principle:** choose the least complicated tool that reliably solves the actual task while meeting privacy, security, and budget requirements.

---
© 2026 SoloFlow Lab. Free beta resource. Vendor-neutral educational framework. Verify current provider terms. Not legal, security, or procurement advice.


## 10. Copy-ready evaluation worksheet

Test at least one typical task, one complex task, one ambiguous instruction, one known factual question and one privacy-sensitive simulation using synthetic data. Record expected output, observed result, time, correction effort and pass/fail.

## 11. Worked example: meeting-notes assistant

Hard gates: approved data processing, access control, deletion policy and no unapproved model training on meeting content. Test five synthetic transcripts with action items, disagreement, dates and ambiguous ownership. Check factual accuracy, separation of decisions from suggestions, and whether uncertainty is flagged. Pilot only if all hard gates pass and review time measurably improves.

## 12. Decision thresholds

- Adopt: score 80+ and all critical gates pass.
- Pilot: 70–79, no critical gate fails, with an owner and review date.
- Investigate: 55–69 or an important evidence gap.
- Reject: below 55, any critical gate fails, or no meaningful advantage.

Companion worksheet: `templates/ai-tool-evaluation-scorecard.csv`.
