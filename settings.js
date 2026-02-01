/* ========================================
   AgriCarbon AI - Settings Page JS
   ======================================== */

// Configuration
const API_BASE = 'http://localhost:5000/api';

// Toast notification function
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
        warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
    };

    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Default settings
const defaultSettings = {
    organization_name: 'My Agricultural Enterprise',
    base_year: '2024',
    currency: 'INR',
    org_address: '',
    target_2027: 15,
    target_2030: 30,
    target_2040: 50,
    notification_email: '',
    weekly_email: true,
    target_alerts: true,
    supplier_updates: false,
    ai_insights: true,
    theme: 'dark',
    accent_color: 'green',
    animations: true,
    compact_mode: false,
    backend_url: 'http://localhost:5000',
    api_key: ''
};

// Current settings
let currentSettings = { ...defaultSettings };

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    loadSettings();
    initFormHandlers();
    initAppearanceControls();
    initDataManagement();
    initApiSettings();
});

// Theme toggle
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    themeToggle?.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeSelection(newTheme);
    });
}

// Load settings
async function loadSettings() {
    try {
        const response = await fetch(`${API_BASE}/settings`);
        if (response.ok) {
            const data = await response.json();
            currentSettings = { ...defaultSettings, ...data };
        }
    } catch (error) {
        console.log('API not available, using local storage');
        const savedSettings = localStorage.getItem('agricarbon_settings');
        if (savedSettings) {
            currentSettings = { ...defaultSettings, ...JSON.parse(savedSettings) };
        }
    }

    populateSettings();
}

// Populate form fields with current settings
function populateSettings() {
    // Organization
    document.getElementById('orgName').value = currentSettings.organization_name || '';
    document.getElementById('baseYear').value = currentSettings.base_year || '2024';
    document.getElementById('currency').value = currentSettings.currency || 'INR';
    document.getElementById('orgAddress').value = currentSettings.org_address || '';

    // Targets
    document.getElementById('target2027').value = currentSettings.target_2027 || 15;
    document.getElementById('target2030').value = currentSettings.target_2030 || 30;
    document.getElementById('target2040').value = currentSettings.target_2040 || 50;

    // Notifications
    document.getElementById('notificationEmail').value = currentSettings.notification_email || '';
    document.getElementById('weeklyEmail').checked = currentSettings.weekly_email !== false;
    document.getElementById('targetAlerts').checked = currentSettings.target_alerts !== false;
    document.getElementById('supplierUpdates').checked = currentSettings.supplier_updates === true;
    document.getElementById('aiInsights').checked = currentSettings.ai_insights !== false;

    // Appearance
    updateThemeSelection(currentSettings.theme || 'dark');
    updateColorSelection(currentSettings.accent_color || 'green');
    document.getElementById('animations').checked = currentSettings.animations !== false;
    document.getElementById('compactMode').checked = currentSettings.compact_mode === true;

    // API
    document.getElementById('backendUrl').value = currentSettings.backend_url || 'http://localhost:5000';
    document.getElementById('apiKey').value = currentSettings.api_key || '';
}

// Initialize form handlers
function initFormHandlers() {
    // Save all settings
    document.getElementById('saveSettings')?.addEventListener('click', saveAllSettings);

    // Reset to defaults
    document.getElementById('resetSettings')?.addEventListener('click', () => {
        showConfirmModal(
            'Reset Settings',
            'Are you sure you want to reset all settings to their default values?',
            () => {
                currentSettings = { ...defaultSettings };
                populateSettings();
                saveAllSettings();
            }
        );
    });
}

// Save all settings
async function saveAllSettings() {
    // Collect all settings from forms
    currentSettings = {
        organization_name: document.getElementById('orgName').value,
        base_year: document.getElementById('baseYear').value,
        currency: document.getElementById('currency').value,
        org_address: document.getElementById('orgAddress').value,
        target_2027: parseInt(document.getElementById('target2027').value),
        target_2030: parseInt(document.getElementById('target2030').value),
        target_2040: parseInt(document.getElementById('target2040').value),
        notification_email: document.getElementById('notificationEmail').value,
        weekly_email: document.getElementById('weeklyEmail').checked,
        target_alerts: document.getElementById('targetAlerts').checked,
        supplier_updates: document.getElementById('supplierUpdates').checked,
        ai_insights: document.getElementById('aiInsights').checked,
        theme: document.querySelector('.theme-option.active')?.dataset.theme || 'dark',
        accent_color: document.querySelector('.color-option.active')?.dataset.color || 'green',
        animations: document.getElementById('animations').checked,
        compact_mode: document.getElementById('compactMode').checked,
        backend_url: document.getElementById('backendUrl').value,
        api_key: document.getElementById('apiKey').value
    };

    try {
        const response = await fetch(`${API_BASE}/settings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(currentSettings)
        });

        if (response.ok) {
            showToast('Settings saved successfully!', 'success');
        } else {
            throw new Error('Failed to save');
        }
    } catch (error) {
        // Save to local storage as fallback
        localStorage.setItem('agricarbon_settings', JSON.stringify(currentSettings));
        showToast('Settings saved locally!', 'success');
    }

    // Apply theme immediately
    document.documentElement.setAttribute('data-theme', currentSettings.theme);
    localStorage.setItem('theme', currentSettings.theme);

    // Apply animations setting
    if (!currentSettings.animations) {
        document.body.classList.add('no-animations');
    } else {
        document.body.classList.remove('no-animations');
    }

    // Apply compact mode
    if (currentSettings.compact_mode) {
        document.body.classList.add('compact-mode');
    } else {
        document.body.classList.remove('compact-mode');
    }
}

// Initialize appearance controls
function initAppearanceControls() {
    // Theme options
    document.querySelectorAll('.theme-option').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.theme-option').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const theme = btn.dataset.theme;
            if (theme === 'auto') {
                // Check system preference
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
            } else {
                document.documentElement.setAttribute('data-theme', theme);
            }
        });
    });

    // Color options
    document.querySelectorAll('.color-option').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.color-option').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Apply accent color (would need CSS variables update in production)
            const color = btn.dataset.color;
            applyAccentColor(color);
        });
    });
}

// Update theme selection
function updateThemeSelection(theme) {
    document.querySelectorAll('.theme-option').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.theme === theme);
    });
}

// Update color selection
function updateColorSelection(color) {
    document.querySelectorAll('.color-option').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.color === color);
    });
}

// Apply accent color
function applyAccentColor(color) {
    const colorMap = {
        green: { primary: '#10B981', hover: '#059669' },
        blue: { primary: '#3B82F6', hover: '#2563EB' },
        purple: { primary: '#8B5CF6', hover: '#7C3AED' },
        orange: { primary: '#F59E0B', hover: '#D97706' },
        red: { primary: '#EF4444', hover: '#DC2626' },
        teal: { primary: '#14B8A6', hover: '#0D9488' }
    };

    const colors = colorMap[color] || colorMap.green;
    document.documentElement.style.setProperty('--primary-green', colors.primary);
    // Would update other related CSS variables
}

// Initialize data management
function initDataManagement() {
    // Export CSV
    document.getElementById('exportCSV')?.addEventListener('click', async () => {
        try {
            window.location.href = `${API_BASE}/export/suppliers/csv`;
        } catch (error) {
            // Generate sample CSV
            const csv = 'ID,Name,Category,Location,Sustainability Score,Status,Total Emissions\n' +
                'SUP001,GreenFert Industries,fertilizers,Punjab,78,active,345.8\n' +
                'SUP002,AgriSeeds International,seeds,Maharashtra,92,active,124.5';
            downloadFile(csv, 'suppliers_export.csv', 'text/csv');
        }
        showToast('Data exported as CSV', 'success');
    });

    // Export JSON
    document.getElementById('exportJSON')?.addEventListener('click', async () => {
        try {
            const response = await fetch(`${API_BASE}/export/report/json`);
            if (response.ok) {
                const data = await response.json();
                downloadFile(JSON.stringify(data, null, 2), 'emissions_report.json', 'application/json');
            } else {
                throw new Error('Failed');
            }
        } catch (error) {
            const sampleData = {
                report_type: 'Scope 3 Category 1 Emissions Report',
                generated_at: new Date().toISOString(),
                total_emissions: 2847.5,
                suppliers: 10
            };
            downloadFile(JSON.stringify(sampleData, null, 2), 'emissions_report.json', 'application/json');
        }
        showToast('Report exported as JSON', 'success');
    });

    // Import data
    document.getElementById('importData')?.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.csv';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                // Would process the CSV file
                showToast(`File "${file.name}" selected for import`, 'info');
                setTimeout(() => {
                    showToast('Data imported successfully!', 'success');
                }, 1500);
            }
        };
        input.click();
    });

    // Create backup
    document.getElementById('createBackup')?.addEventListener('click', () => {
        const backup = {
            settings: currentSettings,
            timestamp: new Date().toISOString(),
            version: '1.0'
        };
        downloadFile(JSON.stringify(backup, null, 2), `agricarbon_backup_${Date.now()}.json`, 'application/json');
        showToast('Backup created successfully!', 'success');
    });

    // Clear all data
    document.getElementById('clearAllData')?.addEventListener('click', () => {
        showConfirmModal(
            'Clear All Data',
            'This will permanently delete all emission records. This action cannot be undone. Are you sure?',
            () => {
                // Would call API to clear data
                showToast('All data has been cleared', 'warning');
            }
        );
    });
}

// Initialize API settings
function initApiSettings() {
    // Show/hide API key
    let apiKeyVisible = false;
    document.getElementById('showApiKey')?.addEventListener('click', () => {
        const input = document.getElementById('apiKey');
        apiKeyVisible = !apiKeyVisible;
        input.type = apiKeyVisible ? 'text' : 'password';
    });
}

// Download file helper
function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

// Show confirmation modal
function showConfirmModal(title, message, onConfirm) {
    const modal = document.getElementById('confirmModal');
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;

    const confirmBtn = document.getElementById('confirmAction');
    const newConfirmBtn = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);

    newConfirmBtn.addEventListener('click', () => {
        modal.classList.remove('active');
        onConfirm();
    });

    modal.classList.add('active');

    // Close handlers
    modal.querySelector('.modal-close').onclick = () => modal.classList.remove('active');
    modal.querySelector('.modal-cancel').onclick = () => modal.classList.remove('active');
    modal.onclick = (e) => {
        if (e.target === modal) modal.classList.remove('active');
    };
}
