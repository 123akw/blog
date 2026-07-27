# 陈文杰 · 个人博客

基于 `design-system/DESIGN.md`（"午夜航站楼"暗色设计系统）搭建的纯静态个人博客。

**在线访问：<https://cwjblog.gkgeek-set.cn/>**

## 前端展示

> 全站为 `#090909` 近黑画布 + 发丝线分隔的暗色设计，紫罗兰 `#af50ff` 只在重点处出现。

### 首页 Hero · 登机牌卡片

![Hero 登机牌](docs/screenshots/hero.png)

### 关于 & 技能

| 关于 | 技能矩阵 |
|:---:|:---:|
| ![关于](docs/screenshots/about.png) | ![技能](docs/screenshots/skills.png) |

### 经历时间线 & 作品集

| 经历（航线时间线） | 作品集（生成式 SVG 封面） |
|:---:|:---:|
| ![经历](docs/screenshots/journey.png) | ![作品集](docs/screenshots/portfolio.png) |

### 项目档案 & 文章列表

| 项目档案 | 文章 |
|:---:|:---:|
| ![项目](docs/screenshots/projects.png) | ![文章](docs/screenshots/writing.png) |

### 个人生活 · 拍立得胶片带

![个人生活](docs/screenshots/life.png)

### 文章详情页 & GPS 页脚

| 文章页 | 页脚 |
|:---:|:---:|
| ![文章页](docs/screenshots/post.png) | ![页脚](docs/screenshots/footer.png) |

## 目录结构

```
blog/
├── README.md            # 本文件
├── docs/screenshots/    # README 用的前端截图
├── design-system/       # 设计系统（风格参考与设计 token）
│   ├── DESIGN.md        # 主设计文档：色彩 / 字体 / 组件 / 布局规范
│   ├── variables.css    # CSS 自定义属性版 token
│   ├── theme.css        # Tailwind v4 @theme 版 token
│   └── tokens.json      # 结构化 token 数据
├── resume/              # 个人资料
│   └── 陈文杰简历(1).pdf
└── site/                # 博客站点（纯静态，无构建步骤）
    ├── index.html       # 主页：Hero / 关于 / 技能 / 经历 / 作品集 / 项目档案 / 文章 / 个人生活 / 页脚
    ├── css/style.css    # 全站样式（实现设计系统 token 与组件 + 动态层）
    ├── js/main.js       # 动态层：滚动显现 / 星空 / 视差 / WebAudio 环境音乐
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

- **画布**：`#090909` 近黑底，全站无阴影，用 1px 低透明度白色发丝线分隔
- **紫罗兰配给制**：`#af50ff` 仅出现三处 — Hero 地平线辉光、作品集主打卡封面、联系区邮箱描边；
  其余封面与组件一律白色系，紫色"出现即重点"
- **字体**（原字体的开源替代）：Inter（正文/标题）· JetBrains Mono（盖章式区块标题，0.2em 字距）· Lora Italic（Hero 意式衬线）
- **签名组件**：登机牌 Hero 卡片（含 CSS 条形码）、航线连接的项目卡片网格、GPS 坐标页脚（广州 23.13° N）

## 动态层（V2）

- **滚动显现**：IntersectionObserver 驱动，盖章标题带"字距收拢"落印效果，卡片错峰入场
- **Hero 动效**：文字阶梯式入场、机灯循环划过天际、随机星空闪烁、登机牌卡片鼠标视差倾斜
- **黑胶唱片机**（导航栏右上角）：点击唱机展开曲目列表，四首公版古典钢琴曲全部由
  WebAudio 音序器实时合成（零音频文件）——A1 致爱丽丝 / A2 月光奏鸣曲 / B1 命运交响曲 /
  B2 D 大调卡农；播放时唱片旋转、唱臂落盘、均衡器跳动，点当前曲目暂停、点其他曲目换碟；
  加载后尝试自动播放，被浏览器拦截时在首次用户交互（点击/按键/触摸）无缝开播
- **个人生活板块**（#life）：全宽横向胶片带 + 拍立得相框 —— 暖白相框、随机微倾斜、
  scroll-snap 吸附、鼠标拖拽滚动、两侧渐隐遮罩；照片默认轻微去饱和，悬停摆正抬起并恢复彩色；
  右下 mono 计数器（01 / 10）+ 发丝线圆形箭头翻页
- **作品集封面**：全部为手绘生成式 SVG（雷达扫掠、声纹波动、工作流数据流、终端光标闪烁等），
  无外部图片依赖
- **降级**：`prefers-reduced-motion` 下所有动画自动关闭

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
- 示例文章为占位内容，基于真实项目经历撰写，可自行替换
