import json
import random
from datetime import datetime, timedelta

# Generate sample fence monitoring data
def generate_fence_data():
    # Tamil Nadu locations with realistic coordinates
    locations = [
        {"name": "Chennai Industrial Zone", "lat": 13.0827, "lng": 80.2707},
        {"name": "Coimbatore Tech Park", "lat": 11.0168, "lng": 76.9558},
        {"name": "Madurai Agricultural Field", "lat": 9.9252, "lng": 78.1198},
        {"name": "Trichy Commercial District", "lat": 10.7905, "lng": 78.7047},
        {"name": "Salem Warehouse Zone", "lat": 11.6643, "lng": 78.1460},
        {"name": "Tirunelveli Factory Compound", "lat": 8.7139, "lng": 77.7567},
        {"name": "Vellore Storage Area", "lat": 12.9165, "lng": 79.1325},
    ]
    
    fences = []
    event_logs = []
    voltage_data = []
    unauthorized_count = {}
    
    # Generate fence data
    total_fences = 50
    unauthorized_fences = 0
    alerts_triggered = 0
    high_risk_locations = set()
    
    for i in range(1, total_fences + 1):
        location = random.choice(locations)
        is_unauthorized = random.random() < 0.25  # 25% chance of unauthorized
        
        fence = {
            "id": f"FENCE-{i:03d}",
            "location": location["name"],
            "lat": location["lat"] + random.uniform(-0.05, 0.05),
            "lng": location["lng"] + random.uniform(-0.05, 0.05),
            "status": "Unauthorized" if is_unauthorized else "Normal",
            "voltage": random.uniform(2000, 8000),
            "last_updated": (datetime.now() - timedelta(minutes=random.randint(1, 120))).strftime("%Y-%m-%d %H:%M:%S")
        }
        
        fences.append(fence)
        
        if is_unauthorized:
            unauthorized_fences += 1
            alerts_triggered += random.randint(1, 3)
            high_risk_locations.add(location["name"])
            
            # Count unauthorized by location
            if location["name"] not in unauthorized_count:
                unauthorized_count[location["name"]] = 0
            unauthorized_count[location["name"]] += 1
            
            # Generate event log
            event = {
                "fence_id": fence["id"],
                "location": location["name"],
                "timestamp": fence["last_updated"],
                "status": "Unauthorized",
                "alert": "HIGH"
            }
            event_logs.append(event)
    
    # Generate voltage pattern data over time
    base_time = datetime.now() - timedelta(hours=24)
    for i in range(48):  # 48 data points (every 30 minutes for 24 hours)
        timestamp = (base_time + timedelta(minutes=30*i)).strftime("%H:%M")
        voltage_data.append({
            "time": timestamp,
            "pulse": random.uniform(3000, 5000),
            "continuous": random.uniform(4000, 6000)
        })
    
    # Generate recent alerts
    recent_alerts = []
    for i in range(8):
        fence = random.choice([f for f in fences if f["status"] == "Unauthorized"])
        alert = {
            "fence_id": fence["id"],
            "location": fence["location"],
            "message": random.choice([
                "Unauthorized fence detected",
                "Voltage anomaly detected",
                "Tampering attempt detected",
                "Illegal fence installation"
            ]),
            "time": (datetime.now() - timedelta(minutes=random.randint(1, 180))).strftime("%Y-%m-%d %H:%M:%S"),
            "severity": random.choice(["HIGH", "CRITICAL", "MEDIUM"])
        }
        recent_alerts.append(alert)
    
    # Sort alerts by time (most recent first)
    recent_alerts.sort(key=lambda x: x["time"], reverse=True)
    
    # Prepare KPI data
    kpi_data = {
        "total_fences": total_fences,
        "unauthorized_detections": unauthorized_fences,
        "alerts_triggered": alerts_triggered,
        "high_risk_locations": len(high_risk_locations)
    }
    
    # Prepare data for export
    dashboard_data = {
        "kpis": kpi_data,
        "fences": fences,
        "voltage_data": voltage_data,
        "unauthorized_by_location": unauthorized_count,
        "event_logs": event_logs[:20],  # Top 20 events
        "recent_alerts": recent_alerts
    }
    
    # Save to JSON file
    with open('fence_data.json', 'w') as f:
        json.dump(dashboard_data, f, indent=2)
    
    print("Sample data generated successfully!")
    print(f"Total Fences: {total_fences}")
    print(f"Unauthorized Fences: {unauthorized_fences}")
    print(f"Alerts Triggered: {alerts_triggered}")
    print(f"High-Risk Locations: {len(high_risk_locations)}")

if __name__ == "__main__":
    generate_fence_data()
