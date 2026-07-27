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
    ├── css/style.css    # 全站样式（设计 token + 组件 + 动效层）
    ├── js/main.js       # 交互层：GSAP 滚动编排 / 视差 / WebAudio 唱片机
    ├── vendor/gsap/     # 本地 GSAP + ScrollTrigger（禁止 CDN 依赖）
    ├── assets/anime/    # 首屏原创 anime 角色场景图
    ├── assets/projects/ # 作品部署舱预览图
    ├── assets/life/     # "个人生活"板块照片（竞赛 / 旅行 / 日常）
    └── posts/           # 博客文章页
        └── multi-agent-langchain.html
```

## 本地预览

无需构建，直接打开即可：

```bash
open site/index.html
# 或起本地服务
python3 -m http.server 8000 --directory site
```

## 设计要点（对应 DESIGN.md）

- **人物是气氛，履历是主角**：anime 角色只出现在首屏右侧；姓名、定位、作品入口保持最高对比度
- **终端结构代替普通卡片**：锐角切口（16px）、1px 细线 HUD、任务节点、部署舱、记忆轨；无默认圆角卡片网格
- **颜色像信号，不像灯带**：青色 = 交互与路径，洋红 = 当前状态与边缘，电黄 `#ffd426` 仅用于在线/实时标记
- **布局节奏**：桌面内容宽 1320px + 左侧 80px 固定章节轨；Section 垂直节奏 132/118px（移动端 84/72px）
- **零外部依赖**：系统字体栈分三层（压缩展示 / 几何无衬线 / 等宽状态字），GSAP 本地加载，不依赖任何 CDN

## 动效层

- **Hero**：角色景深入场、指针视差、扫描线
- **导航**：真实滚动进度条与章节状态高亮
- **Skills / Journey**：行级显现、路径推进、当前任务脉冲（GSAP ScrollTrigger 编排）
- **Work**：指针景深、预览放大、洋红边缘追踪
- **Life / Contact**：胶片聚焦、计数滚动、联系能量线与磁性邮箱
- **黑胶唱片机**（导航栏）：四首公版古典钢琴曲由 WebAudio 音序器实时合成（零音频文件）——
  致爱丽丝 / 月光奏鸣曲 / 命运交响曲 / D 大调卡农；播放时唱片旋转、唱臂落盘、均衡器跳动
- **降级**：`prefers-reduced-motion` 下所有连续动画、视差、自动轮播停止，内容立即全显

## 作品集收录

| 作品 | 地址 |
|------|------|
| 智慧港口可视化大屏（四屏汇总 + Agent 分析大盘） | http://ship-agent.gkgeek-set.cn |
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
2. 修改标题、日期与正文（正文区支持 `h2` 盖章小标 / `pre code` 代码块 / `blockquote` 衬线引言）
3. 在 `site/index.html` 的 `#writing` 区块新增一条 `.post-row` 并链接过去

## 备注

- 站点仅公开邮箱作为联系方式；简历中的电话、出生日期等敏感信息未上站
- 首屏角色为原创生成图像，不使用任何现成动漫 IP；真实姓名、项目与履历均由 HTML 呈现
- 示例文章为占位内容，基于真实项目经历撰写，可自行替换
