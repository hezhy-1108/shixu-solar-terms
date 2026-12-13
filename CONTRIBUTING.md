# 团队协作指南

先按 README 克隆并运行项目。只有浏览权限时，可以先联系组长邀请你的 GitHub 账号为协作者并接受邀请，或从自己的 Fork 提交 Pull Request。岗位与成员的对应关系见 [README 人员分工](README.md#人员分工)。

| 岗位 | 建议分支名 | 主要改动范围 |
|---|---|---|
| 前端 1 | feat/home-reading | 首页、课程、账号界面 |
| 前端 2 | feat/practice-classroom | 工坊、成果册、课堂页面 |
| 前端 3 | feat/garden-ui | 菜园、排查和候芽界面 |
| 后端 1 | feat/auth-startup | 启动、登录、服务入口 |
| 后端 2 | feat/classroom-data | 作品、班级与报告保存 |
| 后端 3 | feat/planting-ai | 种植规则、天气和问答 |

## 第一次创建自己的分支

以下以前端 1 为例。其他人把 feat/home-reading 换成自己的分支名。每个任务只创建一次。启动项目的终端正在运行时，可在项目目录再打开一个终端。

```sh
git switch main
git pull --ff-only origin main
git switch -c feat/home-reading
```

修改并在浏览器中测试。前端附修改前后截图，后端写出操作和结果。下面是只提交首页脚本的例子，按实际改动替换文件名和说明。

```sh
git status --short
git add public/home.js
git diff --cached --stat
git commit -m "优化首页课程入口"
git push -u origin HEAD
```

在 GitHub 点 Compare & pull request，以 main 为目标，填写改动、检查步骤和未解决事项。请对接伙伴复核，组长协调合并。后续在同一分支继续提交可直接 git push。合并后回到 main 拉取更新，再为下一项任务建新分支。

## 也可以用 GitHub Desktop

File → Clone repository → URL 输入仓库地址。选 main，点 Fetch origin，有更新时点 Pull origin。再从 Current branch → New branch 创建个人分支。修改后在 Changes 只勾选自己负责的文件，填写说明并提交到当前分支，再点 Publish branch 和 Create Pull Request。

## 合作约定

公共文件先商量改动范围。server.js 由后端 1 协调，workspaces.js 由后端 2 协调，public/workspace.js 的课堂和菜园两部分由前端 2、3 提前划分。main 保留可运行版本。不要提交本机账号、手记、课堂记录、密钥、日志或含私人信息的截图。
