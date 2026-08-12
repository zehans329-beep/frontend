import { useEffect, useState } from "react";
import {
    Plus,
    Pencil,
    Trash2,
    Search,
    X,
} from "lucide-react";

import api from "../api/axios";

export default function Suppliers() {

    // =====================================================
    // SUPPLIERS
    // =====================================================

    const [suppliers, setSuppliers] =
        useState([]);


    // =====================================================
    // SEARCH
    // =====================================================

    const [search, setSearch] =
        useState("");


    // =====================================================
    // MODAL
    // =====================================================

    const [showModal, setShowModal] =
        useState(false);


    // =====================================================
    // EDITING
    // =====================================================

    const [editingId, setEditingId] =
        useState(null);


    // =====================================================
    // LOADING
    // =====================================================

    const [loading, setLoading] =
        useState(false);


    // =====================================================
    // FORM
    // =====================================================

    const [form, setForm] =
        useState({
            name: "",
            address: "",
            contactNumber: "",
            description: "",
        });


    // =====================================================
    // LOAD SUPPLIERS
    // =====================================================

    useEffect(() => {

        loadSuppliers();

    }, []);


    const loadSuppliers = async () => {

        try {

            setLoading(true);

            const response =
                await api.get(
                    "/suppliers"
                );

            setSuppliers(
                Array.isArray(
                    response.data
                )
                    ? response.data
                    : []
            );

        } catch (error) {

            console.error(
                "Load suppliers error:",
                error
            );

            alert(
                error.response?.data
                    ?.message ||
                "Failed to load suppliers"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // FORM CHANGE
    // =====================================================

    const handleChange = (e) => {

        const {
            name,
            value,
        } = e.target;

        setForm(
            (current) => ({
                ...current,
                [name]: value,
            })
        );
    };


    // =====================================================
    // OPEN ADD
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


    // =====================================================
    // OPEN EDIT
    // =====================================================

    const openEditModal = (supplier) => {

        setEditingId(
            supplier._id
        );

        setForm({

            name:
                supplier.name || "",

            address:
                supplier.address || "",

            contactNumber:
                supplier.contactNumber || "",

            description:
                supplier.description || "",
        });

        setShowModal(true);
    };


    // =====================================================
    // CLOSE MODAL
    // =====================================================

    const closeModal = () => {

        setShowModal(false);

        setEditingId(null);
    };


    // =====================================================
    // SAVE
    // =====================================================

    const saveSupplier = async (e) => {

        e.preventDefault();


        if (!form.name.trim()) {

            alert(
                "Supplier name is required"
            );

            return;
        }


        try {

            setLoading(true);


            if (editingId) {

                await api.put(
                    `/suppliers/${editingId}`,
                    form
                );

                alert(
                    "Supplier updated successfully"
                );

            } else {

                await api.post(
                    "/suppliers",
                    form
                );

                alert(
                    "Supplier added successfully"
                );
            }


            closeModal();

            await loadSuppliers();

        } catch (error) {

            console.error(
                "Save supplier error:",
                error
            );

            alert(
                error.response?.data
                    ?.message ||
                "Failed to save supplier"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // DELETE
    // =====================================================

    const deleteSupplier = async (
        supplier
    ) => {

        const confirmed =
            window.confirm(
                `Are you sure you want to delete "${supplier.name}"?`
            );


        if (!confirmed) {
            return;
        }


        try {

            setLoading(true);


            await api.delete(
                `/suppliers/${supplier._id}`
            );


            await loadSuppliers();

        } catch (error) {

            console.error(
                "Delete supplier error:",
                error
            );

            alert(
                error.response?.data
                    ?.message ||
                "Failed to delete supplier"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // FILTER
    // =====================================================

    const filteredSuppliers =
        suppliers.filter(
            (supplier) => {

                const searchText =
                    search
                        .toLowerCase()
                        .trim();


                if (!searchText) {
                    return true;
                }


                return (

                    supplier.name
                        ?.toLowerCase()
                        .includes(
                            searchText
                        ) ||

                    supplier.address
                        ?.toLowerCase()
                        .includes(
                            searchText
                        ) ||

                    supplier.contactNumber
                        ?.toLowerCase()
                        .includes(
                            searchText
                        )
                );
            }
        );


    // =====================================================
    // PAGE
    // =====================================================

    return (

        <div className="max-w-7xl mx-auto">

            {/* =================================================
                HEADER
            ================================================= */}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

                <div>

                    <h2 className="text-2xl font-bold">
                        Suppliers
                    </h2>

                    <p className="text-gray-500">
                        Manage your suppliers
                    </p>

                </div>


                <button
                    type="button"
                    onClick={
                        openAddModal
                    }
                    className="flex items-center justify-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800"
                >

                    <Plus
                        size={18}
                    />

                    Add Supplier

                </button>

            </div>


            {/* =================================================
                SEARCH
            ================================================= */}

            <div className="bg-white border rounded-xl p-4 mb-6">

                <div className="relative">

                    <Search
                        size={18}
                        className="absolute left-3 top-3 text-gray-400"
                    />

                    <input
                        type="text"
                        value={search}
                        onChange={(e) =>
                            setSearch(
                                e.target.value
                            )
                        }
                        placeholder="Search suppliers..."
                        className="w-full border rounded-lg py-2 pl-10 pr-3"
                    />

                </div>

            </div>


            {/* =================================================
                TABLE
            ================================================= */}

            <div className="bg-white border rounded-xl overflow-hidden">

                <div className="overflow-x-auto">

                    <table className="w-full text-sm">

                        <thead className="bg-gray-50">

                        <tr>

                            <th className="text-left p-4">
                                Supplier Name
                            </th>

                            <th className="text-left p-4">
                                Address
                            </th>

                            <th className="text-left p-4">
                                Contact Number
                            </th>

                            <th className="text-left p-4">
                                Description
                            </th>

                            <th className="text-right p-4">
                                Actions
                            </th>

                        </tr>

                        </thead>


                        <tbody>

                        {filteredSuppliers.map(
                            (supplier) => (

                                <tr
                                    key={
                                        supplier._id
                                    }
                                    className="border-t"
                                >

                                    <td className="p-4 font-medium">

                                        {
                                            supplier.name
                                        }

                                    </td>


                                    <td className="p-4">

                                        {
                                            supplier.address ||
                                            "-"
                                        }

                                    </td>


                                    <td className="p-4">

                                        {
                                            supplier.contactNumber ||
                                            "-"
                                        }

                                    </td>


                                    <td className="p-4 text-gray-600 max-w-xs">

                                        <div className="truncate">

                                            {
                                                supplier.description ||
                                                "-"
                                            }

                                        </div>

                                    </td>


                                    <td className="p-4">

                                        <div className="flex justify-end gap-2">

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEditModal(
                                                        supplier
                                                    )
                                                }
                                                className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
                                                title="Edit"
                                            >

                                                <Pencil
                                                    size={
                                                        17
                                                    }
                                                />

                                            </button>


                                            <button
                                                type="button"
                                                onClick={() =>
                                                    deleteSupplier(
                                                        supplier
                                                    )
                                                }
                                                className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                                                title="Delete"
                                            >

                                                <Trash2
                                                    size={
                                                        17
                                                    }
                                                />

                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            )
                        )}


                        {!loading &&
                            !filteredSuppliers.length && (

                                <tr>

                                    <td
                                        colSpan="5"
                                        className="text-center py-10 text-gray-400"
                                    >

                                        {search
                                            ? "No suppliers found"
                                            : "No suppliers added yet"}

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

                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

                    <div className="bg-white rounded-xl w-full max-w-lg">

                        {/* HEADER */}

                        <div className="flex items-center justify-between p-5 border-b">

                            <h3 className="text-lg font-semibold">

                                {editingId
                                    ? "Edit Supplier"
                                    : "Add Supplier"}

                            </h3>


                            <button
                                type="button"
                                onClick={
                                    closeModal
                                }
                                className="text-gray-500 hover:text-black"
                            >

                                <X
                                    size={20}
                                />

                            </button>

                        </div>


                        {/* FORM */}

                        <form
                            onSubmit={
                                saveSupplier
                            }
                            className="p-5 space-y-4"
                        >

                            {/* NAME */}

                            <div>

                                <label className="text-sm font-medium">
                                    Supplier Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={
                                        form.name
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Supplier name"
                                    className="w-full border rounded-lg p-2 mt-1"
                                    required
                                />

                            </div>


                            {/* ADDRESS */}

                            <div>

                                <label className="text-sm font-medium">
                                    Address
                                </label>

                                <textarea
                                    name="address"
                                    value={
                                        form.address
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Supplier address"
                                    rows="2"
                                    className="w-full border rounded-lg p-2 mt-1"
                                />

                            </div>


                            {/* CONTACT */}

                            <div>

                                <label className="text-sm font-medium">
                                    Contact Number
                                </label>

                                <input
                                    type="tel"
                                    name="contactNumber"
                                    value={
                                        form.contactNumber
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="0771234567"
                                    className="w-full border rounded-lg p-2 mt-1"
                                />

                            </div>


                            {/* DESCRIPTION */}

                            <div>

                                <label className="text-sm font-medium">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={
                                        form.description
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Supplier description"
                                    rows="3"
                                    className="w-full border rounded-lg p-2 mt-1"
                                />

                            </div>


                            {/* BUTTONS */}

                            <div className="flex gap-3 pt-2">

                                <button
                                    type="button"
                                    onClick={
                                        closeModal
                                    }
                                    className="flex-1 border rounded-lg py-2"
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    disabled={
                                        loading
                                    }
                                    className="flex-1 bg-black text-white rounded-lg py-2 disabled:opacity-50"
                                >

                                    {loading
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Supplier"
                                            : "Add Supplier"}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}