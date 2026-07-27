# CJ.EXE — Anime Code-Runner Design System

> 原创程序员二次元 × 赛博任务终端。目标不是“动漫装饰”，而是让 HR 在 5 秒内读懂身份，并用高辨识度场景记住作品。

## 视觉基准

- [首屏 / About](concepts/01-hero-about.png)
- [Skills / Journey](concepts/02-skills-journey.png)
- [Work / Archive / Writing](concepts/03-work-archive-writing.png)
- [Life / Contact](concepts/04-life-contact.png)

## 设计原则

1. **人物是气氛，履历是主角。** 原创 anime 角色只占据首屏右侧；姓名、定位、作品入口保持代码原生且拥有最高对比度。
2. **终端结构代替普通卡片。** 使用锐角切口、细线 HUD、任务节点、部署舱、记忆轨；禁止默认圆角卡片网格。
3. **颜色像信号，不像灯带。** 青色用于交互与路径，洋红用于当前状态与边缘，电黄只用于在线/实时标记。
4. **动态必须解释层级。** 入场、路径推进、部署舱景深、胶片聚焦、联系能量线均服务于阅读顺序。
5. **真实内容不进入图像。** 姓名、项目名、履历、按钮和照片说明全部由 HTML 呈现；图像仅承担角色与环境。

## 核心令牌

| 角色 | 值 |
|---|---|
| Void | `#030712` |
| Deep Panel | `#06101e` |
| Cyan Signal | `#27f4ff` |
| Magenta Active | `#ff3bd4` |
| Yellow Live | `#ffd426` |
| Primary Text | `#f5f8ff` |
| Muted Text | `#8b9ab5` |
| HUD Line | `rgba(102, 215, 255, .20)` |

字体分三层：展示标题使用压缩型系统字体栈；中文正文使用几何系统无衬线；状态与元数据使用等宽系统字体。页面不依赖外部字体网络。

## 容器与节奏

- 桌面内容宽度 `1320px`，左侧 `80px` 固定章节轨；移动端隐藏章节轨。
- Section 垂直节奏为 `132px / 118px`，移动端收敛为 `84px / 72px`。
- 交互容器统一 `16px` 锐角切口，边框 1px；不使用通用圆角和厚重投影。
- Work 使用 12 列不规则部署舱；Journey 使用单一任务路径；Life 使用横向真实照片轨。

## 动效

- Hero：角色景深入场、指针视差、扫描线。
- Navigation：真实滚动进度与章节状态。
- Skills/Journey：行级显现、路径推进、当前任务脉冲。
- Work：指针景深、预览放大、洋红边缘追踪。
- Life/Contact：胶片聚焦、计数滚动、联系能量线与磁性邮箱。
- `prefers-reduced-motion: reduce`：全部连续动画、视差、自动轮播停止，内容立即全显。

## 禁止项

- 不使用现成动漫 IP、品牌角色、虚构履历或虚构项目指标。
- 不使用满屏霓虹网格、漂浮光球、不可读微字、重复 Bento 卡片或无意义图标墙。
- 不允许动效依赖 CDN；GSAP 与 ScrollTrigger 必须本地加载。
