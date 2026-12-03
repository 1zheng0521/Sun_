/**
 * 姓名：孙家政 | 学号：24001011001 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash |
 * 说明：矿石 AI 讲解接口。密钥仅存 .env，由后端代理调用 OpenAI 兼容接口；
 *       未配置密钥时降级为本地知识库回答，并返回 mode = "local"。
 */
"use strict";

const express = require("express");
const { sun_query, sun_ok, sun_fail, sun_wrap } = require("../sun_db");

const sun_ai_router = express.Router();

const SUN_AI_BASE = process.env.AI_BASE_URL || "https://api.deepseek.com/v1/chat/completions";
const SUN_AI_KEY = process.env.AI_API_KEY || "";
const SUN_AI_MODEL = process.env.AI_MODEL || "deepseek-chat";

// 本地知识库降级回答
function sun_local_answer(sun_mineral, sun_question) {
  const sun_q = String(sun_question || "");
  const sun_lines = [];

  if (/硬度|刻划|莫氏/.test(sun_q)) {
    sun_lines.push(`${sun_mineral.name} 的莫氏硬度约为 ${sun_mineral.hardness}，` +
      (sun_mineral.hardness >= 6
        ? "硬度较高，普通小刀难以刻划。"
        : "硬度偏低，可用小刀或指甲辅助刻划鉴别。"));
  }
  if (/形成|成因|怎么|怎样|为什么/.test(sun_q)) {
    sun_lines.push(`它的主要成因是${sun_mineral.formation}，代表性产地包括${sun_mineral.origin}。`);
  }
  if (/成分|化学|分子|元素/.test(sun_q)) {
    sun_lines.push(`化学式为 ${sun_mineral.formula}，常见颜色为${sun_mineral.color}。`);
  }
  if (/用途|价值|作用|工业/.test(sun_q)) {
    sun_lines.push(`${sun_mineral.summary}。${sun_mineral.content.split("。")[0]}。`);
  }

  if (!sun_lines.length) {
    sun_lines.push(sun_mineral.summary + "。");
    sun_lines.push(`化学式 ${sun_mineral.formula}，莫氏硬度 ${sun_mineral.hardness}，密度 ${sun_mineral.density} g/cm³，常见颜色为${sun_mineral.color}。`);
    sun_lines.push(`成因：${sun_mineral.formation}；主要产地：${sun_mineral.origin}。`);
  }

  sun_lines.push("（演示模式：当前未配置大模型密钥，以上内容由本地知识库生成）");
  return sun_lines.join("\n");
}

sun_ai_router.post(
  "/ai/explain",
  sun_wrap(async function (req, res) {
    const sun_body = req.body || {};
    const sun_mineral_id = Number(sun_body.mineralId) || 0;
    const sun_question = String(sun_body.question || "").trim();

    if (!sun_mineral_id || !sun_question) {
      sun_fail(res, 400, "缺少矿石 id 或问题内容");
      return;
    }

    const sun_rows = await sun_query("SELECT * FROM sun_mineral WHERE id = ?", [sun_mineral_id]);
    if (!sun_rows.length) {
      sun_fail(res, 404, "矿石不存在");
      return;
    }
    const sun_mineral = sun_rows[0];

    if (!SUN_AI_KEY) {
      console.warn("[sun_ai] 未配置 AI_API_KEY，使用本地知识库回答");
      sun_ok(res, { answer: sun_local_answer(sun_mineral, sun_question), mode: "local" }, "本地回答");
      return;
    }

    const sun_messages = [
      {
        role: "system",
        content:
          "你是地质矿石科普助手，面向中小学生用简洁中文讲解矿物知识，回答控制在 180 字以内，必要时分点说明，不使用 Markdown 标题。"
      },
      {
        role: "user",
        content:
          `矿物资料：名称 ${sun_mineral.name}（${sun_mineral.en_name}），化学式 ${sun_mineral.formula}，` +
          `莫氏硬度 ${sun_mineral.hardness}，密度 ${sun_mineral.density}，颜色 ${sun_mineral.color}，` +
          `产地 ${sun_mineral.origin}，成因 ${sun_mineral.formation}。简介：${sun_mineral.summary}。` +
          `详细介绍：${sun_mineral.content}\n\n用户问题：${sun_question}`
      }
    ];

    try {
      const sun_response = await fetch(SUN_AI_BASE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + SUN_AI_KEY
        },
        body: JSON.stringify({ model: SUN_AI_MODEL, messages: sun_messages, temperature: 0.6, max_tokens: 500 })
      });

      const sun_result = await sun_response.json();
      const sun_answer =
        sun_result && sun_result.choices && sun_result.choices[0] && sun_result.choices[0].message
          ? sun_result.choices[0].message.content.trim()
          : "";

      if (!sun_answer) {
        console.error("[sun_ai] 大模型返回为空：", JSON.stringify(sun_result).slice(0, 300));
        sun_ok(res, { answer: sun_local_answer(sun_mineral, sun_question), mode: "local" }, "降级回答");
        return;
      }

      console.log("[sun_ai] 大模型回答成功，矿石：" + sun_mineral.name);
      sun_ok(res, { answer: sun_answer, mode: "llm" }, "大模型回答");
    } catch (sun_error) {
      console.error("[sun_ai] 调用大模型失败：" + sun_error.message + "，已降级为本地回答");
      sun_ok(res, { answer: sun_local_answer(sun_mineral, sun_question), mode: "local" }, "降级回答");
    }
  })
);

module.exports = sun_ai_router;
