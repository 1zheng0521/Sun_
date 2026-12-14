/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：服务入口。托管 frontend 静态资源，挂载前台 / 用户 / 后台 / AI 路由。
 */
"use strict";

require("dotenv").config();
const path = require("path");
const express = require("express");

const { sun_pool } = require("./sun_db");
const sun_public_router = require("./sun_routes/sun_public");
const sun_user_router = require("./sun_routes/sun_user");
const sun_admin_router = require("./sun_routes/sun_admin");
const sun_ai_router = require("./sun_routes/sun_ai");

const sun_app = express();
const sun_port = Number(process.env.PORT || 5173);

sun_app.use(express.json({ limit: "1mb" }));
sun_app.use(express.urlencoded({ extended: false }));

// 请求日志
sun_app.use(function (req, res, next) {
  console.log(`[sun_server] ${req.method} ${req.originalUrl}`);
  next();
});

sun_app.use("/api", sun_public_router);
sun_app.use("/api", sun_user_router);
sun_app.use("/api/admin", sun_admin_router);
sun_app.use("/api", sun_ai_router);

sun_app.use(
  express.static(path.join(__dirname, "..", "frontend"), {
    extensions: ["html"],
    setHeaders: function (res) {
      res.setHeader("Cache-Control", "no-store");
    }
  })
);

// 404 与错误兜底
sun_app.use(function (req, res) {
  if (req.originalUrl.indexOf("/api/") === 0) {
    res.json({ code: 404, message: "接口不存在", data: null });
    return;
  }
  res.status(404).sendFile(path.join(__dirname, "..", "frontend", "404.html"), function (sun_err) {
    // 仅在 404 页面本身发送失败时兜底，避免响应头重复发送导致进程崩溃
    if (sun_err && !res.headersSent) {
      res.type("text/plain; charset=utf-8").send("404 页面不存在");
    }
  });
});

sun_app.use(function (sun_error, req, res, next) {
  console.error("[sun_server] 未捕获异常：", sun_error.message);
  res.json({ code: 500, message: "服务异常：" + sun_error.message, data: null });
});

sun_app.listen(sun_port, async function () {
  console.log("======================================================");
  console.log("  地质矿石科普展示（移动端） - 本地服务已启动");
  console.log(`  前台地址：http://localhost:${sun_port}/`);
  console.log(`  后台地址：http://localhost:${sun_port}/admin/index.html`);
  console.log("  关闭本窗口即停止服务");
  console.log("======================================================");
  try {
    const [sun_rows] = await sun_pool.query("SELECT COUNT(*) AS total FROM sun_mineral");
    console.log("[sun_server] MySQL 连接成功，矿石数据 " + sun_rows[0].total + " 条");
  } catch (sun_error) {
    console.error("[sun_server] MySQL 连接失败：" + sun_error.message);
  }
});
