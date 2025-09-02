const DEFAULT_SETTINGS = {
    lineColor: '#ff6b35',
    lineThickness: 2,
    lineOpacity: 100,
    glowEffect: true,
    glowIntensity: 3,
    animationSpeed: 100,
    stepSize: 25,
    initialPosition: 'top-third',
    toggleKey: 'Shift+KeyR',
    upKey: 'ArrowUp',
    downKey: 'ArrowDown'
};

let currentSettings = { ...DEFAULT_SETTINGS };

function updateValueDisplays() {
    document.getElementById('thicknessValue').textContent = currentSettings.lineThickness + 'px';
    document.getElementById('opacityValue').textContent = currentSettings.lineOpacity + '%';
    document.getElementById('glowValue').textContent = currentSettings.glowIntensity + 'px';
    document.getElementById('speedValue').textContent = (currentSettings.animationSpeed / 1000).toFixed(1) + 's';
    document.getElementById('stepValue').textContent = currentSettings.stepSize + 'px';
    
    const glowContainer = document.getElementById('glowIntensityContainer');
    glowContainer.style.display = currentSettings.glowEffect ? 'flex' : 'none';
}

function updatePreview() {
    const previewLine = document.getElementById('preview-line');
    const opacity = currentSettings.lineOpacity / 100;
    const color = hexToRgb(currentSettings.lineColor);
    
    previewLine.style.height = currentSettings.lineThickness + 'px';
    previewLine.style.backgroundColor = `rgba(${color.r}, ${color.g}, ${color.b}, ${opacity})`;
    previewLine.style.transition = `all ${currentSettings.animationSpeed / 1000}s ease-out`;
    
    if (currentSettings.glowEffect) {
        previewLine.style.boxShadow = `0 0 ${currentSettings.glowIntensity}px rgba(${color.r}, ${color.g}, ${color.b}, ${opacity * 0.8})`;
    } else {
        previewLine.style.boxShadow = 'none';
    }
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 255, g: 107, b: 53 };
}

function loadFormValues() {
    Object.keys(currentSettings).forEach(key => {
        const element = document.getElementById(key);
        if (element) {
            if (element.type === 'checkbox') {
                element.checked = currentSettings[key];
            } else {
                element.value = currentSettings[key];
            }
        }
    });
    updateValueDisplays();
    updatePreview();
}

function loadSettings() {
    chrome.storage.sync.get(DEFAULT_SETTINGS, (items) => {
        currentSettings = { ...items };
        loadFormValues();
    });
}

function saveSettings() {
    const form = document.getElementById('settings-form');
    const formData = new FormData(form);
    
    Object.keys(DEFAULT_SETTINGS).forEach(key => {
        const element = document.getElementById(key);
        if (element) {
            if (element.type === 'checkbox') {
                currentSettings[key] = element.checked;
            } else if (element.type === 'range') {
                currentSettings[key] = parseInt(element.value);
            } else {
                currentSettings[key] = element.value;
            }
        }
    });
    
    chrome.storage.sync.set(currentSettings, () => {
        showStatus('Settings saved successfully!', 'success');
    });
}

function resetToDefaults() {
    currentSettings = { ...DEFAULT_SETTINGS };
    loadFormValues();
    chrome.storage.sync.set(currentSettings, () => {
        showStatus('Settings reset to defaults', 'success');
    });
}

function showStatus(message, type) {
    const status = document.getElementById('status');
    status.textContent = message;
    status.className = `status ${type}`;
    status.classList.remove('hidden');
    
    setTimeout(() => {
        status.classList.add('hidden');
    }, 3000);
}

function setupEventListeners() {
    const rangeInputs = ['lineThickness', 'lineOpacity', 'glowIntensity', 'animationSpeed', 'stepSize'];
    rangeInputs.forEach(id => {
        document.getElementById(id).addEventListener('input', (e) => {
            currentSettings[id] = parseInt(e.target.value);
            updateValueDisplays();
            updatePreview();
        });
    });
    
    document.getElementById('lineColor').addEventListener('input', (e) => {
        currentSettings.lineColor = e.target.value;
        updatePreview();
    });
    
    document.getElementById('glowEffect').addEventListener('change', (e) => {
        currentSettings.glowEffect = e.target.checked;
        updateValueDisplays();
        updatePreview();
    });
    
    document.getElementById('saveBtn').addEventListener('click', saveSettings);
    document.getElementById('resetBtn').addEventListener('click', () => {
        if (confirm('Reset all settings to defaults? This cannot be undone.')) {
            resetToDefaults();
        }
    });
    
    const selectInputs = ['initialPosition', 'toggleKey', 'upKey', 'downKey'];
    selectInputs.forEach(id => {
        document.getElementById(id).addEventListener('change', (e) => {
            currentSettings[id] = e.target.value;
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    setupEventListeners();
});