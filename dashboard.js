// Global variables
let dashboardData = null;
let map = null;
let voltageChart = null;
let statusPieChart = null;
let locationBarChart = null;

function getChartByName(chartName) {
    switch (chartName) {
        case 'voltageChart':
            return voltageChart;
        case 'statusPieChart':
            return statusPieChart;
        case 'locationBarChart':
            return locationBarChart;
        default:
            return null;
    }
}

// Load data and initialize dashboard
async function loadData() {
    try {
        const response = await fetch('fence_data.json');
        dashboardData = await response.json();
        initializeDashboard();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// Initialize all dashboard components
function initializeDashboard() {
    updateKPIs();
    createVoltageChart();
    createStatusPieChart();
    createLocationBarChart();
    initializeMap();
    populateEventLogs();
    populateAlerts();
    updateClock();
    setInterval(updateClock, 1000);
    // Attach download/expand handlers for charts
    attachChartControls();
}

// Attach download and expand handlers to chart action buttons
function attachChartControls() {
    const closeExpandedCard = (container, btn, chart) => {
        container.classList.remove('expanded');
        document.body.classList.remove('modal-open');
        btn.innerHTML = '<i class="fas fa-expand"></i>';

        const canvas = container.querySelector('canvas');
        if (canvas) {
            canvas.style.removeProperty('height');
            canvas.style.removeProperty('width');
            canvas.removeAttribute('height');
            canvas.removeAttribute('width');
        }

        requestAnimationFrame(() => {
            if (chart && typeof chart.resize === 'function') {
                chart.resize();
                chart.update('none');
            }
        });
    };

    document.querySelectorAll('.chart-download').forEach(btn => {
        btn.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();

            const chartName = btn.dataset.chart;
            const chart = getChartByName(chartName);
            if (chart && typeof chart.toBase64Image === 'function') {
                const url = chart.toBase64Image();
                const a = document.createElement('a');
                a.href = url;
                a.download = chartName + '.png';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            } else {
                console.warn('Chart not found for download:', chartName);
            }
        });
    });

    document.querySelectorAll('.chart-expand').forEach(btn => {
        btn.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();

            const container = btn.closest('.chart-container');
            if (!container) return;

            const chartName = container.dataset.chart;
            const chart = getChartByName(chartName);

            if (container.classList.contains('expanded')) {
                closeExpandedCard(container, btn, chart);
                return;
            }

            const activeExpanded = document.querySelector('.chart-container.expanded');
            if (activeExpanded && activeExpanded !== container) {
                const activeBtn = activeExpanded.querySelector('.chart-expand');
                const activeChart = getChartByName(activeExpanded.dataset.chart);
                if (activeBtn) {
                    closeExpandedCard(activeExpanded, activeBtn, activeChart);
                }
            }

            document.body.classList.add('modal-open');
            container.classList.add('expanded');
            btn.innerHTML = '<i class="fas fa-compress"></i>';

            setTimeout(() => {
                if (chart && typeof chart.resize === 'function') {
                    chart.resize();
                    chart.update('none');
                }
            }, 300);
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;

        const expanded = document.querySelector('.chart-container.expanded');
        if (!expanded) return;

        const btn = expanded.querySelector('.chart-expand');
        const chart = getChartByName(expanded.dataset.chart);
        if (btn) {
            closeExpandedCard(expanded, btn, chart);
        }
    });
}

// Update KPI cards
function updateKPIs() {
    const kpis = dashboardData.kpis;
    
    animateCounter('total-fences', kpis.total_fences);
    animateCounter('unauthorized-detections', kpis.unauthorized_detections);
    animateCounter('alerts-triggered', kpis.alerts_triggered);
    animateCounter('high-risk-locations', kpis.high_risk_locations);
}

// Animate counter from 0 to target value
function animateCounter(id, target) {
    const element = document.getElementById(id);
    const duration = 1500;
    const increment = target / (duration / 16);
    let current = 0;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

// Create voltage pattern chart
function createVoltageChart() {
    const ctx = document.getElementById('voltageChart').getContext('2d');
    const voltageData = dashboardData.voltage_data;
    
    const labels = voltageData.map(d => d.time);
    const pulseData = voltageData.map(d => d.pulse);
    const continuousData = voltageData.map(d => d.continuous);
    
    voltageChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Pulse Voltage',
                    data: pulseData,
                    borderColor: '#6b7280',
                    backgroundColor: 'rgba(107,114,128,0.08)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointHoverRadius: 7,
                    pointBackgroundColor: '#6b7280',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointHoverBorderWidth: 3
                },
                {
                    label: 'Continuous Voltage',
                    data: continuousData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointHoverRadius: 7,
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointHoverBorderWidth: 3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        font: {
                            size: 13,
                            weight: '600',
                            family: 'Inter'
                        },
                        color: '#1e293b'
                    }
                },
                tooltip: {
                    enabled: true,
                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                    padding: 16,
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    titleFont: { 
                        size: 14, 
                        weight: 'bold',
                        family: 'Inter'
                    },
                    bodyFont: { 
                        size: 13,
                        family: 'Inter'
                    },
                    bodySpacing: 8,
                    usePointStyle: true,
                    callbacks: {
                        label: function(context) {
                            return '  ' + context.dataset.label + ': ' + context.parsed.y.toFixed(0) + ' V';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false,
                        drawBorder: false
                    },
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        autoSkip: true,
                        maxTicksLimit: 12,
                        font: {
                            size: 11,
                            family: 'Inter'
                        },
                        color: '#64748b'
                    }
                },
                y: {
                    beginAtZero: false,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.04)',
                        drawBorder: false
                    },
                    ticks: {
                        font: {
                            size: 12,
                            family: 'Inter'
                        },
                        color: '#64748b',
                        callback: function(value) {
                            return value.toFixed(0) + ' V';
                        },
                        padding: 12
                    }
                }
            }
        }
    });
}

// Create status pie chart
function createStatusPieChart() {
    const ctx = document.getElementById('statusPieChart').getContext('2d');
    const fences = dashboardData.fences;
    
    const normalCount = fences.filter(f => f.status === 'Normal').length;
    const unauthorizedCount = fences.filter(f => f.status === 'Unauthorized').length;
    
    statusPieChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Normal', 'Unauthorized'],
            datasets: [{
                data: [normalCount, unauthorizedCount],
                backgroundColor: [
                    '#10b981',
                    '#ef4444'
                ],
                borderWidth: 4,
                borderColor: '#ffffff',
                hoverOffset: 15,
                hoverBorderWidth: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            aspectRatio: 1,
            cutout: '65%',
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 25,
                        font: {
                            size: 14,
                            weight: '600',
                            family: 'Inter'
                        },
                        color: '#1e293b',
                        generateLabels: function(chart) {
                            const data = chart.data;
                            return data.labels.map((label, i) => ({
                                text: label + ' (' + data.datasets[0].data[i] + ')',
                                fillStyle: data.datasets[0].backgroundColor[i],
                                hidden: false,
                                index: i
                            }));
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                    padding: 16,
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    titleFont: { 
                        size: 14, 
                        weight: 'bold',
                        family: 'Inter'
                    },
                    bodyFont: { 
                        size: 13,
                        family: 'Inter'
                    },
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return '  ' + context.label + ': ' + context.parsed + ' (' + percentage + '%)';
                        }
                    }
                }
            }
        }
    });
}

// Create location bar chart
function createLocationBarChart() {
    const ctx = document.getElementById('locationBarChart').getContext('2d');
    const unauthorizedByLocation = dashboardData.unauthorized_by_location;
    
    const locations = Object.keys(unauthorizedByLocation);
    const counts = Object.values(unauthorizedByLocation);
    
    // Sort by count descending
    const sortedData = locations.map((loc, i) => ({ location: loc, count: counts[i] }))
                                .sort((a, b) => b.count - a.count);
    
    const sortedLocations = sortedData.map(d => d.location);
    const sortedCounts = sortedData.map(d => d.count);
    
    // Create gradient colors
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(239, 68, 68, 0.9)');
    gradient.addColorStop(1, 'rgba(239, 68, 68, 0.6)');
    
    locationBarChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sortedLocations,
            datasets: [{
                label: 'Unauthorized Fences',
                data: sortedCounts,
                backgroundColor: gradient,
                borderColor: '#ef4444',
                borderWidth: 2,
                borderRadius: 10,
                borderSkipped: false,
                hoverBackgroundColor: '#dc2626',
                hoverBorderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                    padding: 16,
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    titleFont: { 
                        size: 14, 
                        weight: 'bold',
                        family: 'Inter'
                    },
                    bodyFont: { 
                        size: 13,
                        family: 'Inter'
                    },
                    callbacks: {
                        label: function(context) {
                            return '  Unauthorized Fences: ' + context.parsed.y;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false,
                        drawBorder: false
                    },
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        font: {
                            size: 11,
                            family: 'Inter'
                        },
                        color: '#64748b'
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.04)',
                        drawBorder: false
                    },
                    ticks: {
                        stepSize: 1,
                        font: {
                            size: 12,
                            family: 'Inter'
                        },
                        color: '#64748b',
                        callback: function(value) {
                            return Math.floor(value);
                        },
                        padding: 12
                    }
                }
            }
        }
    });
}

// Initialize map
function initializeMap() {
    const mapElement = document.getElementById('map');
    
    // Center of Tamil Nadu, India with all interaction enabled
    map = L.map('map', {
        center: [11.0, 78.5],
        zoom: 7,
        dragging: true,
        touchZoom: true,
        scrollWheelZoom: true,
        doubleClickZoom: true,
        boxZoom: true,
        keyboard: true,
        zoomControl: true
    });
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
        minZoom: 6
    }).addTo(map);
    
    // Add markers for each fence
    const fences = dashboardData.fences;
    
    fences.forEach(fence => {
        const isUnauthorized = fence.status === 'Unauthorized';
        const markerColor = isUnauthorized ? '#ef4444' : '#10b981';
        
        // Create custom icon
        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: `<div style="background-color: ${markerColor}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });
        
        const marker = L.marker([fence.lat, fence.lng], { icon: customIcon }).addTo(map);
        
        // Add popup
        const popupContent = `
            <div style="font-family: 'Segoe UI', sans-serif; padding: 5px;">
                <h4 style="margin: 0 0 8px 0; color: ${markerColor}; font-size: 14px; font-weight: 600;">
                    ${fence.id}
                </h4>
                <p style="margin: 4px 0; font-size: 12px;"><strong>Location:</strong> ${fence.location}</p>
                <p style="margin: 4px 0; font-size: 12px;"><strong>Status:</strong> 
                    <span style="color: ${markerColor}; font-weight: 600;">${fence.status}</span>
                </p>
                <p style="margin: 4px 0; font-size: 12px;"><strong>Voltage:</strong> ${fence.voltage.toFixed(0)} V</p>
                <p style="margin: 4px 0; font-size: 12px;"><strong>Last Updated:</strong> ${fence.last_updated}</p>
            </div>
        `;
        
        marker.bindPopup(popupContent);
    });
    
    // Ensure map is fully interactive after initialization
    setTimeout(() => {
        if (map) {
            map.invalidateSize();
        }
    }, 100);
}

// Populate event logs table
function populateEventLogs() {
    const tableBody = document.getElementById('event-table-body');
    const eventLogs = dashboardData.event_logs;
    
    tableBody.innerHTML = '';
    
    eventLogs.forEach(event => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td><strong>${event.fence_id}</strong></td>
            <td>${event.location}</td>
            <td>${event.timestamp}</td>
            <td>
                <span class="status-badge-table ${event.status.toLowerCase()}">
                    ${event.status}
                </span>
            </td>
            <td>
                <span class="alert-badge ${event.alert}">
                    ${event.alert}
                </span>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
}

// Populate recent alerts
function populateAlerts() {
    const alertsContainer = document.getElementById('alerts-container');
    const recentAlerts = dashboardData.recent_alerts;
    
    alertsContainer.innerHTML = '';
    
    recentAlerts.forEach(alert => {
        const alertItem = document.createElement('div');
        alertItem.className = `alert-item ${alert.severity}`;
        
        alertItem.innerHTML = `
            <h4>${alert.fence_id} - ${alert.location}</h4>
            <p>${alert.message}</p>
            <p style="font-size: 11px; color: #999;">${alert.time}</p>
            <span class="alert-severity ${alert.severity}">${alert.severity}</span>
        `;
        
        alertsContainer.appendChild(alertItem);
    });
}

// Update clock
function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });
    
    const clockElement = document.getElementById('current-time');
    if (clockElement) {
        clockElement.textContent = timeString;
    }
}

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', () => {
    loadData();
});
