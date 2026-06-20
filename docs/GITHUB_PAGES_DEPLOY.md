# GitHub Pages 部署指南

本文档面向学生,介绍如何把 **Pomodoro 番茄钟** 项目的渲染端(浏览器模式)部署到 **GitHub Pages**,获得一个公开可访问的 URL。整个过程不需要懂 Electron,只需要 Node.js、Git 和一个 GitHub 账号。

> 📖 **原理**: 项目自带"浏览器降级模式"——当检测不到 Electron 环境(`!window.api`)时,会自动用 `localStorage` 替代 `electron-store`,用 `fallbackTimer.js` 替代主进程的倒计时引擎。所以我们只需要把渲染端构建成静态文件,丢到 GitHub Pages 上,所有功能(计时、任务、统计、设置、声音、深色模式)都能跑。仅系统通知和托盘图标这两项 Electron 独有功能不可用。

---

## 1. 准备工作

### 1.1 安装软件

| 软件 | 版本 | 说明 |
|---|---|---|
| Node.js | ≥ 18 | https://nodejs.org/ |
| Git | ≥ 2.30 | https://git-scm.com/ |
| GitHub CLI(可选) | ≥ 2.0 | https://cli.github.com/ — 用它创建仓库和登录更方便;不装也行,用网页版 GitHub 也可以 |

安装完后,打开终端验证:

```bash
node -v    # 应该输出 v18.x 或更高
git --version
```

### 1.2 注册 GitHub 账号

如果还没有,到 https://github.com/ 注册一个(选免费 Free 套餐即可)。**记住你的用户名**,下面的命令会用到。

---

## 2. 创建 GitHub 仓库

### 方式 A:用 GitHub CLI(推荐,一行搞定)

```bash
# 登录 GitHub(会打开浏览器,按提示授权)
gh auth login

# 创建公开仓库并初始化
gh repo create pomodoro-timer --public --source=. --remote=origin --description "🍅 桌面番茄钟"
```

执行后:
- `--source=.` 表示在当前目录初始化 git
- `--remote=origin` 自动设置远程地址
- 仓库会出现在 https://github.com/<你的用户名>/pomodoro-timer

### 方式 B:纯网页操作

1. 打开 https://github.com/new
2. **Repository name** 填 `pomodoro-timer`
3. 选择 **Public**
4. **不要**勾选 "Add a README" / ".gitignore" / "license"(我们要手动推)
5. 点 **Create repository**
6. 按页面提示,回到本地项目目录运行:

```bash
cd /path/to/前端框架应用开发
git init
git add .
git commit -m "feat: initial commit"
git branch -M main
git remote add origin https://github.com/<你的用户名>/pomodoro-timer.git
git push -u origin main
```

> ⚠️ 第一次 push 会弹出 GitHub 登录框,按提示输入用户名和 Personal Access Token(不是密码)。

### 2.1 推送代码到 main 分支

如果你用的是方式 A,代码已经在 main 了。方式 B 需要上面最后一行 `git push`。

---

## 3. 构建静态站点

在项目根目录执行:

```bash
npm install      # 第一次需要安装依赖
npm run build:web
```

成功后会产生 `dist/` 目录,里面是打包好的 HTML/CSS/JS:

```
dist/
├── index.html              # 入口 HTML
├── assets/
│   ├── index-xxxxxx.css    # Tailwind 编译后的样式
│   └── index-xxxxxx.js     # 整个 React 应用打成一个 bundle
└── (其他资源)
```

> 💡 `npm run build:web` 只构建渲染端;`npm run build` 还会调用 electron-builder 打 Windows 安装包,会下载 100+ MB 的 Electron 二进制,**部署到 GitHub Pages 不需要这一步**。

---

## 4. 推送到 gh-pages 分支

GitHub Pages 默认从 `gh-pages` 分支读取静态文件,所以我们要建一个**只包含 `dist/` 内容**的分支。

### 4.1 在临时目录准备 gh-pages 内容

```bash
# 防止 Jekyll 重写 URL(可选但推荐)
touch dist/.nojekyll

# 复制 dist 到临时目录
mkdir -p /tmp/gh-pages-deploy
cp -r dist/. /tmp/gh-pages-deploy/
```

> Windows PowerShell 用户把 `/tmp/gh-pages-deploy` 换成 `%TEMP%\gh-pages-deploy`。

### 4.2 初始化并推送 gh-pages 分支

```bash
cd /tmp/gh-pages-deploy

git init -b gh-pages
git config user.name "<你的 GitHub 用户名>"
git config user.email "<你的邮箱,可以用 noreply>"
git add .
git commit -m "deploy: GitHub Pages build"
git remote add origin https://github.com/<你的用户名>/pomodoro-timer.git
git push -u origin gh-pages --force
```

> ⚠️ `--force` 是因为 GitHub Pages 站点经常需要全量覆盖;只在 gh-pages 分支使用,不会影响 main。
>
> ⚠️ **不要**把 `dist/` 提交到 main 分支,只放在 gh-pages。

---

## 5. 启用 GitHub Pages

### 方式 A:用 gh CLI(快)

```bash
gh api -X POST repos/<你的用户名>/pomodoro-timer/pages \
  -f "source[branch]=gh-pages" \
  -f "source[path]=/"
```

如果已经启用过,会报 `409 Conflict`,没关系——说明已经开过了。

### 方式 B:网页设置

1. 打开 https://github.com/<你的用户名>/pomodoro-timer/settings/pages
2. **Source** 选 **Deploy from a branch**
3. **Branch** 选 `gh-pages`,目录保持 `/`(root)
4. 点 **Save**
5. 等 1–2 分钟,页面会刷新,顶部出现一行绿色横幅:
   > ✅ Your site is live at `https://<你的用户名>.github.io/pomodoro-timer/`

---

## 6. 访问你的站点

打开浏览器访问:

```
https://<你的用户名>.github.io/pomodoro-timer/
```

例如用户名为 `zhangsan`,URL 就是:

```
https://zhangsan.github.io/pomodoro-timer/
```

### 自测清单

- [ ] 页面打开后看到 `25:00` 倒计时
- [ ] 点击 ▶ Start,数字开始倒数
- [ ] 添加一个任务,设为当前任务
- [ ] 切换深色模式(右上角或设置页),整窗变黑
- [ ] 刷新页面,设置/任务都还在(走 localStorage 持久化)
- [ ] 等待一整个番茄钟结束,会听到"叮"的提示音(WebAudio 合成)

---

## 7. 常见问题

### Q:页面打开是 404?

A: 检查三件事:
1. `gh-pages` 分支是否真的推上去了?去 https://github.com/<用户名>/pomodoro-timer/branches 确认。
2. Pages 设置里的 Branch 是不是选了 `gh-pages`?
3. 等 1–2 分钟,GitHub 还在构建。

### Q:页面打开了但样式/JS 没加载?

A: 浏览器 F12 打开控制台,看 Network。如果 `index.html` 里的资源路径是绝对路径(以 `/` 开头),说明 `vite.config.js` 的 `base` 没设对。本项目默认 `base: './'`,会用相对路径,不需要改。

### Q:刷新页面后数据丢了?

A: 浏览器模式下数据存在 `localStorage`。如果你用了无痕模式或清除了浏览器数据,会丢。GitHub Pages 本身不提供后端,纯前端项目都是这个限制。

### Q:能加上自定义域名吗?

A: 可以。在 Pages 设置页的 **Custom domain** 填你的域名(如 `pomodoro.example.com`),然后去你的域名服务商加一条 CNAME 记录指向 `<用户名>.github.io`。等 HTTPS 证书自动签发后生效。

### Q:能部署到 Vercel / Netlify / Cloudflare Pages 吗?

A: 可以,流程比 GitHub Pages 还简单。Vercel/Netlify 都会自动识别 Vite 项目,直接连 GitHub 仓库就能持续部署。本文档聚焦 GitHub Pages 因为它是 GitHub 自带、零成本。

---

## 8. 修改后重新部署

每改一次代码,要重新走一遍 §3 + §4:

```bash
# 在项目根目录
npm run build:web
touch dist/.nojekyll
rm -rf /tmp/gh-pages-deploy/*
cp -r dist/. /tmp/gh-pages-deploy/

cd /tmp/gh-pages-deploy
git add .
git commit -m "deploy: <写一句这次改了什么>"
git push origin gh-pages --force
```

1–2 分钟后刷新 `https://<用户名>.github.io/pomodoro-timer/` 就是新版本。

---

## 9. 进阶:用 GitHub Actions 自动部署

如果不想每次手动跑上面的命令,可以在仓库加一个 workflow,每次 push 到 main 就自动部署到 gh-pages。

在项目根目录创建 `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build:web
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

提交后,以后每次 `git push` 到 main,GitHub Actions 会自动构建并部署。

---

## 10. 检查清单(交作业前自测)

- [ ] 仓库是 Public
- [ ] `main` 分支有完整源码
- [ ] `gh-pages` 分支有 `dist/` 产物
- [ ] Pages 设置里 Source = `gh-pages` / `/`
- [ ] 公开 URL 能打开,看到番茄钟 UI
- [ ] 倒计时能正常跑
- [ ] README.md 里如果有部署说明,链接指向你自己的 URL

---

## 附录:命令对照表

| 步骤 | 命令 |
|---|---|
| 安装依赖 | `npm install` |
| 构建静态站 | `npm run build:web` |
| 本地预览 | `npm run preview`(默认 http://localhost:4173) |
| 创建仓库 | `gh repo create pomodoro-timer --public --source=. --remote=origin` |
| 推送 main | `git push -u origin main` |
| 推送 gh-pages | `git push origin gh-pages --force` |
| 启用 Pages | `gh api -X POST repos/<user>/pomodoro-timer/pages -f "source[branch]=gh-pages" -f "source[path]=/"` |
| 查看 Pages 状态 | `gh api repos/<user>/pomodoro-timer/pages` |

---

🎉 完成后,把部署好的 URL 分享给同学或写到 README 里吧!