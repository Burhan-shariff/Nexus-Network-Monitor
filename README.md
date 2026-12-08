# Nexus — Network Monitoring Dashboard

A premium dark-themed, local network monitoring dashboard built with Python, Flask, psutil, HTML, CSS and JavaScript.

## Features
- Live upload and download throughput (Mbps)
- Cumulative data sent and received since system boot
- Packet counters
- Network interface names, IPv4 addresses, link status and reported link speed
- Visible TCP/UDP socket connection metadata
- Responsive dark dashboard with live charts

## Important scope and privacy note
Nexus monitors network counters and connection metadata on the computer where it runs. It does not capture packet contents, scan external devices, bypass permissions, or identify attackers. Some connection details may require elevated operating-system permissions. Do not expose this development server to the public internet.

## Requirements
- Python 3.10 or newer
- pip
- A modern browser

## Setup (Windows PowerShell)
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python app.py
```
Open http://127.0.0.1:5000 in your browser.

If PowerShell blocks virtual-environment activation, use Command Prompt:
```cmd
.venv\Scripts\activate.bat
```

## API endpoints
- `/api/stats`
- `/api/interfaces`
- `/api/connections`

## Troubleshooting
- If `py` is not recognized, install Python from https://www.python.org/downloads/ and enable **Add Python to PATH**.
- If connection details are missing, close the app and reopen PowerShell or Command Prompt as Administrator, then activate the environment and run the app again.
- If the chart is blank, check your internet connection because Chart.js is loaded from a CDN.
- If port 5000 is busy, change the port in the final line of `app.py` to `5001`, then open `http://127.0.0.1:5001`.

## GitHub
Create an empty repository named `Nexus-Network-Monitor`, then run:
```bash
git init
git add .
git commit -m "Initial commit: Nexus network monitoring dashboard"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/Nexus-Network-Monitor.git
git push -u origin main
```
Replace `YOUR-USERNAME` with your GitHub username.
