/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：前端通用交互层：Toast、确认框、页头滚动监听、底部 Tab、返回顶部、图谱轮播、
 *       canvas 矿石粒子背景、卡片模板与空状态模板
 */
(function (sun_window) {
  "use strict";

  var sun_doc = sun_window.document;
  var sun_is_admin = sun_window.location.pathname.indexOf("/admin/") !== -1;
  var sun_asset_prefix = sun_is_admin ? "../" : "";

  /* ---------- 基础工具 ---------- */

  function sun_icon(sun_name, sun_class) {
    return (
      '<svg class="sun_icon ' +
      (sun_class || "") +
      '" aria-hidden="true"><use href="' +
      sun_asset_prefix +
      'images/sun_icons.svg#sun_icon_' +
      sun_name +
      '"></use></svg>'
    );
  }

  // 数据库中的图片路径统一为 images/xxx，后台页面需要补 ../ 前缀
  function sun_img(sun_path) {
    if (!sun_path) {
      return sun_asset_prefix + "images/sun_mineral_01.svg";
    }
    if (/^(http|data:)/.test(sun_path)) {
      return sun_path;
    }
    return sun_asset_prefix + sun_path.replace(/^\.?\//, "");
  }

  function sun_escape(sun_text) {
    return String(sun_text === undefined || sun_text === null ? "" : sun_text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sun_debounce(sun_fn, sun_delay) {
    var sun_timer = null;
    return function () {
      var sun_args = arguments;
      var sun_scope = this;
      clearTimeout(sun_timer);
      sun_timer = setTimeout(function () {
        sun_fn.apply(sun_scope, sun_args);
      }, sun_delay || 300);
    };
  }

  function sun_fmt_date(sun_value, sun_with_time) {
    if (!sun_value) {
      return "-";
    }
    var sun_date = new Date(sun_value);
    if (isNaN(sun_date.getTime())) {
      return String(sun_value).slice(0, sun_with_time ? 16 : 10);
    }
    var sun_pad = function (sun_n) {
      return sun_n < 10 ? "0" + sun_n : String(sun_n);
    };
    var sun_text =
      sun_date.getFullYear() + "-" + sun_pad(sun_date.getMonth() + 1) + "-" + sun_pad(sun_date.getDate());
    if (sun_with_time) {
      sun_text += " " + sun_pad(sun_date.getHours()) + ":" + sun_pad(sun_date.getMinutes());
    }
    return sun_text;
  }

  /* ---------- Toast ---------- */

  function sun_toast(sun_message, sun_type) {
    var sun_wrap = sun_doc.querySelector(".sun_toast_wrap");
    if (!sun_wrap) {
      sun_wrap = sun_doc.createElement("div");
      sun_wrap.className = "sun_toast_wrap";
      sun_doc.body.appendChild(sun_wrap);
    }
    var sun_item = sun_doc.createElement("div");
    sun_item.className = "sun_toast" + (sun_type ? " sun_toast_" + sun_type : "");
    sun_item.textContent = sun_message;
    sun_wrap.appendChild(sun_item);
    setTimeout(function () {
      sun_item.style.transition = "opacity .3s ease, transform .3s ease";
      sun_item.style.opacity = "0";
      sun_item.style.transform = "translateY(-6px)";
      setTimeout(function () {
        if (sun_item.parentNode) {
          sun_item.parentNode.removeChild(sun_item);
        }
      }, 320);
    }, 1800);
  }

  /* ---------- 确认框 ---------- */

  function sun_confirm(sun_message, sun_title) {
    return new Promise(function (sun_resolve) {
      var sun_mask = sun_doc.createElement("div");
      sun_mask.style.cssText =
        "position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;" +
        "background:rgba(4,6,9,.72);backdrop-filter:blur(4px);padding:24px;";
      sun_mask.innerHTML =
        '<div style="width:100%;max-width:320px;padding:22px 20px 16px;border-radius:18px;background:#141a23;' +
        'border:1px solid rgba(255,255,255,.16);box-shadow:0 24px 60px rgba(0,0,0,.6);animation:sun_fade_up .25s ease both">' +
        '<div style="font-size:15px;font-weight:600;margin-bottom:8px">' +
        sun_escape(sun_title || "操作确认") +
        "</div>" +
        '<div style="font-size:13px;line-height:1.7;color:#8d9aad">' +
        sun_escape(sun_message) +
        "</div>" +
        '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px">' +
        '<button type="button" data-sun_cancel style="height:36px;padding:0 16px;border-radius:999px;font-size:13px;' +
        'color:#e9eef6;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">取消</button>' +
        '<button type="button" data-sun_ok style="height:36px;padding:0 18px;border-radius:999px;font-size:13px;' +
        'font-weight:600;color:#131720;background:linear-gradient(135deg,#f3d29b,#e8b464)">确定</button>' +
        "</div></div>";
      sun_doc.body.appendChild(sun_mask);
      var sun_close = function (sun_value) {
        if (sun_mask.parentNode) {
          sun_mask.parentNode.removeChild(sun_mask);
        }
        sun_resolve(sun_value);
      };
      sun_mask.querySelector("[data-sun_ok]").addEventListener("click", function () {
        sun_close(true);
      });
      sun_mask.querySelector("[data-sun_cancel]").addEventListener("click", function () {
        sun_close(false);
      });
      sun_mask.addEventListener("click", function (sun_event) {
        if (sun_event.target === sun_mask) {
          sun_close(false);
        }
      });
    });
  }

  /* ---------- 页头滚动阴影 ---------- */

  function sun_init_header_scroll() {
    var sun_header = sun_doc.querySelector(".sun_header");
    if (!sun_header) {
      return;
    }
    var sun_on_scroll = function () {
      if (sun_window.scrollY > 12) {
        sun_header.classList.add("sun_header_scrolled");
      } else {
        sun_header.classList.remove("sun_header_scrolled");
      }
    };
    sun_window.addEventListener("scroll", sun_on_scroll, { passive: true });
    sun_on_scroll();
  }

  /* ---------- 底部 Tab 高亮 ---------- */

  function sun_init_tabbar() {
    var sun_current = sun_doc.body.getAttribute("data-sun_tab");
    if (!sun_current) {
      return;
    }
    var sun_items = sun_doc.querySelectorAll(".sun_tabbar_item");
    Array.prototype.forEach.call(sun_items, function (sun_item) {
      if (sun_item.getAttribute("data-sun_tab_name") === sun_current) {
        sun_item.classList.add("sun_tabbar_active");
      }
    });
  }

  /* ---------- 返回顶部 ---------- */

  function sun_init_backtop() {
    var sun_btn = sun_doc.querySelector(".sun_backtop");
    if (!sun_btn) {
      sun_btn = sun_doc.createElement("button");
      sun_btn.type = "button";
      sun_btn.className = "sun_backtop";
      sun_btn.setAttribute("aria-label", "返回顶部");
      sun_btn.innerHTML = sun_icon("arrow_left");
      sun_btn.querySelector(".sun_icon").style.transform = "rotate(90deg)";
      sun_doc.body.appendChild(sun_btn);
      sun_btn.addEventListener("click", function () {
        sun_window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    var sun_toggle = function () {
      if (sun_window.scrollY > 320) {
        sun_btn.classList.add("sun_backtop_show");
      } else {
        sun_btn.classList.remove("sun_backtop_show");
      }
    };
    sun_window.addEventListener("scroll", sun_toggle, { passive: true });
    sun_toggle();
  }

  /* ---------- canvas 矿石粒子背景 ---------- */

  function sun_init_canvas(sun_canvas) {
    if (!sun_canvas || !sun_canvas.getContext) {
      return;
    }
    var sun_ctx = sun_canvas.getContext("2d");
    var sun_dpr = Math.min(sun_window.devicePixelRatio || 1, 2);
    var sun_particles = [];
    var sun_running = true;

    function sun_resize() {
      var sun_rect = sun_canvas.getBoundingClientRect();
      sun_canvas.width = Math.round(sun_rect.width * sun_dpr);
      sun_canvas.height = Math.round(sun_rect.height * sun_dpr);
      sun_ctx.setTransform(sun_dpr, 0, 0, sun_dpr, 0, 0);
      sun_build(sun_rect.width, sun_rect.height);
    }

    function sun_build(sun_w, sun_h) {
      var sun_total = Math.max(18, Math.round((sun_w * sun_h) / 16000));
      sun_particles = [];
      for (var sun_i = 0; sun_i < sun_total; sun_i++) {
        sun_particles.push({
          x: Math.random() * sun_w,
          y: Math.random() * sun_h,
          r: 0.8 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -0.08 - Math.random() * 0.2,
          alpha: 0.1 + Math.random() * 0.26,
          hue: Math.random() > 0.55 ? "slate" : "blue"
        });
      }
    }

    function sun_draw() {
      if (!sun_running) {
        return;
      }
      var sun_w = sun_canvas.width / sun_dpr;
      var sun_h = sun_canvas.height / sun_dpr;
      sun_ctx.clearRect(0, 0, sun_w, sun_h);
      for (var sun_i = 0; sun_i < sun_particles.length; sun_i++) {
        var sun_p = sun_particles[sun_i];
        sun_p.x += sun_p.vx;
        sun_p.y += sun_p.vy;
        if (sun_p.y < -10) {
          sun_p.y = sun_h + 8;
          sun_p.x = Math.random() * sun_w;
        }
        if (sun_p.x < -10) {
          sun_p.x = sun_w + 8;
        }
        if (sun_p.x > sun_w + 10) {
          sun_p.x = -8;
        }
        // 菱形晶体粒子
        sun_ctx.beginPath();
        sun_ctx.moveTo(sun_p.x, sun_p.y - sun_p.r * 1.8);
        sun_ctx.lineTo(sun_p.x + sun_p.r, sun_p.y);
        sun_ctx.lineTo(sun_p.x, sun_p.y + sun_p.r * 1.8);
        sun_ctx.lineTo(sun_p.x - sun_p.r, sun_p.y);
        sun_ctx.closePath();
        sun_ctx.fillStyle =
          sun_p.hue === "blue"
            ? "rgba(47, 110, 168, " + sun_p.alpha + ")"
            : "rgba(122, 134, 152, " + sun_p.alpha + ")";
        sun_ctx.fill();
      }
      sun_window.requestAnimationFrame(sun_draw);
    }

    sun_doc.addEventListener("visibilitychange", function () {
      sun_running = !sun_doc.hidden;
      if (sun_running) {
        sun_window.requestAnimationFrame(sun_draw);
      }
    });

    sun_window.addEventListener("resize", sun_debounce(sun_resize, 200));
    sun_resize();
    sun_window.requestAnimationFrame(sun_draw);
  }

  /* ---------- 轮播图 ---------- */

  function sun_init_carousel(sun_root, sun_options) {
    if (!sun_root) {
      return;
    }
    var sun_opt = sun_options || {};
    var sun_track = sun_root.querySelector(".sun_carousel_track");
    var sun_slides = sun_root.querySelectorAll(".sun_carousel_slide");
    var sun_dots_box = sun_root.querySelector(".sun_carousel_dots");
    if (!sun_track || sun_slides.length < 2) {
      return;
    }
    var sun_index = 0;
    var sun_timer = null;

    Array.prototype.forEach.call(sun_slides, function (sun_slide, sun_i) {
      var sun_dot = sun_doc.createElement("span");
      sun_dot.className = "sun_carousel_dot" + (sun_i === 0 ? " sun_carousel_dot_active" : "");
      sun_dot.addEventListener("click", function () {
        sun_go(sun_i);
        sun_restart();
      });
      if (sun_dots_box) {
        sun_dots_box.appendChild(sun_dot);
      }
    });

    function sun_go(sun_next) {
      sun_index = (sun_next + sun_slides.length) % sun_slides.length;
      sun_track.style.transform = "translateX(-" + sun_index * 100 + "%)";
      var sun_dots = sun_root.querySelectorAll(".sun_carousel_dot");
      Array.prototype.forEach.call(sun_dots, function (sun_dot, sun_i) {
        sun_dot.classList.toggle("sun_carousel_dot_active", sun_i === sun_index);
      });
      // 页码：01 / 03
      var sun_count = sun_root.querySelector(".sun_carousel_count b");
      if (sun_count) {
        var sun_no = sun_index + 1;
        sun_count.textContent = (sun_no < 10 ? "0" : "") + sun_no;
      }
    }

    // 左右切换按钮
    var sun_prev = sun_root.querySelector("[data-sun_prev]");
    var sun_next = sun_root.querySelector("[data-sun_next]");
    if (sun_prev) {
      sun_prev.addEventListener("click", function () {
        sun_go(sun_index - 1);
        sun_restart();
      });
    }
    if (sun_next) {
      sun_next.addEventListener("click", function () {
        sun_go(sun_index + 1);
        sun_restart();
      });
    }

    function sun_restart() {
      clearInterval(sun_timer);
      sun_timer = setInterval(function () {
        sun_go(sun_index + 1);
      }, sun_opt.interval || 4200);
    }

    // 手势滑动
    var sun_start_x = 0;
    var sun_moved = false;
    sun_root.addEventListener(
      "touchstart",
      function (sun_event) {
        sun_start_x = sun_event.touches[0].clientX;
        sun_moved = false;
        clearInterval(sun_timer);
      },
      { passive: true }
    );
    sun_root.addEventListener(
      "touchend",
      function (sun_event) {
        var sun_delta = sun_event.changedTouches[0].clientX - sun_start_x;
        if (Math.abs(sun_delta) > 40) {
          sun_moved = true;
          sun_go(sun_index + (sun_delta < 0 ? 1 : -1));
        }
        sun_restart();
      },
      { passive: true }
    );

    sun_restart();
  }

  /* ---------- 模板 ---------- */

  function sun_mineral_card(sun_item) {
    var sun_hardness = Number(sun_item.hardness) ? Number(sun_item.hardness).toFixed(1) : "-";
    return (
      '<a class="sun_mineral_card" href="detail.html?id=' +
      sun_item.id +
      '">' +
      '<div class="sun_mineral_thumb">' +
      '<img src="' +
      sun_img(sun_item.image) +
      '" alt="' +
      sun_escape(sun_item.name) +
      '" loading="lazy">' +
      (sun_item.category_name
        ? '<span class="sun_mineral_thumb_tag">' + sun_escape(sun_item.category_name) + "</span>"
        : "") +
      "</div>" +
      '<div class="sun_mineral_body">' +
      "<div>" +
      '<div class="sun_mineral_head"><span class="sun_mineral_name">' +
      sun_escape(sun_item.name) +
      '</span><span class="sun_mineral_en">' +
      sun_escape(sun_item.en_name) +
      "</span></div>" +
      '<p class="sun_mineral_summary">' +
      sun_escape(sun_item.summary) +
      "</p>" +
      "</div>" +
      '<div class="sun_mineral_meta">' +
      '<span class="sun_chip sun_chip_gold">硬度 ' +
      sun_hardness +
      "</span>" +
      '<span class="sun_chip">' +
      sun_escape(sun_item.formula) +
      "</span>" +
      '<span class="sun_chip sun_chip_cyan">' +
      sun_escape(sun_item.origin) +
      "</span>" +
      "</div>" +
      "</div></a>"
    );
  }

  function sun_loading_text(sun_text) {
    return '<div class="sun_loading"><span class="sun_spinner"></span>' + sun_escape(sun_text || "加载中") + "</div>";
  }

  function sun_empty_text(sun_text) {
    return '<div class="sun_empty">' + sun_icon("crystal") + "<p>" + sun_escape(sun_text || "暂无数据") + "</p></div>";
  }

  function sun_skeleton(sun_count) {
    var sun_html = "";
    for (var sun_i = 0; sun_i < (sun_count || 3); sun_i++) {
      sun_html += '<div class="sun_skeleton"></div>';
    }
    return sun_html;
  }

  /* ---------- 卡片滚动入场 ---------- */
  function sun_init_reveal() {
    if (!sun_window.IntersectionObserver) {
      return;
    }
    if (sun_window.matchMedia && sun_window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    var sun_observer = new IntersectionObserver(function (sun_entries) {
      for (var sun_i = 0; sun_i < sun_entries.length; sun_i++) {
        var sun_entry = sun_entries[sun_i];
        if (!sun_entry.isIntersecting) {
          continue;
        }
        var sun_target = sun_entry.target;
        sun_observer.unobserve(sun_target);
        sun_target.classList.add("sun_reveal_in");
        sun_window.setTimeout(function (sun_node) {
          return function () {
            sun_node.classList.remove("sun_reveal", "sun_reveal_in");
          };
        }(sun_target), 620);
      }
    }, { threshold: 0.12, rootMargin: "0px 0px 60px 0px" });

    function sun_tag(sun_node) {
      if (sun_node.classList.contains("sun_reveal") || sun_node.classList.contains("sun_reveal_in")) {
        return;
      }
      sun_node.classList.add("sun_reveal");
      sun_observer.observe(sun_node);
    }

    function sun_scan(sun_root) {
      if (!sun_root || sun_root.nodeType !== 1) {
        return;
      }
      if (sun_root.classList.contains("sun_mineral_card")) {
        sun_tag(sun_root);
      }
      var sun_nodes = sun_root.querySelectorAll(".sun_mineral_card");
      for (var sun_i = 0; sun_i < sun_nodes.length; sun_i++) {
        sun_tag(sun_nodes[sun_i]);
      }
    }

    sun_scan(sun_doc.body);
    if (sun_window.MutationObserver) {
      new MutationObserver(function (sun_records) {
        for (var sun_i = 0; sun_i < sun_records.length; sun_i++) {
          var sun_added = sun_records[sun_i].addedNodes;
          for (var sun_j = 0; sun_j < sun_added.length; sun_j++) {
            sun_scan(sun_added[sun_j]);
          }
        }
      }).observe(sun_doc.body, { childList: true, subtree: true });
    }
  }

  // 页面初始化统一入口（后台 PC 页面不做移动端初始化）
  function sun_init_page() {
    if (sun_doc.body.classList.contains("sun_admin_body")) {
      return;
    }
    sun_init_header_scroll();
    sun_init_tabbar();
    sun_init_backtop();
    sun_init_reveal();
  }

  sun_window.sun_ui = {
    icon: sun_icon,
    img: sun_img,
    escape: sun_escape,
    debounce: sun_debounce,
    fmt_date: sun_fmt_date,
    toast: sun_toast,
    confirm: sun_confirm,
    canvas: sun_init_canvas,
    carousel: sun_init_carousel,
    mineral_card: sun_mineral_card,
    loading: sun_loading_text,
    empty: sun_empty_text,
    skeleton: sun_skeleton,
    init: sun_init_page
  };

  if (sun_doc.readyState === "loading") {
    sun_doc.addEventListener("DOMContentLoaded", sun_init_page);
  } else {
    sun_init_page();
  }
})(window);
