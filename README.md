# nested-json-flattener-dotted-csv

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/7tomars/nested-json-flattener-dotted-csv/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/7tomars/nested-json-flattener-dotted-csv/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Flattens a JSON array of objects into a dotted-column CSV table in pure Node, built for least CPU time: a null-prototype column registry, rows kept as flat index/cell pairs, sparse rows emitted as comma runs, dense tables filled and joined. Nested plain objects become dotted column names, arrays stay compact JSON, null and missing fields are empty cells, columns sort in JavaScript's default string order, and fields are quoted only when they hold a comma, quote, LF or CR.

## Run it

```sh
node main.ts
```

Reads the single `/input/<id>.in` file and writes `/output/<id>.out` (override the directories with `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=xs6hh474&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
