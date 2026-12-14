# 地质矿石科普展示（PC 端）· 中国地质博物馆

- **姓名**：孙家政
- **学号**：24001011001
- **项目名称**：地质矿石科普展示（PC 端）
- **项目类别**：自选（地质科普类站点）
- **技术栈**：原生 HTML / CSS / JavaScript（ES6+）+ Node + Express + MySQL + ECharts（本地副本）
- **大模型**：DeepSeek-V4.1-Flash（开发过程中使用）

## 一、项目概况

「中国地质博物馆」（教学演示站）是一个面向桌面端的矿物科普站点：以 20 种常见矿石标本为内容主体，提供分类图鉴、关键词搜索、
矿石详情（化学式 / 莫氏硬度 / 密度 / 颜色 / 成因 / 产地）、AI 讲解问答、收藏与知识小测；
后台管理端提供矿石 / 分类 / 用户三个实体的增删改查与真实数据驱动的仪表盘。

- 桌面版固定 1280px 及以上宽度，内容容器 1240px，四列矿石卡片栅格 + 顶部横向导航（首页 / 图鉴 / 搜索 / 小测 / 关于 / 我的）
- 视觉方向：参考中国地质博物馆官网（gmc.org.cn）——深灰页头 + 白色横向导航、
  首页「左侧大图轮播 + 右侧『馆藏精品』标题 / 简介 / 四个分类色块 / 拼贴卡片 + 酒红公告栏」版式、
  浅灰底白卡片、宋体居中栏目标题、紫灰色块标签（主色 #2f6ea8）
- 全部图片、图标、第三方库均为本地资源，**无任何 CDN 引用**

## 二、技术架构

```
浏览器（原生 HTML/CSS/JS）
   │  fetch + JWT（Authorization: Bearer）
   ▼
Express 服务（backend/sun_server.js，端口 5173）
   ├─ 静态托管 frontend/（含 admin/）
   ├─ 公共接口  /api/category、/api/mineral、/api/quiz
   ├─ 用户接口  /api/captcha、/api/user、/api/favorite（JWT）
   ├─ 后台接口  /api/admin/*（JWT + 管理员角色）
   └─ AI 接口   /api/ai/explain（服务端代理 OpenAI 兼容接口）
   ▼
MySQL 8.x（sun_mineral_db）
   sun_category / sun_mineral / sun_user / sun_favorite（各 20 条测试数据）
```

后端文件职责：

| 文件 | 说明 |
| --- | --- |
| `backend/sun_server.js` | 服务入口：统一响应、请求日志、静态托管、路由挂载、404/异常兜底 |
| `backend/sun_db.js` | mysql2 连接池、`sun_query` / `sun_ok` / `sun_fail` / `sun_wrap` |
| `backend/sun_auth.js` | JWT 签发与 `sun_require_login`、`sun_require_admin`、`sun_optional_login` |
| `backend/sun_routes/sun_public.js` | 分类、列表、详情、搜索、热门、小测 |
| `backend/sun_routes/sun_user.js` | 验证码、注册、登录、资料、收藏 |
| `backend/sun_routes/sun_admin.js` | 矿石 / 分类 / 用户 CRUD、仪表盘统计 |
| `backend/sun_routes/sun_ai.js` | AI 讲解代理与本地知识库降级 |

## 三、目录结构

```
.
├─ frontend/
│  ├─ index.html            # 首页：轮播、分类入口、热门与最新矿石、canvas 背景
│  ├─ list.html             # 矿石图鉴：分类选项卡 + 分页
│  ├─ detail.html           # 矿石详情：?id= 传参、属性表、AI 讲解、相关推荐
│  ├─ search.html           # 搜索：防抖检索 + 搜索历史（localStorage）
│  ├─ quiz.html             # 知识小测：接口取题、即时判分、最高分记录
│  ├─ about.html            # 关于：矿物学基础、莫氏硬度表、鉴定方法
│  ├─ login.html            # 登录：图形验证码 + JWT
│  ├─ register.html         # 注册：正则校验
│  ├─ profile.html          # 我的：用户信息、收藏、退出、管理端入口
│  ├─ 404.html              # 404 兜底页
│  ├─ css/
│  │  ├─ sun_base.css       # 设计变量、页头页脚、底部 Tab、卡片、表单、动效
│  │  └─ sun_admin.css      # 后台 PC 布局：侧边栏、表格、弹窗、登录卡
│  ├─ js/
│  │  ├─ sun_api.js         # fetch 封装、token 存取、401 拦截跳转
│  │  ├─ sun_ui.js          # Toast、确认框、轮播、canvas、滚动监听、模板
│  │  ├─ sun_home.js ... sun_quiz.js   # 各前台页面逻辑
│  │  ├─ vendor/echarts.min.js         # ECharts 本地副本
│  │  └─ admin/sun_admin_common.js     # 后台守卫、分页、弹窗
│  │     admin/sun_dashboard.js 等      # 后台各页面逻辑
│  ├─ images/
│  │  ├─ sun_mineral_01.svg … _20.svg  # 20 张矿石标本插画（本地生成，无文字）
│  │  ├─ sun_icons.svg                 # 本地 SVG 图标 sprite（30 个符号）
│  │  └─ sun_avatar_default.svg        # 默认头像
│  ├─ fonts/                # iconfont 预留目录
│  └─ admin/
│     ├─ login.html         # 后台登录
│     ├─ index.html         # 仪表盘（ECharts 两图 + Top6）
│     ├─ mineral.html       # 矿石管理
│     ├─ category.html      # 分类管理
│     └─ user.html          # 用户管理
├─ backend/                 # Express + mysql2 服务
├─ db/sun_schema.sql        # 建库建表与测试数据脚本
├─ sun_database.md          # SQL 执行记录（追加写入）
├─ sunjiazheng_prompt.md    # AI 开发指令记录（追加写入）
├─ 24001011001-孙家政-interface.md  # 接口文档
├─ AGENTS.md                # 项目开发规则
├─ sun_run.bat              # Windows 一键启动
└─ package.json
```

## 四、本地运行

### 1. 准备环境

- Node.js 18+（需要全局 `fetch`，AI 代理使用）
- MySQL 8.x，本地端口 3306

### 2. 配置 `.env`（不要提交）

```ini
PORT=5173
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=123456
DB_NAME=sun_mineral_db

JWT_SECRET=sun_mineral_jwt_secret_2026

# 留空则 AI 讲解自动降级为本地知识库（演示模式）
AI_BASE_URL=https://api.deepseek.com/v1/chat/completions
AI_API_KEY=
AI_MODEL=deepseek-chat
```

### 3. 初始化数据库

```bash
mysql -uroot -p < db/sun_schema.sql
```

### 4. 安装依赖并启动

```bash
npm install
npm start          # 或双击 sun_run.bat
```

- 前台：<http://localhost:5173/>
- 后台：<http://localhost:5173/admin/index.html>
- 源码仓库：<https://github.com/1zheng0521/Sun_>
- 线上静态演示版：<https://37pi25polvwh9wpztqg.traesite.cn/>（内置 20 种矿物与 8 个分类的数据快照，只读浏览；
  登录、收藏、AI 讲解与后台管理需本地运行）

### 5. 测试账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员 | admin | 123456 |
| 普通用户 | sun_user01 | 123456 |

## 五、页面清单

| 序号 | 页面 | 层级 | 主要功能 |
| --- | --- | --- | --- |
| 1 | `index.html` | 一级 | 轮播图、分类快捷入口、热门/最新矿石、canvas 粒子背景 |
| 2 | `list.html` | 二级 | 分类选项卡、分页、加载态 |
| 3 | `detail.html` | 三级 | `?id=` 取详情、属性表、AI 讲解、收藏、相关推荐 |
| 4 | `search.html` | 自选 | 关键词防抖搜索、搜索历史、热门关键词 |
| 5 | `login.html` | 必选 | 图形验证码、表单校验、token 保持 |
| 6 | `register.html` | 必选 | 正则校验、用户名唯一、bcrypt 加密 |
| 7 | `profile.html` | 必选 | 用户资料、我的收藏、退出登录、管理端入口 |
| 8 | `about.html` | 自选 | 矿物学基础、莫氏硬度表、肉眼鉴定法 |
| 9 | `quiz.html` | 自选 | 接口随机出题、即时判分、最高分 localStorage |

后台管理（不计入前台 8 页）：`admin/login.html`、`admin/index.html`（仪表盘）、`admin/mineral.html`、
`admin/category.html`、`admin/user.html`。

## 六、接口清单

完整参数与响应示例见 [24001011001-孙家政-interface.md](./24001011001-孙家政-interface.md)。

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| GET | `/api/category/list` | - | 分类列表（含各分类矿石数） |
| GET | `/api/mineral/list` | - | 矿石列表（page/size/categoryId） |
| GET | `/api/mineral/hot` | - | 热门矿石（按浏览量） |
| GET | `/api/mineral/detail?id=` | 可选 | 矿石详情 + 相关推荐 + 收藏状态 |
| GET | `/api/mineral/search` | - | 关键词搜索 |
| GET | `/api/quiz/questions` | - | 知识小测题目 |
| GET | `/api/captcha` | - | SVG 图形验证码 |
| POST | `/api/user/register` | - | 注册 |
| POST | `/api/user/login` | - | 登录（返回 JWT） |
| GET | `/api/user/profile` | 登录 | 当前用户资料 |
| POST | `/api/favorite/toggle` | 登录 | 收藏 / 取消收藏 |
| GET | `/api/favorite/list` | 登录 | 我的收藏 |
| GET/POST/PUT/DELETE | `/api/admin/mineral/*` | 管理员 | 矿石 CRUD |
| GET/POST/PUT/DELETE | `/api/admin/category/*` | 管理员 | 分类 CRUD |
| GET/POST/PUT/DELETE | `/api/admin/user/*` | 管理员 | 用户 CRUD |
| GET | `/api/admin/stat/overview` | 管理员 | 仪表盘统计 |
| POST | `/api/ai/explain` | - | 矿石 AI 讲解 |

## 七、大模型（LLM）调用说明

- **目的**：在矿石详情页针对具体矿物回答「成因、硬度、用途、成分」等科普问题，降低图文页面的理解门槛。
- **方式**：前端把 `mineralId` 与用户问题 `POST` 给 `/api/ai/explain`；后端从数据库取出该矿石的完整资料拼接
  Prompt，携带 `.env` 中的 `AI_API_KEY` 调用 OpenAI 兼容接口（默认 DeepSeek），返回 `{ answer, mode }`。
  密钥只存在于服务端 `.env`，前端源码与浏览器 Network 面板中均不可见。
- **降级**：未配置密钥或调用失败时，后端用本地知识库按问题类型（硬度 / 成因 / 成分 / 用途）生成回答，
  并返回 `mode = "local"`，页面标注「演示模式」。
- **效果**：详情页以对话气泡流式呈现，提供 4 个快捷问题，回答在 180 字以内、分点说明，适合移动端阅读。

## 八、开发规范要点

- CSS 类名、JS 变量/函数、数据库表名统一 `sun_` 前缀；每个文件头部含姓名、学号、时间、大模型名称注释。
- 接口统一返回 `{ code, message, data }`；前端 `sun_api.js` 统一处理 401 并跳转登录页。
- 服务器返回的数据与错误一律打印到浏览器控制台（`console.log` / `console.error`）。
- `sunjiazheng_prompt.md` 与 `sun_database.md` 采用追加写入，不覆盖历史记录。
- 图片、图标、字体、ECharts 全部本地，禁止 CDN，禁止用带文字截图充当页面图片。
