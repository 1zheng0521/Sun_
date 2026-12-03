/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：搜索页逻辑：关键词防抖搜索、localStorage 搜索历史、热门关键词、结果列表
 */
(function () {
  "use strict";

  var SUN_HISTORY_KEY = "sun_search_history";
  var SUN_HOT_WORDS = ["石英", "黄铁矿", "刚玉", "方解石", "萤石", "自然金", "高岭石", "黑钨矿"];

  var sun_input = document.getElementById("sun_search_input");
  var sun_btn = document.getElementById("sun_search_btn");
  var sun_box = document.getElementById("sun_search_box");
  var sun_count = document.getElementById("sun_search_count");
  var sun_history_box = document.getElementById("sun_search_history");
  var sun_hot_box = document.getElementById("sun_search_hot");
  var sun_history_section = document.getElementById("sun_search_history_section");
  var sun_hot_section = document.getElementById("sun_search_hot_section");
  var sun_seq = 0;

  function sun_history_get() {
    try {
      var sun_list = JSON.parse(localStorage.getItem(SUN_HISTORY_KEY) || "[]");
      return Array.isArray(sun_list) ? sun_list : [];
    } catch (sun_error) {
      console.error("[sun_search] 搜索历史解析失败", sun_error);
      return [];
    }
  }

  function sun_history_save(sun_kw) {
    var sun_list = sun_history_get().filter(function (sun_item) {
      return sun_item !== sun_kw;
    });
    sun_list.unshift(sun_kw);
    localStorage.setItem(SUN_HISTORY_KEY, JSON.stringify(sun_list.slice(0, 8)));
    sun_render_history();
  }

  function sun_history_clear() {
    localStorage.removeItem(SUN_HISTORY_KEY);
    sun_render_history();
    sun_ui.toast("已清空搜索历史");
  }

  function sun_render_history() {
    var sun_list = sun_history_get();
    if (!sun_list.length) {
      sun_history_section.classList.add("sun_hidden");
      return;
    }
    sun_history_section.classList.remove("sun_hidden");
    sun_history_box.innerHTML = sun_list
      .map(function (sun_kw) {
        return '<button type="button" class="sun_history_item">' + sun_ui.escape(sun_kw) + "</button>";
      })
      .join("");
    Array.prototype.forEach.call(sun_history_box.querySelectorAll(".sun_history_item"), function (sun_item) {
      sun_item.addEventListener("click", function () {
        sun_input.value = sun_item.textContent;
        sun_do_search(sun_item.textContent);
      });
    });
  }

  function sun_render_hot() {
    sun_hot_box.innerHTML = SUN_HOT_WORDS.map(function (sun_kw) {
      return '<button type="button" class="sun_history_item">' + sun_kw + "</button>";
    }).join("");
    Array.prototype.forEach.call(sun_hot_box.querySelectorAll(".sun_history_item"), function (sun_item) {
      sun_item.addEventListener("click", function () {
        sun_input.value = sun_item.textContent;
        sun_do_search(sun_item.textContent);
      });
    });
  }

  function sun_do_search(sun_kw) {
    var sun_kw_text = String(sun_kw || "").trim();
    if (!sun_kw_text) {
      sun_ui.toast("请输入搜索关键词", "error");
      return;
    }
    var sun_current_seq = ++sun_seq;
    sun_box.innerHTML = sun_ui.skeleton(2);
    sun_count.textContent = "";
    sun_history_save(sun_kw_text);

    sun_api
      .get("/api/mineral/search", { kw: sun_kw_text, page: 1, size: 20 })
      .then(function (sun_data) {
        if (sun_current_seq !== sun_seq) {
          return;
        }
        sun_count.textContent = "共 " + sun_data.total + " 条结果";
        if (!sun_data.list.length) {
          sun_box.innerHTML = sun_ui.empty("没有找到与「" + sun_kw_text + "」相关的矿石");
          return;
        }
        sun_box.innerHTML = sun_data.list.map(sun_ui.mineral_card).join("");
        sun_hot_section.classList.add("sun_hidden");
      })
      .catch(function (sun_error) {
        if (sun_current_seq !== sun_seq) {
          return;
        }
        sun_box.innerHTML = sun_ui.empty("搜索失败，请稍后重试");
        sun_ui.toast(sun_error.message, "error");
      });
  }

  var sun_debounced_search = sun_ui.debounce(function () {
    if (sun_input.value.trim()) {
      sun_do_search(sun_input.value);
    }
  }, 420);

  sun_input.addEventListener("input", sun_debounced_search);
  sun_input.addEventListener("keydown", function (sun_event) {
    if (sun_event.key === "Enter") {
      sun_do_search(sun_input.value);
    }
  });
  sun_btn.addEventListener("click", function () {
    sun_do_search(sun_input.value);
  });
  document.getElementById("sun_search_clear").addEventListener("click", sun_history_clear);

  sun_render_history();
  sun_render_hot();

  // 支持从其他页面带关键词跳入
  var sun_kw_from_url = new URLSearchParams(location.search).get("kw");
  if (sun_kw_from_url) {
    sun_input.value = sun_kw_from_url;
    sun_do_search(sun_kw_from_url);
  }
})();
