# 动效优化进度

- 目标：让 HR 在前 5 秒识别“AI Agent + 全栈”，并以 4–5 个克制动效形成记忆点。
- 顺序：基线 → 动效导演系统 → Hero/导航/经历/作品/生活 → 双端与减弱动画 QA。
- 技术：纯静态结构不变；GSAP + ScrollTrigger 为增强层，原生逻辑负责无 CDN 降级。
- 设计：沿用“午夜航站楼”色彩、字体、登机牌、航线与胶片，不新增可见文案。
- 内容：履历、作品链接、21 张照片和音乐功能全部保留。
- 最大风险：滚动显现导致全页截图中未进入视口的内容保持隐藏；需确保 QA 可滚动触发且无 JS 时可读。
- 基线：8 sections / 45 reveal / 11 keyframes / 21 life shots；node --check 通过。
- 基线截图：`/tmp/blog-before.png`，1440 × 9192。
- 动效导演系统：GSAP + ScrollTrigger 增强；IntersectionObserver/CSS 负责 CDN 失败降级。
- 招聘记忆点：1.1 秒 Hero 入场、顶部航程进度/区块定位、经历航线、作品景深、生活聚焦。
- 性能：pointermove 与横向滚动均经 requestAnimationFrame 节流；动画只用 transform/opacity。
- 无障碍：focus-visible、aria-current、aria-live；减弱动画下内容全显、轮播和连续动画停止。
- QA：1440×900 与 390×844 横向溢出均为 0；正常模式控制台错误为 0。
- 生活区：21 张保留；拖拽、上一张/下一张、计数和 3.5 秒轮播已实测，末两张导航修正。
- 降级：阻断 GSAP CDN 后 Hero 与 About 仍可读；减弱动画下 45 个 reveal 全显且 4.2 秒内轮播不移动。
- 最终截图：`/tmp/blog-after-desktop.png`（1440×9192）、`/tmp/blog-after-mobile.png`（390×13893）。
- 视觉复核：首屏文案零增删；暗色/紫罗兰配给、字体、开放式容器、作品 SVG、生活照片均保持原设计。
- 修正记录：全页截图隐藏内容、未节流指针事件、经历航线缺少推进反馈、生活末张无法逐张回退。
