#!/usr/bin/env python3
"""Independent arithmetic check for the audited lesson example and attention lab.

This file deliberately does not import the TypeScript implementation. It
recomputes the page fixtures with the standard library and compares the
rounded values shown by the UI. Run: python scripts/audit_content_math.py
"""
from math import exp, sqrt


def matmul(left, right):
    return [
        [sum(left[i][k] * right[k][j] for k in range(len(right))) for j in range(len(right[0]))]
        for i in range(len(left))
    ]


def transpose(matrix):
    return [list(row) for row in zip(*matrix)]


def softmax(values):
    maximum = max(values)
    exps = [exp(value - maximum) for value in values]
    total = sum(exps)
    return [value / total for value in exps]


def attention(Q, K, V):
    dk = len(Q[0])
    scale = 1 / sqrt(dk)
    scores = [[value * scale for value in row] for row in matmul(Q, transpose(K))]
    weights = [softmax(row) for row in scores]
    output = matmul(weights, V)
    return scale, scores, weights, output


def round3(values):
    return [round(value, 3) for value in values]


def check(name, actual, expected):
    if actual != expected:
        raise SystemExit(f"{name}: expected {expected}, got {actual}")
    print(f"  {name}: {actual}")


def audit_attention():
    cat = {
        "Q": [[1.0, 0.2], [0.9, 1.1], [0.2, 1.0]],
        "K": [[1.0, 0.1], [0.2, 1.0], [0.1, 1.0]],
        "V": [[1, 0], [0, 1], [1, 1]],
    }
    pronoun = {
        "Q": [[0.8, 0.3], [0.4, 0.9], [0.3, 0.8], [1.5, 0.2]],
        "K": [[1.0, 0.0], [0.2, 1.0], [0.9, 0.1], [0.1, 0.2]],
        "V": [[1, 0], [0, 1], [1, 1], [0, 0]],
    }

    cases = [
        ("cat / query 追 (q0=0.9)", cat, 1, None),
        ("pronoun / query 他 (q0=1.5)", pronoun, 3, None),
        ("pronoun / query 他 (slider q0=1.9)", pronoun, 3, 1.9),
    ]
    expected = {
        "cat": (
            [0.714, 0.905, 0.841],
            [0.299, 0.362, 0.339],
            [0.638, 0.701],
        ),
        "pronoun": (
            [1.061, 0.354, 0.969, 0.134],
            [0.357, 0.176, 0.326, 0.141],
            [0.683, 0.502],
        ),
        "pronoun-1.9": (
            [1.344, 0.410, 1.223, 0.163],
            [0.387, 0.152, 0.343, 0.119],
            [0.729, 0.495],
        ),
    }

    for label, fixture, query_index, edited_q0 in cases:
        Q = [row[:] for row in fixture["Q"]]
        if edited_q0 is not None:
            Q[query_index][0] = edited_q0
        scale, scores, weights, output = attention(Q, fixture["K"], fixture["V"])
        key = "pronoun-1.9" if edited_q0 is not None else ("cat" if fixture is cat else "pronoun")
        print(f"\n{label}")
        print(f"  scale 1/sqrt(dk) = {scale:.9f}")
        print(f"  scores  = {[round3(row) for row in scores]}")
        print(f"  weights = {[round3(row) for row in weights]}")
        print(f"  output  = {[round3(row) for row in output]}")
        print(f"  selected row weight sum = {sum(weights[query_index]):.12f}")
        check("scores", round3(scores[query_index]), expected[key][0])
        check("weights", round3(weights[query_index]), expected[key][1])
        check("output", round3(output[query_index]), expected[key][2])
        for row in weights:
            if abs(sum(row) - 1) > 1e-12:
                raise SystemExit("attention row does not sum to 1")


def audit_inclusion_exclusion():
    print("\nreasoning example: 45 students, Chinese pass 38, math pass 33")
    union_max = 45
    intersection_min = 38 + 33 - union_max
    print(f"  max students passing at least one = {union_max}")
    print(f"  min both pass = 38 + 33 - 45 = {intersection_min}")
    if intersection_min != 26:
        raise SystemExit("inclusion-exclusion result is not 26")


if __name__ == "__main__":
    audit_inclusion_exclusion()
    audit_attention()
    print("\nOK: independent arithmetic matches the audited page values")
