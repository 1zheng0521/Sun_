/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：后台公共逻辑：登录守卫、顶栏用户信息、退出登录、分页组件、弹窗控制
 */
(function () {
  "use strict";

  // 登录守卫：未登录或非管理员一律回登录页
  function sun_admin_guard() {
    var sun_token = sun_store.token_get();
    var sun_user = sun_store.user_get();
    if (!sun_token || !sun_user || sun_user.role !== "admin") {
      console.warn("[sun_admin] 未检测到管理员登录态，跳转登录页");
      location.replace("login.html?redirect=" + encodeURIComponent(location.pathname.split("/").pop()));
      return false;
    }
    return true;
  }

  function sun_admin_init_shell(sun_active) {
    // 侧边栏高亮
    Array.prototype.forEach.call(document.querySelectorAll(".sun_admin_nav_item"), function (sun_item) {
      if (sun_item.getAttribute("data-sun_nav") === sun_active) {
        sun_item.classList.add("sun_admin_nav_active");
      }
    });

    // 顶栏用户
    var sun_user = sun_store.user_get() || {};
    var sun_name_box = document.getElementById("sun_admin_user_name");
    if (sun_name_box) {
      sun_name_box.textContent = (sun_user.nickname || sun_user.username || "管理员") + " · " + (sun_user.role === "admin" ? "管理员" : "用户");
    }
    var sun_avatar = document.getElementById("sun_admin_user_avatar");
    if (sun_avatar) {
      sun_avatar.src = "../images/sun_avatar_default.svg";
    }

    var sun_logout = document.getElementById("sun_admin_logout");
    if (sun_logout) {
      sun_logout.addEventListener("click", function () {
        sun_ui.confirm("确定退出后台登录吗？", "退出登录").then(function (sun_ok) {
          if (!sun_ok) {
            return;
          }
          sun_store.token_clear();
          sun_store.user_clear();
          location.href = "login.html";
        });
      });
    }
  }

  // 分页组件
  function sun_admin_pager(sun_box, sun_page, sun_total, sun_size, sun_on_change) {
    if (!sun_box) {
      return;
    }
    var sun_pages = Math.max(1, Math.ceil(sun_total / sun_size));
    sun_box.innerHTML =
      "<span>共 " + sun_total + " 条 · 第 " + sun_page + " / " + sun_pages + " 页</span>" +
      '<button type="button" data-sun_page="' + (sun_page - 1) + '"' + (sun_page <= 1 ? " disabled" : "") + ">上一页</button>" +
      '<button type="button" data-sun_page="' + (sun_page + 1) + '"' + (sun_page >= sun_pages ? " disabled" : "") + ">下一页</button>";
    Array.prototype.forEach.call(sun_box.querySelectorAll("button[data-sun_page]"), function (sun_btn) {
      sun_btn.addEventListener("click", function () {
        var sun_next = Number(sun_btn.getAttribute("data-sun_page"));
        if (sun_next >= 1 && sun_next <= sun_pages) {
          sun_on_change(sun_next);
        }
      });
    });
  }

  function sun_admin_modal_open(sun_id) {
    var sun_modal = document.getElementById(sun_id);
    if (sun_modal) {
      sun_modal.classList.add("sun_admin_modal_open");
    }
  }

  function sun_admin_modal_close(sun_id) {
    var sun_modal = document.getElementById(sun_id);
    if (sun_modal) {
      sun_modal.classList.remove("sun_admin_modal_open");
    }
  }

  function sun_admin_bind_modal_close() {
    Array.prototype.forEach.call(document.querySelectorAll(".sun_admin_modal"), function (sun_modal) {
      sun_modal.addEventListener("click", function (sun_event) {
        if (sun_event.target === sun_modal) {
          sun_modal.classList.remove("sun_admin_modal_open");
        }
        var sun_close = sun_event.target.closest("[data-sun_modal_close]");
        if (sun_close) {
          sun_modal.classList.remove("sun_admin_modal_open");
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", sun_admin_bind_modal_close);

  window.sun_admin = {
    guard: sun_admin_guard,
    init: sun_admin_init_shell,
    pager: sun_admin_pager,
    modal_open: sun_admin_modal_open,
    modal_close: sun_admin_modal_close
  };
})();
