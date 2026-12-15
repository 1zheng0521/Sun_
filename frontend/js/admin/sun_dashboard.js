/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：后台仪表盘逻辑：统计卡、分类分布饼图、近 7 天新增折线、浏览量 Top6 条形图
 */
(function () {
  "use strict";

  if (!sun_admin.guard()) {
    return;
  }
  sun_admin.init("index");

  var SUN_GOLD = "#e8b464";
  var SUN_CYAN = "#4fd1c5";
  var SUN_TEXT = "#8d9aad";
  var SUN_LINE = "rgba(255,255,255,0.08)";
  var SUN_PALETTE = ["#e8b464", "#4fd1c5", "#9d8cf5", "#ef6b6b", "#5bd18b", "#e0a58c", "#7f9ef0", "#d7a464"];

  var sun_charts = {};

  function sun_base_option() {
    return {
      textStyle: { color: SUN_TEXT, fontFamily: "-apple-system, 'Microsoft YaHei', sans-serif" },
      tooltip: {
        backgroundColor: "rgba(20,26,35,.96)",
        borderColor: "rgba(255,255,255,.16)",
        textStyle: { color: "#e9eef6", fontSize: 12 }
      }
    };
  }

  function sun_init_charts() {
    sun_charts.category = echarts.init(document.getElementById("sun_chart_category"));
    sun_charts.week = echarts.init(document.getElementById("sun_chart_week"));
    sun_charts.views = echarts.init(document.getElementById("sun_chart_views"));
    sun_charts.favorite = echarts.init(document.getElementById("sun_chart_favorite"));
    window.addEventListener("resize", sun_ui.debounce(function () {
      Object.keys(sun_charts).forEach(function (sun_key) {
        if (sun_charts[sun_key]) {
          sun_charts[sun_key].resize();
        }
      });
    }, 200));
  }

  function sun_render_category(sun_list) {
    // 20 个分类数量接近时，前 6 类单独展示，其余聚合为「其他分类」
    var sun_top = sun_list.slice(0, 6);
    var sun_rest = sun_list.slice(6);
    var sun_data = sun_top.map(function (sun_item) {
      return { name: sun_item.name, value: sun_item.value };
    });
    if (sun_rest.length) {
      sun_data.push({
        name: "其他分类",
        value: sun_rest.reduce(function (sun_sum, sun_item) {
          return sun_sum + Number(sun_item.value);
        }, 0)
      });
    }

    var sun_option = sun_base_option();
    sun_option.color = SUN_PALETTE;
    sun_option.legend = {
      orient: "vertical",
      right: 8,
      top: "center",
      itemWidth: 9,
      itemHeight: 9,
      textStyle: { color: SUN_TEXT, fontSize: 11 }
    };
    sun_option.series = [
      {
        type: "pie",
        radius: ["42%", "68%"],
        center: ["36%", "52%"],
        itemStyle: { borderColor: "#11161e", borderWidth: 2, borderRadius: 6 },
        label: { show: false },
        labelLine: { show: false },
        emphasis: { scaleSize: 6 },
        data: sun_data
      }
    ];
    sun_charts.category.setOption(sun_option, true);
  }

  function sun_render_week(sun_list) {
    var sun_option = sun_base_option();
    sun_option.grid = { left: 38, right: 20, top: 24, bottom: 32 };
    sun_option.xAxis = {
      type: "category",
      boundaryGap: false,
      data: sun_list.map(function (sun_item) {
        return sun_item.label;
      }),
      axisLine: { lineStyle: { color: SUN_LINE } },
      axisTick: { show: false },
      axisLabel: { color: SUN_TEXT, fontSize: 11 }
    };
    sun_option.yAxis = {
      type: "value",
      minInterval: 1,
      splitLine: { lineStyle: { color: SUN_LINE } },
      axisLabel: { color: SUN_TEXT, fontSize: 11 }
    };
    sun_option.series = [
      {
        type: "line",
        smooth: true,
        symbol: "circle",
        symbolSize: 7,
        data: sun_list.map(function (sun_item) {
          return sun_item.value;
        }),
        itemStyle: { color: SUN_GOLD },
        lineStyle: { width: 2.5, color: SUN_GOLD },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(232,180,100,.42)" },
              { offset: 1, color: "rgba(232,180,100,0)" }
            ]
          }
        }
      }
    ];
    sun_charts.week.setOption(sun_option, true);
  }

  function sun_render_views(sun_list) {
    var sun_option = sun_base_option();
    sun_option.grid = { left: 78, right: 40, top: 16, bottom: 20 };
    sun_option.xAxis = {
      type: "value",
      splitLine: { lineStyle: { color: SUN_LINE } },
      axisLabel: { color: SUN_TEXT, fontSize: 11 }
    };
    sun_option.yAxis = {
      type: "category",
      data: sun_list.map(function (sun_item) {
        return sun_item.name;
      }),
      axisLine: { lineStyle: { color: SUN_LINE } },
      axisTick: { show: false },
      axisLabel: { color: SUN_TEXT, fontSize: 11 }
    };
    sun_option.series = [
      {
        type: "bar",
        barWidth: 12,
        data: sun_list.map(function (sun_item) {
          return sun_item.views;
        }),
        itemStyle: {
          borderRadius: [0, 6, 6, 0],
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: SUN_CYAN },
              { offset: 1, color: SUN_GOLD }
            ]
          }
        },
        label: { show: true, position: "right", color: SUN_TEXT, fontSize: 11 }
      }
    ];
    sun_charts.views.setOption(sun_option, true);
  }

  function sun_render_favorite(sun_list) {
    var sun_option = sun_base_option();
    sun_option.grid = { left: 78, right: 40, top: 16, bottom: 20 };
    sun_option.xAxis = {
      type: "value",
      minInterval: 1,
      splitLine: { lineStyle: { color: SUN_LINE } },
      axisLabel: { color: SUN_TEXT, fontSize: 11 }
    };
    sun_option.yAxis = {
      type: "category",
      data: sun_list.map(function (sun_item) {
        return sun_item.name;
      }),
      axisLine: { lineStyle: { color: SUN_LINE } },
      axisTick: { show: false },
      axisLabel: { color: SUN_TEXT, fontSize: 11 }
    };
    sun_option.series = [
      {
        type: "bar",
        barWidth: 12,
        data: sun_list.map(function (sun_item) {
          return sun_item.value;
        }),
        itemStyle: {
          borderRadius: [0, 6, 6, 0],
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: "#9d8cf5" },
              { offset: 1, color: SUN_GOLD }
            ]
          }
        },
        label: { show: true, position: "right", color: SUN_TEXT, fontSize: 11 }
      }
    ];
    sun_charts.favorite.setOption(sun_option, true);
  }

  function sun_count_up(sun_el, sun_value) {
    if (!sun_el) {
      return;
    }
    var sun_to = Number(sun_value) || 0;
    if (!window.requestAnimationFrame || sun_to === 0) {
      sun_el.textContent = sun_to;
      return;
    }
    var sun_start = null;
    function sun_step(sun_time) {
      if (sun_start === null) {
        sun_start = sun_time;
      }
      var sun_ratio = Math.min((sun_time - sun_start) / 700, 1);
      var sun_eased = 1 - Math.pow(1 - sun_ratio, 3);
      sun_el.textContent = Math.round(sun_to * sun_eased);
      if (sun_ratio < 1) {
        window.requestAnimationFrame(sun_step);
      }
    }
    window.requestAnimationFrame(sun_step);
  }

  function sun_load_stat() {
    sun_api
      .get("/api/admin/stat/overview")
      .then(function (sun_data) {
        sun_count_up(document.getElementById("sun_stat_mineral"), sun_data.counts.mineral);
        sun_count_up(document.getElementById("sun_stat_category"), sun_data.counts.category);
        sun_count_up(document.getElementById("sun_stat_user"), sun_data.counts.user);
        sun_count_up(document.getElementById("sun_stat_favorite"), sun_data.counts.favorite);
        sun_count_up(document.getElementById("sun_stat_views"), sun_data.counts.views);
        sun_render_category(sun_data.categoryDist || []);
        sun_render_week(sun_data.weekNew || []);
        sun_render_views((sun_data.topViews || []).slice().reverse());
        sun_render_favorite((sun_data.topFavorite || []).slice().reverse());
      })
      .catch(function (sun_error) {
        sun_ui.toast(sun_error.message, "error");
      });
  }

  sun_init_charts();
  sun_load_stat();
})();
