# 陈文杰 · 个人博客

基于 `design-system/DESIGN.md`（"CJ.EXE — 程序员二次元 × 赛博任务终端"设计系统）搭建的纯静态个人博客。

**在线访问：<https://cwjblog.gkgeek-set.cn/>**

## 前端展示

> 深空画布 + 细线 HUD + 锐角切口容器；青色管交互与路径、洋红管当前状态与边缘、电黄只做在线/实时标记。原创 anime 角色只占据首屏氛围位，履历内容全部由 HTML 呈现。

### 首屏 Hero · 角色 & 任务终端

![Hero](docs/screenshots/hero.png)

### 关于 & 技能矩阵

| About | Skills |
|:---:|:---:|
| ![关于](docs/screenshots/about.png) | ![技能](docs/screenshots/skills.png) |

### 任务路径 & 作品部署舱

| Journey（单一任务路径） | Work（12 列不规则部署舱） |
|:---:|:---:|
| ![经历](docs/screenshots/journey.png) | ![作品集](docs/screenshots/portfolio.png) |

### 项目档案 & 文章列表

| Archive | Writing |
|:---:|:---:|
| ![项目](docs/screenshots/projects.png) | ![文章](docs/screenshots/writing.png) |

### 个人生活 · 横向照片轨

![个人生活](docs/screenshots/life.png)

### 文章详情页 & 联系页脚

| 文章页 | Contact |
|:---:|:---:|
| ![文章页](docs/screenshots/post.png) | ![页脚](docs/screenshots/footer.png) |

## 目录结构

```
blog/
├── README.md            # 本文件
├── docs/screenshots/    # README 用的前端截图
├── design-system/       # 设计系统
│   ├── DESIGN.md        # 主设计文档：原则 / 令牌 / 容器节奏 / 动效 / 禁止项
│   ├── concepts/        # 四张分区视觉基准稿
│   ├── variables.css    # CSS 自定义属性版 token
│   ├── theme.css        # Tailwind v4 @theme 版 token
│   └── tokens.json      # 结构化 token 数据
├── resume/              # 个人资料
│   └── 陈文杰简历(1).pdf
└── site/                # 博客站点（纯静态，无构建步骤）
    ├── index.html       # 主页：Hero / About / Skills / Journey / Work / Archive / Writing / Life / Contact
    ├── css/style.css    # 全站样式源文件（页面引用 style.min.css，由 tools/build.sh 生成）
    ├── js/main.js       # 交互层源文件：GSAP 3D 透视编排 / 命令面板 / 满装瓶环 / coverflow / WebAudio 唱片机（引用 main.min.js）
    ├── js/build-core.js # Hero 3D 粒子齿轮：原生 WebGL 着色器，零依赖（不引入 three.js）
    ├── vendor/gsap/     # 本地 GSAP + ScrollTrigger（禁止 CDN 依赖）
    ├── resume/          # index.html 在线简历（可打印）+ 由它导出的 陈文杰-简历.pdf
    ├── assets/anime/    # 首屏原创 anime 角色场景图
    ├── assets/projects/ # 作品部署舱预览图
    ├── assets/life/     # "个人生活"板块照片（竞赛 / 旅行 / 日常）
    └── posts/           # 博客文章页
        ├── customs-extraction-eval.html   # 报关单抽取评测：17 票逐格对拍，54% → 67%
        ├── gopdf-cjk-certificate.html     # gopdf 渲染中文证书的三个坑
        ├── edi-real-send-gates.html       # Agent 碰到不可逆按钮：EDI 误发送复盘与三道硬闸
        └── multi-agent-langchain.html     # LangChain + Flow 多智能体论文流水线
```

## 本地预览与压缩

页面引用的是压缩后的 `css/style.min.css`、`js/main.min.js`、`js/build-core.min.js`；改完源文件后跑一次压缩（`deploy.sh` 部署前会自动跑）：

```bash
./tools/build.sh                      # npx csso-cli + terser，无需全局安装
python3 -m http.server 8000 --directory site
```

Lighthouse（本地，2026-09-08）：首页桌面 100 / 100 / 100 / 100、移动 92 / 100 / 100 / 100；文章页 100 / 100 / 100 / 100。

## 设计要点（对应 DESIGN.md）

- **人物是气氛，履历是主角**：anime 角色只出现在首屏右侧；姓名、定位、作品入口保持最高对比度
- **终端结构代替普通卡片**：锐角切口（16px）、1px 细线 HUD、任务节点、部署舱、记忆轨；无默认圆角卡片网格
- **颜色像信号，不像灯带**：青色 = 交互与路径，洋红 = 当前状态与边缘，电黄 `#ffd426` 仅用于在线/实时标记
- **布局节奏**：桌面内容宽 1320px + 左侧 80px 固定章节轨；Section 垂直节奏 132/118px（移动端 84/72px）
- **零外部依赖**：展示标题用自托管的 Barlow Condensed 800（OFL，Latin 子集 14.7KB，`site/assets/fonts/`），正文与等宽字走系统字体栈；GSAP 本地加载，不依赖任何 CDN；Hero 3D 用原生 WebGL 手写着色器，没有引入 three.js
- **可读性下限**：任何标签字号 ≥9px，正文 ≥12px；对比度 ≥4.5:1（Lighthouse 无障碍 100）

## 动效层（3D 版 · 2026-09）

- **Hero · BUILD CORE**：原生 WebGL 挤出线框齿轮——外圈 16 齿 / 内圈 10 齿反向咬合（角速度比 16:10），
  由等弧长采样的描边点 + 齿角侧棱 + 稀疏盘面尘埃构成，兔红 × 坦克蓝各半、金色接缝，加色混合成霓虹线；
  载入时从散落状态"BUILD UP"聚合成型，指针倾斜整组齿轮，在首屏空白处按下触发一次"BEST MATCH"脉冲（外扩 + 加速），
  向下滚动时齿轮加速并解体成粒子雨；标题与终端卡从画面深处带透视推入，角色图随指针做 3D 倾斜视差；左下角滚动提示
- **导航**：真实滚动进度条与章节状态高亮
- **章节显现**：盖章标题沿底边翻起（rotateX −78° → 0）并收拢字距；正文块从景深处（z −140）带俯角推到位
- **Skills · 满装瓶环**：12 枚技术瓶绕 Y 轴 3D 环绕（红 = 智能体侧，蓝 = 工程侧），匀速自转、拖动旋转、松手惯性回落
- **Journey · 3D 甲板**：每行随滚动从下方深处仰起、经过视口中段摊平、离开顶部时俯下沉入（ScrollTrigger scrub）
- **Work · 全息卡**：±7°/±9° 透视倾斜、跟随指针的辉光层、封面反向视差；同一套倾斜 + 辉光语言也用于 About 名片、奖项条目与文章行（`data-tilt`）
- **Life · coverflow**：保留原生横向滚动 / 拖拽 / 吸附，按与中线的距离给每张照片 3D 姿态（两侧各转 30° 并沉入景深）
- **Contact**：大字随滚动从底部深处仰起摊平、联系能量线与磁性邮箱
- **命令面板**：⌘K / Ctrl+K / `/` 打开，搜索章节、文章、链接并键盘跳转；文章页右侧自动目录（≥1280px）随滚动高亮
- **黑胶唱片机**（导航栏）：四首公版古典钢琴曲由 WebAudio 音序器实时合成（零音频文件）——
  致爱丽丝 / 月光奏鸣曲 / 命运交响曲 / D 大调卡农；播放时唱片旋转、唱臂落盘、均衡器跳动
- **降级**：`prefers-reduced-motion` 下 WebGL 画布直接移除、满装瓶环静止、coverflow 退回平铺、所有连续动画与自动轮播停止，内容立即全显；
  无 WebGL 的浏览器同样自动移除画布，其余 3D 层不受影响

## 作品集收录

| 作品 | 地址 |
|------|------|
| 智慧港口可视化大屏（四屏汇总 + Agent 分析大盘） | http://ship-agent.gkgeek-set.cn |
| J.A.R.V.I.S. 私人 AI 管家（个人开源，LangGraph + FastAPI + Electron） | https://jws.gkgeek-set.cn · https://github.com/123akw/jarvis |
| Cora 语音输入法（团队项目，主力开发；Tauri 2 + Kotlin IME） | https://coraai.com.cn |
| 校园智能体平台（体验号 admin@example.com / admin123） | http://8.136.7.249:3030/ |
| Agent 工作流搭建平台（自建） | http://8.136.7.249:7860/flows |
| F5-TTS 智能克隆语音后端 | http://47.98.183.90:30008 （文档 /docs） |
| 学习工作室首页 | http://knowledge_web.gkgeek-set.cn |
| 飞书 Hermes 智能助手 | https://applink.feishu.cn/T973O8XfEUQD |
| OpenWebUI 二次开发（2k★） | https://github.com/open-webui/open-webui |
| Mineradio 沉浸式 3D 音乐播放器（Electron） | https://github.com/123akw/music-3D |
| 企业微信 AI 自动回复机器人（macOS Accessibility） | https://github.com/123akw/weixin |

## 添加新文章

1. 复制 `site/posts/multi-agent-langchain.html` 为新文件
2. 修改标题、日期与正文（正文区支持 `h2` 盖章小标 / `pre code` 代码块 / `blockquote` 衬线引言 / `ul ol` 列表 / `table` 表格 / `figure.flow` 流水线图）
3. 在 `site/index.html` 的 `#writing` 区块新增一条 `.post-row` 并链接过去

## 命令面板与目录

- 面板条目在 `js/main.js` 的 `items` 数组里维护，新文章需同步加一条；文章页目录由正文 `h2` 自动生成，无需手动维护
- 同源跳转不再使用 cross-document view transition：实测跳转后目标页帧循环停滞，已移除
- `404.html` 已备好，服务器 nginx 站点配置需启用 `error_page 404 /404.html;`；`feed.xml` 为 RSS 2.0，新文章需追加一条

## 图片与 SEO 约定

- 位图一律提供 WebP + 原格式回退：`cwebp -q 80 -m 6 in.jpg -o in.webp`（生活照用 q70），HTML 用 `<picture><source srcset="x.webp" type="image/webp"><img src="x.jpg"></picture>`，样式层已有 `picture { display: contents }`
- 新文章需补 canonical / og:* / article:published_time，并在 `site/sitemap.xml` 加一条；文末的相邻文章导航按日期手动串联
- 分享卡 `assets/og-cover.jpg` 为 1200×630 JPEG，由 Playwright 渲染的 HTML 截图生成

## 更新简历

1. 改 `site/resume/index.html`（在线简历页，明亮阳光风格、A4 打印样式内置；证件照为 `site/resume/photo.jpg`；电话与出生日期用 `.print-only` 只出现在 PDF 里）
2. 用 Playwright 导出：`page.emulate_media(media='print')` 后 `page.pdf(format='A4', print_background=True)` 覆盖 `site/resume/陈文杰-简历.pdf`
3. 原始简历源文件保留在仓库根 `resume/`，不参与站点发布

## 备注

- 站点页面仅公开邮箱作为联系方式；电话、出生日期只出现在可下载的简历 PDF 里
- 站点与文章不出现客户名称、真实提单号、凭据与内网地址；涉及第三方平台逆向的个人实验不收录
- 首屏角色为原创生成图像，不使用任何现成动漫 IP；真实姓名、项目与履历均由 HTML 呈现
- 示例文章为占位内容，基于真实项目经历撰写，可自行替换
