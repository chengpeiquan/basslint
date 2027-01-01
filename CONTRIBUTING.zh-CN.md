# 自定义规则

[English](./CONTRIBUTING.md) | 简体中文

## 准入原则

1. 复现团队反复遇到的问题，区分代码正确性、工程结构、可读性和个人偏好。先调研 ESLint、Oxlint 和成熟插件，检查范围和修复能力合适时优先复用。
2. 明确判断边界、例外、单位和规则间的配合方式。例如 `curly: multi-line` 覆盖跨行语句，无法只展开超长的单行提前返回。`max-len` 无法插入花括号，全局调整格式化宽度会影响无关代码。
3. 统一使用扁平的 `bassist/` 命名空间。`no-*` 表示禁止，`prefer-*` 表示推荐，`require-*` 表示要求，`max-*` 表示指标上限，`guard-clause-braces` 等名词组合表示可配置的风格策略。按职责组织预设，修改默认配置前评估用户迁移成本。
4. 在 `packages/lint/plugins/` 下新增针对目标节点的规则，在 `index.mjs` 注册。复用宿主语法树和词法信息，避免二次解析、文件访问和类型分析。能保证语义时提供修复，否则只报告。覆盖正例、反例、边界、注释、重复修复和启用前后的性能。
5. 核对独立包和 Vite+ 的类型声明、`scripts/release-target.mjs`、归档冒烟测试、中英文 README 和 `llms.txt`。单独和组合验证预设，确保插件只注册一次。

后续研究：单独评估 `throw`，带标签的 `break` 和 `continue` 需要循环场景样例。适合简化控制流时优先使用 `const` 和提前返回。研究限制 `let` 前先分析状态管理和算法的合理用法。

## 性能验证

在仓库根目录运行 `node packages/lint/scripts/bench-readability.mjs 100 30 567b2ae`，需要已安装依赖及对应的历史提交。参数依次为预热十轮后的常驻样本数、独立 CLI 进程数、包含原版 `plugins/structure.mjs` 的 Git 版本。各组使用相同的宿主版本和输入。

[实测数据](./docs/readability-benchmark.md) 分开统计 Oxlint 新进程、带版本号的 LSP 诊断、`source.fixAll.oxc` 响应和真实 Oxlint、Oxfmt 服务驱动的模拟保存。保存包含应用编辑、重新诊断、格式化、写盘和发送保存通知。计时范围不含编辑器界面、其他扩展和通知后的后台处理。
