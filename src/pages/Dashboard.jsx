import { useEffect, useState } from "react";
import {
    ShoppingCart,
    DollarSign,
    TrendingUp,
    Package,
    AlertTriangle,
    RefreshCw,
    Activity
} from "lucide-react";
import api from "../api/axios";

export default function Dashboard() {

    // =====================================================
    // STATE MANAGEMENT (Unchanged)
    // =====================================================
    const [daily, setDaily] = useState({
        grossSales: 0,
        returns: 0,
        netSales: 0,
        grossProfit: 0,
        returnedProfit: 0,
        netProfit: 0,
        salesCount: 0,
        returnsCount: 0,
    });

    const [monthly, setMonthly] = useState({
        grossSales: 0,
        returns: 0,
        netSales: 0,
        grossProfit: 0,
        returnedProfit: 0,
        netProfit: 0,
        salesCount: 0,
        returnsCount: 0,
    });

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // =====================================================
    // LOAD DASHBOARD (Unchanged)
    // =====================================================
    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [dailyResponse, monthlyResponse, productsResponse] = await Promise.all([
                api.get("/reports/daily"),
                api.get("/reports/monthly"),
                api.get("/products"),
            ]);

            const dailyData = dailyResponse.data || {};
            setDaily({
                grossSales: Number(dailyData.grossSales) || 0,
                returns: Number(dailyData.returns) || 0,
                netSales: Number(dailyData.netSales) || 0,
                grossProfit: Number(dailyData.grossProfit) || 0,
                returnedProfit: Number(dailyData.returnedProfit) || 0,
                netProfit: Number(dailyData.netProfit) || 0,
                salesCount: Number(dailyData.salesCount) || 0,
                returnsCount: Number(dailyData.returnsCount) || 0,
            });

            const monthlyData = monthlyResponse.data || {};
            setMonthly({
                grossSales: Number(monthlyData.grossSales) || 0,
                returns: Number(monthlyData.returns) || 0,
                netSales: Number(monthlyData.netSales) || 0,
                grossProfit: Number(monthlyData.grossProfit) || 0,
                returnedProfit: Number(monthlyData.returnedProfit) || 0,
                netProfit: Number(monthlyData.netProfit) || 0,
                salesCount: Number(monthlyData.salesCount) || 0,
                returnsCount: Number(monthlyData.returnsCount) || 0,
            });

            if (Array.isArray(productsResponse.data)) {
                setProducts(productsResponse.data);
            } else {
                setProducts([]);
            }

        } catch (error) {
            console.error("Dashboard error:", error);
            if (error.response?.status === 401) {
                setError("Session expired. Please login again.");
            } else {
                setError(error.response?.data?.message || "Failed to load dashboard.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    // =====================================================
    // CALCULATIONS & FORMATTING (Unchanged)
    // =====================================================
    const lowStockProducts = products.filter((product) => {
        const quantity = Number(product.quantity) || 0;
        const configuredLevel = Number(product.lowStockLevel);
        const lowStockLevel = Number.isFinite(configuredLevel) ? configuredLevel : 3;
        return quantity <= lowStockLevel;
    });

    const totalProducts = products.length;

    const money = (value) => {
        return Number(value || 0).toLocaleString("en-LK", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    // =====================================================
    // LOADING & ERROR UI
    // =====================================================
    if (loading) {
        return (
            <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 font-sans">
                <div className="mb-8">
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Executive Dashboard</h2>
                    <p className="text-sm text-slate-500 mt-1 font-medium">Aggregating system data...</p>
                </div>
                <div className="flex flex-col items-center justify-center py-32 bg-white rounded-2xl border border-slate-200 shadow-sm">
                    <span className="w-10 h-10 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-4"></span>
                    <p className="font-bold text-slate-700">Loading Analytics</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 font-sans">
                <div className="mb-8">
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Executive Dashboard</h2>
                </div>
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 shadow-sm flex flex-col items-start gap-4">
                    <div className="flex items-center gap-3 text-rose-700">
                        <AlertTriangle size={24} />
                        <div>
                            <p className="font-bold">System Error</p>
                            <p className="text-sm mt-0.5">{error}</p>
                        </div>
                    </div>
                    <button
                        onClick={loadDashboard}
                        className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-slate-800 transition-colors active:scale-95 flex items-center gap-2"
                    >
                        <RefreshCw size={16} />
                        Retry Connection
                    </button>
                </div>
            </div>
        );
    }

    // =====================================================
    // PREMIUM MAIN DASHBOARD UI
    // =====================================================
    return (
        <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 font-sans text-slate-800">

            {/* --- HEADER --- */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                        Executive Dashboard
                    </h2>
                    <p className="text-sm font-medium text-slate-500 mt-1">
                        Real-time overview of business performance
                    </p>
                </div>

                <button
                    onClick={loadDashboard}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-xl shadow-sm hover:bg-slate-50 transition-all active:scale-[0.98]"
                    title="Refresh Data"
                >
                    <RefreshCw size={16} className="text-slate-400" />
                    Sync Data
                </button>
            </div>

            {/* --- TOP KPI WIDGETS --- */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">

                {/* Sales Widget */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Today's Net Sales</p>
                            <h3 className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
                                <span className="text-base text-slate-400 font-bold mr-1">Rs.</span>
                                {money(daily.netSales)}
                            </h3>
                        </div>
                        <div className="bg-indigo-50 p-2.5 rounded-xl border border-indigo-100">
                            <ShoppingCart size={20} className="text-indigo-600" />
                        </div>
                    </div>
                </div>

                {/* Profit Widget */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Today's Net Profit</p>
                            <h3 className="text-2xl font-black text-emerald-600 mt-1 tracking-tight">
                                <span className="text-base text-emerald-400 font-bold mr-1">Rs.</span>
                                {money(daily.netProfit)}
                            </h3>
                        </div>
                        <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
                            <TrendingUp size={20} className="text-emerald-600" />
                        </div>
                    </div>
                </div>

                {/* Transactions Widget */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Transactions Today</p>
                            <h3 className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
                                {daily.salesCount} <span className="text-sm text-slate-400 font-bold ml-1">Bills</span>
                            </h3>
                        </div>
                        <div className="bg-sky-50 p-2.5 rounded-xl border border-sky-100">
                            <DollarSign size={20} className="text-sky-600" />
                        </div>
                    </div>
                </div>

                {/* Inventory Widget */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Active Catalog</p>
                            <h3 className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
                                {totalProducts} <span className="text-sm text-slate-400 font-bold ml-1">Items</span>
                            </h3>
                        </div>
                        <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-100">
                            <Package size={20} className="text-amber-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* --- FINANCIAL REPORTS --- */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-8">

                {/* Daily Report Card */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-3">
                        <Activity size={18} className="text-slate-500" />
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Today's Performance</h3>
                        </div>
                    </div>
                    <div className="p-6 flex flex-col gap-6">
                        {/* Sales Block */}
                        <div>
                            <div className="flex justify-between text-sm font-medium text-slate-600 mb-2">
                                <span>Gross Sales</span>
                                <span>Rs. {money(daily.grossSales)}</span>
                            </div>
                            <div className="flex justify-between text-sm font-medium text-rose-500 mb-4">
                                <span>Returns</span>
                                <span>- Rs. {money(daily.returns)}</span>
                            </div>
                            <div className="flex justify-between items-center bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                                <span className="font-bold text-slate-900">Net Sales</span>
                                <span className="font-black text-lg text-slate-900 tracking-tight">Rs. {money(daily.netSales)}</span>
                            </div>
                        </div>

                        {/* Profit Block */}
                        <div className="border-t border-slate-100 pt-6">
                            <div className="flex justify-between text-sm font-medium text-slate-600 mb-2">
                                <span>Gross Profit</span>
                                <span>Rs. {money(daily.grossProfit)}</span>
                            </div>
                            <div className="flex justify-between text-sm font-medium text-rose-500 mb-4">
                                <span>Returned Profit</span>
                                <span>- Rs. {money(daily.returnedProfit)}</span>
                            </div>
                            <div className="flex justify-between items-center bg-emerald-50 border border-emerald-100 rounded-xl p-3.5">
                                <span className="font-bold text-emerald-900">Net Profit</span>
                                <span className="font-black text-lg text-emerald-700 tracking-tight">Rs. {money(daily.netProfit)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Monthly Report Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-md overflow-hidden flex flex-col">
                    <div className="px-6 py-4 border-b border-slate-800 flex items-center gap-3">
                        <Activity size={18} className="text-slate-400" />
                        <div>
                            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Monthly Performance</h3>
                        </div>
                    </div>
                    <div className="p-6 flex flex-col gap-6">
                        {/* Sales Block */}
                        <div>
                            <div className="flex justify-between text-sm font-medium text-slate-400 mb-2">
                                <span>Gross Sales</span>
                                <span>Rs. {money(monthly.grossSales)}</span>
                            </div>
                            <div className="flex justify-between text-sm font-medium text-rose-400 mb-4">
                                <span>Returns</span>
                                <span>- Rs. {money(monthly.returns)}</span>
                            </div>
                            <div className="flex justify-between items-center bg-slate-800 border border-slate-700 rounded-xl p-3.5">
                                <span className="font-bold text-white">Net Sales</span>
                                <span className="font-black text-lg text-white tracking-tight">Rs. {money(monthly.netSales)}</span>
                            </div>
                        </div>

                        {/* Profit Block */}
                        <div className="border-t border-slate-800 pt-6">
                            <div className="flex justify-between text-sm font-medium text-slate-400 mb-2">
                                <span>Gross Profit</span>
                                <span>Rs. {money(monthly.grossProfit)}</span>
                            </div>
                            <div className="flex justify-between text-sm font-medium text-rose-400 mb-4">
                                <span>Returned Profit</span>
                                <span>- Rs. {money(monthly.returnedProfit)}</span>
                            </div>
                            <div className="flex justify-between items-center bg-emerald-900/40 border border-emerald-900/50 rounded-xl p-3.5">
                                <span className="font-bold text-emerald-400">Net Profit</span>
                                <span className="font-black text-lg text-emerald-400 tracking-tight">Rs. {money(monthly.netProfit)}</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* --- LOW STOCK ALERTS --- */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <AlertTriangle size={18} className="text-slate-500" />
                        <h3 className="font-bold text-slate-900 uppercase tracking-wider text-sm">Critical Inventory</h3>
                    </div>
                    {lowStockProducts.length > 0 && (
                        <span className="bg-rose-100 text-rose-700 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-rose-200">
                            {lowStockProducts.length} Items Low
                        </span>
                    )}
                </div>

                {lowStockProducts.length === 0 ? (
                    <div className="py-16 flex flex-col items-center justify-center text-slate-400">
                        <Package size={40} strokeWidth={1.5} className="mb-3 opacity-50" />
                        <p className="font-bold text-slate-600">Inventory is healthy</p>
                        <p className="text-sm mt-1">No products are currently below their alert thresholds.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[600px]">
                            <thead className="bg-white border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 w-1/2">Product Information</th>
                                <th className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Alert Threshold</th>
                                <th className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-right">Current Stock</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                            {lowStockProducts.map((product) => {
                                const quantity = Number(product.quantity) || 0;
                                const configuredLevel = Number(product.lowStockLevel);
                                const lowStockLevel = Number.isFinite(configuredLevel) ? configuredLevel : 3;

                                return (
                                    <tr key={product._id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <p className="font-bold text-slate-900 leading-tight">{product.name}</p>
                                            <p className="text-xs font-mono text-slate-400 mt-0.5">{product.barcode || "No Barcode"}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                                <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                                                    {lowStockLevel} Units
                                                </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-rose-50 text-rose-700 text-sm font-bold border border-rose-100 shadow-sm">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                                                    {quantity} Left
                                                </span>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
}