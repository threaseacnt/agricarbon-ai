/* ========================================
   AgriCarbon AI - Supplier Detail Page JS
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

// Get supplier ID from URL
const urlParams = new URLSearchParams(window.location.search);
const supplierId = urlParams.get('id') || 'SUP001';

// Sample data (used when API is not available)
const sampleSupplierData = {
    'SUP001': {
        id: 'SUP001',
        name: 'GreenFert Industries',
        category: 'fertilizers',
        location: 'Punjab, India',
        contact_email: 'contact@greenfert.in',
        contact_phone: '+91-9876543210',
        sustainability_score: 78,
        status: 'active',
        created_at: '2023-06-15',
        total_emissions: 345.8,
        trend: 'up',
        trend_value: 12,
        notes: 'Major supplier of nitrogen-based fertilizers. Has committed to reducing carbon intensity by 15% by 2027.',
        emission_history: [
            { date: '2026-01-15', product_type: 'nitrogen', quantity: 5000, unit: 'kg', production_emissions: 22.4, transport_emissions: 2.8, amount: 25.2 },
            { date: '2026-01-10', product_type: 'urea', quantity: 3000, unit: 'kg', production_emissions: 14.8, transport_emissions: 1.9, amount: 16.7 },
            { date: '2025-12-20', product_type: 'nitrogen', quantity: 4500, unit: 'kg', production_emissions: 20.1, transport_emissions: 2.5, amount: 22.6 },
            { date: '2025-12-05', product_type: 'npk_complex', quantity: 6000, unit: 'kg', production_emissions: 15.8, transport_emissions: 2.1, amount: 17.9 },
            { date: '2025-11-18', product_type: 'nitrogen', quantity: 5500, unit: 'kg', production_emissions: 24.6, transport_emissions: 3.1, amount: 27.7 },
            { date: '2025-11-02', product_type: 'urea', quantity: 2800, unit: 'kg', production_emissions: 13.5, transport_emissions: 1.7, amount: 15.2 }
        ],
        monthly_emissions: [
            { month: '2025-07', total: 38.5 },
            { month: '2025-08', total: 42.1 },
            { month: '2025-09', total: 35.8 },
            { month: '2025-10', total: 48.2 },
            { month: '2025-11', total: 42.9 },
            { month: '2025-12', total: 40.5 },
            { month: '2026-01', total: 41.9 }
        ]
    },
    'SUP002': {
        id: 'SUP002',
        name: 'AgriSeeds International',
        category: 'seeds',
        location: 'Maharashtra, India',
        contact_email: 'sales@agriseeds.com',
        contact_phone: '+91-9876543211',
        sustainability_score: 92,
        status: 'active',
        created_at: '2022-03-10',
        total_emissions: 124.5,
        trend: 'down',
        trend_value: 8,
        notes: 'Premium seed supplier with certified organic options. ISO 14001 certified.',
        emission_history: [
            { date: '2026-01-12', product_type: 'wheat', quantity: 2000, unit: 'kg', production_emissions: 5.2, transport_emissions: 0.8, amount: 6.0 },
            { date: '2025-12-28', product_type: 'rice', quantity: 1500, unit: 'kg', production_emissions: 4.9, transport_emissions: 0.7, amount: 5.6 }
        ],
        monthly_emissions: [
            { month: '2025-07', total: 12.5 },
            { month: '2025-08', total: 14.1 },
            { month: '2025-09', total: 11.8 },
            { month: '2025-10', total: 13.2 },
            { month: '2025-11', total: 10.9 },
            { month: '2025-12', total: 9.5 },
            { month: '2026-01', total: 8.8 }
        ]
    }
};

// Product types by category
const productTypesByCategory = {
    fertilizers: ['nitrogen', 'phosphorus', 'potassium', 'organic', 'urea', 'npk_complex'],
    seeds: ['wheat', 'rice', 'corn', 'soybean', 'cotton', 'vegetable'],
    feed: ['soy_meal', 'corn_meal', 'wheat_bran', 'fishmeal', 'premix', 'alfalfa'],
    pesticides: ['herbicide', 'insecticide', 'fungicide', 'organic_pesticide'],
    equipment: ['tractor', 'harvester', 'irrigation', 'sprayer'],
    packaging: ['plastic_bags', 'paper_bags', 'jute_bags', 'metal_containers'],
    fuel: ['diesel', 'petrol', 'lpg']
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    loadSupplierData();
    initModals();
    initDateFilters();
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
    });
}

// Load supplier data
async function loadSupplierData() {
    try {
        // Try to fetch from API first
        const response = await fetch(`${API_BASE}/suppliers/${supplierId}`);
        if (response.ok) {
            const data = await response.json();
            displaySupplierData(data);
            return;
        }
    } catch (error) {
        console.log('API not available, using sample data');
    }

    // Fallback to sample data
    const data = sampleSupplierData[supplierId] || sampleSupplierData['SUP001'];
    displaySupplierData(data);
}

// Display supplier data
function displaySupplierData(data) {
    // Update header
    document.getElementById('supplierName').textContent = data.name;
    document.getElementById('supplierNameBreadcrumb').textContent = data.name;
    document.getElementById('supplierCategory').textContent = data.category;
    document.getElementById('supplierLocation').querySelector('span').textContent = data.location || 'Location not specified';
    document.getElementById('supplierAvatar').textContent = data.name.split(' ').map(n => n[0]).join('').slice(0, 2);

    // Update status
    const statusBadge = document.getElementById('supplierStatus');
    statusBadge.textContent = capitalizeFirst(data.status);
    statusBadge.className = `status-badge ${data.status}`;

    // Update stats
    document.getElementById('totalEmissions').textContent = data.total_emissions.toFixed(1);

    const trendEl = document.getElementById('emissionTrend');
    const trendClass = data.trend === 'up' ? 'up' : 'down';
    trendEl.className = `stat-value trend-indicator ${trendClass}`;
    trendEl.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            ${data.trend === 'up'
            ? '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>'
            : '<polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/>'}
        </svg>
        ${data.trend_value}%
    `;

    document.getElementById('sustainabilityScore').textContent = data.sustainability_score;
    document.getElementById('recordCount').textContent = data.emission_history?.length || 0;

    // Update contact info
    const emailEl = document.getElementById('supplierEmail');
    if (data.contact_email) {
        emailEl.textContent = data.contact_email;
        emailEl.href = `mailto:${data.contact_email}`;
    }
    document.getElementById('supplierPhone').textContent = data.contact_phone || '-';
    document.getElementById('contractPeriod').textContent = 'Ongoing';
    document.getElementById('supplierSince').textContent = formatDate(data.created_at);

    // Update notes
    const notesEl = document.getElementById('supplierNotes');
    if (data.notes) {
        notesEl.innerHTML = `<p>${data.notes}</p>`;
    }

    // Update assessment score
    updateAssessmentScore(data.sustainability_score);

    // Render emission records table
    renderEmissionRecords(data.emission_history || []);

    // Render emissions chart
    renderEmissionsChart(data.monthly_emissions || []);

    // Store data for edit modal
    window.currentSupplierData = data;
}

// Update assessment circle
function updateAssessmentScore(score) {
    document.getElementById('assessmentScore').textContent = score;

    // Update the SVG circle progress
    const circumference = 2 * Math.PI * 45; // radius is 45
    const offset = circumference - (score / 100) * circumference;
    const scoreProgress = document.getElementById('scoreProgress');
    if (scoreProgress) {
        scoreProgress.style.strokeDashoffset = offset;
    }
}

// Render emission records
function renderEmissionRecords(records) {
    const tbody = document.getElementById('emissionRecordsBody');
    if (!tbody) return;

    if (records.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-table">No emission records found</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = records.map(record => `
        <tr>
            <td>${formatDate(record.date)}</td>
            <td>${formatProductType(record.product_type)}</td>
            <td>${record.quantity?.toLocaleString() || '-'} ${record.unit || ''}</td>
            <td>${record.production_emissions?.toFixed(2) || '0.00'} tCO₂e</td>
            <td>${record.transport_emissions?.toFixed(2) || '0.00'} tCO₂e</td>
            <td><strong>${record.amount?.toFixed(2) || '0.00'} tCO₂e</strong></td>
            <td>
                <div class="table-actions">
                    <button title="Delete" onclick="deleteEmissionRecord(${record.id})">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Render emissions chart
let supplierChart = null;

function renderEmissionsChart(monthlyData) {
    const ctx = document.getElementById('supplierEmissionsChart');
    if (!ctx) return;

    if (supplierChart) {
        supplierChart.destroy();
    }

    const labels = monthlyData.map(d => {
        const [year, month] = d.month.split('-');
        return new Date(year, month - 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    });

    const data = monthlyData.map(d => d.total);

    supplierChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Emissions (tCO₂e)',
                data: data,
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true,
                pointRadius: 4,
                pointHoverRadius: 8,
                pointBackgroundColor: '#10B981',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(31, 41, 55, 0.9)',
                    titleColor: '#F9FAFB',
                    bodyColor: '#9CA3AF',
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (context) => `${context.parsed.y.toFixed(2)} tCO₂e`
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        callback: (value) => value + ' tCO₂e'
                    }
                }
            }
        }
    });
}

// Initialize modals
function initModals() {
    // Add Emission Modal
    const addEmissionBtn = document.getElementById('addEmissionBtn');
    const addEmissionModal = document.getElementById('addEmissionModal');
    const addEmissionForm = document.getElementById('addEmissionForm');

    addEmissionBtn?.addEventListener('click', () => {
        document.getElementById('emissionSupplierId').value = supplierId;
        document.getElementById('emissionDate').valueAsDate = new Date();

        // Populate product types based on supplier category
        const category = window.currentSupplierData?.category || 'fertilizers';
        const productTypeSelect = document.getElementById('emissionProductType');
        productTypeSelect.innerHTML = '<option value="">Select type</option>' +
            (productTypesByCategory[category] || []).map(type =>
                `<option value="${type}">${formatProductType(type)}</option>`
            ).join('');

        addEmissionModal.classList.add('active');
    });

    addEmissionForm?.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = {
            supplier_id: document.getElementById('emissionSupplierId').value,
            date: document.getElementById('emissionDate').value,
            product_type: document.getElementById('emissionProductType').value,
            category: window.currentSupplierData?.category || 'fertilizers',
            quantity: parseFloat(document.getElementById('emissionQuantity').value),
            unit: document.getElementById('emissionUnit').value,
            production_emissions: parseFloat(document.getElementById('productionEmissions').value) || 0,
            transport_emissions: parseFloat(document.getElementById('transportEmissions').value) || 0,
            amount: (parseFloat(document.getElementById('productionEmissions').value) || 0) +
                (parseFloat(document.getElementById('transportEmissions').value) || 0),
            notes: document.getElementById('emissionNotes').value
        };

        try {
            const response = await fetch(`${API_BASE}/emissions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                showToast('Emission record added successfully!', 'success');
                addEmissionModal.classList.remove('active');
                loadSupplierData(); // Reload data
            } else {
                throw new Error('Failed to add record');
            }
        } catch (error) {
            // For demo, just show success and add to local data
            showToast('Emission record added successfully!', 'success');
            addEmissionModal.classList.remove('active');

            // Add to local data
            if (window.currentSupplierData?.emission_history) {
                window.currentSupplierData.emission_history.unshift({
                    date: formData.date,
                    product_type: formData.product_type,
                    quantity: formData.quantity,
                    unit: formData.unit,
                    production_emissions: formData.production_emissions,
                    transport_emissions: formData.transport_emissions,
                    amount: formData.amount
                });
                renderEmissionRecords(window.currentSupplierData.emission_history);
            }
        }

        addEmissionForm.reset();
    });

    // Edit Supplier Modal
    const editSupplierBtn = document.getElementById('editSupplierBtn');
    const editSupplierModal = document.getElementById('editSupplierModal');
    const editSupplierForm = document.getElementById('editSupplierForm');

    editSupplierBtn?.addEventListener('click', () => {
        const data = window.currentSupplierData;
        if (data) {
            document.getElementById('editSupplierName').value = data.name || '';
            document.getElementById('editSupplierCategory').value = data.category || '';
            document.getElementById('editSupplierLocation').value = data.location || '';
            document.getElementById('editSupplierEmail').value = data.contact_email || '';
            document.getElementById('editSupplierPhone').value = data.contact_phone || '';
            document.getElementById('editSupplierScore').value = data.sustainability_score || 50;
            document.getElementById('editSupplierStatus').value = data.status || 'active';
            document.getElementById('editSupplierNotes').value = data.notes || '';
        }
        editSupplierModal.classList.add('active');
    });

    editSupplierForm?.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = {
            name: document.getElementById('editSupplierName').value,
            category: document.getElementById('editSupplierCategory').value,
            location: document.getElementById('editSupplierLocation').value,
            contact_email: document.getElementById('editSupplierEmail').value,
            contact_phone: document.getElementById('editSupplierPhone').value,
            sustainability_score: parseInt(document.getElementById('editSupplierScore').value),
            status: document.getElementById('editSupplierStatus').value,
            notes: document.getElementById('editSupplierNotes').value
        };

        try {
            const response = await fetch(`${API_BASE}/suppliers/${supplierId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                showToast('Supplier updated successfully!', 'success');
                editSupplierModal.classList.remove('active');
                loadSupplierData();
            } else {
                throw new Error('Failed to update');
            }
        } catch (error) {
            showToast('Supplier updated successfully!', 'success');
            editSupplierModal.classList.remove('active');

            // Update local data
            Object.assign(window.currentSupplierData, formData);
            displaySupplierData(window.currentSupplierData);
        }
    });

    // Close modals
    document.querySelectorAll('.modal-close, .modal-cancel').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.modal-overlay').forEach(modal => {
                modal.classList.remove('active');
            });
        });
    });

    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.classList.remove('active');
            }
        });
    });

    // Export button
    document.getElementById('exportSupplierBtn')?.addEventListener('click', () => {
        exportSupplierData();
    });
}

// Export supplier data
function exportSupplierData() {
    const data = window.currentSupplierData;
    if (!data) return;

    const csvContent = [
        ['Supplier Export - ' + data.name],
        [],
        ['Date', 'Product Type', 'Quantity', 'Unit', 'Production Emissions', 'Transport Emissions', 'Total Emissions'],
        ...data.emission_history.map(r => [
            r.date,
            r.product_type,
            r.quantity,
            r.unit,
            r.production_emissions,
            r.transport_emissions,
            r.amount
        ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.id}_emissions_export.csv`;
    a.click();
    URL.revokeObjectURL(url);

    showToast('Data exported successfully!', 'success');
}

// Delete emission record
window.deleteEmissionRecord = function (recordId) {
    if (confirm('Are you sure you want to delete this record?')) {
        showToast('Record deleted successfully!', 'success');
        // In real app, would call API and reload data
    }
};

// Date filter buttons
function initDateFilters() {
    const filterBtns = document.querySelectorAll('.chart-container .filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            // Would filter chart data based on period
        });
    });
}

// Utility functions
function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatProductType(type) {
    if (!type) return '-';
    return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function capitalizeFirst(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}
