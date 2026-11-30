/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：首页 canvas 背景动画（粒子星网 + 鼠标交互），全局对象名以 sun_ 开头
 */
(function () {
  "use strict";

  var sun_canvas = document.getElementById("sun_canvas");
  if (!sun_canvas || !sun_canvas.getContext) {
    console.error("[sun_canvas] 当前浏览器不支持 canvas，背景动画已跳过");
    return;
  }

  var sun_ctx = sun_canvas.getContext("2d");
  var sun_dpr = Math.min(window.devicePixelRatio || 1, 2);
  var sun_colors = ["#5fe6ff", "#a78bfa", "#fb7185", "#ffffff"];
  var sun_particles = [];
  var sun_mouse = { x: -9999, y: -9999 };
  var sun_raf_id = null;
  var sun_w = 0;
  var sun_h = 0;
  var sun_reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function sun_create_particle() {
    var sun_angle = Math.random() * Math.PI * 2;
    var sun_speed = 0.12 + Math.random() * 0.32;
    return {
      x: Math.random() * sun_w,
      y: Math.random() * sun_h,
      vx: Math.cos(sun_angle) * sun_speed,
      vy: Math.sin(sun_angle) * sun_speed,
      r: 0.8 + Math.random() * 1.7,
      color: sun_colors[Math.floor(Math.random() * sun_colors.length)]
    };
  }

  function sun_resize() {
    sun_w = window.innerWidth;
    sun_h = window.innerHeight;
    sun_canvas.width = Math.floor(sun_w * sun_dpr);
    sun_canvas.height = Math.floor(sun_h * sun_dpr);
    sun_canvas.style.width = sun_w + "px";
    sun_canvas.style.height = sun_h + "px";
    sun_ctx.setTransform(sun_dpr, 0, 0, sun_dpr, 0, 0);

    var sun_target = Math.max(36, Math.min(110, Math.round((sun_w * sun_h) / 16000)));
    while (sun_particles.length > sun_target) {
      sun_particles.pop();
    }
    while (sun_particles.length < sun_target) {
      sun_particles.push(sun_create_particle());
    }
    sun_draw();
  }

  function sun_draw() {
    sun_ctx.clearRect(0, 0, sun_w, sun_h);

    var sun_i;
    var sun_j;
    var sun_a;
    var sun_b;
    var sun_dx;
    var sun_dy;
    var sun_dist;
    var sun_limit = 132;

    for (sun_i = 0; sun_i < sun_particles.length; sun_i++) {
      sun_a = sun_particles[sun_i];
      for (sun_j = sun_i + 1; sun_j < sun_particles.length; sun_j++) {
        sun_b = sun_particles[sun_j];
        sun_dx = sun_a.x - sun_b.x;
        sun_dy = sun_a.y - sun_b.y;
        sun_dist = Math.sqrt(sun_dx * sun_dx + sun_dy * sun_dy);
        if (sun_dist < sun_limit) {
          sun_ctx.beginPath();
          sun_ctx.strokeStyle = "rgba(140, 190, 255, " + (0.22 * (1 - sun_dist / sun_limit)).toFixed(3) + ")";
          sun_ctx.lineWidth = 0.7;
          sun_ctx.moveTo(sun_a.x, sun_a.y);
          sun_ctx.lineTo(sun_b.x, sun_b.y);
          sun_ctx.stroke();
        }
      }
    }

    for (sun_i = 0; sun_i < sun_particles.length; sun_i++) {
      var sun_p = sun_particles[sun_i];

      sun_dx = sun_p.x - sun_mouse.x;
      sun_dy = sun_p.y - sun_mouse.y;
      sun_dist = Math.sqrt(sun_dx * sun_dx + sun_dy * sun_dy);
      if (sun_dist < 150 && sun_dist > 0.001) {
        var sun_force = (1 - sun_dist / 150) * 0.5;
        sun_p.x += (sun_dx / sun_dist) * sun_force;
        sun_p.y += (sun_dy / sun_dist) * sun_force;
      }

      sun_p.x += sun_p.vx;
      sun_p.y += sun_p.vy;

      if (sun_p.x < -20) {
        sun_p.x = sun_w + 20;
      } else if (sun_p.x > sun_w + 20) {
        sun_p.x = -20;
      }
      if (sun_p.y < -20) {
        sun_p.y = sun_h + 20;
      } else if (sun_p.y > sun_h + 20) {
        sun_p.y = -20;
      }

      sun_ctx.beginPath();
      sun_ctx.fillStyle = sun_p.color;
      sun_ctx.globalAlpha = 0.72;
      sun_ctx.arc(sun_p.x, sun_p.y, sun_p.r, 0, Math.PI * 2);
      sun_ctx.fill();
      sun_ctx.globalAlpha = 1;
    }
  }

  function sun_loop() {
    sun_draw();
    sun_raf_id = window.requestAnimationFrame(sun_loop);
  }

  function sun_start() {
    if (sun_reduced || sun_raf_id !== null) {
      return;
    }
    sun_raf_id = window.requestAnimationFrame(sun_loop);
  }

  function sun_stop() {
    if (sun_raf_id !== null) {
      window.cancelAnimationFrame(sun_raf_id);
      sun_raf_id = null;
    }
  }

  window.addEventListener("resize", sun_resize);
  window.addEventListener("mousemove", function (sun_event) {
    sun_mouse.x = sun_event.clientX;
    sun_mouse.y = sun_event.clientY;
  });
  window.addEventListener("mouseleave", function () {
    sun_mouse.x = -9999;
    sun_mouse.y = -9999;
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      sun_stop();
    } else {
      sun_start();
    }
  });

  sun_resize();
  sun_start();
  console.log("[sun_canvas] 背景动画已启动，粒子数：" + sun_particles.length);
})();
