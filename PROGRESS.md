# 二次元程序员简历博客改版进度

## 假面骑士 Build 主题改版 · 开工回执（2026-07-28）

- 目标：全站换成兔子红×坦克蓝的假面骑士 Build（桐生战兔）主题＋全局样式治理；HR 5 秒内仍能读清「陈文杰 / AI Agent 开发」。
- 任务 0 核对：section 8、pf-card 9、life-shot 21、reveal 46、keyframes 13、node --check 过、GSAP 本地在——与任务书全部一致，HEAD=4a6723b。
- 顺序：设计系统换色 → 首页换装 → 文章页迁移 → 死 CSS 清理 → 双端 QA。
- 能力核对：本会话无图像生成工具 → 按任务书拍板退路，保留现有 Hero 角色图只换配色氛围；官方素材走联网获取，失败则自绘 SVG 致敬版。
- QA 手段：本机已装 Google Chrome 150，用 headless 模式截图＋console 日志＋harness 页测溢出（不新增依赖）。
- 最大风险：3025 行 CSS 里新旧主题交织，换色/清理误伤文章页仍在用的规则——清理放最后并以浏览器实测兜底。
- 任务 1 完成（2d26725）：`--anime-*`→`--build-*` 共 142 处，青/洋红/电黄的 hex 与 rgba 字面量全部映射为红/蓝/金，海军蓝底转中性黑；配色按可读性微调——兔红亮化为 #ff2e4c、坦克蓝亮化为 #38a0ff（拍板基准 #e60012/#0075c2 留作 `-deep` 变体用于大面积填充）；design-system 三文件同步，theme.css 变量前缀统一为 `--build-`（避开 `--color-` 禁区）。验收 grep = 0。
- 任务 2 完成：①无图像生成工具，按拍板退路保留 Hero 角色图，新增 `.hero-duotone` 红蓝分体滤镜（左兔红/右坦克蓝/中缝金线，soft-light 混合）让原图融入 Build 色调；②官方 logo 经 Wikipedia API 找到直链下载为 `site/assets/build/build-logo.png`（381×262，88KB，fandom 被 Cloudflare 拦截后换源成功），挂在 Hero 右下角徽章位，移动端缩至 96px；③装饰文案换装：CJ.EXE→BUILD.SYS（导航+页脚）、AGENT OS→BUILD DRIVER、INPUT/OUTPUT→RABBIT/TANK、BUILD/SHIP/ITERATE→BEST MATCH/BUILD UP、Player Profile→Rider Profile、Tech Loadout→Fullbottle Loadout、Mission Log→Experiment Log、Code Vault→Pandora Vault、SYSTEM ONLINE→胜利的法则已经确定了；作品卡 SVG 旧紫色点缀（#af50ff/#e1bdff）换为红/蓝。履历/项目/文章/生活照正文未动。验收 8/9/21/46 全过。
- 任务 3 完成（7c78843）：文章页 `posts/multi-agent-langchain.html` 迁移到 Build 主题——删 Google Fonts 三行外链（本地字体栈已够）、导航改 BUILD.SYS + 大写英文项、页脚对齐首页、`<body class="post-page">`、css/js 版本号 bump 到 20260728；新增自足文章样式块追加到 style.css 末尾（阅读进度条红蓝渐变、blockquote 红边、流水线 is-final 红、inline code 金、作者卡蓝），不依赖旧 Midnight Terminal 段。验收 googleapis=0、控制台 0 error。
- 任务 4 完成（934ab42）：先用 `css-clean.js`（class 全集比对）证明性删除 8 条无引用死规则（.hero-kicker/.pass-actions/.btn-pill）；关键认知——旧段不是被覆盖的重复，而是承重底座（CSS reset、.reveal 状态、全部 @keyframes、黑胶播放器、生活相册 hover、时间线节点、#cursor-glow），BUILD 段只是叠加的配色层，故旧段不可删。改为把旧主题变量引用全 remap 到 Build（near-black→build-void、signal-violet→build-red、lavender-mist→build-blue）并删定义，残留紫色字面量 rgba(175,80,255)/(225,189,255)/#af50ff/#e1bdff/#090909 一并归入 Build 红蓝黑。**修复任务2引入的 bug**：`.hero-art img` 误匹配 `.hero-emblem` 且 specificity 更高，导致 logo 被拉伸满屏——改 3 处为 `.hero-art img:not(.hero-emblem)`。验收 grep=0、node --check 过、反向验证红→绿已贴。
- 任务 5 完成：CDP（Chrome 150 远程调试）实测四态——桌面1440×900 / 移动390×844 / 减弱动画 / 文章页——横向溢出全 0、控制台 0 error/0 warning、滚完全页隐藏 reveal 0（首轮误报 5 是滚太快 ScrollTrigger 未刷新，慢滚+refresh 后归零）、reduced-motion 下扫描线与跑马灯 animation:none 且内容全可见、bodyBg=#0a0a10。console 探测器经自测证明能抓 error/warning（0 是真 0）。截图：/tmp/kr-index-desktop-final.png、kr-index-mobile-final.png、kr-work.png、kr-life.png、kr-post-flow.png。index css/js 版本 bump 20260728。

- 目标：HR 在首屏 5 秒内识别“陈文杰 / AI Agent 开发 / 全栈能力”，全页形成原创 anime code-runner 记忆点。
- 顺序：基线核对 → 四段视觉概念 → 设计系统 → 全页实现 → 动效 → 桌面/移动/减弱动画 QA。
- 视觉默认：深海军蓝与墨黑底、霓虹青 + 洋红双主色、少量电黄信号色；不使用现成动漫 IP。
- 内容边界：保留真实履历、项目链接、9 个作品卡、21 张生活照片、文章、简历与音乐功能。
- 技术边界：保持纯静态 HTML/CSS/JS；GSAP 3.13.0 与 ScrollTrigger 继续本地加载，不新增依赖。
- 动效强度：桌面 8/10、移动 6/10；`prefers-reduced-motion` 下停止连续动画和自动轮播。
- 实测基线（2026-07-27）：8 个 section、45 个 reveal、9 个 `.pf-card`、21 个 `.life-shot`、11 组 keyframes。
- 基线校验：`node --check site/js/main.js` 通过；本地 GSAP 两文件已存在。
- 基线截图：`/tmp/gsap-local-desktop.png`，1440 × 9192。
- 最大风险：视觉冲击压过履历可读性；以内容真实性、对比度、首屏定位与移动端性能为优先约束。
- 视觉概念：四段设计基准已保存到 `design-system/concepts/01-04`，覆盖 Hero/About、Skills/Journey、Work/Archive/Writing、Life/Contact。
- 生产资产：原创角色场景已保存为 `site/assets/anime/code-runner-hero.jpg`（1586 × 992，约 295KB）。
- 设计系统：深海军蓝 `#030712`、青 `#27f4ff`、洋红 `#ff3bd4`、电黄 `#ffd426`；16px 锐角 HUD；显示/UI/代码三字体层级。
- 页面实现：导航改为 CJ.EXE、增加 6 段章节轨；作品改为 12 列不规则部署舱，经历改为任务日志，生活改为全息记忆轨。
- 动效实现：Hero 角色入场与指针视差、扫描线、章节与滚动进度、经历路径、作品景深、生活聚焦、联系邮箱磁性反馈。
- Browser 首轮 QA：1440×900 与 390×844 横向溢出均为 0；GSAP 增强态生效；9 个作品与 21 张照片保留；控制台无错误/警告。
- 首轮修正：作品 SVG 的固有宽度覆盖网格列；移动端 Hero 滚动透明度残留；移动端 Hero 文案与 Agent OS 面板重叠。
- 最终内容盘点：8 个 section、9 个 `.pf-card`、21 个 `.life-shot`、46 个 reveal；所有本地脚本、样式和 Hero 图片均返回 HTTP 200。
- 最终桌面 QA（1440×900）：本地 GSAP 可用、无外部运行时脚本、横向溢出 0；滚动完整页后隐藏 reveal 为 0；控制台 0 error / 0 warning。
- 最终移动 QA（390×844）：Hero 文案与 Agent OS 面板不重叠、作品单列化、横向溢出 0、滚动完整页后隐藏 reveal 为 0。
- 交互复验：生活轨道按钮实测 `08 → 09 → 08`，自动播放与手动索引均基于当前激活帧。
- 减弱动画复验：`prefers-reduced-motion: reduce` 下 GSAP 增强态不启动，扫描线、跑马灯和生活自动轮播停止，内容保持全部可见。
- 完整截图：`/tmp/cj-anime-hero-native-v2.png`、`/tmp/cj-anime-desktop-final.png`、`/tmp/cj-anime-mobile-final.png`。
- 截图说明：真实浏览器逐屏用于动效与交互验收；因 GSAP 离屏合成会让全页截图漏帧，完整长图使用同一页面的减弱动画静态状态拍摄。

## 项目封面真实化（2026-07-27）

- 使用内置 Image Gen 为 9 个已上线项目分别生成 1672×941 的真实产品界面视觉，不复用现成品牌 UI、不加入客户身份或履历外业务成果。
- 首版知识工作室图出现了虚构项目成果与百分比，已弃用并重新生成纯学习路径、工程笔记、知识图谱和文档库版本。
- 最终资产保存于 `site/assets/projects/`，网页使用 JPEG 84 质量压缩，单张约 283–488KB，总体约 3MB；原生标题、说明、链接和交互保持 HTML/CSS。
- 9 个 `.pf-cover` 已接入语义化图片与中文 `alt`，使用 `loading="lazy"`、`decoding="async"` 和固定宽高，原有项目卡悬停缩放继续生效。
- Browser 桌面 1440×900：9 张图最终全部加载、自然尺寸均为 1672×941、坏图 0、横向溢出 0、控制台 error/warn 0。
- Browser 移动 390×844：9 张图加载、坏图 0、横向溢出 0；首卡 358px 宽、封面 356×210、标题完整显示。
- 交互复验：点击主导航 `WORK` 后 URL 变为 `#portfolio`，Work 区顶部定位为 0。
- 截图：`/tmp/cj-project-assets-contact-sheet.png`、`/tmp/cj-project-covers-desktop.png`、`/tmp/cj-project-covers-mobile.png`。

## 跑马灯裁切修复（2026-07-27）

- 根因：旧 `.ticker` 保留上下各 18px 内边距，新主题同时将总高度固定为 36px；全局 `box-sizing: border-box` 导致文字内容高度接近 0。
- 修复：清除跑马灯旧内边距，容器改为 Flex 垂直居中，轨道行高改为 1；移动端同步处理。
- Browser 桌面 1440×900：跑马灯 36px 高，文字 8px 高，文字上下边界完全包含于容器；动画位移实测 `-18.55px`。
- Browser 移动 390×844：跑马灯 32px 高，文字上下边界完全包含于容器，横向溢出 0；控制台 error/warn 0。
- 导航交互复验：点击 `ABOUT` 后 URL 为 `#about`，区块顶部定位为 0。
- 修复截图：`/tmp/cj-ticker-fixed-desktop.png`、`/tmp/cj-ticker-fixed-mobile.png`。
