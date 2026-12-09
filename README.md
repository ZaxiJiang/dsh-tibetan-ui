# བོད་ཡིག་ངོས་འདྲའི་ DSH སྣོན་ཆས · Tibetan UI for DeepSeek Harness

把 **DeepSeek Harness Web 界面**完整切换为藏文的插件：66 个界面词典、2900 条文案，从侧栏到设置页全部译成藏文，并自动追加藏文字体。

![藏文界面总览](docs/screenshots/overview.png)

![设置 → 语言：藏文](docs/screenshots/settings.png)

---

## 简介

DSH（DeepSeek Harness）默认只有中文、英文等界面语言。安装本插件后，「设置 → 通用设置 → 语言」中会多出 **བོད་ཡིག (Tibetan)**；选中它，整个 Web 界面即切换为藏文，无需修改 DSH 本体，也不影响其他用户。

- **全界面覆盖**：66 个命名空间、2900 条藏文译文，当前 profile 挂载的客户端插件全部覆盖；词典内不再回退英文。
- **安全**：只注册语言包与一段作用域字体样式，不联网、不改配置、不上传任何数据；切回其他语言即恢复原界面。
- **字体友好**：在 DSH 正文字体之后追加 `Microsoft Himalaya`、`Kailasa`、`Noto Serif Tibetan`、`Noto Sans Tibetan`、`Jomolhari`、`BabelStone Tibetan`，有哪个用哪个；若你在「设置 → 外观 → 文本字体」里另选了字体，以你的选择为准。
- **可维护**：全部译文集中在 `dictionaries.json`，`node build-client.mjs` 重新生成 `client.js`。

## 覆盖范围

| 界面区域 | 内容 |
|---|---|
| 侧栏与会话列表 | 新建会话、分组、搜索、归档、右键菜单、日期与提示 |
| 右栏 | 文件树（搜索／隐藏文件／排除规则）、终端、内嵌浏览器 |
| 设置 | 通用、外观、模型、插件、插件清单、内置插件、代理预设、子代理、外壳、联网搜索、代理循环、会话日志、账户、语言 |
| 输入与聊天 | 输入框、附件、队列、工具卡片、diff／搜索／终端输出、计划、交付物、反馈、提问卡片 |
| 插件 | 插件管理（安装／更新／卸载／版本／注册表）、插件市场（Discover）、插件推荐 |
| 任务与代理 | 后台任务、子代理、团队任务、目标、工作流 |
| 日程 | 自动化任务目录、任务编辑、投递记录、时区与规则 |
| 其他 | 轨迹页、快捷键、命令面板、目录选择、HTML／Markdown／Excel／图片／Office／PDF 预览 |

> 说明：7 个 `dsh-experimental-*` 实验性命名空间（liveshare、voice-input、stats 等）未随本插件翻译，因为当前 profile 没有挂载它们；启用后可沿用同一流程补译。

## 安装

> 索引当前指向 Git 源（固定到某个 commit），**无需先发布 npm** 即可安装；发布 npm 只是额外方便按包名安装。

### 方式一：插件市场（推荐，可被搜索到）

1. 打开 DSH 侧栏 **Plugin Market**（或 Plugins 页的 **Discover** 标签）；
2. 点 **Add index source**，填入插件索引地址：
   `https://Zaxijiang.github.io/dsh-tibetan-ui/index.json`
   （或 `https://raw.githubusercontent.com/Zaxijiang/dsh-tibetan-ui/main/docs/index.json`）
3. 搜索「Tibetan」或「藏文」，点 **Install**，然后到 **Installed** 启用。

### 方式二：按包名安装

**Plugins → Installed → Add plugin**，输入：

```
dsh-tibetan-ui
```

或直接填 GitHub 地址：

```
https://github.com/Zaxijiang/dsh-tibetan-ui
```

### 方式三：本地目录（开发调试）

```powershell
dsh plugin add "D:\path\to\dsh-tibetan-ui"
```

安装后重启或刷新页面，再到 **设置 → 通用设置 → 语言** 选择 **བོད་ཡིག (Tibetan)**。

## 使用

1. 打开 **设置**（侧栏齿轮）→ **སྤྱི་ཡོངས**（通用设置）→ **སྐད་ཡིག**（语言）；
2. 选择 **བོད་ཡིག (Tibetan)**；
3. 界面立即切换为藏文。想恢复原界面，在同一位置选回原来的语言即可。

插件只改变界面文案，不影响会话内容、模型输出或你的任何数据。

## 字体

藏文字形需要系统里有可用的藏文字体。插件按以下顺序回退：

```
你的正文字体 → Microsoft Himalaya → Kailasa → Noto Serif Tibetan
→ Noto Sans Tibetan → Jomolhari → BabelStone Tibetan
```

Windows 自带 Microsoft Himalaya；macOS 自带 Kailasa；Linux 可安装 `fonts-noto-core`（Noto Serif/Sans Tibetan）。如果字形显示为方框，安装上述任一字体即可。

## 从源码构建

```powershell
# 编辑 dictionaries.json 后重新生成 client.js
node build-client.mjs
```

- `dictionaries.json`：66 个命名空间、2900 条译文（唯一数据源）
- `client.js`：由构建脚本生成，勿手改
- `locale/en.json`、`locale/zh.json`、`locale/bo.json`：插件标题、介绍与详情页

## 发布（维护者）

```powershell
# 1. 把 Zaxijiang 换成你的 GitHub 用户名（三处：package.json、README、docs/index.json）
# 2. 初始化并推送
# 3. 发布 npm（可选）
npm publish
# 4. 重新生成插件索引（版本或 commit 变更后）
node scripts/make-index.mjs
# 5. 在仓库 Settings → Pages 选择 main 分支 /docs 目录
```

`docs/index.json` 即插件市场索引（format 1）：收录本插件后可被 Discover 搜索、安装与更新。

## 许可

[MIT](LICENSE)。欢迎提交 PR 补译或修正术语。

---

## English

Tibetan (བོད་ཡིག) interface for DeepSeek Harness. Adds a Tibetan language to **Settings → General → Language** and translates 66 dictionaries (2,900 strings) across the whole Web UI: sidebar and sessions, right sidebar, every settings page, composer and chat, approvals, plugin manager and market, schedules, trajectory, shortcuts and document previews. Text only — no network access, no data collection; switching back restores the original interface.

Install from Plugins → Discover with the index URL above, or add the package `dsh-tibetan-ui`.
