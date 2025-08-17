// 全局變數
let currentPage = 'login';
let timerInterval = null;
let timerRunning = false;
let selectedTime = 30;
let currentTime = 30;
let selectedMood = null;
let selectedFlavors = [];
let currentRating = 0;
let journalEntries = [];
let badges = [];
let bluetoothConnected = false;

// 初始化應用
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadData();
    setupEventListeners();
});

// 初始化應用
function initializeApp() {
    // 檢查是否已登入
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn === 'true') {
        showPage('mood');
    }
    
    // 初始化勳章系統
    initializeBadges();
    
    // 模擬藍牙連接
    simulateBluetoothConnection();
}

// 設置事件監聽器
function setupEventListeners() {
    // 登入按鈕
    document.getElementById('googleLoginBtn').addEventListener('click', handleGoogleLogin);
    
    // 心情選擇
    document.querySelectorAll('.mood-item').forEach(item => {
        item.addEventListener('click', () => selectMood(item.dataset.mood));
    });
    
    // 跳過心情
    document.getElementById('skipMoodBtn').addEventListener('click', () => showPage('main'));
    
    // 功能按鈕
    document.querySelectorAll('.function-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.dataset.page;
            showPage(page);
        });
    });
    
    // 返回按鈕
    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const backPage = btn.dataset.back;
            showPage(backPage);
        });
    });
    
    // 計時器控制
    setupTimerControls();
    
    // 燈光控制
    setupLightingControls();
    
    // 日誌功能
    setupJournalControls();
    
    // 設定功能
    setupSettingsControls();
}

// 頁面導航
function showPage(pageName) {
    // 隱藏所有頁面
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // 顯示目標頁面
    const targetPage = document.getElementById(pageName + 'Page');
    if (targetPage) {
        targetPage.classList.add('active');
        currentPage = pageName;
        
        // 頁面特定初始化
        switch(pageName) {
            case 'main':
                updateWineBottles();
                break;
            case 'journal':
                renderJournalList();
                break;
            case 'badges':
                renderBadges();
                break;
        }
    }
}

// Google 登入處理
function handleGoogleLogin() {
    // 模擬登入過程
    const loginBtn = document.getElementById('googleLoginBtn');
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 登入中...';
    loginBtn.disabled = true;
    
    setTimeout(() => {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userName', '葡萄酒愛好者');
        showPage('mood');
    }, 2000);
}

// 心情選擇
function selectMood(mood) {
    selectedMood = mood;
    
    // 移除所有選中狀態
    document.querySelectorAll('.mood-item').forEach(item => {
        item.style.transform = 'scale(1)';
        item.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.2)';
    });
    
    // 選中當前心情
    const selectedItem = document.querySelector(`[data-mood="${mood}"]`);
    if (selectedItem) {
        selectedItem.style.transform = 'scale(1.1)';
        selectedItem.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.4)';
    }
    
    // 保存心情並進入主頁
    localStorage.setItem('todayMood', mood);
    localStorage.setItem('moodDate', new Date().toDateString());
    
    setTimeout(() => {
        showPage('main');
    }, 1000);
}

// 計時器控制設置
function setupTimerControls() {
    const timeSlider = document.getElementById('timeSlider');
    const selectedTimeDisplay = document.getElementById('selectedTime');
    const startBtn = document.getElementById('startTimerBtn');
    const pauseBtn = document.getElementById('pauseTimerBtn');
    const resetBtn = document.getElementById('resetTimerBtn');
    const timerDisplay = document.getElementById('timerDisplay');
    
    // 時間選擇器
    timeSlider.addEventListener('input', (e) => {
        selectedTime = parseInt(e.target.value);
        selectedTimeDisplay.textContent = selectedTime;
        currentTime = selectedTime;
        updateTimerDisplay();
    });
    
    // 開始按鈕
    startBtn.addEventListener('click', startTimer);
    
    // 暫停按鈕
    pauseBtn.addEventListener('click', pauseTimer);
    
    // 重置按鈕
    resetBtn.addEventListener('click', resetTimer);
}

// 開始計時器
function startTimer() {
    if (timerRunning) return;
    
    timerRunning = true;
    const startBtn = document.getElementById('startTimerBtn');
    const pauseBtn = document.getElementById('pauseTimerBtn');
    const timerDisplay = document.getElementById('timerDisplay');
    
    startBtn.style.display = 'none';
    pauseBtn.style.display = 'flex';
    
    timerInterval = setInterval(() => {
        currentTime--;
        updateTimerDisplay();
        
        // 最後5秒閃爍效果
        if (currentTime <= 5 && currentTime > 0) {
            timerDisplay.style.animation = 'blink 1s infinite';
        }
        
        if (currentTime <= 0) {
            clearInterval(timerInterval);
            timerRunning = false;
            timerDisplay.style.animation = 'blink 0.5s infinite';
            timerDisplay.style.color = '#f44336';
            
            // 5秒後恢復正常
            setTimeout(() => {
                timerDisplay.style.animation = '';
                timerDisplay.style.color = 'white';
                resetTimer();
            }, 5000);
        }
    }, 1000);
}

// 暫停計時器
function pauseTimer() {
    if (!timerRunning) return;
    
    clearInterval(timerInterval);
    timerRunning = false;
    
    const startBtn = document.getElementById('startTimerBtn');
    const pauseBtn = document.getElementById('pauseTimerBtn');
    
    startBtn.style.display = 'flex';
    pauseBtn.style.display = 'none';
}

// 重置計時器
function resetTimer() {
    clearInterval(timerInterval);
    timerRunning = false;
    currentTime = selectedTime;
    
    const startBtn = document.getElementById('startTimerBtn');
    const pauseBtn = document.getElementById('pauseTimerBtn');
    const timerDisplay = document.getElementById('timerDisplay');
    
    startBtn.style.display = 'flex';
    pauseBtn.style.display = 'none';
    timerDisplay.style.animation = '';
    timerDisplay.style.color = 'white';
    
    updateTimerDisplay();
}

// 更新計時器顯示
function updateTimerDisplay() {
    const timerDisplay = document.getElementById('timerDisplay');
    const minutes = Math.floor(currentTime / 60);
    const seconds = currentTime % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// 燈光控制設置
function setupLightingControls() {
    const colorPicker = document.getElementById('colorPicker');
    const lightPreview = document.getElementById('lightPreview');
    const blinkBtns = document.querySelectorAll('.blink-btn');
    const applyBtn = document.getElementById('applyLightingBtn');
    const turnOffBtn = document.getElementById('turnOffLightingBtn');
    
    // 顏色選擇器
    colorPicker.addEventListener('input', (e) => {
        const color = e.target.value;
        lightPreview.style.background = color;
        lightPreview.style.boxShadow = `0 0 50px ${color}`;
    });
    
    // 閃爍模式選擇
    blinkBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            blinkBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    
    // 套用燈光
    applyBtn.addEventListener('click', applyLighting);
    
    // 關閉燈光
    turnOffBtn.addEventListener('click', turnOffLighting);
}

// 套用燈光
function applyLighting() {
    const colorPicker = document.getElementById('colorPicker');
    const activeBlinkBtn = document.querySelector('.blink-btn.active');
    const lightPreview = document.getElementById('lightPreview');
    
    const color = colorPicker.value;
    const speed = activeBlinkBtn.dataset.speed;
    
    // 模擬發送到硬體
    console.log(`套用燈光: 顏色=${color}, 速度=${speed}`);
    
    // 視覺反饋
    lightPreview.style.animation = `blink-${speed} 2s infinite`;
    
    // 顯示成功訊息
    showNotification('燈光已套用', 'success');
}

// 關閉燈光
function turnOffLighting() {
    const lightPreview = document.getElementById('lightPreview');
    
    lightPreview.style.animation = '';
    lightPreview.style.background = '#ddd';
    lightPreview.style.boxShadow = 'none';
    
    showNotification('燈光已關閉', 'info');
}

// 日誌控制設置
function setupJournalControls() {
    const addJournalBtn = document.getElementById('addJournalBtn');
    const scanLabelBtn = document.getElementById('scanLabelBtn');
    const saveJournalBtn = document.getElementById('saveJournalBtn');
    const flavorTags = document.querySelectorAll('.flavor-tag');
    const ratingStars = document.querySelectorAll('.rating-stars i');
    const ratingValue = document.querySelector('.rating-value');
    
    // 新增日誌按鈕
    addJournalBtn.addEventListener('click', () => showPage('addJournal'));
    
    // 掃描酒標
    scanLabelBtn.addEventListener('click', openCamera);
    
    // 風味標籤選擇
    flavorTags.forEach(tag => {
        tag.addEventListener('click', () => {
            const flavor = tag.dataset.flavor;
            if (selectedFlavors.includes(flavor)) {
                selectedFlavors = selectedFlavors.filter(f => f !== flavor);
                tag.classList.remove('selected');
            } else {
                selectedFlavors.push(flavor);
                tag.classList.add('selected');
            }
        });
    });
    
    // 評分星星
    ratingStars.forEach(star => {
        star.addEventListener('click', () => {
            const rating = parseInt(star.dataset.rating);
            currentRating = rating;
            updateRatingDisplay();
        });
        
        star.addEventListener('mouseenter', () => {
            const rating = parseInt(star.dataset.rating);
            highlightStars(rating);
        });
        
        star.addEventListener('mouseleave', () => {
            highlightStars(currentRating);
        });
    });
    
    // 保存日誌
    saveJournalBtn.addEventListener('click', saveJournal);
}

// 更新評分顯示
function updateRatingDisplay() {
    const ratingStars = document.querySelectorAll('.rating-stars i');
    const ratingValue = document.querySelector('.rating-value');
    
    highlightStars(currentRating);
    ratingValue.textContent = currentRating.toFixed(1);
}

// 高亮星星
function highlightStars(rating) {
    const ratingStars = document.querySelectorAll('.rating-stars i');
    
    ratingStars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

// 打開相機
function openCamera() {
    const cameraModal = document.getElementById('cameraModal');
    cameraModal.classList.add('active');
    
    // 關閉相機
    document.getElementById('closeCameraBtn').addEventListener('click', () => {
        cameraModal.classList.remove('active');
    });
    
    // 拍照
    document.getElementById('captureBtn').addEventListener('click', () => {
        // 模擬酒標辨識
        setTimeout(() => {
            document.getElementById('wineName').value = 'Château Margaux 2015';
            document.getElementById('wineYear').value = '2015';
            document.getElementById('wineVineyard').value = 'Château Margaux';
            document.getElementById('wineType').value = 'red';
            
            cameraModal.classList.remove('active');
            showNotification('酒標辨識完成', 'success');
        }, 2000);
    });
}

// 保存日誌
function saveJournal() {
    const wineName = document.getElementById('wineName').value;
    const wineYear = document.getElementById('wineYear').value;
    const wineVineyard = document.getElementById('wineVineyard').value;
    const wineType = document.getElementById('wineType').value;
    const tastingNotes = document.getElementById('tastingNotes').value;
    
    if (!wineName || !wineYear || !wineVineyard || !wineType) {
        showNotification('請填寫完整資訊', 'error');
        return;
    }
    
    const journalEntry = {
        id: Date.now(),
        wineName,
        wineYear,
        wineVineyard,
        wineType,
        flavors: selectedFlavors,
        rating: currentRating,
        notes: tastingNotes,
        date: new Date().toISOString(),
        mood: selectedMood
    };
    
    journalEntries.push(journalEntry);
    saveData();
    
    // 更新酒櫃
    addWineBottle();
    
    // 檢查勳章
    checkBadges();
    
    // 重置表單
    resetJournalForm();
    
    showNotification('日誌已保存', 'success');
    showPage('journal');
}

// 重置日誌表單
function resetJournalForm() {
    document.getElementById('wineName').value = '';
    document.getElementById('wineYear').value = '';
    document.getElementById('wineVineyard').value = '';
    document.getElementById('wineType').value = '';
    document.getElementById('tastingNotes').value = '';
    
    selectedFlavors = [];
    currentRating = 0;
    
    document.querySelectorAll('.flavor-tag').forEach(tag => {
        tag.classList.remove('selected');
    });
    
    updateRatingDisplay();
}

// 渲染日誌列表
function renderJournalList() {
    const journalList = document.getElementById('journalList');
    
    if (journalEntries.length === 0) {
        journalList.innerHTML = `
            <div style="text-align: center; color: white; padding: 2rem;">
                <i class="fas fa-book-open" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>還沒有品飲記錄</p>
                <p>開始記錄您的第一筆品飲體驗吧！</p>
            </div>
        `;
        return;
    }
    
    journalList.innerHTML = journalEntries
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .map(entry => `
            <div class="journal-item">
                <div class="journal-header">
                    <div class="wine-info">
                        <h3>${entry.wineName}</h3>
                        <div class="wine-meta">${entry.wineYear} | ${entry.wineVineyard} | ${getWineTypeName(entry.wineType)}</div>
                    </div>
                    <div class="rating">
                        ${'★'.repeat(Math.floor(entry.rating))}${'☆'.repeat(5 - Math.floor(entry.rating))}
                        <span style="font-size: 0.8rem; color: #666;">${entry.rating.toFixed(1)}</span>
                    </div>
                </div>
                ${entry.flavors.length > 0 ? `
                    <div class="flavor-tags-display">
                        ${entry.flavors.map(flavor => `<span class="flavor-tag-display">${getFlavorName(flavor)}</span>`).join('')}
                    </div>
                ` : ''}
                ${entry.notes ? `<div class="journal-notes">${entry.notes}</div>` : ''}
            </div>
        `).join('');
}

// 獲取酒種名稱
function getWineTypeName(type) {
    const types = {
        'red': '紅酒',
        'white': '白酒',
        'rose': '粉紅酒',
        'sparkling': '氣泡酒',
        'dessert': '甜酒'
    };
    return types[type] || type;
}

// 獲取風味名稱
function getFlavorName(flavor) {
    const flavors = {
        'fruity': '水果香',
        'floral': '花香',
        'spicy': '香料',
        'earthy': '泥土香',
        'oaky': '橡木香',
        'vanilla': '香草',
        'chocolate': '巧克力',
        'tobacco': '菸草',
        'leather': '皮革',
        'mineral': '礦物'
    };
    return flavors[flavor] || flavor;
}

// 初始化勳章系統
function initializeBadges() {
    badges = [
        {
            id: 'first_aeration',
            name: '新手入門',
            description: '完成首次醒酒',
            icon: 'fas fa-star',
            unlocked: false
        },
        {
            id: 'journal_master',
            name: '品鑑家',
            description: '累積記錄10筆日誌',
            icon: 'fas fa-book',
            unlocked: false
        },
        {
            id: 'mood_tracker',
            name: '心情記錄者',
            description: '連續記錄心情7天',
            icon: 'fas fa-heart',
            unlocked: false
        },
        {
            id: 'lighting_expert',
            name: '氛圍大師',
            description: '使用所有燈光模式',
            icon: 'fas fa-lightbulb',
            unlocked: false
        },
        {
            id: 'wine_collector',
            name: '收藏家',
            description: '記錄5種不同酒種',
            icon: 'fas fa-wine-bottle',
            unlocked: false
        },
        {
            id: 'perfect_score',
            name: '完美評分',
            description: '給予5星評分',
            icon: 'fas fa-crown',
            unlocked: false
        }
    ];
}

// 渲染勳章
function renderBadges() {
    const badgesGrid = document.getElementById('badgesGrid');
    
    badgesGrid.innerHTML = badges.map(badge => `
        <div class="badge-item ${badge.unlocked ? '' : 'locked'}">
            <div class="badge-icon">
                <i class="${badge.icon}"></i>
            </div>
            <div class="badge-name">${badge.name}</div>
            <div class="badge-description">${badge.description}</div>
        </div>
    `).join('');
}

// 檢查勳章
function checkBadges() {
    // 新手入門勳章
    if (!badges.find(b => b.id === 'first_aeration').unlocked) {
        unlockBadge('first_aeration');
    }
    
    // 品鑑家勳章
    if (journalEntries.length >= 10 && !badges.find(b => b.id === 'journal_master').unlocked) {
        unlockBadge('journal_master');
    }
    
    // 收藏家勳章
    const uniqueWineTypes = new Set(journalEntries.map(entry => entry.wineType));
    if (uniqueWineTypes.size >= 5 && !badges.find(b => b.id === 'wine_collector').unlocked) {
        unlockBadge('wine_collector');
    }
    
    // 完美評分勳章
    const hasPerfectScore = journalEntries.some(entry => entry.rating === 5);
    if (hasPerfectScore && !badges.find(b => b.id === 'perfect_score').unlocked) {
        unlockBadge('perfect_score');
    }
}

// 解鎖勳章
function unlockBadge(badgeId) {
    const badge = badges.find(b => b.id === badgeId);
    if (badge && !badge.unlocked) {
        badge.unlocked = true;
        saveData();
        showNotification(`恭喜獲得「${badge.name}」勳章！`, 'success');
    }
}

// 設定控制
function setupSettingsControls() {
    const logoutBtn = document.getElementById('logoutBtn');
    
    logoutBtn.addEventListener('click', () => {
        if (confirm('確定要登出嗎？')) {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('userName');
            showPage('login');
        }
    });
}

// 更新酒櫃
function updateWineBottles() {
    const wineBottles = document.getElementById('wineBottles');
    const bottleCount = Math.min(journalEntries.length, 10); // 最多顯示10瓶
    
    wineBottles.innerHTML = '';
    
    for (let i = 0; i < bottleCount; i++) {
        const bottle = document.createElement('div');
        bottle.className = 'wine-bottle';
        bottle.style.animationDelay = `${i * 0.1}s`;
        wineBottles.appendChild(bottle);
    }
}

// 添加酒瓶
function addWineBottle() {
    updateWineBottles();
}

// 模擬藍牙連接
function simulateBluetoothConnection() {
    const bluetoothIcon = document.getElementById('bluetoothIcon');
    const bluetoothText = document.getElementById('bluetoothText');
    
    // 模擬連接過程
    setTimeout(() => {
        bluetoothConnected = true;
        bluetoothIcon.classList.add('connected');
        bluetoothText.textContent = '已連接';
        bluetoothText.style.color = '#4CAF50';
    }, 3000);
}

// 顯示通知
function showNotification(message, type = 'info') {
    // 創建通知元素
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // 顯示動畫
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // 自動隱藏
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 保存數據
function saveData() {
    localStorage.setItem('journalEntries', JSON.stringify(journalEntries));
    localStorage.setItem('badges', JSON.stringify(badges));
}

// 載入數據
function loadData() {
    const savedJournalEntries = localStorage.getItem('journalEntries');
    const savedBadges = localStorage.getItem('badges');
    
    if (savedJournalEntries) {
        journalEntries = JSON.parse(savedJournalEntries);
    }
    
    if (savedBadges) {
        badges = JSON.parse(savedBadges);
    }
}

// 添加 CSS 動畫
const style = document.createElement('style');
style.textContent = `
    @keyframes blink {
        0%, 50% { opacity: 1; }
        51%, 100% { opacity: 0.3; }
    }
    
    @keyframes blink-fast {
        0%, 15% { opacity: 1; transform: scale(1); }
        16%, 33% { opacity: 0.2; transform: scale(0.8); }
        34%, 50% { opacity: 1; transform: scale(1); }
        51%, 66% { opacity: 0.2; transform: scale(0.8); }
        67%, 83% { opacity: 1; transform: scale(1); }
        84%, 100% { opacity: 0.2; transform: scale(0.8); }
    }
    
    @keyframes blink-medium {
        0%, 25% { opacity: 1; transform: scale(1); }
        26%, 50% { opacity: 0.2; transform: scale(0.8); }
        51%, 75% { opacity: 1; transform: scale(1); }
        76%, 100% { opacity: 0.2; transform: scale(0.8); }
    }
    
    @keyframes blink-slow {
        0%, 40% { opacity: 1; transform: scale(1); }
        41%, 50% { opacity: 0.2; transform: scale(0.8); }
        51%, 90% { opacity: 1; transform: scale(1); }
        91%, 100% { opacity: 0.2; transform: scale(0.8); }
    }
`;
document.head.appendChild(style);
