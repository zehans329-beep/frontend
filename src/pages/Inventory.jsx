import { useEffect, useState } from "react";
import {
    AlertTriangle,
    CheckCircle2,
    PackageSearch,
    Loader2,
    Box,
    ShieldCheck,
    TrendingDown
} from "lucide-react";
import api from "../api/axios";

export default function Inventory() {

    // =====================================================
    // STATE MANAGEMENT (Unchanged)
    // =====================================================
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // =====================================================
    // LOAD PRODUCTS (Unchanged)
    // =====================================================
    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            setLoading(true);
            const response = await api.get("/products");
            setProducts(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Failed to load inventory:", error);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // CHECK LOW STOCK (Unchanged)
    // =====================================================
    const isLowStock = (product) => {
        const quantity = Number(product.quantity) || 0;
        const lowStockLevel = Number(product.lowStockLevel ?? 3);
        return quantity <= lowStockLevel;
    };

    // =====================================================
    // COMPUTED KPI METRICS (Derived from existing state)
    // =====================================================
    const totalItems = products.length;
    const criticalItems = products.filter(isLowStock).length;
    const healthyItems = totalItems - criticalItems;

    // =====================================================
    // PREMIUM UI RENDER
    // =====================================================
    return (
        <div className="max-w-7xl mx-auto p-6 lg:p-8 font-sans text-slate-800 min-h-screen">

            {/* =================================================
                HEADER
            ================================================== */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        Inventory Management
                    </h2>
                    <p className="text-sm text-slate-500 mt-1 font-medium">
                        Monitor stock levels and identify critical shortages
                    </p>
                </div>
            </div>

            {/* =================================================
                KPI SUMMARY CARDS
            ================================================== */}
            {!loading && totalItems > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

                    {/* Total Catalog Card */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Catalog</p>
                                <h3 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{totalItems}</h3>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                <Box className="text-slate-600" size={24} strokeWidth={2} />
                            </div>
                        </div>
                        <p className="text-sm font-medium text-slate-400 mt-4">Unique products registered</p>
                    </div>

                    {/* Healthy Stock Card */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Healthy Stock</p>
                                <h3 className="text-3xl font-black text-emerald-600 mt-2 tracking-tight">{healthyItems}</h3>
                            </div>
                            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                                <ShieldCheck className="text-emerald-600" size={24} strokeWidth={2} />
                            </div>
                        </div>
                        <p className="text-sm font-medium text-slate-400 mt-4">Items above alert threshold</p>
                    </div>

                    {/* Critical Stock Card */}
                    <div className="bg-white border border-rose-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                        {criticalItems > 0 && (
                            <div className="absolute top-0 right-0 w-2 h-full bg-rose-500"></div>
                        )}
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Action Required</p>
                                <h3 className="text-3xl font-black text-rose-600 mt-2 tracking-tight">{criticalItems}</h3>
                            </div>
                            <div className="bg-rose-50 p-3 rounded-xl border border-rose-100">
                                <TrendingDown className="text-rose-600" size={24} strokeWidth={2} />
                            </div>
                        </div>
                        <p className="text-sm font-medium text-slate-400 mt-4">Items needing immediate restock</p>
                    </div>
                </div>
            )}

            {/* =================================================
                INVENTORY DATA TABLE
            ================================================== */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">

                <div className="bg-slate-900 px-6 py-4 flex justify-between items-center">
                    <h3 className="font-bold text-slate-100 uppercase tracking-wider text-sm flex items-center gap-2">
                        <Box size={16} className="text-slate-400" />
                        Stock Roster
                    </h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Product Details
                            </th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Barcode / Identifier
                            </th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Current Stock
                            </th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Threshold
                            </th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-right">
                                Health Status
                            </th>
                        </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">

                        {/* =================================================
                                LOADING STATE
                            ================================================== */}
                        {loading && (
                            <tr>
                                <td colSpan="5" className="px-6 py-24 text-center bg-slate-50/50">
                                    <div className="flex flex-col items-center justify-center text-slate-400">
                                        <Loader2 size={36} className="animate-spin mb-4 text-slate-900" />
                                        <p className="font-bold text-slate-800 text-lg">Synchronizing Database</p>
                                        <p className="text-sm mt-1">Retrieving latest inventory levels...</p>
                                    </div>
                                </td>
                            </tr>
                        )}

                        {/* =================================================
                                PRODUCTS LIST
                            ================================================== */}
                        {!loading && products.map((product) => {
                            const lowStock = isLowStock(product);
                            const lowStockLevel = Number(product.lowStockLevel ?? 3);

                            return (
                                <tr
                                    key={product._id}
                                    className={`transition-colors group ${
                                        lowStock
                                            ? "bg-rose-50/40 hover:bg-rose-50/80"
                                            : "hover:bg-slate-50/50"
                                    }`}
                                >
                                    {/* Product */}
                                    <td className="px-6 py-4">
                                        <p className="font-bold text-slate-900 text-base">
                                            {product.name}
                                        </p>
                                    </td>

                                    {/* Barcode */}
                                    <td className="px-6 py-4 text-sm">
                                        {product.barcode ? (
                                            <span className="font-mono text-slate-600 font-medium bg-white border border-slate-200 shadow-sm px-2.5 py-1 rounded-lg">
                                                    {product.barcode}
                                                </span>
                                        ) : (
                                            <span className="text-slate-400 text-xs italic font-medium">Unassigned</span>
                                        )}
                                    </td>

                                    {/* Current Stock */}
                                    <td className="px-6 py-4">
                                        <div className="flex items-baseline gap-1.5">
                                                <span className={`text-lg font-black tracking-tight ${
                                                    lowStock ? "text-rose-600" : "text-slate-900"
                                                }`}>
                                                    {product.quantity}
                                                </span>
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                                    units
                                                </span>
                                        </div>
                                    </td>

                                    {/* Low Stock Level */}
                                    <td className="px-6 py-4">
                                            <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                                                {lowStockLevel}
                                            </span>
                                    </td>

                                    {/* Status */}
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end">
                                            {lowStock ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 shadow-sm">
                                                        <AlertTriangle size={14} strokeWidth={2.5} />
                                                        Low Stock
                                                    </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100 shadow-sm">
                                                        <CheckCircle2 size={14} strokeWidth={2.5} />
                                                        Available
                                                    </span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}

                        {/* =================================================
                                EMPTY STATE
                            ================================================== */}
                        {!loading && products.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-6 py-24 text-center bg-slate-50/50">
                                    <div className="flex flex-col items-center justify-center">
                                        <div className="bg-white p-4 rounded-full shadow-sm border border-slate-200 mb-4">
                                            <PackageSearch size={40} strokeWidth={1.5} className="text-slate-400" />
                                        </div>
                                        <p className="font-bold text-slate-800 text-xl tracking-tight">
                                            Inventory is empty
                                        </p>
                                        <p className="text-slate-500 text-sm mt-2 max-w-sm">
                                            There are currently no products registered in the database to display.
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}