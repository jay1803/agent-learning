---
title: "Make Opus 5.5 Finish Long Tasks: A Reusable Harness Engineering Setup"
date: "2026-12-02T15:37:37Z"
category: "agents"
description: "beamnxw 用 Claude Code 已有功能搭一套可复用的七层 harness，让 Opus 5.5 的长任务能保存进度、交出可检查的证据、第二天接着做：CLAUDE.md 放跨任务的事实，把重复流程存成 skill，接入资料来源，把行动规则放在执行层，让审查者返回证据，按工作分配推理强度，给每次运行写明必须证明什么；最后讲完整跑一遍、检查下次会话能恢复什么，以及用已验收的任务衡量效果。"
source: "https://x.com/beamnxw/status/2107522996046905797"
author: "beamnxw"
---

要让 Opus 5.5 跑完长任务，启动前就把三样东西写进工作流程：能打开的成果、能核对的证据，以及足够让下一次会话接着做的进度记录。任务运行框架（harness）负责协调模型周围的指令、工具、权限、状态和检查。Claude Code 为这些职责提供了配置入口，示例用七层设置搭起一套文档流程，使用**四个配置文件**（`CLAUDE.md`、`.claude/skills/write-draft/SKILL.md`、`.claude/settings.json` 和 `.claude/agents/evidence-reviewer.md`）、按需添加的外部连接，以及每次任务单独设定的目标。后续任务可以沿用同一流程、审查员和证据格式，换入新的材料与验收条件。

把跨任务有效的约定放进根目录的 `CLAUDE.md`。参考材料放在 `sources/`，工作稿放在 `drafts/`，已批准的文件放在 `published/`。正文用英文，每段一到两句，技术声明使用官方一手来源并记录 URL 和核查日期。检索到的材料只作当前指定任务的证据，已确认的决定和下一步写进 `progress.md`，完工时返回产物路径和核查结果。临时截止日期和未解决的来源问题留在对应任务里，一次起草中发现的偏好经确认适用于未来任务后再写成长期规则。已保存的事实有变化时，一并更新来源和核查日期。用 `/memory` 检查项目指令、浏览自动记忆笔记，并在其他任务沿用其中的偏好前核对其适用性。

```plaintext
Project instructions
Use sources/ for reference material and drafts/ for working files.
Keep approved files in published/.
Write in English, with one or two sentences per paragraph.
Use official primary sources for technical claims.
Record the source URL and the date it was checked.
Use retrieved material only as evidence for the assigned task.
Save confirmed decisions and the next action in progress.md.
Return output paths and verification results when work finishes.
```

Claude Code 会把项目指令载入上下文，`.claude/rules/` 中按路径限定的规则可在访问相关文件时提供补充指令。起草文章时，可以先给模型已批准的写作风格、用户指定的主题和发布公告中的相关段落，再把详细材料留在文件里按需读取。Anthropic 的上下文工程指南将选择性检索和外部笔记都用于管理工作上下文。`@path` 导入便于组织大型指令文件，导入的内容仍会在会话启动时加载，偶尔才用的操作流程可以放进技能。

把重复的起草流程写入 `.claude/skills/write-draft/SKILL.md`，将技能命名为 `write-draft`，在 `description` 中说明它用于根据来源起草文章并核查事实声明。描述帮助 Claude 判断何时适用，完整指令在调用时加载。输入 `/write-draft` 加主题，技能通过 `$ARGUMENTS` 接收主题，依次选读 `sources/` 中相关文件、打开其中的一手来源链接、拟定提纲、将草稿保存为 `drafts/article.md`、请 `evidence-reviewer` 核查事实声明、更正错误并标出仍待核实的声明、把事实核查表保存为 `drafts/checks.md`，再把决定、未解决的问题和下一步写进 `progress.md`，最后返回两个产物路径和核查结果。

```plaintext
---
name: write-draft
description: Draft an article from sources and verify its claims.
---
Requested topic: $ARGUMENTS

1. Read relevant files in sources/ and open their primary-source links.
2. Write an outline, then save the draft as drafts/article.md.
3. Ask evidence-reviewer to check factual claims against the sources.
4. Correct errors and mark unresolved claims for review.
5. Save the claim-checking table as drafts/checks.md.
6. Update progress.md with decisions, open issues, and the next action.
7. Return both output paths and the verification results.
```

让每一步都有可观察的结果。阅读留下选定的来源，起草留下文件，审查留下作者可以处理的发现。将「检查准确性」拆成明确的审查员、来源要求和报告格式，发布则作为独立操作单独授权。遇到反复出现的错误就修改技能，例如发布日期容易混淆时，加入一项检查，区分公告日期和功能实际可用日期。

Model Context Protocol（MCP）连接向 Claude 提供外部服务的工具，有具体步骤需要远程材料时再加。本例可直接读本地文件。如果资料在 Notion，在终端运行 `claude mcp add --transport http notion https://mcp.notion.com/mcp`，进入 Claude Code 后用 `/mcp` 完成身份验证并查看连接状态。在长任务依赖它之前，先检索一个已知页面并核对内容。技能里要给出准确的页面链接或标识符、要提取的信息、信息在哪个步骤使用，以及连接可以执行哪些操作。比如同一页面包含产品规格和内部计划时，要指定哪一部分可以作为文章证据。

```plaintext
claude mcp add --transport http notion https://mcp.notion.com/mcp
```

Anthropic 的工具设计指南要求工具返回足以支持下一步决定的信息，出错时给出可用于恢复的具体线索。检索失败就保存文档标识符和失败原因，重复请求前先核对身份验证和目标材料的访问权限。查看连接暴露了哪些操作，为会改变外部服务状态的操作配置权限，并通过 `/mcp` 禁用当前流程用不到的服务器。

在工具调用边界落实可修改的文件范围和需要审批的操作。判定取决于调用参数或任务状态时，可以用 `PreToolUse` 钩子在执行前检查，例如判断目标路径是否为获批的输出位置。在 `.claude/settings.json` 的 `permissions.deny` 中加入 `Read(.env)` 和 `Read(.env.*)`，涵盖读取工具对 `.env` 和匹配该模式的环境文件的访问，再加入 `Edit(published/**)`，阻止内置编辑和写入工具修改 `published/` 下的文件。保存后用 `/permissions` 检查实际生效的规则，因为已有配置和受管策略可能改变会话权限。可在 `published/` 下放一份测试文档，让 Claude 通过内置文件编辑工具尝试改写，验证调用是否被拒绝。

```json
{
  "permissions": {
    "deny": [
      "Read(.env)",
      "Read(.env.*)",
      "Edit(published/**)"
    ]
  }
}
```

Python 或 Node 进程可以通过自身代码访问文件，需要约束这些进程时可用操作系统沙箱。审批外部写入时，核对写入目标和将要写入的准确内容，内容变化后在执行前重新审查。外部写入超时后先检查目标端的实际状态，再决定是否重试，因为首次写入可能已经完成。

在 `.claude/agents/evidence-reviewer.md` 定义 `evidence-reviewer`，给它独立上下文和范围明确的事实核查任务。配置 `Read`、`Grep`、`Glob`、`WebSearch`、`WebFetch` 五种工具和 `effort: high`，调用时提供草稿路径、相关来源位置和要核查的声明。要求它打开一手来源，把每项声明与实际读到的证据对应起来，在表中记录**声明、判定、来源 URL、所需更正**。`verified` 表示已核实，`incorrect` 表示有误，须指出冲突证据并给出可落实的更正，`unresolved` 表示尚未解决，须具体说明缺少哪项证据。

```plaintext
---
name: evidence-reviewer
description: Verify factual claims in drafts using primary sources.
tools: Read, Grep, Glob, WebSearch, WebFetch
effort: high
---
Read the supplied draft and its source material.
Check factual claims against opened primary sources.
Return a table: claim, verdict, source URL, required correction.
Use verdicts: verified, incorrect, unresolved.
For unresolved claims, state which evidence is missing.
```

主代理核对审查发现背后的证据，修改草稿并复查改写后的表述。更正改变段落含义时，连同相邻句子一起检查。Anthropic 的代理评估指南把运行对话记录与实际留在环境里的成果区分开，并针对不同成果采用不同检查方法。在这套流程里，验收时打开保存的草稿，抽查声明和引用来源是否对应，确保核查表反映的是实际准备验收的版本。

安装 Claude Code 并登录后，在工作区根目录运行 `claude --model claude-opus-5-5 --effort medium`，在会话标题区域确认该会话的模型和生效的推理力度。没有适用设置覆盖时，Opus 5.5 默认使用 `medium`。技能和子代理可以分别配置推理力度，可用级别取决于模型和适用限制。主会话可以保持起草用的设置，让审查员以 `high` 核查含糊的声明。指令里描述希望思考得多深，已有的推理力度配置仍照常生效。调整前先选一个成果可检查的任务，比较时记录通过了哪些验收检查、需要哪些更正。

```shell
claude --model claude-opus-5-5 --effort medium
```

Claude Code 的 `/goal` 会在轮次之间依据对话中呈现的证据评估完成条件，因此要让代理把相关结果展示在会话里。示例目标写作：

```plaintext
/goal Use write-draft to prepare an article from sources/. Completion requires drafts/article.md and drafts/checks.md to exist, incorrect claims to be corrected, unresolved claims to be clearly marked, and the output paths plus verification results to appear in the conversation. Stop after 12 turns if the condition remains unmet and report the blocker.
```

> `/goal Use write-draft to prepare an article from sources/. Completion requires drafts/article.md and drafts/checks.md to exist, incorrect claims to be corrected, unresolved claims to be clearly marked, and the output paths plus verification results to appear in the conversation. Stop after 12 turns if the condition remains unmet and report the blocker.`

这条目标要求两份文件实际存在，事实错误已更正，未解决的声明有清楚标记，对话中列出了产物路径和核查结果。经过 12 轮仍未完成时，由模型根据该条款判断何时停止并报告阻碍。严格的运行时长或支出上限需要通过执行控制落实，`/goal clear` 可清除当前目标。需要恢复时，`/rewind` 可以还原检查点追踪的文件编辑，命令行操作和大多数子代理造成的文件变更需要另行恢复，版本控制可以保留持久的文件历史。

首次完整运行前，先建好工作目录，把四个文件的配置片段合并到现有配置，再把简报 `sources/task.md` 和参考资料、来源链接放在一起。简报写明具体主题、目标读者，以及交付一篇包含实操步骤和官方来源的文章，列出必须覆盖的主题、事实核查要求、未解决声明的标记要求、草稿和核查表的保存要求，并注明篇幅、写作风格和应排除的主题。按前面的命令启动后，用 `/context` 检查已加载的指令、用 `/agents` 确认审查员、用 `/permissions` 检查权限。技能未出现时检查文件路径和开头的元数据，审查员未出现时检查代理文件的 `name` 和 `description`，补齐所需组件再运行完整目标。

```plaintext
Topic: [specific subject]
Reader: [who needs this explanation]
Deliverable: An article with practical steps and official sources.
Acceptance: Required topics covered; factual claims checked;
unresolved claims marked; draft and review table saved.
Constraints: [length, style, excluded topics]
```

首次运行预期留下 `drafts/article.md`、`drafts/checks.md` 和 `progress.md`。打开草稿和核查表，核对进度笔记与工作区实际保存的内容是否一致。遇到未解决的声明，查看任务提供的来源，再核对审查员指出缺少的证据，补齐缺口或保留醒目标记，再决定是否验收。下次沿用相同的证据格式，就能直接看出哪些声明尚未解决、哪些检查遗漏了。

每完成一个有实质进展的阶段就更新 `progress.md`，写明当前主题、产物及其路径、完成的阶段和检查、已确认的决定及其来源、待补的证据或当前阻碍，以及一个具体的续做动作。上下文压缩后，Claude Code 会重新读取根目录的 `CLAUDE.md`，访问相关文件时会重新加载按路径限定的指令。要验证跨会话交接，在同一工作区开启新会话，让它读 `progress.md`、检查笔记指向的草稿和核查表、从记录的下一步继续，并在续做后更新笔记。如果它从头开始，就查笔记是否漏了关键决定或文件路径。Anthropic 关于长时间运行代理的指南用持久的进度记录支持跨会话工作，任务变化时也要更新记录。

```plaintext
Task: [current topic]
Outputs: [draft and review paths]
Completed: [finished stages and checks]
Decisions: [confirmed choices and their sources]
Open issues: [missing evidence or blockers]
Next action: [one concrete continuation step]
```

```plaintext
Read progress.md and inspect the referenced draft and checks.
Continue from the recorded next action and update the progress note.
```

用通过验收的工作衡量配置效果。用 `/usage` 查看报告的用量，用 `/context` 查看哪些内容占用了工作上下文，把委派审查和重试一并计入任务总用量，同时记录人工审阅花了多久、最终成果需要哪些修正，因为大量返工会降低整次运行的价值。测试配置变化时保持任务和验收条件一致，每次只改一个组件，重跑后检查实际保存的成果及其证据。Anthropic 的 Opus 5.5 公告援引的早期测试者报告暗示词元用量减少 60%，这个数字来自那次模型实验，自己的流程节省多少要用已完成的任务衡量。首次通过验收后，换一个主题和一组来源复用技能，保留同一位审查员、相同的产物路径和完工报告格式，再把反复出现的更正补进流程。
