/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：前端统一请求层。封装 fetch、token 存取、{code,message,data} 解析、401 拦截跳转
 */
(function (sun_window) {
  "use strict";

  var SUN_TOKEN_KEY = "sun_token";
  var SUN_USER_KEY = "sun_user";
  var SUN_ADMIN_KEY = "sun_admin_token";

  // 是否处于后台管理目录
  function sun_is_admin_page() {
    return sun_window.location.pathname.indexOf("/admin/") !== -1;
  }

  // 当前页面使用的 token 键：后台单独存一份，避免前台与后台登录态互相覆盖
  function sun_token_key() {
    return sun_is_admin_page() ? SUN_ADMIN_KEY : SUN_TOKEN_KEY;
  }

  var sun_store = {
    token_get: function () {
      return sun_window.localStorage.getItem(sun_token_key()) || "";
    },
    token_set: function (sun_token) {
      sun_window.localStorage.setItem(sun_token_key(), sun_token);
    },
    token_clear: function () {
      sun_window.localStorage.removeItem(SUN_TOKEN_KEY);
      sun_window.localStorage.removeItem(SUN_ADMIN_KEY);
    },
    user_get: function () {
      var sun_raw = sun_window.localStorage.getItem(SUN_USER_KEY);
      if (!sun_raw) {
        return null;
      }
      try {
        return JSON.parse(sun_raw);
      } catch (sun_error) {
        console.error("[sun_api] 本地用户信息解析失败", sun_error);
        return null;
      }
    },
    user_set: function (sun_user) {
      sun_window.localStorage.setItem(SUN_USER_KEY, JSON.stringify(sun_user || {}));
    },
    user_clear: function () {
      sun_window.localStorage.removeItem(SUN_USER_KEY);
    }
  };

  // 401 统一处理：清空登录态并跳转登录页
  function sun_handle_401(sun_message) {
    sun_store.token_clear();
    sun_store.user_clear();
    console.warn("[sun_api] 登录态失效：" + sun_message);
    var sun_path = sun_window.location.pathname;
    if (sun_path.indexOf("login.html") !== -1) {
      return;
    }
    if (sun_is_admin_page()) {
      sun_window.location.replace("login.html?expired=1");
      return;
    }
    var sun_back = sun_path.split("/").pop() + sun_window.location.search;
    sun_window.location.replace("login.html?redirect=" + encodeURIComponent(sun_back));
  }

  // 拼接查询串
  function sun_build_url(sun_path, sun_params) {
    if (!sun_params) {
      return sun_path;
    }
    var sun_parts = [];
    Object.keys(sun_params).forEach(function (sun_key) {
      var sun_value = sun_params[sun_key];
      if (sun_value === undefined || sun_value === null || sun_value === "") {
        return;
      }
      sun_parts.push(encodeURIComponent(sun_key) + "=" + encodeURIComponent(sun_value));
    });
    if (!sun_parts.length) {
      return sun_path;
    }
    return sun_path + (sun_path.indexOf("?") === -1 ? "?" : "&") + sun_parts.join("&");
  }

  /**
   * 统一请求
   * @param {string} sun_path 接口路径，如 /api/mineral/list
   * @param {object} sun_options { method, params, data, auth }
   */
  function sun_request(sun_path, sun_options) {
    var sun_opt = sun_options || {};
    var sun_method = (sun_opt.method || "GET").toUpperCase();
    var sun_url = sun_build_url(sun_path, sun_opt.params);
    var sun_headers = { Accept: "application/json" };
    var sun_token = sun_store.token_get();
    if (sun_token) {
      sun_headers.Authorization = "Bearer " + sun_token;
    }
    var sun_config = { method: sun_method, headers: sun_headers };
    if (sun_opt.data !== undefined && sun_opt.data !== null) {
      sun_headers["Content-Type"] = "application/json";
      sun_config.body = JSON.stringify(sun_opt.data);
    }

    console.log("[sun_api] 请求 " + sun_method + " " + sun_url);
    return sun_window
      .fetch(sun_url, sun_config)
      .then(function (sun_response) {
        return sun_response.json().catch(function () {
          return { code: sun_response.status, message: "响应解析失败", data: null };
        });
      })
      .then(function (sun_result) {
        if (sun_result && sun_result.code === 0) {
          console.log("[sun_api] 响应 " + sun_url, sun_result);
          return sun_result.data;
        }
        var sun_message = (sun_result && sun_result.message) || "请求失败";
        console.error("[sun_api] 业务失败 " + sun_url + " => " + sun_message, sun_result);
        if (sun_result && sun_result.code === 401) {
          sun_handle_401(sun_message);
        }
        var sun_error = new Error(sun_message);
        sun_error.code = sun_result ? sun_result.code : 500;
        throw sun_error;
      })
      .catch(function (sun_error) {
        if (!sun_error.code) {
          console.error("[sun_api] 网络异常 " + sun_url, sun_error);
          sun_error.code = 0;
          sun_error.message = "网络异常，请确认本地服务已启动";
        }
        throw sun_error;
      });
  }

  // 页面级登录守卫：未登录直接跳转
  function sun_require_login_page() {
    if (sun_store.token_get()) {
      return true;
    }
    var sun_path = sun_window.location.pathname;
    var sun_back = sun_path.split("/").pop() + sun_window.location.search;
    if (sun_is_admin_page()) {
      sun_window.location.replace("login.html?redirect=" + encodeURIComponent("index.html"));
    } else {
      sun_window.location.replace("login.html?redirect=" + encodeURIComponent(sun_back));
    }
    return false;
  }

  sun_window.sun_store = sun_store;
  sun_window.sun_api = {
    request: sun_request,
    get: function (sun_path, sun_params) {
      return sun_request(sun_path, { params: sun_params });
    },
    post: function (sun_path, sun_data) {
      return sun_request(sun_path, { method: "POST", data: sun_data });
    },
    put: function (sun_path, sun_data) {
      return sun_request(sun_path, { method: "PUT", data: sun_data });
    },
    del: function (sun_path) {
      return sun_request(sun_path, { method: "DELETE" });
    },
    is_admin_page: sun_is_admin_page,
    require_login_page: sun_require_login_page
  };
})(window);
