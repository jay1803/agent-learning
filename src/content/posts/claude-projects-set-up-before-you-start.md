---
title: "Claude Projects: How to set up a Project before you start working"
date: "2026-12-01T22:39:16Z"
category: "agents"
description: "Daniel San 的设置指南：Claude Projects 是与一个协调 agent 的持续对话，它把工作拆成并行运行的线程、为每个线程写任务简报并跟踪结果。文章讲开工前该检查的设置：新建项目与协调器开关、上下文（GitHub 仓库等）与连接失败的处理、初始设置、各项 Project 设置，以及日常使用习惯（如每个 PR 开一个线程）。已按 2026-11-30 的新界面更新。"
source: "https://x.com/dani_avila7/status/2104356640749187329"
author: "Daniel San"
---

**Claude Projects 的配置重点，是在第一次派工前备齐上下文、运行环境和连接器，让协调代理能把工作拆成可独立执行的任务**。 一个 Project 以一条持续进行的主对话为中心，协调代理接收工作、拆分任务、为各线程写工作简报，并跟踪返回的结果。每个线程在自己的会话中运行，可以并行执行。指南于 2026 年 11 月 30 日更新，步骤和截图对应改版后的项目设置与侧栏。

获得访问权限后，从左侧栏进入 **Projects**，点击 **New project**，填写项目名称，并简要回答 **What do you want to work on**?。保留默认开启的 **Project coordinator (Beta)**，这样 Claude 才能把工作拆成并行线程，让它们在后台继续执行。指南后续配置均以开启此功能为前提。

**Context** 可以添加 GitHub 仓库、文件、文件夹和 Google Drive 文件夹。材料应覆盖项目现状和未来方向，Claude 会按任务选择打开哪些来源。优先提供确实相关、整理过且格式清楚的材料，避免整批上传装有数百份电子表格、PDF 或 Markdown 文件的文件夹。仓库只需添加几乎每项任务都会用到的 1 到 2 个，其余写进项目指令，线程需要时可以再克隆。

如果添加 GitHub 仓库时出错，可以重新连接账号。项目线程要使用某个仓库，该仓库就需要安装 **Claude GitHub App**，旧连接也可能缺少线程所需的新权限。[重新连接 GitHub](https://claude.ai/customize/connectors/integration-github)

首次创建项目后，Claude 会自动运行初始化，可能花几分钟。它可能先以不改动仓库的方式查看内容，再建议添加哪些仓库、创建哪些定时任务、启动哪些线程。按作者撰文时的说明，初始化所用 token 的前 25 美元费用由 Anthropic 承担。

点击项目名称旁的齿轮，进入包含 **General、Memory、Environment、Usage、Advanced** 的五个设置区。在 **General** 可以修改名称、图标和颜色，项目图标会显示在 Claude Desktop 的侧栏。**What do you want to work on**? 原名 **Goal**，最多可填 8,000 个字符。作者把这段说明分成三部分，先介绍项目及其相关指标，再写项目要解决的问题，最后说明项目有哪些功能。

模型设置中，**Coordinator model** 用于项目主对话，只需选模型。**Threads model** 用于实际执行，还可以单独设置推理强度。把每个线程都设为高强度，套餐额度消耗得最快。作者用 **Mythos 5.2** 做协调代理，线程用 **Opus 5.5**，推理强度设为中等。较简单的项目可以用 **Opus 5.5** 协调、**Sonnet 5** 执行。根据项目复杂度和模型的单 token 成本定期调整组合，单项任务需要换模型时，可以直接在主对话里提出。如果 **Continue threads automatically when usage limits reset** 处于关闭状态，作者建议打开，让线程在用量限额重置后自动继续。

在 **Memory** 设置 **Project instructions**。它相当于项目级的 **CLAUDE.md**，最多 16,000 个字符，协调代理和每个新线程都会收到。线程克隆仓库时会读取仓库自己的 `CLAUDE.md`，项目指令可以把篇幅留给跨来源的说明。先交代项目是什么、有哪些资料类型，再逐项写明仓库、文件夹、文件或 Google Drive 资料的用途和位置，标明前端、后端和主仓库，以及各仓库对应的本地或 Drive 文件夹。接着指定各来源的具体规则放在哪里，例如 `CLAUDE.md`、`README` 或 Google Drive 文档，并说明冲突时以谁为准。最后写清各来源如何衔接、各自应存放什么、所有任务都必须遵守哪些约束，以及开工时如何判断任务归哪个来源、应先读什么。

Claude 工作时还会自行写入 **Auto Memory**。索引 `MEMORY.md` 位于 **Read every thread**，每个新线程启动时都会读取。索引过长会被标为 **Over limit**，超出限制的部分不会传给线程。可以点击任意记忆文件检查内容，定期清理已经过时的项目状态，也可以在底部输入框直接留言，例如「记住，发布安排在每周二」，让 Claude 写入记忆。

进入 **Environment** 后，创建项目时添加的仓库会列在 **Repositories in every thread** 下。每个新线程会重新克隆这些仓库，从最新的默认分支创建工作分支。在 **Cloud environment** 选择线程的运行环境，同一环境也可供其他 Claude Code 云会话、定时任务和 Claude Tag 使用。界面通常已选中默认环境，点 **Edit** 检查配置，并给它起一个能识别用途的名字。**Your computer** 允许线程通过 Claude Desktop 在本机工作，可选择是否使用 Git worktree。**Folders Claude can use without asking** 列出线程可以直接打开的本地目录。

网络访问建议保留默认的 **Trusted**，会话只能连接 Anthropic 白名单中的域名，包括软件包注册表、GitHub 和云服务 SDK 所需的域名。线程需要访问内部 API 或其他域名时，选 **Custom** 添加所需域名，把额外访问权限限在实际需要的主机上。

**Environment variables** 以明文载入该环境的每个会话，Claude、它运行的命令和使用该环境的人都能读取，适合存放区域、项目 ID、功能开关和服务 URL。**Network secrets** 原名 **API credentials**，保存密钥时需指定适用的主机。发往这些主机的请求离开会话后，Anthropic 的代理才附加密钥，因此 Claude、它运行的命令和会话环境变量都接触不到密钥。作者用这种方式给 Google Vertex AI、Higgsfield、Claude Managed Agents 和 OpenAI 等服务配置密钥，线程可以直接调用，用户也无须把密钥贴进聊天。

还可以添加最大 **64 KB** 的 Bash 启动脚本，用来安装依赖包或启动内部服务。脚本在新会话启动时、Claude Code 启动前执行，省去线程自行准备环境所花的 token。脚本产出的文件会被缓存，加快后续会话启动。正在运行的进程不会被缓存，数据库之类的服务仍需在每个会话中启动。完成后保存环境。

**Connectors** 和 **Plugins** 都在账号层面管理。连接器为项目中的各线程提供可调用的 MCP 服务器，每个账号连接一次即可。开工前检查所需连接器是否连通，调用未连接的 MCP 服务器会消耗 token，也会给会话增加无关信息。插件在 Claude 左侧栏有独立入口，线程需要的插件和插件市场都从那里添加。[连接器设置](https://claude.ai/customize/connectors)

**Usage** 把产出和消耗放在同一页。**Activity** 统计已完成的线程、拉取请求、代码变更、产物和文件。token 总量细分为输入、输出、缓存写入和缓存读取。**Recurring** 表逐项显示定时任务的 token 消耗及占比，可以单独暂停某项任务。页面还按 token 消耗给线程排序，便于定期检查哪些任务或线程有压缩用量的空间。

**Advanced** 提供三个操作。**Pause project** 会让 Claude 停止处理该项目，直到用户恢复，可用于节省额度。主对话无响应时，可以尝试 **Restart Claude**。通过 **Debug access** 粘贴另一个项目的链接，可让那个项目里的 Claude 临时以只读方式查看本项目的聊天和线程，默认期限为 7 天。

开始派工时，每次在主对话里交给协调代理一项完整工作。例如，把一个 Linear 工单交给它，请它处理并在有疑问时提出来。协调代理据此为线程写清任务范围和要求，线程结合项目配置与工作简报开工。

主对话旁的侧栏默认有两个标签页。**Threads** 按状态分组显示全部线程，顶部一行展示最新产物。**Context** 原名 **Library**，收录项目指令、项目记忆、添加的文件和文件夹，以及线程生成的全部文件。报告、分析结果和文稿也在这里查看。点击 **+** 可添加 **Scheduled tasks** 或 **Custom view**，其中 **Scheduled tasks** 原名 **Routines**。例如，可以请协调代理每周生成一份依赖报告，定时任务会按计划在项目内启动线程执行。

- **Ready for review（待审查**）表示线程的拉取请求已打开，正在等待审查。
- **Waiting on you（等待你处理**）表示线程需要你的回复或批准，也可能表示执行失败。
- **Working（运行中**）表示线程仍在执行。
- **Landing（正在合入**）表示拉取请求已获批准或正在排队等待合并。
- **Idle（空闲**）表示线程已完成，且没有待处理事项。
- **Reminder set（已设提醒**）表示线程暂时搁置，到所选天数后会发出提醒。
- **Resolved（已解决**）可以由用户手动标记，也可以由 Claude 在用户完成最后一步后标记，例如合并拉取请求。线程闲置满一周也会自动进入此状态。

独立的 **Pull requests** 标签页已取消，拉取请求直接显示在线程卡片上，卡片会标明它是打开、草稿还是已合并。一个线程可以关联多个拉取请求，作者仍建议每个拉取请求单开一个线程，即使它们属于同一项任务，这样更容易追溯每项已合并变更的决策依据。所有项目合计每天最多创建 200 个新线程，作者自己的用量远低于上限。
