/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：登录页逻辑：图形验证码加载与刷新、表单校验、登录成功后保存 token 并跳转
 */
(function () {
  "use strict";

  var sun_form = document.getElementById("sun_login_form");
  var sun_captcha_img = document.getElementById("sun_login_captcha_img");
  var sun_captcha_id = "";
  var sun_submitting = false;

  function sun_set_tip(sun_name, sun_message) {
    var sun_tip = document.querySelector('[data-sun_tip="' + sun_name + '"]');
    if (sun_tip) {
      sun_tip.textContent = sun_message || "";
    }
    var sun_input = document.getElementById("sun_login_" + sun_name);
    if (sun_input && sun_input.parentNode) {
      sun_input.parentNode.classList.toggle("sun_field_error", !!sun_message);
    }
  }

  function sun_clear_tips() {
    ["username", "password", "captcha"].forEach(function (sun_name) {
      sun_set_tip(sun_name, "");
    });
  }

  function sun_load_captcha() {
    sun_captcha_img.innerHTML = '<span class="sun_spinner"></span>';
    sun_api
      .get("/api/captcha")
      .then(function (sun_data) {
        sun_captcha_id = sun_data.captchaId;
        sun_captcha_img.innerHTML = sun_data.svg;
      })
      .catch(function (sun_error) {
        sun_captcha_img.innerHTML = '<span style="font-size:10px;color:#ef6b6b">加载失败</span>';
        sun_ui.toast(sun_error.message, "error");
      });
  }

  sun_captcha_img.addEventListener("click", sun_load_captcha);

  sun_form.addEventListener("submit", function (sun_event) {
    sun_event.preventDefault();
    if (sun_submitting) {
      return;
    }
    sun_clear_tips();

    var sun_username = document.getElementById("sun_login_username").value.trim();
    var sun_password = document.getElementById("sun_login_password").value;
    var sun_captcha_code = document.getElementById("sun_login_captcha").value.trim();

    if (!/^[a-zA-Z][a-zA-Z0-9_]{3,19}$/.test(sun_username)) {
      sun_set_tip("username", "用户名以字母开头，4-20 位字母、数字或下划线");
      return;
    }
    if (sun_password.length < 6) {
      sun_set_tip("password", "密码至少 6 位");
      return;
    }
    if (!sun_captcha_code || sun_captcha_code.length < 4) {
      sun_set_tip("captcha", "请输入 4 位图形验证码");
      return;
    }
    if (!sun_captcha_id) {
      sun_load_captcha();
      sun_ui.toast("验证码已刷新，请重新输入", "error");
      return;
    }

    sun_submitting = true;
    var sun_submit_btn = document.getElementById("sun_login_submit");
    sun_submit_btn.disabled = true;
    sun_submit_btn.textContent = "登录中…";

    sun_api
      .post("/api/user/login", {
        username: sun_username,
        password: sun_password,
        captchaId: sun_captcha_id,
        captchaCode: sun_captcha_code
      })
      .then(function (sun_data) {
        sun_store.token_set(sun_data.token);
        sun_store.user_set(sun_data.user);
        sun_ui.toast("登录成功，欢迎 " + sun_data.user.nickname, "success");
        var sun_redirect = new URLSearchParams(location.search).get("redirect");
        setTimeout(function () {
          location.href = sun_redirect || "profile.html";
        }, 620);
      })
      .catch(function (sun_error) {
        sun_ui.toast(sun_error.message, "error");
        if (/验证码/.test(sun_error.message)) {
          sun_set_tip("captcha", sun_error.message);
        }
        document.getElementById("sun_login_captcha").value = "";
        sun_load_captcha();
        sun_submitting = false;
        sun_submit_btn.disabled = false;
        sun_submit_btn.textContent = "登录";
      });
  });

  if (new URLSearchParams(location.search).get("expired")) {
    sun_ui.toast("登录状态已失效，请重新登录", "error");
  }
  sun_load_captcha();
})();
