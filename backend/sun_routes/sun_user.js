/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：用户接口（图形验证码、注册、登录、资料、收藏）
 */
"use strict";

const express = require("express");
const bcrypt = require("bcryptjs");
const svgCaptcha = require("svg-captcha");
const { sun_query, sun_ok, sun_fail, sun_wrap } = require("../sun_db");
const { sun_sign_token, sun_require_login } = require("../sun_auth");

const sun_user_router = express.Router();

// 验证码内存缓存：captchaId -> { text, expireAt }
const sun_captcha_store = new Map();
const SUN_CAPTCHA_TTL = 5 * 60 * 1000;

function sun_clean_captcha() {
  const sun_now = Date.now();
  sun_captcha_store.forEach(function (sun_item, sun_key) {
    if (sun_item.expireAt < sun_now) {
      sun_captcha_store.delete(sun_key);
    }
  });
}

// 图形验证码
sun_user_router.get(
  "/captcha",
  sun_wrap(async function (req, res) {
    sun_clean_captcha();
    const sun_captcha = svgCaptcha.create({
      size: 4,
      noise: 2,
      color: true,
      background: "#101a2e",
      ignoreChars: "0o1iIl",
      width: 110,
      height: 40
    });
    const sun_id = "cap_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    sun_captcha_store.set(sun_id, { text: sun_captcha.text.toLowerCase(), expireAt: Date.now() + SUN_CAPTCHA_TTL });
    console.log("[sun_user] 生成验证码：" + sun_id + " => " + sun_captcha.text);
    sun_ok(res, { captchaId: sun_id, svg: sun_captcha.data });
  })
);

// 注册
sun_user_router.post(
  "/user/register",
  sun_wrap(async function (req, res) {
    const sun_body = req.body || {};
    const sun_username = String(sun_body.username || "").trim();
    const sun_password = String(sun_body.password || "");
    const sun_nickname = String(sun_body.nickname || "").trim();
    const sun_email = String(sun_body.email || "").trim();

    if (!/^[a-zA-Z][a-zA-Z0-9_]{3,19}$/.test(sun_username)) {
      sun_fail(res, 400, "用户名需以字母开头，4-20 位字母、数字或下划线");
      return;
    }
    if (sun_password.length < 6 || sun_password.length > 20) {
      sun_fail(res, 400, "密码长度需为 6-20 位");
      return;
    }
    if (sun_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sun_email)) {
      sun_fail(res, 400, "邮箱格式不正确");
      return;
    }

    const sun_exists = await sun_query("SELECT id FROM sun_user WHERE username = ?", [sun_username]);
    if (sun_exists.length) {
      sun_fail(res, 400, "用户名已被注册");
      return;
    }

    const sun_hash = bcrypt.hashSync(sun_password, 10);
    const sun_result = await sun_query(
      "INSERT INTO sun_user (username, password_hash, nickname, email, role, status) VALUES (?, ?, ?, ?, 'user', 1)",
      [sun_username, sun_hash, sun_nickname || sun_username, sun_email]
    );
    console.log("[sun_user] 注册成功：" + sun_username + "，id=" + sun_result.insertId);
    sun_ok(res, { id: sun_result.insertId, username: sun_username }, "注册成功");
  })
);

// 登录（含验证码校验）
sun_user_router.post(
  "/user/login",
  sun_wrap(async function (req, res) {
    const sun_body = req.body || {};
    const sun_username = String(sun_body.username || "").trim();
    const sun_password = String(sun_body.password || "");
    const sun_captcha_id = String(sun_body.captchaId || "");
    const sun_captcha_code = String(sun_body.captchaCode || "").trim().toLowerCase();

    if (!sun_username || !sun_password) {
      sun_fail(res, 400, "请输入用户名和密码");
      return;
    }

    if (!sun_captcha_id || !sun_captcha_code) {
      sun_fail(res, 400, "请输入图形验证码");
      return;
    }
    const sun_record = sun_captcha_store.get(sun_captcha_id);
    if (!sun_record || sun_record.expireAt < Date.now()) {
      sun_fail(res, 400, "验证码已过期，请刷新");
      return;
    }
    if (sun_record.text !== sun_captcha_code) {
      sun_fail(res, 400, "验证码错误");
      return;
    }
    sun_captcha_store.delete(sun_captcha_id);

    const sun_rows = await sun_query("SELECT * FROM sun_user WHERE username = ?", [sun_username]);
    if (!sun_rows.length) {
      sun_fail(res, 400, "用户不存在");
      return;
    }
    const sun_user = sun_rows[0];
    if (sun_user.status !== 1) {
      sun_fail(res, 403, "账号已被禁用，请联系管理员");
      return;
    }
    if (!bcrypt.compareSync(sun_password, sun_user.password_hash)) {
      sun_fail(res, 400, "密码错误");
      return;
    }

    await sun_query("UPDATE sun_user SET last_login_at = NOW() WHERE id = ?", [sun_user.id]);
    const sun_token = sun_sign_token(sun_user);
    console.log("[sun_user] 登录成功：" + sun_username + "，角色：" + sun_user.role);
    sun_ok(
      res,
      {
        token: sun_token,
        user: {
          id: sun_user.id,
          username: sun_user.username,
          nickname: sun_user.nickname,
          email: sun_user.email,
          avatar: sun_user.avatar,
          role: sun_user.role
        }
      },
      "登录成功"
    );
  })
);

// 当前用户资料
sun_user_router.get(
  "/user/profile",
  sun_require_login,
  sun_wrap(async function (req, res) {
    const sun_rows = await sun_query(
      "SELECT id, username, nickname, email, avatar, role, created_at, last_login_at FROM sun_user WHERE id = ?",
      [req.sun_user.id]
    );
    if (!sun_rows.length) {
      sun_fail(res, 404, "用户不存在");
      return;
    }
    const sun_fav_count = await sun_query("SELECT COUNT(*) AS total FROM sun_favorite WHERE user_id = ?", [
      req.sun_user.id
    ]);
    const sun_data = sun_rows[0];
    sun_data.favorite_count = sun_fav_count[0].total;
    sun_ok(res, sun_data);
  })
);

// 收藏 / 取消收藏
sun_user_router.post(
  "/favorite/toggle",
  sun_require_login,
  sun_wrap(async function (req, res) {
    const sun_mineral_id = Number((req.body || {}).mineralId) || 0;
    if (!sun_mineral_id) {
      sun_fail(res, 400, "缺少矿石 id");
      return;
    }
    const sun_exists = await sun_query("SELECT id FROM sun_favorite WHERE user_id = ? AND mineral_id = ?", [
      req.sun_user.id,
      sun_mineral_id
    ]);

    if (sun_exists.length) {
      await sun_query("DELETE FROM sun_favorite WHERE id = ?", [sun_exists[0].id]);
      sun_ok(res, { favorited: false }, "已取消收藏");
      return;
    }

    await sun_query("INSERT INTO sun_favorite (user_id, mineral_id) VALUES (?, ?)", [
      req.sun_user.id,
      sun_mineral_id
    ]);
    sun_ok(res, { favorited: true }, "收藏成功");
  })
);

// 我的收藏列表
sun_user_router.get(
  "/favorite/list",
  sun_require_login,
  sun_wrap(async function (req, res) {
    const sun_rows = await sun_query(
      `SELECT f.id AS favorite_id, f.created_at AS favorite_at,
              m.id, m.name, m.en_name, m.formula, m.hardness, m.color, m.image, m.summary,
              c.name AS category_name
         FROM sun_favorite f
         JOIN sun_mineral m ON m.id = f.mineral_id
         LEFT JOIN sun_category c ON c.id = m.category_id
        WHERE f.user_id = ?
        ORDER BY f.created_at DESC`,
      [req.sun_user.id]
    );
    sun_ok(res, sun_rows);
  })
);

module.exports = sun_user_router;
