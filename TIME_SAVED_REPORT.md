# TIME_SAVED_REPORT.md — Arche Lead Intelligence

## 1. Timing Formula & Provenance Rules
Arche Lead Intelligence tracks each stage independently:

$$\text{Total Elapsed} = \text{AI Research} + \text{AI Qualification} + \text{Founder Review} + \text{Correction}$$
$$\text{Time Saved} = \text{Manual Total} - \text{Total Elapsed}$$
$$\text{Saving Percentage} = \left(\frac{\text{Time Saved}}{\text{Manual Total}}\right) \times 100$$

Every `TimeMeasurement` row carries a validated `provenance_label` (`Measured`, `User-reported`, or `Estimated`). Estimated baselines are never labeled as measured results.

## 2. Live Observed AI Execution Latencies (Local Runtime)
Measured via Python `time.perf_counter()` during live execution against `http://localhost:8000` (Ollama `qwen3:8b` Research LLM + `mistral:7b-instruct` explicit local fallback on Apple M5):

| Synthetic Test Lead | AI Research (`qwen3:8b`) | AI Qualification (`mistral:7b-instruct`) | Total AI Processing | Score / Fit |
|---|---|---|---|---|
| `Narmada K-12 Coaching Centre [Synthetic]` | `27.735s` (`0.46 min`) | `28.499s` (`0.47 min`) | `56.234s` (`0.94 min`) | `8.25/100` (`Poor fit`, `55.0%` coverage) |
| `Sahyadri Global University [Synthetic]` | `46.406s` (`0.77 min`) | `57.038s` (`0.95 min`) | `103.444s` (`1.72 min`) | `96.25/100` (`Strong fit`, `100.0%` coverage) |

- **Median AI Processing per Lead (`n=2` live runs):** `79.84s` (`1.33 min`).
- **Benchmark Status:** Manual prospect research & qualification baselines in the demo database are labeled `Estimated` (e.g., `25.0 min` per university vs. `4.22 min` total elapsed including `2.0 min` review + `0.5 min` correction). A full 30-company stopwatch benchmark protocol is defined in [BENCHMARK_METHODOLOGY.md](./BENCHMARK_METHODOLOGY.md).
