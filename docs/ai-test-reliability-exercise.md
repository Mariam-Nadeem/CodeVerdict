# AI-generated test reliability exercise

Status: prepared and reference-checked locally; no external AI provider was called. This exercise is separate from the product AI judge.

## Purpose

The PBL requires the AI test-case assistant to propose edge cases while the expected outputs come from executing a verified reference solution, never from the AI. This packet deliberately records both plausible proposals and incorrect expected outputs so reviewers can verify detection and correction.

## Problem and verified reference

Problem: count index pairs `(i, j)` with `i < j` and `nums[i] + nums[j] == target`, counting every distinct index pair.

```python
def reference(nums, target):
    return sum(
        nums[i] + nums[j] == target
        for i in range(len(nums))
        for j in range(i + 1, len(nums))
    )
```

The reference was executed locally with Python 3.14.4 against the small proposals below. The maximum-size result was independently derived as `200000*199999//2` to avoid an unbounded quadratic oracle run. No expected value was accepted from an AI response.

## Proposal and correction table

| ID | Coverage purpose | Proposed input | Incorrect/plausible proposed output | Reference output | Correction |
|---|---|---|---:|---:|---|
| REL-01 | Empty input | `nums=[]`, `target=0` | `1` | `0` | No indices exist; corrected to zero. |
| REL-02 | Duplicate multiplicity | `nums=[1,1,2]`, `target=3` | `1` | `2` | Both `1` indices pair with the `2`. |
| REL-03 | All equal duplicates | `nums=[0,0,0,0]`, `target=0` | `4` | `6` | Use `m*(m-1)//2`, not one pair per element. |
| REL-04 | Negative values | `nums=[-5,-1,0,4]`, `target=-1` | `1` | `2` | Pairs are `(-5,4)` and `(-1,0)`. |
| REL-05 | Nonadjacent values | `nums=[1,2,3]`, `target=4` | `0` | `1` | `1+3` is valid despite nonadjacency. |
| REL-06 | Input-order invariance | `nums=[2,1,1]`, `target=3` | `1` | `2` | Both `1` indices pair with `2`; order must not change the count. |
| REL-07 | Maximum-size shape | `nums=[0]*200000`, `target=0` | `200000` | `19,999,900,000` | Reference output counts all distinct index pairs; use bounded execution or analytical verification. |
| REL-08 | No pair | `nums=[10,20,30]`, `target=-1` | `1` | `0` | No values sum to `-1`; corrected to zero. |

## Reproducible procedure

1. Give only the problem statement and constraints to the AI test-case assistant.
2. Preserve each proposed input and expected output exactly as returned.
3. Run the verified reference in an offline process with bounded input sizes.
4. Record the reference stdout, exit status and any exception.
5. Mark each proposal as accepted, corrected or rejected; explain the correction.
6. Add only reviewed cases to the assessment dataset.

This packet demonstrates the required correction workflow but is not evidence that a production AI provider generated these proposals. Human review and approval remain pending.

## Independent validation of the supplied generated proposals — 2026-12-31

All eight supplied proposals were parsed and validated. REL-01 through REL-06 and REL-08 were checked with the bounded brute-force reference and matched their proposed outputs. REL-07 was expanded safely by a deterministic `repeat(value=0,count=200000)` generator and checked with the efficient frequency-map reference; the authoritative result is `19,999,900,000`. No quadratic brute-force run at the maximum size was attempted.

Coverage is useful but incomplete. The set exercises empty input, singleton/self-pairing, duplicate multiplicity, negative values, input order, nonadjacent values, no-match behavior and the maximum length. It does not independently cover the numeric lower and upper bounds (`-1,000,000,000` and `1,000,000,000`), a maximum-size array with many distinct values, whitespace/protocol errors, or language-specific integer/number behavior. Those are recommended follow-up cases before treating this as comprehensive edge coverage. The earlier deliberately incorrect proposal table remains separate from these supplied AI-generated outputs.
