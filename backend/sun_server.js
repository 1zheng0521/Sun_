/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：本地后台服务（Express）。托管 frontend 静态页面，并提供 MySQL 连接测试接口。
 *      浏览器无法直连 MySQL，故由本服务代为建立连接，变量命名以 sun_ 开头。
 */
"use strict";

const path = require("path");
const express = require("express");
const mysql = require("mysql2/promise");

const sun_app = express();
const sun_port = Number(process.env.PORT || 5173);
const sun_mysql_host = process.env.MYSQL_HOST || "127.0.0.1";
const sun_mysql_port = Number(process.env.MYSQL_PORT || 3306);

sun_app.use(express.json());
sun_app.use(express.static(path.join(__dirname, "..", "frontend")));

// 数据库连接测试：POST /api/sun_database_connect
sun_app.post("/api/sun_database_connect", async (req, res) => {
  const sun_body = req.body || {};
  const sun_user = typeof sun_body.user === "string" ? sun_body.user.trim() : "";
  const sun_password = typeof sun_body.password === "string" ? sun_body.password : "";

  if (!sun_user || !sun_password) {
    console.warn("[sun_server] 连接请求缺少用户名或密码");
    res.status(400).json({ ok: false, message: "请输入用户名和密码" });
    return;
  }

  let sun_connection = null;

  try {
    sun_connection = await mysql.createConnection({
      host: sun_mysql_host,
      port: sun_mysql_port,
      user: sun_user,
      password: sun_password,
      connectTimeout: 5000,
      // MySQL 8 默认使用 caching_sha2_password，本地明文连接需允许获取服务端公钥，
      // 否则首次完整认证会直接报 PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED，掩盖真正的密码错误
      allowPublicKeyRetrieval: true
    });

    const sun_rows = await sun_connection.query("SELECT VERSION() AS version, DATABASE() AS db");
    const sun_info = sun_rows[0][0];

    console.log(
      `[sun_server] MySQL 连接成功 | 用户：${sun_user} | 地址：${sun_mysql_host}:${sun_mysql_port} | 版本：${sun_info.version}`
    );

    res.json({
      ok: true,
      message: "数据库连接成功",
      user: sun_user,
      host: sun_mysql_host,
      port: sun_mysql_port,
      version: sun_info.version,
      database: sun_info.db
    });
  } catch (sun_error) {
    console.error(`[sun_server] MySQL 连接失败 | 用户：${sun_user} | ${sun_error.code} ${sun_error.message}`);

    res.json({
      ok: false,
      message: `数据库连接失败：${sun_error.code ? sun_error.code + " " : ""}${sun_error.message}`,
      code: sun_error.code || ""
    });
  } finally {
    if (sun_connection) {
      await sun_connection.end().catch(function () {});
    }
  }
});

sun_app.listen(sun_port, function () {
  console.log("======================================================");
  console.log("  校园二手交易平台 - 本地服务已启动");
  console.log(`  页面地址：http://localhost:${sun_port}/`);
  console.log(`  MySQL  ：${sun_mysql_host}:${sun_mysql_port}`);
  console.log("  关闭本窗口即停止服务");
  console.log("======================================================");
});
