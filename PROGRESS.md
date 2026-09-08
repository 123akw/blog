# 二次元程序员简历博客改版进度

## 跨平台字体 / 文章页与简历页审计 / 细项（2026-09-08）

- 展示字体：`--font-display` 原首选 Arial Narrow / DIN Condensed，Windows 与 Android 大多没有，标题会退成普通无衬线。自托管 Barlow Condensed 800 Latin 子集（OFL，14.7KB woff2，`assets/fonts/`，附 README 说明来源与许可）置于字体栈首位，`font-display: swap`，首页 preload；中文仍走系统字体。真机 GPU 截图：盖章标题 / 登机卡 / 移动菜单全部命中新字体，无溢出。
- 文章页 Lighthouse 98→100（补 `<main>` 地标）；简历页对比度：琥珀深色 #d97706→#b45309、意向胶囊改深字浅底、角色胶囊字色 #0284c7→#075985，补 meta description，证件照改 272px WebP（3.5KB，替代 58KB）；PDF 重新导出。简历页 SEO 项 is-crawlable 为有意 noindex，保留。
- 目录链接色 #6f7e97→#8393ad；favicon.ico（32px PNG-in-ICO）作为 SVG 图标的回退；`navigator.connection.saveData` 开启时不加载 WebGL。
- Journey 3D 甲板：离场俯角 −14°→−10°、透明度 0.42→0.62、起点 0.7→0.78；≤900px 不做离场，避免手机上正在读的行变暗。
- Lighthouse（桌面）：首页 100 / 100 / 100 / 100，文章页 100 / 100 / 100 / 100，简历页 100 / 100 / 100 / 66（仅 noindex 扣分）。qa.py 桌面 / 移动 console 0、溢出 0。
- 已提交部署（d9af6a8 / 9e54d44）。服务器：用户点头后在站点 conf 加了两段规则——`webp|avif|svg|ico|woff2|pdf` 30 天缓存、`.html` no-cache；curl 实测 webp / svg / woff2 / ico 均 max-age=2592000，html 与根路径 `/` 均 no-cache（根路径经 index 内部重定向已带上，未另加 `location = /`），css/js 12h 与 jpg 30d 不变。

## 性能与可读性 · Lighthouse 驱动（2026-09-08）

- 基线（本地 http.server，Lighthouse 13 via npx，Chrome 152）：桌面 98 / 95 / 100 / 100，移动 91 / 95。扣分项：页脚文字对比度 4.45:1、三处可见文本与 aria-label 不一致（品牌、⌘K 按钮、SCROLL）、About 头像用 514×720 原图渲染 72px、Build 徽章过大、CSS/JS 未压缩（阻塞渲染 390ms）、WebGL 几何在脚本加载时同步生成抬高首次输入延迟（桌面 220ms、移动 650ms）。
- 可读性：设计规范禁止"不可读微字"，但 CSS 里有 17 处 ≤8px。追加覆盖块把全部标签抬到 ≥9px（登机卡 9.5、封面 LIVE 9、瓶标 / 生活标签 9.5、状态行 10.5），正文 +1px（作品 13.5、技能 / 经历 14、生活 12、文章摘要 13、奖项 12）；页脚文字改 #8a9ab4；整页加 3.5% 透明度 SVG 噪点（≤640 与 reduced-motion 关闭）。
- 资源：新增 160×160 头像 `resume/photo-avatar.webp`（1.9KB，替代 58KB 原图）与 336px 徽章 `build-logo-336.webp`，均走 `<picture>`；文章作者卡同步。
- 压缩：新增 `tools/build.sh`（npx csso-cli + terser）产出 style.min.css（104→73KB）、main.min.js（21KB）、build-core.min.js（8KB），HTML 全部改引 .min，`deploy.sh` 在 rsync 前自动调用；源文件仍是唯一维护入口。
- 主线程：build-core 初始化改为 `requestIdleCallback`（超时 500ms）后执行；等弧长采样 STEPS 4800→1600（每齿 100 步，齿形不变，真机 GPU 截图复核），小屏尘埃 / 盘面点数再降。
- 无障碍：品牌与 ⌘K 按钮改用 title，SCROLL 链接去掉冲突 aria-label；label-content-name-mismatch 清零。
- 结果：桌面 100 / 100 / 100 / 100（LCP 0.6s、TBT 50ms）；移动 92 / 100 / 100 / 100（LCP 3.1s、TBT 140ms、Max FID 650→140ms、Speed Index 4.4→2.9s，模拟 Moto G 4x 降频）。qa.py 桌面 / 移动 console 0、溢出 0、隐藏 reveal 0。
- 剩余不可消项：GSAP 两文件约 50KB 未用代码（库本身）、旧主题遗留 CSS 约 16–24KB（承重底座，不宜盲删）、本地 server 无 gzip / 缓存头（生产 gzip 已开）。生产缓存头实测：css/js 12h、jpg/png 30d，**webp / svg / html 无 Cache-Control**（宝塔 expires 规则按扩展名匹配未含 webp/svg），可在站点 conf 加一条 `location ~ .*\.(webp|avif|svg|woff2|pdf)$ { expires 30d; }`。
- 未做 / 待裁决：未提交、未部署；nginx 缓存规则需用户点头。

## 对标同类站点 · 命令面板 / 文章目录 / RSS / 404 / 自适应画质（2026-09-07）

- 调研（WebSearch + 可抓取页面；dev.to / hyperskill / showproof / sitesplaced 被网络策略拦截）：招聘向指南共识 = Hero 一句定位 + 3~5 个带结果与 live/source 链接的项目 + 真实技术写作 + 一步可达的联系；获奖站点的工艺信号 = 静态帧本身站得住、动效讲叙事而非堆效果、中端手机 60fps、reduced-motion 路径、WebGL 克制；反例 = 3D 首屏在中端安卓掉到 18fps、9MB 页面 6 秒才出图。Three.js 作品集常见交互 = 滚动驱动 3D、资源懒加载。
- 对照本站已具备：定位式 Hero + 3D 签名 + reduced-motion 降级、11 个带链接的作品、4 篇复盘文章、照片 About、在线简历 + PDF、移动菜单、SEO 基础、全页 1.5MB。缺口落地如下。
- 命令面板 ⌘K / Ctrl+K / "/"：19 条目（8 章节、4 文章、6 链接、回顶），子串过滤、↑↓/Enter/Esc、鼠标悬停同步、点遮罩关闭、导航加「搜索 / 跳转 ⌘K」按钮（≤900 隐藏）；首页与文章页共用，文章页链接自动加 `../`。**踩坑**：`.cmdk { display:flex }` 压过 `[hidden]` 的 UA 样式，透明遮罩把整页点击全吃掉（qa.py 点 NEXT 超时暴露），加 `.cmdk[hidden]{display:none}` 修复；elementFromPoint 复验命中 hero-copy。
- 文章目录：≥1280px 右侧固定 TOC，由 h2 自动生成并补 id；当前小节 = 最后一个顶边越过视口 32% 线的标题（首版 IntersectionObserver 窄带方案会在标题滚过带外时失活，已改为滚动计算），页底取末节。
- **移除 cross-document view transition**：实测（Chrome 149 headless）任何同源跳转后目标页 rAF 停在 1 帧、截图挂起，控制台曾报 "Transition was skipped"；去掉 `@view-transition` 后跳转 / 回退均恢复 33 帧/500ms。该问题自 2026-09-07 第二轮起已随线上，需尽快部署。
- RSS：`feed.xml`（4 篇，RFC 822 日期），首页与文章页加 `rel=alternate`；`404.html`（Build 风格，站内绝对路径引用样式），nginx 启用需在站点 conf 加 `error_page 404 /404.html;`（宝塔 conf 里该行现为注释，未动服务器）。
- Hero 自适应画质：`deviceMemory ≤4` 或 `hardwareConcurrency ≤4` 时描边间距 ×1.4、像素比上限 1.25；运行中帧时长 >26ms 持续约 45 帧就把绘制点数砍 45%，最低保留 30%。
- 档案行加「评测复盘 / EDI 硬闸复盘 / 中文证书三坑」跨链到对应文章。css/js 版本 bump 20260907g。
- QA：首页桌面 / 移动 console 0、溢出 0、隐藏 reveal 0；面板开合 / 过滤 / 回车跳转 / 按钮触发实测通过；TOC 桌面显示、移动隐藏；404 与 feed 200；跳转后帧循环正常。
- 未做 / 待裁决：未提交、未部署（含 view-transition 修复，建议尽快上线）；nginx 404 一行需用户点头后 ssh 改；view transition 未在有界面的真机 Chrome 复验，按保守处理直接移除。

## 精修 · 图片体积 / SEO / 文章导航 / 无障碍（2026-09-07）

- 基线（Playwright 记录响应字节，本地）：首页首屏 755KB，滚完全页 4063KB，其中图片 3748KB。
- 图片：本机 `cwebp` 把 Hero 主图（302→74KB）、Build 徽章 PNG（88→22KB）、9 张作品封面（3.09MB→0.81MB，q80）、21 张生活照（1.68MB→1.18MB，q70）转成 WebP；HTML 用 `<picture><source type=image/webp>` 包裹、JPG/PNG 原件保留作回退，CSS 加 `picture { display: contents }` 保证百分比尺寸不受包裹影响；Hero preload 改指向 webp 并带 type。服务器 nginx mime.types 已含 webp（ssh 只读核对）。分享卡由 1MB PNG 改为 1200×630 JPEG（162KB），避免微信 / 飞书抓取超限。
- 结果：首屏 473KB（−37%），滚完全页 1476KB（−64%），实测 currentSrc 全部落到 .webp，Hero / 封面 / 生活照渲染尺寸不变。
- SEO：首页加 schema.org Person JSON-LD（姓名、职位、公司、学校、GitHub、技能）；四篇文章补 canonical、og:type=article、标题 / 描述 / 图片、发布时间、twitter:card；新增 robots.txt（禁抓在线简历页）与 sitemap.xml（首页 + 4 篇，带 lastmod）。
- 文章：文末加「更早一篇 / 更新一篇」相邻导航（按日期串联四篇，两端显示"没有了"），切角样式与作品卡一致，移动端单列。
- 无障碍：首页加 Tab 可见的「跳到正文」跳转链接（金底黑字，实测 Tab 后出现在顶部 14px）。
- 一致性：四篇文章文末作者卡头像由「文」字占位换成证件照（圆形裁切，54px），与 About 名片一致。
- QA：首页桌面 / 移动 console 0、溢出 0、隐藏 reveal 0；两篇文章桌面 / 移动溢出 0、0 错误；robots / sitemap 200；JSON-LD 可解析。css/js 版本 bump 20260907f。
- 未做 / 待裁决：未提交、未部署；生活照 WebP 收益仅 30%（原 JPG 已压得很紧），若嫌文件数多可回退只保留 JPG；宝塔 nginx 的 30 天缓存规则按扩展名匹配，可能未含 .webp（需改服务器配置，未动）。

## 观感迭代 · 移动端菜单 / 网格修正 / 分享卡（2026-09-07）

- 自检发现三处：①作品网格 `nth-child(9)` 的整幅两栏样式在插入 JARVIS / Cora 后落到了 OpenWebUI 头上，自己主导的企微机器人变成半宽卡；②≤900px 导航链接隐藏后没有任何菜单入口；③分享预览图 `og-cover.png` 仍是 7 月旧主题。
- 网格：9 / 10 改 span 6，整幅两栏样式（含 cover 高度、900 与 640 断点规则）整体迁到 `nth-child(11)`，企微卡回到压轴整幅位；桌面实测 card11 grid-column = 1 / -1。
- 移动端菜单：导航加汉堡键（切口方框、两条蓝线开合成红 X），全屏 `nav-sheet` 列 About / Skills / Journey / Work / Writing / Life / Contact + 在线简历 CTA，条目带章节序号与中文副标，逐条错峰滑入；`html.nav-open` 锁滚动；点链接 / Esc / 回到桌面宽度自动关闭；首页 + 四篇文章页同步。实测：390 视口开合状态、aria-expanded、overflow 锁、点 Work 后 hash=#portfolio 且菜单关闭、Esc 关闭均通过；桌面 toggle display none。
- 踩坑：sheet 最初放在 `<nav>` 内部，而 `.nav` 带 `backdrop-filter`，它会成为 fixed 后代的包含块，sheet 高度塌成 0（截图只见 MENU 标题、Hero 透出）。改为 `</nav>` 之后的同级元素（z-index 99 低于 nav 100，X 键仍在上层），实测 sheet 高 782px、首条链接 opacity 1。
- 入口补齐：Contact 加 GitHub 链接与在线简历并列；页脚加 GITHUB 与 ↑ TOP。
- 性能：Hero 主图 `<link rel=preload fetchpriority=high>` + img `fetchpriority=high`。
- 分享卡：用 Playwright 渲染 HTML 重绘 `assets/og-cover.png`（2400×1260）：红蓝分体金线、姓名 / 定位 / 四条主线、证件照切角框、16 齿线框齿轮、技术标签与域名。
- README 截图：about / projects / writing / footer / post 五张换成当前版本（此前仍是 7 月旧主题）。css/js 版本 bump 20260907e。
- QA（真机 GPU Chrome）：首页桌面 / 移动 console 0、溢出 0、隐藏 reveal 0；文章页移动端菜单可开、0 错误。
- 未做 / 待裁决：未提交、未部署。

## 简历改版 · 明亮阳光风格 + 证件照 + 换号（2026-09-07）

- 用户要求：电话改 13257589775；加入证件照；模板参考大厂简历、页面色调明亮阳光（上网搜参考）。按用户原话理解为**只改简历页**（在线版 + 导出 PDF），博客主站 Build 暗色主题不动。
- 参考结论（超级简历 / 小林简历 / resume.io / enhancv 等）：单栏、标准节标题、照片放页眉、技能写具体、不写"精通"、两栏只用于纯技能列表。
- 设计：暖琥珀 #f59e0b 作强调（节标题左侧竖条 + 五角星项目符 + 求职意向胶囊），天蓝 #0284c7 作角色胶囊与链接，页眉浅黄→浅蓝渐变带右上太阳光晕，证件照 26×36mm 圆角白边挂页眉右侧；页面外框暖色渐变。`-webkit-print-color-adjust: exact` 保证 PDF 保留色带。
- 照片：微信临时目录的 1060×1484 PNG 用 sips 转成 514×720 JPEG（59KB）存 `site/resume/photo.jpg`，网页与 PDF 共用。
- 电话与出生日期仍为 `.print-only` 仅进 PDF；首轮发现 `.contacts span` 的 inline-flex 特异性压过 `.print-only`，网页把电话显示出来了，改为 `.contacts .print-only` 双写后网页不显示、打印显示（Playwright 实测）。
- QA：网页控制台 0 错误、照片 naturalWidth 514、移动端 390 溢出 0；PDF 由 Playwright print 媒体导出覆盖 `site/resume/陈文杰-简历.pdf`。
- 追加（用户拍板「换」）：博客 About 区头像由「文」字占位换成同一张证件照（`resume/photo.jpg`），保留 Build 蓝边方框、去掉旧灰度滤镜；css/js 版本 bump 20260907d。
- 未做 / 待裁决：未提交、未部署。

## 内容扩充 · 简历与作品集补全（2026-09-07）

- 依据：三组只读盘点覆盖本机 20 余个仓库与 Documents / Desktop / Downloads；对照 `resume/陈文杰简历(1).pdf`（3 页，2026-06-25）。核心缺口——简历与站点都停在 2026-01 入职那刻，入职后 8 个月主体工作一条没写：Cora 语音输入法（voice-ime 主力，298 commits）、货代单证 AI 数字员工（msk-dock-worker，1603 commits 中本人 316，主导 webapp / customs / cloud_service / audit / eval）、企微询价机器人（weixin-bot，398 commits 独立）、微善星河公益平台（Go+React，证书 / 签到 / 统计模块）、J.A.R.V.I.S.（个人开源，142 commits，已部署 jws.gkgeek-set.cn）。
- 收录口径：只写有 git 作者记录或本人文档佐证的内容；数字全部来自仓库文档（54%→67%、17 票 436/665、12/12、312 格修 1 破 0 等）。**未收录**：马士基 App 接口逆向（msk-app-swortf）、个人微信数据库解密（weixin-message-channel）——合规风险；clawd-on-desk / logan-rust / .hermes role_skills 为第三方克隆不算作品。全文脱敏：无客户名、无真实提单号、无凭据与内网 IP；业务系统与第三方平台不点名。
- 首页：About 补现职与一年真实业务；Skills 五行重写（Agent / RPA 与文档 / 前端 / 后端 / 部署）+ 满装瓶换成 LangChain·Vue3·LangGraph·React·RAG·Tauri·Hermes·FastAPI·Playwright·Go·OpenCV·Docker + 跑马灯 16 项；Journey 现职行重写；Work 新增 J.A.R.V.I.S.（在线演示 + GitHub）与 Cora（官网）两卡（SVG 手绘封面 `assets/projects/jarvis.svg`、`cora-ime.svg`，网格加 nth-child(10/11) span 6），企微卡补 2026 演进；Archive 4 行 → 10 行（新增单证数字员工、微善星河、口岸 RPA 登录、LLM 评测实验台、知识库问答、AI 文旅 MVP、Codex Atelier）；证书 +2；Contact 加「在线简历」。
- 文章 +3（均基于本机复盘 / 评测 / 进度文档改写并脱敏）：`customs-extraction-eval.html`（2026-09-06）、`gopdf-cjk-certificate.html`（2026-08-20）、`edi-real-send-gates.html`（2026-07-20）；文章样式补 ul/ol/table（表格移动端横向滚动）。
- 简历：新建 `site/resume/index.html` 在线简历（A4 打印样式内置，电话 / 出生日期 `.print-only` 仅进 PDF），Playwright `emulate_media('print')` 导出 2 页 A4 覆盖 `site/resume/陈文杰-简历.pdf`；根目录 `resume/` 原件保留未动。内容：核心技能六组、惟一智能五条项目 bullet、两段实习、个人与校园项目六项、竞赛证书 10 条、社团。
- QA（真机 GPU Chrome）：首页桌面 / 移动 console 0、溢出 0、隐藏 reveal 0、data-tilt 15；三篇新文章与简历页桌面 / 移动 console 0、溢出 0（简历页移动端首轮溢出 60px，根因 `.proj-head span` nowrap 命中长 tag，改 `>` 直选 + 移动端允许换行后归零）。
- 未做 / 待裁决：未提交、未部署；简历 PDF 第 2 页下半留白（内容自然分页，可后续再加项目细节填满）；Cora 官网与 JARVIS 演示是否长期在线取决于用户自己的部署。

## 3D 动态升级 · 第二轮迭代（2026-09-07）

- Hero 齿轮重做：点云版在真机上仍偏"星云"，改为挤出线框齿轮——按累计弧长等距重采样描边（齿侧竖直段不漏点，间距桌面 0.85px / 移动 1.25px）、每齿 4 个拐点接前后描边的侧棱、稀疏盘面尘埃；加色混合（ONE, ONE）成霓虹线；新增 `aFade` 逐点透明度。真机 GPU（Chrome channel + Apple M5 Metal，DPR 2）实拍齿形、红蓝半区、内外双齿轮全部清晰可辨。
- 新交互：首屏空白处 pointerdown 触发 BEST MATCH 脉冲（`uPulse` 外扩 11% + `spinKick` 加速，指数衰减）；链接 / 按钮 / 唱片机上按下不触发。
- 摆位：桌面 `--core-x/y/r` = .72/.7/.39（齿尖不再擦到副标题末字）；移动端画布高 60%、.6/.58/.38 并加底部渐隐 mask，齿轮在姓名文字前溶解。
- 全息倾斜语言推广：About 名片、8 条奖项、文章行加 `data-tilt`，共用作品卡的指针驱动倾斜 + `::before` 辉光；reduced-motion 下 transform none 并隐藏辉光。
- Contact 大字：退出 reveal，改为 scrub 时间线（band 顶到视口 92% → 40%：rotateX 32° / z −320 / y 90 仰起摊平），页底实测摊平且 opacity 1。
- Hero 左下角 SCROLL 提示（光点沿细线游走，≤640 隐藏）；`@view-transition { navigation: auto }` 首页 ⇄ 文章页淡出淡入，reduced-motion 下关闭；css/js 版本 bump 20260907b。
- QA 改为 Playwright `channel='chrome'`（真机 GPU，无 swiftshader 噪声）：桌面 1440×900 / 移动 390×844 均 console 0 error / 0 warning、横向溢出 0、隐藏 reveal 0、`[data-tilt]` 10 个、奖项 hover 得到 3D 矩阵、coverflow NEXT×2 → 03。docs/screenshots/hero.png 换成新齿轮图。
- 未做 / 待裁决：未提交、未部署；view transition 过场无法在 headless 中验证，属渐进增强。

## 3D 动态升级 · 参考大厂模版（2026-09-07）

- 目标：在 Build 主题不变的前提下，把前端动效整体升到"大厂模版"级 3D——Hero 有一个真正的 3D 对象、各区块用透视 / 滚动驱动 3D 讲层级；HR 5 秒读清姓名与定位的约束不变（文字不参与持续动画）。
- 技术拍板：不引入 three.js（~600KB，服务器带宽小），Hero 3D 用原生 WebGL 手写着色器（`site/js/build-core.js`，约 9k 点精灵，零依赖），其余 3D 全部走 CSS 3D + GSAP transformPerspective；仍然零 CDN。
- Hero · BUILD CORE：外圈 16 齿 / 内圈 10 齿反向咬合的粒子齿轮，按角度分兔红 / 坦克蓝、金色接缝；载入 2.1s 从散落聚合（BUILD UP），指针倾斜整组，滚动时加速并解体成粒子雨；画布 z=2（人物图与红蓝滤镜之上、扫描线与文案之下）；离开视口 / 标签隐藏即停渲染；reduced-motion 或无 WebGL 直接移除画布。摆位调了三轮：63° 大倾角会把环压成一团（否决），最终 38° 近正面、锚在人物躯干右下（`--core-x/y/r` = .7/.7/.4），近弧被 Hero 底边裁掉、远弧避开脸部；移动端 .6/.66/.4。
- 章节 3D：盖章标题沿底边 rotateX −78° 翻起并收拢字距；普通 reveal 从 z −140 带 11° 俯角推到位；Hero 标题 / 终端卡从 z −240/−180 透视入场；角色图指针视差改为 3D 倾斜（±4°/±3° + scale 1.04）；登机卡倾斜 ±5° → ±9°。
- Skills · 满装瓶 3D 环：12 枚技术瓶（红 = 智能体侧 6 / 蓝 = 工程侧 6）绕 Y 轴 R=280 环绕，backface 隐藏避免镜像文字，JS 按角度给亮度；匀速 33s/圈、拖动旋转、松手惯性回落；地面红蓝 conic 光环自转；仅在视口内运行。移动端 R=150 / 瓶 48×112，容器 358px 内不溢出。
- Journey · 3D 甲板：每行一个 scrub 时间线（进入视口仰起 24° / z −240 → 中段摊平 → 顶部 30% 起俯下 −14° 并降到 0.42 透明度）；这些行退出 reveal 列表避免双重 transform。
- Work · 全息卡：倾斜 ±7°/±9°，`::after` 跟随指针的 screen 混合辉光，封面按指针反向视差 16/12px；transition 120ms 保证跟手。
- Life · coverflow：保留原生横向滚动 / 拖拽 / 吸附 / 自动轮播，焦点改为中线（padding-inline: 50% − 半张），JS 按与中线距离给每张 `translateZ(−120·d) rotateY(30°·d) scale`；reduced-motion 退回原左锚点平铺模式。
- 文档：README 动效层 / 目录 / 零依赖说明、DESIGN.md 动效与禁止项（"3D 只出现在对象上，文字始终正面"）同步；docs/screenshots 的 hero / skills / journey / portfolio / life 换成新图；css/js 版本号 bump 20260907（首页 + 文章页）。
- QA（Playwright chromium 149 + swiftshader 跑 WebGL）：桌面 1440×900 与移动 390×844 均 console 0 error / 0 warning（swiftshader 的 GL ReadPixels 性能提示为截图工具噪声，已排除）、横向溢出 0、慢滚 + ScrollTrigger.refresh 后隐藏 reveal 0、画布 is-live、coverflow 索引 NEXT×2 → 03；reduced-motion：画布移除、无 gsap-ready、地面动画 none、reveal 全显、溢出 0；拦截 getContext 的无 WebGL 分支：画布移除、无报错；文章页溢出 0 无报错。截图见 docs/screenshots。
- 未做 / 待裁决：未提交、未部署（用户确认后 `git commit` + `./deploy.sh`）；真机 GPU 下齿轮亮度可能比 swiftshader 截图更实，若觉得抢文案可把 `.hero-core` 的 `--core-r` 调小或在 build-core.js 降 COUNT。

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
