# 帕金森监护机器人 · AI 监护台 Demo v0.2

React + Tailwind CSS v4 + Lucide React + Recharts

## 功能

| 模块 | 能力 |
|------|------|
| 左栏波形 | Recharts 实时滚动 AreaChart，随患者切换振幅 |
| 中栏对话 | 模拟 AI 流式打字；支持 OpenAI 兼容 API |
| 右栏健康 | 三位患者独立指标 / 用药 / 康复 / 风险 |
| 顶栏 | 每秒刷新时钟、患者下拉切换、告警铃铛 |
| 告警条 | 顶部横幅 + 铃铛列表，可关闭 |

## 启动

```bash
cd parkinson-care-demo
npm install
npm run dev
```

## 接入 DeepSeek（大白对话）

复制 `.env.example` 为 `.env`：

```
VITE_DEEPSEEK_API_KEY=sk-你的DeepSeek密钥
```

用户在对话框回复时，将调用 DeepSeek 流式接口；System Prompt 为专业陪护机器人「大白」。未配置 Key 时自动降级为本地模拟回复。

核心实现见 `src/api/deepseek.js`。

## 演示技巧

- 默认患者 **王大爷（王先生）**：点击左侧 **「模拟加剧」** 可强制高频震颤，约 3 秒后触发大白主动用药询问
- 配置 DeepSeek 后，在中间栏回复，由 **大白** 实时生成温暖简洁的回复
- 顶栏切换其他患者，数据与对话联动刷新
- 输入「开始训练」「服药」「联系家属」或「跌倒」体验不同回复与告警
