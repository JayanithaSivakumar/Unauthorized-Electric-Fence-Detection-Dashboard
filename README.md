# IoT Electric Fence Monitoring Dashboard

A professional Business Intelligence dashboard for monitoring unauthorized electric fence installations using IoT sensors.

## Features

### 📊 KPI Cards
- **Total Fences Monitored**: Real-time count of all monitored fences
- **Unauthorized Detections**: Number of illegal/unauthorized fence installations
- **Alerts Triggered**: Total security alerts generated
- **High-Risk Locations**: Count of areas with multiple violations

### 📈 Visualizations

1. **Voltage Pattern Over Time (Line Chart)**
   - 24-hour trend analysis
   - Pulse vs Continuous voltage comparison
   - Interactive tooltips with detailed information

2. **Fence Status Distribution (Pie Chart)**
   - Visual breakdown of Normal vs Unauthorized fences
   - Percentage distribution
   - Color-coded: Green (Normal), Red (Unauthorized)

3. **Unauthorized Detections by Location (Bar Chart)**
   - Regional analysis of violations
   - Sorted by frequency
   - Identifies high-risk zones

4. **GPS Location Tracking (Interactive Map)**
   - Real-time fence location visualization
   - Color-coded markers:
     - 🟢 Green: Normal fences
     - 🔴 Red: Unauthorized fences
   - Click markers for detailed information

5. **Event Logs Table**
   - Comprehensive monitoring history
   - Filterable and sortable data
   - Columns: Fence ID, Location, Timestamp, Status, Alert Level

6. **Recent Alerts Panel**
   - Live notification feed
   - Severity levels: CRITICAL, HIGH, MEDIUM
   - Color-coded for quick identification

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Charts**: Chart.js (v4.4.0)
- **Maps**: Leaflet.js (v1.9.4)
- **Icons**: Font Awesome (v6.4.0)
- **Data Generation**: Python 3.x

## Installation & Usage

### Prerequisites
- Python 3.x installed
- Modern web browser (Chrome, Firefox, Edge, Safari)

### Step 1: Generate Sample Data
```bash
python generate_data.py
```
This creates `fence_data.json` with realistic IoT monitoring data.

### Step 2: Open Dashboard
Simply open `dashboard.html` in your web browser:
- **Windows**: Double-click `dashboard.html`
- **Alternative**: Right-click → Open with → Your preferred browser

### Step 3: View Dashboard
The dashboard will automatically load and display:
- Real-time KPIs
- Interactive charts and graphs
- GPS map with fence locations
- Event logs and alerts

## File Structure

```
FENCE/
│
├── dashboard.html          # Main dashboard interface
├── styles.css             # Styling and layout
├── dashboard.js           # Chart rendering and interactivity
├── generate_data.py       # Data generation script
├── fence_data.json        # Sample monitoring data (generated)
└── README.md             # This file
```

## Customization

### Update Data
To generate new sample data with different parameters:
1. Edit `generate_data.py`
2. Modify location coordinates, fence counts, or alert thresholds
3. Run `python generate_data.py` again
4. Refresh the dashboard

### Styling
- Edit `styles.css` to change colors, fonts, or layout
- Color scheme:
  - Blue (#3b82f6): Analytics/Information
  - Red (#ef4444): Unauthorized/Critical
  - Green (#10b981): Normal/Safe
  - Purple (#8b5cf6): High-risk indicators
  - Orange (#f59e0b): Warnings

### Connect to Real Database
To integrate with a live SQL database:
1. Replace the `fetch('fence_data.json')` call in `dashboard.js`
2. Create an API endpoint that returns data in the same JSON format
3. Update the fetch URL to your API endpoint

Example:
```javascript
const response = await fetch('http://your-api.com/fence-data');
```

## Data Format

The dashboard expects JSON data in the following format:

```json
{
  "kpis": {
    "total_fences": 50,
    "unauthorized_detections": 14,
    "alerts_triggered": 25,
    "high_risk_locations": 7
  },
  "fences": [...],
  "voltage_data": [...],
  "unauthorized_by_location": {...},
  "event_logs": [...],
  "recent_alerts": [...]
}
```

See `fence_data.json` for complete structure.

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ Safari 14+

## Features Highlights

### Responsive Design
- Adapts to different screen sizes
- Mobile-friendly interface
- Optimized for desktop dashboards

### Real-time Updates
- Live clock display
- Auto-refreshing data (when connected to live API)
- Smooth animations

### Interactive Elements
- Hoverable charts with tooltips
- Clickable map markers
- Sortable tables (can be enhanced)

### Professional UI
- Clean, modern design
- Consistent color scheme
- Power BI-inspired layout
- Print-ready reports

## Future Enhancements

- [ ] Real-time WebSocket integration
- [ ] Export reports to PDF/Excel
- [ ] Advanced filtering and search
- [ ] User authentication
- [ ] Historical data comparison
- [ ] Email/SMS alert notifications
- [ ] Custom date range selection
- [ ] Multi-language support

## License

This project is created for monitoring unauthorized electric fence installations.

## Support

For issues or questions:
- Check the browser console for errors
- Ensure `fence_data.json` is in the same directory
- Verify all CDN resources are loading (requires internet connection)

---

**Created**: February 2026  
**Status**: Production Ready ✅
