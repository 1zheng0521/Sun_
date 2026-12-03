/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：知识小测逻辑：接口取题、逐题判定、计分、最高分写入 localStorage
 */
(function () {
  "use strict";

  var SUN_BEST_KEY = "sun_quiz_best";
  var sun_box = document.getElementById("sun_quiz_box");
  var sun_questions = [];
  var sun_index = 0;
  var sun_score = 0;
  var sun_locked = false;

  function sun_next_question() {
    if (sun_index >= sun_questions.length) {
      sun_show_result();
      return;
    }
    sun_locked = false;
    var sun_q = sun_questions[sun_index];
    var sun_percent = Math.round((sun_index / sun_questions.length) * 100);

    sun_box.innerHTML =
      '<div class="sun_quiz_progress"><span>第 ' + (sun_index + 1) + " / " + sun_questions.length + " 题</span>" +
      "<span>当前得分 " + sun_score + "</span></div>" +
      '<div class="sun_quiz_bar"><div class="sun_quiz_bar_inner" style="width:' + sun_percent + '%"></div></div>' +
      '<h3 class="sun_quiz_question">' + sun_ui.escape(sun_q.question) + "</h3>" +
      '<div class="sun_quiz_options" id="sun_quiz_options">' +
      sun_q.options
        .map(function (sun_option, sun_i) {
          return (
            '<button type="button" class="sun_quiz_option" data-sun_option="' +
            sun_ui.escape(sun_option) +
            '"><span class="sun_quiz_option_index">' +
            String.fromCharCode(65 + sun_i) +
            "</span><span>" +
            sun_ui.escape(sun_option) +
            "</span></button>"
          );
        })
        .join("") +
      "</div>";

    var sun_ops = document.querySelectorAll(".sun_quiz_option");
    Array.prototype.forEach.call(sun_ops, function (sun_btn) {
      sun_btn.addEventListener("click", function () {
        if (sun_locked) {
          return;
        }
        sun_locked = true;
        var sun_pick = sun_btn.getAttribute("data-sun_option");
        var sun_right = sun_pick === String(sun_q.answer);
        Array.prototype.forEach.call(sun_ops, function (sun_item) {
          var sun_value = sun_item.getAttribute("data-sun_option");
          if (sun_value === String(sun_q.answer)) {
            sun_item.classList.add("sun_quiz_right");
          } else if (sun_item === sun_btn) {
            sun_item.classList.add("sun_quiz_wrong");
          }
        });
        if (sun_right) {
          sun_score++;
          sun_ui.toast("回答正确", "success");
        } else {
          sun_ui.toast("正确答案：" + sun_q.answer, "error");
        }
        var sun_bar = sun_box.querySelector(".sun_quiz_bar_inner");
        if (sun_bar) {
          sun_bar.style.width = Math.round(((sun_index + 1) / sun_questions.length) * 100) + "%";
        }
        setTimeout(function () {
          sun_index++;
          sun_next_question();
        }, 1100);
      });
    });
  }

  function sun_show_result() {
    var sun_best = Number(localStorage.getItem(SUN_BEST_KEY)) || 0;
    var sun_is_new_best = sun_score > sun_best;
    if (sun_is_new_best) {
      localStorage.setItem(SUN_BEST_KEY, String(sun_score));
      sun_best = sun_score;
    }
    var sun_level = "继续加油";
    if (sun_score >= sun_questions.length) {
      sun_level = "满分矿物学家";
    } else if (sun_score >= sun_questions.length - 1) {
      sun_level = "很接近满分";
    } else if (sun_score >= Math.ceil(sun_questions.length / 2)) {
      sun_level = "基础不错";
    }

    sun_box.innerHTML =
      '<div class="sun_quiz_result">' +
      '<div class="sun_quiz_score">' + sun_score + "<small> / " + sun_questions.length + "</small></div>" +
      '<div class="sun_quiz_best">' + sun_level + " · 历史最高 " + sun_best + " 分" +
      (sun_is_new_best ? " · 新纪录！" : "") + "</div>" +
      '<button type="button" class="sun_btn sun_btn_block" id="sun_quiz_restart">再来一组</button>' +
      '<a class="sun_btn sun_btn_block sun_btn_ghost" href="list.html" style="margin-top:10px">去图鉴复习</a>' +
      "</div>";

    document.getElementById("sun_quiz_restart").addEventListener("click", function () {
      sun_index = 0;
      sun_score = 0;
      sun_load();
    });
  }

  function sun_load() {
    sun_box.innerHTML = '<div class="sun_loading"><span class="sun_spinner"></span>正在出题</div>';
    sun_api
      .get("/api/quiz/questions", { count: 5 })
      .then(function (sun_data) {
        sun_questions = sun_data || [];
        if (!sun_questions.length) {
          sun_box.innerHTML = sun_ui.empty("题库为空，请先在后台添加矿石");
          return;
        }
        sun_next_question();
      })
      .catch(function (sun_error) {
        sun_box.innerHTML = sun_ui.empty("出题失败，请稍后重试");
        sun_ui.toast(sun_error.message, "error");
      });
  }

  sun_load();
})();
