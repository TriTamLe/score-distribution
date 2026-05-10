```ts
import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Label,
  Cell
} from 'recharts';
import {
  Plus,
  Trash2,
  FileText,
  Calculator,
  BarChart3,
  Target,
  Upload,
  Info,
  Calendar,
  Layers,
  GraduationCap,
  X,
  CheckCircle2,
  AlertCircle,
  Search,
  Tag,
  Eye,
  EyeOff,
  BookOpen
} from 'lucide-react';

const App = () => {
  // --- Constants & Labels ---
  const SCORE_BINS = Array.from({ length: 31 }, (_, i) => 30 - i);

  const getBinLabel = (val) => {
    if (val === 30) return "30";
    return `${val}-${val + 0.95}`;
  };

  const initialData = [
    { year: '2018', values: [0, 0, 4, 2, 130, 577, 1534, 3123, 5207, 8328, 12556, 18079, 23948, 30669, 36615, 41168, 42810, 39929, 33414, 25535, 18389, 12604, 7922, 3984, 1377, 284, 32, 2, 2, 0, 1], cutoffs: [] },
    { year: '2019', values: [0, 6, 52, 24, 1627, 3859, 6552, 10197, 14379, 19386, 24051, 29196, 32941, 34608, 32897, 28871, 23467, 18522, 13813, 9913, 6982, 4472, 3038, 1613, 609, 119, 10, 1, 0, 0, 5], cutoffs: [] },
    { year: '2020', values: [0, 21, 249, 51, 5638, 10120, 15188, 20397, 27387, 33008, 35906, 34175, 29114, 22698, 16609, 11500, 7595, 5013, 3081, 1856, 1071, 579, 332, 187, 72, 12, 3, 0, 0, 0, 2], cutoffs: [] },
    { year: '2021', values: [0, 2, 617, 11853, 14586, 24296, 30573, 33553, 35061, 35377, 33887, 30440, 25850, 20381, 15302, 10834, 7223, 4407, 2539, 1376, 700, 346, 156, 59, 21, 6, 1, 0, 0, 0, 1], cutoffs: [] },
    { year: '2022', values: [0, 3, 426, 4800, 7350, 13597, 19693, 25958, 31129, 35075, 36756, 34916, 30102, 23807, 18208, 12553, 8392, 5143, 3105, 1751, 857, 418, 165, 63, 31, 3, 1, 0, 0, 0, 1], cutoffs: [] },
    { year: '2023', values: [0, 1, 262, 2642, 6689, 14191, 21103, 26988, 31939, 35189, 36386, 34660, 29702, 23912, 18134, 13036, 8873, 5566, 3287, 1757, 895, 398, 170, 54, 16, 2, 0, 0, 0, 0, 0], cutoffs: [] },
    { year: '2024', values: [0, 0, 193, 1927, 7559, 16541, 24804, 30813, 35464, 38408, 37587, 33921, 28498, 22563, 17360, 12809, 8879, 5747, 3385, 1735, 930, 376, 149, 46, 19, 1, 0, 0, 0, 0, 0], cutoffs: [] },
    {
      year: '2025',
      values: [0, 1, 231, 1946, 2217, 3972, 6375, 8334, 10519, 12242, 13811, 14860, 15106, 14606, 12764, 11040, 8480, 5999, 3762, 2068, 1013, 375, 154, 44, 9, 2, 0, 0, 0, 0, 0],
      cutoffs: [
        { id: 1, code: "DUT-7420201", name: "Công nghệ sinh học", score: 21.5, visible: true },
        { id: 2, code: "DUT-7420201A", name: "Công nghệ sinh học Y Dược", score: 23.48, visible: true },
        { id: 3, code: "DUT-7480106", name: "Kỹ thuật máy tính", score: 25.25, visible: true },
        { id: 4, code: "DUT-7480118VM", name: "Hệ thống Nhúng và IoT", score: 23.68, visible: true },
        { id: 5, code: "DUT-7480201", name: "Công nghệ thông tin", score: 25.57, visible: true },
        { id: 6, code: "DUT-7480201A", name: "CNTT (Ngoại ngữ Nhật)", score: 22.5, visible: true },
        { id: 7, code: "DUT-7480201B", name: "Khoa học dữ liệu & AI", score: 27.2, visible: true },
        { id: 8, code: "DUT-7510105", name: "Vật liệu xây dựng", score: 18.85, visible: true },
        { id: 9, code: "DUT-7510202", name: "Chế tạo máy", score: 22.5, visible: true },
        { id: 10, code: "DUT-7510601", name: "Quản lý công nghiệp", score: 22.93, visible: true },
        { id: 11, code: "DUT-7510701", name: "Dầu khí & Khai thác", score: 21.35, visible: true },
        { id: 12, code: "DUT-7520103A", name: "Cơ khí động lực", score: 23.65, visible: true },
        { id: 13, code: "DUT-7520103B", name: "Cơ khí hàng không", score: 23.33, visible: true },
        { id: 14, code: "DUT-7520114", name: "Kỹ thuật Cơ điện tử", score: 24.93, visible: true },
        { id: 15, code: "DUT-7520115", name: "Kỹ thuật nhiệt", score: 22, visible: true },
        { id: 16, code: "DUT-7520115A", name: "Quản lý Năng lượng", score: 21, visible: true },
        { id: 17, code: "DUT-7520118", name: "Kỹ thuật hệ thống CN", score: 21.27, visible: true },
        { id: 18, code: "DUT-7520122", name: "Kỹ thuật Tàu thủy", score: 19.3, visible: true },
        { id: 19, code: "DUT-7520130", name: "Kỹ thuật ô tô", score: 23.56, visible: true },
        { id: 20, code: "DUT-7520201", name: "Kỹ thuật Điện", score: 23.55, visible: true },
        { id: 21, code: "DUT-7520207", name: "ĐT - Viễn thông", score: 24.65, visible: true },
        { id: 22, code: "DUT-7520207A", name: "Vi điện tử - Thiết kế vi mạch", score: 27, visible: true },
        { id: 23, code: "DUT-7520207VM", name: "ĐT Viễn thông (Việt - Mỹ)", score: 23.09, visible: true },
        { id: 24, code: "DUT-7520216", name: "Điều khiển & Tự động hóa", score: 26.13, visible: true },
        { id: 25, code: "DUT-7520301", name: "Kỹ thuật hóa học", score: 24.17, visible: true },
        { id: 26, code: "DUT-7520320", name: "Kỹ thuật môi trường", score: 18.1, visible: true },
        { id: 27, code: "DUT-7540101", name: "Công nghệ thực phẩm", score: 21.1, visible: true },
        { id: 28, code: "DUT-7580201", name: "Xây dựng dân dụng", score: 19.5, visible: true },
        { id: 29, code: "DUT-7580201A", name: "Tin học xây dựng", score: 19.1, visible: true },
        { id: 30, code: "DUT-7580201B", name: "Đô thị thông minh", score: 19.6, visible: true },
        { id: 31, code: "DUT-7580201C", name: "AI trong xây dựng", score: 20.25, visible: true },
        { id: 32, code: "DUT-7580202", name: "XD công trình thủy", score: 16.5, visible: true },
        { id: 33, code: "DUT-7580205", name: "XD công trình giao thông", score: 18, visible: true },
        { id: 34, code: "DUT-7580205A", name: "Đường sắt tốc độ cao", score: 17.25, visible: true },
        { id: 35, code: "DUT-7580210", name: "Kỹ thuật cơ sở hạ tầng", score: 18.2, visible: true },
        { id: 36, code: "DUT-7580301", name: "Kinh tế xây dựng", score: 20.39, visible: true },
        { id: 37, code: "DUT-7850101", name: "Quản lý tài nguyên & MT", score: 19.35, visible: true },
        { id: 38, code: "DUT-PFIEV", name: "Kỹ sư chất lượng cao PFIEV", score: 21.38, visible: true }
      ]
    }
  ];

  // --- State ---
  const [years, setYears] = useState(initialData.map(d => ({
    id: d.year,
    label: `Năm ${d.year}`,
    data: Object.fromEntries(SCORE_BINS.map((bin, idx) => [bin, d.values[idx]])),
    rawScores: [],
    cutoffs: d.cutoffs || []
  })));

  const [activeYearId, setActiveYearId] = useState('2025');
  const [importText, setImportText] = useState('');
  const [lookupScore, setLookupScore] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);

  const [newCutoffCode, setNewCutoffCode] = useState('');
  const [newCutoffName, setNewCutoffName] = useState('');
  const [newCutoffScore, setNewCutoffScore] = useState('');

  const activeYear = useMemo(() =>
    years.find(y => y.id === activeYearId) || years[years.length - 1],
  [years, activeYearId]);

  const stats = useMemo(() => {
    let totalCount = 0;
    let sumScores = 0;
    SCORE_BINS.forEach(bin => {
      const count = activeYear.data[bin] || 0;
      totalCount += count;
      const midPoint = bin === 30 ? 30 : bin + 0.5;
      sumScores += midPoint * count;
    });
    if (totalCount === 0) return { mean: 0, sd: 0, total: 0 };
    const mean = sumScores / totalCount;
    let varianceSum = 0;
    SCORE_BINS.forEach(bin => {
      const count = activeYear.data[bin] || 0;
      const midPoint = bin === 30 ? 30 : bin + 0.5;
      varianceSum += count * Math.pow(midPoint - mean, 2);
    });
    return { mean, sd: Math.sqrt(varianceSum / totalCount), total: totalCount };
  }, [activeYear]);

  const chartData = useMemo(() => {
    return [...SCORE_BINS].reverse().map(bin => ({
      bin: bin,
      label: getBinLabel(bin),
      count: activeYear.data[bin] || 0
    }));
  }, [activeYear]);

  const parsedLookupScore = useMemo(() => {
    const val = parseFloat(lookupScore.replace(',', '.'));
    return isNaN(val) ? null : val;
  }, [lookupScore]);

  const eligibleMajors = useMemo(() => {
    if (parsedLookupScore === null) return [];
    return activeYear.cutoffs
      .filter(c => parsedLookupScore >= c.score)
      .sort((a, b) => b.score - a.score);
  }, [activeYear.cutoffs, parsedLookupScore]);

  // --- Handlers ---
  const addYear = () => {
    const newYearId = Date.now().toString();
    setYears(prev => [...prev, {
      id: newYearId, label: `Năm mới`, data: Object.fromEntries(SCORE_BINS.map(b => [b, 0])), rawScores: [], cutoffs: []
    }]);
    setActiveYearId(newYearId);
  };

  const deleteYear = (id) => {
    if (years.length === 1) return;
    const newYears = years.filter(y => y.id !== id);
    setYears(newYears);
    setActiveYearId(newYears[newYears.length - 1].id);
  };

  const updateBinValue = (bin, value) => {
    const val = parseInt(value.replace(/[^0-9]/g, '')) || 0;
    setYears(prev => prev.map(y =>
      y.id === activeYearId ? { ...y, data: { ...y.data, [bin]: val }, rawScores: [] } : y
    ));
  };

  const handleImportText = () => {
    const cleanText = importText.replace(/,/g, '.');
    const scores = cleanText.split(/[,\s\n\t]+/).map(s => parseFloat(s)).filter(s => !isNaN(s) && s >= 0 && s <= 30);
    const newData = Object.fromEntries(SCORE_BINS.map(b => [b, 0]));
    scores.forEach(s => {
      const bin = s === 30 ? 30 : Math.floor(s);
      newData[bin] = (newData[bin] || 0) + 1;
    });
    setYears(prev => prev.map(y => y.id === activeYearId ? { ...y, data: newData, rawScores: scores } : y));
    setImportText('');
    setShowImportModal(false);
  };

  const handleAddCutoff = () => {
    if (!newCutoffName || !newCutoffScore) return;
    const scoreVal = parseFloat(newCutoffScore.replace(',', '.'));
    if (isNaN(scoreVal) || scoreVal < 0 || scoreVal > 30) return;
    setYears(prev => prev.map(y => y.id === activeYearId ? {
      ...y,
      cutoffs: [...y.cutoffs, {
        id: Date.now(),
        code: newCutoffCode || "N/A",
        name: newCutoffName,
        score: scoreVal,
        visible: true
      }]
    } : y));
    setNewCutoffCode('');
    setNewCutoffName('');
    setNewCutoffScore('');
  };

  const handleRemoveCutoff = (cutoffId) => {
    setYears(prev => prev.map(y => y.id === activeYearId ? { ...y, cutoffs: y.cutoffs.filter(c => c.id !== cutoffId) } : y));
  };

  const toggleCutoffVisibility = (cutoffId) => {
    setYears(prev => prev.map(y => y.id === activeYearId ? {
      ...y,
      cutoffs: y.cutoffs.map(c => c.id === cutoffId ? { ...c, visible: !c.visible } : c)
    } : y));
  };

  // --- NEW: Toggle All Cutoffs Logic ---
  const allVisible = useMemo(() => {
    if (activeYear.cutoffs.length === 0) return false;
    return activeYear.cutoffs.some(c => c.visible); // If at least one is visible, icon represents "Hide All"
  }, [activeYear.cutoffs]);

  const toggleAllCutoffs = () => {
    const targetState = !allVisible;
    setYears(prev => prev.map(y => {
      if (y.id === activeYearId) {
        return {
          ...y,
          cutoffs: y.cutoffs.map(c => ({ ...c, visible: targetState }))
        };
      }
      return y;
    }));
  };

  const getPercentile = (score) => {
    if (stats.total === 0) return 0;
    let countAbove = 0;
    if (activeYear.rawScores.length > 0) {
      countAbove = activeYear.rawScores.filter(s => s >= score).length;
    } else {
      SCORE_BINS.forEach(bin => {
        if (bin > score) countAbove += activeYear.data[bin] || 0;
        else if (bin === Math.floor(score)) countAbove += (activeYear.data[bin] || 0) * (bin + 1 - score);
      });
    }
    return ((countAbove / stats.total) * 100).toFixed(2);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <header className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-200">
              <BarChart3 className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none mb-1 uppercase">
                Phân Tích Phổ Điểm & Tuyển Sinh
              </h1>
              <p className="text-slate-500 font-medium italic">Công cụ trực quan hóa dữ liệu và dự đoán trúng tuyển</p>
            </div>
          </div>
        </header>

        {/* Year Selection */}
        <nav className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-2 overflow-hidden">
          <div className="px-4 py-2 bg-slate-50 border-r border-slate-100 hidden md:flex items-center gap-2 text-slate-400">
            <Layers className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Năm</span>
          </div>
          <div className="flex-1 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide px-2">
            {years.map(y => (
              <button
                key={y.id}
                onClick={() => setActiveYearId(y.id)}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                  activeYearId === y.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-100 transform scale-105' : 'bg-white text-slate-600 hover:bg-slate-50 border border-transparent hover:border-slate-200'
                }`}
              >
                <Calendar className={`w-4 h-4 ${activeYearId === y.id ? 'text-blue-100' : 'text-slate-400'}`} />
                {y.label}
              </button>
            ))}
          </div>
          <div className="px-2 border-l border-slate-100 flex gap-2">
            <button onClick={addYear} className="p-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all shadow-md active:scale-95"><Plus className="w-5 h-5" /></button>
          </div>
        </nav>

        {/* Biểu đồ */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <h3 className="font-black text-xl text-slate-800 flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-blue-500" />
                Phổ điểm và Tuyển sinh {activeYear.label}
              </h3>
              <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-wider italic">Mã ngành đang hiển thị: {activeYear.cutoffs.filter(c => c.visible).length} ngành</p>
            </div>
            <div className="flex flex-wrap gap-4 text-[10px] sm:text-xs">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-red-500 rounded-sm"></div><span className="font-bold text-slate-600">Trung bình</span></div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-teal-500 rounded-sm"></div><span className="font-bold text-slate-600">Điểm chuẩn</span></div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-green-500 opacity-40 rounded-sm"></div><span className="font-bold text-slate-600">$\pm\sigma$</span></div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-amber-500 rounded-sm"></div><span className="font-bold text-slate-600">Bạn</span></div>
            </div>
          </div>

          <div className="h-[500px] w-full">
            {stats.total > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 40, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="bin" type="number" domain={[0, 30]} ticks={[0, 5, 10, 15, 20, 25, 30]} stroke="#94a3b8" fontSize={12} fontWeight="bold" tick={{ dy: 10 }} />
                  <YAxis stroke="#94a3b8" fontSize={12} fontWeight="bold" tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(0)}k` : val} />
                  <Tooltip content={({ active, payload }) => active && payload && payload.length ? (
                    <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-700">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{payload[0].payload.label}</p>
                      <p className="text-lg font-black">{payload[0].value.toLocaleString('vi-VN')} thí sinh</p>
                    </div>
                  ) : null} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={16}>
                    {chartData.map((entry, index) => <Cell key={`cell-${index}`} fillOpacity={0.7} className="hover:fill-blue-600 transition-all duration-300" />)}
                  </Bar>

                  {/* Standard Deviation Lines */}
                  {[1, 2, 3, -1, -2, -3].map(val => {
                    const sdValue = stats.mean + val * stats.sd;
                    if (sdValue >= 0 && sdValue <= 30) {
                      return (
                        <ReferenceLine
                          key={`sd-${val}`}
                          x={sdValue}
                          stroke={val > 0 ? "#22c55e" : "#a855f7"}
                          strokeOpacity={0.4}
                          strokeWidth={1}
                        >
                          <Label value={`${val > 0 ? '+' : ''}${val}σ`} position="top" fontSize={10} fill={val > 0 ? "#22c55e" : "#a855f7"} fontWeight="bold" />
                        </ReferenceLine>
                      );
                    }
                    return null;
                  })}

                  {/* Cutoff lines - ONLY CODE ON CHART */}
                  {activeYear.cutoffs.filter(c => c.visible).map(cutoff => (
                    <ReferenceLine key={cutoff.id} x={cutoff.score} stroke="#14b8a6" strokeWidth={1} strokeDasharray="3 3">
                      <Label value={cutoff.code} position="top" fill="#0d9488" fontSize={7} fontWeight="black" offset={10} angle={-45} />
                    </ReferenceLine>
                  ))}

                  {/* Mean Line */}
                  <ReferenceLine x={stats.mean} stroke="#ef4444" strokeDasharray="5 5" strokeWidth={2}>
                    <Label value={`TB: ${stats.mean.toFixed(2)}`} position="insideTop" fill="#ef4444" fontSize={11} fontWeight="black" dy={-30} />
                  </ReferenceLine>

                  {/* User Position Line */}
                  {parsedLookupScore !== null && (
                    <ReferenceLine x={parsedLookupScore} stroke="#f59e0b" strokeWidth={3}>
                      <Label value={`BẠN: ${parsedLookupScore}`} position="top" fill="#f59e0b" fontSize={12} fontWeight="black" dy={-20} />
                    </ReferenceLine>
                  )}
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="h-full flex items-center justify-center text-slate-400 bg-slate-50 rounded-3xl border border-dashed border-slate-200"><p className="font-bold">Chưa có dữ liệu</p></div>}
          </div>
        </section>

        {/* Sidebar Tools & Table */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-6">
            {/* Quick Stats Card */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <h3 className="font-bold flex items-center gap-2 border-b pb-3 text-slate-700 uppercase text-xs tracking-widest"><Calculator className="w-4 h-4 text-blue-500" />Thống kê</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-blue-50 p-3 rounded-2xl border border-blue-100">
                  <p className="text-[9px] text-blue-600 font-black uppercase mb-1">Trung bình</p>
                  <p className="text-lg font-black text-blue-900">{stats.mean.toFixed(2)}</p>
                </div>
                <div className="bg-purple-50 p-3 rounded-2xl border border-purple-100">
                  <p className="text-[9px] text-purple-600 font-black uppercase mb-1">Độ lệch σ</p>
                  <p className="text-lg font-black text-purple-900">{stats.sd.toFixed(2)}</p>
                </div>
                <div className="bg-slate-900 p-4 rounded-2xl col-span-2 text-center shadow-lg">
                  <p className="text-[9px] text-slate-400 font-bold uppercase mb-1 tracking-widest">Tổng thí sinh</p>
                  <p className="text-2xl font-black text-white">{stats.total.toLocaleString('vi-VN')}</p>
                </div>
              </div>
            </div>

            {/* Prediction Module */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <h3 className="font-bold flex items-center gap-2 border-b pb-3 text-slate-700 uppercase text-xs tracking-widest"><Target className="w-4 h-4 text-amber-500" />Tra cứu cá nhân</h3>
              <div className="relative">
                <input
                  type="text"
                  value={lookupScore}
                  onChange={(e) => setLookupScore(e.target.value)}
                  placeholder="Nhập điểm thi..."
                  className="w-full px-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-amber-500 outline-none font-black text-sm shadow-inner"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              </div>

              {lookupScore !== '' && stats.total > 0 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 shadow-sm shadow-amber-100/50">
                    <p className="text-[10px] font-black text-amber-600 uppercase mb-1">Thứ hạng</p>
                    <p className="text-2xl font-black text-amber-900 leading-none">Top {getPercentile(parseFloat(lookupScore.replace(',', '.')))}%</p>
                    <p className="text-[9px] text-amber-600 mt-1 font-bold italic opacity-80">Khoảng {Math.floor(stats.total * parseFloat(getPercentile(parseFloat(lookupScore.replace(',', '.')))) / 100).toLocaleString('vi-VN')} bạn đứng trên.</p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 px-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                      Ngành có thể đỗ ({eligibleMajors.length})
                    </h4>
                    <div className="max-h-[250px] overflow-y-auto pr-1 space-y-2 scrollbar-thin">
                      {eligibleMajors.length > 0 ? (
                        eligibleMajors.map(major => (
                          <div key={major.id} className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl hover:shadow-sm transition-all">
                            <p className="text-[9px] font-black text-emerald-600 mb-0.5">{major.code}</p>
                            <p className="text-[10px] font-bold text-emerald-800 leading-tight mb-1 truncate">{major.name}</p>
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-black text-emerald-900">{major.score}đ</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center">
                          <AlertCircle className="w-5 h-5 text-slate-300 mx-auto mb-2" />
                          <p className="text-[10px] text-slate-400 font-medium">Chưa đạt ngưỡng đỗ ngành nào.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Manager Module */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="font-bold flex items-center gap-2 text-slate-700 uppercase text-xs tracking-widest">
                  <BookOpen className="w-4 h-4 text-teal-500" />
                  Quản lý ngành học
                </h3>
                {/* Global Toggle Button */}
                <button
                  onClick={toggleAllCutoffs}
                  className={`p-1.5 rounded-lg transition-all flex items-center gap-1.5 text-[10px] font-bold border ${
                    allVisible
                    ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                    : 'bg-white text-slate-500 border-slate-200 hover:border-teal-400 hover:text-teal-600'
                  }`}
                  title={allVisible ? "Ẩn tất cả ngành trên biểu đồ" : "Hiện tất cả ngành trên biểu đồ"}
                >
                  {allVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  {allVisible ? "Hiện tất cả" : "Ẩn tất cả"}
                </button>
              </div>

              <div className="space-y-2">
                <input type="text" value={newCutoffCode} onChange={(e) => setNewCutoffCode(e.target.value)} placeholder="Mã ngành..." className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
                <input type="text" value={newCutoffName} onChange={(e) => setNewCutoffName(e.target.value)} placeholder="Tên ngành..." className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
                <div className="flex gap-2">
                  <input type="text" value={newCutoffScore} onChange={(e) => setNewCutoffScore(e.target.value)} placeholder="Điểm" className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
                  <button onClick={handleAddCutoff} className="px-3 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 shadow-sm"><Plus className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
                {activeYear.cutoffs.map(cutoff => (
                  <div key={cutoff.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 group transition-all hover:border-teal-200">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 truncate pr-2">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-[10px] font-black text-slate-400 uppercase truncate">{cutoff.code}</p>
                          <span className="text-[10px] font-black text-teal-600 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
                            {cutoff.score}đ
                          </span>
                        </div>
                        <p className="text-[11px] font-bold text-slate-700 leading-tight" title={cutoff.name}>
                          {cutoff.name}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={() => toggleCutoffVisibility(cutoff.id)}
                          className={`p-1.5 rounded-lg transition-colors ${cutoff.visible ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-200 text-slate-400'}`}
                          title={cutoff.visible ? "Đang hiện trên biểu đồ" : "Đang ẩn khỏi biểu đồ"}
                        >
                          {cutoff.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleRemoveCutoff(cutoff.id)}
                          className="p-1.5 text-rose-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {activeYear.cutoffs.length === 0 && (
                  <p className="text-[10px] text-slate-400 text-center py-6 italic font-medium">Chưa có dữ liệu ngành học nào.</p>
                )}
              </div>
            </div>

            <button onClick={() => setShowImportModal(true)} className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-100"><Upload className="w-5 h-5" />Phổ điểm</button>
          </div>

          {/* Table Area */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-5 border-b bg-slate-50/50 flex justify-between items-center">
                <h3 className="font-black flex items-center gap-2 text-slate-700 uppercase text-xs tracking-widest"><FileText className="w-4 h-4 text-blue-500" />Chi tiết phổ điểm {activeYear.label}</h3>
              </div>
              <div className="overflow-x-auto max-h-[850px] scrollbar-thin">
                <table className="w-full text-sm text-left">
                  <thead className="bg-white text-slate-400 border-b sticky top-0 z-10">
                    <tr><th className="px-8 py-4 text-[9px] font-black uppercase tracking-widest">Khoảng điểm</th><th className="px-8 py-4 text-[9px] font-black uppercase tracking-widest">Số thí sinh</th><th className="px-8 py-4 text-[9px] font-black uppercase tracking-widest text-right">Tỷ lệ</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {SCORE_BINS.map(bin => (
                      <tr key={bin} className="group hover:bg-slate-50/80 transition-colors">
                        <td className="px-8 py-3 font-black text-slate-700">{getBinLabel(bin)}</td>
                        <td className="px-8 py-3"><input type="text" value={(activeYear.data[bin] || 0).toLocaleString('vi-VN')} onChange={(e) => updateBinValue(bin, e.target.value)} className="w-full max-w-[120px] px-3 py-1.5 bg-white border border-slate-200 rounded-lg outline-none font-bold text-slate-600 text-xs" /></td>
                        <td className="px-8 py-3 flex flex-col items-end gap-1">
                          <span className="font-black text-slate-800 text-xs">{stats.total > 0 ? ((activeYear.data[bin] / stats.total) * 100).toFixed(2) : '0'}%</span>
                          <div className="w-20 h-1 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-500 opacity-60" style={{ width: `${stats.total > 0 ? (activeYear.data[bin] / stats.total) * 100 : 0}%` }}></div></div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-2xl overflow-hidden">
            <div className="p-8 border-b flex justify-between items-center bg-slate-50/50">
              <h3 className="text-2xl font-black text-slate-800">Nhập liệu nhanh</h3>
              <button onClick={() => setShowImportModal(false)} className="p-2 hover:bg-slate-200 rounded-full"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-8 space-y-4">
              <textarea rows="8" value={importText} onChange={(e) => setImportText(e.target.value)} placeholder="Dán dãy điểm tại đây..." className="w-full p-6 border border-slate-200 rounded-[24px] outline-none font-mono text-sm bg-slate-50/30 shadow-inner"></textarea>
              <div className="flex justify-end gap-4"><button onClick={() => setShowImportModal(false)} className="px-8 py-3 font-bold text-slate-400">Hủy</button><button onClick={handleImportText} className="px-10 py-3 bg-blue-600 text-white rounded-xl font-black shadow-lg shadow-blue-200 transform hover:-translate-y-1 transition-all">Xử lý ngay</button></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
```
