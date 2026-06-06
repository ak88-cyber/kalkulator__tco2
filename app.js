// State
let dailyDistance = 50;
let viewTab = 'monthly'; // 'monthly', 'yearly', 'per_km'
let showParamsPanel = false;

// Custom parameters
let params = {
    hargaBbm: 12300,
    tarifListrikDasar: 1699.53,
    diskonPlnMalam: 30, // 30% Discount
    tarifSpklu: 2466,
    efisiensiEv: 6,
    efisiensiHybrid: 18,
    efisiensiIce: 12,
    pkbEvInsentif: 143000,
    pkbEvNormal: 4000000,
    pkbEvSpklu: 4000000,
    pkbHybrid: 5000000,
    pkbIce: 4000000,
    servisEv: 1200000,
    servisHybrid: 2500000,
    servisIce: 3000000
};

const carSpecs = [
    { 
        id: 'ev-1', 
        name: 'Mobil Listrik (1)', 
        description: 'Skenario insentif pkb & cas murah rumah malam hari.', 
        color: 'emerald', 
        badgeColor: 'bg-emerald-500 text-white', 
        indicatorColor: 'bg-emerald-500',
        bgLight: 'bg-emerald-50/50', 
        border: 'border-emerald-100',
        tag: 'Paling Hemat 👍', 
        energyType: 'electric-home', 
        pkbKey: 'pkbEvInsentif', 
        efKey: 'efisiensiEv', 
        serviceKey: 'servisEv' 
    },
    { 
        id: 'ev-2', 
        name: 'Mobil Listrik (2)', 
        description: 'Bayar PKB 100% tanpa insentif & cas murah rumah malam hari.', 
        color: 'teal', 
        badgeColor: 'bg-teal-500 text-white', 
        indicatorColor: 'bg-teal-500',
        bgLight: 'bg-teal-50/50', 
        border: 'border-teal-100',
        tag: 'Sangat Hemat', 
        energyType: 'electric-home', 
        pkbKey: 'pkbEvNormal', 
        efKey: 'efisiensiEv', 
        serviceKey: 'servisEv' 
    },
    { 
        id: 'ev-3', 
        name: 'Mobil Listrik (3)', 
        description: 'PKB 100% & pengisian baterai stasiun umum SPKLU.', 
        color: 'sky', 
        badgeColor: 'bg-sky-500 text-white', 
        indicatorColor: 'bg-sky-500',
        bgLight: 'bg-sky-50/50', 
        border: 'border-sky-100',
        tag: 'Hemat', 
        energyType: 'electric-spklu', 
        pkbKey: 'pkbEvSpklu', 
        efKey: 'efisiensiEv', 
        serviceKey: 'servisEv' 
    },
    { 
        id: 'hybrid', 
        name: 'Mobil Hibrida (Hybrid)', 
        description: 'Mobil hibrida bensin hemat energi tanpa cas listrik.', 
        color: 'amber', 
        badgeColor: 'bg-amber-500 text-white', 
        indicatorColor: 'bg-amber-500',
        bgLight: 'bg-amber-50/50', 
        border: 'border-amber-100',
        tag: 'Sedang', 
        energyType: 'fuel', 
        pkbKey: 'pkbHybrid', 
        efKey: 'efisiensiHybrid', 
        serviceKey: 'servisHybrid' 
    },
    { 
        id: 'ice', 
        name: 'Mobil BBM (ICE)', 
        description: 'Mobil bensin konvensional murni menggunakan Pertamax.', 
        color: 'rose', 
        badgeColor: 'bg-rose-500 text-white', 
        indicatorColor: 'bg-rose-500',
        bgLight: 'bg-rose-50/50', 
        border: 'border-rose-100',
        tag: 'Skenario Termahal', 
        energyType: 'fuel', 
        pkbKey: 'pkbIce', 
        efKey: 'efisiensiIce', 
        serviceKey: 'servisIce' 
    }
];

// Format Rupiah helper
function formatIDR(num) {
    return 'Rp ' + Math.round(num).toLocaleString('id-ID');
}

// Calculations
function getCarCosts(spec) {
    const annualDistance = dailyDistance * 365;
    
    // Custom exact costs requested by the user
    const exactCostsPerKm = {
        'ev-1': 244,
        'ev-2': 971,
        'ev-3': 1144,
        'hybrid': 1323,
        'ice': 1664
    };

    const totalCostPerKm = exactCostsPerKm[spec.id] || 1000;
    const totalAnnualCost = totalCostPerKm * annualDistance;
    const totalMonthlyCost = totalAnnualCost / 12;

    return {
        energyCostPerKm: totalCostPerKm * 0.6,
        monthlyEnergyCost: (totalAnnualCost * 0.6) / 12,
        monthlyFixedCost: (totalAnnualCost * 0.4) / 12,
        totalMonthlyCost: totalMonthlyCost,
        totalYearlyCost: totalAnnualCost,
        totalCostPerKm: totalCostPerKm,
        pkb: params[spec.pkbKey] || 0,
        maintenance: params[spec.serviceKey] || 0
    };
}

// Safe element helper to avoid null operations
function safeUpdateText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function safeUpdateValue(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val;
}

function calculateAndRender() {
    const mDist = dailyDistance * 30.417;
    const yDist = dailyDistance * 365;
    
    // Update main slider displays
    safeUpdateText('distance-display', dailyDistance);
    safeUpdateText('monthly-distance-txt', Math.round(mDist).toLocaleString('id-ID') + ' km');
    safeUpdateText('yearly-distance-txt', Math.round(yDist).toLocaleString('id-ID') + ' km');

    const computed = carSpecs.map(spec => {
        return { ...spec, calc: getCarCosts(spec) };
    });

    // Find custom maxima for visual charts
    let maxVal = 0;
    computed.forEach(c => {
        let v = 0;
        if (viewTab === 'monthly') {
            v = c.calc.totalMonthlyCost;
        } else {
            v = c.calc.totalYearlyCost;
        }
        if (v > maxVal) maxVal = v;
    });

    // Render Charts
    let chartHtml = '';
    computed.forEach(c => {
        let currentVal = 0;
        let unit = '';
        if (viewTab === 'monthly') {
            currentVal = c.calc.totalMonthlyCost;
            unit = '/bln';
        } else {
            currentVal = c.calc.totalYearlyCost;
            unit = '/thn';
        }

        const percentage = maxVal > 0 ? (currentVal / maxVal) * 100 : 0;

        chartHtml += `
        <div class="space-y-1 bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs hover:border-slate-200 transition-colors">
            <div class="flex justify-between items-center text-[11px] font-bold">
                <span class="text-slate-700 flex items-center gap-1.5">
                    <span class="w-2.5 h-2.5 rounded-full ${c.indicatorColor}"></span>
                    ${c.name}
                </span>
                <span class="font-mono text-slate-900">${formatIDR(currentVal)}<span class="text-[9px] font-normal text-slate-400 font-sans">${unit}</span></span>
            </div>
            <div class="h-3 bg-slate-100 rounded-lg overflow-hidden flex relative">
                <div class="h-full ${c.indicatorColor} rounded-lg transition-all duration-300" style="width: ${percentage}%"></div>
            </div>
        </div>`;
    });
      const chartContainer = document.getElementById('chart-bars-container');
    if (chartContainer) {
        chartContainer.innerHTML = chartHtml;
    }
}

// Controller Actions
window.setDistance = function(val) {
    dailyDistance = val;
    const slider = document.getElementById('distance-slider');
    if (slider) slider.value = val;
    calculateAndRender();
};

window.changeViewTab = function(tab) {
    viewTab = tab;
    ['monthly', 'yearly'].forEach(t => {
        const btn = document.getElementById('tab-' + t);
        if (btn) {
            if (t === tab) {
                btn.className = "flex-1 py-1.5 text-xs font-bold rounded-lg bg-indigo-600 text-white transition-all font-sans shadow-md shadow-indigo-600/10";
            } else {
                btn.className = "flex-1 py-1.5 text-xs font-bold rounded-lg text-slate-500 hover:text-slate-800 transition-all font-sans";
            }
        }
    });

    const titleEl = document.getElementById('chart-title');
    if (titleEl) {
        const titles = { 'monthly': 'Bulanan', 'yearly': 'Tahunan' };
        titleEl.textContent = titles[tab];
    }
    calculateAndRender();
};

// Initialize Event Listeners on Page Load
document.addEventListener('DOMContentLoaded', () => {
    const slider = document.getElementById('distance-slider');
    if (slider) {
        slider.addEventListener('input', function(e) {
            dailyDistance = parseInt(e.target.value);
            safeUpdateText('distance-display', dailyDistance);
            calculateAndRender();
        });
    }

    // Run first calculation
    calculateAndRender();
});
