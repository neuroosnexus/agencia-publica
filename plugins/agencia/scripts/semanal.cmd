@echo off
rem Reporte semanal sin tokens: datos de PostHog -> reporte -> commit y push al repo privado de la agencia.
rem Uso: semanal.cmd <carpeta-del-proyecto>   (la llave vive en <carpeta-del-proyecto>\.env.agencia)
setlocal
set "AGENCIA=%~dp0..\..\.."
cd /d "%~1" || exit /b 1
node "%~dp0reporte-posthog.mjs" || exit /b 1
git -C "%AGENCIA%" add clientes
git -C "%AGENCIA%" commit -q -m "Datos semanales automáticos" && git -C "%AGENCIA%" push -q
exit /b 0
