@echo off
echo Iniciando StudyAI Platform...

echo.
echo Iniciando servidor backend...
start "StudyAI Backend" cmd /k "cd server && npm run dev"

echo.
echo Esperando 5 segundos...
timeout /t 5 /nobreak > nul

echo.
echo Iniciando cliente frontend...
start "StudyAI Frontend" cmd /k "cd client && npm run dev"

echo.
echo ¡StudyAI Platform iniciado!
echo.
echo Backend: http://localhost:3001
echo Frontend: http://localhost:5173
echo.
echo Presiona cualquier tecla para cerrar esta ventana...
pause > nul
