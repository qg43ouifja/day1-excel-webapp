@echo off
chcp 65001 > nul
title Excel Dashboard

echo.
echo  ==============================
echo   EXCEL DASHBOARD
echo  ==============================
echo.

:: Node.js 확인
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo  [오류] Node.js가 설치되어 있지 않습니다.
    echo  https://nodejs.org 에서 설치 후 다시 실행하세요.
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo  Node.js %NODE_VER% 감지됨
echo.

:: 의존성 설치 (node_modules 없을 때만)
if not exist node_modules (
    echo  패키지 설치 중... (최초 1회만 실행됩니다)
    echo.
    npm install
    if %errorlevel% neq 0 (
        echo.
        echo  [오류] npm install 실패. 네트워크 연결을 확인하세요.
        echo.
        pause
        exit /b 1
    )
    echo.
    echo  설치 완료!
    echo.
)

echo  개발 서버를 시작합니다...
echo  브라우저: http://localhost:5173
echo.
echo  종료하려면 이 창에서 Ctrl+C 를 누르세요.
echo.

:: 잠시 후 브라우저 자동 열기
start /b cmd /c "timeout /t 2 >nul && start http://localhost:5173"

npm run dev
