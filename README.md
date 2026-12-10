# 浮港议会 Driftport

> **Driftport** is an original browser board game of hidden role drafting and city building, set in a sky-port above a sea of clouds. Play solo against 3–5 AI opponents (4–6 seats). The AI uses belief tracking and information-set Monte Carlo tree search (SO-ISMCTS). Each NPC has its own personality and dialogue. React + TypeScript, pure frontend, no server.

《浮港议会》是一款原创网页桌游，玩法是暗选角色加城市建造。你是云海浮港的一名行会会长，和 3–5 名 AI 会长争夺议会席位（4–6 人局）。每轮所有人暗选一个角色，再按钟序依次行动：拿金、抽牌、建造、发动角色能力。有人建满 7 座建筑后，打完当轮即终局，分数最高者获胜。

**在线试玩：<https://ubik42.github.io/driftport/>**（桌面浏览器，建议 1280×720 以上）

![议会桌：星盘钟序盘、NPC 席位与扇形手牌](docs/screenshots/02-table.jpg)

## 特点

- **8 个原创角色**：雾行者、掮客、织图师、港督、风祭司、学者、营造师、守望官。各有钟序与能力，能力之间互相牵制。
- **66 张建筑牌**：五种颜色（商埠、风祠、星学、卫所、奇观），每种常规建筑都有专属插画，另有 12 座效果各异的奇观。
- **8 位 AI 会长**：每位都有性格、说话风格与人际关系，会根据局势吐槽、试探、记仇。可选接入 Claude API 生成即兴台词，API key 只保存在本机浏览器。
- **四档难度**：
  - 新手、标准：启发式效用模型。
  - 老练、大师：信念推断加 SO-ISMCTS 搜索，单步思考不超过约 0.6 秒。
- **观战与思考气泡**：可以只看 AI 对局，打开"思考"可看到每位 NPC 对其他人角色的推断。
- **完整的表现层**：WebAudio 合成的音效与环境音，金币和卡牌在桌面上实际飞行，角色揭示、雾封、征调都有演出。终局有唱票仪式和本局回顾。
- **新手友好**：10 步导览，情境提示，以及装帧风格的规则手册（含示例回合）。

## 截图

| 标题画面 | 选角 |
| --- | --- |
| ![标题画面：云海上的浮港与金字标题](docs/screenshots/01-title.jpg) | ![选角弹层：大幅角色卡与能力说明](docs/screenshots/03-draft.jpg) |
| **终局计票** | **规则手册** |
| ![终局计票：名次、分项得分与冠军台词](docs/screenshots/04-score.jpg) | ![规则手册：目录与章节页](docs/screenshots/05-rules.jpg) |

## 本地运行

需要 Node.js 20.19 以上（开发时用 24）。

```bash
npm install
npm run dev      # 开发服务器 http://localhost:5173
npm run build    # 生产构建，输出到 dist/
npx vitest run   # 引擎与 AI 测试
npm run deploy   # 构建并发布到 gh-pages 分支（GitHub Pages）
```

AI 对战统计（无界面锦标赛，多线程）：

```bash
npx tsx scripts/sim.ts --games 200 --players 5 --matchups master-vs-normal
```

## AI 强度

5 人局，每组 160 局，基线胜率 20%：

| 对局 | 胜率 |
| --- | --- |
| 标准 vs 随机 | 90.6% |
| 老练 vs 标准 | 46.9% |
| 大师 vs 标准 | 50.6% |

平衡性：5 名标准 AI 自对弈 3000 局，各角色与获胜的关联值在 0.85–1.29 之间。调整记录见 [docs/SPEC.md](docs/SPEC.md) 第 11、12 节。

## 结构

```
src/engine/   纯函数规则引擎：确定性随机数、合法行动展开、隐藏信息视图
src/ai/       信念模型、启发式策略、SO-ISMCTS、NPC 性格与台词
src/content/  NPC 人设、关系、规则文本、风味文字
src/art/      SVG 程序化美术：建筑、角色、肖像、桌面
src/ui/       React 界面、动效导演、引导与终局
src/audio/    WebAudio 程序化音效与环境音
docs/         规则规格（SPEC.md）与美术方向（ART_DIRECTION.md）
```

## 许可

[MIT](LICENSE)。游戏的规则、角色、美术与文字均为本项目原创。
