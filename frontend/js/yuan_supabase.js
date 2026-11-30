/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：Supabase 客户端初始化。supabase-js 已由 npm 安装并本地化到 js/vendor/supabase.js，
 *       填入下方 url 与 anonKey 后，页面即可通过 window.yuan_supabase 访问后台数据。
 */
(function () {
  "use strict";

  // 项目配置：在 Supabase 控制台 Project Settings → API 中获取后填入
  window.yuan_supabase_config = {
    url: "",
    anonKey: ""
  };

  var yuan_config = window.yuan_supabase_config;

  if (!yuan_config.url || !yuan_config.anonKey) {
    window.yuan_supabase = null;
    console.warn("[yuan_supabase] 尚未配置 url / anonKey，Supabase 客户端未初始化");
    return;
  }

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    window.yuan_supabase = null;
    console.error("[yuan_supabase] 未找到本地 supabase-js，请确认 js/vendor/supabase.js 已加载");
    return;
  }

  try {
    window.yuan_supabase = window.supabase.createClient(yuan_config.url, yuan_config.anonKey);
    console.log("[yuan_supabase] 客户端初始化成功：" + yuan_config.url);
  } catch (yuan_error) {
    window.yuan_supabase = null;
    console.error("[yuan_supabase] 客户端初始化失败：", yuan_error);
  }
})();
