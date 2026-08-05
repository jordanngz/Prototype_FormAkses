@echo off
echo ========================================================
echo Memulai Aplikasi Form Akses (Development Mode)
echo ========================================================
echo.
echo Langkah 1: Mengecek apakah Docker sudah berjalan...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker tidak berjalan! Pastikan Docker Desktop sudah dibuka.
    pause
    exit /b
)

echo.
echo Langkah 2: Menghentikan dan membersihkan container lama jika ada...
docker compose down

echo.
echo Langkah 3: Menjalankan Database, Backend, dan Frontend...
docker compose up --build -d

echo.
echo ========================================================
echo Proses startup sedang berjalan di background.
echo Backend memerlukan waktu sebentar untuk compile, dan 
echo Frontend akan menginstal dependencies secara otomatis.
echo.
echo URL Akses:
echo - Frontend : http://localhost:3000
echo - Backend  : http://localhost:5000/swagger (Jika ada Swagger)
echo - Database : localhost:33060 (user: root, pass: rootpassword)
echo ========================================================
echo.
echo Ketik tombol apa saja untuk melihat log aplikasi secara live...
pause >nul

docker compose logs -f
