import { useEffect, useState } from "react";
import {
    Plus,
    Pencil,
    Trash2,
    Search,
    X,
    Truck,
} from "lucide-react";

import api from "../api/axios";

export default function Suppliers() {
    // =====================================================
    // STATE MANAGEMENT (Unchanged)
    // =====================================================
    const [suppliers, setSuppliers] = useState([]);
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        name: "",
        address: "",
        contactNumber: "",
        description: "",
    });

    // =====================================================
    // LOAD SUPPLIERS (Unchanged)
    // =====================================================
    useEffect(() => {
        loadSuppliers();
    }, []);

    const loadSuppliers = async () => {
        try {
            setLoading(true);
            const response = await api.get("/suppliers");
            setSuppliers(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Load suppliers error:", error);
            alert(error.response?.data?.message || "Failed to load suppliers");
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // FORM CHANGE (Unchanged)
    // =====================================================
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    };

    // =====================================================
    // MODAL CONTROLS (Unchanged)
    // =====================================================
    const openAddModal = () => {
        setEditingId(null);
        setForm({
            name: "",
            address: "",
            contactNumber: "",
            description: "",
        });
        setShowModal(true);
    };

    const openEditModal = (supplier) => {
        setEditingId(supplier._id);
        setForm({
            name: supplier.name || "",
            address: supplier.address || "",
            contactNumber: supplier.contactNumber || "",
            description: supplier.description || "",
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
    };

    // =====================================================
    // SAVE & DELETE (Unchanged)
    // =====================================================
    const saveSupplier = async (e) => {
        e.preventDefault();

        if (!form.name.trim()) {
            alert("Supplier name is required");
            return;
        }

        try {
            setLoading(true);

            if (editingId) {
                await api.put(`/suppliers/${editingId}`, form);
                alert("Supplier updated successfully");
            } else {
                await api.post("/suppliers", form);
                alert("Supplier added successfully");
            }

            closeModal();
            await loadSuppliers();
        } catch (error) {
            console.error("Save supplier error:", error);
            alert(error.response?.data?.message || "Failed to save supplier");
        } finally {
            setLoading(false);
        }
    };

    const deleteSupplier = async (supplier) => {
        const confirmed = window.confirm(`Are you sure you want to delete "${supplier.name}"?`);
        if (!confirmed) return;

        try {
            setLoading(true);
            await api.delete(`/suppliers/${supplier._id}`);
            await loadSuppliers();
        } catch (error) {
            console.error("Delete supplier error:", error);
            alert(error.response?.data?.message || "Failed to delete supplier");
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // FILTER (Unchanged)
    // =====================================================
    const filteredSuppliers = suppliers.filter((supplier) => {
        const searchText = search.toLowerCase().trim();
        if (!searchText) return true;

        return (
            supplier.name?.toLowerCase().includes(searchText) ||
            supplier.address?.toLowerCase().includes(searchText) ||
            supplier.contactNumber?.toLowerCase().includes(searchText)
        );
    });

    // =====================================================
    // PREMIUM UI RENDER
    // =====================================================
    return (
        <div className="max-w-[1200px] mx-auto p-6 lg:p-8 font-sans text-slate-800 min-h-screen">

            {/* =================================================
                HEADER
            ================================================= */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        Suppliers Directory
                    </h2>
                    <p className="text-sm text-slate-500 mt-1 font-medium">
                        Manage vendor relationships and contact details
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex items-center justify-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-800 focus:ring-4 focus:ring-slate-900/20 transition-all active:scale-[0.98]"
                >
                    <Plus size={18} strokeWidth={2.5} />
                    Register Supplier
                </button>
            </div>

            {/* =================================================
                SEARCH BAR
            ================================================= */}
            <div className="bg-white border border-slate-200 rounded-2xl p-2.5 mb-8 shadow-sm">
                <div className="relative w-full">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by supplier name, address, or contact number..."
                        className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white border-transparent rounded-xl pl-11 pr-4 py-3 text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-slate-300 focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 bg-white rounded-full p-1 shadow-sm border border-slate-200"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>
            </div>

            {/* =================================================
                SUPPLIERS DATA TABLE
            ================================================= */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 w-1/4">Supplier Name</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Contact Number</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Address</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Description</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-right">Actions</th>
                        </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                        {filteredSuppliers.map((supplier) => (
                            <tr key={supplier._id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-6 py-4">
                                    <p className="font-bold text-slate-900">{supplier.name}</p>
                                </td>
                                <td className="px-6 py-4">
                                        <span className="font-mono text-sm font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                                            {supplier.contactNumber || "N/A"}
                                        </span>
                                </td>
                                <td className="px-6 py-4 text-sm font-medium text-slate-600">
                                    {supplier.address || <span className="text-slate-400 italic">No address provided</span>}
                                </td>
                                <td className="px-6 py-4 text-sm font-medium text-slate-600">
                                    <div className="line-clamp-2 max-w-[200px]">
                                        {supplier.description || "-"}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-40 sm:group-hover:opacity-100 transition-opacity">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(supplier)}
                                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                            title="Edit Details"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => deleteSupplier(supplier)}
                                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                            title="Remove Supplier"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {/* --- EMPTY STATE --- */}
                        {!loading && !filteredSuppliers.length && (
                            <tr>
                                <td colSpan="5" className="px-6 py-20 text-center bg-slate-50/50">
                                    <div className="flex flex-col items-center justify-center">
                                        <Truck size={48} strokeWidth={1} className="text-slate-300 mb-4" />
                                        <p className="font-bold text-slate-700 text-lg">
                                            {search ? "No matches found" : "Directory is empty"}
                                        </p>
                                        <p className="text-slate-500 text-sm mt-1 mb-4 max-w-sm mx-auto">
                                            {search
                                                ? `We couldn't find any suppliers matching "${search}"`
                                                : "You haven't registered any suppliers yet. Add your first vendor to start managing relationships."}
                                        </p>
                                        {!search && (
                                            <button
                                                type="button"
                                                onClick={openAddModal}
                                                className="text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                                            >
                                                + Register New Supplier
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
                MODAL
            ================================================= */}
            {showModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">

                        {/* MODAL HEADER */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                {editingId ? <Pencil size={18} className="text-indigo-500" /> : <Plus size={18} className="text-indigo-500" />}
                                {editingId ? "Update Supplier Details" : "Register New Supplier"}
                            </h3>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="text-slate-400 hover:text-slate-700 hover:bg-slate-200 p-1.5 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* MODAL FORM */}
                        <form onSubmit={saveSupplier} className="p-6 space-y-5">

                            <div>
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                                    Supplier Name *
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Enter registered business name"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                    required
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                                    Contact Number
                                </label>
                                <input
                                    type="tel"
                                    name="contactNumber"
                                    value={form.contactNumber}
                                    onChange={handleChange}
                                    placeholder="e.g., 077 123 4567"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                                    Physical Address
                                </label>
                                <textarea
                                    name="address"
                                    value={form.address}
                                    onChange={handleChange}
                                    placeholder="Full business address..."
                                    rows="2"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                                    Notes / Description
                                </label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Any additional information about this supplier..."
                                    rows="3"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                                />
                            </div>

                            {/* MODAL ACTIONS */}
                            <div className="flex gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="flex-1 bg-white border border-slate-200 text-slate-700 rounded-xl py-3 text-sm font-bold hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-indigo-600 text-white rounded-xl py-3 text-sm font-bold shadow-sm hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-500/20 disabled:opacity-50 transition-all active:scale-[0.98]"
                                >
                                    {loading ? "Saving..." : editingId ? "Update Record" : "Save Supplier"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}