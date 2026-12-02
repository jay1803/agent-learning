---
title: "A Visual Guide to Agent Harnesses"
date: "2026-12-02T02:00:12Z"
category: "agents"
description: "Maarten Grootendorst 用图解对比四个开源 agent harness——Pi、OpenCode、Hermes 和 OpenClaw：同一个 LLM 放进不同 harness 会变成完全不同的 agent。文章逐层拆解它们在 agent 循环、工具、上下文与记忆等方面的设计取舍，帮助读者选择或自己设计 harness。"
source: "https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-agent-harnesses"
author: "Maarten Grootendorst"
---

同一个大语言模型装进不同的运行框架，会成为能力不同的智能体，因为框架决定了模型能看到什么、能采取什么行动，以及哪些信息能留到下一次调用。Maarten Grootendorst 阅读了五套框架的源代码，用 30 多张自制图解比较它们的主要语言、代码规模、首轮词元开销和用途。为让比较有明确的版本基准，他固定了《An Illustrated Guide to AI Agents》中的教学实现 TinyAgent `v0.1.1`，以及 pi `v1.2.0`、OpenCode `v2.0.29`、Hermes `0e427d7` 和 OpenClaw `v2026.10.3`。

![五套框架的版本、语言、代码规模、首轮词元与定位](/images/a-visual-guide-to-agent-harnesses/02.png)
*图：五套框架的版本、语言、代码规模、首轮词元与定位（图源：原文）*

模型权重承担推理，模型每次调用接收并生成词元，所需的历史由输入提供。**运行框架（agent harness**）在模型周围构造提示、执行工具、保存会话并落实防护规则。记忆把过去发生的事带回模型的输入，工具把模型生成的调用变成对外部环境的操作。更强的模型会改变智能体的表现，框架设计带来的影响可能同样大，甚至更大。

![推理模型与外围运行框架的职责边界](/images/a-visual-guide-to-agent-harnesses/04.png)
*图：推理模型与外围运行框架的职责边界（图源：原文）*

按实际比例绘制的代码面积图分别计算核心框架与包含插件、扩展的完整代码库。生产级框架要处理防护规则、跨会话状态和更复杂的记忆系统，Pi 和 OpenCode 的代码规模大致相近，OpenClaw 在比较中最大。Pi、OpenCode、Hermes 和 OpenClaw 都有能读取、编辑和执行代码的编程核心，Hermes 和 OpenClaw 还在其上加入个人助理层，支持 Slack 等聊天应用、个人记忆和定时唤醒。

![按面积比例比较核心框架与完整代码库的行数](/images/a-visual-guide-to-agent-harnesses/05.png)
*图：按面积比例比较核心框架与完整代码库的行数（图源：原文）*

TinyAgent 用大约 600 行 Python 从零实现，把本地 Gemma 4 接入智能体循环，省去了服务器和聊天连接器。图中有 6 个与书中章节对应的 Python 模块，其中 `LLM()` 封装模型调用，`Memory()` 保存后续调用需要的消息，`Tools()` 提供并执行工具。教学实现还涵盖推理、规划和子智能体。

这五套框架都沿用 2022 年提出的 **ReAct** 式循环。模型先推理下一步该做什么，再输出工具调用，由框架执行。框架把执行结果作为观察写入记忆，供模型下一轮使用。现代推理模型可以用特定词元表示推理、工具调用和停止，收集到足够信息后就结束循环并给出回答。TinyAgent 不足 20 行 Python 的 `_step()` 实现了这个过程。它先把记忆中的消息和工具定义交给模型，记下模型回复及其工具调用，再用 `is_done()` 判断是否直接返回回复。需要继续时，`execute()` 执行工具，`observation()` 将结果转换成观察消息，随后写回记忆。

![TinyAgent 的五步运行循环及各步产生的数据](/images/a-visual-guide-to-agent-harnesses/09.png)
*图：TinyAgent 的五步运行循环及各步产生的数据（图源：原文）*

```
def _step(self) -> str | None:
    response = self.llm.generate(
        self.memory.get_messages(), tools=self.tools.schemas
    )
    self.memory.add(
        "assistant", response.content, tool_call=response.tool_call
    )
    if self.tools.is_done(response):
        return response.content

    result = self.tools.execute(response)
    role, observation = self.tools.observation(result)
    self.memory.add(role, observation)
    return None
```

Pi 的设计理念是“Pi 是一个最小、可扩展、可以按自己的需要改造的智能体运行框架”。这个略多于 10 万行代码的框架直接在终端运行，无需服务器，默认有四个工具。`read` 读取文件，`write` 写入文件，`edit` 局部修改文件，`bash` 执行命令。随着阅读、检索和编写代码逐渐填满上下文，Pi 会调用模型将较早的对话压缩成摘要。文中的示例在达到 184k 词元时触发压缩，原样保留最近 20k 词元，让模型继续使用最新的操作细节。图中第 1 至 38 轮被压成摘要，第 39 和第 40 轮逐字保留。

上下文压缩处理的是模型接下来读到的内容，会话保存则决定了用户以后能回到哪里。TinyAgent 把消息存进内存里的 Python 列表，关闭终端后会话随之消失。Pi 把每轮记录追加到 `session.jsonl`，通过 `id` 和 `parent` 指针形成会话树，可以像 Git 一样回到较早的节点并从那里开出新分支。

![TinyAgent 的内存消息列表与 Pi 的 JSONL 会话树](/images/a-visual-guide-to-agent-harnesses/12.png)
*图：TinyAgent 的内存消息列表与 Pi 的 JSONL 会话树（图源：原文）*

Pi 也缩小了局部改动和工具输出的开销。修改一个 600 行文件中的一行时，TinyAgent 的写入工具要重写整个文件，Pi 的 `edit` 只需修改那一行。图中的 `pytest` 产生 15,000 行输出，Pi 把完整日志保存到本地，例如 `pytest.log`，只把末尾 2,000 行和路径交给模型。测试失败通常出现在末尾，模型可以先看错误，再按需检索完整日志。`edit` 由模型显式调用，日志截断则由框架在结果进入上下文前完成。上下文压缩、局部编辑和输出截断也是四个生产级框架共有的基础能力。

用户在 Pi 执行期间补充要求时，框架可以并行运行互相独立的工具，再把工具结果和纠偏消息一起送入下一次模型调用。活动循环内的 `getSteeringMessages()` 读取 `steer`，让补充要求影响正在进行的任务。`getFollowUpMessages()` 则等到循环原本要退出时才检查 `followUp` 队列，有后续消息就继续运行。

```
while (hasMoreToolCalls || pendingMessages.length > 0) {
  // ... run turn and execute tools ...
  explicitContinuation = decision?.action === "continue";
  pendingMessages = (await config.getSteeringMessages?.()) || [];
  if (hasMoreToolCalls || pendingMessages.length > 0) {
    explicitContinuation = false;
  }
}

// Agent would stop here. Check for follow-up messages.
const followUp = (await config.getFollowUpMessages?.()) || [];
if (followUp.length > 0) {
  explicitContinuation = false;
  pendingMessages = followUp;
  continue;
}
```

Pi 的执行循环随终端关闭而停止，OpenCode 则用共享的 HTTP 服务器把循环与客户端分开，让终端、桌面端和网页端共用 SQLite 会话。每一步都可以从 `opencode.db` 读取历史，调用模型，再把新消息和事件追加到存储中。终端关闭后，网页端仍可通过同一个服务器继续这场会话。

![OpenCode 通过 SQLite 保存事件并跨客户端续接会话](/images/a-visual-guide-to-agent-harnesses/17.png)
*图：OpenCode 通过 SQLite 保存事件并跨客户端续接会话（图源：原文）*

多步任务中，后一项工具往往需要前一项的输出。OpenCode 的 **Code Mode** 让模型写一段短脚本，按顺序调度多个工具，等脚本跑完才把结果交回模型。图中原本需要三轮 JSON 工具往返的任务，只需一次脚本调用。这属于 **CodeAct**，即用 Python 等可执行代码组织工具调用，也可以用代码构造新工具。OpenCode 切换规划和构建时则直接改权限，两个模式共用同一个 ReAct 式循环。`Plan Mode` 把 `edit` 的范围限制在 `plan.md`，引导模型先写计划，`Build Mode` 恢复对所选项目文件的编辑权限。

![三轮 JSON 工具交互与一次脚本调用的对照](/images/a-visual-guide-to-agent-harnesses/18.png)
*图：三轮 JSON 工具交互与一次脚本调用的对照（图源：原文）*

在大型代码库里定位一个函数，搜索过程本身就可能消耗大量词元，事后压缩这些记录仍有开销。OpenCode 可以把 `read` 读取、`grep` 内容搜索和 `glob` 文件匹配委派给只读子智能体。图中子智能体查看 25 个文件，在自己的上下文中处理 40k 词元，主智能体只收到约 200 词元的摘要，并据此继续工作。

Hermes 的个人助理层通过多平台网关接入 Slack、WhatsApp 等聊天应用，提供超过 50 个工具，并用大语言模型协助判断操作是否应获批准。框架图列出了 58 个技能和 7 个可插拔的沙箱执行后端。Pi 和 OpenCode 的项目记忆示例由人维护，`AGENTS.md` 是常见的项目说明。Hermes 则让智能体持续更新两个文件。`MEMORY.md` 记录环境事实、项目结构、工具的特殊行为和发现的技术经验，`USER.md` 记录用户的角色、沟通风格、工作习惯和偏好，例如习惯使用 `pytest`。

Hermes 的内置技能涵盖生产力工具 `obsidian`、`notion` 和 `google-workspace`，软件开发流程 `github-pr-workflow`、`test-driven-development` 和 `docker-management`，安全相关的 `1password` 和 `oss-forensics`，以及外部智能体 `claude-code` 和 `codex`。首轮只放入含技能名称和描述的 YAML 索引，图中用约 30 词元展示这笔开销。智能体需要具体做法时才调用 `skill_view()`，图中的技能正文为 1,200 词元。

可复用的操作流程有自己的存放位置 `SKILL.md`。按文中选用的快照，会话调用超过 10 次工具后，后台评审智能体会在会话结束时检查执行轨迹，判断是否新建或更新技能，最终答复可以先发给用户。一个原本需要十多次工具调用的流程，学会固定做法后可能只需三次。技能库随执行经验增长的做法对应 **Voyager**，回顾轨迹并改进做法的过程则与 **Reflexion** 相近。OpenCode 的子智能体示例侧重隔离检索上下文，Hermes 的示例展示并行委派。主智能体同时派出三名一层子智能体，分别处理 `auth.py`、`jwt.py` 和 `tests/`，再汇集各自的摘要。

![Hermes 回复用户后在后台评审会话并提炼技能](/images/a-visual-guide-to-agent-harnesses/24.png)
*图：Hermes 回复用户后在后台评审会话并提炼技能（图源：原文）*

OpenClaw 面向持续在线运行，通过网关接入 30 多个聊天渠道，并用会话路由划分私聊和群聊。个人私信汇入可使用 `MEMORY.md` 的 `Main Session`，各个群聊进入独立的 `Group Session`，由会话边界保护个人信息。**心跳（heartbeat**）每 30 分钟唤醒智能体，按 `HEARTBEAT.md` 检查消息和待办事项。无需行动时返回 `NO_REPLY` 并保持安静，发现需要处理的事项时则可通过聊天渠道通知用户。图中每天 08:00 的定时任务生成并发送新邮件摘要，08:30 和 09:00 两次心跳检查后保持安静，09:30 的心跳发现重要邮件并通知用户。

![OpenClaw 定时任务、静默心跳和邮件提醒的时间线](/images/a-visual-guide-to-agent-harnesses/28.jpg)
*图：OpenClaw 定时任务、静默心跳和邮件提醒的时间线（图源：原文）*

持续数天或数周的会话可能在压缩时丢失重要细节。OpenClaw 会在压缩前插入一个静默的 **memory flush** 轮次，把值得保留的信息写入每日 Markdown 笔记。需要召回时，智能体通过混合检索查找记忆。图中的向量相似度权重为 0.7，BM25 关键词得分权重为 0.3，再以 30 天时间衰减降低较旧记录的相关性，用最大边际相关性（MMR）去重和重排，最后将结果送入模型上下文。

![向量与关键词得分融合，再经时间衰减和重排](/images/a-visual-guide-to-agent-harnesses/30.png)
*图：向量与关键词得分融合，再经时间衰减和重排（图源：原文）*

每日笔记积累数周后也会混入噪声。OpenClaw 在夜间运行 **Scheduled Dreaming**，将有长期价值的信息从每日记录提升到长期记忆。浅睡（Light）阶段给每日记录打分，深睡（Deep）阶段搜索记录并提取重要事实，快速眼动睡眠（REM）阶段把提取结果写入 `MEMORY.md`。

在用户输入任何内容前，系统指令、工作区文件和工具定义已经占用了一部分上下文。五个框架的首轮对照图分别计量提示与文件、工具定义的词元开销。Hermes 和 OpenClaw 的总量接近，Hermes 的开销更多来自 21 个默认工具的定义，OpenClaw 默认暴露 7 个核心工具，更多开销来自 `SOUL.md`、`MEMORY.md` 和规则等工作区文件。以 200k 词元的窗口比较压缩触发点，Hermes 相对更早压缩，OpenClaw 则借每日笔记为重要上下文提供了另一个保存位置。

![五套框架首轮提示、文件与工具定义的词元开销](/images/a-visual-guide-to-agent-harnesses/32.jpg)
*图：五套框架首轮提示、文件与工具定义的词元开销（图源：原文）*

把五套框架的会话存储、持久化文件和跨会话召回并排看，OpenCode 的数据库保存的是会话过程，OpenClaw 的每日文件承接的是日后需要查找的记忆。TinyAgent 适合学习智能体循环及其核心组件，Pi 适合重视精简终端体验和可扩展性的编程工作流，OpenCode 适合需要跨客户端继续同一编程会话的工作流，Hermes 适合需要学习用户偏好并积累可复用技能的个人助理，OpenClaw 适合需要多渠道接入、持续运行、主动检查和长期记忆的个人助理。

![五套框架的会话存储、持久化文件和跨会话召回对比](/images/a-visual-guide-to-agent-harnesses/34.jpg)
*图：五套框架的会话存储、持久化文件和跨会话召回对比（图源：原文）*

Grootendorst 和合著者 Jay 把这些机制放回《An Illustrated Guide to AI Agents》的整体架构。第 10 章对应交互接口，第 8 章对应多智能体协作，第 4 章对应记忆，第 5 章对应工具，第 6 章对应规划。模型权重保持原样，围绕它的框架让它能与外部世界交互，完成“从文字到行动，从大语言模型到智能体”的转变。
