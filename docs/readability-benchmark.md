# Readability benchmark / 可读性规则性能对照

[Method](../CONTRIBUTING.md#benchmark) · [测试方法](../CONTRIBUTING.zh-CN.md#性能验证)

macOS arm64 · Node 26.15.1 · Oxlint 1.97.0 · Oxfmt 0.82.0 · `567b2ae` · 30 cold / 100 warm · ms (median / P95，中位数 / P95)

| Lines / if | Configuration | Cold CLI | Diagnostics | Fix action | Diagnostics + action | Save |
| --- | --- | --- | --- | --- | --- | --- |
| 100 / 41 | Native | 40.115 / 43.169 | 0.185 / 0.264 | 0.079 / 0.120 | 0.268 / 0.363 | 0.657 / 0.992 |
| 100 / 41 | Original structure | 84.762 / 88.812 | 0.411 / 0.771 | 0.105 / 0.254 | 0.515 / 0.951 | 1.196 / 2.941 |
| 100 / 41 | Structure | 83.847 / 100.408 | 0.335 / 0.503 | 0.083 / 0.118 | 0.423 / 0.587 | 1.002 / 1.379 |
| 100 / 41 | Combined | 85.189 / 86.972 | 0.413 / 0.630 | 0.112 / 0.188 | 0.527 / 0.787 | 1.685 / 2.455 |
| 1000 / 401 | Native | 40.966 / 42.272 | 0.582 / 0.681 | 0.106 / 0.158 | 0.693 / 0.826 | 2.226 / 2.506 |
| 1000 / 401 | Original structure | 91.237 / 94.628 | 1.595 / 1.881 | 0.125 / 0.175 | 1.722 / 2.027 | 4.411 / 4.770 |
| 1000 / 401 | Structure | 91.923 / 94.384 | 1.583 / 1.911 | 0.121 / 0.181 | 1.717 / 2.041 | 4.405 / 4.851 |
| 1000 / 401 | Combined | 92.128 / 104.212 | 1.779 / 2.136 | 0.143 / 0.192 | 1.938 / 2.293 | 6.493 / 7.294 |

## Deltas / 增量

| Lines | Change | Cold CLI | Diagnostics | Fix action | Diagnostics + action | Save |
| --- | --- | --- | --- | --- | --- | --- |
| 100 | Structure − original | -0.915 / +11.596 | -0.076 / -0.268 | -0.022 / -0.136 | -0.092 / -0.364 | -0.194 / -1.562 |
| 100 | Combined − structure | +1.342 / -13.436 | +0.078 / +0.127 | +0.029 / +0.070 | +0.104 / +0.200 | +0.683 / +1.076 |
| 1000 | Structure − original | +0.686 / -0.244 | -0.012 / +0.030 | -0.004 / +0.006 | -0.005 / +0.014 | -0.006 / +0.081 |
| 1000 | Combined − structure | +0.205 / +9.828 | +0.196 / +0.225 | +0.022 / +0.011 | +0.221 / +0.252 | +2.088 / +2.443 |

Every group uses native `curly: multi-line` and requires formatting. Only the combined group fixes one long guard and incurs an extra document update and diagnostic round trip. The action includes request and response overhead; Oxlint may prepare edits during diagnostics. Cold means a new process with normal OS caches. Treat small differences and tail latency as host-dependent observations.

各组均启用原生 `curly: multi-line`，并包含需要格式化的内容。仅组合组会修复一处超宽卫语句，多一次文档更新和诊断往返。修复建议计时包含请求与响应，Oxlint 可能在诊断时预先生成编辑。冷启动使用新进程，保留系统缓存。小幅差异和尾部耗时会随机器负载波动。
