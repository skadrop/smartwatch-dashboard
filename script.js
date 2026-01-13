// Variabel data
let heartRate = 75;
let hrv = 65;
let eda = 2.2;
let temp = 36.5;
let emotionData = [];
let stressHistory = [];
let stressSimulationPhase = 0; // 0: normal, 1: naik, 2: tinggi, 3: turun

// Inisialisasi data emosi real time
function initEmotionData() {
    const now = new Date();
    emotionData = [];
    
    for (let i = 7; i >= 0; i--) {
        const time = new Date(now.getTime() - i * 5000);
        const hour = time.getHours();
        
        let baseLevel;
        if (hour >= 6 && hour < 9) baseLevel = 2.0;
        else if (hour >= 9 && hour < 12) baseLevel = 2.5;
        else if (hour >= 12 && hour < 14) baseLevel = 3.0;
        else if (hour >= 14 && hour < 17) baseLevel = 3.5;
        else if (hour >= 17 && hour < 20) baseLevel = 3.0;
        else if (hour >= 20 && hour < 23) baseLevel = 2.3;
        else baseLevel = 1.8;
        
        const timeStr = time.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        emotionData.push({
            time: timeStr,
            level: Math.max(1.5, Math.min(4.5, baseLevel + (Math.random() - 0.5) * 0.6))
        });
    }
}

// Simulasi pola sensor real time dengan siklus tegangan
function updateSensorData() {
    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();
    
    // Siklus stress berubah tiap 30detik
    const cycleTime = Math.floor(Date.now() / 30000) % 4; 
    
    let targetHR, targetEDA;
    
    // Simulasi keadaan stres yang berbeda tiap fase dalam 30 detik
    if (cycleTime === 0) {
        
        targetHR = 72 + Math.random() * 5;
        targetEDA = 2.0 + Math.random() * 0.3;
        stressSimulationPhase = 0;
    } else if (cycleTime === 1) {
        
        targetHR = 83 + Math.random() * 5;
        targetEDA = 2.9 + Math.random() * 0.3;
        stressSimulationPhase = 1;
    } else if (cycleTime === 2) {
        
        targetHR = 91 + Math.random() * 5;
        targetEDA = 3.6 + Math.random() * 0.4;
        stressSimulationPhase = 2;
    } else {
        
        targetHR = 78 + Math.random() * 4;
        targetEDA = 2.5 + Math.random() * 0.3;
        stressSimulationPhase = 3;
    }
    
    // transisi halus
    heartRate += (targetHR - heartRate) * 0.2 + (Math.random() - 0.5) * 1;
    heartRate = Math.max(60, Math.min(100, heartRate));
    
    // HRV 
    let targetHRV;
    if (heartRate > 88) targetHRV = 45 + Math.random() * 5;
    else if (heartRate > 82) targetHRV = 55 + Math.random() * 5;
    else if (heartRate > 75) targetHRV = 65 + Math.random() * 5;
    else targetHRV = 72 + Math.random() * 5;
    
    hrv += (targetHRV - hrv) * 0.2 + (Math.random() - 0.5) * 2;
    hrv = Math.max(40, Math.min(85, hrv));
    
    // EDA s
    eda += (targetEDA - eda) * 0.2 + (Math.random() - 0.5) * 0.15;
    eda = Math.max(1.0, Math.min(4.5, eda));
    
    // Temperatur
    temp += (Math.random() - 0.5) * 0.05;
    temp = Math.max(36.0, Math.min(37.2, temp));

    // Update UI Element
    const heartRateEl = document.getElementById('heartRate');
    const hrvEl = document.getElementById('hrv');
    const edaEl = document.getElementById('eda');
    const tempEl = document.getElementById('temp');
    
    if (heartRateEl) heartRateEl.textContent = Math.round(heartRate);
    if (hrvEl) hrvEl.textContent = Math.round(hrv);
    if (edaEl) edaEl.textContent = eda.toFixed(1);
    if (tempEl) tempEl.textContent = temp.toFixed(1);
    
    // Update EDA status
    const edaUnit = document.querySelector('.sensor-card.eda .sensor-unit');
    if (edaUnit) {
        if (eda > 3.5) edaUnit.textContent = 'Sangat Tinggi';
        else if (eda > 3.0) edaUnit.textContent = 'Tinggi';
        else if (eda > 2.5) edaUnit.textContent = 'Sedang';
        else edaUnit.textContent = 'Normal';
    }

    // Update status
    updateMentalStatus();

    // Update timestamp
    updateTimestamp();
    
    // Cek lonjakan stres
    checkStressSpike();
    
    console.log('Phase:', stressSimulationPhase, '| HR:', Math.round(heartRate), '| EDA:', eda.toFixed(1), '| HRV:', Math.round(hrv));
}

// Cek stres
function checkStressSpike() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    
    let currentStressLevel = 'normal';
    let stressLabel = '';
    let stressClass = '';
    
    // Tingkat stres
    if (heartRate > 90 || eda > 3.5) {
        currentStressLevel = 'high';
        stressLabel = 'Stres Tinggi';
        stressClass = 'high';
    } else if (heartRate > 82 || eda > 2.8) {
        currentStressLevel = 'warning';
        stressLabel = 'Waspada';
        stressClass = 'warning';
    } else {
        currentStressLevel = 'normal';
        stressLabel = 'Normal';
        stressClass = 'normal';
    }
    
    let shouldLog = false;
    
    if (stressHistory.length === 0) {
        shouldLog = true;
    } 
    else if (stressHistory[0].levelCode !== currentStressLevel) {
        shouldLog = true;
    }
    else if ((currentStressLevel === 'high' || currentStressLevel === 'warning') && 
             (now - stressHistory[0].timestamp) > 120000) {
        shouldLog = true;
    }
    
    if (shouldLog && currentStressLevel !== 'normal') {
        stressHistory.unshift({
            time: timeStr,
            level: stressLabel,
            levelCode: currentStressLevel,
            class: stressClass,
            timestamp: now
        });
        
        if (stressHistory.length > 10) {
            stressHistory.pop();
        }
        
        updateHistoryDisplay();
        console.log('New stress event logged:', stressLabel, 'at', timeStr);
    }
}

function updateHistoryDisplay() {
    const historyList = document.getElementById('historyList');
    
    if (!historyList) return;
    
    if (stressHistory.length === 0) {
        historyList.innerHTML = `
            <div class="history-item normal">
                <div class="history-time">Hari ini</div>
                <div class="history-level">Belum ada lonjakan stres terdeteksi</div>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = stressHistory.map(item => `
        <div class="history-item ${item.class}">
            <div class="history-time">${item.time}</div>
            <div class="history-level">${item.level}</div>
        </div>
    `).join('');
}

function updateMentalStatus() {
    const statusCard = document.getElementById('statusCard');
    const statusText = document.getElementById('statusText');
    const statusDesc = document.getElementById('statusDesc');

    if (!statusCard || !statusText || !statusDesc) return;

    statusCard.classList.remove('warning', 'danger');

    const stressScore = (
        (heartRate > 85 ? 1 : 0) +
        (hrv < 55 ? 1 : 0) +
        (eda > 3.0 ? 1 : 0)
    );

    if (heartRate > 90 || eda > 3.5 || stressScore >= 2) {
        statusCard.classList.add('danger');
        statusText.textContent = 'STRES TINGGI';
        statusDesc.textContent = 'Segera istirahat dan lakukan pernapasan dalam';
    } else if (heartRate > 82 || eda > 2.8 || stressScore >= 1) {
        statusCard.classList.add('warning');
        statusText.textContent = 'WASPADA';
        statusDesc.textContent = 'Pertimbangkan untuk istirahat sebentar';
    } else {
        statusText.textContent = 'STABIL';
        statusDesc.textContent = 'Kondisi baik, tetap jaga kesehatan';
    }
}

function updateEmotionChart() {
    emotionData.shift();
    
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    
    let emotionLevel = 2.0;
    
    if (heartRate > 90) emotionLevel += 1.2;
    else if (heartRate > 85) emotionLevel += 0.8;
    else if (heartRate > 80) emotionLevel += 0.4;
    
    emotionLevel += (eda - 2.0) * 0.8;
    
    if (hrv < 50) emotionLevel += 0.8;
    else if (hrv < 60) emotionLevel += 0.4;
    else if (hrv > 70) emotionLevel -= 0.2;
    
    emotionLevel += (Math.random() - 0.5) * 0.3;
    emotionLevel = Math.max(1.5, Math.min(4.5, emotionLevel));
    
    emotionData.push({
        time: timeStr,
        level: emotionLevel
    });

    drawChart();
    console.log('Chart updated');
}

function drawChart() {
    const canvas = document.getElementById('emotionChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    const width = canvas.width;
    const height = canvas.height;
    const padding = 20;
    const barWidth = (width - padding * 2) / emotionData.length;

    ctx.clearRect(0, 0, width, height);

    emotionData.forEach((data, index) => {
        const barHeight = (data.level / 5) * (height - padding * 2);
        const x = padding + index * barWidth + barWidth * 0.15;
        const y = height - padding - barHeight;
        const w = barWidth * 0.7;

        let color;
        if (data.level >= 4.0) color = '#ef4444';
        else if (data.level >= 3.5) color = '#f97316';
        else if (data.level >= 3.0) color = '#eab308';
        else if (data.level >= 2.5) color = '#84cc16';
        else color = '#10b981';

        const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, color + 'CC');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        
        const radius = 4;
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.arcTo(x + w, y, x + w, y + radius, radius);
        ctx.lineTo(x + w, y + barHeight);
        ctx.lineTo(x, y + barHeight);
        ctx.lineTo(x, y + radius);
        ctx.arcTo(x, y, x + radius, y, radius);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#64748b';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(data.time, x + w / 2, height - 5);
    });
}

function updateTimestamp() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID');
    const el = document.getElementById('lastUpdate');
    if (el) el.textContent = timeStr;
}

function init() {
    console.log('Initializing dashboard...');
    
    initEmotionData();
    updateHistoryDisplay();
    drawChart();
    updateTimestamp();
    updateSensorData();

    setInterval(function() {
        updateSensorData();
        if (document.getElementById('realtimePage').style.display === 'block') {
            updateRealtimePage();
        }
    }, 2000);

    setInterval(function() {
        updateEmotionChart();
    }, 5000);
    
    setInterval(function() {
        updateTimestamp();
    }, 1000);

    window.addEventListener('resize', function() {
        drawChart();
    });
    
    console.log('Dashboard initialized successfully');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

document.addEventListener('click', function(e) {
    if (e.target.closest('.menu-item')) {
        e.preventDefault();
        
        const menuItem = e.target.closest('.menu-item');
        const menuText = menuItem.textContent.trim();
        
        document.querySelectorAll('.menu-item').forEach(function(item) {
            item.classList.remove('active');
        });
        menuItem.classList.add('active');
        
        const dashboardPage = document.getElementById('dashboardPage');
        const realtimePage = document.getElementById('realtimePage');
        const historyPage = document.getElementById('historyPage');
        const aiPage = document.getElementById('aiPage');
        const breathingPage = document.getElementById('breathingPage');
        const settingsPage = document.getElementById('settingsPage');
        
        if (dashboardPage) dashboardPage.style.display = 'none';
        if (realtimePage) realtimePage.style.display = 'none';
        if (historyPage) historyPage.style.display = 'none';
        if (aiPage) aiPage.style.display = 'none';
        if (breathingPage) breathingPage.style.display = 'none';
        if (settingsPage) settingsPage.style.display = 'none';
        
        if (menuText === 'Dashboard') {
            if (dashboardPage) dashboardPage.style.display = 'grid';
        } else if (menuText === 'Real-Time Data') {
            if (realtimePage) {
                realtimePage.style.display = 'block';
                updateRealtimePage();
            }
        } else if (menuText === 'Riwayat Stres') {
            if (historyPage) {
                historyPage.style.display = 'block';
                updateHistoryPage();
            }
        } else if (menuText === 'AI Prediction') {
            if (aiPage) aiPage.style.display = 'block';
        } else if (menuText === 'Breathing') {
            if (breathingPage) breathingPage.style.display = 'block';
        } else if (menuText === 'Settings') {
            if (settingsPage) settingsPage.style.display = 'block';
        }
        
        console.log('Menu switched to:', menuText);
    }
});

function updateRealtimePage() {
    
    document.getElementById('rt-heartRate').textContent = Math.round(heartRate);
    document.getElementById('rt-hrv').textContent = Math.round(hrv);
    document.getElementById('rt-eda').textContent = eda.toFixed(1);
    document.getElementById('rt-temp').textContent = temp.toFixed(1);
    
    
    const hrStatus = document.getElementById('rt-hr-status');
    if (heartRate > 90) {
        hrStatus.textContent = 'Tinggi';
        hrStatus.style.background = '#ef4444';
    } else if (heartRate > 82) {
        hrStatus.textContent = 'Waspada';
        hrStatus.style.background = '#f59e0b';
    } else {
        hrStatus.textContent = 'Normal';
        hrStatus.style.background = '#10b981';
    }
    
    const edaStatus = document.getElementById('rt-eda-status');
    if (eda > 3.5) {
        edaStatus.textContent = 'Sangat Tinggi';
        edaStatus.style.background = '#ef4444';
    } else if (eda > 3.0) {
        edaStatus.textContent = 'Tinggi';
        edaStatus.style.background = '#f59e0b';
    } else {
        edaStatus.textContent = 'Normal';
        edaStatus.style.background = '#10b981';
    }
    
    
    const table = document.getElementById('realtimeTable');
    table.innerHTML = `
        <tr>
            <td><strong>Heart Rate</strong></td>
            <td>${Math.round(heartRate)} bpm</td>
            <td>60-100 bpm</td>
            <td><span style="color: ${heartRate > 90 ? '#ef4444' : '#10b981'}">${heartRate > 90 ? '⚠️ Tinggi' : '✅ Normal'}</span></td>
        </tr>
        <tr>
            <td><strong>HRV</strong></td>
            <td>${Math.round(hrv)} ms</td>
            <td>50-80 ms</td>
            <td><span style="color: ${hrv < 50 ? '#ef4444' : '#10b981'}">${hrv < 50 ? '⚠️ Rendah' : '✅ Normal'}</span></td>
        </tr>
        <tr>
            <td><strong>EDA</strong></td>
            <td>${eda.toFixed(1)} µS</td>
            <td>1.5-3.0 µS</td>
            <td><span style="color: ${eda > 3.0 ? '#ef4444' : '#10b981'}">${eda > 3.0 ? '⚠️ Tinggi' : '✅ Normal'}</span></td>
        </tr>
        <tr>
            <td><strong>Temperature</strong></td>
            <td>${temp.toFixed(1)} °C</td>
            <td>36.0-37.2 °C</td>
            <td><span style="color: #10b981">✅ Normal</span></td>
        </tr>
    `;
}


function updateHistoryPage() {
    
    let highCount = 0;
    let warningCount = 0;
    let normalCount = 0;
    
    stressHistory.forEach(item => {
        if (item.levelCode === 'high') highCount++;
        else if (item.levelCode === 'warning') warningCount++;
        else normalCount++;
    });
    
    document.getElementById('totalHigh').textContent = highCount;
    document.getElementById('totalWarning').textContent = warningCount;
    document.getElementById('totalNormal').textContent = normalCount;
    
    
    const timeline = document.getElementById('historyTimeline');
    if (stressHistory.length === 0) {
        timeline.innerHTML = '<p style="text-align: center; color: #64748b; padding: 40px;">Belum ada data riwayat stres</p>';
    } else {
        timeline.innerHTML = stressHistory.map(item => `
            <div class="timeline-item ${item.class}">
                <div class="timeline-time">${item.time}</div>
                <div class="timeline-content">
                    <strong>${item.level}</strong>
                    <p style="color: #64748b; font-size: 14px; margin-top: 4px;">
                        HR: ${Math.round(heartRate)} bpm | EDA: ${eda.toFixed(1)} µS
                    </p>
                </div>
            </div>
        `).join('');
    }
}


let breathingActive = false;
let breathingPhase = 0;

document.addEventListener('click', function(e) {
    if (e.target.closest('#breathingStartBtn')) {
        const btn = document.getElementById('breathingStartBtn');
        const circle = document.getElementById('breathingCircle');
        const text = document.getElementById('breathingText');
        
        if (!breathingActive) {
            breathingActive = true;
            btn.textContent = 'Hentikan';
            
            function breathingCycle() {
                if (!breathingActive) return;
                
                
                text.textContent = 'Tarik Napas';
                circle.className = 'breathing-circle inhale';
                
                setTimeout(() => {
                    if (!breathingActive) return;
                    
                    text.textContent = 'Tahan';
                    circle.className = 'breathing-circle hold';
                    
                    setTimeout(() => {
                        if (!breathingActive) return;
                        
                        text.textContent = 'Hembuskan';
                        circle.className = 'breathing-circle exhale';
                        
                        setTimeout(() => {
                            if (breathingActive) breathingCycle();
                        }, 8000);
                    }, 7000);
                }, 4000);
            }
            
            breathingCycle();
        } else {
            breathingActive = false;
            btn.textContent = 'Mulai Latihan';
            circle.className = 'breathing-circle';
            text.textContent = 'Tarik Napas';
        }
    }
});