# Web Story Runtime：技术选型与架构提案

- 状态：RESEARCH / ADR proposal（不是已验证 Provider）
- 目标归属：Motion Runtime OS
- 上游触发：Google DemoLab nano-banana-parallax
- 原则：吸收摄影叙事能力，不复制其 Gemini 专属生成与单体脚本架构。

## 1. 决策摘要

**不在 SkillHub 再造一套 Parallax Runtime。** Motion Runtime OS 已有导演意图、Storyboard、Scene Graph、Provider Router、Artifact Manifest、质量门禁与独立审查；README 已将 HTML Motion 列为计划中的 Provider。Web Story 应作为 Motion Runtime OS 的新输出域，而不是再建一个孤立系统。

但不能把现有时间轴 MotionIR 直接硬套到网页滚动：视频时间是连续播放时钟，网页叙事是用户可逆、可中断、由滚动位置驱动的进度。故建议建立独立的 WebStoryIR，复用上层导演/叙事方法、素材来源与资产证据原则、Provider 治理和 QA 纪律；通过独立 Web Story adapter 输出静态网站。不要破坏现有 MotionIR 或 Remotion / HyperFrames 路径。

## 2. 技术候选比较

| 候选 | 擅长 | 不擅长/风险 | 当前定位 |
|---|---|---|---|
| CSS Scroll-driven Animations | 简单 reveal、进度条、轻量视差；浏览器原生、无需 JS | 复杂 pin / 多段时间线 / snap 编排能力有限；旧浏览器需静态降级 | 默认底座 / Progressive Enhancement |
| GSAP + ScrollTrigger | pin、scrub、snap、跨元素编排、响应式断点、非 React 也可用 | 必须处理组件卸载清理、刷新测量、滚动容器、复杂场景回归；需单独核对 Standard License | 第一候选主编排器，等待实测 |
| Motion | React UI 内滚动进度、手势、状态过渡；可在支持时使用浏览器 ScrollTimeline | 复杂 pinning / 长篇场景导演不如专用 ScrollTrigger 合适 | React 界面局部动画，不作为主编排器 |
| Lenis | 可选平滑滚动、与 GSAP/WebGL 同步 | 不是场景编排器；增加滚动行为变量；iOS 触控、嵌套滚动、iframe、Safari 等限制 | 默认不启用，仅 A/B 证明体验收益后选用 |
| Three.js / R3F | 真正 3D 摄影机、空间、粒子、实时材质 | 包体、GPU、移动设备功耗与可访问性成本；对普通 2.5D PNG 分层是过度工程 | 只有真实 3D 需求才启用 |
| 原生 sticky + transforms | 低依赖、简单固定场景与层移动 | 多段 pin/snap/复杂测量维护成本高 | 简单作品优先 |

### 选型原则

GSAP 若进入对照实验，优先复用集团 SkillHub 已固定的官方维护者 Agent Skills：`skills/_upstream/greensock-gsap-skills/`（`greensock/gsap-skills` @ `aed9cfd3277740755f6bfc1155c7aa645403b760`，MIT）。其中 ScrollTrigger、Timeline、React cleanup 和 Performance 的基础知识不由 Motion Runtime OS 重复维护；本仓只维护 WebStoryIR、Provider contract、资产生命周期和 QA。官方 Skill 对 GSAP 的推荐倾向不等于集团选型结论。


1. 先判断能否用原生 CSS / sticky 完成；不需要库就不加库。
2. 需要多个场景 pin、scroll scrub、snap、精确时间线时，优先验证 GSAP ScrollTrigger。
3. 已有 React 产品的 UI 反馈/手势使用 Motion，不要让 UI motion 与 Web Story 编排器争夺职责。
4. Lenis 不作为默认依赖；平滑滚动不是质量本身，原生滚动必须始终可用。
5. 只有需要真实 3D 场景、相机和几何交互时才引入 Three.js / R3F。
6. GSAP 当前为免费商业使用，但不是 OSI 标准 MIT/Apache 许可；正式采用前须按其 Standard License 核对集团产品分发/可视化编辑器等具体用法。不得只看 README 的“free”一句。

## 3. 与现有 Motion Runtime OS 的边界

Creative Director / Narrative Plan 分流为两条：

- MotionIR（time-driven）→ Remotion / HyperFrames → MP4 / Frames → Media QA。
- WebStoryIR（scroll-driven）→ HTML Web Story Provider → Static HTML/CSS/JS → Browser / Scroll QA。

共享：意图简报、叙事节拍、场景图概念、素材 provenance、哈希、Provider 发现/验证、Artifact 交付纪律、独立审查。

分开：时间单位与滚动进度、播放器状态与浏览器导航、视频输出与静态网站、音频/字幕时序与网页语义 DOM。不能为复用而把 WebStoryIR 塞进 MotionIR 的 duration/fps 语义。

SkillHub 只保留入口与方法路由；Motion Runtime OS 才是 Web Story schema、runtime adapter、资产管线和 QA 的专业真相源。

## 4. WebStoryIR 关键合同

新建 schemas/web-story-ir.schema.json 初稿，覆盖：页面画布与断点；scene 叙事职责与 0..1 滚动区间；scene pin 策略；多深度素材层、资产引用、alt、crop 策略与安全区；HTML heading/body/CTA；转场语义；reduced-motion、语义内容和键盘可操作性；素材 SHA-256、尺寸、Alpha、来源与处理步骤。

Schema 初稿只定义合同，尚未由 AJV/项目校验器运行；不得称为已验证。

## 5. 图像资产管线：保留职责分离

DemoLab 把 Gemini SDK、Sharp 资产处理与 QA 对比度函数放进同一模块，导致只运行 QA 也牵连图像 Provider。内部应拆成：

- ImageGenerationProvider：只负责模型调用、超时、限流、重试和来源记录；Gemini 只是可选实现。
- SegmentationProvider：仅当图像模型不支持真实 Alpha 时启用；明确输出 mask 与置信度，需人工/自动 QA。
- RasterAssetProcessor：Sharp 负责尺寸、颜色、Alpha 边缘、裁切、WebP/AVIF 导出和确定性哈希；不把它误认为语义抠图工具。
- AssetManifest：保存原始源文件、派生文件、哈希、尺寸、色彩空间、Alpha、模型/版本、prompt 版本、许可/所有权与处理历史。
- BrowserQA：不依赖任何图像生成 SDK；从 manifest 构建静态网页并检查。

尺寸不匹配必须明确选择 crop / contain / art-directed crop；拒绝默认 fit: fill 静默拉伸。对透明前景必须验证真实 Alpha 通道、边界和边缘伪影，不能只看 PNG/WebP 扩展名。

## 6. 首个验证实验（不先写完整系统）

同一份 3 场景、3 深度层、一个固定主角、一个移动版重构的 Web Story Brief，分别实现：

- A：CSS sticky + scroll-driven animation；
- B：GSAP ScrollTrigger；
- C：Motion useScroll（仅 React 版本）。

固定素材、文字、布局、滚动长度、设备、截图点和性能测量方法。Lenis 单独作为 B 的可选变量，不混入主对比；Three.js 不参与 2.5D 基线。

### 测量项

- 视觉：主体位置/遮挡、景别连续性、层次可信度、文字安全区、场景转场；
- 交互：原生滚动、锚点、键盘、触控、反向滚动、快速滚动、页面恢复；
- 兼容：桌面 Chromium/WebKit/Firefox、iOS Safari 真机或可验证环境、窄屏/短屏；
- 无障碍：reduced-motion 静态阅读、语义 DOM、alt、对比度、焦点顺序；
- 性能：JS/CSS transfer、LCP、CLS、INP、帧稳定性、GPU/内存、图片解码与并发；
- 可靠性：刷新/路由返回/字体加载/图片失败/窗口 resize/内容高度变化；
- 交付：clean checkout、无 API key、离线 build/serve、资产哈希完整。

### 反例

- 无 Alpha 的 RGB 图不能被当作透明前景；
- 图像比例不匹配不得拉伸；
- 关闭 JS 后至少保留有意义的静态叙事内容；
- reduced-motion 不得留下长距离强制 pin / scrub；
- 移动端不能只缩小桌面 4K 合成，必须有独立构图策略；
- 快速反向滚动不得闪屏或跳 scene；
- 图片加载失败不得留下黑洞/空白层；
- QA 不可用时状态必须是 NOT RUN，而非 PASS。

## 7. 当前实施决定

- NOW：在 Motion Runtime OS 内建立 WebStoryIR 和 Web Story adapter 的隔离实验；先做 CSS / GSAP / Motion 对照，不先确定唯一实现。
- LATER：Lenis（只有证明有收益且不损害原生滚动时）；Three.js（有真实 3D 需求时）。
- IGNORE：复制 DemoLab 的 Gemini-only 单体脚本架构；在 SkillHub 再建一套资产运行时；默认安装全部动效库。
- 不升级现有 HTML Motion Provider 为 VERIFIED；实验通过后再登记 capabilities 和 evidence。
- 不修改 MotionIR；不触碰已验证 Remotion / HyperFrames 路径。

## 8. 官方资料

- Gemini Nano Banana 3 transparent layers： https://docs.cloud.google.com/gemini/platform/models/capabilities/transparent-images
- OpenAI GPT Image transparent backgrounds： https://developers.openai.com/api/docs/guides/image-generation
- GSAP ScrollTrigger： https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- GSAP Standard License： https://gsap.com/standard-license
- Motion useScroll： https://motion.dev/docs/react-use-scroll
- Motion scroll animations： https://motion.dev/docs/react-scroll-animations
- Lenis： https://github.com/darkroomengineering/lenis
- CSS animation-timeline： https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline
- Sharp resize： https://sharp.pixelplumbing.com/api-resize/
- Sharp composite： https://sharp.pixelplumbing.com/api-composite/
- Playwright screenshots： https://playwright.dev/docs/screenshots