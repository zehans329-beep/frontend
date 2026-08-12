import { useEffect, useState } from "react";
import {
    ShoppingCart,
    DollarSign,
    TrendingUp,
    Package,
    AlertTriangle,
    RefreshCw,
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
    // COMPUTED VALUES & UTILS (Unchanged)
    // =====================================================
    const lowStockProducts = products.filter(
        (product) => Number(product.quantity) <= Number(product.lowStockLevel ?? 3)
    );

    const totalProducts = products.length;

    const money = (value) => {
        return Number(value || 0).toLocaleString("en-LK", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    // =====================================================
    // LOADING STATE UI
    // =====================================================
    if (loading) {
        return (
            <div className="max-w-7xl mx-auto p-6 lg:p-8 animate-pulse">
                <div className="mb-8">
                    <div className="h-8 bg-slate-200 rounded w-48 mb-2"></div>
                    <div className="h-4 bg-slate-100 rounded w-32"></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="bg-white rounded-2xl h-32 border border-slate-100 shadow-sm"></div>
                    ))}
                </div>
            </div>
        );
    }

    // =====================================================
    // MAIN DASHBOARD UI
    // =====================================================
    return (
        <div className="max-w-7xl mx-auto p-6 lg:p-8 text-slate-800 font-sans">

            {/* --- HEADER --- */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        Dashboard
                    </h2>
                    <p className="text-sm text-slate-500 mt-1 font-medium">
                        Comprehensive overview of your POS metrics
                    </p>
                </div>

                <button
                    onClick={loadDashboard}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 transition-all active:scale-95"
                >
                    <RefreshCw size={16} />
                    Refresh Data
                </button>
            </div>

            {/* --- ERROR BANNER --- */}
            {error && (
                <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-700 p-4 rounded-r-lg mb-8 shadow-sm flex items-start gap-3">
                    <AlertTriangle size={20} className="mt-0.5 text-rose-500" />
                    <div>
                        <h3 className="font-semibold text-rose-800">System Alert</h3>
                        <p className="text-sm mt-1">{error}</p>
                    </div>
                </div>
            )}

            {/* =================================================
                SECTION: TODAY
            ================================================== */}
            <div className="mb-10">
                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-3 mb-6 uppercase tracking-wider text-sm">
                    Today's Activity
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">

                    {/* Today's Sales */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Net Sales</p>
                                <h3 className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">
                                    <span className="text-lg font-medium text-slate-400 mr-1">Rs.</span>
                                    {money(daily.netSales)}
                                </h3>
                            </div>
                            <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                                <DollarSign size={24} />
                            </div>
                        </div>
                    </div>

                    {/* Today's Profit */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Net Profit</p>
                                <h3 className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">
                                    <span className="text-lg font-medium text-slate-400 mr-1">Rs.</span>
                                    {money(daily.netProfit)}
                                </h3>
                            </div>
                            <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
                                <TrendingUp size={24} />
                            </div>
                        </div>
                    </div>

                    {/* Today's Bills */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Invoices Generated</p>
                                <h3 className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">
                                    {daily.salesCount}
                                </h3>
                            </div>
                            <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl">
                                <ShoppingCart size={24} />
                            </div>
                        </div>
                    </div>

                    {/* Total Products */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Active Inventory</p>
                                <h3 className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">
                                    {totalProducts}
                                </h3>
                            </div>
                            <div className="bg-amber-50 text-amber-600 p-3 rounded-xl">
                                <Package size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Today's Returns Bar */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-slate-200 p-2 rounded-lg text-slate-600">
                            <RefreshCw size={18} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500">Today's Returns Processed</p>
                            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                                Rs. {money(daily.returns)}
                            </h3>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-medium text-slate-500">Return Invoices</p>
                        <span className="inline-flex items-center justify-center px-3 py-1 mt-1 rounded-full bg-slate-200 text-slate-800 text-sm font-bold">
                            {daily.returnsCount}
                        </span>
                    </div>
                </div>
            </div>

            {/* =================================================
                SECTION: THIS MONTH
            ================================================== */}
            <div className="mb-10">
                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-3 mb-6 uppercase tracking-wider text-sm">
                    Monthly Overview
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

                    {/* Monthly Sales */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Monthly Net Sales</p>
                        <h3 className="text-3xl font-bold text-slate-900 mt-3 tracking-tight">
                            <span className="text-xl font-medium text-slate-400 mr-1">Rs.</span>
                            {money(monthly.netSales)}
                        </h3>
                        <p className="text-sm font-medium text-blue-600 mt-3 bg-blue-50 inline-block px-3 py-1 rounded-full">
                            {monthly.salesCount} total invoices
                        </p>
                    </div>

                    {/* Monthly Profit */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Monthly Net Profit</p>
                        <h3 className="text-3xl font-bold text-slate-900 mt-3 tracking-tight">
                            <span className="text-xl font-medium text-slate-400 mr-1">Rs.</span>
                            {money(monthly.netProfit)}
                        </h3>
                        <p className="text-sm font-medium text-emerald-600 mt-3 bg-emerald-50 inline-block px-3 py-1 rounded-full">
                            Current billing period
                        </p>
                    </div>

                    {/* Monthly Return Breakdown */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md text-white flex flex-col justify-center">
                        <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Financial Breakdown</p>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center border-b border-slate-700 pb-2">
                                <span className="text-slate-300 text-sm">Gross Sales</span>
                                <span className="font-semibold tracking-tight">Rs. {money(monthly.grossSales)}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-slate-700 pb-2">
                                <span className="text-rose-400 text-sm">Returns</span>
                                <span className="font-semibold text-rose-400 tracking-tight">- Rs. {money(monthly.returns)}</span>
                            </div>
                            <div className="flex justify-between items-center pt-1">
                                <span className="text-emerald-400 font-medium text-sm">Net Sales</span>
                                <span className="font-bold text-emerald-400 text-lg tracking-tight">Rs. {money(monthly.netSales)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* =================================================
                SECTION: ALERTS / LOW STOCK
            ================================================== */}
            <div>
                <div className="flex items-center gap-3 mb-6 border-b border-slate-200 pb-3">
                    <h3 className="text-lg font-bold text-slate-900 uppercase tracking-wider text-sm">
                        Inventory Alerts
                    </h3>
                    {lowStockProducts.length > 0 && (
                        <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <AlertTriangle size={12} />
                            {lowStockProducts.length} Items Critical
                        </span>
                    )}
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    {lowStockProducts.length === 0 ? (
                        <div className="p-10 flex flex-col items-center justify-center text-center">
                            <div className="bg-emerald-50 p-4 rounded-full mb-4">
                                <Package className="text-emerald-500" size={32} />
                            </div>
                            <h4 className="text-lg font-bold text-slate-900">Inventory is healthy</h4>
                            <p className="text-slate-500 mt-1 max-w-sm">
                                All your products are currently stocked above their minimum alert thresholds.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-slate-500 uppercase bg-slate-50 font-bold border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4">Product Name</th>
                                    <th className="px-6 py-4">Barcode / SKU</th>
                                    <th className="px-6 py-4">Current Stock</th>
                                    <th className="px-6 py-4">Alert Threshold</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                {lowStockProducts.map((product) => (
                                    <tr key={product._id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-slate-900">
                                            {product.name}
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                                            {product.barcode || "N/A"}
                                        </td>
                                        <td className="px-6 py-4">
                                                <span className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-700 font-bold px-2.5 py-1 rounded-md">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                                    {product.quantity}
                                                </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 font-medium">
                                            {product.lowStockLevel ?? 3} units
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
}