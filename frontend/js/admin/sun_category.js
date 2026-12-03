/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：后台分类管理逻辑：列表分页搜索、新增、编辑、删除（有矿石时禁止删除）
 */
(function () {
  "use strict";

  if (!sun_admin.guard()) {
    return;
  }
  sun_admin.init("category");

  var sun_state = { page: 1, size: 8, kw: "" };
  var sun_tbody = document.getElementById("sun_category_tbody");
  var sun_pager = document.getElementById("sun_category_pager");
  var sun_kw_input = document.getElementById("sun_category_kw");

  var SUN_ICON_NAMES = {
    sun_icon_crystal: "crystal",
    sun_icon_layers: "layers",
    sun_icon_hexagon: "hexagon",
    sun_icon_cube: "cube",
    sun_icon_star: "star"
  };

  function sun_render_rows(sun_list) {
    if (!sun_list.length) {
      sun_tbody.innerHTML = '<tr><td colspan="9" class="sun_admin_empty">暂无分类数据</td></tr>';
      return;
    }
    sun_tbody.innerHTML = sun_list
      .map(function (sun_item) {
        var sun_icon_name = SUN_ICON_NAMES[sun_item.icon] || "crystal";
        return (
          "<tr>" +
          "<td>" + sun_item.id + "</td>" +
          "<td><strong>" + sun_ui.escape(sun_item.name) + "</strong></td>" +
          "<td>" + sun_ui.escape(sun_item.code) + "</td>" +
          '<td><svg class="sun_icon sun_icon_sm" style="color:var(--sun_gold)" aria-hidden="true"><use href="../images/sun_icons.svg#sun_icon_' +
          sun_icon_name + '"></use></svg></td>' +
          "<td>" + sun_item.sort_order + "</td>" +
          "<td>" + sun_item.mineral_count + "</td>" +
          '<td style="max-width:260px;white-space:normal">' + sun_ui.escape(sun_item.description) + "</td>" +
          "<td>" + sun_ui.fmt_date(sun_item.created_at) + "</td>" +
          '<td><button type="button" class="sun_admin_link" data-sun_edit="' + sun_item.id + '">编辑</button>' +
          '<button type="button" class="sun_admin_link sun_admin_link_danger" data-sun_del="' + sun_item.id + '">删除</button></td>' +
          "</tr>"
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
        sun_ui.confirm("确定删除该分类吗？分类下存在矿石时无法删除。", "删除分类").then(function (sun_ok) {
          if (!sun_ok) {
            return;
          }
          sun_api
            .del("/api/admin/category/" + sun_id)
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
      .get("/api/admin/category/list", { page: sun_state.page, size: sun_state.size, kw: sun_state.kw })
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
    document.getElementById("sun_category_modal_title").textContent = sun_item ? "编辑分类 · " + sun_item.name : "新增分类";
    document.getElementById("sun_category_id").value = sun_item ? sun_item.id : "";
    document.getElementById("sun_category_name").value = sun_item ? sun_item.name : "";
    document.getElementById("sun_category_code").value = sun_item ? sun_item.code : "";
    document.getElementById("sun_category_icon").value = sun_item ? sun_item.icon : "sun_icon_crystal";
    document.getElementById("sun_category_sort").value = sun_item ? sun_item.sort_order : "0";
    document.getElementById("sun_category_desc").value = sun_item ? sun_item.description : "";
    sun_admin.modal_open("sun_category_modal");
  }

  function sun_save() {
    var sun_id = document.getElementById("sun_category_id").value;
    var sun_body = {
      name: document.getElementById("sun_category_name").value.trim(),
      code: document.getElementById("sun_category_code").value.trim(),
      icon: document.getElementById("sun_category_icon").value,
      sortOrder: Number(document.getElementById("sun_category_sort").value) || 0,
      description: document.getElementById("sun_category_desc").value.trim()
    };
    if (!sun_body.name || !sun_body.code) {
      sun_ui.toast("分类名称与英文代码不能为空", "error");
      return;
    }
    var sun_task = sun_id
      ? sun_api.put("/api/admin/category/" + sun_id, sun_body)
      : sun_api.post("/api/admin/category", sun_body);
    sun_task
      .then(function () {
        sun_ui.toast(sun_id ? "修改成功" : "新增成功", "success");
        sun_admin.modal_close("sun_category_modal");
        sun_load_list();
      })
      .catch(function (sun_error) {
        sun_ui.toast(sun_error.message, "error");
      });
  }

  document.getElementById("sun_category_add").addEventListener("click", function () {
    sun_open_form(null);
  });
  document.getElementById("sun_category_save").addEventListener("click", sun_save);
  document.getElementById("sun_category_search").addEventListener("click", function () {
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
