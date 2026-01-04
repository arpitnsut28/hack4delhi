// Comparison page functionality
let comparisonChart = null;

// Pollution data (shared from main script)
const pollutionData = {
    "Ward 1": { aqi: 145, pm25: 68, pm10: 125, no2: 95 },
    "Ward 2": { aqi: 78, pm25: 42, pm10: 78, no2: 55 },
    "Ward 3": { aqi: 285, pm25: 125, pm10: 198, no2: 145 },
    "Ward 4": { aqi: 52, pm25: 28, pm10: 52, no2: 38 },
    "Ward 5": { aqi: 342, pm25: 158, pm10: 225, no2: 178 }
};

document.addEventListener('DOMContentLoaded', function() {
    initializeCompareDropdowns();
    setupCompareListeners();
    setupMobileMenu();
});

function setupMobileMenu() {
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            this.classList.toggle('active');
        });
    }
}

function initializeCompareDropdowns() {
    const ward1Select = document.getElementById('ward1-select');
    const ward2Select = document.getElementById('ward2-select');
    
    Object.keys(pollutionData).forEach(ward => {
        const option1 = document.createElement('option');
        option1.value = ward;
        option1.textContent = ward;
        ward1Select.appendChild(option1.cloneNode(true));
        
        const option2 = option1.cloneNode(true);
        ward2Select.appendChild(option2);
    });
}

function setupCompareListeners() {
    const ward1Select = document.getElementById('ward1-select');
    const ward2Select = document.getElementById('ward2-select');
    
    [ward1Select, ward2Select].forEach(select => {
        select.addEventListener('change', updateComparison);
    });
}

function updateComparison() {
    const ward1 = document.getElementById('ward1-select').value;
    const ward2 = document.getElementById('ward2-select').value;
    
    if (!ward1 || !ward2 || ward1 === ward2) {
        document.getElementById('comparison-results').style.display = 'none';
        document.getElementById('empty-state').style.display = 'block';
        return;
    }
    
    document.getElementById('empty-state').style.display = 'none';
    document.getElementById('comparison-results').style.display = 'block';
    
    const data1 = pollutionData[ward1];
    const data2 = pollutionData[ward2];
    
    // Update Ward 1
    updateWardDisplay(ward1, data1, 1);
    updateWardDisplay(ward2, data2, 2);
    
    // Update comparison chart
    updateComparisonChart(ward1, data1, ward2, data2);
}

function updateWardDisplay(wardName, data, wardNum) {
    const aqi = data.aqi;
    const status = getAQIStatus(aqi);
    
    document.getElementById(`ward${wardNum}-name`).textContent = wardName;
    document.getElementById(`ward${wardNum}-aqi`).textContent = aqi;
    document.getElementById(`ward${wardNum}-status`).textContent = status.label;
    document.getElementById(`ward${wardNum}-status`).className = `comparison-status ${status.class}`;
    document.getElementById(`ward${wardNum}-badge`).textContent = status.label;
    document.getElementById(`ward${wardNum}-badge`).className = `comparison-badge ${status.class}`;
    document.getElementById(`ward${wardNum}-aqi-card`).className = `comparison-card ${status.class}`;
    
    document.getElementById(`ward${wardNum}-pm25`).textContent = `${data.pm25} μg/m³`;
    document.getElementById(`ward${wardNum}-pm10`).textContent = `${data.pm10} μg/m³`;
    document.getElementById(`ward${wardNum}-no2`).textContent = `${data.no2} μg/m³`;
}

function getAQIStatus(aqi) {
    if (aqi <= 50) return { label: 'Good', class: 'good' };
    if (aqi <= 100) return { label: 'Moderate', class: 'moderate' };
    if (aqi <= 200) return { label: 'Poor', class: 'poor' };
    if (aqi <= 300) return { label: 'Very Poor', class: 'very-poor' };
    return { label: 'Severe', class: 'severe' };
}

function updateComparisonChart(ward1, data1, ward2, data2) {
    const ctx = document.getElementById('comparison-chart').getContext('2d');
    
    if (comparisonChart) {
        comparisonChart.destroy();
    }
    
    comparisonChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['PM2.5', 'PM10', 'NO₂'],
            datasets: [
                {
                    label: ward1,
                    data: [data1.pm25, data1.pm10, data1.no2],
                    backgroundColor: 'rgba(37, 99, 235, 0.7)',
                    borderColor: 'rgba(37, 99, 235, 1)',
                    borderWidth: 2,
                    borderRadius: 6
                },
                {
                    label: ward2,
                    data: [data2.pm25, data2.pm10, data2.no2],
                    backgroundColor: 'rgba(16, 185, 129, 0.7)',
                    borderColor: 'rgba(16, 185, 129, 1)',
                    borderWidth: 2,
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        font: { size: 13, weight: '600', family: "'Inter', 'Roboto', sans-serif" },
                        color: '#374151',
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(31, 41, 55, 0.95)',
                    padding: 12,
                    titleFont: { size: 13, weight: '600', family: "'Inter', 'Roboto', sans-serif" },
                    bodyFont: { size: 12, family: "'Inter', 'Roboto', sans-serif" }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(229, 231, 235, 0.5)' },
                    title: {
                        display: true,
                        text: 'Concentration (μg/m³)',
                        font: { size: 13, weight: '600', family: "'Inter', 'Roboto', sans-serif" },
                        color: '#4b5563'
                    },
                    ticks: { font: { size: 11, family: "'Inter', 'Roboto', sans-serif" }, color: '#6b7280' }
                },
                x: {
                    grid: { display: false },
                    title: {
                        display: true,
                        text: 'Pollutants',
                        font: { size: 13, weight: '600', family: "'Inter', 'Roboto', sans-serif" },
                        color: '#4b5563'
                    },
                    ticks: { font: { size: 12, weight: '500', family: "'Inter', 'Roboto', sans-serif" }, color: '#374151' }
                }
            }
        }
    });
}


