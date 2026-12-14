# 项目规则

## 项目定位
- 项目名称：地质矿石科普展示（PC 端）
- 端：PC 端（桌面版，固定 1280px 及以上宽度，不做移动端适配）；页头为顶部横向导航，不使用底部 Tab
- 后端路径：路径 A（真实后端 Node + Express + 真实数据库 MySQL）

## 项目结构与技术栈
- 前端：`frontend/` 目录，原生 HTML、CSS、JavaScript（ES6+）
  - `frontend/` 下建 `css/`、`js/`、`fonts/`、`images/`、`admin/` 子目录
  - `fonts/` 存放 iconfont 图标文件（如果有）
  - 第三方库放 `frontend/js/vendor/`，一律本地副本，禁止 CDN
- 后端：`backend/` 目录，Express + mysql2
  - `backend/sun_server.js` 服务入口（静态托管 + 路由挂载）
  - `backend/sun_db.js` MySQL 连接池
  - `backend/sun_auth.js` JWT 与鉴权中间件
  - `backend/sun_routes/` 业务路由
- 数据库：MySQL 8.x，库名 `sun_mineral_db`，每个表里有 20 条有意义的模拟数据
- 依赖与密钥：`node_modules/`、`.env` 不入库；`.env` 中放数据库口令与大模型密钥

## 页面清单
- 前台（9 页）：`index.html` 首页、`list.html` 矿石图鉴、`detail.html` 详情、`search.html` 搜索、
  `login.html` 登录、`register.html` 注册、`profile.html` 我的、`about.html` 关于、`quiz.html` 知识小测
- 后台（5 页，单独计算）：`admin/login.html`、`admin/index.html` 仪表盘、
  `admin/mineral.html`、`admin/category.html`、`admin/user.html`
- 「我的」页面 `profile.html` 中必须提供管理端首页（`admin/index.html`）超链接入口

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 `sun_` 开头
- 每个文件头部包含注释块：
  ```
  姓名：孙家政 | 学号：24001011001 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}
  ```

## 记录文件（一律追加写入，禁止覆盖已有内容）
- `sunjiazheng_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- `sun_database.md`：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT）
- `24001011001-孙家政-interface.md`：接口文档，含路径、方法、请求参数与响应示例

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）；
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；
  文件名包含 `detail` 的页面除外
- 接口统一返回 `{ code, message, data }`；401 统一拦截并跳转 `login.html`
- 图片、图标、字体、第三方库全部本地，禁止任何 CDN 引用，禁止用带文字截图充当页面图片
