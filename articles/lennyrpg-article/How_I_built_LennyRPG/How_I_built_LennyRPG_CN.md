---
sourceTitle: How I built LennyRPG
sourceUrl: https://www.lennysnewsletter.com/p/how-i-built-lennyrpg
sourceAuthor: Ben Shih
---

# 我是如何构建 LennyRPG 的

> 作者：Ben Shih
> 原文链接：https://www.lennysnewsletter.com/p/how-i-built-lennyrpg

---

# 我是如何构建 LennyRPG 的

### 将 300 多期节目转录稿变成一款有趣的、可玩的 AI 游戏

[

![Ben Shih 的头像](images/img_001.png)

](https://substack.com/@benshih)

[Ben Shih](https://substack.com/@benshih)

2026 年 3 月 17 日

· 已付费

257

68

21

分享

_👋 每期我都会回答读者关于构建产品、推动增长和加速职业发展的问题。更多内容：[Lenny 的播客](https://www.lennysnewsletter.com/podcast) | [Lennybot](https://www.lennybot.com/) | [How I AI](https://www.youtube.com/@howiaipodcast) | 我最喜欢的 [AI/PM 课程](https://maven.com/lenny)、[公众演讲课程](https://ultraspeaking.com/lennyslist?via=lenny) 和 [面试准备副驾驶](https://www.benerez.com/copilot/lenny)_

立即订阅

_P.S. 订阅成为 Insider 用户，即可免费获得 Lovable、Manus、Replit、Gamma、n8n、Canva、ElevenLabs、Amp、Factory、Devin、Bolt、Wispr Flow、Linear、PostHog、Framer、Railway、Granola、Warp、Perplexity、Magic Patterns、Mobbin、ChatPRD 和 Stripe Atlas 的全年免费使用权。[这可是真的](https://www.lennysnewsletter.com/p/productpass)。_

* * *

几个月前，我一时兴起在社交媒体上分享了所有播客转录稿，结果你们用这些数据想出的点子简直让我惊掉了下巴：有用 PM 思维做[家长育儿智慧](https://www.tinystakeholders.com/)的，有做[用户研究脚本](https://lenny-listens.vercel.app/)的，有做[反 memes](https://lenny.antimeme.co/)的，有做[每期节目信息图](https://lennygallery.manus.space/)的，有做"Lenny 学习"Twitter 机器人的，还有至少 50 个其他超棒的项目。

但我最喜欢的项目来自 [Ben Shih](https://www.benshih.design/)——Miro 的一名非技术背景产品设计师——他创建了 [LennyRPG](https://www.lennyrpg.fun/)。我邀请 Ben 来分享这个超级有趣、受视频游戏启发而成的项目背后的完整步骤——他是如何构建的，又有哪些收获。

**为了让更多精彩创意绽放，我今天正式发布我所有的 newsletter 存档（以及播客转录稿），以 AI 友好的 Markdown 格式提供。另外还有一套 MCP server 和一个实用的 GitHub 仓库。**付费订阅用户可获得全部数据（约 350 篇 post 和 300 份转录稿）；免费订阅用户可访问部分数据。获取数据：[LennysData.com](https://www.lennysdata.com/)。

我认为此前从未有人做过这样的事，我很兴奋能借此机会让大家开始玩转最新最酷的 AI 工具。

**这是我对你们的挑战：**做一个东西出来，然后告诉我。我会挑选最喜欢的作品，送出一年的免费订阅。只需在评论区留下你项目的链接即可。如果你已经做了什么，也可以加入新数据并提交。4 月 15 日我会选出一位获胜者。[点击获取数据](https://www.lennysdata.com/)。开始吧。

_Ben 是一位设计师和产品构建者，喜欢创造小巧、有趣且用心的产品，让世界变得更好一点点。他目前是 Miro 的一名增长设计师。可以在他的[网站](http://benshih.design/)或 [LinkedIn](https://www.linkedin.com/in/hbshih/)上了解更多作品。_

_还要特别感谢 [Tal Raviv](https://www.talraviv.co/)、[Claire Vo](https://x.com/clairevo) 和 [Este Lopez](https://www.linkedin.com/in/estelopez/)，感谢他们帮我测试并改进 LennysData.com（我非常自豪地用 Codex 和 Claude Code 完成了这个项目的"智能体化工程"👌）。_

* * *

[

![](images/img_002.png)

](https://substackcdn.com/image/fetch/$s_!ZbLz!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fa9a5c1d4-371d-4bde-9429-25077e840ebc_1456x970.png)

几个月前，Lenny 做了一件很棒的事。他将[ 300 多期播客节目](https://www.linkedin.com/posts/lennyrachitsky_here-are-the-full-transcripts-from-all-320-activity-7417011928159629313-am-q?utm_source=share&utm_medium=member_desktop&rcm=ACoAABgR8zUBAFHabLdChWxyjRl3QjO7YIzQFF0)的转录稿整理成结构化数据并公开。作为听了这个播客好几年的老粉，我一直在想这东西到底能派上什么用场。

[

![](images/img_003.png)

](https://substackcdn.com/image/fetch/$s_!W4Mo!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F272590a2-4b6a-41e2-b1f8-9a1831d38f8a_1456x970.png)

_Lenny 最初的 LinkedIn 帖子_

[Brian Balfour](https://blog.brianbalfour.com/p/the-next-great-distribution-shift) 经常讲"在正确的时间做正确的事"：如果你把握好时机，就能找到真正的机会窗口。这感觉就是那样的窗口。

我脑海中冒出的第一个想法是做一款 Lenny 面试 App，让你可以用 Lenny 播客嘉宾来练习面试。但越想越觉得不对劲——面试练习工具本质上就让人有压力，而这恰恰是我最不想做的东西。我想做有趣的。

如果我把 Lenny 的播客做成一款小型角色扮演游戏（RPG）呢？在这个游戏里，你探索一个像素世界，遇到 Lenny 播客的嘉宾，和他们比拼产品知识，赢了还能像抓宝可梦一样把他们收服。这就是 **LennyRPG** 的诞生。

[

![像素艺术游戏界面，标题为"LennyRPG：抓到全部！"展示了一张色彩丰富的城镇地图，有树木、草地和建筑，中心有一个小角色，左侧面板显示玩家状态（1级，0/200 XP，100/100 HP，已捕捉 0/275），一个"怎么玩！"框说明移动方式、战斗任务和按 C 键查看收藏，右侧有收藏、排行榜、分享状态按钮。](https://substackcdn.com/image/fetch/$s_!X5p7!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F8d7380ac-4cbf-4c7e-861f-e0b4d0209d58_1400x929.png "像素艺术游戏界面，标题为"LennyRPG：抓到全部！"展示了一张色彩丰富的城镇地图，有树木、草地和建筑，中心有一个小角色，左侧面板显示玩家状态（1级，0/200 XP，100/100 HP，已捕捉 0/275），一个"怎么玩！"框说明移动方式、战斗任务和按 C 键查看收藏，右侧有收藏、排行榜、分享状态按钮。")

](https://substackcdn.com/image/fetch/$s_!X5p7!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F8d7380ac-4cbf-4c7e-861f-e0b4d0209d58_1400x929.png)

_去试试：[https://www.lennyrpg.fun/](https://www.lennyrpg.fun/)_

## 我是如何构建的

当我用 AI 构建应用时，通常遵循一个非常简单的流程：

[

![工作流：定义核心想法 → 创建 PRD（粗略范围、想法、技术栈）→ 创建 POC（概念验证）→ 添加剩余功能 → 打磨 → 上线。](https://substackcdn.com/image/fetch/$s_!Tbe4!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fe6a40f32-26ca-4244-9f7a-c0f3f34a188e_1024x296.png "工作流：定义核心想法 → 创建 PRD（粗略范围、想法、技术栈）→ 创建 POC（概念验证）→ 添加剩余功能 → 打磨 → 上线。")

](https://substackcdn.com/image/fetch/$s_!Tbe4!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fe6a40f32-26ca-4244-9f7a-c0f3f34a188e_1024x296.png)

_我用 AI 创建产品的工作流程_

1.  **定义核心想法：** 首先明确这个应用是什么。对于视觉化产品，我会先画草图，这样 AI 能更好地理解需求。

2.  **创建产品需求文档（PRD）：** 用 AI 把核心想法转化成一个合格的 PRD，作为整个构建的单一事实来源。

3.  **创建概念验证（POC）：** 用 PRD 来规划实现步骤，先构建核心功能。

4.  **添加剩余功能：** 完成端到端流程，比如连接数据库、构建设置页面、个人资料页和其他非核心功能。

5.  **打磨：** 端到端过一遍应用，修复 UX/UI 细节，做最后的代码审查确保一切稳定。

6.  **上线：** 部署、收集反馈、正式发布。

这个流程和 AI 时代之前没有太大区别。但现在我会真正确保在前两步投入足够时间，让 AI 获取我想要的所有背景。我认为，把核心想法和 PRD 做扎实，决定了后面构建过程 80% 的顺利程度。

以下是整个构建过程中用到的主要工具和技术：

-   **构思与规划：** Miro、ChatGPT
-   **编码：** Claude Code、Codex、Cursor
-   **图像生成：** GPT Image Gen（gpt-image-1.5）
-   **Quiz 生成：** GPT-4o
-   **游戏引擎：** Phaser 3
-   **数据库：** Supabase
-   **部署：** Vercel

接下来让我们一步步走过我是如何用这个流程构建 RPG 游戏的。我会分享每个步骤用到的具体提示词、工具和决策，这样你也可以把这个工作流程应用到你自己的项目中。

## 1. 定义核心想法

核心想法很简单：把 Lenny 的播客变成一款宝可梦风格的 RPG，玩家在野外遇到播客嘉宾，通过产品问题进行战斗。

对于很多应用来说，只要有文字和清晰的想法就足够开始了。但对于像这个游戏这样的重视觉化产品，花点时间做可视化能帮你对游戏的视觉风格和体验形成一个扎实的预期。当后面让 AI 去构建 UI 和交互时，这会带来很大的不同。

对于这个游戏，我把几张宝可梦的截图丢进 Miro 画板，然后直接在画板上搭了一个粗略的概念图。没什么花哨的，基本上就是在截图上叠加文字和方框。但已经足够展示我想象中的地图、战斗界面和角色外观。

[

![](images/img_006.png)

](https://substackcdn.com/image/fetch/$s_!WjIr!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fa28b1c59-36e2-4afd-9334-f4c46e274bad_1153x528.png)

_我发给 AI 的初始视觉概念_

目标不是精确设计游戏，而是给 AI 一个具体的东西来阅读和推理。一旦核心想法被大致可视化，AI 就能同时阅读视觉和文字内容，这直接让下一步的 PRD 质量大幅提升。

### 创建一组头像样本

作为可视化的一个环节，我还用 ChatGPT 创建了几个测试头像，来验证内容生成的工作流程。这帮我理解了要生成风格一致的像素艺术头像需要什么样的提示词工程。

过程非常简单。我把想要匹配风格的 RPG 角色图片拖进去，然后把 Lenny 的照片也丢给 ChatGPT，让它生成类似的。

[

![一张 2D 像素艺术 RPG 角色表，位于黄色背景上，展示了一个留着深棕色短发、穿着蓝色衬衫、棕色裤子、系着棕色皮带的络腮胡男人，从正面、背面、左面和右面四个视角呈现，侧面视角配有剑鞘。小头像照片和文字"把 Lenny 变成 RPG 角色，2D 版本"在图上方，文字"图片已创建——像素艺术 RPG 角色各视角"在图下方。](https://substackcdn.com/image/fetch/$s_!ZBni!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F15b1eb4a-ad8c-4685-9615-98b104e261ad_784x771.png "一张 2D 像素艺术 RPG 角色表，位于黄色背景上，展示了一个留着深棕色短发、穿着蓝色衬衫、棕色裤子、系着棕色皮带的络腮胡男人，从正面、背面、左面和右面四个视角呈现，侧面视角配有剑鞘。")

](https://substackcdn.com/image/fetch/$s_!ZBni!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F15b1eb4a-ad8c-4685-9615-98b104e261ad_784x771.png)

_主角是如何被创造出来的_

对这个效果满意之后，我让 ChatGPT 详细描述其色调、风格和设计，这样之后可以复用为提示词。

我使用的提示词：

> `Study and think through the styling, design, colors, proportions, and overall look in detail, then return only a polished image-generation prompt that will create a similar front-facing character based on the provided person's photo, with a transparent background and no additional elements.`

[

![](images/img_008.png)

](https://substackcdn.com/image/fetch/$s_!7_eb!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F39e153f0-4b0e-4301-8a7f-088e70606492_1442x1426.png)

_ChatGPT 根据我喜欢的头像风格生成了一个可复用的提示词模板。_

## 2. 创建 PRD（偷懒的方式）

以我的经验，如果你想让 AI 正确执行你的愿景，PRD 是最重要的文档。就像 PRD 能帮助人类队友理解一样，它给了 AI 关于你的应用目标、问题陈述和核心想法的基础理解。无论 AI 何时遇到瓶颈或上下文窗口耗尽，你都可以把它引回到 PRD 来重新对齐。无论处于什么阶段，PRD 都能确保 AI 生成的内容始终忠实于你真正要构建的东西。这就是为什么我总是在这里投入时间。

话虽如此，写 PRD 有时真的能把人逼疯。**所以我没有从零自己写 PRD，而是让 AI 来采访我。** 我把核心想法连同视觉资料一起粘贴到 ChatGPT，然后让它问我问题，我逐一回答。

我使用的提示词：

> `Ask me questions to help you put together a brief PRD for the following web game: I want to create a mini game that takes all the podcast episodes from Lenny's Podcast, generates questions from each episode, and make it like a Pokémon RPG game, with similar visuals. What I am expecting is, for example, you found Elena in the wild, and you can compete with Elena on product questions, you get 5 questions, and you lose HP [hit points] when you lose the answer etc. We can randomly pick 50 guests from the podcast and get challenged. The entire theme/design of the game needs to be very Pokémon RPG style in the old day.`

[

![](images/img_009.png)

](https://substackcdn.com/image/fetch/$s_!2GJ8!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fc4ebf208-ef1f-40e7-a6d5-39338c0d34be_1600x1344.png)

_ChatGPT 生成了一套分类的澄清问题，帮助锁定范围和计划。_

用了这个提示词，ChatGPT 返回了 17 个问题。我把它们移到 Miro 更好地可视化，然后用 [Wispr Flow](https://wisprflow.ai/) 快速口述我的答案。

回答这些问题也迫使我思考我想法中的漏洞和假设，同时给了 AI 比任何一页描述都更好的上下文。

回答完 AI 的所有问题后，我把所有答案连同 Miro 中的可用素材一起串联起来，让 AI 生成一份完整的 PRD。

[

![左侧是名为 Productmon 的像素艺术游戏截图——城镇场景和一个战斗 UI界面，显示一个名为"Elena Varro"的角色和问题提示；右侧是一份结构化的产品需求文档，包含概述、问题陈述、目标与目的、目标用户、核心功能和答案部分，涵盖游戏范围、问题设计和奖励。](https://substackcdn.com/image/fetch/$s_!MA0A!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F8f4da9e2-59cd-4a1b-ae39-8895775f46e2_1400x1206.png "数字工作空间，右侧是结构化的产品需求文档，包含概述、问题陈述、目标与目的、目标用户、核心功能和答案部分，涵盖游戏范围、问题设计和奖励。")

](https://substackcdn.com/image/fetch/$s_!MA0A!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F8f4da9e2-59cd-4a1b-ae39-8895775f46e2_1400x1206.png)

_连接了所有素材后生成的 PRD_

## 3. 创建概念验证

PRD 准备好之后，我把它作为 Markdown 文件移到 Cursor，开始做 POC。

[

![](images/img_011.png)

](https://substackcdn.com/image/fetch/$s_!ZD3T!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F5387094c-fa8c-4828-9312-e9324f086da0_1369x878.png)

_将 PRD 作为 Markdown 文件在 Cursor 中创建，开始开发_

实际开发中，我的工具组合是三个：Claude Code、Codex 和 Cursor 的 Composer。

我把 Claude Code 当作我的首席工程师。它帮助起草实施计划、思考架构、推理产品和设计约束。我还发现它非常擅长搜索解决方案和开源库。Codex 主要用于执行实施计划中的任务，它很擅长准确遵循指令，而且有更慷慨的 token 限额。Composer 主要用于较小的任务，比如格式化文档、JSON 文件或写简单脚本。

以 PRD 为输入，我首先让 Claude Code 搜索有没有能帮我提速的开源项目。这是早期我总是会做的一步。很多时候别人已经构建了类似的东西并在 GitHub 上开源了，这能帮你快很多。

[

![](images/img_012.png)

](https://substackcdn.com/image/fetch/$s_!RfC-!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F3fc1059c-0a1f-4486-a8d4-025896ed24a4_1037x276.png)

_Claude Code 可以帮助搜索开源库_

我找到的第一个库是 [RPG-JS](https://github.com/RSamaium/RPG-JS?tab=readme-ov-file)。多亏了这个库，我大概只用了五分钟就让东西跑起来了。快速构建出了游戏的核心流程——主世界地图、基本玩家移动、遭遇区域和简单 UI 元素。

[

![](https://substackcdn.com/image/fetch/$s_!wmSD!,w_1456,c_limit,f_auto,q_auto:good,fl_lossy/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F5056817c-52b9-4fd2-bd36-00560365c164_1536x1080.gif)

](https://substackcdn.com/image/fetch/$s_!wmSD!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F5056817c-52b9-4fd2-bd36-00560365c164_1536x1080.gif)

使用 RPG-JS 库的 POC

但很快，我就开始遇到挑战了。

**挑战 #1：触及 RPG-JS 的极限，然后 pivot**

经过几轮迭代，很明显 RPG-JS 不是正确的基础。这个框架围绕 inventory 系统和武器战斗设计。这反而成了我的障碍，因为我的战斗是基于答题和逻辑驱动的。越试图改造它，AI 就越难清晰地推理这个系统。

和 Claude Code 讨论之后，我决定不再强撑，直接 pivot。我决定使用的新框架是 [Phaser](https://phaser.io/)，一个用于制作桌面和移动端 HTML5 游戏的 2D 游戏框架。

**挑战 #2：在 Phaser 中让地图跑起来**

切换到 Phaser 之后，在场景、地图和游戏逻辑方面确实灵活多了。然而，正因为一切都更可定制了，就连搭建一个基础地图都需要更多工作。

好在借助 Claude Code，我找到了一篇[ Medium 文章](https://medium.com/p/1c34f601cc43/edit#:~:text=https%3A%2F%2Fmedium.com%2F%40michaelwesthadley%2Fmodular%2Dgame%2Dworlds%2Din%2Dphaser%2D3%2Dtilemaps%2D1%2D958fc7e6bbd6)，里面包含一个开源的可复用地图模板。这帮我大大提速，让我得以重新专注在游戏本身。

[

![](images/img_014.png)

](https://substackcdn.com/image/fetch/$s_!irKn!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F75f36efd-a589-4206-a5d2-cb94386a5329_1600x1073.png)

_使用开源模板在 Phaser 中运行的第一版地图_

**挑战 #3：在 Phaser 中打磨细节**

Phaser 是一个强大但复杂的库，有很多不同的功能。Claude Code 花了一些时间才真正理解它的工作原理，我不得不经过很多轮迭代才把细节做对。诸如导入正确的字体、确保 UI 元素正确定位、以及在 Phaser 的开放画布中编辑所有内容这些事情，都需要大量来回沟通。

对于这类复杂任务，一个建议是让 Claude Code 创建一个简单的 Markdown 文件来记录它尝试的所有东西，这样它就能不断回顾和更新什么有效、什么无效。

[

![](images/img_015.png)

](https://substackcdn.com/image/fetch/$s_!gkn0!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F43799691-cd17-470a-bb32-8c21ab171a6b_1194x798.png)

_Claude Code 的 Markdown 日志，跟踪每次修复字体和 UI 渲染的尝试_

这对于 Claude Code 和 AI 整体理解代码库和框架有很大帮助。随着代码库越来越大，即使像字体更改这样的小事对 AI 来说也可能变得困难，这一点尤为重要。

[

![](images/img_016.png)

](https://substackcdn.com/image/fetch/$s_!QIHV!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F56ddb5cf-3f51-40ce-b4b6-a5b8df0074d7_1520x514.png)

_在 Phaser 中打磨 UI 细节的前后对比_

经历了所有这些挑战之后，游戏终于达到了可玩状态。启动界面、地图和战斗界面都端到端工作了。

[

![](images/img_017.gif)

](https://substackcdn.com/image/fetch/$s_!vnKi!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F09d48ec2-5656-43b8-900a-eab716e7e17a_1084x720.gif)

POC，从启动界面到战斗界面的端到端流程全部正常工作

POC 准备就绪后，我在公司内部做了分享，让几个人试着玩玩。在这个阶段，我并不追求收到精心打磨的反馈或详细的 bug 报告。我主要想看的是：人们第一次打开游戏时的反应是什么？他们立刻知道要做什么吗？核心循环合理吗？最重要的是——它有趣吗，还是感觉像在工作？

这种轻量级、非正式的测试让我确信核心想法是可行的，值得投入更多时间把 POC 打造成更完整的东西。

[

![几个人在笔记本电脑前看 LennyRPG 运行，左边是我们的增长负责人 [Yuliya](https://www.linkedin.com/in/yuliya-malysh-66220669/)，右边是我们的工程师 [Mehdi](https://www.linkedin.com/in/nnehdi/)。](https://substackcdn.com/image/fetch/$s_!UGBp!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fe3158678-d826-46a9-91d6-92baf8c280ea_1091x1082.png "两个人在笔记本电脑前看 LennyRPG 运行。")

](https://substackcdn.com/image/fetch/$s_!UGBp!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fe3158678-d826-46a9-91d6-92baf8c280ea_1091x1082.png)

_和[ Yuliya](https://www.linkedin.com/in/yuliya-malysh-66220669/)(我们的增长负责人) 和 [Mehdi](https://www.linkedin.com/in/nnehdi/)(我们的工程师) 在办公室测试游戏_

## 4. 添加剩余功能

当我把应用的基础功能跑通并从同事那里得到很好的反馈后，我开始按计划将 POC 扩展为一个完整的游戏。

但这个过程比预想的要不顺利，主要是因为有很多播客转录稿要处理。从一个可用的 POC 扩展到完整游戏，关键在于如何系统地处理问题，而不是手动一个一个来。

以下是帮我走到这一步的主要工具和决策：

### 系统化处理 300+ 份转录稿

Lenny 提供的转录文件只包含原始文本。为了在游戏中使用，我首先需要丰富数据——添加诸如节目标题、节目 URL 和播客封面等信息。

为此，我用 Cursor 的 Composer 拉取了播客 [RSS 订阅源](https://api.substack.com/feed/podcast/10845/private/732360bb-6d5c-458f-8552-38a5354d6f67.rss)，用它来为每份转录稿附加缺失的元数据。这给了我一个游戏真正能用的、更完整的数据集。

[

![](images/img_019.png)

](https://substackcdn.com/image/fetch/$s_!8qAh!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F6cc43380-46be-44b5-944e-a91947dc99fe_1600x968.png)

_用 Cursor 的 Composer 写了一个简单的脚本，从 Lenny 播客的 RSS 订阅源拉取元数据_

然后我用 Claude Code **让它创建一个简单的 CLI 工具，能够使用 OpenAI API 系统地为每期节目生成 quiz 问题**。工具一次性处理所有内容，而不是逐期手动做。

这一步简单到只需要输入一个提示词：_"Create a CLI command tool that creates a simple way to read through all the transcripts in /transcript folder one by one, and for each, generate 5 questions following the requirements and JSON format: {Your requirements and JSON format}"_

大概花了 20 分钟完成，输出的是一个结构化的 JSON 文件，可以直接插入游戏中。

[

![](images/img_020.gif)

](https://substackcdn.com/image/fetch/$s_!qwFE!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fe2a7e774-d008-40d7-8c13-5379c2dbf63d_1728x1080.gif)

_Claude Code 写了一个 CLI 工具，自动扫描每期节目的转录稿并提取问题_

### 创建 250+ 个 RPG 头像的潜在噩梦

构建游戏最难的部分之一是以一致的方式创建 250 多个 RPG 头像。每个头像都需要嘉宾的照片作为输入。手动搜索和逐一下载嘉宾照片会耗费大量时间。

好在 Lenny 的每期节目都已经有包含嘉宾头像的节目封面图。于是我用 Cursor 的 Composer 再次触发 RSS 订阅源来拉取图片 URL，下载到本地，用作头像生成的输入。

[

![](images/img_021.png)

](https://substackcdn.com/image/fetch/$s_!7A8P!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F5e492fc8-b8dc-4787-bbb1-9c290accd3a4_1342x786.png)

_Claude Code 自动下载了所有这些节目封面图。_

这解决了图片来源问题，但带来了另一个问题：如何确保每个头像的质量和风格都一致？

这就要用到 OpenAI Playground 了，我反复测试和调整提示词，也测试哪个模型最适合这个任务。不断调整，直到每个生成的头像都遵循相同风格，看起来像是出自同一个游戏。

[

![深色主题的 OpenAI Playground"图像"界面，显示三个小像素艺术角色精灵（两个穿白衬衫的络腮胡男人和一个穿蓝色衬衫和棕色裤子的年轻角色），上方有一个提示框，指示模型根据照片创建高质量 2D 像素艺术 RPG 角色精灵，同时忽略文字和标志，标题为"OpenAI Playground 用于测试提示词"。](https://substackcdn.com/image/fetch/$s_!W0Rw!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F5d6dc033-7b48-43e8-9c27-018bc081fe65_1400x802.png "深色主题的 OpenAI Playground 界面，显示三个小像素艺术角色精灵和提示词输入框。")

](https://substackcdn.com/image/fetch/$s_!W0Rw!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F5d6dc033-7b48-43e8-9c27-018bc081fe65_1400x802.png)

_OpenAI Playground 用于测试提示词_

提示词稳定之后，我再次用 Claude Code 写了另一个 CLI 工具，系统地从节目封面图生成所有 RPG 头像。这把一个非常痛苦的手动任务变成了一键流程。

[

![](images/img_023.gif)

](https://substackcdn.com/image/fetch/$s_!OXtN!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fde9e4c77-740c-40aa-90c6-1cc2a47bcc0c_1280x800.gif)

Claude Code 又写了一个 CLI 工具，从节目封面图生成头像

当然，对于每个输出，我都需要逐一检查，确保尺寸和风格相似，且与嘉宾在播客封面中的形象一致。这是其中最有趣的步骤之一，因为遇到了一些有趣的边界情况。比如我不知道 Adam Grenier 在原始播客封面上头顶真的有兔耳朵——我差点把它们删掉。还有些节目封面上有两个人，比如 Jake Knapp 和 John Zeratsky 的那一期，所以我得告诉 AI 分别给每个人生成一张单独的图片。

[

![](images/img_024.png)

](https://substackcdn.com/image/fetch/$s_!dfS6!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F592f5dfc-fb8b-4f44-b73b-27b339a7e928_1100x1064.png)

_一些有趣的边界情况：Adam Grenier 的兔耳朵被保留到了他的头像里；有两个嘉宾的节目（如 Jake Knapp 和 John Zeratsky）需要分别生成头像。_

[

![深蓝色背景，标题为"LennyRPG——用行业领袖测试你的产品知识"，上方是一排排色彩鲜艳的像素艺术头像，左上角有一个更大的络腮胡男性头像，标题为"创建所有头像后的结果……](https://substackcdn.com/image/fetch/$s_!imUX!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fe18270be-879f-4d11-a1ec-9e492163f529_1191x1199.png "深蓝色背景上排列着大量彩色像素艺术头像网格。")

](https://substackcdn.com/image/fetch/$s_!imUX!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fe18270be-879f-4d11-a1ec-9e492163f529_1191x1199.png)

_创建所有头像后的结果_

### Claude Code 的背景音乐魔法

声音是任何游戏的重要组成部分。许多成功的游戏化应用，比如 Duolingo，都在音效设计上投入了大量努力，因为声音让一切感觉更有活力。

与此同时，搜索合适的背景音乐并接入游戏通常需要很多时间。于是我找到 Claude Code，简单地说："帮我搜索每个阶段的背景音乐，带静音控制。"

令我惊讶的是，它居然找到了 [OpenGameArt.org](http://opengameart.org)——一个游戏开源音频库——并正确地接入了游戏。我写提示词时其实只想给玩家在地图上的场景加背景音乐，但它自动也给战斗界面、胜利界面和失败界面加了音乐。我仍然需要调整时间和音量，但大部分繁重的工作都是自动完成的。那一刻真的感觉像魔法。

[

![终端风格的界面，显示使用 Web 搜索和下载工具获取 8 位 JRPG 配乐 zip 文件的命令，列出曲目名称如"Opening"、"Prelude"、"Sanctuary"，并将选中的宝可梦风格免版税音乐文件复制到游戏目录，注释写着"Claude Code 自动获取、下载并将音乐接入游戏"。](https://substackcdn.com/image/fetch/$s_!8dDB!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Ffd7a8b2e-7753-492b-b276-e78344e88d2f_864x855.png "终端界面显示获取 8 位 JRPG 配乐和自动接入游戏的命令。")

](https://substackcdn.com/image/fetch/$s_!8dDB!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Ffd7a8b2e-7753-492b-b276-e78344e88d2f_864x855.png)

_Claude Code 自动获取、下载并将音乐接入游戏：太疯狂了。_

### 定义游戏机制

定义游戏机制是整个过程中最有趣的部分，因为我希望游戏有趣、低压力，但同时又要有足够的竞争感，让玩家感受到成长和紧迫感。我过去学过博弈论，但对于这个项目，大部分还是凭常识、测试和迭代来的。

我从一套非常简单的规则开始：每个对手有 3 个问题。每个正确答案给 XP（经验值）。如果 3 题全对，就算一次完美击杀。

**为了保持趣味性，我加了一些小变化。** 偶尔 3 题中会有一题变成奖励题，给额外 XP 并小幅恢复 HP。这引入了一点随机性，同时不破坏平衡。

关卡进阶基于 XP 阈值。达到所需 XP 后，会解锁一张新地图和一批新嘉宾。被击败的对手会消失并加入你的收藏，所以你不能重复刷同一批人。

大部分逻辑我先自己想了一遍，然后用 AI 验证，确保没有明显的 bug 或边界情况。AI 做了数字和流程的合理性检查，但平衡、节奏和压力水平这些最终决定都是人工做的。

[

![在 ChatGPT 中与 AI 讨论游戏规则细节的对话截图。](https://substackcdn.com/image/fetch/$s_!E7sL!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F71cb3e1f-d24c-40d9-94d2-7b4e3753207b_1400x817.png "ChatGPT 对话界面，讨论游戏规则的细节。")

](https://substackcdn.com/image/fetch/$s_!E7sL!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F71cb3e1f-d24c-40d9-94d2-7b4e3753207b_1400x817.png)

_我和 ChatGPT 讨论游戏规则_

### 用 MCP 连接 Supabase（排行榜）

游戏的最后一步是排行榜。这是游戏的竞争维度，人们可以看到自己的排名并相互比拼。

我知道必须为这个功能搭建数据库，所以首先在 Claude Code 中设置了 Supabase MCP。也就是说，不需要手动设置表、API 和连接，我只需要告诉 Claude Code 我想要一个和 Supabase 同步的排行榜。

一旦我这样做，它触发了 Supabase MCP，调用了 `create_project` 和 `apply_migration` 等工具来自动设置项目和表，包括数据库结构以及游戏和 Supabase 之间的连接。这让整个过程快了很多，移除了大量通常需要更长时间的搭建工作。

最终得到的是一个正常工作的排行榜，实时同步玩家进度，而我几乎不需要碰任何后端代码。

[

![深色代码编辑器或终端视图，显示连接 Supabase MCP 的消息，以及设置全球排行榜的安全 TODO 检查清单，包括创建带 RLS 的排行榜表、配置 Supabase 客户端、验证 .env 安全性等步骤，命令如"mcp__supabase__get_project_url"，标题为"Supabase MCP 如何神奇地完成所有设置"。](https://substackcdn.com/image/fetch/$s_!_DYU!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F2ab6c763-fbe6-4f94-98fc-1c99e5958e0d_1128x889.png "终端界面显示 Supabase MCP 设置排行榜的流程。")

](https://substackcdn.com/image/fetch/$s_!_DYU!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F2ab6c763-fbe6-4f94-98fc-1c99e5958e0d_1128x889.png)

_Supabase MCP 如何神奇地完成所有设置_

[

![像素艺术"名人堂"排行榜面板，黄色边框，列出玩家名称如 GRIBS、BAPTISTE、RK 等及其等级和 XP（例如 GRIBS 7级 3540 XP），底部有 1-5 页导航按钮和刷新按钮，背景隐约可见游戏背景文字"证明你的价值吧，嘉宾们"。](https://substackcdn.com/image/fetch/$s_!bIG3!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F2fa80d27-968e-4e2a-8ffe-5e26c84817cc_1400x850.png "像素艺术名人堂排行榜面板。")

](https://substackcdn.com/image/fetch/$s_!bIG3!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F2fa80d27-968e-4e2a-8ffe-5e26c84817cc_1400x850.png)

_游戏中的排行榜_

## 5. 打磨

上线之前，我把精力集中在最后的打磨上，确保应用稳定、可用，并且足以公开发布。这时核心游戏玩法已经工作了，所以目标不是增加新功能，而是减少摩擦和明显的问题。

### 用 Claude Skills 做 QA 检查

这一步，我从 Claude Code 的 [Awesome Skills marketplace](https://github.com/ComposioHQ/awesome-claude-skills?tab=readme-ov-file) 下载了 review skill，用来全面审查整个代码库。

这对于发现我平时容易忽略的问题特别有帮助，比如场景之间的状态问题、缺失的错误处理，以及多轮游戏后才出现的小逻辑 bug。我没有盲目接受它建议的所有东西，但它给了我上线前一个扎实的检查清单。

[

![深色主题的 Claude Code 界面，显示命令面板，其中有"/review"用于 AI 驱动的代码审查，"/security-review"用于对pending更改运行安全审查，标题为"Claude Code 中的 Review skill"。](https://substackcdn.com/image/fetch/$s_!l3Xo!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F718e5cce-5a23-4620-b617-7b54d2e5fb60_1400x151.png "Claude Code 命令面板，显示 review 和 security-review 命令。")

](https://substackcdn.com/image/fetch/$s_!l3Xo!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F718e5cce-5a23-4620-b617-7b54d2e5fb60_1400x151.png)

_Claude Code 中的 Review skill_

### UI 打磨

我把游戏从头到尾过了一遍，把所有 UI 和 UX 不一致的地方记录在 Markdown 文件里——间距问题、文字溢出、标签不清晰、对齐问题、视觉层次问题等。

把所有问题写下来之后，我让 AI 逐一拿起列表并修复。这效果出奇地好，特别是当问题描述得很清楚的时候。和在 app 里四处点着随机修相比，这也让整个过程更有系统性。

### SEO

SEO 方面，我用 Claude Code 帮忙搞定基础：页面标题、meta 描述、社交预览图和基本的索引设置。

因为这是一个游戏而不是内容密集型网站，我没有在 SEO 优化上深入。主要目标是确保网站可被索引、可分享，并且在人们发到社交媒体时看起来不错。

[

![LennyRPG 项目中 index.html 的代码编辑器 diff 视图，显示添加的 HTML meta 标签，包括 title、description、keywords、canonical URL 和 Open Graph/Twitter 卡片字段，推广"LennyRPG——用行业领袖测试你的产品知识 | Lenny Rachitsky 的播客游戏"，注释写着所有标签均由 Claude Code 自动添加。](https://substackcdn.com/image/fetch/$s_!7eoF!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F95070d48-4d77-4aa5-b518-7c82baa685e3_1400x998.png "代码 diff 视图，显示 Claude Code 自动添加的 meta 标签。")

](https://substackcdn.com/image/fetch/$s_!7eoF!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F95070d48-4d77-4aa5-b518-7c82baa685e3_1400x998.png)

_所有这些标签均由 Claude Code 自动添加。_

## 6. 上线

游戏顺利在 Vercel 上线之后，我在社区 Slack 上联系了 Lenny，想做个最终确认。说实话，考虑到他有多忙，我根本没指望收到直接回复——但出乎意料的是，我收到了他非常友善和鼓励的回复。

这就是我需要的那一下推力——直接上线。

[

![](images/img_032.png)

](https://substackcdn.com/image/fetch/$s_!aYm1!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F9315cfa6-c525-4a29-92ef-c1d38be11c87_1600x609.png)

我与 Lenny 的初次对话

## 此 post 仅限付费订阅用户

[立即订阅](https://www.lennysnewsletter.com/subscribe?simple=true&next=https%3A%2F%2Fwww.lennysnewsletter.com%2Fp%2Fhow-i-built-lennyrpg&utm_source=paywall&utm_medium=web&utm_content=189504410)

[已经是付费订阅用户？**登录**](https://substack.com/sign-in?redirect=%2Fp%2Fhow-i-built-lennyrpg&for_pub=lenny&change_user=false)

上一篇 & 下一篇

[

![Ben Shih 的头像](images/img_033.png)

](https://substack.com/@benshih?utm_source=byline)

嘉宾 post

[Ben Shih](https://substack.com/@benshih?utm_campaign=guest_post_bio&utm_medium=web)

设计师，热衷于创造小巧而让人们生活更好的东西。增长设计师 @ Miro。更多作品请访问 benshih.design。

[订阅 Ben 的 newsletter](https://benshih.substack.com/subscribe?)
