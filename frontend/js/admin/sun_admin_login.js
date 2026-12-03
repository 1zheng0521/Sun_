/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：后台登录逻辑：验证码、管理员角色校验、登录态写入
 */
(function () {
  "use strict";

  var sun_form = document.getElementById("sun_admin_login_form");
  var sun_captcha_box = document.getElementById("sun_admin_captcha_img");
  var sun_captcha_id = "";
  var sun_submitting = false;

  function sun_load_captcha() {
    sun_captcha_box.innerHTML = '<span class="sun_spinner"></span>';
    sun_api
      .get("/api/captcha")
      .then(function (sun_data) {
        sun_captcha_id = sun_data.captchaId;
        sun_captcha_box.innerHTML = sun_data.svg;
      })
      .catch(function (sun_error) {
        sun_captcha_box.innerHTML = '<span style="font-size:10px;color:#ef6b6b">加载失败</span>';
        sun_ui.toast(sun_error.message, "error");
      });
  }

  sun_captcha_box.addEventListener("click", sun_load_captcha);

  sun_form.addEventListener("submit", function (sun_event) {
    sun_event.preventDefault();
    if (sun_submitting) {
      return;
    }
    var sun_username = document.getElementById("sun_admin_username").value.trim();
    var sun_password = document.getElementById("sun_admin_password").value;
    var sun_code = document.getElementById("sun_admin_captcha").value.trim();
    if (!sun_username || !sun_password) {
      sun_ui.toast("请输入账号和密码", "error");
      return;
    }
    if (!sun_code) {
      sun_ui.toast("请输入图形验证码", "error");
      return;
    }

    sun_submitting = true;
    var sun_btn = document.getElementById("sun_admin_login_submit");
    sun_btn.disabled = true;
    sun_btn.textContent = "登录中…";

    sun_api
      .post("/api/user/login", {
        username: sun_username,
        password: sun_password,
        captchaId: sun_captcha_id,
        captchaCode: sun_code
      })
      .then(function (sun_data) {
        if (sun_data.user.role !== "admin") {
          sun_store.token_clear();
          throw new Error("该账号不是管理员，无法进入后台");
        }
        sun_store.token_set(sun_data.token);
        sun_store.user_set(sun_data.user);
        sun_ui.toast("登录成功，正在进入管理端", "success");
        setTimeout(function () {
          location.href = new URLSearchParams(location.search).get("redirect") || "index.html";
        }, 500);
      })
      .catch(function (sun_error) {
        sun_ui.toast(sun_error.message, "error");
        document.getElementById("sun_admin_captcha").value = "";
        sun_load_captcha();
        sun_submitting = false;
        sun_btn.disabled = false;
        sun_btn.textContent = "登录管理端";
      });
  });

  if (new URLSearchParams(location.search).get("expired")) {
    sun_ui.toast("登录状态已失效，请重新登录", "error");
  }
  sun_load_captcha();
})();
