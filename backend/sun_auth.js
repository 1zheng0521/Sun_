/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：JWT 签发与登录/管理员鉴权中间件
 */
"use strict";

require("dotenv").config();
const jwt = require("jsonwebtoken");
const { sun_fail } = require("./sun_db");

const SUN_JWT_SECRET = process.env.JWT_SECRET || "sun_mineral_jwt_secret_2026";

function sun_sign_token(sun_user) {
  return jwt.sign(
    { id: sun_user.id, username: sun_user.username, role: sun_user.role, nickname: sun_user.nickname },
    SUN_JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function sun_read_token(req) {
  const sun_header = req.headers.authorization || "";
  const sun_match = sun_header.match(/^Bearer\s+(.+)$/i);
  return sun_match ? sun_match[1] : "";
}

// 必须登录：解析失败统一返回 401，前端拦截后跳登录页
function sun_require_login(req, res, next) {
  const sun_token = sun_read_token(req);
  if (!sun_token) {
    sun_fail(res, 401, "未登录");
    return;
  }
  try {
    req.sun_user = jwt.verify(sun_token, SUN_JWT_SECRET);
    next();
  } catch (sun_error) {
    sun_fail(res, 401, "登录状态已失效，请重新登录");
  }
}

// 必须为管理员
function sun_require_admin(req, res, next) {
  sun_require_login(req, res, function () {
    if (!req.sun_user || req.sun_user.role !== "admin") {
      sun_fail(res, 403, "无管理员权限");
      return;
    }
    next();
  });
}

// 可选登录：带了 token 就解析，用于详情页判定是否已收藏
function sun_optional_login(req, res, next) {
  const sun_token = sun_read_token(req);
  if (sun_token) {
    try {
      req.sun_user = jwt.verify(sun_token, SUN_JWT_SECRET);
    } catch (sun_error) {
      req.sun_user = null;
    }
  }
  next();
}

module.exports = { sun_sign_token, sun_require_login, sun_require_admin, sun_optional_login };
