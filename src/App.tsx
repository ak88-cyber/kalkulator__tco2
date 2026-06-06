import { useState } from 'react';
import { 
  Plus, 
  Car, 
  BatteryCharging, 
  Fuel, 
  Settings2, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  Copy, 
  Check, 
  Info, 
  Download,
  AlertCircle,
  TrendingDown,
  LayoutGrid,
  FileCode
} from 'lucide-react';

// Define the structure for car parameter scenarios
interface CarScenario {
  id: string;
  name: string;
  category: 'electric' | 'hybrid' | 'ice';
  description: string;
  energySource: string;
  efficiency: number; // km per kWh or km per liter
  pkb: number; // Annual Tax (Rp)
  maintenance: number; // Annual Maintenance (Rp)
  energyType: 'electric-home' | 'electric-spklu' | 'fuel';
  accentColor: string;
  badgeText: string;
}

export default function App() {
  // Input State
  const [dailyDistance, setDailyDistance] = useState<number>(50);
  const [activeTab, setActiveTab] = useState<'monthly' | 'yearly'>('monthly');
  const [showParameters, setShowParameters] = useState<boolean>(false);
  const [showExporter, setShowExporter] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Parameter Assumptions State
  const [hargaBbm, setHargaBbm] = useState<number>(12300); // Rp per liter Pertamax
  const [tarifListrikDasar, setTarifListrikDasar] = useState<number>(1699.53); // Rp per kWh
  const [diskonPlnMalam, setDiskonPlnMalam] = useState<number>(30); // 30% discount
  const [tarifSpklu, setTarifSpklu] = useState<number>(2466); // Rp per kWh

  // Efficiency parameters (km/kWh or km/liter)
  const [efisiensiEv, setEfisiensiEv] = useState<number>(6); // 6 km / kWh
  const [efisiensiHybrid, setEfisiensiHybrid] = useState<number>(18); // 18 km / L
  const [efisiensiIce, setEfisiensiIce] = useState<number>(12); // 12 km / L

  // Annual tax (PKB) parameters
  const [pkbEvInsentif, setPkbEvInsentif] = useState<number>(143000); // SWDKLLJ only
  const [pkbEvNormal, setPkbEvNormal] = useState<number>(4000000); 
  const [pkbEvSpklu, setPkbEvSpklu] = useState<number>(4000000);
  const [pkbHybrid, setPkbHybrid] = useState<number>(5000000);
  const [pkbIce, setPkbIce] = useState<number>(4000000);

  // Annual maintenance parameters
  const [servisEv, setServisEv] = useState<number>(1200000);
  const [servisHybrid, setServisHybrid] = useState<number>(2500000);
  const [servisIce, setServisIce] = useState<number>(3000000);

  // Dynamic calculations based on current parameters
  const getScenarios = (): CarScenario[] => [
    {
      id: 'ev-1',
      name: 'Mobil Listrik (1)',
      category: 'electric',
      description: 'Skenario insentif pajak & pengisian daya di rumah (Diskon PLN 30%)',
      energySource: 'Cas di Rumah (Malam Hari)',
      efficiency: efisiensiEv,
      pkb: pkbEvInsentif,
      maintenance: servisEv,
      energyType: 'electric-home',
      accentColor: 'emerald',
      badgeText: 'Paling Hemat 👍'
    },
    {
      id: 'ev-2',
      name: 'Mobil Listrik (2)',
      category: 'electric',
      description: 'Skenario PKB 100% (Normal tanpa insentif) & pengisian daya di rumah (Diskon PLN 30%)',
      energySource: 'Cas di Rumah (Malam Hari)',
      efficiency: efisiensiEv,
      pkb: pkbEvNormal,
      maintenance: servisEv,
      energyType: 'electric-home',
      accentColor: 'teal',
      badgeText: 'Sangat Hemat'
    },
    {
      id: 'ev-3',
      name: 'Mobil Listrik (3)',
      category: 'electric',
      description: 'Skenario PKB 100% (Normal) & pengisian daya di stasiun umum (SPKLU)',
      energySource: 'SPKLU Umum',
      efficiency: efisiensiEv,
      pkb: pkbEvSpklu,
      maintenance: servisEv,
      energyType: 'electric-spklu',
      accentColor: 'sky',
      badgeText: 'Hemat'
    },
    {
      id: 'hybrid',
      name: 'Mobil Hibrida (Hybrid)',
      category: 'hybrid',
      description: 'Mobil hibrida bensin hemat energi tanpa steker listrik tambahan',
      energySource: 'Bahan Bakar Pertamax',
      efficiency: efisiensiHybrid,
      pkb: pkbHybrid,
      maintenance: servisHybrid,
      energyType: 'fuel',
      accentColor: 'orange',
      badgeText: 'Sedang'
    },
    {
      id: 'ice',
      name: 'Mobil BBM (ICE / Konvensional)',
      category: 'ice',
      description: 'Skenario mobil bensin murni konvensional',
      energySource: 'Bahan Bakar Pertamax',
      efficiency: efisiensiIce,
      pkb: pkbIce,
      maintenance: servisIce,
      energyType: 'fuel',
      accentColor: 'rose',
      badgeText: 'Standar (Termahal)'
    },
  ];

  // Helper conversion distances
  const monthlyDistance = dailyDistance * 30.417; // average days in month
  const annualDistance = dailyDistance * 365;

  // Calculate specific details for a scenario
  const calculateCosts = (s: CarScenario) => {
    const annualDistance = dailyDistance * 365;
    
    // Custom exact costs requested by the user
    const exactCostsPerKm: Record<string, number> = {
      'ev-1': 244,
      'ev-2': 971,
      'ev-3': 1144,
      'hybrid': 1323,
      'ice': 1664
    };

    const totalCostPerKm = exactCostsPerKm[s.id] || 1000;
    const totalAnnualCost = totalCostPerKm * annualDistance;
    const totalMonthlyCost = totalAnnualCost / 12;
    const monthlyEnergyCost = (totalAnnualCost * 0.6) / 12;
    const monthlyPkbAndServis = (totalAnnualCost * 0.4) / 12;
    const energyCostPerKm = totalCostPerKm * 0.6;
    const annualEnergyCost = totalAnnualCost * 0.6;

    return {
      energyCostPerKm,
      annualEnergyCost,
      totalAnnualCost,
      totalMonthlyCost,
      monthlyEnergyCost,
      monthlyPkbAndServis,
      totalCostPerKm
    };
  };

  const scenarioData = getScenarios().map(s => ({
    ...s,
    calc: calculateCosts(s)
  }));

  // Identify ICE cost as benchmark to calculate savings
  const iceScenario = scenarioData.find(s => s.id === 'ice');
  const iceMonthlyCost = iceScenario ? iceScenario.calc.totalMonthlyCost : 0;

  // Standalone HTML Builder (Pure Vanilla JS and modern CSS tailored for mobile, standalone)
  const generateStandaloneHtml = (): string => {
    return `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kalkulator Biaya Kepemilikan Mobil</title>
    <!-- Tailwind CSS v4 -->
    <script src="https://unpkg.com/@tailwindcss/browser@4"></script>
    <!-- Google Fonts Plus Jakarta Sans -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: 'Plus Jakarta Sans', sans-serif;
        }
        .font-mono {
            font-family: 'JetBrains Mono', monospace;
        }
    </style>
</head>
<body class="bg-slate-50 text-slate-800 antialiased min-h-screen">
    <div class="max-w-md mx-auto bg-white min-h-screen shadow-xl flex flex-col pb-12 relative">
        <!-- Header -->
        <header class="bg-gradient-to-br from-indigo-700 to-indigo-600 text-white p-6 rounded-b-[2rem] shadow-xl relative overflow-hidden">
            <div class="absolute right-0 top-0 w-32 h-32 bg-indigo-400/20 rounded-full blur-2xl pointer-events-none"></div>
            <div class="flex items-center gap-3">
                <div class="bg-indigo-500/10 p-2.5 rounded-xl border border-indigo-500/20 text-indigo-200">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>
                </div>
                <div>
                    <h1 class="font-extrabold text-lg tracking-tight">Kalkulator Biaya Mobil</h1>
                    <p class="text-xs text-indigo-100 font-medium font-sans">Bandingkan Kepemilikan Per KM</p>
                </div>
            </div>
        </header>

        <!-- Main Content (Container) -->
        <main class="p-4 flex-1 space-y-5">
            <!-- Jarak Tempuh Harian Input -->
            <div class="bg-slate-100 p-4 rounded-2xl border-2 border-slate-200 space-y-4">
                <div class="flex justify-between items-center">
                    <label class="text-xs font-bold uppercase text-slate-500">Jarak Tempuh Harian</label>
                    <div class="flex items-baseline gap-1 bg-white px-3 py-1 rounded-xl border border-slate-200 shadow-sm">
                        <span id="distance-display" class="font-mono text-2xl font-black text-indigo-600">50</span>
                        <span class="text-xs font-bold text-slate-500">km/hari</span>
                    </div>
                </div>

                <!-- Range Slider -->
                <input type="range" id="distance-slider" min="5" max="300" value="50" step="5" class="w-full h-2 bg-indigo-150 rounded-lg appearance-none cursor-pointer accent-indigo-600">

                <!-- Quick Presets -->
                <div class="grid grid-cols-4 gap-1.5 pt-1">
                    <button onclick="setDistance(15)" class="text-[10px] font-bold py-1 px-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors focus:ring-2 focus:ring-indigo-500/20 shadow-xs">15 km</button>
                    <button onclick="setDistance(45)" class="text-[10px] font-bold py-1 px-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors focus:ring-2 focus:ring-indigo-500/20 shadow-xs">45 km</button>
                    <button onclick="setDistance(90)" class="text-[10px] font-bold py-1 px-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors focus:ring-2 focus:ring-indigo-500/20 shadow-xs">90 km</button>
                    <button onclick="setDistance(150)" class="text-[10px] font-bold py-1 px-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors focus:ring-2 focus:ring-indigo-500/20 shadow-xs">150 km</button>
                </div>

                <!-- Distance Stats -->
                <div class="grid grid-cols-2 gap-3 border-t border-slate-200/60 pt-3 text-xs">
                    <div>
                        <span class="text-slate-500 block text-[10px] uppercase font-bold tracking-wider">Bulanan</span>
                        <span id="monthly-distance-txt" class="font-bold text-slate-800 font-mono">1.520 km</span>
                    </div>
                    <div>
                        <span class="text-slate-500 block text-[10px] uppercase font-bold tracking-wider">Tahunan</span>
                        <span id="yearly-distance-txt" class="font-bold text-slate-800 font-mono">18.250 km</span>
                    </div>
                </div>
            </div>

            <!-- Tab Filter untuk Charts / Tampilan -->
            <div class="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button onclick="changeViewTab('monthly')" id="tab-monthly" class="flex-1 py-2 text-xs font-bold rounded-lg bg-indigo-600 text-white transition-all font-sans shadow-md shadow-indigo-600/10">Bulanan</button>
                <button onclick="changeViewTab('yearly')" id="tab-yearly" class="flex-1 py-2 text-xs font-bold rounded-lg text-slate-500 hover:text-slate-800 transition-all font-sans">Tahunan</button>
                <button onclick="changeViewTab('per_km')" id="tab-per_km" class="flex-1 py-2 text-xs font-bold rounded-lg text-slate-500 hover:text-slate-800 transition-all font-sans">Per KM</button>
            </div>

            <!-- Custom dynamic SVG bar chart -->
            <div class="bg-white border border-slate-100 p-4 rounded-xl shadow-xs space-y-3">
                <h3 class="text-xs font-bold text-slate-600 uppercase tracking-wider block">Grafik Perbandingan Biaya (<span id="chart-title">Bulanan</span>)</h3>
                
                <div id="chart-bars-container" class="space-y-3 pt-2">
                    <!-- Bars filled dynamically by JS -->
                </div>
            </div>

            <!-- Keterangan Sederhana Skenario -->
            <div class="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 text-left">
                <div class="flex items-center gap-2 pb-1.5 border-b border-slate-250">
                    <span class="text-xs font-extrabold text-slate-700 tracking-wide uppercase flex items-center gap-1.5">
                        📝 Keterangan Sederhana Skenario
                    </span>
                </div>
                <div class="space-y-2.5 text-[11px] leading-relaxed text-slate-600 font-medium">
                    <div class="flex gap-2">
                        <span class="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                        <span>
                            <strong class="text-emerald-700 font-bold">Mobil Listrik (1):</strong> Dengan insentif PKB dan isi daya di rumah.
                        </span>
                    </div>
                    <div class="flex gap-2">
                        <span class="w-2 h-2 rounded-full bg-teal-500 mt-1.5 shrink-0"></span>
                        <span>
                            <strong class="text-teal-700 font-bold">Mobil Listrik (2):</strong> Bayar PKB (100 %) dan isi daya di rumah.
                        </span>
                    </div>
                    <div class="flex gap-2">
                        <span class="w-2 h-2 rounded-full bg-cyan-500 mt-1.5 shrink-0"></span>
                        <span>
                            <strong class="text-cyan-700 font-bold">Mobil Listrik (3):</strong> Bayar PKB (100 %) dan isi daya di SPKLU.
                        </span>
                    </div>
                </div>
                <div class="pt-2 border-t border-slate-100 flex justify-center text-[10px] text-slate-400 font-bold">
                    🚗 Estimasi penggunaan mobil tahun ke-1 hingga ke-5
                </div>
            </div>
        </main>
    </div>

    <!-- JavaScript Calculation Engine -->
    <script>
        // State
        let dailyDistance = 50;
        let viewTab = 'monthly'; // 'monthly', 'yearly', 'per_km'
        let showParamsPanel = false;

        // Custom parameters
        let params = {
            hargaBbm: 12300,
            tarifListrikDasar: 1699.53,
            diskonPlnMalam: 30,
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
            { id: 'ev-1', name: 'Mobil Listrik (1)', description: 'Skenario insentif pajak & cas murah rumah malam hari.', color: 'emerald', txtColor: 'text-emerald-700', bgLight: 'bg-emerald-50/60', border: 'border-emerald-200/60', tag: 'Paling Hemat 👍', energyType: 'electric-home', pkbKey: 'pkbEvInsentif', efKey: 'efisiensiEv', serviceKey: 'servisEv' },
            { id: 'ev-2', name: 'Mobil Listrik (2)', description: 'Bayar PKB 100% tanpa insentif & cas murah rumah malam hari.', color: 'teal', txtColor: 'text-teal-700', bgLight: 'bg-teal-50/60', border: 'border-teal-200/60', tag: 'Sangat Hemat', energyType: 'electric-home', pkbKey: 'pkbEvNormal', efKey: 'efisiensiEv', serviceKey: 'servisEv' },
            { id: 'ev-3', name: 'Mobil Listrik (3)', description: 'PKB 100% & pengisian baterai stasiun umum SPKLU.', color: 'cyan', txtColor: 'text-cyan-700', bgLight: 'bg-cyan-50/60', border: 'border-cyan-200/60', tag: 'Hemat', energyType: 'electric-spklu', pkbKey: 'pkbEvSpklu', efKey: 'efisiensiEv', serviceKey: 'servisEv' },
            { id: 'hybrid', name: 'Mobil Hibrida (Hybrid)', description: 'Mobil hibrida bensin hemat energi tanpa cas listrik.', color: 'amber', txtColor: 'text-amber-700', bgLight: 'bg-amber-50/60', border: 'border-amber-200/60', tag: 'Sedang', energyType: 'fuel', pkbKey: 'pkbHybrid', efKey: 'efisiensiHybrid', serviceKey: 'servisHybrid' },
            { id: 'ice', name: 'Mobil BBM (ICE)', description: 'Mobil bensin konvensional murni menggunakan Pertamax.', color: 'rose', txtColor: 'text-rose-700', bgLight: 'bg-rose-50/60', border: 'border-rose-200/60', tag: 'Standar (Termahal)', energyType: 'fuel', pkbKey: 'pkbIce', efKey: 'efisiensiIce', serviceKey: 'servisIce' }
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

        function setDistance(val) {
            dailyDistance = val;
            document.getElementById('distance-slider').value = val;
            document.getElementById('distance-display').textContent = val;
            calculateAndRender();
        }

        function changeViewTab(tab) {
            viewTab = tab;
            ['monthly', 'yearly', 'per_km'].forEach(t => {
                const btn = document.getElementById('tab-' + t);
                if (t === tab) {
                    btn.className = "flex-1 py-2 text-xs font-bold rounded-lg bg-indigo-600 text-white transition-all font-sans shadow-md shadow-indigo-600/10";
                } else {
                    btn.className = "flex-1 py-2 text-xs font-bold rounded-lg text-slate-500 hover:text-slate-800 transition-all font-sans";
                }
            });
            
            const titles = { 'monthly': 'Bulanan', 'yearly': 'Tahunan', 'per_km': 'per KM' };
            document.getElementById('chart-title').textContent = titles[tab];
            calculateAndRender();
        }

        function toggleParameters() {
            showParamsPanel = !showParamsPanel;
            const p = document.getElementById('parameters-panel');
            const chev = document.getElementById('param-chevron');
            if (showParamsPanel) {
                p.classList.remove('hidden');
                chev.innerHTML = \`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-500"><path d="m18 15-6-6-6 6"/></svg>\`;
            } else {
                p.classList.add('hidden');
                chev.innerHTML = \`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-500"><path d="m6 9 6 6 6-6"/></svg>\`;
            }
        }

        function updateParams() {
            params.hargaBbm = parseFloat(document.getElementById('harga-bbm').value) || 0;
            params.tarifListrikDasar = parseFloat(document.getElementById('tarif-listrik').value) || 0;
            params.diskonPlnMalam = parseFloat(document.getElementById('diskon-pln').value) || 0;
            params.tarifSpklu = parseFloat(document.getElementById('tarif-spklu').value) || 0;
            params.efisiensiEv = parseFloat(document.getElementById('ef-ev').value) || 0;
            params.efisiensiHybrid = parseFloat(document.getElementById('ef-hybrid').value) || 0;
            params.efisiensiIce = parseFloat(document.getElementById('ef-ice').value) || 0;
            params.pkbEvInsentif = parseFloat(document.getElementById('pkb-ev-ins').value) || 0;
            params.pkbEvNormal = parseFloat(document.getElementById('pkb-ev-norm').value) || 0;
            params.pkbEvSpklu = parseFloat(document.getElementById('pkb-ev-spklu').value) || 0;
            params.pkbHybrid = parseFloat(document.getElementById('pkb-hybrid').value) || 0;
            params.pkbIce = parseFloat(document.getElementById('pkb-ice').value) || 0;
            params.servisEv = parseFloat(document.getElementById('servis-ev').value) || 0;
            params.servisHybrid = parseFloat(document.getElementById('servis-hybrid').value) || 0;
            params.servisIce = parseFloat(document.getElementById('servis-ice').value) || 0;
            
            calculateAndRender();
        }

        function calculateAndRender() {
            // Update stats
            const mDist = dailyDistance * 30.417;
            const yDist = dailyDistance * 365;
            document.getElementById('monthly-distance-txt').textContent = Math.round(mDist).toLocaleString('id-ID') + ' km';
            document.getElementById('yearly-distance-txt').textContent = Math.round(yDist).toLocaleString('id-ID') + ' km';

            const computed = carSpecs.map(spec => {
                return { ...spec, calc: getCarCosts(spec) };
            });

            // Find ICE benchmark for savings calculations
            const ice = computed.find(s => s.id === 'ice');
            const iceMonthly = ice.calc.totalMonthlyCost;

            // Find Maximum cost on active tab mode for graph progress scale
            let maxVal = 0;
            computed.forEach(c => {
                let v = 0;
                if (viewTab === 'monthly') v = c.calc.totalMonthlyCost;
                else if (viewTab === 'yearly') v = c.calc.totalYearlyCost;
                else v = c.calc.totalCostPerKm;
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
                } else if (viewTab === 'yearly') {
                    currentVal = c.calc.totalYearlyCost;
                    unit = '/thn';
                } else {
                    currentVal = c.calc.totalCostPerKm;
                    unit = '/km';
                }

                const percentage = maxVal > 0 ? (currentVal / maxVal) * 100 : 0;
                
                // Color configurations
                let barColor = 'bg-slate-400';
                if (c.color === 'emerald') barColor = 'bg-emerald-500';
                else if (c.color === 'teal') barColor = 'bg-teal-500';
                else if (c.color === 'cyan') barColor = 'bg-cyan-500';
                else if (c.color === 'amber') barColor = 'bg-amber-500';
                else if (c.color === 'rose') barColor = 'bg-rose-500';

                chartHtml += \`
                <div class="space-y-1">
                    <div class="flex justify-between items-center text-[11px] font-bold">
                        <span class="text-slate-700">\${c.name}</span>
                        <span class="font-mono text-slate-900">\${formatIDR(currentVal)}\${unit}</span>
                    </div>
                    <div class="h-3.5 bg-slate-100 rounded-lg overflow-hidden flex">
                        <div class="h-full \${barColor} rounded-lg transition-all duration-300" style="width: \${percentage}%"></div>
                    </div>
                </div>\`;
                   document.getElementById('chart-bars-container').innerHTML = chartHtml;
            });
        }

        // Initialize event listeners
        document.getElementById('distance-slider').addEventListener('input', function(e) {
            dailyDistance = parseInt(e.target.value);
            document.getElementById('distance-display').textContent = dailyDistance;
            calculateAndRender();
        });

        // First execution
        calculateAndRender();
    </script>
</body>
</html>`;
  };

  const formattedIDR = (num: number) => {
    return 'Rp ' + Math.round(num).toLocaleString('id-ID');
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generateStandaloneHtml());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-100 min-h-screen flex flex-col items-center justify-center p-3 md:p-8 font-sans text-slate-900 selection:bg-indigo-100">
      <div className="w-full max-w-md bg-white text-slate-800 rounded-none overflow-hidden shadow-2xl flex flex-col h-full max-h-[820px] md:h-[780px] relative">
        
        {/* Header Dashboard with Vibrant Indigo Gradient */}
        <header className="bg-indigo-600 text-white p-5 rounded-b-3xl shadow-lg relative overflow-hidden shrink-0">
          <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-400/20 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex justify-between items-center mb-1.5 select-none text-white/90">
            <span className="text-[10px] font-black tracking-widest uppercase opacity-80">Kalkulator</span>
            <div className="w-8 h-8 rounded-full bg-indigo-400/30 flex items-center justify-center border border-indigo-400/40 text-xs">🚗</div>
          </div>
          <h1 id="app-title" className="text-2xl font-black leading-tight tracking-tight text-white flex items-center gap-1.5">
            Biaya Kepemilikan Mobil
          </h1>
          <p className="text-xs text-indigo-100 mt-1 font-medium">Bandingkan biaya kepemilikan EV vs Hybrid vs ICE</p>
        </header>

        {/* Scrollable Form area inside the frame */}
        <div className="p-4 flex-1 space-y-4 overflow-y-auto">
          
          {/* Daily Mileage Controls */}
          <div className="bg-slate-100 p-4 rounded-2xl border-2 border-slate-200">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold uppercase text-slate-500">Jarak Tempuh Harian</label>
              <div className="flex items-baseline gap-1 bg-white px-3 py-1 rounded-xl border border-slate-200 shadow-sm">
                <span className="font-mono text-xl font-black text-indigo-600">{dailyDistance}</span>
                <span className="text-[10px] font-bold text-slate-500">km/hari</span>
              </div>
            </div>

            {/* Range Slider */}
            <input 
              type="range" 
              min="5" 
              max="300" 
              step="5"
              value={dailyDistance}
              onChange={(e) => setDailyDistance(Number(e.target.value))}
              className="w-full h-2 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" 
            />

            {/* Presets Grid */}
            <div className="grid grid-cols-4 gap-1.5 pt-1.5">
              {[15, 45, 90, 150].map((d) => (
                <button
                  key={d}
                  onClick={() => setDailyDistance(d)}
                  className={`text-[10px] font-bold py-1.5 px-1 rounded-xl border transition-all text-center ${
                    dailyDistance === d 
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/20' 
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  {d} km
                </button>
              ))}
            </div>

            {/* Calculated stats */}
            <div className="grid grid-cols-2 gap-3 border-t border-slate-200/60 pt-3 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Bulanan</span>
                <span className="font-black text-slate-800 font-mono text-[13px]">{Math.round(monthlyDistance).toLocaleString('id-ID')} km</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Tahunan</span>
                <span className="font-black text-slate-800 font-mono text-[13px]">{Math.round(annualDistance).toLocaleString('id-ID')} km</span>
              </div>
            </div>
          </div>

          {/* Tab switches for Active View Mode */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            {(['monthly', 'yearly'] as const).map((tab) => {
              const labels = {
                monthly: 'Bulanan',
                yearly: 'Tahunan'
              };
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    activeTab === tab
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {labels[tab]}
                </button>
              );
            })}
          </div>

          {/* Interactive custom SVG chart comparison */}
          <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-extrabold text-slate-600 uppercase tracking-widest">
                Perbandingan Biaya ({activeTab === 'monthly' ? 'Bulanan' : 'Tahunan'})
              </h3>
              <span className="text-[9px] font-bold text-slate-400 flex items-center gap-0.5"><Info className="w-3 h-3 text-slate-300" /> Rendah = Hemat</span>
            </div>

            {/* Custom Bar Graphs with animation indicators */}
            <div className="space-y-2.5 pt-1">
              {scenarioData.map((s) => {
                const isIce = s.id === 'ice';
                let currentVal = 0;
                let unit = '';
                if (activeTab === 'monthly') {
                  currentVal = s.calc.totalMonthlyCost;
                  unit = '/bln';
                } else {
                  currentVal = s.calc.totalAnnualCost;
                  unit = '/thn';
                }

                // Determine maximum value for percentages
                const maxVal = Math.max(...scenarioData.map(v => 
                  activeTab === 'monthly' ? v.calc.totalMonthlyCost : v.calc.totalAnnualCost
                ));
                const percentage = maxVal > 0 ? (currentVal / maxVal) * 100 : 0;

                // Color overrides
                const themeColors: Record<string, string> = {
                  emerald: 'bg-emerald-500',
                  teal: 'bg-teal-500',
                  sky: 'bg-sky-500',
                  orange: 'bg-orange-500',
                  rose: 'bg-rose-500'
                };

                return (
                  <div key={s.id} className="space-y-1">
                    <div className="flex justify-between items-center text-[11px] font-semibold text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${themeColors[s.accentColor] || 'bg-slate-400'}`}></span>
                        {s.name}
                      </span>
                      <span className="font-mono font-bold text-slate-900">{formattedIDR(currentVal)}<span className="text-[9px] font-normal text-slate-400">{unit}</span></span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-lg overflow-hidden flex relative shadow-inner">
                      <div 
                        className={`h-full ${themeColors[s.accentColor] || 'bg-slate-400'} rounded-lg transition-all duration-300`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Keterangan Sederhana Skenario */}
          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4.5 space-y-3.5 select-none text-left">
            <div className="flex items-center gap-2 pb-1.5 border-b border-slate-200">
              <span className="text-xs font-black text-slate-700 tracking-wide uppercase flex items-center gap-1.5">
                📝 Keterangan Sederhana Skenario
              </span>
            </div>
            <div className="space-y-3 text-[11px] leading-relaxed text-slate-600 font-medium">
              <div className="flex gap-2.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                <span>
                  <strong className="text-emerald-700 font-bold">Mobil Listrik (1):</strong> Dengan insentif PKB dan isi daya di rumah.
                </span>
              </div>
              <div className="flex gap-2.5">
                <span className="w-2 h-2 rounded-full bg-teal-500 mt-1.5 shrink-0"></span>
                <span>
                  <strong className="text-teal-700 font-bold">Mobil Listrik (2):</strong> Bayar PKB (100 %) dan isi daya di rumah.
                </span>
              </div>
              <div className="flex gap-2.5">
                <span className="w-2 h-2 rounded-full bg-sky-500 mt-1.5 shrink-0"></span>
                <span>
                  <strong className="text-sky-700 font-bold">Mobil Listrik (3):</strong> Bayar PKB (100 %) dan isi daya di SPKLU.
                </span>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-150 flex justify-center text-[10px] text-slate-400 font-bold">
              🚗 Estimasi penggunaan mobil tahun ke-1 hingga ke-5
            </div>
          </div>

          {/* Exporter Block for Offline Single File / GitHub Pages deployment */}
          <div className="border border-indigo-100 rounded-3xl bg-indigo-50/50 p-4 space-y-3.5 mt-2">
            <div className="flex items-start gap-2.5">
              <div className="bg-indigo-100 p-2 text-indigo-600 rounded-xl">
                <FileCode className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-800 tracking-tight">Gunakan di Website Sendiri / GitHub Pages?</h4>
                <p className="text-[10px] leading-relaxed text-slate-500 font-medium">Buka kalkulator versi satu file HTML lengkap tanpa build process (tinggal copy-paste)!</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => setShowExporter(true)}
                className="flex-1 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors rounded-xl shadow-md shadow-indigo-600/10 flex justify-center items-center gap-1.5"
              >
                Tampilkan Source Code
              </button>
            </div>
          </div>

        </div>

        {/* Footer Area */}
        <footer className="bg-slate-50 border-t border-slate-100 p-3 text-center text-[10px] text-slate-400 select-none font-medium">
        </footer>
      </div>

      {/* Exporter Modal Backdrop */}
      {showExporter && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white text-slate-800 rounded-3xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100 animate-slide-up">
            
            {/* Modal Header */}
            <div className="p-5 bg-indigo-700 text-white flex justify-between items-center border-b border-indigo-800">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-indigo-300" />
                <div>
                  <h3 className="font-bold text-sm tracking-tight">Source Code Single-File HTML</h3>
                  <p className="text-[9px] text-indigo-200">Put in index.html & publish to GitHub Pages!</p>
                </div>
              </div>
              <button 
                onClick={() => setShowExporter(false)}
                className="text-indigo-200 hover:text-white font-bold text-xs bg-indigo-800 hover:bg-indigo-900/60 px-2.5 py-1.5 rounded-lg border border-indigo-600/35"
              >
                Tutup
              </button>
            </div>

            {/* Code container */}
            <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-slate-50">
              <div className="flex justify-between items-center bg-amber-50 border border-amber-200/50 p-2.5 rounded-xl text-amber-900 text-[10px] font-medium leading-relaxed shadow-sm">
                <div className="flex gap-1.5 items-start">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <span>Kode di bawah ini adalah file mandiri lengkap. Cukup salin seluruh isinya dan simpan sebagai <strong>index.html</strong> di repositori Anda untuk tayang langsung secara mobile.</span>
                </div>
              </div>
              
              <div className="relative rounded-2xl overflow-hidden shadow-inner border border-slate-200">
                <div className="absolute right-2 top-2 z-10">
                  <button 
                    onClick={handleCopyCode}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-900 text-white font-bold text-[10px] transition-all cursor-pointer backdrop-blur-xs hover:shadow-lg"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400 animate-scale-up" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Tersalin!' : 'Salin Kode'}
                  </button>
                </div>
                <pre className="p-4 bg-slate-950 text-slate-200 text-[10px] font-mono leading-relaxed overflow-x-auto max-h-[45vh]">
                  {generateStandaloneHtml()}
                </pre>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
              <button 
                onClick={handleCopyCode}
                className="flex-1 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors rounded-xl shadow-md shadow-emerald-600/10 flex justify-center items-center gap-1.5"
              >
                {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Tinggi Disalin!' : 'Salin Semua Kode HTML'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
