# 时序 · 二十四节气实践图志

**时序是一款面向中小学劳动教育的网页应用。** 教师可以围绕节气设计一堂劳动课，学生能从选活动、动手观察一直做到提交报告，再根据老师的反馈改进。

[本地运行](#本地运行) · [项目脉络](#项目脉络) · [项目框架](#项目框架) · [人员分工](#人员分工) · [协作指南](CONTRIBUTING.md)

## 本地运行

当前阶段以电脑浏览器为主。准备好 Git 和 Node.js LTS（18 或更高版本），在终端逐行执行下面的命令。

```sh
git clone https://github.com/hezhy-1108/shixu-solar-terms.git
cd shixu-solar-terms
node server.js
```

打开 [时序首页](http://127.0.0.1:3000/)，保持终端开启。按 `Ctrl+C` 可停止服务。项目使用 Node.js 内置模块，无需运行 `npm install`。

- **Windows 用户**也可以在克隆后双击根目录的「启动.cmd」，它会启动服务并打开浏览器。
- **只想体验**可以选择 **Code → Download ZIP**，完整解压后启动。参与开发建议用 Git 或 GitHub Desktop 克隆，方便拉取更新和创建分支。
- **没有模型密钥**也可以使用课程、劳动工坊和课堂。进入 AI 问答后选择「站内课程与种植方案」即可。

<details>
<summary>端口被占用，或打开的是旧版怎么办？</summary>

请检查是否已有旧版服务运行。可以在原终端按 Ctrl+C 停止旧版，也可以在新版项目目录用 PowerShell 指定其他端口。

```powershell
$env:PORT = '3001'
node server.js
```

这时打开 [http://127.0.0.1:3001/](http://127.0.0.1:3001/)。双击启动脚本仍使用默认的 3000 端口。

</details>

## 项目脉络

学生读完一个节气故事，接下来能亲手做什么？做完之后，教师如何看见学生的观察和思考？时序围绕这两个问题组织学习内容。

| 学习环节 | 进入哪个板块 | 可以做什么 |
| --- | --- | --- |
| 学知识 | 节气图志 | 按节气看农事、起居、民俗和传统故事，查出处、看短片 |
| 做实践 | 劳动工坊 | 从 9 个活动中按学段和场地选任务，查看材料、步骤和评价要求 |
| 留证据 | 劳动成果册 | 回看工坊作品、个人手记、作物成长记录和课堂反馈 |
| 交作业、获反馈 | 劳动课堂 | 教师建班、发任务和点评，学生入班、交报告和修改重交 |

种植活动还可以配合 **地方种植、3D 菜园和种植问题排查** 使用。候芽 AI 问答帮助查找资料、理解知识点。3D 菜园的读数用于模拟练习。

### 用「一粒豆的三天」体验一堂课

1. **教师布置**　创建班级，在劳动工坊选「一粒豆的三天」，确定节气和学段，把活动带入任务草稿，确认后发布。
2. **学生观察**　凭加入码入班，打开任务配套的工坊活动。每天在同一时间观察豆子，记录有几粒冒出了白根。
3. **学生提交**　写下做法、发现和下一步，保存到成果册。回到课堂任务，导入同一活动、同一节气、同一学段的作品，核对后点击提交。
4. **教师评阅**　查看报告中的过程、证据与反思。比如发现学生只写了“长得很好”，可以请他补充每天发芽的数量，再重新提交。

**存入成果册后还要在课堂提交，老师才能看到这份报告。** 本地演示时可以使用标明为示例的观察数据。

每台电脑运行的是独立副本，账号和班级不会自动同步。首次使用请在本机注册。演示师生互动时，在同一台电脑用普通窗口和无痕窗口访问同一个地址，分别登录教师和学生账号。

## 项目框架

前端用原生 HTML、CSS 和 JavaScript 编写，后端由 Node.js 提供网页与接口。前后端随同一条启动命令一起运行。课程内容随源码分发，使用过程中产生的个人记录保存在本机。

```mermaid
flowchart LR
    A["浏览器页面 · public"] -->|请求| B["服务入口 · server.js"]
    B --> C["登录与会话 · accounts.js"]
    B --> D["工坊与课堂 · projects.js / workspaces.js"]
    B --> E["课程、种植和问答"]
    C --> F[("本机 JSON 数据")]
    D --> F
    B -->|实践手记| F
    E --> G["站内课程与规则"]
    E -->|按需使用| H["天气、搜索和模型服务"]
```

以学生点击「存入劳动成果册」为例，[studio.js](public/studio.js) 把填好的内容发到 `POST /api/practice`。[server.js](server.js) 确认登录身份后交给 [workspaces.js](workspaces.js)，后者检查活动、学段和必填项，把作品按账号保存到本机。保存成功后页面会提示下一步。

### 改功能时先看哪些文件

| 要改的内容 | 页面与交互 | 数据与处理逻辑 |
| --- | --- | --- |
| 首页、导航、节气课程 | [home.js](public/home.js)、[session-menu.js](public/session-menu.js)、[learn.js](public/learn.js) | [lessons.json](lessons.json)、[culture.js](culture.js)、[culture-index.js](culture-index.js) |
| 工坊、成果册 | [studio.html](public/studio.html)、[studio.js](public/studio.js) | [projects.js](projects.js)、[workspaces.js](workspaces.js) |
| 课堂、报告、反馈 | [workspace.js](public/workspace.js) | [workspaces.js](workspaces.js)、[classroom-plan.js](classroom-plan.js) |
| 种植方案、模拟菜园 | [app.js](public/app.js)、[simulator.js](public/simulator.js) | [field-plan.js](field-plan.js)、[field-climate.js](field-climate.js) |
| 候芽问答 | [guide.js](public/guide.js)、[houya.js](public/houya.js) | [assistant.js](assistant.js)、[qwen.js](qwen.js)、[web-answer.js](web-answer.js) |
| 启动、登录、账号 | [login.html](public/login.html)、[account.js](public/account.js) | [launch.js](launch.js)、[server.js](server.js)、[accounts.js](accounts.js) |

## 人员分工

团队共 6 人，前端、后端各 3 人。**黄妙如**负责全组协调和版本合并。**何茹雪**带张健永、姚迪熟悉前端，**张振宇**带孙嘉妍熟悉后端。

| 成员 | 组别 | 主要职责 | 第一周先完成 | 建议分支 |
| --- | --- | --- | --- | --- |
| 何茹雪 | 前端 1 | 首页、导航、课程阅读、登录页面 | 从首页进入课程再返回，改进一处不清楚的入口 | `feat/home-reading` |
| 张健永 | 前端 2 | 工坊、成果册、课堂界面 | 检查作品导入流程，让学生分清保存与提交 | `feat/practice-classroom` |
| 姚迪 | 前端 3 | 种植、3D 菜园、候芽界面 | 模拟一次异常，检查读数能否带入救苗活动 | `feat/garden-ui` |
| 黄妙如 | 后端 1 · 组长 | 启动、登录、服务入口、整合版本 | 组织大家从干净副本启动，核对登录和退出 | `feat/auth-startup` |
| 张振宇 | 后端 2 | 作品保存、班级、报告、评阅权限 | 验证作品隔离、学生提交、教师退回和重交 | `feat/classroom-data` |
| 孙嘉妍 | 后端 3 | 种植规则、气候、问答 | 用同一作物比较联网和断网时的结果与提示 | `feat/planting-ai` |

前后端按功能对接。何茹雪与黄妙如检查入口和登录，张健永与张振宇检查课堂流程，姚迪与孙嘉妍检查种植和问答。修改共用的 `public/workspace.js` 时，张健永与姚迪先约好各自修改的部分。

### 如何提交自己的改动

先从最新的 `main` 创建任务分支。下面以何茹雪的分支为例，其他人把最后一行换成表中自己的分支名。每个新分支只需创建一次。

```sh
git switch main
git pull --ff-only origin main
git switch -c feat/home-reading
```

本地修改并验证后，把分支推送到 GitHub，向 `main` 发起 Pull Request（合并请求）。写清改了什么、如何验证，附上界面截图或检查记录。对接伙伴复核后，由组长协调合并。详细操作见 [团队协作指南](CONTRIBUTING.md)。

## 本地数据与可选服务

- `accounts.json`、`observations.json`、`workspaces.json` 分别保存账号、手记和课堂等数据。迁移时先停服，一起备份已生成的文件。不要提交个人数据、密钥或日志。
- 千问模式使用北京地域的 Qwen-Plus。Windows 用户可双击「配置千问.cmd」加密保存个人密钥，也可在服务端设置 `DASHSCOPE_API_KEY`。该模式会发送本次问题、上一问和所选节气，费用由配置密钥的账号承担。
- 联网搜索、天气和可选云端照片分析需要网络。各服务配置见 [功能与配置参考](docs/FEATURES.md)。如需让不同电脑访问同一套班级数据，请阅读 [服务器部署说明](deploy/README.md)。
