# 校园二手交易平台

- **姓名**：孙家政
- **学号**：24001011001
- **项目名称**：校园二手交易平台
- **项目类别**：模仿（参考闲鱼二手交易类站点）
- **技术栈**：原生 HTML / CSS / JavaScript + Supabase（数据库与鉴权）

## 项目结构

```
.
├─ frontend/              # 前端（原生 HTML / CSS / JavaScript）
│  ├─ index.html          # 首页：署名信息 + 页面导航 + canvas 背景动画
│  ├─ database.html       # 数据库连接页：用户名/密码 → 连接 MySQL
│  ├─ css/
│  │  └─ sun_style.css    # 页面样式
│  ├─ js/
│  │  ├─ sun_canvas.js    # canvas 粒子背景动画
│  │  ├─ sun_database.js  # 数据库连接页交互
│  │  ├─ sun_supabase.js  # Supabase 客户端初始化
│  │  └─ vendor/
│  │     └─ supabase.js   # supabase-js 本地副本（由 npm 包复制，非 CDN 引用）
│  ├─ fonts/              # iconfont 图标文件（预留）
│  └─ images/             # 图片资源（预留）
├─ backend/
│  └─ sun_server.js       # 本地后台（Express）：托管前端 + MySQL 连接测试接口
├─ package.json
├─ sun_run.bat            # 一键启动本地服务并打开首页（UTF-8）
├─ .gitignore
├─ AGENTS.md              # 项目开发规则
├─ sunjiazheng_prompt.md  # AI 开发指令记录（追加写入）
└─ sun_database.md        # 数据库 SQL 记录（追加写入，建表后生成）
```

## 本地运行

**方式一：双击 `sun_run.bat`**（推荐，Windows）

脚本会自动切换 UTF-8 字符集、检查 Node.js、缺少依赖时自动 `npm install`，
启动本地服务并在 3 秒后自动打开前端首页；关闭窗口即停止服务。

**方式二：命令行**

```bash
npm install        # 安装依赖
npm run dev        # 启动本地服务（Express），默认 http://localhost:5173
```

服务由 `backend/sun_server.js` 提供：既托管 `frontend/` 静态页面，也提供 MySQL 连接接口。
需通过本地服务访问页面，**直接双击 HTML 文件无法调用接口**。

## 数据库连接页

访问 http://localhost:5173/database.html

- 默认用户名 `root`、密码 `123456`，服务器 `127.0.0.1:3306`（可用环境变量 `MYSQL_HOST` / `MYSQL_PORT` 覆盖）；
- 前端提交 `POST /api/sun_database_connect`，由后台用 `mysql2` 建立连接并执行 `SELECT VERSION()`；
- 成功显示绿色提示（含 MySQL 版本、主机、端口），失败显示红色提示（含错误码与原因）；
- 服务端与浏览器控制台均输出请求结果和错误信息。

## Supabase 配置

1. 在 Supabase 控制台创建项目，获取 `Project URL` 与 `anon public key`；
2. 填入 `frontend/js/sun_supabase.js` 中的 `url`、`anonKey`；
3. 页面加载后，通过全局对象 `window.sun_supabase` 调用数据库接口。

## 开发约定

- CSS 类名、JS 变量/函数名、数据库表名及字段统一以 `sun_` 开头；
- 每个文件头部包含姓名、学号、时间与大模型标注；
- 服务器返回的数据与错误信息统一输出到浏览器控制台；
- 新建 HTML 页面后需在 `frontend/index.html` 的「页面导航」中追加超链接入口。
