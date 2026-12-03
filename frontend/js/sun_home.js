/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：首页逻辑：canvas 粒子背景、轮播图、分类入口、热门与最新矿石列表
 */
(function () {
  "use strict";

  var sun_canvas = document.getElementById("sun_particle_canvas");
  sun_ui.canvas(sun_canvas);
  sun_ui.carousel(document.getElementById("sun_home_carousel"), { interval: 4200 });

  var sun_cat_box = document.getElementById("sun_home_category");
  var sun_hot_box = document.getElementById("sun_home_hot");
  var sun_latest_box = document.getElementById("sun_home_latest");

  var SUN_ICON_MAP = {
    sun_icon_crystal: "crystal",
    sun_icon_layers: "layers",
    sun_icon_hexagon: "hexagon",
    sun_icon_cube: "cube",
    sun_icon_star: "star"
  };

  function sun_load_category() {
    sun_cat_box.innerHTML = sun_ui.skeleton(1);
    sun_api
      .get("/api/category/list")
      .then(function (sun_list) {
        var sun_top = sun_list.slice(0, 8);
        sun_cat_box.innerHTML = sun_top
          .map(function (sun_item) {
            var sun_icon_name = SUN_ICON_MAP[sun_item.icon] || "crystal";
            return (
              '<a class="sun_cat_item" href="list.html?categoryId=' +
              sun_item.id +
              '">' +
              '<span class="sun_cat_icon"><svg class="sun_icon" aria-hidden="true"><use href="images/sun_icons.svg#sun_icon_' +
              sun_icon_name +
              '"></use></svg></span>' +
              '<span class="sun_cat_name">' +
              sun_ui.escape(sun_item.name) +
              "</span>" +
              '<span class="sun_cat_count">' +
              sun_item.mineral_count +
              " 种</span></a>"
            );
          })
          .join("");
      })
      .catch(function (sun_error) {
        sun_cat_box.innerHTML = sun_ui.empty("分类加载失败");
        sun_ui.toast(sun_error.message, "error");
      });
  }

  function sun_render_list(sun_box, sun_list, sun_empty_text) {
    if (!sun_list || !sun_list.length) {
      sun_box.innerHTML = sun_ui.empty(sun_empty_text);
      return;
    }
    sun_box.innerHTML = sun_list.map(sun_ui.mineral_card).join("");
  }

  function sun_load_hot() {
    sun_hot_box.innerHTML = sun_ui.skeleton(2);
    sun_api
      .get("/api/mineral/hot", { limit: 4 })
      .then(function (sun_list) {
        sun_render_list(sun_hot_box, sun_list, "暂无热门矿石");
      })
      .catch(function (sun_error) {
        sun_hot_box.innerHTML = sun_ui.empty("热门矿石加载失败");
        sun_ui.toast(sun_error.message, "error");
      });
  }

  function sun_load_latest() {
    sun_latest_box.innerHTML = sun_ui.skeleton(3);
    sun_api
      .get("/api/mineral/list", { page: 1, size: 6 })
      .then(function (sun_data) {
        sun_render_list(sun_latest_box, sun_data.list, "暂无矿石数据");
      })
      .catch(function (sun_error) {
        sun_latest_box.innerHTML = sun_ui.empty("矿石列表加载失败");
        sun_ui.toast(sun_error.message, "error");
      });
  }

  sun_load_category();
  sun_load_hot();
  sun_load_latest();
})();
