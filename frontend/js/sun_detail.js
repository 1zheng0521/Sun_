/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：矿石详情页逻辑：URL 传参取详情、属性表渲染、收藏切换、AI 讲解问答、相关推荐
 */
(function () {
  "use strict";

  var sun_main = document.getElementById("sun_detail_main");
  var sun_id = Number(new URLSearchParams(location.search).get("id")) || 0;
  var sun_detail = null;
  var sun_favorited = false;
  var sun_asking = false;

  var SUN_QUICK_QUESTIONS = [
    "这块矿石是怎么形成的",
    "它的硬度有多高",
    "主要有什么工业用途",
    "化学成分是什么"
  ];

  function sun_render() {
    var sun_m = sun_detail.mineral;
    var sun_related = sun_detail.related || [];
    var sun_related_html = sun_related.length
      ? sun_related.map(sun_ui.mineral_card).join("")
      : sun_ui.empty("暂无同类矿石");

    sun_main.innerHTML =
      '<div class="sun_detail_hero">' +
      '<img src="' + sun_ui.img(sun_m.image) + '" alt="' + sun_ui.escape(sun_m.name) + '">' +
      '<span class="sun_detail_hero_mask"></span>' +
      '<div class="sun_detail_hero_info">' +
      "<h1 class=\"sun_detail_name\">" + sun_ui.escape(sun_m.name) + "</h1>" +
      '<div class="sun_detail_en">' + sun_ui.escape(sun_m.en_name) + "</div>" +
      '<div class="sun_detail_tags">' +
      '<span class="sun_chip sun_chip_gold">' + sun_ui.escape(sun_m.category_name) + "</span>" +
      '<span class="sun_chip">莫氏硬度 ' + Number(sun_m.hardness).toFixed(1) + "</span>" +
      '<span class="sun_chip sun_chip_cyan">' + sun_ui.escape(sun_m.origin) + "</span>" +
      "</div></div></div>" +

      '<div class="sun_detail_actions">' +
      '<button type="button" class="sun_btn sun_btn_block sun_fav_btn" id="sun_fav_btn">' +
      sun_ui.icon("heart", "sun_icon_sm") + '<span id="sun_fav_text">收藏</span></button>' +
      '<button type="button" class="sun_btn sun_btn_ghost" id="sun_go_ai">' +
      sun_ui.icon("ai", "sun_icon_sm") + "AI 讲解</button>" +
      "</div>" +

      '<section class="sun_panel">' +
      '<div class="sun_panel_title">' + sun_ui.icon("info") + "一句话认识</div>" +
      '<p class="sun_paragraph">' + sun_ui.escape(sun_m.summary) + "</p></section>" +

      '<section class="sun_panel">' +
      '<div class="sun_panel_title">' + sun_ui.icon("crystal") + "基本属性</div>" +
      '<div class="sun_attr_grid">' +
      '<div class="sun_attr_item"><div class="sun_attr_key">化学式</div><div class="sun_attr_value sun_attr_value_gold">' +
      sun_ui.escape(sun_m.formula) + "</div></div>" +
      '<div class="sun_attr_item"><div class="sun_attr_key">矿物分类</div><div class="sun_attr_value">' +
      sun_ui.escape(sun_m.category_name) + "</div></div>" +
      '<div class="sun_attr_item"><div class="sun_attr_key">莫氏硬度</div><div class="sun_attr_value">' +
      Number(sun_m.hardness).toFixed(1) + "</div></div>" +
      '<div class="sun_attr_item"><div class="sun_attr_key">密度 (g/cm³)</div><div class="sun_attr_value">' +
      Number(sun_m.density).toFixed(2) + "</div></div>" +
      '<div class="sun_attr_item"><div class="sun_attr_key">常见颜色</div><div class="sun_attr_value">' +
      sun_ui.escape(sun_m.color) + "</div></div>" +
      '<div class="sun_attr_item"><div class="sun_attr_key">主要产地</div><div class="sun_attr_value">' +
      sun_ui.escape(sun_m.origin) + "</div></div>" +
      '<div class="sun_attr_item"><div class="sun_attr_key">浏览量</div><div class="sun_attr_value">' +
      sun_m.views + " 次</div></div>" +
      '<div class="sun_attr_item"><div class="sun_attr_key">收录时间</div><div class="sun_attr_value">' +
      sun_ui.fmt_date(sun_m.created_at) + "</div></div>" +
      "</div></section>" +

      '<section class="sun_panel">' +
      '<div class="sun_panel_title">' + sun_ui.icon("layers") + "成因与特征</div>" +
      '<p class="sun_paragraph">' + sun_ui.escape(sun_m.content) + "</p>" +
      '<div class="sun_attr_item" style="margin-top:12px"><div class="sun_attr_key">成因</div>' +
      '<div class="sun_attr_value" style="font-weight:400;font-size:13px">' +
      sun_ui.escape(sun_m.formation) + "</div></div></section>" +

      '<section class="sun_panel" id="sun_ai_panel">' +
      '<div class="sun_panel_title">' + sun_ui.icon("ai") + "AI 矿石讲解</div>" +
      '<div class="sun_ai_hint">由后端代理大模型回答，密钥不出现在前端；未配置密钥时自动降级为本地知识库（演示模式）。</div>' +
      '<div class="sun_ai_chat" id="sun_ai_chat"></div>' +
      '<div class="sun_ai_quick" id="sun_ai_quick"></div>' +
      '<div class="sun_ai_input_row">' +
      '<div class="sun_field_box"><input type="text" id="sun_ai_input" placeholder="想问点什么？例如：怎么形成的" maxlength="100"></div>' +
      '<button type="button" class="sun_ai_send" id="sun_ai_send" aria-label="发送">' +
      sun_ui.icon("arrow_right") + "</button>" +
      "</div>" +
      '<div class="sun_ai_mode" id="sun_ai_mode">回答模式：待提问</div>' +
      "</section>" +

      '<section class="sun_section">' +
      '<div class="sun_section_head"><h2 class="sun_section_title">相关矿石</h2>' +
      '<a class="sun_section_more" href="list.html?categoryId=' + sun_m.category_id + '">同分类更多' +
      sun_ui.icon("arrow_right", "sun_icon_sm") + "</a></div>" +
      '<div class="sun_mineral_list">' + sun_related_html + "</div>" +
      "</section>";

    sun_bind_events(sun_m);
    sun_update_fav_view();
  }

  function sun_update_fav_view() {
    var sun_btn = document.getElementById("sun_fav_btn");
    var sun_text = document.getElementById("sun_fav_text");
    var sun_top = document.getElementById("sun_detail_fav_top");
    if (!sun_btn || !sun_text) {
      return;
    }
    if (sun_favorited) {
      sun_btn.classList.add("sun_fav_active");
      sun_text.textContent = "已收藏";
      if (sun_top) {
        sun_top.style.color = "#e8b464";
      }
    } else {
      sun_btn.classList.remove("sun_fav_active");
      sun_text.textContent = "收藏";
      if (sun_top) {
        sun_top.style.color = "";
      }
    }
  }

  function sun_toggle_favorite() {
    if (!sun_store.token_get()) {
      sun_ui.toast("请先登录后再收藏", "error");
      setTimeout(function () {
        location.href = "login.html?redirect=" + encodeURIComponent("detail.html?id=" + sun_id);
      }, 700);
      return;
    }
    sun_api
      .post("/api/favorite/toggle", { mineralId: sun_id })
      .then(function (sun_data) {
        sun_favorited = sun_data.favorited;
        sun_update_fav_view();
        sun_ui.toast(sun_favorited ? "已加入收藏" : "已取消收藏", "success");
      })
      .catch(function (sun_error) {
        sun_ui.toast(sun_error.message, "error");
      });
  }

  function sun_append_bubble(sun_text, sun_role) {
    var sun_chat = document.getElementById("sun_ai_chat");
    var sun_bubble = document.createElement("div");
    sun_bubble.className = "sun_bubble " + (sun_role === "user" ? "sun_bubble_user" : "sun_bubble_ai");
    sun_bubble.textContent = sun_text;
    sun_chat.appendChild(sun_bubble);
    sun_chat.scrollTop = sun_chat.scrollHeight;
    return sun_bubble;
  }

  function sun_ask(sun_question) {
    if (sun_asking) {
      return;
    }
    var sun_text = String(sun_question || "").trim();
    if (!sun_text) {
      sun_ui.toast("请输入问题内容", "error");
      return;
    }
    var sun_input = document.getElementById("sun_ai_input");
    var sun_send = document.getElementById("sun_ai_send");
    var sun_mode = document.getElementById("sun_ai_mode");
    sun_asking = true;
    sun_send.disabled = true;
    sun_input.value = "";
    sun_append_bubble(sun_text, "user");
    var sun_pending = sun_append_bubble("正在查阅矿石资料…", "ai");
    sun_mode.textContent = "回答模式：生成中";

    sun_api
      .post("/api/ai/explain", { mineralId: sun_id, question: sun_text })
      .then(function (sun_data) {
        sun_pending.textContent = sun_data.answer;
        sun_mode.textContent = sun_data.mode === "llm" ? "回答模式：大模型在线" : "回答模式：本地知识库（演示模式）";
      })
      .catch(function (sun_error) {
        sun_pending.textContent = "抱歉，暂时无法回答：" + sun_error.message;
        sun_mode.textContent = "回答模式：请求失败";
        sun_ui.toast(sun_error.message, "error");
      })
      .then(function () {
        sun_asking = false;
        sun_send.disabled = false;
        var sun_chat = document.getElementById("sun_ai_chat");
        sun_chat.scrollTop = sun_chat.scrollHeight;
      });
  }

  function sun_bind_events(sun_m) {
    document.getElementById("sun_fav_btn").addEventListener("click", sun_toggle_favorite);
    document.getElementById("sun_detail_fav_top").addEventListener("click", sun_toggle_favorite);
    document.getElementById("sun_go_ai").addEventListener("click", function () {
      document.getElementById("sun_ai_panel").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // 快捷问题
    document.getElementById("sun_ai_quick").innerHTML = SUN_QUICK_QUESTIONS.map(function (sun_q) {
      return '<button type="button" class="sun_ai_quick_item">' + sun_ui.escape(sun_q) + "</button>";
    }).join("");
    Array.prototype.forEach.call(document.querySelectorAll(".sun_ai_quick_item"), function (sun_btn) {
      sun_btn.addEventListener("click", function () {
        sun_ask(sun_btn.textContent);
      });
    });

    document.getElementById("sun_ai_send").addEventListener("click", function () {
      sun_ask(document.getElementById("sun_ai_input").value);
    });
    document.getElementById("sun_ai_input").addEventListener("keydown", function (sun_event) {
      if (sun_event.key === "Enter") {
        sun_ask(sun_event.target.value);
      }
    });

    sun_append_bubble(
      "你好，我是矿石科普助手。关于「" + sun_m.name + "」，你可以问我它的成因、硬度、成分或用途。",
      "ai"
    );
  }

  function sun_load() {
    if (!sun_id) {
      sun_main.innerHTML = sun_ui.empty("缺少矿石 id，请从图鉴进入详情页");
      return;
    }
    sun_api
      .get("/api/mineral/detail", { id: sun_id })
      .then(function (sun_data) {
        sun_detail = sun_data;
        sun_favorited = !!sun_data.favorited;
        document.title = sun_data.mineral.name + " · 中国地质博物馆";
        sun_render();
      })
      .catch(function (sun_error) {
        sun_main.innerHTML = sun_ui.empty(sun_error.message || "矿石不存在");
        sun_ui.toast(sun_error.message, "error");
      });
  }

  sun_load();
})();
