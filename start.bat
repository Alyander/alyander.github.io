(Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned) ; (& d:\projects\happynewyear2026\.venv\Scripts\Activate.ps1)
python bot/main.py &
cd web
npm run dev --host 192.168.0.116 &
