import { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import {
    ScanBarcode,
    Plus,
    Printer,
    Pencil,
    Trash2,
    Search,
    X,
    PackageSearch,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import BarcodeScanner from "../components/BarcodeScanner";

export default function Products() {
    const navigate = useNavigate();
    const barcodeRef = useRef(null);

    // =====================================================
    // STATE MANAGEMENT (Unchanged)
    // =====================================================
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [showScanner, setShowScanner] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        name: "",
        wholesalePrice: "",
        retailPrice: "",
        quantity: "",
        barcode: "",
        lowStockLevel: 0,
    });

    // =====================================================
    // API CALLS & LOGIC (Unchanged)
    // =====================================================
    const loadProducts = async () => {
        try {
            const response = await api.get("/products");
            setProducts(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error(error);
            setProducts([]);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const filteredProducts = products.filter((product) => {
        const searchValue = search.trim().toLowerCase();
        if (!searchValue) return true;

        const name = String(product.name || "").toLowerCase();
        const barcode = String(product.barcode || "").toLowerCase();
        const wholesalePrice = String(product.wholesalePrice ?? "").toLowerCase();
        const retailPrice = String(product.retailPrice ?? "").toLowerCase();
        const quantity = String(product.quantity ?? "").toLowerCase();

        return (
            name.includes(searchValue) ||
            barcode.includes(searchValue) ||
            wholesalePrice.includes(searchValue) ||
            retailPrice.includes(searchValue) ||
            quantity.includes(searchValue)
        );
    });

    const clearSearch = () => setSearch("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    // =====================================================
    // BARCODE LOGIC (Unchanged)
    // =====================================================
    useEffect(() => {
        if (!barcodeRef.current || !form.barcode) return;
        try {
            JsBarcode(barcodeRef.current, form.barcode, {
                format: "CODE128",
                width: 2,
                height: 60,
                displayValue: true,
                lineColor: "#0f172a", // Match slate-900
            });
        } catch (error) {
            console.error("Barcode generation error:", error);
        }
    }, [form.barcode]);

    const generateBarcode = () => {
        const barcode = "200" + Date.now().toString().slice(-10);
        setForm({ ...form, barcode });
    };

    const handleScan = (barcode) => {
        setForm({ ...form, barcode });
        setShowScanner(false);
    };

    // =====================================================
    // FORM CONTROLS (Unchanged)
    // =====================================================
    const openAddForm = () => {
        setEditingId(null);
        setForm({
            name: "",
            wholesalePrice: "",
            retailPrice: "",
            quantity: "",
            barcode: "",
            lowStockLevel: 0,
        });
        setShowForm(true);
    };

    const editProduct = (product) => {
        setEditingId(product._id);
        setForm({
            name: product.name || "",
            wholesalePrice: product.wholesalePrice ?? "",
            retailPrice: product.retailPrice ?? "",
            quantity: product.quantity ?? "",
            barcode: product.barcode || "",
            lowStockLevel: product.lowStockLevel ?? 0,
        });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const cancelForm = () => {
        setEditingId(null);
        setForm({
            name: "",
            wholesalePrice: "",
            retailPrice: "",
            quantity: "",
            barcode: "",
            lowStockLevel: 0,
        });
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.name.trim()) return alert("Enter product name");
        if (form.wholesalePrice === "") return alert("Enter wholesale price");
        if (form.retailPrice === "") return alert("Enter retail price");
        if (form.quantity === "") return alert("Enter quantity");
        if (form.lowStockLevel === "" || Number(form.lowStockLevel) < 0) {
            return alert("Enter a valid low stock level");
        }

        try {
            const productData = {
                name: form.name.trim(),
                wholesalePrice: Number(form.wholesalePrice),
                retailPrice: Number(form.retailPrice),
                quantity: Number(form.quantity),
                barcode: form.barcode.trim() || null,
                lowStockLevel: Number(form.lowStockLevel),
            };

            if (editingId) {
                await api.put(`/products/${editingId}`, productData);
                alert("Product updated successfully");
            } else {
                await api.post("/products", productData);
                alert("Product added successfully");
            }

            cancelForm();
            loadProducts();
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Failed to save product");
        }
    };

    const deleteProduct = async (product) => {
        const confirmed = window.confirm(`Are you sure you want to delete "${product.name}"?`);
        if (!confirmed) return;

        try {
            await api.delete(`/products/${product._id}`);
            alert("Product deleted successfully");
            loadProducts();
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Failed to delete product");
        }
    };

    const printBarcode = (barcode) => {
        if (!barcode) return alert("This product does not have a barcode");
        navigate(`/barcode-print?barcode=${encodeURIComponent(barcode)}`);
    };

    // =====================================================
    // PREMIUM UI RENDER
    // =====================================================
    return (
        <div className="max-w-7xl mx-auto p-6 lg:p-8 text-slate-800 font-sans">

            {/* =================================================
                HEADER
            ================================================== */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        Inventory Catalog
                    </h2>
                    <p className="text-sm text-slate-500 mt-1 font-medium">
                        Manage products, pricing, and barcodes
                    </p>
                </div>

                <button
                    onClick={openAddForm}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-xl shadow-sm hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-900/20 transition-all active:scale-[0.98]"
                >
                    <Plus size={18} strokeWidth={2.5} />
                    Add New Product
                </button>
            </div>

            {/* =================================================
                SEARCH BAR
            ================================================== */}
            <div className="bg-white border border-slate-200 rounded-2xl p-2 shadow-sm mb-8">
                <div className="flex flex-col sm:flex-row items-center gap-3">
                    <div className="relative flex-1 w-full">
                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by product name, barcode, or price..."
                            className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white border-transparent rounded-xl pl-11 pr-10 py-3 text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-slate-300 focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={clearSearch}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 bg-white rounded-full p-1 shadow-sm border border-slate-200"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>
                    <div className="px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 text-sm font-semibold text-slate-600 hidden sm:block whitespace-nowrap">
                        {filteredProducts.length} {filteredProducts.length === 1 ? "Product" : "Products"}
                    </div>
                </div>
            </div>

            {/* =================================================
                ADD / EDIT FORM
            ================================================== */}
            {showForm && (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-md mb-8 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">

                    <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                        <h3 className="font-bold text-slate-900 uppercase tracking-wider text-sm flex items-center gap-2">
                            {editingId ? <Pencil size={16} className="text-slate-500" /> : <Plus size={16} className="text-slate-500" />}
                            {editingId ? "Edit Product Details" : "Create New Product"}
                        </h3>
                        <button
                            type="button"
                            onClick={cancelForm}
                            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200 transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* Product Name */}
                            <div className="md:col-span-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">
                                    Product Name
                                </label>
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                                    placeholder="Enter full product name"
                                    required
                                />
                            </div>

                            {/* Wholesale Price */}
                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">
                                    Wholesale Price (Rs)
                                </label>
                                <input
                                    type="number"
                                    name="wholesalePrice"
                                    value={form.wholesalePrice}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                                    placeholder="0.00"
                                    min="0"
                                    required
                                />
                            </div>

                            {/* Retail Price */}
                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">
                                    Retail Price (Rs)
                                </label>
                                <input
                                    type="number"
                                    name="retailPrice"
                                    value={form.retailPrice}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                                    placeholder="0.00"
                                    min="0"
                                    required
                                />
                            </div>

                            {/* Quantity */}
                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">
                                    Initial Quantity
                                </label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={form.quantity}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                                    placeholder="0"
                                    min="0"
                                    required
                                />
                            </div>

                            {/* Low Stock Alert */}
                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">
                                    Low Stock Threshold
                                </label>
                                <input
                                    type="number"
                                    name="lowStockLevel"
                                    value={form.lowStockLevel}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                                    placeholder="0"
                                    min="0"
                                    required
                                />
                                <p className="text-[11px] text-slate-400 mt-1.5 font-medium">
                                    System alerts when stock falls to this level.
                                </p>
                            </div>

                            {/* Barcode Section */}
                            <div className="md:col-span-2 pt-2 border-t border-slate-100">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">
                                    Product Barcode
                                </label>
                                <div className="flex gap-3">
                                    <div className="relative flex-1">
                                        <input
                                            name="barcode"
                                            value={form.barcode}
                                            onChange={handleChange}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-4 pr-12 text-sm font-mono focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                                            placeholder="Enter or scan barcode..."
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowScanner(true)}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors"
                                            title="Scan with Camera"
                                        >
                                            <ScanBarcode size={18} />
                                        </button>
                                    </div>
                                    {!editingId && (
                                        <button
                                            type="button"
                                            onClick={generateBarcode}
                                            className="px-4 py-2 bg-slate-100 text-slate-700 border border-slate-200 text-sm font-bold rounded-xl hover:bg-slate-200 hover:text-slate-900 transition-colors whitespace-nowrap"
                                        >
                                            Auto-Generate
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Barcode Preview */}
                            {form.barcode && (
                                <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3">Barcode Preview</span>
                                    <svg ref={barcodeRef} className="max-w-full h-auto"></svg>
                                </div>
                            )}
                        </div>

                        {/* Form Actions */}
                        <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={cancelForm}
                                className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 text-sm font-bold rounded-xl hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-xl shadow-sm hover:bg-slate-800 focus:ring-4 focus:ring-slate-900/20 transition-all active:scale-[0.98]"
                            >
                                {editingId ? "Save Changes" : "Create Product"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* =================================================
                PRODUCT DATA TABLE
            ================================================== */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Product Info</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Wholesale</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Retail</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Stock Status</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Barcode</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-right">Actions</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                        {filteredProducts.map((product) => {
                            const isLowStock =
                                Number(product.lowStockLevel ?? 0) > 0 &&
                                Number(product.quantity) <=
                                Number(product.lowStockLevel);

                            return (
                                <tr key={product._id} className="hover:bg-slate-50/50 transition-colors group">

                                    {/* Product Name */}
                                    <td className="px-6 py-4">
                                        <p className="font-bold text-slate-900">{product.name}</p>
                                    </td>

                                    {/* Wholesale */}
                                    <td className="px-6 py-4 text-sm font-medium text-slate-600">
                                        Rs. {Number(product.wholesalePrice).toLocaleString()}
                                    </td>

                                    {/* Retail */}
                                    <td className="px-6 py-4 text-sm font-bold text-slate-900">
                                        Rs. {Number(product.retailPrice).toLocaleString()}
                                    </td>

                                    {/* Quantity & Stock Level */}
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col items-start gap-1">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${
                                                    isLowStock
                                                        ? "bg-rose-100 text-rose-700"
                                                        : "bg-emerald-50 text-emerald-700"
                                                }`}>
                                                    {isLowStock && <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5"></span>}
                                                    {product.quantity} Units
                                                </span>
                                            <span className="text-[10px] font-medium text-slate-400">
                                                    Alert at {product.lowStockLevel ?? 0}
                                                </span>
                                        </div>
                                    </td>

                                    {/* Barcode */}
                                    <td className="px-6 py-4 text-sm">
                                        {product.barcode ? (
                                            <button
                                                type="button"
                                                onClick={() => printBarcode(product.barcode)}
                                                className="font-mono text-indigo-600 hover:text-indigo-800 font-medium hover:underline transition-all"
                                                title="Print barcode labels"
                                            >
                                                {product.barcode}
                                            </button>
                                        ) : (
                                            <span className="text-slate-400 text-xs italic">Unassigned</span>
                                        )}
                                    </td>

                                    {/* Actions */}
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-40 sm:group-hover:opacity-100 transition-opacity">
                                            <button
                                                type="button"
                                                onClick={() => editProduct(product)}
                                                className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
                                                title="Edit Product"
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            {product.barcode && (
                                                <button
                                                    type="button"
                                                    onClick={() => printBarcode(product.barcode)}
                                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                                    title="Print Labels"
                                                >
                                                    <Printer size={16} />
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => deleteProduct(product)}
                                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                                title="Delete Product"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}

                        {/* Empty State */}
                        {!filteredProducts.length && (
                            <tr>
                                <td colSpan="6" className="px-6 py-16 text-center bg-slate-50/50">
                                    <div className="flex flex-col items-center justify-center">
                                        <PackageSearch size={48} strokeWidth={1} className="text-slate-300 mb-4" />
                                        <p className="font-bold text-slate-700 text-lg">
                                            {search ? "No matches found" : "Catalog is empty"}
                                        </p>
                                        <p className="text-slate-500 text-sm mt-1 mb-4">
                                            {search ? `We couldn't find anything matching "${search}"` : "Get started by adding your first product to the inventory."}
                                        </p>
                                        {search ? (
                                            <button
                                                type="button"
                                                onClick={clearSearch}
                                                className="text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                                            >
                                                Clear search filter
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={openAddForm}
                                                className="text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                                            >
                                                + Add New Product
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* =================================================
                CAMERA SCANNER MODAL
            ================================================== */}
            {showScanner && (
                <BarcodeScanner
                    onScan={handleScan}
                    onClose={() => setShowScanner(false)}
                />
            )}
        </div>
    );
}