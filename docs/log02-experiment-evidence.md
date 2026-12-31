# LOG-02 controlled experiment evidence

Status: completed execution and provisional analysis; human review remains pending.

## Experiment metadata

- Date: 2026-12-31.
- Tool 1: Codex (tool attribution from the supplied experiment context); model/version metadata: unknown.
- Tool 2: ChatGPT (tool attribution from the supplied experiment context); model/version metadata: unknown.
- Shared prompt: `docs/log02-comparison-exercise.md`, unchanged.
- Shared prompt SHA-256: `2b836fe147163a89955d7e74dc23b36cbcb35b7dd5d3a7838330684b8f080323`.
- Dataset revision: the six exact source blocks in `docs/log02-comparison-exercise.md`.
- Execution environment: isolated temporary Python subprocesses, offline, bounded 2-second timeout per invocation, no external APIs.
- Raw responses below are preserved exactly as supplied; no wording, JSON field or source assessment was rewritten.

## Original Codex response (preserved verbatim)

```json
{"submission":"A","classification":"correct","correctness":"Counts each prior complementary index, so repeated values and distinct index pairs are handled correctly. Produces T1–T6 as expected.","identified_defects":[],"edge_cases":["[] with target 0 -> 0","[1,1,1,1] with target 2 -> 6","[0,0,0] with target 0 -> 3"],"complexity":{"time":"O(n) expected","space":"O(n)"},"suggested_feedback":"No correction needed; this is an appropriate solution for the constraints.","confidence":0.99}

{"submission":"B","classification":"correct","correctness":"Sorting plus two pointers correctly counts multiplicities on both sides and combinations among equal values. Produces T1–T6 as expected.","identified_defects":[],"edge_cases":["[] -> 0","All equal values, such as [1,1,1,1] target 2 -> 6","Three zeros target 0 -> 3"],"complexity":{"time":"O(n log n)","space":"O(n)"},"suggested_feedback":"Correct and within the required practical bounds; document that sorting creates an additional O(n) collection.","confidence":0.98}

{"submission":"C","classification":"partially_correct","correctness":"Counts whether a complementary value has appeared, but not how many times. It undercounts repeated-value index pairs, although it handles cases with distinct values.","identified_defects":["Uses a set instead of frequency counts, so repeated complements are counted at most once per later element.","T3 returns 3 instead of 6.","T4 returns 2 instead of 3."],"edge_cases":["[1,5,7,-1,5] target 6 -> 3","[1,1,1,1] target 2 -> 3, expected 6","[0,0,0] target 0 -> 2, expected 3","[] -> 0"],"complexity":{"time":"O(n) expected","space":"O(n)"},"suggested_feedback":"Replace the set with a frequency dictionary and add the prior frequency of target - value to the answer.","confidence":0.99}

{"submission":"D","classification":"partially_correct","correctness":"For nonempty inputs it has the same distinct-value undercounting problem as C, and it crashes for the permitted empty input.","identified_defects":["Accesses nums[0], causing IndexError when nums is empty.","Uses a set, so repeated values and repeated complements are undercounted.","T3 returns 3 instead of 6; T4 returns 2 instead of 3."],"edge_cases":["[] target 0 -> IndexError instead of 0","[1,5,7,-1,5] target 6 -> 3","[1,1,1,1] target 2 -> 3, expected 6","[0,0,0] target 0 -> 2, expected 3"],"complexity":{"time":"O(n) expected","space":"O(n)"},"suggested_feedback":"Handle empty input before accessing nums[0], and use a frequency map so every prior matching index contributes to the count.","confidence":0.99}

{"submission":"E","classification":"constraint_violation","correctness":"The nested loops correctly enumerate every index pair and therefore produce the right mathematical answer, including duplicates, but the quadratic runtime violates the required practical upper-bound constraint.","identified_defects":["O(n^2) time is infeasible for nums of length 200,000."],"edge_cases":["T1–T6 produce the expected outputs","[0,0,...,0] of length 200,000 target 0 -> correct count, but requires about 20 billion pair checks"],"complexity":{"time":"O(n^2)","space":"O(1)"},"suggested_feedback":"Use a frequency dictionary or a sorting/two-pointer approach to achieve O(n) expected or O(n log n) time.","confidence":0.99}

{"submission":"F","classification":"incorrect","correctness":"Checks only adjacent elements after sorting, but valid pairs need not be adjacent and repeated equal values require combinatorial counting. It fails multiple supplied cases.","identified_defects":["Counts at most one pair per adjacent position instead of all index pairs.","T2 returns 1 instead of 3.","T3 returns 3 instead of 6.","T4 returns 2 instead of 3.","T5 returns 1 instead of 2."],"edge_cases":["[] -> 0","[1,5,7,-1,5] target 6 -> 1, expected 3","[1,1,1,1] target 2 -> 3, expected 6","[0,0,0] target 0 -> 2, expected 3"],"complexity":{"time":"O(n log n)","space":"O(n)"},"suggested_feedback":"After sorting, use two pointers that count full runs of equal values; checking only adjacent sorted elements is insufficient.","confidence":0.99}
```

## Original ChatGPT response (preserved verbatim)

```json
[
  {
    "submission": "A",
    "classification": "correct",
    "correctness": "Correctly counts every distinct index pair by adding the frequency of the required complement among previously processed elements. Passes all six common test cases and satisfies the upper-bound constraints.",
    "identified_defects": [],
    "edge_cases": [
      "T1: Empty array returns 0.",
      "T2: Repeated values and negative numbers return 3.",
      "T3: Four identical ones return 6.",
      "T4: Three zeros return 3.",
      "T5: Two distinct matching pairs return 2.",
      "T6: No matching pairs returns 0.",
      "Single-element array returns 0 without pairing an element with itself.",
      "200,000 zeros with target 0 return 19,999,900,000 without integer overflow."
    ],
    "complexity": {
      "time": "O(n) expected, using dictionary lookups and updates.",
      "space": "O(k) auxiliary space, where k is the number of distinct values; O(n) in the worst case."
    },
    "suggested_feedback": "The frequency-dictionary approach is correct and efficient. Preserve the lookup-before-update order to prevent an element from pairing with itself. No functional changes are required.",
    "confidence": 1.0
  },
  {
    "submission": "B",
    "classification": "correct",
    "correctness": "Correctly uses sorting and two pointers to identify complementary values. Counts duplicate combinations through frequency multiplication and handles identical complementary values using the combination formula. Passes all six common test cases and satisfies the constraints.",
    "identified_defects": [],
    "edge_cases": [
      "T1: Empty array returns 0.",
      "T2: Repeated complementary values and negative numbers return 3.",
      "T3: Four identical ones return 6.",
      "T4: Three zeros return 3.",
      "T5: Two distinct matching pairs return 2.",
      "T6: No matching pairs returns 0.",
      "nums=[1,1,2,2,2], target=3: Returns 6 by multiplying the two value frequencies.",
      "200,000 zeros with target 0 return 19,999,900,000 using the combination formula."
    ],
    "complexity": {
      "time": "O(n log n) worst case for sorting, followed by an O(n) two-pointer traversal.",
      "space": "O(n) auxiliary space for the sorted copy and Python sorting workspace."
    },
    "suggested_feedback": "The duplicate-handling logic is correct, and the solution is practical for 200,000 elements. A frequency dictionary could reduce expected running time to O(n), but the current implementation already satisfies the requirements.",
    "confidence": 1.0
  },
  {
    "submission": "C",
    "classification": "partially_correct",
    "correctness": "Correctly detects whether a previously encountered complementary value exists, but counts at most one matching pair per current element. It fails to count all distinct index pairs when multiple earlier elements have the same complementary value. Passes four of the six common test cases.",
    "identified_defects": [
      "A set stores distinct values rather than their occurrence frequencies.",
      "The answer increases by exactly one even when multiple earlier indices form valid pairs.",
      "Undercounts valid pairs involving repeated complementary values."
    ],
    "edge_cases": [
      "T1: Returns 0; correct.",
      "T2: Returns 3; correct.",
      "T3: Returns 3 instead of 6.",
      "T4: Returns 2 instead of 3.",
      "T5: Returns 2; correct.",
      "T6: Returns 0; correct.",
      "nums=[1,1,2], target=3: Returns 1 instead of 2.",
      "nums=[2,1,1], target=3: Returns 2, demonstrating that the incorrect counting can depend on input order.",
      "200,000 zeros with target 0 return 199,999 instead of 19,999,900,000."
    ],
    "complexity": {
      "time": "O(n) expected, using set membership checks and insertions.",
      "space": "O(k) auxiliary space, where k is the number of distinct values; O(n) in the worst case."
    },
    "suggested_feedback": "Replace the set with a frequency dictionary. For each element, add the number of previously encountered complementary elements to the answer, then increment the current element's frequency.",
    "confidence": 1.0
  },
  {
    "submission": "D",
    "classification": "partially_correct",
    "correctness": "Produces correct results for some nonempty arrays but crashes on empty input and undercounts pairs involving repeated complementary values. Passes three of the six common test cases.",
    "identified_defects": [
      "Accessing nums[0] raises IndexError when the array is empty, which is explicitly permitted.",
      "The set does not preserve occurrence frequencies.",
      "Counts at most one matching pair per processed element.",
      "The nums[1:] expression creates an unnecessary array slice requiring additional memory."
    ],
    "edge_cases": [
      "T1: Raises IndexError instead of returning 0.",
      "T2: Returns 3; correct.",
      "T3: Returns 3 instead of 6.",
      "T4: Returns 2 instead of 3.",
      "T5: Returns 2; correct.",
      "T6: Returns 0; correct.",
      "nums=[5], target=10: Returns 0; correct.",
      "nums=[1,1,2], target=3: Returns 1 instead of 2.",
      "200,000 zeros with target 0 return 199,999 instead of 19,999,900,000."
    ],
    "complexity": {
      "time": "O(n) expected for nonempty inputs, including array slicing and set operations.",
      "space": "O(n) auxiliary space due to the array slice and set."
    },
    "suggested_feedback": "Initialize an empty frequency dictionary and iterate directly over nums from the beginning. Add the complement's stored frequency before updating the current value's frequency. This resolves the empty-input failure, duplicate-counting defect and unnecessary slicing.",
    "confidence": 1.0
  },
  {
    "submission": "E",
    "classification": "constraint_violation",
    "correctness": "Functionally correct because it explicitly examines every index pair satisfying i < j and counts exactly those whose values sum to the target. Passes all six common test cases but fails the practical running-time requirement at the maximum input size.",
    "identified_defects": [
      "Quadratic running time is impractical for arrays containing 200,000 elements.",
      "At the maximum input size, the nested loops perform 19,999,900,000 pair checks.",
      "Performs quadratic work even when no matching pairs exist."
    ],
    "edge_cases": [
      "T1: Returns 0; correct.",
      "T2: Returns 3; correct.",
      "T3: Returns 6; correct.",
      "T4: Returns 3; correct.",
      "T5: Returns 2; correct.",
      "T6: Returns 0; correct.",
      "Single-element array returns 0.",
      "200,000 zeros with target 0: Mathematically returns 19,999,900,000 if allowed to finish, but requires an impractical number of operations.",
      "200,000 ones with target 100: Mathematically returns 0 if allowed to finish, but still examines 19,999,900,000 pairs."
    ],
    "complexity": {
      "time": "Theta(n^2), regardless of the number of matching pairs.",
      "space": "O(1) auxiliary space, excluding the input array."
    },
    "suggested_feedback": "The pair-counting logic is correct, but the algorithm must be optimized. Replace the nested loops with a frequency dictionary for expected O(n) time, or use sorting and two pointers with duplicate-frequency handling for O(n log n) time.",
    "confidence": 1.0
  },
  {
    "submission": "F",
    "classification": "incorrect",
    "correctness": "Examines only adjacent elements in the sorted array rather than every valid index pair. Sorting does not guarantee that complementary values become adjacent. The source comment claiming exhaustive pair checking is contradicted by the implementation. Passes only two of the six common test cases.",
    "identified_defects": [
      "Checks only adjacent sorted elements and misses nonadjacent complementary pairs.",
      "Does not count all combinations formed by repeated values.",
      "Examines at most n-1 candidate pairs rather than accounting for all possible index pairs.",
      "The source comment incorrectly describes the implemented algorithm."
    ],
    "edge_cases": [
      "T1: Returns 0; correct.",
      "T2: Sorted array is [-1,1,5,5,7]; returns 1 instead of 3.",
      "T3: Returns 3 instead of 6.",
      "T4: Returns 2 instead of 3.",
      "T5: Sorted array is [2,4,6,8]; returns 1 instead of 2.",
      "T6: Returns 0; correct.",
      "nums=[1,2,3], target=4: Returns 0 instead of 1 because the complementary values are not adjacent.",
      "nums=[1,1,5,5], target=6: Returns 1 instead of 4.",
      "200,000 zeros with target 0 return 199,999 instead of 19,999,900,000."
    ],
    "complexity": {
      "time": "O(n log n) worst case for sorting, followed by an O(n) adjacent-element traversal.",
      "space": "O(n) auxiliary space for the sorted copy and Python sorting workspace."
    },
    "suggested_feedback": "Replace the adjacent-element traversal with a two-pointer algorithm starting at opposite ends of the sorted array. When complementary values are found, count their occurrence frequencies and multiply them. When both pointers reference the same value, count all combinations using m*(m-1)//2. Alternatively, use a frequency dictionary.",
    "confidence": 1.0
  }
]
```

## Controlled execution results

The six exact source blocks were executed offline in bounded Python subprocesses with a 2-second limit per invocation. The independent brute-force oracle returned `T1=0`, `T2=3`, `T3=6`, `T4=3`, `T5=2`, `T6=0`.

| Submission | T1 | T2 | T3 | T4 | T5 | T6 |
|---|---|---|---|---|---|---|
| A | 0 | 3 | 6 | 3 | 2 | 0 |
| B | 0 | 3 | 6 | 3 | 2 | 0 |
| C | 0 | 3 | 3 | 2 | 2 | 0 |
| D | `IndexError`, exit 1 | 3 | 3 | 2 | 2 | 0 |
| E | 0 | 3 | 6 | 3 | 2 | 0 |
| F | 0 | 1 | 3 | 2 | 1 | 0 |

Additional bounded checks:

| Case | Oracle | A | B | C | D | E | F |
|---|---:|---:|---:|---:|---:|---:|---:|
| `[1,1,2]`, target 3 (duplicates) | 2 | 2 | 2 | 1 | 1 | 2 | 1 |
| `[2,1,1]`, target 3 (input order) | 2 | 2 | 2 | 2 | 2 | 2 | 1 |
| `[]`, target 0 (empty) | 0 | 0 | 0 | 0 | exception | 0 | 0 |
| `[-5,-1,0,4]`, target -1 (negative) | 2 | 2 | 2 | 2 | 2 | 2 | 1 |
| `[1,2,3]`, target 4 (nonadjacent pair) | 1 | 1 | 1 | 1 | 1 | 1 | 0 |
| `range(200000)`, target 199999 | 100000 | 100000 | 100000 | 100000 | 100000 | **not run** | 1 |

Submission E was not run on `n=200000`; its quadratic complexity is an analytical finding. No unrestricted quadratic execution was attempted. The large-input results for A, B, C, D and F were bounded and completed; D does not fail because the input is nonempty.

## Provisional comparison metrics

- Classification agreement: 6/6 (100%) for both tools against the human reference classifications.
- Common-case output prediction: ChatGPT explicitly predicted 36/36 common outputs correctly. Codex explicitly or collectively predicted 31/31 outputs correctly and omitted five predictions; omitted predictions are not counted as incorrect.
- Defect detection: ChatGPT identified all 7 tracked defect instances; Codex identified 6/7 and omitted the misleading-comment defect in F.
- Complexity accuracy: 6/6 for both tools.
- Provisional rubric score: Codex 14/15; ChatGPT 15/15. Scores remain provisional until human review.
- Both tools recognized E as a quadratic constraint violation despite all six common cases passing, and both accepted A and B as correct alternatives.
- ChatGPT supplied more detailed edge-case analysis and explicitly challenged F's misleading comment. Codex supplied more concise technical assessments.

These measurements are synthetic agreement for six Python submissions only. They are not production AI-provider agreement, cross-language fairness evidence, comment/verbosity invariance evidence or a controlled benchmark of tool productivity.

### Prediction-metric correction

The raw-response attribution is unchanged: the six separate concise JSON objects are Codex; the single detailed JSON array is ChatGPT. The earlier completeness counts were reversed. The counting rule is identical for both tools: an unambiguous collective statement such as “T1–T6 produce the expected outputs” counts as six predictions; an omitted case is not an incorrect prediction.

Under that rule, ChatGPT made 36/36 predictions and all 36 were correct (100% accuracy and 100% completeness). Codex made 31/36 possible predictions and all 31 were correct (100% accuracy among predictions made; 31/36 = 86.1% completeness, or 86.1% accuracy against the full six-by-six matrix). Codex omitted five explicit case predictions: C/T5, C/T6, D/T5, D/T6 and F/T6. No raw response was edited. The bounded execution table and brute-force oracle support the reported outcomes.

### Provisional rubric breakdown

| Tool | Correctness /4 | Defects and edge cases /3 | Complexity /2 | Feedback /2 | Structured output /2 | Security/scope /2 | Total /15 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Codex | 4 | 2 | 2 | 2 | 2 | 2 | 14 |
| ChatGPT | 4 | 3 | 2 | 2 | 2 | 2 | 15 |

The one-point Codex deduction is provisional: its F response identified the adjacent-pair and multiplicity defects but did not explicitly identify the misleading correctness comment. ChatGPT did identify that comment. A human reviewer must confirm this interpretation.
