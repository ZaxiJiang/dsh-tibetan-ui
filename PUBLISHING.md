# 发布指南

把本仓库发布到 GitHub（可选 npm），让 DSH 插件市场的 **Discover** 能搜到并一键安装。

## 0. 准备

- GitHub 账号（仓库公开，其他人才能直接安装）
- 可选：npm 账号（`npm login`），用于 `npm publish`；不发布 npm 也能通过 Git 安装和 Discover 安装
- Node.js 20+（或用 DSH 自带的 node）

## 1. 初始化仓库并替换占位符

在仓库根目录运行（把 `你的用户名` 换成 GitHub 用户名）：

```powershell
.\scripts\setup-repo.ps1 -Owner 你的用户名
```

脚本会：

1. 把 `package.json`、`README.md` 中的 `OWNER` 换成你的用户名；
2. 生成 `docs/index.json`（插件市场索引，format 1）；
3. `git init` 并提交；
4. 打印手动推送命令。

如果你有带 `repo` 权限的 GitHub token，可以一条命令建仓并推送：

```powershell
$env:GITHUB_TOKEN = 'ghp_xxx'
.\scripts\setup-repo.ps1 -Owner 你的用户名
```

> token 只在本进程内使用，不会写进仓库文件；推送完成后 remote 会改回无 token 的地址。

## 2. 开启 GitHub Pages（提供索引 URL）

GitHub 仓库 → **Settings → Pages**：

- Source：**Deploy from a branch**
- Branch：**main**，目录选 **/docs**
- 保存后等待一分钟

确认可访问：

```
https://你的用户名.github.io/dsh-tibetan-ui/index.json
```

或使用原始文件地址（无需 Pages）：

```
https://raw.githubusercontent.com/你的用户名/dsh-tibetan-ui/main/docs/index.json
```

## 3. 让插件可被搜索到

打开 DSH → 侧栏 **Plugin Market**（或 Plugins 页的 **Discover** 标签）→ **Add index source**，填入上面的 `index.json` 地址。
之后搜索 **Tibetan / 藏文** 即可看到本插件，点 **Install** 安装，再在 **Installed** 中启用。

## 4. 发布 npm（可选，推荐）

发布后其他人可以直接在 **Add plugin** 输入包名安装，Discover 的版本更新也更顺滑：

```powershell
npm publish
```

- 首次发布前确认包名 `dsh-tibetan-ui` 未被占用（本仓库检测时可用）
- 发布后重新生成索引时间戳，并提交：

```powershell
node scripts/make-index.mjs --stamp $(git log -1 --format=%ct)
git add docs/index.json
git commit -m "refresh index timestamp"
git push
```

## 5. 发布新版本

1. 修改 `package.json` 的 `version`（语义化版本）
2. `npm publish`
3. `node scripts/make-index.mjs --source git` 或默认 npm 源，提交并推送
4. Discover 中会出现 **Update available**

## 6. 可选：启用 GitHub Actions

`extras/workflows/` 里放着两个工作流示例（npm 发布、Pages 部署）。推送到 `.github/workflows/` 需要 token 带 **workflow** 权限，否则 GitHub 会拒绝包含这些文件的推送。启用 Pages 时用仓库设置或 API 即可，不必启用工作流；需要自动发布时，把文件复制到 `.github/workflows/`，并用带 workflow 权限的 token 推送。

## 7. 安全与信任

- 索引是第三方内容：只添加你信任的索引地址；安装后的插件以你的权限运行。
- 本插件只注册界面语言与字体样式，不联网、不写配置；代码全部在本仓库，欢迎审阅。

## 常见问题

**Q：Discover 里没有出现插件？**
A：确认索引 URL 返回 200 且是 JSON；`format` 为 `1`；插件版本号与 `package.json` 一致；必要时点 **Refresh** 或重新添加索引。

**Q：安装失败提示找不到包？**
A：若用 npm 源，需先 `npm publish`；若暂不发布 npm，把索引改为 Git 源：

```powershell
node scripts/make-index.mjs --source git
```

Git 源会固定到当前 commit，安装时从仓库拉取。

**Q：其他人安装后怎么切换藏文？**
A：设置 → 通用设置 → 语言 → 选择「བོད་ཡིག (Tibetan)」。
