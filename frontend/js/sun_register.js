/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：注册页逻辑：实时正则校验、两次密码一致性、用户名唯一性由后端判定
 */
(function () {
  "use strict";

  var sun_form = document.getElementById("sun_register_form");
  var sun_submitting = false;

  var SUN_USERNAME_RE = /^[a-zA-Z][a-zA-Z0-9_]{3,19}$/;
  var SUN_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function sun_set_tip(sun_name, sun_message) {
    var sun_tip = document.querySelector('[data-sun_tip="' + sun_name + '"]');
    if (sun_tip) {
      sun_tip.textContent = sun_message || "";
    }
    var sun_input = document.getElementById("sun_reg_" + sun_name);
    if (sun_input && sun_input.parentNode) {
      sun_input.parentNode.classList.toggle("sun_field_error", !!sun_message);
    }
  }

  function sun_check_username() {
    var sun_value = document.getElementById("sun_reg_username").value.trim();
    if (!sun_value) {
      sun_set_tip("username", "请输入用户名");
      return false;
    }
    if (!SUN_USERNAME_RE.test(sun_value)) {
      sun_set_tip("username", "需以字母开头，4-20 位字母、数字或下划线");
      return false;
    }
    sun_set_tip("username", "");
    return true;
  }

  function sun_check_email() {
    var sun_value = document.getElementById("sun_reg_email").value.trim();
    if (sun_value && !SUN_EMAIL_RE.test(sun_value)) {
      sun_set_tip("email", "邮箱格式不正确");
      return false;
    }
    sun_set_tip("email", "");
    return true;
  }

  function sun_check_password() {
    var sun_value = document.getElementById("sun_reg_password").value;
    if (sun_value.length < 6 || sun_value.length > 20) {
      sun_set_tip("password", "密码长度需为 6-20 位");
      return false;
    }
    sun_set_tip("password", "");
    return true;
  }

  function sun_check_password2() {
    var sun_value = document.getElementById("sun_reg_password2").value;
    if (sun_value !== document.getElementById("sun_reg_password").value) {
      sun_set_tip("password2", "两次输入的密码不一致");
      return false;
    }
    sun_set_tip("password2", "");
    return true;
  }

  document.getElementById("sun_reg_username").addEventListener("blur", sun_check_username);
  document.getElementById("sun_reg_email").addEventListener("blur", sun_check_email);
  document.getElementById("sun_reg_password").addEventListener("blur", sun_check_password);
  document.getElementById("sun_reg_password2").addEventListener("blur", sun_check_password2);

  sun_form.addEventListener("submit", function (sun_event) {
    sun_event.preventDefault();
    if (sun_submitting) {
      return;
    }
    var sun_ok = sun_check_username() && sun_check_email() && sun_check_password() && sun_check_password2();
    if (!sun_ok) {
      return;
    }

    sun_submitting = true;
    var sun_btn = document.getElementById("sun_reg_submit");
    sun_btn.disabled = true;
    sun_btn.textContent = "注册中…";

    sun_api
      .post("/api/user/register", {
        username: document.getElementById("sun_reg_username").value.trim(),
        nickname: document.getElementById("sun_reg_nickname").value.trim(),
        email: document.getElementById("sun_reg_email").value.trim(),
        password: document.getElementById("sun_reg_password").value
      })
      .then(function (sun_data) {
        sun_ui.toast("注册成功，即将跳转登录", "success");
        console.log("[sun_register] 注册成功 id=" + sun_data.id);
        setTimeout(function () {
          location.href = "login.html";
        }, 900);
      })
      .catch(function (sun_error) {
        sun_ui.toast(sun_error.message, "error");
        if (/用户名/.test(sun_error.message)) {
          sun_set_tip("username", sun_error.message);
        }
        sun_submitting = false;
        sun_btn.disabled = false;
        sun_btn.textContent = "注册";
      });
  });
})();
