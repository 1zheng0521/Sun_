/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：矿石图鉴页逻辑：分类选项卡、分页列表、URL 参数同步
 */
(function () {
  "use strict";

  var sun_tabs_box = document.getElementById("sun_list_tabs");
  var sun_box = document.getElementById("sun_list_box");
  var sun_pager = document.getElementById("sun_list_pager");
  var sun_desc = document.getElementById("sun_list_desc");

  var sun_state = {
    page: 1,
    size: 6,
    categoryId: Number(new URLSearchParams(location.search).get("categoryId")) || 0,
    total: 0,
    category_name: "全部矿石"
  };

  function sun_build_tabs(sun_list) {
    var sun_html =
      '<button type="button" class="sun_tab' +
      (sun_state.categoryId === 0 ? " sun_tab_active" : "") +
      '" data-sun_cat="0">全部</button>';
    sun_html += sun_list
      .map(function (sun_item) {
        return (
          '<button type="button" class="sun_tab' +
          (sun_state.categoryId === sun_item.id ? " sun_tab_active" : "") +
          '" data-sun_cat="' +
          sun_item.id +
          '" data-sun_name="' +
          sun_ui.escape(sun_item.name) +
          '">' +
          sun_ui.escape(sun_item.name) +
          " (" +
          sun_item.mineral_count +
          ")</button>"
        );
      })
      .join("");
    sun_tabs_box.innerHTML = sun_html;
  }

  function sun_bind_tabs() {
    Array.prototype.forEach.call(sun_tabs_box.querySelectorAll(".sun_tab"), function (sun_btn) {
      sun_btn.addEventListener("click", function () {
        var sun_id = Number(sun_btn.getAttribute("data-sun_cat"));
        if (sun_id === sun_state.categoryId) {
          return;
        }
        sun_state.categoryId = sun_id;
        sun_state.category_name = sun_btn.getAttribute("data-sun_name") || "全部矿石";
        sun_state.page = 1;
        Array.prototype.forEach.call(sun_tabs_box.querySelectorAll(".sun_tab"), function (sun_item) {
          sun_item.classList.remove("sun_tab_active");
        });
        sun_btn.classList.add("sun_tab_active");
        var sun_url = "list.html" + (sun_id ? "?categoryId=" + sun_id : "");
        history.replaceState(null, "", sun_url);
        sun_load_list();
      });
    });
  }

  function sun_load_category() {
    return sun_api
      .get("/api/category/list")
      .then(function (sun_list) {
        sun_build_tabs(sun_list);
        sun_bind_tabs();
      })
      .catch(function (sun_error) {
        sun_tabs_box.innerHTML = sun_ui.empty("分类加载失败");
        sun_ui.toast(sun_error.message, "error");
      });
  }

  function sun_render_pager() {
    var sun_pages = Math.max(1, Math.ceil(sun_state.total / sun_state.size));
    sun_pager.innerHTML =
      '<button type="button" class="sun_pager_btn" id="sun_prev"' +
      (sun_state.page <= 1 ? " disabled" : "") +
      ">上一页</button>" +
      '<span class="sun_pager_info">第 <span>' +
      sun_state.page +
      "</span> / " +
      sun_pages +
      " 页</span>" +
      '<button type="button" class="sun_pager_btn" id="sun_next"' +
      (sun_state.page >= sun_pages ? " disabled" : "") +
      ">下一页</button>";

    var sun_prev = document.getElementById("sun_prev");
    var sun_next = document.getElementById("sun_next");
    if (sun_prev) {
      sun_prev.addEventListener("click", function () {
        if (sun_state.page > 1) {
          sun_state.page--;
          sun_load_list(true);
        }
      });
    }
    if (sun_next) {
      sun_next.addEventListener("click", function () {
        if (sun_state.page < sun_pages) {
          sun_state.page++;
          sun_load_list(true);
        }
      });
    }
  }

  function sun_load_list(sun_scroll) {
    sun_box.innerHTML = sun_ui.skeleton(3);
    sun_pager.innerHTML = "";
    sun_api
      .get("/api/mineral/list", {
        page: sun_state.page,
        size: sun_state.size,
        categoryId: sun_state.categoryId || ""
      })
      .then(function (sun_data) {
        sun_state.total = sun_data.total;
        sun_desc.textContent =
          (sun_state.categoryId ? "分类：" + sun_state.category_name + " · " : "") + "共 " + sun_data.total + " 种矿石";
        if (!sun_data.list.length) {
          sun_box.innerHTML = sun_ui.empty("该分类下暂无矿石");
          return;
        }
        sun_box.innerHTML = sun_data.list.map(sun_ui.mineral_card).join("");
        sun_render_pager();
        if (sun_scroll) {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      })
      .catch(function (sun_error) {
        sun_box.innerHTML = sun_ui.empty("矿石加载失败");
        sun_ui.toast(sun_error.message, "error");
      });
  }

  sun_load_category().then(function () {
    sun_load_list();
  });
})();
