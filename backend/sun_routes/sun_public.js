/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：前台公共接口（分类、矿石列表/详情/搜索/热门、知识小测）
 */
"use strict";

const express = require("express");
const { sun_query, sun_ok, sun_fail, sun_wrap } = require("../sun_db");
const { sun_optional_login } = require("../sun_auth");

const sun_public_router = express.Router();

// 列表通用字段
const SUN_LIST_FIELDS =
  "m.id, m.name, m.en_name, m.formula, m.hardness, m.density, m.color, m.origin, m.summary, m.image, m.views, m.category_id";

// 分类列表
sun_public_router.get(
  "/category/list",
  sun_wrap(async function (req, res) {
    const sun_rows = await sun_query(
      `SELECT c.id, c.name, c.code, c.icon, c.description, c.sort_order,
              (SELECT COUNT(*) FROM sun_mineral m WHERE m.category_id = c.id AND m.status = 1) AS mineral_count
         FROM sun_category c
        ORDER BY c.sort_order ASC, c.id ASC`
    );
    sun_ok(res, sun_rows);
  })
);

// 矿石列表（分页 + 分类筛选）
sun_public_router.get(
  "/mineral/list",
  sun_wrap(async function (req, res) {
    const sun_page = Math.max(1, Number(req.query.page) || 1);
    const sun_size = Math.min(20, Math.max(1, Number(req.query.size) || 8));
    const sun_category_id = Number(req.query.categoryId) || 0;

    const sun_where = ["m.status = 1"];
    const sun_params = [];
    if (sun_category_id > 0) {
      sun_where.push("m.category_id = ?");
      sun_params.push(sun_category_id);
    }
    const sun_where_sql = "WHERE " + sun_where.join(" AND ");

    const sun_total_rows = await sun_query(
      `SELECT COUNT(*) AS total FROM sun_mineral m ${sun_where_sql}`,
      sun_params
    );

    const sun_rows = await sun_query(
      `SELECT ${SUN_LIST_FIELDS}, c.name AS category_name
         FROM sun_mineral m
         LEFT JOIN sun_category c ON c.id = m.category_id
         ${sun_where_sql}
        ORDER BY m.id ASC
        LIMIT ? OFFSET ?`,
      sun_params.concat([sun_size, (sun_page - 1) * sun_size])
    );

    sun_ok(res, {
      total: sun_total_rows[0].total,
      page: sun_page,
      size: sun_size,
      list: sun_rows
    });
  })
);

// 热门推荐（按浏览量）
sun_public_router.get(
  "/mineral/hot",
  sun_wrap(async function (req, res) {
    const sun_limit = Math.min(10, Math.max(1, Number(req.query.limit) || 4));
    const sun_rows = await sun_query(
      `SELECT ${SUN_LIST_FIELDS}, c.name AS category_name
         FROM sun_mineral m
         LEFT JOIN sun_category c ON c.id = m.category_id
        WHERE m.status = 1
        ORDER BY m.views DESC
        LIMIT ?`,
      [sun_limit]
    );
    sun_ok(res, sun_rows);
  })
);

// 矿石详情（含相关推荐与当前用户收藏状态）
sun_public_router.get(
  "/mineral/detail",
  sun_optional_login,
  sun_wrap(async function (req, res) {
    const sun_id = Number(req.query.id) || 0;
    if (!sun_id) {
      sun_fail(res, 400, "缺少矿石 id");
      return;
    }

    const sun_rows = await sun_query(
      `SELECT m.*, c.name AS category_name, c.code AS category_code
         FROM sun_mineral m
         LEFT JOIN sun_category c ON c.id = m.category_id
        WHERE m.id = ? AND m.status = 1`,
      [sun_id]
    );

    if (!sun_rows.length) {
      sun_fail(res, 404, "矿石不存在或已下架");
      return;
    }

    await sun_query("UPDATE sun_mineral SET views = views + 1 WHERE id = ?", [sun_id]);
    const sun_detail = sun_rows[0];
    sun_detail.views = sun_detail.views + 1;

    const sun_related = await sun_query(
      `SELECT ${SUN_LIST_FIELDS}
         FROM sun_mineral m
        WHERE m.status = 1 AND m.category_id = ? AND m.id <> ?
        ORDER BY m.views DESC
        LIMIT 4`,
      [sun_detail.category_id, sun_id]
    );

    let sun_favorited = false;
    if (req.sun_user) {
      const sun_fav = await sun_query(
        "SELECT id FROM sun_favorite WHERE user_id = ? AND mineral_id = ?",
        [req.sun_user.id, sun_id]
      );
      sun_favorited = sun_fav.length > 0;
    }

    sun_ok(res, { mineral: sun_detail, related: sun_related, favorited: sun_favorited });
  })
);

// 关键词搜索
sun_public_router.get(
  "/mineral/search",
  sun_wrap(async function (req, res) {
    const sun_kw = String(req.query.kw || "").trim();
    const sun_page = Math.max(1, Number(req.query.page) || 1);
    const sun_size = Math.min(20, Math.max(1, Number(req.query.size) || 8));

    if (!sun_kw) {
      sun_ok(res, { total: 0, page: sun_page, size: sun_size, list: [] });
      return;
    }

    const sun_like = "%" + sun_kw + "%";
    const sun_where_sql =
      "WHERE m.status = 1 AND (m.name LIKE ? OR m.en_name LIKE ? OR m.formula LIKE ? OR m.color LIKE ? OR m.origin LIKE ?)";
    const sun_params = [sun_like, sun_like, sun_like, sun_like, sun_like];

    const sun_total_rows = await sun_query(
      `SELECT COUNT(*) AS total FROM sun_mineral m ${sun_where_sql}`,
      sun_params
    );

    const sun_rows = await sun_query(
      `SELECT ${SUN_LIST_FIELDS}, c.name AS category_name
         FROM sun_mineral m
         LEFT JOIN sun_category c ON c.id = m.category_id
         ${sun_where_sql}
        ORDER BY m.views DESC
        LIMIT ? OFFSET ?`,
      sun_params.concat([sun_size, (sun_page - 1) * sun_size])
    );

    sun_ok(res, { total: sun_total_rows[0].total, page: sun_page, size: sun_size, list: sun_rows, kw: sun_kw });
  })
);

// 知识小测：基于矿石数据实时生成题目
sun_public_router.get(
  "/quiz/questions",
  sun_wrap(async function (req, res) {
    const sun_count = Math.min(10, Math.max(3, Number(req.query.count) || 5));
    const sun_rows = await sun_query(
      "SELECT id, name, formula, hardness, origin, color FROM sun_mineral WHERE status = 1 ORDER BY RAND() LIMIT ?",
      [sun_count]
    );
    const sun_all = await sun_query("SELECT name, hardness, formula, origin FROM sun_mineral WHERE status = 1");

    function sun_pick_options(sun_answer, sun_field) {
      var sun_seen = { };
      sun_seen[String(sun_answer)] = true;
      const sun_pool_values = sun_all
        .map(function (sun_item) {
          return sun_item[sun_field];
        })
        .filter(function (sun_value) {
          var sun_key = String(sun_value);
          if (sun_seen[sun_key]) {
            return false;
          }
          sun_seen[sun_key] = true;
          return true;
        });
      const sun_options = [sun_answer];
      while (sun_options.length < 4 && sun_pool_values.length) {
        const sun_index = Math.floor(Math.random() * sun_pool_values.length);
        sun_options.push(sun_pool_values.splice(sun_index, 1)[0]);
      }
      return sun_options.sort(function () {
        return Math.random() - 0.5;
      });
    }

    const sun_questions = sun_rows.map(function (sun_item, sun_index) {
      const sun_type = sun_index % 3;
      if (sun_type === 0) {
        const sun_answer = sun_item.hardness;
        return {
          id: sun_item.id,
          question: "矿物「" + sun_item.name + "」的莫氏硬度约为？",
          options: sun_pick_options(sun_answer, "hardness").map(String),
          answer: String(sun_answer)
        };
      }
      if (sun_type === 1) {
        const sun_answer = sun_item.formula;
        return {
          id: sun_item.id,
          question: "下列化学式中，属于「" + sun_item.name + "」的是？",
          options: sun_pick_options(sun_answer, "formula"),
          answer: sun_answer
        };
      }
      const sun_answer = sun_item.origin;
      return {
        id: sun_item.id,
        question: "「" + sun_item.name + "」的代表性产地是？",
        options: sun_pick_options(sun_answer, "origin"),
        answer: sun_answer
      };
    });

    sun_ok(res, sun_questions);
  })
);

module.exports = sun_public_router;
