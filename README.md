# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/AdnanBoot/json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/AdnanBoot/json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the [make.fun bounty](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce): flatten a JSON array of nested objects into a sorted dotted-column CSV table — least CPU time wins.

## How it works

- One `JSON.parse` of the whole input, then one iterative (stack-based, non-recursive) flatten pass per row into `[column, cell]` pairs.
- Columns are collected in a `Set`, sorted once with JavaScript's default UTF-16 string order, and indexed through a null-prototype object (so keys like `__proto__` and `constructor` are safe).
- Each row is emitted by filling a pre-sized cell array — no per-cell object lookups at output time.
- Arrays stay as compact `JSON.stringify` text; `null` and missing fields are empty cells; fields are quoted only when they hold a comma, a double quote, LF or CR (RFC 4180, quotes doubled). Every line ends with LF, including the last.

## Run

```sh
node main.ts   # reads /input/<id>.in, writes /output/<id>.out
```

`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` override the input/output directories (used by the kit's local grader).

## Local results

- Kit public examples: 5/5 byte-for-byte (`grade-local`, 100/100 points).
- Fuzzed 300 random inputs (tricky keys, deep nesting to 30 levels, arrays, escapes) against an independent slow reference: 300/300 match.
- Practice example: ~260 ms wall incl. Node startup; a 1.15 MB synthetic hidden-test-like input: ~260–306 ms wall.
