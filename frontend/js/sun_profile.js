/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：我的页面逻辑：登录态展示、资料读取、我的收藏、退出登录、管理端入口
 */
(function () {
  "use strict";

  var sun_head_box = document.getElementById("sun_profile_head");
  var sun_menu_box = document.getElementById("sun_profile_menu");
  var sun_fav_box = document.getElementById("sun_profile_favorites");
  var sun_fav_count = document.getElementById("sun_profile_fav_count");

  var SUN_GUEST_HTML =
    '<div class="sun_profile_head">' +
    '<span class="sun_avatar"><img src="images/sun_avatar_default.svg" alt="未登录"></span>' +
    '<div class="sun_profile_info">' +
    '<div class="sun_profile_name">未登录</div>' +
    '<div class="sun_profile_sub">登录后可收藏矿石、记录学习足迹</div>' +
    '<div class="sun_profile_stat">' +
    '<a class="sun_btn sun_btn_sm" href="login.html">登录</a>' +
    '<a class="sun_btn sun_btn_sm sun_btn_ghost" href="register.html">注册</a>' +
    "</div></div></div>";

  function sun_render_guest() {
    sun_head_box.innerHTML = SUN_GUEST_HTML;
    sun_menu_box.innerHTML =
      '<div class="sun_menu">' +
      '<a class="sun_menu_item" href="quiz.html">' +
      sun_ui.icon("star") + "矿石知识小测" + sun_ui.icon("arrow_right", "sun_menu_arrow") + "</a>" +
      '<a class="sun_menu_item" href="about.html">' +
      sun_ui.icon("info") + "关于中国地质博物馆" + sun_ui.icon("arrow_right", "sun_menu_arrow") + "</a>" +
      '<a class="sun_menu_item" href="admin/index.html">' +
      sun_ui.icon("chart") + "管理端首页" +
      '<span class="sun_menu_badge">后台</span>' + sun_ui.icon("arrow_right", "sun_menu_arrow") + "</a>" +
      "</div>";
    sun_fav_box.innerHTML = sun_ui.empty("登录后即可查看收藏的矿石");
    sun_fav_count.textContent = "";
  }

  function sun_render_profile(sun_user) {
    var sun_is_admin = sun_user.role === "admin";
    sun_head_box.innerHTML =
      '<div class="sun_profile_head">' +
      '<span class="sun_avatar"><img src="' + sun_ui.img(sun_user.avatar) + '" alt="' + sun_ui.escape(sun_user.nickname) + '"></span>' +
      '<div class="sun_profile_info">' +
      '<div class="sun_profile_name">' + sun_ui.escape(sun_user.nickname) + "</div>" +
      '<div class="sun_profile_sub">@' + sun_ui.escape(sun_user.username) +
      (sun_is_admin ? ' · 管理员' : " · 普通用户") + "</div>" +
      '<div class="sun_profile_stat">' +
      '<div><div class="sun_profile_stat_num" id="sun_profile_fav_num">' + (sun_user.favorite_count || 0) + "</div>" +
      '<div class="sun_profile_stat_label">收藏矿石</div></div>' +
      '<div><div class="sun_profile_stat_num">' + sun_ui.fmt_date(sun_user.created_at) + "</div>" +
      '<div class="sun_profile_stat_label">注册时间</div></div>' +
      "</div></div></div>";

    sun_menu_box.innerHTML =
      '<div class="sun_menu">' +
      '<a class="sun_menu_item" href="quiz.html">' +
      sun_ui.icon("star") + "矿石知识小测" + sun_ui.icon("arrow_right", "sun_menu_arrow") + "</a>" +
      '<a class="sun_menu_item" href="about.html">' +
      sun_ui.icon("info") + "关于中国地质博物馆" + sun_ui.icon("arrow_right", "sun_menu_arrow") + "</a>" +
      '<a class="sun_menu_item" href="admin/index.html">' +
      sun_ui.icon("chart") + "管理端首页" +
      '<span class="sun_menu_badge">' + (sun_is_admin ? "管理员" : "后台") + "</span>" +
      sun_ui.icon("arrow_right", "sun_menu_arrow") + "</a>" +
      '<button type="button" class="sun_menu_item" id="sun_profile_logout" style="width:100%;text-align:left">' +
      sun_ui.icon("logout") + "退出登录" + sun_ui.icon("arrow_right", "sun_menu_arrow") + "</button>" +
      "</div>";

    document.getElementById("sun_profile_logout").addEventListener("click", function () {
      sun_ui.confirm("退出后需要重新登录才能收藏矿石，确定退出吗？", "退出登录").then(function (sun_ok) {
        if (!sun_ok) {
          return;
        }
        sun_store.token_clear();
        sun_store.user_clear();
        sun_ui.toast("已退出登录");
        setTimeout(function () {
          location.reload();
        }, 500);
      });
    });
  }

  function sun_load_favorites() {
    if (!sun_store.token_get()) {
      return;
    }
    sun_api
      .get("/api/favorite/list")
      .then(function (sun_list) {
        sun_fav_count.textContent = "共 " + sun_list.length + " 种";
        var sun_num = document.getElementById("sun_profile_fav_num");
        if (sun_num) {
          sun_num.textContent = sun_list.length;
        }
        if (!sun_list.length) {
          sun_fav_box.innerHTML = sun_ui.empty("还没有收藏，去图鉴逛逛吧");
          return;
        }
        sun_fav_box.innerHTML = sun_list
          .map(function (sun_item) {
            return sun_ui.mineral_card(sun_item);
          })
          .join("");
      })
      .catch(function (sun_error) {
        sun_fav_box.innerHTML = sun_ui.empty("收藏加载失败");
        sun_ui.toast(sun_error.message, "error");
      });
  }

  function sun_load_profile() {
    if (!sun_store.token_get()) {
      sun_render_guest();
      return;
    }
    sun_api
      .get("/api/user/profile")
      .then(function (sun_user) {
        sun_store.user_set({ id: sun_user.id, username: sun_user.username, nickname: sun_user.nickname, role: sun_user.role });
        sun_render_profile(sun_user);
        sun_load_favorites();
      })
      .catch(function (sun_error) {
        // 401 已由 sun_api 统一跳转登录页
        if (sun_error.code !== 401) {
          sun_render_guest();
          sun_ui.toast(sun_error.message, "error");
        }
      });
  }

  sun_load_profile();
})();
