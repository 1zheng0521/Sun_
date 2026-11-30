/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：首页 canvas 背景动画（粒子星网 + 鼠标交互），全局对象名以 yuan_ 开头
 */
(function () {
  "use strict";

  var yuan_canvas = document.getElementById("yuan_canvas");
  if (!yuan_canvas || !yuan_canvas.getContext) {
    console.error("[yuan_canvas] 当前浏览器不支持 canvas，背景动画已跳过");
    return;
  }

  var yuan_ctx = yuan_canvas.getContext("2d");
  var yuan_dpr = Math.min(window.devicePixelRatio || 1, 2);
  var yuan_colors = ["#5fe6ff", "#a78bfa", "#fb7185", "#ffffff"];
  var yuan_particles = [];
  var yuan_mouse = { x: -9999, y: -9999 };
  var yuan_raf_id = null;
  var yuan_w = 0;
  var yuan_h = 0;
  var yuan_reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function yuan_create_particle() {
    var yuan_angle = Math.random() * Math.PI * 2;
    var yuan_speed = 0.12 + Math.random() * 0.32;
    return {
      x: Math.random() * yuan_w,
      y: Math.random() * yuan_h,
      vx: Math.cos(yuan_angle) * yuan_speed,
      vy: Math.sin(yuan_angle) * yuan_speed,
      r: 0.8 + Math.random() * 1.7,
      color: yuan_colors[Math.floor(Math.random() * yuan_colors.length)]
    };
  }

  function yuan_resize() {
    yuan_w = window.innerWidth;
    yuan_h = window.innerHeight;
    yuan_canvas.width = Math.floor(yuan_w * yuan_dpr);
    yuan_canvas.height = Math.floor(yuan_h * yuan_dpr);
    yuan_canvas.style.width = yuan_w + "px";
    yuan_canvas.style.height = yuan_h + "px";
    yuan_ctx.setTransform(yuan_dpr, 0, 0, yuan_dpr, 0, 0);

    var yuan_target = Math.max(36, Math.min(110, Math.round((yuan_w * yuan_h) / 16000)));
    while (yuan_particles.length > yuan_target) {
      yuan_particles.pop();
    }
    while (yuan_particles.length < yuan_target) {
      yuan_particles.push(yuan_create_particle());
    }
    yuan_draw();
  }

  function yuan_draw() {
    yuan_ctx.clearRect(0, 0, yuan_w, yuan_h);

    var yuan_i;
    var yuan_j;
    var yuan_a;
    var yuan_b;
    var yuan_dx;
    var yuan_dy;
    var yuan_dist;
    var yuan_limit = 132;

    for (yuan_i = 0; yuan_i < yuan_particles.length; yuan_i++) {
      yuan_a = yuan_particles[yuan_i];
      for (yuan_j = yuan_i + 1; yuan_j < yuan_particles.length; yuan_j++) {
        yuan_b = yuan_particles[yuan_j];
        yuan_dx = yuan_a.x - yuan_b.x;
        yuan_dy = yuan_a.y - yuan_b.y;
        yuan_dist = Math.sqrt(yuan_dx * yuan_dx + yuan_dy * yuan_dy);
        if (yuan_dist < yuan_limit) {
          yuan_ctx.beginPath();
          yuan_ctx.strokeStyle = "rgba(140, 190, 255, " + (0.22 * (1 - yuan_dist / yuan_limit)).toFixed(3) + ")";
          yuan_ctx.lineWidth = 0.7;
          yuan_ctx.moveTo(yuan_a.x, yuan_a.y);
          yuan_ctx.lineTo(yuan_b.x, yuan_b.y);
          yuan_ctx.stroke();
        }
      }
    }

    for (yuan_i = 0; yuan_i < yuan_particles.length; yuan_i++) {
      var yuan_p = yuan_particles[yuan_i];

      yuan_dx = yuan_p.x - yuan_mouse.x;
      yuan_dy = yuan_p.y - yuan_mouse.y;
      yuan_dist = Math.sqrt(yuan_dx * yuan_dx + yuan_dy * yuan_dy);
      if (yuan_dist < 150 && yuan_dist > 0.001) {
        var yuan_force = (1 - yuan_dist / 150) * 0.5;
        yuan_p.x += (yuan_dx / yuan_dist) * yuan_force;
        yuan_p.y += (yuan_dy / yuan_dist) * yuan_force;
      }

      yuan_p.x += yuan_p.vx;
      yuan_p.y += yuan_p.vy;

      if (yuan_p.x < -20) {
        yuan_p.x = yuan_w + 20;
      } else if (yuan_p.x > yuan_w + 20) {
        yuan_p.x = -20;
      }
      if (yuan_p.y < -20) {
        yuan_p.y = yuan_h + 20;
      } else if (yuan_p.y > yuan_h + 20) {
        yuan_p.y = -20;
      }

      yuan_ctx.beginPath();
      yuan_ctx.fillStyle = yuan_p.color;
      yuan_ctx.globalAlpha = 0.72;
      yuan_ctx.arc(yuan_p.x, yuan_p.y, yuan_p.r, 0, Math.PI * 2);
      yuan_ctx.fill();
      yuan_ctx.globalAlpha = 1;
    }
  }

  function yuan_loop() {
    yuan_draw();
    yuan_raf_id = window.requestAnimationFrame(yuan_loop);
  }

  function yuan_start() {
    if (yuan_reduced || yuan_raf_id !== null) {
      return;
    }
    yuan_raf_id = window.requestAnimationFrame(yuan_loop);
  }

  function yuan_stop() {
    if (yuan_raf_id !== null) {
      window.cancelAnimationFrame(yuan_raf_id);
      yuan_raf_id = null;
    }
  }

  window.addEventListener("resize", yuan_resize);
  window.addEventListener("mousemove", function (yuan_event) {
    yuan_mouse.x = yuan_event.clientX;
    yuan_mouse.y = yuan_event.clientY;
  });
  window.addEventListener("mouseleave", function () {
    yuan_mouse.x = -9999;
    yuan_mouse.y = -9999;
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      yuan_stop();
    } else {
      yuan_start();
    }
  });

  yuan_resize();
  yuan_start();
  console.log("[yuan_canvas] 背景动画已启动，粒子数：" + yuan_particles.length);
})();
