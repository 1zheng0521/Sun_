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
│  ├─ css/
│  │  └─ yuan_style.css   # 页面样式
│  ├─ js/
│  │  ├─ yuan_canvas.js   # canvas 粒子背景动画
│  │  ├─ yuan_supabase.js # Supabase 客户端初始化
│  │  └─ vendor/
│  │     └─ supabase.js   # supabase-js 本地副本（由 npm 包复制，非 CDN 引用）
│  ├─ fonts/              # iconfont 图标文件（预留）
│  └─ images/             # 图片资源（预留）
├─ package.json
├─ yuan_run.bat           # 一键启动本地服务并打开首页（UTF-8）
├─ .gitignore
├─ AGENTS.md              # 项目开发规则
├─ yuanlei_prompt.md      # AI 开发指令记录（追加写入）
└─ yuan_database.md       # 数据库 SQL 记录（追加写入，建表后生成）
```

## 本地运行

**方式一：双击 `yuan_run.bat`**（推荐，Windows）

脚本会自动切换 UTF-8 字符集、检查 Node.js、缺少依赖时自动 `npm install`，
启动本地服务并在 3 秒后自动打开前端首页；关闭窗口即停止服务。

**方式二：命令行**

```bash
npm install        # 安装依赖
npm run dev        # 启动本地服务，默认 http://localhost:5173
```

也可直接用浏览器打开 `frontend/index.html`；使用 Supabase 登录等功能时请通过本地服务访问。

## Supabase 配置

1. 在 Supabase 控制台创建项目，获取 `Project URL` 与 `anon public key`；
2. 填入 `frontend/js/yuan_supabase.js` 中的 `url`、`anonKey`；
3. 页面加载后，通过全局对象 `window.yuan_supabase` 调用数据库接口。

## 开发约定

- CSS 类名、JS 变量/函数名、数据库表名及字段统一以 `yuan_` 开头；
- 每个文件头部包含姓名、学号、时间与大模型标注；
- 服务器返回的数据与错误信息统一输出到浏览器控制台；
- 新建 HTML 页面后需在 `frontend/index.html` 的「页面导航」中追加超链接入口。
