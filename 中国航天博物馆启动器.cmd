@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0"

set "VITE_PORT=5173"
set "MUSEUM_URL=http://127.0.0.1:%VITE_PORT%/China-Space-Museum/"

echo 正在检查展馆运行环境...
where npm.cmd >nul 2>&1
if errorlevel 1 goto no_npm
if exist "node_modules\.bin\vite.cmd" goto launch
if exist "node_modules\." goto incomplete
if not exist "package-lock.json" goto incomplete
choice /C YN /N /M "首次启动需要联网安装本项目的依赖。继续安装吗？[Y/N] "
if errorlevel 2 exit /b 0
if not errorlevel 1 exit /b 1
call npm.cmd ci --no-audit --no-fund
if errorlevel 1 goto incomplete
if not exist "node_modules\.bin\vite.cmd" goto incomplete

:launch
echo 展馆启动后会自动打开浏览器。参观期间请保留此窗口，结束时关闭即可。
echo 如果浏览器没有自动打开，请访问 %MUSEUM_URL%
call npm.cmd run dev -- --host 127.0.0.1 --port %VITE_PORT% --strictPort --open
if errorlevel 1 goto failed
exit /b 0

:incomplete
echo 依赖不完整。请检查网络和项目文件，在项目目录运行 npm ci 后重试。
pause
exit /b 1

:no_npm
echo 请先安装带有 npm 的 Node.js 长期支持版，再重新启动展馆。
pause
exit /b 1

:failed
echo 启动失败。请查看上方提示，确认端口 %VITE_PORT% 没有被占用。
pause
exit /b 1
