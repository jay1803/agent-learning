---
title: "How to Give Claude a Social Media Brain in 10 Minutes"
date: "2026-11-30T11:33:06Z"
category: "agents"
description: "jaffa 的上手教程：用 Virlo 的 MCP 连接让 Claude 能看 TikTok、Instagram 和 YouTube Shorts 数据，再用 10 分钟访谈把品牌和语气写进 voice.md，然后跑五个每周工作流：找出赛道里的爆款、拆解竞品、借鉴走红的开头和格式、让 agent 每天夜里盯着赛道、把结果变成可拍的视频脚本。文中提示词可直接复制；Virlo 是作者推广的产品。"
source: "https://x.com/dsqjaffa/status/2122800276264366529"
author: "jaffa"
---

给 Claude 接上 Virlo 的 MCP，再用一次 10 分钟访谈存下品牌资料，就能把真实短视频里的选题、开场和拍法变成每周可拍的脚本，并用发布结果修正下一轮。文章把 Claude 比作“患有失忆症的天才”：写作熟练，关掉对话就忘了你交代过什么，这辈子还连一条 TikTok 都没刷过。Virlo 补上对短视频的观察，品牌资料让后续对话带着你的业务背景开始。五套工作流分别用来找异常爆款、拆竞品、提取开场与形式、持续监测细分领域，以及写脚本和复盘。全文用习惯追踪应用举例，同样的提示词也适用于企业、营销人员和内容创作者。

接入预计花 2 分钟。到 `virlo.ai/claude` 点击 **Connect Claude**，创建 Virlo 账号，再点 **Open Virlo in Claude**，在 Claude 里点 **Connect** 并授权。以后每次新建对话，都从 `+` 菜单的 **Connectors** 列表启用 Virlo。用 Claude Code 时，执行 `claude mcp add --transport http virlo https://dev.virlo.ai/api/mcp/mcp`，然后输入 `/mcp` 登录。把自己的细分领域填进测试问题“这周我的细分领域里，TikTok 上有哪些内容正在走红？把视频给我看。”能直接播放返回的视频，就说明接通了。

```javascript
claude mcp add --transport http virlo https://dev.virlo.ai/api/mcp/mcp
```

```javascript
What's taking off on TikTok in [your niche] this week? Show me the videos.
```

Virlo 被比作给智能体用的 Google。Claude 用自然语言搜索 TikTok、Instagram 和 YouTube Shorts 上超过 2300 万条热门视频，返回的内容已经分析过。拍法能细分到不露脸、正对镜头口播、幻灯片、第一人称视角、只拍双手操作笔记本电脑和录屏。开场分析分别记录第 1 秒说出的原话、屏幕上的文字和观众最先看到的画面，还能逐帧读出字幕与角落里的小标签。完整逐字稿逐行带时间戳，可以回查第 3 秒、第 12 秒说了什么。它还区分真人与 AI 生成的出镜人物，估计出镜者的大致年龄，区分创作者账号与品牌账号，识别口播提到或背景货架上露出的品牌，并标记帖子是否付费。

**异常爆款**按账号平时的表现判定：小账号突然拿到数百万次观看会被标出来，名人账号达到日常播放量则算常态。Virlo 还标记趋势刚出现、正在上升、已经见顶或已经消退，识别视频所用音频、统计有多少条视频用了同一音频，并跟踪使用热度是否还在上升。它从评论推断实际受众，细化到国家，并持续更新视频表现，区分今天刚起量和上个月已见顶的内容。按文中的说法，每条视频有数百项此类信息供 Claude 在提创意前参考。

品牌资料只需做一次访谈。用简单的口语英语回答，像在和朋友聊生意一样，让 Claude 每条消息只问一个问题，等你回答再继续。依次问清卖什么、卖给谁、本月主推什么；买家会在 TikTok 或 Instagram 搜哪些词、已经关注哪 5–10 个品牌和创作者；最主要的 3–5 个竞品是谁，知道的话附上账号名。接着贴 10 段自己写过的文字，可以选随手写的回复、帖子文案，或晚上 11 点发给联合创始人的短信，再列出自己绝不会用的词。最后确认观众看完后最希望他们做的一件事，以及你在哪些平台发内容、各平台用什么账号名。访谈持续到 Claude 自评有 95% 的把握写得像你，再把业务和账号存到 `me/about.md`、受众存到 `me/audience.md`、语气存到 `me/voice.md`、观众的目标动作存到 `me/offer.md`，并通过 Virlo 运行 `build_virlo_skill`，让后续对话带入细分领域、竞品和语气资料。写文件用你的原话，缺什么就问，没说过的内容留空，包括品牌价值观。

```javascript
Interview me so you can build my social media brain.

Ask me ONE question per message and wait for my answer before the next. Cover:
1. What I sell, who I sell to, and what I'm pushing this month
2. Who buys: what they'd type into TikTok or Instagram search, and the 5-10 brands and creators they already follow
3. My 3-5 biggest competitors (handles if I know them)
4. How I sound: ask me to paste 10 things I've written, then ask which words I'd never use
5. My offer: the one thing I want a viewer to do after watching
6. My platforms and my handles

Keep going until you're 95% sure your writing would pass as mine.
Then save four files: me/about.md, me/audience.md, me/voice.md, me/offer.md.
Then, using Virlo, run build_virlo_skill with everything you learned so every new chat already knows my niche, my competitors and my voice.
Use my words, not yours. If I didn't say it, leave it out.
```

习惯追踪应用的 `me/voice.md` 把语气定为“也半途放弃过几个习惯、后来又回来继续的朋友”，用短句，可以轻微自嘲，避免说教。常用词是“连续打卡”“又是第 1 天”“小小的胜利”“坚持露面”，禁用词是“拼命干”“死磕”“优化”“别找借口”“凌晨 5 点俱乐部”。三条示例文案是“昨天没打卡？没事。今天还来得及。”“连续打卡记录，不过是你每天都来了的收据。”“又是第 1 天。今年第 4 次了。照样算数。”

```javascript
# voice.md

How we sound: a friend who's quit a few habits too and came back anyway.
Short sentences. A little self-roast. Zero lectures.

Words we use: streak, day 1 again, small wins, showing up
Words we never use: hustle, grind, optimize, "no excuses", 5am club

Sounds like us:
- "Missed yesterday? Cool. Today's still open."
- "Your streak is just a receipt for the days you showed up."
- "Day 1 again. Fourth time this year. Still counts."
```

第一套工作流用技能里的细分领域、买家和竞品限定范围，在三个平台上找过去 30 天的异常爆款。第一轮只看粉丝少于 10 万的创作者，排除付费帖子和 AI 生成视频，按超出账号日常播放的幅度排序。每条保留原视频链接、第一句口播、屏幕文字和拍法，再用一句话说明它为什么适合你的买家，最后找出一个至少在 3 条视频中出现的共同模式。习惯应用的搜索结果中，有个只有几千粉丝的创作者只放了一行字：“和你连续打卡 100+ 天的人，现实里见了你是这么看你的。”另一个小账号给自己的手机做“防宝宝设置”，免得喝酒后把生活搞砸。用户自己拍的段子也能给应用带来曝光。再把结果收窄到本周能独自用手机拍的真人实拍，只留不露脸、只拍手或自己对镜头说话的内容。要找值得研究或付费合作的创作者，就筛粉丝少于 5 万且过去 60 天至少出过 3 条异常爆款的账号，用表格列出账号名、粉丝数、平时播放量、表现最好的视频和异常爆款数量。

```javascript
Using Virlo, show me the outlier videos in my niche from the last 30 days.

My niche, buyers and competitors are in my Virlo skill.
Only outliers from creators under 100K followers.
TikTok, Instagram and YouTube Shorts. Rank them by how big an outlier each one is, never by raw views.
Leave out paid posts and AI-made videos.

For each one give me: the link, the first line spoken, the on-screen text, how it was shot, and one sentence on why it fits MY buyers.
Then tell me the one pattern that shows up in 3 or more of them.
```

```javascript
Same search, but only videos I could film alone on my phone this week: faceless, hands only, or me talking to the camera.
Real filmed footage only.
```

```javascript
Using Virlo, find the small creators breaking out in my niche right now.
Under 50K followers, with at least 3 outlier videos in the last 60 days.
Give me a table: handle, followers, their usual views, their best video, and how many outliers they've had.
```

第二套工作流把同一把尺用在竞品身上。抓取指定账号最近 30 条视频，以该账号自己的平均播放量为基准排序并画图，挑出超出均值最多的 3 条，逐条看第一句口播、形式、时长，以及和低表现作品的差异。拿到这 3 条视频的完整逐字稿后，把每份的第一句加粗，再把每条视频排名靠前的 100 条评论按观众提问、喜欢的地方和抱怨分组，逐字引用，从中写出 5 个创意，每个对应一条真实评论。“漏打卡 1 天，它会让你有负罪感吗？”本身就能拍成一条 30 秒视频。还可以找出竞品品牌当前在 Meta 投放的所有广告，按持续投放时间排序。连续投放数周是广告可能在赚钱的线索，再用排在前 3 的广告去找本领域中形式相似的自然传播视频。

```javascript
Using Virlo, pull @[competitor]'s last 30 videos.

Rank them against their own average views and chart it.
Tell me which 3 are their biggest outliers, and for each one: the first line, the format, how long it is, and what's different about it compared to their flops.
```

```javascript
Get me the full transcripts of those 3 videos and the top 100 comments on each.

Bold the first line of every transcript.
Group the comments into: questions people asked, things they loved, and things they complained about.
Quote every comment exactly as written, then give me 5 video ideas, each built on a real comment.
```

```javascript
Using Virlo, find every Meta ad [competitor brand] is running right now.
Sort by how long each has been running, because an ad that's still live after weeks is an ad that's making money.
Then find organic videos in my niche that look like their top 3 ads.
```

第三套工作流从“你有没有想过……”这类听起来还停在 2019 年的开场白，转向真实视频里已经奏效的开头。让 Virlo 把过去 14 天表现最好的 10 个开场整理成表，逐条列出开头原话、第 1 秒的画面、开场类型、播放量和原视频链接，再指出当前哪类开场胜出最多。接着找创作者正在模仿、自己的产品本周也能拍的形式，写清哪些结构要保留、哪些部分可以换成自己的素材、目前处在刚出现、上升还是见顶阶段，并附上每种形式的 3 条示例。实际选拍只留仍在上升的形式，因为见顶再跟拍已经太晚。最后查本周在本领域开始走红、绝大多数账号还没跟用的音频。

```javascript
Using Virlo, what hooks are winning in my niche in the last 14 days?

Give me the top 10 as a table: the exact opening line, what's on screen in the first second, the hook type, views, and a link to the video.
Then tell me which hook TYPE is winning most right now.
```

```javascript
Using Virlo, which formats are creators copying right now that [what you sell] could film this week?

For each format: what stays the same, what I swap in, whether it's brand new, rising or already peaking, and 3 example videos.
Only show me formats that are still rising.
```

```javascript
Using Virlo, any sounds breaking out in my niche this week that most accounts haven't jumped on yet?
```

第四套工作流把搜索交给 Virlo 的每日监测智能体，让它根据技能中的买家资料，在三个平台上找他们反复观看的视频。搜索从竞品名称、买家遇到的问题和他们寻找你所售产品时用的词入手，开启开场和内容形式分析，并启用自动驾驶，让系统替换效果变差的搜索词。每周一问这一周发现了什么，周报列出排名前 8 的视频、有效的形式和开场风格、表现好的出镜者类型、正在走红的创作者，以及自动驾驶换了哪些词、每次为什么换。运行一个月后回看日志，可以看到系统为跟上领域变化加进了哪些你从未输入过的词。

```javascript
Using Virlo, set up an agent that watches my niche every day.

Goal: find the videos my buyers can't stop watching (from my Virlo skill).
Search my competitors by name, the problems my buyers have, and people searching for [what I sell].
Turn on hook and format analysis, and keep autopilot on so it swaps out search words that stop working.
```

```javascript
Using Virlo, what did my agent find this week?

Show me the top 8 videos, what's working (formats, hook styles, who's on camera), any creator breaking out, and any search words autopilot changed and why.
```

第五套工作流把本周的研究变成能拍的内容。围绕本月主推内容写 5 个开场，沿用表现好的开场结构，把故事换成自己的，按 `me/voice.md` 写并避开禁用词。每个开场都附上参考视频、它的播放量和开头有效的原因。示例选第 2 个开场写成 20–30 秒的脚本，逐拍交代口播、屏幕文字和镜头安排，附上发布文案并标明参考视频。输入“下一条”，直到凑齐一周的脚本。给团队过目时，可以把本周的视频、开场和脚本放在同一页，所有参考视频都能直接播放。周五用 Virlo 跟踪 `me/about.md` 里的自家账号，把当周每条已发布视频写进 `memory/findings.md`，记下它参考了什么、相对账号日常表现如何，以及下次要改的一件事。同一条经验出现 3 次，Claude 才建议把它写成规则，由用户决定是否采纳。跑通的内容可以留下来作为之后可复用的拍摄形式。

```javascript
Using Virlo, from everything you've found this week, give me 5 hooks for [what you're pushing this month].

Keep each winning hook's structure and swap in my story.
Show each hook with the real video it's based on, its views, and why it works.
Use my voice from me/voice.md and none of my never-use words.
```

```javascript
Write a 20-30 second script for hook #2 in my voice.
Give me what I say, the on-screen text and the shot, beat by beat, plus a caption.
Cite the video it came from. Then type "next" until I have a week.
```

```javascript
Put this week's videos, hooks and scripts on one page I can share, with every source video playable.
```

```javascript
Using Virlo, track my account (handle in me/about.md). For each video I posted this week, write to memory/findings.md: what it was based on, how it did against my normal, and one thing to change.
When the same lesson shows up 3 times, suggest it as a rule. I decide.
```

这套安排每周用五次提示。周一先看监测周报，再查表现好的开场和仍在上升的形式；周中拆刚出现异常爆款的竞品；开拍前先做开场，再把选中的写成脚本；周五看自家发布结果。按文中的估算，全周研究和策划合计远低于 1 小时，用户主要负责故事、审美判断和最终拍板。接通 Virlo 后也可以用一条提示启动整套流程，要求 Claude 每做完一步先展示结果，再继续。顺序是先访谈、存文件并建立技能，接着按超出日常表现的幅度找本月爆款，再拆主要竞品并看逐字稿和评论，随后提取有效开场和上升中的形式，开启带自动驾驶的每日监测，最后按品牌语气写 5 个开场和 1 份脚本，每项都附上参考视频。

```javascript
Build my social media second brain with Virlo, one step at a time. Show me each result before moving on.

1. Interview me ONE question per message (what I sell, my buyers, what they search, my competitors, 10 things I've written, words I never use, my offer, my handles) until you're 95% sure you can write like me. Save me/about.md, me/audience.md, me/voice.md, me/offer.md, then run build_virlo_skill.
2. Show me this month's outlier videos in my niche, ranked by how big an outlier each one is, with the first line and why each fits my buyers.
3. Tear down my top competitor's last 30 videos against their own average, with the transcripts and comments of their top 3.
4. Give me the winning hooks and the rising formats in my niche.
5. Set up a daily agent on my niche with autopilot on.
6. Write 5 hooks and one script in my voice, each citing its source video.
If I didn't tell you something, ask. Never make it up.
```
