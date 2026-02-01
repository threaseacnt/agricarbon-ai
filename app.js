/* ========================================
   AgriCarbon AI - JavaScript Application
   Scope 3 Category 1 Emissions Platform
   ======================================== */

// ============================================
// SAMPLE DATA - Agricultural Emissions
// ============================================

const emissionsData = {
    suppliers: [
        {
            id: 'SUP001',
            name: 'GreenFert Industries',
            category: 'fertilizers',
            emissions: 345.8,
            trend: 'up',
            trendValue: 12,
            sustainabilityScore: 78,
            status: 'active',
            location: 'Punjab, India'
        },
        {
            id: 'SUP002',
            name: 'AgriSeeds International',
            category: 'seeds',
            emissions: 124.5,
            trend: 'down',
            trendValue: 8,
            sustainabilityScore: 92,
            status: 'active',
            location: 'Maharashtra, India'
        },
        {
            id: 'SUP003',
            name: 'CropGuard Solutions',
            category: 'pesticides',
            emissions: 189.2,
            trend: 'down',
            trendValue: 15,
            sustainabilityScore: 65,
            status: 'active',
            location: 'Gujarat, India'
        },
        {
            id: 'SUP004',
            name: 'FeedMaster Nutrition',
            category: 'feed',
            emissions: 456.7,
            trend: 'up',
            trendValue: 5,
            sustainabilityScore: 71,
            status: 'active',
            location: 'Haryana, India'
        },
        {
            id: 'SUP005',
            name: 'AgriEquip Machinery',
            category: 'equipment',
            emissions: 287.3,
            trend: 'down',
            trendValue: 22,
            sustainabilityScore: 85,
            status: 'pending',
            location: 'Tamil Nadu, India'
        },
        {
            id: 'SUP006',
            name: 'NitroMax Fertilizers',
            category: 'fertilizers',
            emissions: 512.4,
            trend: 'up',
            trendValue: 18,
            sustainabilityScore: 45,
            status: 'active',
            location: 'Uttar Pradesh, India'
        },
        {
            id: 'SUP007',
            name: 'OrganiFeed Co.',
            category: 'feed',
            emissions: 156.8,
            trend: 'down',
            trendValue: 32,
            sustainabilityScore: 94,
            status: 'active',
            location: 'Karnataka, India'
        },
        {
            id: 'SUP008',
            name: 'BioSeed Tech',
            category: 'seeds',
            emissions: 98.6,
            trend: 'down',
            trendValue: 11,
            sustainabilityScore: 88,
            status: 'inactive',
            location: 'Rajasthan, India'
        }
    ],

    monthlyEmissions: [
        { month: 'Jan', actual: 425, predicted: 420, target: 400 },
        { month: 'Feb', actual: 398, predicted: 405, target: 395 },
        { month: 'Mar', actual: 445, predicted: 430, target: 390 },
        { month: 'Apr', actual: 382, predicted: 385, target: 385 },
        { month: 'May', actual: 356, predicted: 360, target: 380 },
        { month: 'Jun', actual: 410, predicted: 400, target: 375 },
        { month: 'Jul', actual: 378, predicted: 375, target: 370 },
        { month: 'Aug', actual: 345, predicted: 350, target: 365 },
        { month: 'Sep', actual: 320, predicted: 330, target: 360 },
        { month: 'Oct', actual: 295, predicted: 310, target: 355 },
        { month: 'Nov', actual: 280, predicted: 290, target: 350 },
        { month: 'Dec', actual: 265, predicted: 275, target: 345 }
    ],

    categoryBreakdown: [
        { category: 'Fertilizers', value: 1245, color: '#10B981' },
        { category: 'Animal Feed', value: 687, color: '#3B82F6' },
        { category: 'Seeds', value: 412, color: '#8B5CF6' },
        { category: 'Pesticides', value: 298, color: '#F59E0B' },
        { category: 'Equipment', value: 205, color: '#EF4444' }
    ],

    emissionFactors: {
        fertilizers: {
            nitrogen: 4.8,
            phosphorus: 1.2,
            potassium: 0.8,
            organic: 0.3,
            urea: 5.2
        },
        feed: {
            soyMeal: 0.89,
            cornMeal: 0.45,
            wheatBran: 0.32,
            fishmeal: 2.1,
            premix: 1.5
        },
        seeds: {
            wheat: 0.28,
            rice: 0.35,
            corn: 0.42,
            soybean: 0.38,
            cotton: 0.55
        },
        pesticides: {
            herbicide: 23.1,
            insecticide: 18.7,
            fungicide: 15.2,
            organic: 2.8
        },
        equipment: {
            tractor: 450,
            harvester: 680,
            irrigation: 120,
            sprayer: 45
        },
        packaging: {
            plastic: 3.1,
            paper: 0.9,
            jute: 0.4,
            metal: 2.8
        },
        fuel: {
            diesel: 2.68,
            petrol: 2.31,
            lpg: 1.51
        }
    },

    transportFactors: {
        truck: 0.089,
        rail: 0.028,
        ship: 0.016,
        air: 0.602
    }
};

// Product type mappings
const productTypes = {
    fertilizers: [
        { value: 'nitrogen', label: 'Nitrogen Fertilizer' },
        { value: 'phosphorus', label: 'Phosphorus Fertilizer' },
        { value: 'potassium', label: 'Potassium Fertilizer' },
        { value: 'organic', label: 'Organic Fertilizer' },
        { value: 'urea', label: 'Urea' }
    ],
    feed: [
        { value: 'soyMeal', label: 'Soy Meal' },
        { value: 'cornMeal', label: 'Corn Meal' },
        { value: 'wheatBran', label: 'Wheat Bran' },
        { value: 'fishmeal', label: 'Fish Meal' },
        { value: 'premix', label: 'Vitamin Premix' }
    ],
    seeds: [
        { value: 'wheat', label: 'Wheat Seeds' },
        { value: 'rice', label: 'Rice Seeds' },
        { value: 'corn', label: 'Corn Seeds' },
        { value: 'soybean', label: 'Soybean Seeds' },
        { value: 'cotton', label: 'Cotton Seeds' }
    ],
    pesticides: [
        { value: 'herbicide', label: 'Herbicide' },
        { value: 'insecticide', label: 'Insecticide' },
        { value: 'fungicide', label: 'Fungicide' },
        { value: 'organic', label: 'Organic Pesticide' }
    ],
    equipment: [
        { value: 'tractor', label: 'Tractor' },
        { value: 'harvester', label: 'Harvester' },
        { value: 'irrigation', label: 'Irrigation System' },
        { value: 'sprayer', label: 'Sprayer' }
    ],
    packaging: [
        { value: 'plastic', label: 'Plastic Packaging' },
        { value: 'paper', label: 'Paper Packaging' },
        { value: 'jute', label: 'Jute Bags' },
        { value: 'metal', label: 'Metal Containers' }
    ],
    fuel: [
        { value: 'diesel', label: 'Diesel' },
        { value: 'petrol', label: 'Petrol/Gasoline' },
        { value: 'lpg', label: 'LPG' }
    ]
};

// AI Chat responses - Enhanced with more intelligence
const aiResponses = {
    greetings: [
        "Hello! I'm your AgriCarbon AI assistant. You're currently tracking 2,847 tCO₂e across 156 suppliers with a 23% reduction from last year. How can I help you today?",
        "Hi there! Great to see you. Quick update: Your emissions are trending downward, and you're on track to meet 2027 targets. What would you like to explore?",
        "Greetings! Your carbon footprint currently stands at 2,847 tCO₂e. I have some insights ready for you - what area interests you most?"
    ],
    fertilizers: [
        "**Fertilizer Emissions Analysis**\n\nFertilizers account for 43.7% of your Scope 3 Category 1 emissions (1,245 tCO₂e).\n\n**Emission Factors:**\n• Urea: 5.2 kgCO₂e/kg (highest)\n• Nitrogen: 4.8 kgCO₂e/kg\n• Phosphorus: 1.2 kgCO₂e/kg\n• Organic: 0.3 kgCO₂e/kg (94% lower!)\n\n**Recommendations:**\n1. Phase transition to organic where feasible\n2. Optimize application rates with precision agriculture\n3. Engage with NitroMax on reduction targets",
        "I've analyzed your fertilizer suppliers:\n\n**High Emitters:**\n• NitroMax Fertilizers: 512.4 tCO₂e (Score: 45)\n• GreenFert Industries: 345.8 tCO₂e (Score: 78)\n\n**Reduction Potential:**\n• Replacing NitroMax could save ~200 tCO₂e/year\n• Switching to organic could reduce fertilizer emissions by 40%\n\nWould you like me to identify alternative suppliers?"
    ],
    reduction: [
        "**Top Emission Reduction Strategies**\n\nBased on my analysis, here are your highest-impact opportunities:\n\n**1. Fertilizer Optimization** (-320 tCO₂e/year)\n   • Switch to slow-release/organic options\n   • Implement precision agriculture\n\n**2. Transport Consolidation** (-142 tCO₂e/year)\n   • Batch deliveries weekly\n   • Use rail for >500km distances\n\n**3. Supplier Engagement** (-89 tCO₂e/year)\n   • Set reduction targets in contracts\n   • Prefer ISO 14001 certified suppliers\n\n**Total Potential: 551 tCO₂e (19.4% reduction)**",
        "**Quick Win Opportunities**\n\n1. **Replace high-emitting suppliers** - NitroMax has the lowest sustainability score (45). Switching could save 200+ tCO₂e.\n\n2. **Optimize delivery routes** - Current transport emissions are 15% of total. Consolidating could cut this in half.\n\n3. **Seasonal pre-positioning** - Store inputs before peak seasons to avoid rush deliveries.\n\nShall I create a detailed roadmap for any of these?"
    ],
    suppliers: [
        "**Supplier Portfolio Analysis**\n\nYou have **8 suppliers** with total emissions of **2,171 tCO₂e**.\n\n**Performance Tiers:**\n🟢 Excellent (80+): 2 suppliers (25%)\n🟡 Good (60-79): 4 suppliers (50%)\n🔴 Needs Work (<60): 2 suppliers (25%)\n\n**Top Performers:**\n• OrganiFeed Co. - Score: 94\n• AgriSeeds International - Score: 92\n\n**Focus Areas:**\n• NitroMax Fertilizers (45) - Major improvement needed\n• CropGuard Solutions (65) - Moderate improvement\n\nClick on any supplier in the table to see detailed profiles.",
        "**Supplier Emissions by Category:**\n\n📊 **Fertilizers** (2 suppliers)\n   • 858.2 tCO₂e total\n   • Avg score: 61.5\n\n📊 **Animal Feed** (2 suppliers)\n   • 613.5 tCO₂e total\n   • Avg score: 82.5\n\n📊 **Seeds** (2 suppliers)\n   • 223.1 tCO₂e total\n   • Avg score: 90\n\n📊 **Pesticides** (1 supplier)\n   • 189.2 tCO₂e total\n   • Score: 65\n\n📊 **Equipment** (1 supplier)\n   • 287.3 tCO₂e total\n   • Score: 85"
    ],
    trends: [
        "**Emissions Trend Analysis**\n\n📈 **Year-over-Year Performance**\n   Current: 2,847 tCO₂e\n   Last Year: 3,697 tCO₂e\n   **Change: -23% ✓**\n\n**Key Drivers:**\n• Fertilizer efficiency: -15%\n• Transport optimization: -5%\n• Supplier improvements: -3%\n\n**Seasonal Patterns:**\n• Peak: Mar-Apr (planting) & Sep-Oct (harvest)\n• Low: Dec-Feb (off-season)\n\n**Forecast:** On track to meet 2027 target (-15% from baseline)",
        "**Monthly Analysis - 2025/2026**\n\nI've detected some interesting patterns:\n\n✅ **Wins:**\n• October hit all-time low (265 tCO₂e)\n• 4 consecutive months of decline\n• Beating predicted emissions by 5%\n\n⚠️ **Watch Areas:**\n• March spike (+23% vs February)\n• Q2 transport emissions higher than expected\n\n**My Recommendation:**\nPre-order fertilizers in February to avoid March price and emission spikes."
    ],
    transport: [
        "**Transport Emissions Guide**\n\nTransport contributes ~15% of your Scope 3 emissions.\n\n**Emission Factors by Mode:**\n• ✈️ Air: 0.602 kgCO₂e/tonne-km (avoid!)\n• 🚛 Truck: 0.089 kgCO₂e/tonne-km\n• 🚂 Rail: 0.028 kgCO₂e/tonne-km (68% less)\n• 🚢 Ship: 0.016 kgCO₂e/tonne-km (82% less)\n\n**Optimization Strategies:**\n1. Use rail for distances >500km\n2. Consolidate shipments weekly\n3. Source locally when possible\n\n**Example:** 100 tonnes over 500km:\n   Truck: 4.45 tCO₂e\n   Rail: 1.40 tCO₂e (69% savings!)"
    ],
    calculator: [
        "**How to Use the Carbon Calculator**\n\n1️⃣ Select product category (fertilizers, seeds, etc.)\n2️⃣ Choose specific product type\n3️⃣ Enter quantity and unit\n4️⃣ Add transport distance and mode\n5️⃣ Click Calculate!\n\n**What You Get:**\n• Production emissions\n• Transport emissions\n• Total carbon footprint\n• Equivalents (driving km, trees needed)\n\n**Pro Tip:** Compare different transport modes to see potential savings. Rail typically saves 60-70% vs trucks!"
    ],
    reports: [
        "**Available Reports**\n\n📄 **Annual Emissions Report**\n   Complete yearly summary with YoY comparison\n\n📊 **Supplier Carbon Report**\n   Detailed supplier performance analysis\n\n📋 **GHG Protocol Report**\n   Standards-compliant for auditors\n\n📈 **Custom Reports**\n   Build your own with selected metrics\n\n**Export Options:** PDF, CSV, Excel\n\nGo to Reports section or use Settings → Data Management to export your data."
    ],
    targets: [
        "**Your Emission Targets**\n\n**Baseline (2024):** 3,697 tCO₂e\n\n📅 **2027 Target:** 3,142 tCO₂e (-15%)\n   Status: ✅ Ahead of schedule\n   Current: 2,847 tCO₂e (-23%)\n\n📅 **2030 Target:** 2,588 tCO₂e (-30%)\n   Status: 🎯 On track\n\n📅 **2040 Target:** 1,849 tCO₂e (-50%)\n   Status: 📊 Projected to meet\n\nAt current rate, you'll achieve 2030 targets by 2028!"
    ],
    help: [
        "**What I Can Help With**\n\n📊 **Data Analysis**\n   \"What are my top emissions sources?\"\n   \"Show me supplier breakdown\"\n\n🎯 **Reduction Strategies**\n   \"How can I reduce emissions?\"\n   \"What are quick wins?\"\n\n🧮 **Calculations**\n   \"Calculate fertilizer emissions\"\n   \"Compare transport modes\"\n\n📈 **Trends & Forecasts**\n   \"Am I on track for targets?\"\n   \"Show emission trends\"\n\n📋 **Reports**\n   \"How do I export data?\"\n   \"Generate a report\"\n\nJust ask naturally - I understand context!"
    ],
    default: [
        "I understand you're asking about emissions management. Here's a quick summary of your data:\n\n**Total Emissions:** 2,847 tCO₂e\n**Top Category:** Fertilizers (44%)\n**Best Supplier:** OrganiFeed Co. (94)\n**YoY Change:** -23%\n\nTry asking about:\n• Reduction strategies\n• Supplier analysis\n• Trends and forecasts\n• Calculating emissions\n• Generating reports",
        "I'm here to help with your Scope 3 emissions. Based on your current data, your biggest opportunity is fertilizer optimization - it could reduce emissions by 15% alone.\n\nWhat would you like to explore?\n• 'How can I reduce fertilizer emissions?'\n• 'Show me supplier performance'\n• 'What are my emission trends?'"
    ]
};

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavigation();
    initCharts();
    initSupplierTable();
    initCalculator();
    initModals();
    initChatbot();
    initAnimations();
    initDateFilters();
});

// ============================================
// THEME MANAGEMENT
// ============================================

function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'dark';

    document.documentElement.setAttribute('data-theme', savedTheme);

    themeToggle?.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);

        // Update charts if they exist
        updateChartTheme(newTheme);
    });
}

function updateChartTheme(theme) {
    const textColor = theme === 'light' ? '#0F172A' : '#F9FAFB';
    const gridColor = theme === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.1)';

    Chart.defaults.color = textColor;
    Chart.defaults.borderColor = gridColor;

    // Trigger chart updates
    Object.values(Chart.instances).forEach(chart => {
        chart.update();
    });
}

// ============================================
// NAVIGATION
// ============================================

function initNavigation() {
    const navbar = document.getElementById('navbar');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.querySelectorAll('.nav-links a');

    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile menu toggle
    mobileMenuBtn?.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        document.querySelector('.nav-links')?.classList.toggle('active');
    });

    // Active link on scroll
    window.addEventListener('scroll', () => {
        let current = '';
        const sections = document.querySelectorAll('section[id]');

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (window.scrollY >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // Smooth scroll for nav links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// ============================================
// CHARTS
// ============================================

let emissionsTrendChart, categoryChart;

function initCharts() {
    initEmissionsTrendChart();
    initCategoryChart();
}

function initEmissionsTrendChart() {
    const ctx = document.getElementById('emissionsTrendChart');
    if (!ctx) return;

    const labels = emissionsData.monthlyEmissions.map(d => d.month);
    const actualData = emissionsData.monthlyEmissions.map(d => d.actual);
    const predictedData = emissionsData.monthlyEmissions.map(d => d.predicted);
    const targetData = emissionsData.monthlyEmissions.map(d => d.target);

    emissionsTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Actual',
                    data: actualData,
                    borderColor: '#10B981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointRadius: 4,
                    pointHoverRadius: 6
                },
                {
                    label: 'AI Predicted',
                    data: predictedData,
                    borderColor: '#3B82F6',
                    borderDash: [5, 5],
                    tension: 0.4,
                    fill: false,
                    pointRadius: 3,
                    pointHoverRadius: 5
                },
                {
                    label: 'Target',
                    data: targetData,
                    borderColor: '#F59E0B',
                    borderDash: [2, 2],
                    tension: 0.4,
                    fill: false,
                    pointRadius: 0,
                    pointHoverRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(31, 41, 55, 0.9)',
                    titleColor: '#F9FAFB',
                    bodyColor: '#9CA3AF',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: true,
                    callbacks: {
                        label: function (context) {
                            return `${context.dataset.label}: ${context.parsed.y} tCO₂e`;
                        }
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
                    beginAtZero: false,
                    min: 200,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        callback: function (value) {
                            return value + ' tCO₂e';
                        }
                    }
                }
            }
        }
    });
}

function initCategoryChart() {
    const ctx = document.getElementById('categoryChart');
    if (!ctx) return;

    const categories = emissionsData.categoryBreakdown;

    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categories.map(c => c.category),
            datasets: [{
                data: categories.map(c => c.value),
                backgroundColor: categories.map(c => c.color),
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(31, 41, 55, 0.9)',
                    titleColor: '#F9FAFB',
                    bodyColor: '#9CA3AF',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        label: function (context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${context.parsed} tCO₂e (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// ============================================
// SUPPLIER TABLE
// ============================================

function initSupplierTable() {
    const tableBody = document.getElementById('suppliersTableBody');
    const searchInput = document.getElementById('supplierSearch');
    const categoryFilter = document.getElementById('categoryFilter');

    if (!tableBody) return;

    renderSupplierTable(emissionsData.suppliers);

    // Search functionality
    searchInput?.addEventListener('input', (e) => {
        filterSuppliers();
    });

    // Category filter
    categoryFilter?.addEventListener('change', () => {
        filterSuppliers();
    });
}

function filterSuppliers() {
    const searchInput = document.getElementById('supplierSearch');
    const categoryFilter = document.getElementById('categoryFilter');
    const searchTerm = searchInput?.value.toLowerCase() || '';
    const category = categoryFilter?.value || 'all';

    const filtered = emissionsData.suppliers.filter(supplier => {
        const matchesSearch = supplier.name.toLowerCase().includes(searchTerm) ||
            supplier.id.toLowerCase().includes(searchTerm);
        const matchesCategory = category === 'all' || supplier.category === category;

        return matchesSearch && matchesCategory;
    });

    renderSupplierTable(filtered);
}

function renderSupplierTable(suppliers) {
    const tableBody = document.getElementById('suppliersTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = suppliers.map(supplier => `
        <tr>
            <td>
                <div class="supplier-info">
                    <div class="supplier-avatar">${supplier.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</div>
                    <div>
                        <div class="supplier-name">${supplier.name}</div>
                        <div class="supplier-id">${supplier.id}</div>
                    </div>
                </div>
            </td>
            <td><span class="category-badge">${capitalizeFirst(supplier.category)}</span></td>
            <td>${supplier.emissions.toFixed(1)} tCO₂e</td>
            <td>
                <span class="trend-indicator ${supplier.trend}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        ${supplier.trend === 'up'
            ? '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>'
            : '<polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/>'}
                    </svg>
                    ${supplier.trendValue}%
                </span>
            </td>
            <td>
                <div class="sustainability-score">
                    <div class="score-bar">
                        <div class="score-fill ${getScoreClass(supplier.sustainabilityScore)}" 
                             style="width: ${supplier.sustainabilityScore}%"></div>
                    </div>
                    <span>${supplier.sustainabilityScore}</span>
                </div>
            </td>
            <td><span class="status-badge ${supplier.status}">${capitalizeFirst(supplier.status)}</span></td>
            <td>
                <div class="table-actions">
                    <button title="View Details" onclick="viewSupplier('${supplier.id}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                    <button title="Edit" onclick="editSupplier('${supplier.id}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function getScoreClass(score) {
    if (score >= 80) return 'high';
    if (score >= 60) return 'medium';
    return 'low';
}

function viewSupplier(id) {
    const supplier = emissionsData.suppliers.find(s => s.id === id);
    if (supplier) {
        // Navigate to detailed supplier page
        window.location.href = `supplier-detail.html?id=${id}`;
    }
}

function editSupplier(id) {
    const supplier = emissionsData.suppliers.find(s => s.id === id);
    if (supplier) {
        // Navigate to supplier detail page with edit mode
        window.location.href = `supplier-detail.html?id=${id}&edit=true`;
    }
}

// ============================================
// CALCULATOR
// ============================================

function initCalculator() {
    const form = document.getElementById('calculatorForm');
    const categorySelect = document.getElementById('productCategory');
    const productTypeSelect = document.getElementById('productType');
    const saveBtn = document.getElementById('saveCalculation');
    const clearBtn = document.getElementById('clearCalculation');

    if (!form) return;

    // Update product types when category changes
    categorySelect?.addEventListener('change', () => {
        const category = categorySelect.value;
        productTypeSelect.disabled = !category;

        if (category && productTypes[category]) {
            productTypeSelect.innerHTML = '<option value="">Select product type</option>' +
                productTypes[category].map(pt =>
                    `<option value="${pt.value}">${pt.label}</option>`
                ).join('');
        } else {
            productTypeSelect.innerHTML = '<option value="">Select product type</option>';
        }
    });

    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        calculateEmissions();
    });

    // Save calculation
    saveBtn?.addEventListener('click', () => {
        showToast('Calculation saved to records!', 'success');
    });

    // Clear calculation
    clearBtn?.addEventListener('click', () => {
        resetCalculator();
    });
}

function calculateEmissions() {
    const category = document.getElementById('productCategory').value;
    const productType = document.getElementById('productType').value;
    const quantity = parseFloat(document.getElementById('quantity').value);
    const unit = document.getElementById('unit').value;
    const distance = parseFloat(document.getElementById('transportDistance').value);
    const transportMode = document.getElementById('transportMode').value;

    if (!category || !productType || !quantity) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    // Convert to kg if needed
    let quantityKg = quantity;
    if (unit === 'tonnes') quantityKg = quantity * 1000;
    if (unit === 'liters') quantityKg = quantity * 0.9; // approximate density

    // Calculate production emissions
    const emissionFactor = emissionsData.emissionFactors[category]?.[productType] || 1;
    const productionEmissions = (quantityKg * emissionFactor) / 1000; // Convert to tonnes

    // Calculate transport emissions
    const transportFactor = emissionsData.transportFactors[transportMode] || 0.089;
    const transportEmissions = (quantityKg * distance * transportFactor) / 1000000; // Convert to tonnes

    // Total emissions
    const totalEmissions = productionEmissions + transportEmissions;

    // Equivalent to driving (average car emits 0.21 kgCO2/km)
    const drivingEquivalent = Math.round((totalEmissions * 1000) / 0.21);

    // Update result display
    displayCalculatorResult(totalEmissions, productionEmissions, transportEmissions, drivingEquivalent);
}

function displayCalculatorResult(total, production, transport, driving) {
    const resultContainer = document.getElementById('calculatorResult');
    const placeholder = resultContainer.querySelector('.result-placeholder');
    const content = resultContainer.querySelector('.result-content');

    placeholder.style.display = 'none';
    content.style.display = 'flex';

    // Update values
    content.querySelector('.total-value').textContent = total.toFixed(2);
    content.querySelector('.comparison-value').textContent = `${driving.toLocaleString()} km`;
    content.querySelector('.production-val').textContent = `${production.toFixed(3)} tCO₂e`;
    content.querySelector('.transport-val').textContent = `${transport.toFixed(3)} tCO₂e`;
    content.querySelector('.result-date').textContent = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    // Animate the result
    animateValue(content.querySelector('.total-value'), 0, total, 1000);
}

function resetCalculator() {
    const form = document.getElementById('calculatorForm');
    const resultContainer = document.getElementById('calculatorResult');
    const placeholder = resultContainer.querySelector('.result-placeholder');
    const content = resultContainer.querySelector('.result-content');

    form.reset();
    document.getElementById('productType').disabled = true;
    placeholder.style.display = 'flex';
    content.style.display = 'none';
}

// ============================================
// MODALS
// ============================================

function initModals() {
    const addEmissionBtn = document.getElementById('addEmissionBtn');
    const addEmissionModal = document.getElementById('addEmissionModal');
    const modalCloseBtn = addEmissionModal?.querySelector('.modal-close');
    const modalCancelBtn = addEmissionModal?.querySelector('.modal-cancel');
    const addEmissionForm = document.getElementById('addEmissionForm');

    // Set today's date as default
    const dateInput = document.getElementById('emissionDate');
    if (dateInput) {
        dateInput.valueAsDate = new Date();
    }

    addEmissionBtn?.addEventListener('click', () => {
        addEmissionModal?.classList.add('active');
    });

    modalCloseBtn?.addEventListener('click', () => {
        addEmissionModal?.classList.remove('active');
    });

    modalCancelBtn?.addEventListener('click', () => {
        addEmissionModal?.classList.remove('active');
    });

    addEmissionModal?.addEventListener('click', (e) => {
        if (e.target === addEmissionModal) {
            addEmissionModal.classList.remove('active');
        }
    });

    addEmissionForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Emission data added successfully!', 'success');
        addEmissionModal?.classList.remove('active');
        addEmissionForm.reset();
    });

    // Import CSV button
    document.getElementById('importBtn')?.addEventListener('click', () => {
        showToast('CSV import feature coming soon!', 'info');
    });

    // Generate Report button
    document.getElementById('generateReportBtn')?.addEventListener('click', () => {
        showToast('Generating annual report...', 'info');
        setTimeout(() => {
            showToast('Report generated successfully!', 'success');
        }, 2000);
    });

    // Custom Report button
    document.getElementById('customReportBtn')?.addEventListener('click', () => {
        showToast('Custom report builder coming soon!', 'info');
    });
}

// ============================================
// AI CHATBOT
// ============================================

function initChatbot() {
    const chatForm = document.getElementById('chatForm');
    const chatInput = document.getElementById('chatInput');
    const chatMessages = document.getElementById('chatMessages');

    if (!chatForm) return;

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const message = chatInput.value.trim();

        if (!message) return;

        // Add user message
        addChatMessage(message, 'user');
        chatInput.value = '';

        // Get AI response
        setTimeout(() => {
            const response = getAIResponse(message);
            addChatMessage(response, 'ai');
        }, 500 + Math.random() * 1000);
    });
}

function addChatMessage(message, type) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `<p>${message.replace(/\n/g, '<br>')}</p>`;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getAIResponse(query) {
    const lowerQuery = query.toLowerCase();

    // Greeting intents
    if (lowerQuery.match(/^(hello|hi|hey|good morning|good afternoon|good evening)/)) {
        return aiResponses.greetings[Math.floor(Math.random() * aiResponses.greetings.length)];
    }

    // Help intent
    if (lowerQuery.includes('help') || lowerQuery.includes('what can you') || lowerQuery.includes('how do i')) {
        return aiResponses.help[Math.floor(Math.random() * aiResponses.help.length)];
    }

    // Fertilizer intent
    if (lowerQuery.includes('fertilizer') || lowerQuery.includes('nitrogen') || lowerQuery.includes('urea') || lowerQuery.includes('npk')) {
        return aiResponses.fertilizers[Math.floor(Math.random() * aiResponses.fertilizers.length)];
    }

    // Reduction intent
    if (lowerQuery.includes('reduce') || lowerQuery.includes('reduction') || lowerQuery.includes('lower') ||
        lowerQuery.includes('decrease') || lowerQuery.includes('cut') || lowerQuery.includes('save')) {
        return aiResponses.reduction[Math.floor(Math.random() * aiResponses.reduction.length)];
    }

    // Supplier intent
    if (lowerQuery.includes('supplier') || lowerQuery.includes('vendor') || lowerQuery.includes('provider') || lowerQuery.includes('company')) {
        return aiResponses.suppliers[Math.floor(Math.random() * aiResponses.suppliers.length)];
    }

    // Trend intent
    if (lowerQuery.includes('trend') || lowerQuery.includes('progress') || lowerQuery.includes('analysis') ||
        lowerQuery.includes('performance') || lowerQuery.includes('how am i doing') || lowerQuery.includes('status')) {
        return aiResponses.trends[Math.floor(Math.random() * aiResponses.trends.length)];
    }

    // Transport intent
    if (lowerQuery.includes('transport') || lowerQuery.includes('shipping') || lowerQuery.includes('logistics') ||
        lowerQuery.includes('delivery') || lowerQuery.includes('truck') || lowerQuery.includes('rail')) {
        return aiResponses.transport[Math.floor(Math.random() * aiResponses.transport.length)];
    }

    // Calculator intent
    if (lowerQuery.includes('calculate') || lowerQuery.includes('calculator') || lowerQuery.includes('compute') ||
        lowerQuery.includes('estimate') || lowerQuery.includes('how much')) {
        return aiResponses.calculator[Math.floor(Math.random() * aiResponses.calculator.length)];
    }

    // Reports intent
    if (lowerQuery.includes('report') || lowerQuery.includes('export') || lowerQuery.includes('download') ||
        lowerQuery.includes('pdf') || lowerQuery.includes('csv')) {
        return aiResponses.reports[Math.floor(Math.random() * aiResponses.reports.length)];
    }

    // Targets intent
    if (lowerQuery.includes('target') || lowerQuery.includes('goal') || lowerQuery.includes('objective') ||
        lowerQuery.includes('2027') || lowerQuery.includes('2030') || lowerQuery.includes('on track')) {
        return aiResponses.targets[Math.floor(Math.random() * aiResponses.targets.length)];
    }

    return aiResponses.default[Math.floor(Math.random() * aiResponses.default.length)];
}

// ============================================
// ANIMATIONS
// ============================================

function initAnimations() {
    // Animate stat values on scroll
    const statValues = document.querySelectorAll('.stat-value[data-count]');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.getAttribute('data-count'));
                animateValue(el, 0, target, 2000);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    statValues.forEach(el => observer.observe(el));

    // Animate elements on scroll
    const animateOnScroll = document.querySelectorAll('.glass-card, .insight-card, .report-card');

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    animateOnScroll.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        scrollObserver.observe(el);
    });
}

function animateValue(element, start, end, duration) {
    const range = end - start;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
        const current = Math.round(start + range * easeProgress);

        element.textContent = current.toLocaleString();

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

// ============================================
// DATE FILTERS
// ============================================

function initDateFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const period = btn.getAttribute('data-period');
            updateChartData(period);
        });
    });
}

function updateChartData(period) {
    // Simulate different data for different periods
    let data;
    switch (period) {
        case 'week':
            data = emissionsData.monthlyEmissions.slice(-1);
            break;
        case 'month':
            data = emissionsData.monthlyEmissions.slice(-3);
            break;
        case 'quarter':
            data = emissionsData.monthlyEmissions.slice(-6);
            break;
        case 'year':
        default:
            data = emissionsData.monthlyEmissions;
    }

    if (emissionsTrendChart) {
        emissionsTrendChart.data.labels = data.map(d => d.month);
        emissionsTrendChart.data.datasets[0].data = data.map(d => d.actual);
        emissionsTrendChart.data.datasets[1].data = data.map(d => d.predicted);
        emissionsTrendChart.data.datasets[2].data = data.map(d => d.target);
        emissionsTrendChart.update('active');
    }
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };

    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    // Remove after animation
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatNumber(num) {
    return new Intl.NumberFormat('en-US').format(num);
}

function formatCurrency(num) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(num);
}

// Export functions for use in HTML
window.viewSupplier = viewSupplier;
window.editSupplier = editSupplier;
window.showToast = showToast;
