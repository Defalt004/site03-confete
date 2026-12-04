@echo off
setlocal
title Confete - site local
pushd "%~dp0" || goto :falha_pasta

if "%CONFETE_PORT%"=="" set "CONFETE_PORT=4178"
set "URL=http://127.0.0.1:%CONFETE_PORT%/"

where node.exe >nul 2>&1 || goto :sem_node
where npm.cmd >nul 2>&1 || goto :sem_node

rem Se o site ja estiver no ar nessa porta, so abre o navegador.
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing '%URL%' -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 (
    echo O site ja esta no ar em %URL%
    if not "%ABRIR_SEM_NAVEGADOR%"=="1" start "" "%URL%"
    popd
    exit /b 0
)

if not exist "node_modules\.bin\next.cmd" (
    echo Instalando as dependencias da Confete. Isso pode levar alguns minutos...
    call npm.cmd ci
    if errorlevel 1 goto :falha_dependencias
)

if not exist "dist\index.html" (
    echo Compilando o site. Isso pode levar alguns minutos...
    call npm.cmd run build
    if errorlevel 1 goto :falha_build
)

if not "%ABRIR_SEM_NAVEGADOR%"=="1" (
    rem Abre o navegador assim que o servidor responder.
    start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for ($i = 0; $i -lt 100; $i++) { try { Invoke-WebRequest -UseBasicParsing '%URL%' -TimeoutSec 1 | Out-Null; Start-Process '%URL%'; break } catch { Start-Sleep -Milliseconds 300 } }"
)

echo.
echo Confete no ar em %URL%
echo Para encerrar, feche esta janela (ou aperte Ctrl+C).
echo.
call npm.cmd start
if errorlevel 1 goto :falha_servidor
popd
exit /b 0

:sem_node
echo Node.js ou npm nao encontrado. Instale o Node.js 22 (https://nodejs.org) e abra este arquivo novamente.
goto :falha
:falha_dependencias
echo Nao foi possivel instalar as dependencias. Confira a conexao com a internet.
goto :falha
:falha_build
echo Nao foi possivel compilar o site. Confira o erro acima.
goto :falha
:falha_servidor
echo O servidor parou com erro. Se a porta %CONFETE_PORT% estiver ocupada, feche o outro programa ou defina outra porta (set CONFETE_PORT=5000) e abra de novo.
:falha
popd
if not "%ABRIR_SEM_PAUSA%"=="1" pause
exit /b 1
:falha_pasta
echo Nao foi possivel abrir a pasta do projeto.
if not "%ABRIR_SEM_PAUSA%"=="1" pause
exit /b 1
