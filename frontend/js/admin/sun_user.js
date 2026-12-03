/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：后台用户管理逻辑：列表分页搜索、新增、编辑（密码留空不改）、删除
 */
(function () {
  "use strict";

  if (!sun_admin.guard()) {
    return;
  }
  sun_admin.init("user");

  var sun_state = { page: 1, size: 8, kw: "" };
  var sun_tbody = document.getElementById("sun_user_tbody");
  var sun_pager = document.getElementById("sun_user_pager");
  var sun_kw_input = document.getElementById("sun_user_kw");
  var sun_current = sun_store.user_get() || {};

  function sun_render_rows(sun_list) {
    if (!sun_list.length) {
      sun_tbody.innerHTML = '<tr><td colspan="9" class="sun_admin_empty">暂无用户数据</td></tr>';
      return;
    }
    sun_tbody.innerHTML = sun_list
      .map(function (sun_item) {
        var sun_is_self = sun_item.id === sun_current.id;
        return (
          "<tr>" +
          "<td>" + sun_item.id + "</td>" +
          "<td><strong>" + sun_ui.escape(sun_item.username) + "</strong>" + (sun_is_self ? "（当前）" : "") + "</td>" +
          "<td>" + sun_ui.escape(sun_item.nickname) + "</td>" +
          "<td>" + (sun_item.email ? sun_ui.escape(sun_item.email) : "-") + "</td>" +
          '<td><span class="sun_admin_tag' + (sun_item.role === "admin" ? " sun_admin_tag_admin" : " sun_admin_tag_off") + '">' +
          (sun_item.role === "admin" ? "管理员" : "普通用户") + "</span></td>" +
          '<td><span class="sun_admin_tag' + (sun_item.status === 1 ? "" : " sun_admin_tag_off") + '">' +
          (sun_item.status === 1 ? "正常" : "禁用") + "</span></td>" +
          "<td>" + (sun_item.last_login_at ? sun_ui.fmt_date(sun_item.last_login_at, true) : "-") + "</td>" +
          "<td>" + sun_ui.fmt_date(sun_item.created_at) + "</td>" +
          '<td><button type="button" class="sun_admin_link" data-sun_edit="' + sun_item.id + '">编辑</button>' +
          (sun_is_self
            ? ""
            : '<button type="button" class="sun_admin_link sun_admin_link_danger" data-sun_del="' + sun_item.id + '">删除</button>') +
          "</td></tr>"
        );
      })
      .join("");

    Array.prototype.forEach.call(sun_tbody.querySelectorAll("[data-sun_edit]"), function (sun_btn) {
      sun_btn.addEventListener("click", function () {
        var sun_id = Number(sun_btn.getAttribute("data-sun_edit"));
        var sun_item = sun_list.filter(function (sun_row) {
          return sun_row.id === sun_id;
        })[0];
        if (sun_item) {
          sun_open_form(sun_item);
        }
      });
    });
    Array.prototype.forEach.call(sun_tbody.querySelectorAll("[data-sun_del]"), function (sun_btn) {
      sun_btn.addEventListener("click", function () {
        var sun_id = Number(sun_btn.getAttribute("data-sun_del"));
        sun_ui.confirm("删除用户会同时清除其收藏记录，确定删除吗？", "删除用户").then(function (sun_ok) {
          if (!sun_ok) {
            return;
          }
          sun_api
            .del("/api/admin/user/" + sun_id)
            .then(function () {
              sun_ui.toast("删除成功", "success");
              sun_load_list();
            })
            .catch(function (sun_error) {
              sun_ui.toast(sun_error.message, "error");
            });
        });
      });
    });
  }

  function sun_load_list() {
    sun_tbody.innerHTML = '<tr><td colspan="9" class="sun_admin_empty">加载中…</td></tr>';
    sun_api
      .get("/api/admin/user/list", { page: sun_state.page, size: sun_state.size, kw: sun_state.kw })
      .then(function (sun_data) {
        sun_render_rows(sun_data.list || []);
        sun_admin.pager(sun_pager, sun_state.page, sun_data.total, sun_state.size, function (sun_page) {
          sun_state.page = sun_page;
          sun_load_list();
        });
      })
      .catch(function (sun_error) {
        sun_tbody.innerHTML = '<tr><td colspan="9" class="sun_admin_empty">加载失败：' + sun_ui.escape(sun_error.message) + "</td></tr>";
      });
  }

  function sun_open_form(sun_item) {
    document.getElementById("sun_user_modal_title").textContent = sun_item ? "编辑用户 · " + sun_item.username : "新增用户";
    document.getElementById("sun_user_id").value = sun_item ? sun_item.id : "";
    var sun_username = document.getElementById("sun_user_username");
    sun_username.value = sun_item ? sun_item.username : "";
    sun_username.disabled = !!sun_item;
    sun_username.parentNode.style.opacity = sun_item ? "0.6" : "1";
    document.getElementById("sun_user_nickname").value = sun_item ? sun_item.nickname : "";
    document.getElementById("sun_user_email").value = sun_item ? sun_item.email : "";
    document.getElementById("sun_user_password").value = "";
    document.getElementById("sun_user_role").value = sun_item ? sun_item.role : "user";
    document.getElementById("sun_user_status").value = sun_item ? String(sun_item.status) : "1";
    sun_admin.modal_open("sun_user_modal");
  }

  function sun_save() {
    var sun_id = document.getElementById("sun_user_id").value;
    var sun_body = {
      username: document.getElementById("sun_user_username").value.trim(),
      nickname: document.getElementById("sun_user_nickname").value.trim(),
      email: document.getElementById("sun_user_email").value.trim(),
      password: document.getElementById("sun_user_password").value,
      role: document.getElementById("sun_user_role").value,
      status: Number(document.getElementById("sun_user_status").value)
    };
    if (!sun_body.username) {
      sun_ui.toast("请填写用户名", "error");
      return;
    }
    if (!sun_id && sun_body.password.length < 6) {
      sun_ui.toast("新增用户时密码至少 6 位", "error");
      return;
    }

    var sun_task = sun_id
      ? sun_api.put("/api/admin/user/" + sun_id, sun_body)
      : sun_api.post("/api/admin/user", sun_body);

    sun_task
      .then(function () {
        sun_ui.toast(sun_id ? "修改成功" : "新增成功", "success");
        sun_admin.modal_close("sun_user_modal");
        sun_load_list();
      })
      .catch(function (sun_error) {
        sun_ui.toast(sun_error.message, "error");
      });
  }

  document.getElementById("sun_user_add").addEventListener("click", function () {
    sun_open_form(null);
  });
  document.getElementById("sun_user_save").addEventListener("click", sun_save);
  document.getElementById("sun_user_search").addEventListener("click", function () {
    sun_state.kw = sun_kw_input.value.trim();
    sun_state.page = 1;
    sun_load_list();
  });
  sun_kw_input.addEventListener("input", sun_ui.debounce(function () {
    sun_state.kw = sun_kw_input.value.trim();
    sun_state.page = 1;
    sun_load_list();
  }, 450));

  sun_load_list();
})();
