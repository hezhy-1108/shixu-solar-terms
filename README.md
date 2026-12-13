# 时序 · 二十四节气实践图志

**时序是一款面向中小学劳动教育的网页应用。** 教师可以围绕节气设计一堂劳动课，学生能从选活动、动手观察一直做到提交报告，再根据老师的反馈改进。

[本地运行](#本地运行) · [项目脉络](#项目脉络) · [项目框架](#项目框架) · [人员分工](#人员分工) · [第一周任务](#第一周自学与实践) · [协作指南](CONTRIBUTING.md)

## 本地运行

**劳动教育版默认使用 [http://127.0.0.1:3000/](http://127.0.0.1:3000/)。** 每个人打开的都是自己电脑上的项目。端口号不能用来判断版本。看到校园菜园插画和「看四季流转，学田间劳作。」就说明打开了劳动教育版首页。

先安装 Node.js LTS（18 或更高版本）。项目使用 Node.js 内置模块，无需运行 `npm install`。以下两种启动方式任选一种。

### Windows 用户用 GitHub Desktop 启动

1. 首次下载时，在仓库首页点 **Code → Open with GitHub Desktop → Clone**。已经克隆过的同学直接打开本地仓库。
2. 在 GitHub Desktop 点 **Repository → Show in Explorer**，双击文件夹里的「启动.cmd」，等待浏览器自动打开。请勿直接打开 `public` 里的 HTML 文件。
3. 使用期间保持启动窗口开启。结束时在窗口里按 `Ctrl+C`。

### 用命令行启动

安装 Git 后，首次下载时逐行执行以下命令。已有项目的同学在项目根目录打开新终端，只执行最后一行。

```sh
git clone https://github.com/hezhy-1108/shixu-solar-terms.git
cd shixu-solar-terms
node server.js
```

打开 [时序首页](http://127.0.0.1:3000/)，保持终端开启。按 `Ctrl+C` 可停止服务。

- **只想体验**可以选择 **Code → Download ZIP**，完整解压后启动。参与开发建议用 Git 或 GitHub Desktop 克隆，方便拉取更新和创建分支。
- **没有模型密钥**也可以使用课程、劳动工坊和课堂。进入 AI 问答后选择「站内课程与种植方案」即可。

<details>
<summary>端口被占用，或打开的是旧版怎么办？</summary>

如果首页写着「沿四季认识节气，走进田间，也走进日常。」，说明你打开了旧版首页。

1. 在运行旧项目的终端按 `Ctrl+C` 停止服务。
2. 从 GitHub Desktop 打开 `shixu-solar-terms` 的项目文件夹，确认 `public/home.html` 中有「看四季流转，学田间劳作。」。如果没有，先核对仓库和分支，拉取最新代码。
3. 在这个文件夹双击「启动.cmd」，打开 [默认首页](http://127.0.0.1:3000/)，按 `Ctrl+F5` 刷新。

**如果 3000 已被占用且需要保留原服务**，可以在新版项目根目录打开 PowerShell，临时改用空闲端口，例如 3001。

```powershell
$env:PORT = '3001'
node server.js
```

看到终端提示启动成功后，再打开 [备用地址](http://127.0.0.1:3001/)。这个设置只对当前 PowerShell 窗口生效。双击「启动.cmd」仍使用 3000。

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

| 成员 | 组别 | 主要职责 | 建议分支 |
| --- | --- | --- | --- |
| 何茹雪 | 前端 1 | 首页、导航、课程阅读、登录页面 | `feat/home-reading` |
| 张健永 | 前端 2 | 工坊、成果册、课堂界面 | `feat/practice-classroom` |
| 姚迪 | 前端 3 | 种植、3D 菜园、候芽界面 | `feat/garden-ui` |
| 黄妙如 | 后端 1 · 组长 | 启动、登录、服务入口、整合版本 | `feat/auth-startup` |
| 张振宇 | 后端 2 | 作品保存、班级、报告、评阅权限 | `feat/classroom-data` |
| 孙嘉妍 | 后端 3 | 种植规则、气候、问答 | `feat/planting-ai` |

前后端按功能对接。何茹雪和黄妙如负责入口与登录，张健永和张振宇负责课堂，姚迪和孙嘉妍负责种植与问答。

### 第一周自学与实践

1. 把项目下载到自己的电脑上，成功运行并体验自己负责的功能。
2. 学习相关基础技术，读懂自己负责的模块中一项主要功能的代码，能用自己的话说明它是怎么运行的。

**选做**：有余力的同学可以在个人分支上尝试小改动。本周不要求修改或提交代码。

### 有实际改动时如何提交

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
