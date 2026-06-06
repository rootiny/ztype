## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层"
        "React 应用" --> "路由层 (React Router)"
        "路由层" --> "主菜单页"
        "路由层" --> "字母泡泡游戏页"
        "路由层" --> "单词冒险游戏页"
        "路由层" --> "键盘赛车游戏页"
        "路由层" --> "成就小屋页"
    end
    subgraph "状态管理层"
        "Zustand Store" --> "游戏状态"
        "Zustand Store" --> "进度数据"
        "Zustand Store" --> "设置数据"
    end
    subgraph "数据持久化层"
        "LocalStorage" --> "玩家昵称"
        "LocalStorage" --> "星星数量"
        "LocalStorage" --> "徽章记录"
        "LocalStorage" --> "最佳成绩"
    end
    "前端层" --> "状态管理层"
    "状态管理层" --> "数据持久化层"
```

## 2. 技术说明
- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 初始化工具：vite-init (react-ts 模板)
- 状态管理：Zustand
- 路由：React Router DOM
- 动画：Framer Motion
- 后端：无（纯前端应用，数据存储在 LocalStorage）
- 数据库：无（使用 LocalStorage 模拟持久化）

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 主菜单页，展示游戏模式选择和进度概览 |
| /bubble | 字母泡泡游戏页 |
| /adventure | 单词冒险游戏页 |
| /racing | 键盘赛车游戏页 |
| /achievements | 成就小屋页，展示徽章和统计 |

## 4. API 定义
无后端 API，所有数据通过 Zustand Store + LocalStorage 管理。

### 4.1 数据接口定义

```typescript
interface PlayerProfile {
  nickname: string;
  totalStars: number;
  badges: Badge[];
  createdAt: number;
}

interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlockedAt?: number;
}

interface GameScore {
  mode: 'bubble' | 'adventure' | 'racing';
  bestScore: number;
  totalPlays: number;
  totalCorrectKeys: number;
  totalWrongKeys: number;
}

interface GameState {
  currentMode: 'bubble' | 'adventure' | 'racing' | null;
  score: number;
  combo: number;
  maxCombo: number;
  lives: number;
  isPlaying: boolean;
  isPaused: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
}

interface BubbleGameData {
  bubbles: Bubble[];
  spawnInterval: number;
  fallSpeed: number;
}

interface Bubble {
  id: string;
  letter: string;
  x: number;
  y: number;
  color: string;
  size: number;
  popped: boolean;
}

interface AdventureGameData {
  currentWord: string;
  typedLetters: string[];
  correctLetters: string[];
  position: number;
  totalDistance: number;
  wordList: WordItem[];
}

interface WordItem {
  word: string;
  hint: string;
  emoji: string;
}

interface RacingGameData {
  speed: number;
  distance: number;
  totalDistance: number;
  currentLetter: string;
  letterQueue: string[];
}
```

## 5. 服务器架构图
无后端服务，纯前端应用。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "PlayerProfile" {
        string nickname
        number totalStars
        number createdAt
    }
    "Badge" {
        string id
        string name
        string icon
        string description
        number unlockedAt
    }
    "GameScore" {
        string mode
        number bestScore
        number totalPlays
        number totalCorrectKeys
        number totalWrongKeys
    }
    "PlayerProfile" ||--o{ "Badge" : "拥有"
    "PlayerProfile" ||--o{ "GameScore" : "记录"
```

### 6.2 游戏词库数据

字母泡泡游戏词库：
- 简单模式：A-Z 26 个字母随机出现
- 中等模式：常见双字母组合（如 AB, CD, ER）
- 困难模式：常见三字母组合

单词冒险游戏词库：
- 简单模式：3 字母单词（CAT, DOG, SUN, HAT, CUP）
- 中等模式：4 字母单词（FISH, BIRD, STAR, MOON, TREE）
- 困难模式：5 字母单词（APPLE, HOUSE, WATER, LIGHT, CLOUD）

键盘赛车游戏词库：
- 简单模式：单字母快速出现
- 中等模式：双字母组合
- 困难模式：短单词
