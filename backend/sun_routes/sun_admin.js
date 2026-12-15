/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：后台管理接口（矿石 / 分类 / 用户 CRUD 与仪表盘统计），全部要求管理员身份
 */
"use strict";

const express = require("express");
const bcrypt = require("bcryptjs");
const { sun_query, sun_ok, sun_fail, sun_wrap } = require("../sun_db");
const { sun_require_admin } = require("../sun_auth");

const sun_admin_router = express.Router();

sun_admin_router.use(sun_require_admin);

function sun_pager(req) {
  const sun_page = Math.max(1, Number(req.query.page) || 1);
  const sun_size = Math.min(20, Math.max(1, Number(req.query.size) || 8));
  return { page: sun_page, size: sun_size, offset: (sun_page - 1) * sun_size };
}

/* ---------------- 矿石管理 ---------------- */

sun_admin_router.get(
  "/mineral/list",
  sun_wrap(async function (req, res) {
    const { page, size, offset } = sun_pager(req);
    const sun_kw = String(req.query.kw || "").trim();
    const sun_where = sun_kw ? "WHERE m.name LIKE ? OR m.formula LIKE ?" : "";
    const sun_params = sun_kw ? ["%" + sun_kw + "%", "%" + sun_kw + "%"] : [];

    const sun_total = await sun_query(`SELECT COUNT(*) AS total FROM sun_mineral m ${sun_where}`, sun_params);
    const sun_list = await sun_query(
      `SELECT m.*, c.name AS category_name
         FROM sun_mineral m
         LEFT JOIN sun_category c ON c.id = m.category_id
         ${sun_where}
        ORDER BY m.id DESC
        LIMIT ? OFFSET ?`,
      sun_params.concat([size, offset])
    );
    sun_ok(res, { total: sun_total[0].total, page: page, size: size, list: sun_list });
  })
);

sun_admin_router.post(
  "/mineral",
  sun_wrap(async function (req, res) {
    const sun_b = req.body || {};
    if (!sun_b.name || !sun_b.categoryId) {
      sun_fail(res, 400, "矿石名称与分类不能为空");
      return;
    }
    const sun_result = await sun_query(
      `INSERT INTO sun_mineral
        (category_id, name, en_name, formula, hardness, density, color, origin, formation, summary, content, image, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sun_b.categoryId,
        sun_b.name,
        sun_b.enName || sun_b.name,
        sun_b.formula || "-",
        sun_b.hardness || 0,
        sun_b.density || 0,
        sun_b.color || "-",
        sun_b.origin || "-",
        sun_b.formation || "-",
        sun_b.summary || "-",
        sun_b.content || "-",
        sun_b.image || "images/sun_mineral_01.jpg",
        sun_b.status === 0 ? 0 : 1
      ]
    );
    console.log("[sun_admin] 新增矿石 id=" + sun_result.insertId + " 名称=" + sun_b.name);
    sun_ok(res, { id: sun_result.insertId }, "新增成功");
  })
);

sun_admin_router.put(
  "/mineral/:id",
  sun_wrap(async function (req, res) {
    const sun_id = Number(req.params.id);
    const sun_b = req.body || {};
    const sun_result = await sun_query(
      `UPDATE sun_mineral SET category_id = ?, name = ?, en_name = ?, formula = ?, hardness = ?, density = ?,
              color = ?, origin = ?, formation = ?, summary = ?, content = ?, image = ?, status = ?
        WHERE id = ?`,
      [
        sun_b.categoryId,
        sun_b.name,
        sun_b.enName || sun_b.name,
        sun_b.formula || "-",
        sun_b.hardness || 0,
        sun_b.density || 0,
        sun_b.color || "-",
        sun_b.origin || "-",
        sun_b.formation || "-",
        sun_b.summary || "-",
        sun_b.content || "-",
        sun_b.image || "images/sun_mineral_01.jpg",
        sun_b.status === 0 ? 0 : 1,
        sun_id
      ]
    );
    if (!sun_result.affectedRows) {
      sun_fail(res, 404, "矿石不存在");
      return;
    }
    console.log("[sun_admin] 修改矿石 id=" + sun_id);
    sun_ok(res, { id: sun_id }, "修改成功");
  })
);

sun_admin_router.delete(
  "/mineral/:id",
  sun_wrap(async function (req, res) {
    const sun_id = Number(req.params.id);
    const sun_result = await sun_query("DELETE FROM sun_mineral WHERE id = ?", [sun_id]);
    if (!sun_result.affectedRows) {
      sun_fail(res, 404, "矿石不存在");
      return;
    }
    console.log("[sun_admin] 删除矿石 id=" + sun_id);
    sun_ok(res, { id: sun_id }, "删除成功");
  })
);

/* ---------------- 分类管理 ---------------- */

sun_admin_router.get(
  "/category/list",
  sun_wrap(async function (req, res) {
    const { page, size, offset } = sun_pager(req);
    const sun_kw = String(req.query.kw || "").trim();
    const sun_where = sun_kw ? "WHERE name LIKE ?" : "";
    const sun_params = sun_kw ? ["%" + sun_kw + "%"] : [];

    const sun_total = await sun_query(`SELECT COUNT(*) AS total FROM sun_category ${sun_where}`, sun_params);
    const sun_list = await sun_query(
      `SELECT c.*, (SELECT COUNT(*) FROM sun_mineral m WHERE m.category_id = c.id) AS mineral_count
         FROM sun_category c ${sun_where}
        ORDER BY c.sort_order ASC, c.id ASC
        LIMIT ? OFFSET ?`,
      sun_params.concat([size, offset])
    );
    sun_ok(res, { total: sun_total[0].total, page: page, size: size, list: sun_list });
  })
);

sun_admin_router.post(
  "/category",
  sun_wrap(async function (req, res) {
    const sun_b = req.body || {};
    if (!sun_b.name || !sun_b.code) {
      sun_fail(res, 400, "分类名称与代码不能为空");
      return;
    }
    const sun_result = await sun_query(
      "INSERT INTO sun_category (name, code, icon, description, sort_order) VALUES (?, ?, ?, ?, ?)",
      [sun_b.name, sun_b.code, sun_b.icon || "sun_icon_crystal", sun_b.description || "", sun_b.sortOrder || 0]
    );
    sun_ok(res, { id: sun_result.insertId }, "新增成功");
  })
);

sun_admin_router.put(
  "/category/:id",
  sun_wrap(async function (req, res) {
    const sun_b = req.body || {};
    const sun_result = await sun_query(
      "UPDATE sun_category SET name = ?, code = ?, icon = ?, description = ?, sort_order = ? WHERE id = ?",
      [sun_b.name, sun_b.code, sun_b.icon || "sun_icon_crystal", sun_b.description || "", sun_b.sortOrder || 0, Number(req.params.id)]
    );
    if (!sun_result.affectedRows) {
      sun_fail(res, 404, "分类不存在");
      return;
    }
    sun_ok(res, { id: Number(req.params.id) }, "修改成功");
  })
);

sun_admin_router.delete(
  "/category/:id",
  sun_wrap(async function (req, res) {
    const sun_id = Number(req.params.id);
    const sun_used = await sun_query("SELECT COUNT(*) AS total FROM sun_mineral WHERE category_id = ?", [sun_id]);
    if (sun_used[0].total > 0) {
      sun_fail(res, 400, "该分类下仍有矿石，无法删除");
      return;
    }
    const sun_result = await sun_query("DELETE FROM sun_category WHERE id = ?", [sun_id]);
    if (!sun_result.affectedRows) {
      sun_fail(res, 404, "分类不存在");
      return;
    }
    sun_ok(res, { id: sun_id }, "删除成功");
  })
);

/* ---------------- 用户管理 ---------------- */

sun_admin_router.get(
  "/user/list",
  sun_wrap(async function (req, res) {
    const { page, size, offset } = sun_pager(req);
    const sun_kw = String(req.query.kw || "").trim();
    const sun_where = sun_kw ? "WHERE username LIKE ? OR nickname LIKE ?" : "";
    const sun_params = sun_kw ? ["%" + sun_kw + "%", "%" + sun_kw + "%"] : [];

    const sun_total = await sun_query(`SELECT COUNT(*) AS total FROM sun_user ${sun_where}`, sun_params);
    const sun_list = await sun_query(
      `SELECT id, username, nickname, email, avatar, role, status, last_login_at, created_at
         FROM sun_user ${sun_where}
        ORDER BY id ASC
        LIMIT ? OFFSET ?`,
      sun_params.concat([size, offset])
    );
    sun_ok(res, { total: sun_total[0].total, page: page, size: size, list: sun_list });
  })
);

sun_admin_router.post(
  "/user",
  sun_wrap(async function (req, res) {
    const sun_b = req.body || {};
    if (!sun_b.username || !sun_b.password) {
      sun_fail(res, 400, "用户名与密码不能为空");
      return;
    }
    const sun_exists = await sun_query("SELECT id FROM sun_user WHERE username = ?", [sun_b.username]);
    if (sun_exists.length) {
      sun_fail(res, 400, "用户名已存在");
      return;
    }
    const sun_result = await sun_query(
      "INSERT INTO sun_user (username, password_hash, nickname, email, role, status) VALUES (?, ?, ?, ?, ?, ?)",
      [
        sun_b.username,
        bcrypt.hashSync(String(sun_b.password), 10),
        sun_b.nickname || sun_b.username,
        sun_b.email || "",
        sun_b.role === "admin" ? "admin" : "user",
        sun_b.status === 0 ? 0 : 1
      ]
    );
    sun_ok(res, { id: sun_result.insertId }, "新增成功");
  })
);

sun_admin_router.put(
  "/user/:id",
  sun_wrap(async function (req, res) {
    const sun_b = req.body || {};
    const sun_id = Number(req.params.id);

    if (sun_b.password) {
      await sun_query("UPDATE sun_user SET password_hash = ? WHERE id = ?", [
        bcrypt.hashSync(String(sun_b.password), 10),
        sun_id
      ]);
    }

    const sun_result = await sun_query(
      "UPDATE sun_user SET nickname = ?, email = ?, role = ?, status = ? WHERE id = ?",
      [
        sun_b.nickname || sun_b.username || "用户",
        sun_b.email || "",
        sun_b.role === "admin" ? "admin" : "user",
        sun_b.status === 0 ? 0 : 1,
        sun_id
      ]
    );
    if (!sun_result.affectedRows) {
      sun_fail(res, 404, "用户不存在");
      return;
    }
    sun_ok(res, { id: sun_id }, "修改成功");
  })
);

sun_admin_router.delete(
  "/user/:id",
  sun_wrap(async function (req, res) {
    const sun_id = Number(req.params.id);
    if (sun_id === req.sun_user.id) {
      sun_fail(res, 400, "不能删除当前登录的管理员账号");
      return;
    }
    const sun_result = await sun_query("DELETE FROM sun_user WHERE id = ?", [sun_id]);
    if (!sun_result.affectedRows) {
      sun_fail(res, 404, "用户不存在");
      return;
    }
    sun_ok(res, { id: sun_id }, "删除成功");
  })
);

/* ---------------- 仪表盘统计 ---------------- */

sun_admin_router.get(
  "/stat/overview",
  sun_wrap(async function (req, res) {
    const sun_counts = await sun_query(
      `SELECT (SELECT COUNT(*) FROM sun_mineral) AS mineral,
              (SELECT COUNT(*) FROM sun_category) AS category,
              (SELECT COUNT(*) FROM sun_user) AS user,
              (SELECT COUNT(*) FROM sun_favorite) AS favorite,
              (SELECT IFNULL(SUM(views),0) FROM sun_mineral) AS views`
    );

    const sun_category_dist = await sun_query(
      `SELECT c.name, COUNT(m.id) AS value
         FROM sun_category c
         LEFT JOIN sun_mineral m ON m.category_id = c.id
        GROUP BY c.id, c.name
        HAVING value > 0
        ORDER BY value DESC`
    );

    const sun_week_raw = await sun_query(
      `SELECT DATE_FORMAT(created_at, '%m-%d') AS label, COUNT(*) AS value
         FROM sun_mineral
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY DATE_FORMAT(created_at, '%m-%d')
        ORDER BY label ASC`
    );

    // 补齐近 30 天的空白天，避免折线图因缺少日期而整块空白
    const sun_week_new = [];
    for (let sun_i = 29; sun_i >= 0; sun_i--) {
      const sun_day = new Date();
      sun_day.setDate(sun_day.getDate() - sun_i);
      const sun_label =
        String(sun_day.getMonth() + 1).padStart(2, "0") + "-" + String(sun_day.getDate()).padStart(2, "0");
      const sun_hit = sun_week_raw.find((sun_row) => sun_row.label === sun_label);
      sun_week_new.push({ label: sun_label, value: sun_hit ? Number(sun_hit.value) : 0 });
    }

    const sun_top_views = await sun_query(
      "SELECT name, views FROM sun_mineral ORDER BY views DESC LIMIT 6"
    );

    const sun_top_favorite = await sun_query(
      `SELECT m.name, COUNT(f.id) AS value
         FROM sun_mineral m
         JOIN sun_favorite f ON f.mineral_id = m.id
        GROUP BY m.id, m.name
        ORDER BY value DESC
        LIMIT 5`
    );

    sun_ok(res, {
      counts: sun_counts[0],
      categoryDist: sun_category_dist,
      weekNew: sun_week_new,
      topViews: sun_top_views,
      topFavorite: sun_top_favorite
    });
  })
);

module.exports = sun_admin_router;
