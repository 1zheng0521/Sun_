/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：Supabase 客户端初始化。supabase-js 已由 npm 安装并本地化到 js/vendor/supabase.js，
 *       填入下方 url 与 anonKey 后，页面即可通过 window.sun_supabase 访问后台数据。
 */
(function () {
  "use strict";

  // 项目配置：在 Supabase 控制台 Project Settings → API 中获取后填入
  window.sun_supabase_config = {
    url: "",
    anonKey: ""
  };

  var sun_config = window.sun_supabase_config;

  if (!sun_config.url || !sun_config.anonKey) {
    window.sun_supabase = null;
    console.warn("[sun_supabase] 尚未配置 url / anonKey，Supabase 客户端未初始化");
    return;
  }

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    window.sun_supabase = null;
    console.error("[sun_supabase] 未找到本地 supabase-js，请确认 js/vendor/supabase.js 已加载");
    return;
  }

  try {
    window.sun_supabase = window.supabase.createClient(sun_config.url, sun_config.anonKey);
    console.log("[sun_supabase] 客户端初始化成功：" + sun_config.url);
  } catch (sun_error) {
    window.sun_supabase = null;
    console.error("[sun_supabase] 客户端初始化失败：", sun_error);
  }
})();
