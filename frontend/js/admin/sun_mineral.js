/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：后台矿石管理逻辑：列表分页搜索、新增、编辑、删除
 */
(function () {
  "use strict";

  if (!sun_admin.guard()) {
    return;
  }
  sun_admin.init("mineral");

  var sun_state = { page: 1, size: 8, kw: "", total: 0 };
  var sun_categories = [];

  var sun_tbody = document.getElementById("sun_mineral_tbody");
  var sun_pager = document.getElementById("sun_mineral_pager");
  var sun_kw_input = document.getElementById("sun_mineral_kw");

  function sun_fill_category_select() {
    var sun_select = document.getElementById("sun_mineral_category");
    sun_select.innerHTML = sun_categories
      .map(function (sun_item) {
        return '<option value="' + sun_item.id + '">' + sun_ui.escape(sun_item.name) + "</option>";
      })
      .join("");
  }

  function sun_fill_image_select() {
    var sun_select = document.getElementById("sun_mineral_image");
    var sun_html = "";
    for (var sun_i = 1; sun_i <= 20; sun_i++) {
      var sun_value = "images/sun_mineral_" + String(sun_i).padStart(2, "0") + ".svg";
      sun_html += '<option value="' + sun_value + '">标本图 ' + String(sun_i).padStart(2, "0") + "</option>";
    }
    sun_select.innerHTML = sun_html;
  }

  function sun_load_categories() {
    return sun_api
      .get("/api/category/list")
      .then(function (sun_list) {
        sun_categories = sun_list;
        sun_fill_category_select();
      })
      .catch(function (sun_error) {
        sun_ui.toast("分类加载失败：" + sun_error.message, "error");
      });
  }

  function sun_render_rows(sun_list) {
    if (!sun_list.length) {
      sun_tbody.innerHTML = '<tr><td colspan="12" class="sun_admin_empty">暂无矿石数据</td></tr>';
      return;
    }
    sun_tbody.innerHTML = sun_list
      .map(function (sun_item) {
        return (
          "<tr>" +
          "<td>" + sun_item.id + "</td>" +
          '<td><img class="sun_admin_thumb" src="' + sun_ui.img(sun_item.image) + '" alt="' + sun_ui.escape(sun_item.name) + '"></td>' +
          "<td><strong>" + sun_ui.escape(sun_item.name) + "</strong><br><span style=\"font-size:11px;color:var(--sun_text_weak)\">" +
          sun_ui.escape(sun_item.en_name) + "</span></td>" +
          "<td>" + sun_ui.escape(sun_item.category_name || "-") + "</td>" +
          "<td>" + sun_ui.escape(sun_item.formula) + "</td>" +
          "<td>" + Number(sun_item.hardness).toFixed(1) + "</td>" +
          "<td>" + Number(sun_item.density).toFixed(2) + "</td>" +
          "<td>" + sun_ui.escape(sun_item.origin) + "</td>" +
          "<td>" + sun_item.views + "</td>" +
          "<td><span class=\"sun_admin_tag" + (sun_item.status === 1 ? "" : " sun_admin_tag_off") + "\">" +
          (sun_item.status === 1 ? "上架" : "下架") + "</span></td>" +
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
        sun_ui.confirm("删除后该矿石与其收藏记录将一并移除，确定删除吗？", "删除矿石").then(function (sun_ok) {
          if (!sun_ok) {
            return;
          }
          sun_api
            .del("/api/admin/mineral/" + sun_id)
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
    sun_tbody.innerHTML = '<tr><td colspan="12" class="sun_admin_empty">加载中…</td></tr>';
    sun_api
      .get("/api/admin/mineral/list", { page: sun_state.page, size: sun_state.size, kw: sun_state.kw })
      .then(function (sun_data) {
        sun_state.total = sun_data.total;
        sun_render_rows(sun_data.list || []);
        sun_admin.pager(sun_pager, sun_state.page, sun_data.total, sun_state.size, function (sun_page) {
          sun_state.page = sun_page;
          sun_load_list();
        });
      })
      .catch(function (sun_error) {
        sun_tbody.innerHTML = '<tr><td colspan="12" class="sun_admin_empty">加载失败：' + sun_ui.escape(sun_error.message) + "</td></tr>";
      });
  }

  function sun_open_form(sun_item) {
    document.getElementById("sun_mineral_modal_title").textContent = sun_item ? "编辑矿石 · " + sun_item.name : "新增矿石";
    document.getElementById("sun_mineral_id").value = sun_item ? sun_item.id : "";
    document.getElementById("sun_mineral_name").value = sun_item ? sun_item.name : "";
    document.getElementById("sun_mineral_en").value = sun_item ? sun_item.en_name : "";
    document.getElementById("sun_mineral_category").value = sun_item ? String(sun_item.category_id) : "";
    document.getElementById("sun_mineral_image").value = sun_item ? sun_item.image : "images/sun_mineral_01.svg";
    document.getElementById("sun_mineral_formula").value = sun_item ? sun_item.formula : "";
    document.getElementById("sun_mineral_hardness").value = sun_item ? sun_item.hardness : "";
    document.getElementById("sun_mineral_density").value = sun_item ? sun_item.density : "";
    document.getElementById("sun_mineral_color").value = sun_item ? sun_item.color : "";
    document.getElementById("sun_mineral_origin").value = sun_item ? sun_item.origin : "";
    document.getElementById("sun_mineral_status").value = sun_item ? String(sun_item.status) : "1";
    document.getElementById("sun_mineral_formation").value = sun_item ? sun_item.formation : "";
    document.getElementById("sun_mineral_summary").value = sun_item ? sun_item.summary : "";
    document.getElementById("sun_mineral_content").value = sun_item ? sun_item.content : "";
    sun_admin.modal_open("sun_mineral_modal");
  }

  function sun_save() {
    var sun_id = document.getElementById("sun_mineral_id").value;
    var sun_body = {
      name: document.getElementById("sun_mineral_name").value.trim(),
      enName: document.getElementById("sun_mineral_en").value.trim(),
      categoryId: Number(document.getElementById("sun_mineral_category").value),
      image: document.getElementById("sun_mineral_image").value,
      formula: document.getElementById("sun_mineral_formula").value.trim(),
      hardness: Number(document.getElementById("sun_mineral_hardness").value) || 0,
      density: Number(document.getElementById("sun_mineral_density").value) || 0,
      color: document.getElementById("sun_mineral_color").value.trim(),
      origin: document.getElementById("sun_mineral_origin").value.trim(),
      status: Number(document.getElementById("sun_mineral_status").value),
      formation: document.getElementById("sun_mineral_formation").value.trim(),
      summary: document.getElementById("sun_mineral_summary").value.trim(),
      content: document.getElementById("sun_mineral_content").value.trim()
    };

    if (!sun_body.name) {
      sun_ui.toast("请填写矿石名称", "error");
      return;
    }
    if (!sun_body.categoryId) {
      sun_ui.toast("请选择所属分类", "error");
      return;
    }

    var sun_task = sun_id
      ? sun_api.put("/api/admin/mineral/" + sun_id, sun_body)
      : sun_api.post("/api/admin/mineral", sun_body);

    sun_task
      .then(function () {
        sun_ui.toast(sun_id ? "修改成功" : "新增成功", "success");
        sun_admin.modal_close("sun_mineral_modal");
        sun_load_list();
      })
      .catch(function (sun_error) {
        sun_ui.toast(sun_error.message, "error");
      });
  }

  document.getElementById("sun_mineral_add").addEventListener("click", function () {
    if (!sun_categories.length) {
      sun_ui.toast("分类尚未加载完成", "error");
      return;
    }
    sun_open_form(null);
  });
  document.getElementById("sun_mineral_save").addEventListener("click", sun_save);
  document.getElementById("sun_mineral_search").addEventListener("click", function () {
    sun_state.kw = sun_kw_input.value.trim();
    sun_state.page = 1;
    sun_load_list();
  });
  sun_kw_input.addEventListener("input", sun_ui.debounce(function () {
    sun_state.kw = sun_kw_input.value.trim();
    sun_state.page = 1;
    sun_load_list();
  }, 450));

  // 导出当前筛选条件下的全部矿石为 CSV（带 BOM，Excel 直接打开不乱码）
  var sun_export_btn = document.getElementById("sun_mineral_export");
  if (sun_export_btn) {
    sun_export_btn.addEventListener("click", function () {
      sun_api
        .get("/api/admin/mineral/list", { page: 1, size: 1000, kw: sun_state.kw })
        .then(function (sun_data) {
          var sun_head = ["ID", "名称", "英文名", "分类", "化学式", "莫氏硬度", "密度", "颜色", "产地", "状态", "浏览量"];
          var sun_rows = [sun_head];
          (sun_data.list || []).forEach(function (sun_item) {
            sun_rows.push([
              sun_item.id,
              sun_item.name,
              sun_item.en_name,
              sun_item.category_name || "",
              sun_item.formula,
              sun_item.hardness,
              sun_item.density,
              sun_item.color,
              sun_item.origin,
              Number(sun_item.status) === 1 ? "上架" : "下架",
              sun_item.views
            ]);
          });
          var sun_csv = sun_rows
            .map(function (sun_row) {
              return sun_row
                .map(function (sun_cell) {
                  return '"' + String(sun_cell === null || sun_cell === undefined ? "" : sun_cell).replace(/"/g, '""') + '"';
                })
                .join(",");
            })
            .join("\r\n");
          var sun_blob = new Blob(["\ufeff" + sun_csv], { type: "text/csv;charset=utf-8" });
          var sun_url = URL.createObjectURL(sun_blob);
          var sun_link = document.createElement("a");
          sun_link.href = sun_url;
          sun_link.download = "矿石清单-" + new Date().toISOString().slice(0, 10) + ".csv";
          document.body.appendChild(sun_link);
          sun_link.click();
          document.body.removeChild(sun_link);
          URL.revokeObjectURL(sun_url);
          sun_ui.toast("已导出 " + (sun_data.list || []).length + " 条矿石数据", "success");
        })
        .catch(function (sun_error) {
          sun_ui.toast(sun_error.message, "error");
        });
    });
  }

  sun_fill_image_select();
  sun_load_categories().then(function () {
    sun_load_list();
  });
})();
