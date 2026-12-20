# 掌上主机 · Web GBA Emulator

浏览器里的 GBA 模拟器：免安装、跨平台、离线可玩。打开网页，拖入 ROM，即点即玩。

**在线访问**：https://gba.d111kc.top （部署中）

## 特性

- **免安装**：纯静态 Web 应用，桌面 / 手机浏览器直接运行，无需下载模拟器
- **游戏库**：ROM 导入后保存在浏览器 IndexedDB，按最近游玩排序，随时继续
- **存档不丢**：游戏内存档（SRAM/Flash）与即时存档（save state）均持久化在本地
- **离线游玩**：PWA + Service Worker，核心资源首次加载后可断网游玩已导入的 ROM
- **多输入**：键盘、USB/蓝牙手柄（Gamepad API）、移动端触屏虚拟按键
- **3:2 画幅**：画布按 GBA 原生比例铺满视口，`image-rendering: pixelated` 保留像素感

## 使用

```bash
pnpm install
pnpm dev        # 开发
pnpm build      # 构建产物在 dist/
pnpm preview    # 本地预览构建产物
```

1. 打开页面，把 `.gba` ROM 文件拖进虚线框（或点击选择文件）
2. 点「开始游戏」；首次加载需联网拉取模拟核心（约 3–6 MB，之后有缓存）
3. 存档 / 读档 / 金手指 / 按键映射都在游戏画面下方的模拟器菜单里

> **ROM 合法性**：本项目只提供模拟器壳，不分发任何游戏文件。请仅使用你合法拥有的游戏卡带自行备份的 ROM。

## 默认按键（桌面）

| GBA 按键 | 默认键盘 |
|----------|----------|
| 十字键 | 方向键 ↑ ↓ ← → |
| A | Z |
| B | X |
| Start | Enter |

完整映射（含 L/R、Select、手柄、连发）在模拟器菜单 → **控制设置** 中查看与修改。焦点提示：点击一次游戏画面即可锁定键盘输入。

## 技术栈

- **模拟核心**：[EmulatorJS](https://emulatorjs.org/) v4（mGBA WASM），经 CDN loader 加载，核心可替换
- **壳 UI**：TypeScript + Vite 6，无框架
- **存储**：IndexedDB（ROM Blob + 元数据）
- **PWA**：manifest + Service Worker（核心资源缓存优先，页面网络优先）

### 实现备注

- EmulatorJS 的键盘监听绑定在 `.ejs_parent` 容器上，焦点不在容器内时按键无效；本壳在游戏启动与舞台点击后自动把焦点移入该容器（`src/player.ts` 的 `focusGameArea`）
- EmulatorJS 实例无法在页面内安全销毁，返回游戏库采用整页刷新（`goHome`）
- Service Worker 仅在生产构建注册；改动缓存结构时需递增 `public/sw.js` 的 `CACHE` 版本号

## 许可

壳代码按 MIT 发布；模拟核心 EmulatorJS 为 GPL-3.0，由 CDN 按其自身许可分发。本项目与任天堂无关，不包含、不链接任何游戏资源。
