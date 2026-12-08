from datetime import datetime
from flask import Flask, jsonify, render_template
import psutil
import time

app = Flask(__name__)

# The dashboard monitors this computer only. It does not scan other devices.
_previous = {"time": time.time(), "sent": 0, "recv": 0}

def bytes_to_mb(value):
    return round(value / (1024 * 1024), 2)

def get_network_rates():
    global _previous
    counters = psutil.net_io_counters()
    now = time.time()
    elapsed = max(now - _previous["time"], 0.001)

    sent_rate = max(counters.bytes_sent - _previous["sent"], 0) / elapsed
    recv_rate = max(counters.bytes_recv - _previous["recv"], 0) / elapsed

    _previous = {
        "time": now,
        "sent": counters.bytes_sent,
        "recv": counters.bytes_recv,
    }
    return counters, sent_rate, recv_rate

@app.route("/")
def dashboard():
    return render_template("index.html")

@app.route("/api/stats")
def stats():
    counters, upload_rate, download_rate = get_network_rates()
    interfaces = psutil.net_if_stats()
    active_interfaces = [
        name for name, details in interfaces.items() if details.isup
    ]

    return jsonify({
        "download_mbps": round((download_rate * 8) / 1_000_000, 3),
        "upload_mbps": round((upload_rate * 8) / 1_000_000, 3),
        "download_total_mb": bytes_to_mb(counters.bytes_recv),
        "upload_total_mb": bytes_to_mb(counters.bytes_sent),
        "packets_received": counters.packets_recv,
        "packets_sent": counters.packets_sent,
        "active_interfaces": active_interfaces,
        "interface_count": len(active_interfaces),
        "timestamp": datetime.now().strftime("%H:%M:%S"),
    })

@app.route("/api/interfaces")
def interface_details():
    addresses = psutil.net_if_addrs()
    statuses = psutil.net_if_stats()
    result = []

    for name, address_list in addresses.items():
        ipv4 = next(
            (addr.address for addr in address_list if addr.family.name == "AF_INET"),
            "—"
        )
        status = statuses.get(name)
        result.append({
            "name": name,
            "ipv4": ipv4,
            "is_up": bool(status and status.isup),
            "speed_mbps": status.speed if status else 0,
        })

    return jsonify(result)

@app.route("/api/connections")
def connections():
    # This lists connection metadata visible to the current user.
    # Access may be restricted by Windows permissions.
    rows = []
    try:
        for conn in psutil.net_connections(kind="inet"):
            local = f"{conn.laddr.ip}:{conn.laddr.port}" if conn.laddr else "—"
            remote = f"{conn.raddr.ip}:{conn.raddr.port}" if conn.raddr else "—"
            rows.append({
                "type": "TCP" if conn.type == 1 else "UDP",
                "local": local,
                "remote": remote,
                "status": conn.status or "—",
                "pid": conn.pid if conn.pid is not None else "—",
            })
    except (psutil.AccessDenied, PermissionError):
        pass

    return jsonify(rows[:40])

if __name__ == "__main__":
    # Keep the service local to your own computer.
    app.run(host="127.0.0.1", port=5000, debug=False)
