// Mock Pollution Data for Delhi Wards
// This data structure stores pollution metrics for each ward
const pollutionData = {
    "Ward 1": {
        aqi: 145,
        pm25: 68,
        pm10: 125,
        no2: 95
    },
    "Ward 2": {
        aqi: 78,
        pm25: 42,
        pm10: 78,
        no2: 55
    },
    "Ward 3": {
        aqi: 285,
        pm25: 125,
        pm10: 198,
        no2: 145
    },
    "Ward 4": {
        aqi: 52,
        pm25: 28,
        pm10: 52,
        no2: 38
    },
    "Ward 5": {
        aqi: 342,
        pm25: 158,
        pm10: 225,
        no2: 178
    }
};

// Store original base values for each ward (for randomization)
const basePollutionData = JSON.parse(JSON.stringify(pollutionData));

// Chart instance variable
let pollutionChart = null;

// Currently selected ward
let currentWard = null;

// Initialize the dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeWardDropdown();
    setupWardChangeListener();
    setupUpdateButton();
    setupMobileMenu();
    updateTimestamp();
    // Update timestamp every minute
    setInterval(updateTimestamp, 60000);
});

/**
 * Sets up mobile menu toggle functionality
 */
function setupMobileMenu() {
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            this.classList.toggle('active');
        });
        
        // Close menu when clicking on a link
        const navLinks = navMenu.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
                mobileToggle.classList.remove('active');
            });
        });
    }
}

/**
 * Updates the last updated timestamp in the navigation bar
 */
function updateTimestamp() {
    const updateTimeElement = document.getElementById('update-time');
    if (updateTimeElement) {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-IN', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
        const dateString = now.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
        updateTimeElement.textContent = `${dateString} ${timeString}`;
    }
}

/**
 * Populates the ward dropdown with available wards from the data
 */
function initializeWardDropdown() {
    const wardSelect = document.getElementById('ward-select');
    
    // Add each ward as an option in the dropdown
    Object.keys(pollutionData).forEach(ward => {
        const option = document.createElement('option');
        option.value = ward;
        option.textContent = ward;
        wardSelect.appendChild(option);
    });
}

/**
 * Sets up event listener for ward selection changes
 */
function setupWardChangeListener() {
    const wardSelect = document.getElementById('ward-select');
    
    wardSelect.addEventListener('change', function() {
        const selectedWard = this.value;
        currentWard = selectedWard;
        
        if (selectedWard && pollutionData[selectedWard]) {
            updateDashboard(selectedWard, pollutionData[selectedWard]);
        } else {
            resetDashboard();
        }
    });
}

/**
 * Sets up the real-time update button functionality
 */
function setupUpdateButton() {
    const updateBtn = document.getElementById('update-btn');
    const updateStatus = document.getElementById('update-status');
    
    if (!updateBtn) return;
    
    updateBtn.addEventListener('click', function() {
        if (!currentWard || !pollutionData[currentWard]) {
            updateStatus.textContent = 'Please select a ward first';
            updateStatus.className = 'update-status error';
            setTimeout(() => {
                updateStatus.textContent = '';
                updateStatus.className = 'update-status';
            }, 3000);
            return;
        }
        
        // Disable button and show updating state
        updateBtn.disabled = true;
        updateBtn.classList.add('updating');
        updateStatus.textContent = 'Updating data...';
        updateStatus.className = 'update-status';
        
        // Simulate API delay (500ms)
        setTimeout(() => {
            // Randomize the pollution values
            randomizePollutionData(currentWard);
            
            // Update the dashboard with new values (with animation)
            updateDashboardWithAnimation(currentWard, pollutionData[currentWard]);
            
            // Update timestamp
            updateTimestamp();
            
            // Show success message
            updateStatus.textContent = 'Data updated successfully';
            updateStatus.className = 'update-status success';
            
            // Re-enable button
            updateBtn.disabled = false;
            updateBtn.classList.remove('updating');
            
            // Clear status message after 3 seconds
            setTimeout(() => {
                updateStatus.textContent = '';
                updateStatus.className = 'update-status';
            }, 3000);
        }, 500);
    });
}

/**
 * Randomizes pollution data for a specific ward
 * Values fluctuate within ±15% of base values to simulate real-time changes
 * @param {string} wardName - Name of the ward to randomize
 */
function randomizePollutionData(wardName) {
    if (!basePollutionData[wardName]) return;
    
    const base = basePollutionData[wardName];
    
    // Randomize each value within ±15% of base value
    // Ensure values stay within reasonable bounds (minimum 0, maintain relative proportions)
    const randomizeValue = (baseValue, minPercent = 0.85, maxPercent = 1.15) => {
        const min = baseValue * minPercent;
        const max = baseValue * maxPercent;
        const random = Math.random() * (max - min) + min;
        return Math.round(random);
    };
    
    // Randomize individual pollutants
    pollutionData[wardName].pm25 = Math.max(0, randomizeValue(base.pm25));
    pollutionData[wardName].pm10 = Math.max(0, randomizeValue(base.pm10));
    pollutionData[wardName].no2 = Math.max(0, randomizeValue(base.no2));
    
    // Recalculate AQI based on the highest pollutant (simplified calculation)
    // In reality, AQI is calculated from the worst pollutant
    const maxPollutant = Math.max(
        pollutionData[wardName].pm25,
        pollutionData[wardName].pm10,
        pollutionData[wardName].no2
    );
    
    // Approximate AQI calculation (simplified - real AQI uses complex formulas)
    // We'll randomize AQI within ±15% but keep it proportional to pollutants
    const aqiBase = base.aqi;
    const aqiVariation = randomizeValue(aqiBase, 0.85, 1.15);
    
    // Ensure AQI is at least as high as the worst pollutant suggests
    // Rough approximation: AQI ≈ worst pollutant * 1.5-2.5 (varies by pollutant type)
    const estimatedAQI = Math.max(maxPollutant * 1.5, aqiVariation);
    pollutionData[wardName].aqi = Math.round(estimatedAQI);
    
    // Ensure AQI doesn't go below 0
    pollutionData[wardName].aqi = Math.max(0, pollutionData[wardName].aqi);
}

/**
 * Updates all dashboard components with selected ward's data
 * @param {string} wardName - Name of the selected ward
 * @param {Object} data - Pollution data for the ward
 */
function updateDashboard(wardName, data) {
    updateAQIDisplay(data.aqi);
    updateMetrics(data);
    updateChart(data);
    updatePollutionSources(data.aqi);
    updateRecommendedActions(data.aqi);
    updateHeaderStatus(data.aqi);
    updateTimestamp();
}

/**
 * Updates dashboard with animation effects (for real-time updates)
 * @param {string} wardName - Name of the selected ward
 * @param {Object} data - Pollution data for the ward
 */
function updateDashboardWithAnimation(wardName, data) {
    updateAQIDisplay(data.aqi, true);
    updateMetrics(data, true);
    updateChart(data);
    updatePollutionSources(data.aqi);
    updateRecommendedActions(data.aqi);
    updateHeaderStatus(data.aqi);
    updateTimestamp();
}

/**
 * Updates the header status badge based on AQI
 * @param {number} aqi - Air Quality Index value
 */
function updateHeaderStatus(aqi) {
    const headerStatus = document.getElementById('header-status');
    if (!headerStatus) return;
    
    // Status colors matching CSS variables
    const statusColors = {
        good: '#10b981',
        moderate: '#f59e0b',
        poor: '#f97316',
        veryPoor: '#ef4444',
        severe: '#991b1b'
    };
    
    if (aqi <= 50) {
        headerStatus.textContent = 'Normal';
        headerStatus.style.color = statusColors.good;
    } else if (aqi <= 100) {
        headerStatus.textContent = 'Monitoring';
        headerStatus.style.color = statusColors.moderate;
    } else if (aqi <= 200) {
        headerStatus.textContent = 'Alert';
        headerStatus.style.color = statusColors.poor;
    } else if (aqi <= 300) {
        headerStatus.textContent = 'Warning';
        headerStatus.style.color = statusColors.veryPoor;
    } else {
        headerStatus.textContent = 'Critical';
        headerStatus.style.color = statusColors.severe;
    }
}

/**
 * Resets dashboard to initial state when no ward is selected
 */
function resetDashboard() {
    document.getElementById('aqi-value').textContent = '--';
    document.getElementById('aqi-status').textContent = 'Select a ward to view data';
    document.getElementById('aqi-indicator').className = 'aqi-indicator';
    document.getElementById('pm25-value').textContent = '--';
    document.getElementById('pm10-value').textContent = '--';
    document.getElementById('no2-value').textContent = '--';
    document.getElementById('sources-list').innerHTML = '<p class="empty-state">Select a ward to view pollution sources</p>';
    document.getElementById('actions-list').innerHTML = '<p class="empty-state">Select a ward to view recommended actions</p>';
    
    // Update header status
    const headerStatus = document.getElementById('header-status');
    if (headerStatus) {
        headerStatus.textContent = 'Standby';
        headerStatus.style.color = '#6b7280'; // gray-500
    }
    
    if (pollutionChart) {
        pollutionChart.destroy();
        pollutionChart = null;
    }
}

/**
 * Updates AQI display with value, status, and color coding
 * @param {number} aqi - Air Quality Index value
 * @param {boolean} animate - Whether to animate the update
 */
function updateAQIDisplay(aqi, animate = false) {
    const aqiValue = document.getElementById('aqi-value');
    const aqiStatus = document.getElementById('aqi-status');
    const aqiIndicator = document.getElementById('aqi-indicator');
    
    if (animate && aqiValue) {
        aqiValue.style.transition = 'all 0.3s ease';
        aqiValue.style.transform = 'scale(1.1)';
        aqiValue.style.color = '#2563eb'; // primary-blue
        setTimeout(() => {
            aqiValue.textContent = aqi;
            aqiValue.style.transform = 'scale(1)';
            aqiValue.style.color = '';
        }, 200);
    } else if (aqiValue) {
        aqiValue.textContent = aqi;
    }
    
    // Determine AQI category and corresponding status
    let status, statusClass, indicatorClass;
    
    if (aqi <= 50) {
        status = 'Good';
        statusClass = 'aqi-good';
        indicatorClass = 'indicator-good';
    } else if (aqi <= 100) {
        status = 'Moderate';
        statusClass = 'aqi-moderate';
        indicatorClass = 'indicator-moderate';
    } else if (aqi <= 200) {
        status = 'Poor';
        statusClass = 'aqi-poor';
        indicatorClass = 'indicator-poor';
    } else if (aqi <= 300) {
        status = 'Very Poor';
        statusClass = 'aqi-very-poor';
        indicatorClass = 'indicator-very-poor';
    } else {
        status = 'Severe';
        statusClass = 'aqi-severe';
        indicatorClass = 'indicator-severe';
    }
    
    aqiStatus.textContent = status;
    aqiStatus.className = `aqi-status ${statusClass}`;
    aqiIndicator.className = `aqi-indicator ${indicatorClass}`;
}

/**
 * Updates pollution metrics (PM2.5, PM10, NO2) display
 * @param {Object} data - Pollution data object
 * @param {boolean} animate - Whether to animate the value updates
 */
function updateMetrics(data, animate = false) {
    const updateValue = (elementId, value) => {
        const element = document.getElementById(elementId);
        if (element) {
            if (animate) {
                element.classList.add('updating');
                setTimeout(() => {
                    element.textContent = value;
                    setTimeout(() => {
                        element.classList.remove('updating');
                    }, 500);
                }, 100);
            } else {
                element.textContent = value;
            }
        }
    };
    
    updateValue('pm25-value', data.pm25);
    updateValue('pm10-value', data.pm10);
    updateValue('no2-value', data.no2);
}

/**
 * Creates or updates the pollution chart using Chart.js
 * @param {Object} data - Pollution data object
 */
function updateChart(data) {
    const ctx = document.getElementById('pollution-chart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (pollutionChart) {
        pollutionChart.destroy();
    }
    
    // Create new bar chart with professional government dashboard colors
    pollutionChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['PM2.5', 'PM10', 'NO₂'],
            datasets: [{
                label: 'Pollutant Levels (μg/m³)',
                data: [data.pm25, data.pm10, data.no2],
                backgroundColor: [
                    'rgba(37, 99, 235, 0.8)',   // Primary blue
                    'rgba(16, 185, 129, 0.8)',  // Status green
                    'rgba(245, 158, 11, 0.8)'   // Status orange
                ],
                borderColor: [
                    'rgba(37, 99, 235, 1)',
                    'rgba(16, 185, 129, 1)',
                    'rgba(245, 158, 11, 1)'
                ],
                borderWidth: 2,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        font: {
                            size: 13,
                            weight: '600',
                            family: "'Inter', 'Roboto', sans-serif"
                        },
                        color: '#374151',
                        padding: 15,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    enabled: true,
                    backgroundColor: 'rgba(31, 41, 55, 0.95)',
                    padding: 12,
                    titleFont: {
                        size: 13,
                        weight: '600',
                        family: "'Inter', 'Roboto', sans-serif"
                    },
                    bodyFont: {
                        size: 12,
                        family: "'Inter', 'Roboto', sans-serif"
                    },
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    cornerRadius: 6
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(229, 231, 235, 0.5)',
                        lineWidth: 1
                    },
                    border: {
                        color: '#e5e7eb'
                    },
                    title: {
                        display: true,
                        text: 'Concentration (μg/m³)',
                        font: {
                            size: 13,
                            weight: '600',
                            family: "'Inter', 'Roboto', sans-serif"
                        },
                        color: '#4b5563',
                        padding: { top: 10, bottom: 10 }
                    },
                    ticks: {
                        font: {
                            size: 11,
                            family: "'Inter', 'Roboto', sans-serif"
                        },
                        color: '#6b7280'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    border: {
                        color: '#e5e7eb'
                    },
                    title: {
                        display: true,
                        text: 'Pollutants',
                        font: {
                            size: 13,
                            weight: '600',
                            family: "'Inter', 'Roboto', sans-serif"
                        },
                        color: '#4b5563',
                        padding: { top: 10, bottom: 0 }
                    },
                    ticks: {
                        font: {
                            size: 12,
                            weight: '500',
                            family: "'Inter', 'Roboto', sans-serif"
                        },
                        color: '#374151'
                    }
                }
            }
        }
    });
}

/**
 * Determines and displays key pollution sources based on AQI
 * Uses mock logic: higher AQI indicates more sources
 * @param {number} aqi - Air Quality Index value
 */
function updatePollutionSources(aqi) {
    const sourcesList = document.getElementById('sources-list');
    sourcesList.innerHTML = '';
    
    // Mock logic: Determine sources based on AQI levels
    // Higher AQI = more sources and higher contribution
    const sources = [];
    
    // Traffic is always a source, but contribution varies
    if (aqi > 50) {
        sources.push({
            name: 'Traffic Emissions',
            contribution: aqi > 200 ? 'High' : aqi > 100 ? 'Moderate' : 'Low'
        });
    }
    
    // Construction becomes significant at moderate+ levels
    if (aqi > 100) {
        sources.push({
            name: 'Construction Activities',
            contribution: aqi > 250 ? 'High' : 'Moderate'
        });
    }
    
    // Industrial sources appear at poor+ levels
    if (aqi > 150) {
        sources.push({
            name: 'Industrial Emissions',
            contribution: aqi > 250 ? 'Very High' : 'Moderate'
        });
    }
    
    // Stubble burning and other sources at very poor+
    if (aqi > 250) {
        sources.push({
            name: 'Stubble Burning',
            contribution: 'High'
        });
        sources.push({
            name: 'Dust & Road Resuspension',
            contribution: 'Moderate'
        });
    }
    
    // If no sources identified (shouldn't happen), show default
    if (sources.length === 0) {
        sourcesList.innerHTML = '<p class="empty-state">Air quality is good. Minimal pollution sources detected.</p>';
        return;
    }
    
    // Display each source
    sources.forEach(source => {
        const sourceItem = document.createElement('div');
        sourceItem.className = 'source-item';
        sourceItem.innerHTML = `
            <strong>${source.name}</strong>
            <span>Contribution: ${source.contribution}</span>
        `;
        sourcesList.appendChild(sourceItem);
    });
}

/**
 * Generates and displays recommended actions based on pollution severity
 * @param {number} aqi - Air Quality Index value
 */
function updateRecommendedActions(aqi) {
    const actionsList = document.getElementById('actions-list');
    actionsList.innerHTML = '';
    
    const actions = [];
    
    // Actions based on AQI severity
    if (aqi <= 50) {
        // Good air quality
        actions.push('Continue maintaining current air quality standards');
        actions.push('Promote green initiatives and tree plantation');
        actions.push('Monitor pollution sources regularly');
    } else if (aqi <= 100) {
        // Moderate air quality
        actions.push('Sensitive groups should reduce prolonged outdoor activities');
        actions.push('Increase public transport usage to reduce traffic emissions');
        actions.push('Implement water sprinkling on roads to reduce dust');
        actions.push('Monitor construction sites for dust control measures');
    } else if (aqi <= 200) {
        // Poor air quality
        actions.push('Issue health advisory for sensitive groups (children, elderly, respiratory patients)');
        actions.push('Restrict outdoor activities in schools and parks');
        actions.push('Enforce strict dust control at construction sites');
        actions.push('Increase frequency of road cleaning and water sprinkling');
        actions.push('Promote work-from-home to reduce traffic congestion');
        actions.push('Temporarily restrict heavy vehicle movement during peak hours');
    } else if (aqi <= 300) {
        // Very Poor air quality
        actions.push('Issue public health emergency advisory');
        actions.push('Close schools and outdoor activities');
        actions.push('Implement odd-even vehicle scheme');
        actions.push('Temporarily halt construction activities');
        actions.push('Increase public transport frequency (free or subsidized)');
        actions.push('Deploy anti-smog guns in high-pollution areas');
        actions.push('Enforce strict industrial emission controls');
    } else {
        // Severe air quality
        actions.push('Declare public health emergency');
        actions.push('Mandatory closure of schools and colleges');
        actions.push('Complete ban on construction activities');
        actions.push('Strict vehicle movement restrictions (odd-even or complete ban)');
        actions.push('Emergency deployment of all anti-smog measures');
        actions.push('Industrial operations to be reduced to minimum');
        actions.push('Distribute N95 masks to vulnerable populations');
        actions.push('Set up emergency health camps for respiratory issues');
        actions.push('Coordinate with neighboring states for regional action');
    }
    
    // Display each action
    actions.forEach(action => {
        const actionItem = document.createElement('div');
        actionItem.className = 'action-item';
        actionItem.innerHTML = `<p>${action}</p>`;
        actionsList.appendChild(actionItem);
    });
}

