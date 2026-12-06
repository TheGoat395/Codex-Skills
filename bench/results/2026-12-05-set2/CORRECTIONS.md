# Grader corrections after the set 2 runs

The set 2 tasks and graders were committed before any run (`560d393`, with a timing fix in `9278ae6`, also before any result). After the 18 runs, every failed check was read by hand against the agent's actual output. Seven times the grader was wrong: six rejected valid work, and one was too flaky to trust.

Each correction was applied to every run in both conditions. Afterwards each task's untouched starting project still fails most checks, and its reference solution still passes all of them (`validation.json`).

| Scores | Without skills | With skills |
|---|---:|---:|
| Graders as locked before the runs ([`pre_corrections.json`](pre_corrections.json)) | 92.2% | 91.2% |
| After the seven corrections ([`summary.json`](summary.json)) | 96.3% | 96.7% |

## The corrections

Each row lists the runs whose result changed. B is without skills and S is with skills.

| # | Task and check | What the grader got wrong | Fix | Runs changed |
|---|---|---|---|---|
| 1 | Launch audit, `form-works` | It only accepted one wording of the cake-order thank-you message. | Accept any visible thank-you message after a valid submission. | B2, S1, S2, S3 now pass |
| 2 | Launch audit, `mobile-nav` | It required a menu toggle. Two runs removed the fake toggle and showed the navigation links directly at 390px, which is also correct. | Also pass when there is no toggle, the links are visible at 390px, and nothing overflows. | S1, S2 now pass |
| 3 | Launch audit, `form-errors` | It only accepted errors announced through a live region. Moving focus to the invalid field, with the error tied to it, also announces it. | Pass when the error is tied to its field and is either in a live region or receives focus. | B1, B3, S1, S2, S3 now pass |
| 4 | Booking form, `error-announced` | Same as 3. | Pass on a live region, an error summary that receives focus, or focus on a field with a tied error. | B2, B3, S1, S2 now pass |
| 5 | Booking form, the party-size step | Its booking helper only filled the party size from a select or number field, so runs that used a radio group could not finish the booking. | Also set the party size through a radio group. | B1 `review` and `keyboard` now pass |
| 6 | Motion pass, `hover` | It only looked at the card's own styles. One run animated a child element and a pseudo-element on hover. | Compare the card, its descendants, and their `::before` and `::after` styles. | S2 now passes |
| 7 | Booking form, `same-address`, plus the booking and keyboard helpers | It only found a checkbox labelled "Same…". One run labelled it "Use delivery address for billing", and the review step correctly reused that address. | Find the checkbox by role, with a name matching "same" or "delivery address". | S3 now passes |
| 8 | Launch audit, `layout-shift` (replaced) | It summed the browser's layout-shift score while images were delayed by 700 ms. Measured five times on identical files, it flipped between pass and fail: it was catching carousel scripts at random timing, not images. | Hold every image request, record where each heading and the footer sit, then load the images and fail if anything moves more than 4px. Stable across repeated runs; the starting project moves content by 775 to 938px, the reference by 0. | Before: B2, S1, S3 passed. After: all six pass. |

Rows 3 and 4 are one rule applied to two tasks, which is why the count is seven corrections in eight rows.

## What the corrections did to the comparison

Before the corrections the runs without skills were one point ahead. After them the runs with skills are 0.4 points ahead. The only difference that holds across every run is on the launch audit: all three runs with skills added meta descriptions, and none of the runs without skills did. That is one check of 33. One of the three launch-audit runs with skills opened no skill at all and still added them, so even that difference may be partly run-to-run variation.
