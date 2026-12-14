/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：MySQL 连接池与统一响应工具
 */
"use strict";

require("dotenv").config();
const mysql = require("mysql2/promise");

const sun_pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "123456",
  database: process.env.DB_NAME || "sun_mineral_db",
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4",
  // MySQL 8 默认 caching_sha2_password，本地明文连接需允许取回服务器公钥
  allowPublicKeyRetrieval: true,
  dateStrings: true,
  decimalNumbers: true
});

async function sun_query(sun_sql, sun_params) {
  const [sun_rows] = await sun_pool.query(sun_sql, sun_params || []);
  return sun_rows;
}

function sun_ok(res, data, message) {
  res.json({ code: 0, message: message || "ok", data: data === undefined ? null : data });
}

function sun_fail(res, code, message) {
  res.status(code === 401 ? 401 : 200).json({ code: code, message: message, data: null });
}

// 统一包裹异步路由，避免每个接口写 try/catch
function sun_wrap(handler) {
  return function (req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(function (sun_error) {
      console.error("[sun_server] 接口异常：", sun_error.sqlMessage || sun_error.message);
      sun_fail(res, 500, "服务异常：" + (sun_error.sqlMessage || sun_error.message));
    });
  };
}

module.exports = { sun_pool, sun_query, sun_ok, sun_fail, sun_wrap };
