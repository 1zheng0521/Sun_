@echo off
rem ============================================================
rem 姓名：孙家政 | 学号：24001011001 |
rem 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
rem 说明：一键启动本地后台服务，并自动跳转到前端首页
rem 编码：本文件为 UTF-8（无 BOM），配合 chcp 65001 正常显示中文
rem ============================================================
chcp 65001 >nul
cd /d "%~dp0"
title 校园二手交易平台 - 本地服务

set "yuan_port=5173"
set "yuan_url=http://localhost:%yuan_port%/"
set "yuan_home=frontend\index.html"

echo ==========================================
echo   校园二手交易平台 - 本地运行脚本
echo   姓名：孙家政    学号：24001011001
echo ==========================================
echo.

if not exist "%yuan_home%" (
    echo [错误] 未找到 %yuan_home%
    echo        请把本脚本放在项目根目录后重新运行。
    pause
    exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
    echo [错误] 未检测到 Node.js，请先安装 Node.js 并加入系统 PATH。
    pause
    exit /b 1
)

netstat -ano | findstr /c:":%yuan_port%" | findstr /c:"LISTENING" >nul
if not errorlevel 1 (
    echo [提示] 端口 %yuan_port% 已有服务在运行，直接打开前端首页。
    start "" "%yuan_url%"
    exit /b 0
)

if not exist "node_modules" (
    echo [1/2] 首次运行，正在安装依赖，请稍候...
    call npm install
    if errorlevel 1 (
        echo [错误] 依赖安装失败，请检查网络或 npm 配置后重试。
        pause
        exit /b 1
    )
)

echo [2/2] 启动本地服务：%yuan_url%
echo [提示] 浏览器将在 3 秒后自动打开前端首页，关闭本窗口即停止服务。
echo.

start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 3; Start-Process '%yuan_url%'"

call npm run dev

echo.
echo [提示] 本地服务已停止。
pause
