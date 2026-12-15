import React, { useMemo, useState } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell, 
  Legend,
  ReferenceLine
} from 'recharts';
import { 
  TrendingUp, 
  ShoppingBag, 
  Calendar, 
  PieChart as PieIcon, 
  BarChart3, 
  Sparkles, 
  IndianRupee, 
  ArrowUpRight,
  ArrowDownRight,
  Tag
} from 'lucide-react';
import { Order } from '../types';

interface SpendingInsightsChartProps {
  orders: Order[];
}

interface MonthlyData {
  monthKey: string;
  monthLabel: string;
  year: number;
  spend: number;
  orderCount: number;
  savings: number;
}

const CATEGORY_COLORS = [
  '#059669', // Emerald
  '#10b981', // Green
  '#84cc16', // Lime
  '#f59e0b', // Amber
  '#06b6d4', // Cyan
  '#8b5cf6'  // Purple
];

export const SpendingInsightsChart: React.FC<SpendingInsightsChartProps> = ({ orders }) => {
  const [chartType, setChartType] = useState<'bar' | 'area'>('bar');
  const [activeMetricTab, setActiveMetricTab] = useState<'monthly' | 'categories'>('monthly');

  // Compute monthly spending aggregated from orders
  const { monthlyData, totalSpend, avgMonthlySpend, totalSavings, topItem, categoryBreakdown } = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');

    // Aggregate monthly
    const monthMap = new Map<string, { monthLabel: string; year: number; spend: number; count: number; savings: number; date: Date }>();
    const itemMap = new Map<string, { name: string; count: number; totalSpend: number }>();
    const catMap = new Map<string, number>();

    let sumSpend = 0;
    let sumSavings = 0;

    validOrders.forEach((ord) => {
      const d = new Date(ord.createdAt);
      const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = d.toLocaleString('en-US', { month: 'short' });

      sumSpend += ord.total;
      sumSavings += (ord.discount || 0);

      // Monthly accumulation
      if (!monthMap.has(monthKey)) {
        monthMap.set(monthKey, {
          monthLabel,
          year: d.getFullYear(),
          spend: 0,
          count: 0,
          savings: 0,
          date: d
        });
      }
      const m = monthMap.get(monthKey)!;
      m.spend += ord.total;
      m.count += 1;
      m.savings += (ord.discount || 0);

      // Item & Category accumulation
      ord.items.forEach((it) => {
        const key = it.productName;
        const currentItem = itemMap.get(key) || { name: key, count: 0, totalSpend: 0 };
        currentItem.count += it.quantity;
        currentItem.totalSpend += it.totalPrice;
        itemMap.set(key, currentItem);

        // Approximate category based on produce name keywords
        let cat = 'Daily Vegetables';
        const nameLower = it.productName.toLowerCase();
        if (nameLower.includes('apple') || nameLower.includes('banana') || nameLower.includes('anar') || nameLower.includes('fruit')) {
          cat = 'Fresh Fruits';
        } else if (nameLower.includes('palak') || nameLower.includes('spinach') || nameLower.includes('coriander') || nameLower.includes('pudina') || nameLower.includes('mint')) {
          cat = 'Leafy & Herbs';
        } else if (nameLower.includes('basket') || nameLower.includes('combo') || nameLower.includes('detox')) {
          cat = 'Value Combos';
        } else if (nameLower.includes('broccoli') || nameLower.includes('pepper')) {
          cat = 'Exotic Veggies';
        }

        catMap.set(cat, (catMap.get(cat) || 0) + it.totalPrice);
      });
    });

    // Sort chronologically
    const sortedMonths: MonthlyData[] = Array.from(monthMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, data]) => ({
        monthKey: key,
        monthLabel: `${data.monthLabel} '${String(data.year).slice(-2)}`,
        year: data.year,
        spend: data.spend,
        orderCount: data.count,
        savings: data.savings
      }));

    // Find top item
    let mostOrderedItem = { name: 'Fresh Vegetables Basket', count: 0, totalSpend: 0 };
    itemMap.forEach((v) => {
      if (v.count > mostOrderedItem.count) {
        mostOrderedItem = v;
      }
    });

    // Category breakdown array
    const catArray = Array.from(catMap.entries()).map(([name, value]) => ({
      name,
      value
    }));

    const avg = sortedMonths.length > 0 ? Math.round(sumSpend / sortedMonths.length) : 0;

    return {
      monthlyData: sortedMonths,
      totalSpend: sumSpend,
      avgMonthlySpend: avg,
      totalSavings: sumSavings,
      topItem: mostOrderedItem,
      categoryBreakdown: catArray
    };
  }, [orders]);

  if (monthlyData.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 text-center">
        <TrendingUp className="w-10 h-10 text-slate-300 mx-auto mb-2" />
        <h4 className="font-bold text-slate-800 text-sm">No grocery spending data yet</h4>
        <p className="text-xs text-slate-500 mt-1">
          Complete your first farm harvest order to track monthly consumption patterns.
        </p>
      </div>
    );
  }

  // Calculate MoM trend between last 2 months
  const lastMonth = monthlyData[monthlyData.length - 1];
  const prevMonth = monthlyData.length > 1 ? monthlyData[monthlyData.length - 2] : null;
  const momChange = prevMonth && prevMonth.spend > 0
    ? Math.round(((lastMonth.spend - prevMonth.spend) / prevMonth.spend) * 100)
    : null;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">
              Grocery Consumption & Spending Insights
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Visual breakdown of your kitchen grocery spend across past orders
          </p>
        </div>

        {/* View toggles */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveMetricTab('monthly')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeMetricTab === 'monthly'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Monthly Trend</span>
            </button>
            <button
              onClick={() => setActiveMetricTab('categories')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeMetricTab === 'categories'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PieIcon className="w-3.5 h-3.5" />
              <span>Categories</span>
            </button>
          </div>

          {activeMetricTab === 'monthly' && (
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              <button
                onClick={() => setChartType('bar')}
                className={`px-2 py-1 rounded-lg font-bold transition cursor-pointer ${
                  chartType === 'bar' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                }`}
                title="Bar Chart View"
              >
                Bar
              </button>
              <button
                onClick={() => setChartType('area')}
                className={`px-2 py-1 rounded-lg font-bold transition cursor-pointer ${
                  chartType === 'area' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                }`}
                title="Smooth Area View"
              >
                Area
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
          <span className="text-[11px] text-slate-500 font-semibold block">Total Spent</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-black text-slate-900">₹{totalSpend.toLocaleString()}</span>
          </div>
          <span className="text-[10px] text-emerald-700 font-medium">Across {orders.length} orders</span>
        </div>

        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
          <span className="text-[11px] text-slate-500 font-semibold block">Monthly Average</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-black text-slate-900">₹{avgMonthlySpend.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400">/mo</span>
          </div>
          {momChange !== null && (
            <div className={`text-[10px] font-bold flex items-center gap-0.5 mt-0.5 ${momChange >= 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
              {momChange >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              <span>{Math.abs(momChange)}% vs last month</span>
            </div>
          )}
        </div>

        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
          <span className="text-[11px] text-slate-500 font-semibold block">Total Savings</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-black text-emerald-700">₹{totalSavings.toLocaleString()}</span>
          </div>
          <span className="text-[10px] text-emerald-800 font-medium flex items-center gap-0.5">
            <Tag className="w-2.5 h-2.5" />
            Promo codes & discounts
          </span>
        </div>

        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
          <span className="text-[11px] text-slate-500 font-semibold block">Top Grocery Pick</span>
          <p className="font-bold text-xs text-slate-900 truncate mt-1">
            {topItem.name}
          </p>
          <span className="text-[10px] text-slate-500 font-medium">
            Ordered {topItem.count} times
          </span>
        </div>
      </div>

      {/* Main Chart Section */}
      <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            {activeMetricTab === 'monthly'
              ? 'Monthly Grocery Expenditure (₹)'
              : 'Produce Category Share'}
          </span>

          {activeMetricTab === 'monthly' && (
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" />
                Monthly Total
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-amber-500 inline-block" />
                Average (₹{avgMonthlySpend})
              </span>
            </div>
          )}
        </div>

        {/* Recharts Container */}
        <div className="h-64 w-full">
          {activeMetricTab === 'monthly' ? (
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="monthLabel" 
                    tick={{ fill: '#64748b', fontSize: 11 }} 
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fill: '#64748b', fontSize: 11 }} 
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `₹${val}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine 
                    y={avgMonthlySpend} 
                    stroke="#f59e0b" 
                    strokeDasharray="3 3" 
                    label={{ value: `Avg ₹${avgMonthlySpend}`, position: 'top', fill: '#d97706', fontSize: 10, fontWeight: 700 }}
                  />
                  <Bar 
                    dataKey="spend" 
                    fill="#059669" 
                    radius={[8, 8, 0, 0]} 
                    maxBarSize={48}
                  />
                </BarChart>
              ) : (
                <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="monthLabel" 
                    tick={{ fill: '#64748b', fontSize: 11 }} 
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fill: '#64748b', fontSize: 11 }} 
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `₹${val}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine 
                    y={avgMonthlySpend} 
                    stroke="#f59e0b" 
                    strokeDasharray="3 3" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="spend" 
                    stroke="#059669" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#spendGradient)" 
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }: any) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`}
                  labelLine={false}
                >
                  {categoryBreakdown.map((_, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip content={<CategoryTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Consumption Advice & Pattern Insights */}
      <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100 flex items-start gap-3 text-xs text-emerald-950">
        <Sparkles className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="font-bold">Consumption Pattern Insights</h4>
          <p className="text-emerald-900 leading-relaxed text-[11px]">
            Your highest consumption category is <strong>Daily Vegetables & Weekly Staples</strong>. You consistently order weekly around <strong>6:00 AM – 9:00 AM</strong>, ensuring maximum morning farm freshness. Using bundle packs and monthly coupon codes has saved you a total of <strong>₹{totalSavings}</strong>!
          </p>
        </div>
      </div>
    </div>
  );
};

// Custom Tooltip Component for Monthly Chart
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data: MonthlyData = payload[0].payload;
    return (
      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1">
        <p className="font-extrabold text-amber-300 border-b border-slate-700 pb-1">
          {data.monthLabel}
        </p>
        <div className="flex justify-between gap-4 pt-0.5">
          <span className="text-slate-300">Total Spent:</span>
          <span className="font-black text-emerald-400">₹{data.spend}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-slate-300">Orders:</span>
          <span className="font-bold text-white">{data.orderCount} deliveries</span>
        </div>
        {data.savings > 0 && (
          <div className="flex justify-between gap-4 text-emerald-300 font-semibold">
            <span>Discounts Saved:</span>
            <span>₹{data.savings}</span>
          </div>
        )}
      </div>
    );
  }
  return null;
};

// Custom Tooltip Component for Category Pie Chart
const CategoryTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-slate-900 text-white p-2.5 rounded-xl shadow-xl border border-slate-700 text-xs">
        <p className="font-bold text-slate-200">{data.name}</p>
        <p className="font-extrabold text-emerald-400 mt-0.5">
          ₹{data.value}
        </p>
      </div>
    );
  }
  return null;
};
