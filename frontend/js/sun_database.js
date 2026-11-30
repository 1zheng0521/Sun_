/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：数据库连接页交互。提交用户名/密码到本地后台接口，成功与失败均给出提示并输出控制台。
 */
(function () {
  "use strict";

  var sun_form = document.getElementById("sun_db_form");
  var sun_user_input = document.getElementById("sun_db_user");
  var sun_password_input = document.getElementById("sun_db_password");
  var sun_submit = document.getElementById("sun_db_submit");
  var sun_msg = document.getElementById("sun_db_msg");
  var sun_msg_title = document.getElementById("sun_db_msg_title");
  var sun_msg_detail = document.getElementById("sun_db_msg_detail");

  if (!sun_form || !sun_user_input || !sun_password_input || !sun_msg) {
    console.error("[sun_database] 页面结构缺失，脚本已停止执行");
    return;
  }

  // 直接以文件方式打开时，接口地址回退到本地服务
  var sun_api = window.location.protocol === "file:"
    ? "http://localhost:5173/api/sun_database_connect"
    : "/api/sun_database_connect";

  function sun_show_message(sun_type, sun_title, sun_detail) {
    sun_msg.className = "sun_msg is-visible sun_msg--" + sun_type;
    sun_msg_title.textContent = sun_title;
    sun_msg_detail.textContent = sun_detail || "";
  }

  function sun_hide_message() {
    sun_msg.className = "sun_msg";
    sun_msg_title.textContent = "";
    sun_msg_detail.textContent = "";
  }

  function sun_set_loading(sun_loading) {
    sun_submit.disabled = sun_loading;
    sun_submit.textContent = sun_loading ? "连接中..." : "连接数据库";
  }

  sun_form.addEventListener("submit", function (sun_event) {
    sun_event.preventDefault();
    sun_hide_message();

    var sun_user = sun_user_input.value.trim();
    var sun_password = sun_password_input.value;

    if (!sun_user || !sun_password) {
      sun_show_message("error", "请填写完整信息", "用户名和密码均不能为空");
      console.warn("[sun_database] 用户名或密码为空，已阻止提交");
      return;
    }

    sun_set_loading(true);
    console.log("[sun_database] 正在请求数据库连接，用户名：" + sun_user);

    fetch(sun_api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user: sun_user, password: sun_password })
    })
      .then(function (sun_response) {
        return sun_response.json();
      })
      .then(function (sun_result) {
        console.log("[sun_database] 服务器返回：", sun_result);

        if (sun_result && sun_result.ok) {
          sun_show_message(
            "success",
            sun_result.message || "数据库连接成功",
            "MySQL " + (sun_result.version || "-") +
              " | " + (sun_result.host || "-") + ":" + (sun_result.port || "-") +
              " | 用户 " + (sun_result.user || sun_user)
          );
        } else {
          sun_show_message(
            "error",
            "数据库连接失败",
            (sun_result && sun_result.message) || "未知错误，请查看控制台"
          );
          console.error("[sun_database] 连接失败：", sun_result);
        }
      })
      .catch(function (sun_error) {
        sun_show_message(
          "error",
          "无法连接后台服务",
          "请先运行 sun_run.bat 或 npm run dev 启动本地服务。错误信息：" + sun_error.message
        );
        console.error("[sun_database] 请求异常：", sun_error);
      })
      .finally(function () {
        sun_set_loading(false);
      });
  });

  console.log("[sun_database] 数据库连接页已就绪，接口：" + sun_api);
})();
