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
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import api from "../api/axios";
import BarcodeScanner from "../components/BarcodeScanner";


export default function Products() {

    const navigate = useNavigate();

    const barcodeRef = useRef(null);


    // =====================================================
    // PRODUCTS
    // =====================================================

    const [products, setProducts] =
        useState([]);


    // =====================================================
    // SEARCH
    // =====================================================

    const [search, setSearch] =
        useState("");


    // =====================================================
    // FORM
    // =====================================================

    const [showForm, setShowForm] =
        useState(false);


    const [showScanner, setShowScanner] =
        useState(false);


    const [editingId, setEditingId] =
        useState(null);


    const [form, setForm] = useState({

        name: "",

        wholesalePrice: "",

        retailPrice: "",

        quantity: "",

        barcode: "",

        lowStockLevel: 0,

    });


    // =====================================================
    // LOAD PRODUCTS
    // =====================================================

    const loadProducts = async () => {

        try {

            const response =
                await api.get(
                    "/products"
                );


            setProducts(

                Array.isArray(
                    response.data
                )
                    ? response.data
                    : []

            );

        } catch (error) {

            console.error(
                error
            );


            setProducts([]);
        }
    };


    useEffect(() => {

        loadProducts();

    }, []);


    // =====================================================
    // SEARCH FILTER
    // =====================================================

    const filteredProducts =
        products.filter(
            (product) => {

                const searchValue =
                    search
                        .trim()
                        .toLowerCase();


                // Show everything
                // when search is empty

                if (!searchValue) {
                    return true;
                }


                const name =
                    String(
                        product.name || ""
                    ).toLowerCase();


                const barcode =
                    String(
                        product.barcode || ""
                    ).toLowerCase();


                const wholesalePrice =
                    String(
                        product.wholesalePrice ?? ""
                    ).toLowerCase();


                const retailPrice =
                    String(
                        product.retailPrice ?? ""
                    ).toLowerCase();


                const quantity =
                    String(
                        product.quantity ?? ""
                    ).toLowerCase();


                return (

                    name.includes(
                        searchValue
                    ) ||

                    barcode.includes(
                        searchValue
                    ) ||

                    wholesalePrice.includes(
                        searchValue
                    ) ||

                    retailPrice.includes(
                        searchValue
                    ) ||

                    quantity.includes(
                        searchValue
                    )

                );
            }
        );


    // =====================================================
    // CLEAR SEARCH
    // =====================================================

    const clearSearch = () => {

        setSearch("");

    };


    // =====================================================
    // FORM CHANGE
    // =====================================================

    const handleChange = (e) => {

        setForm({

            ...form,

            [e.target.name]:
            e.target.value,

        });
    };


    // =====================================================
    // BARCODE PREVIEW
    // =====================================================

    useEffect(() => {

        if (
            !barcodeRef.current ||
            !form.barcode
        ) {

            return;
        }


        try {

            JsBarcode(

                barcodeRef.current,

                form.barcode,

                {
                    format:
                        "CODE128",

                    width:
                        2,

                    height:
                        60,

                    displayValue:
                        true,
                }

            );

        } catch (error) {

            console.error(
                "Barcode generation error:",
                error
            );
        }

    }, [form.barcode]);


    // =====================================================
    // GENERATE BARCODE
    // =====================================================

    const generateBarcode = () => {

        const barcode =
            "200" +
            Date.now()
                .toString()
                .slice(-10);


        setForm({

            ...form,

            barcode,

        });
    };


    // =====================================================
    // SCAN BARCODE
    // =====================================================

    const handleScan = (barcode) => {

        setForm({

            ...form,

            barcode,

        });


        setShowScanner(
            false
        );
    };


    // =====================================================
    // OPEN ADD FORM
    // =====================================================

    const openAddForm = () => {

        setEditingId(
            null
        );


        setForm({

            name: "",

            wholesalePrice: "",

            retailPrice: "",

            quantity: "",

            barcode: "",

            lowStockLevel: 0,

        });


        setShowForm(
            true
        );
    };


    // =====================================================
    // EDIT PRODUCT
    // =====================================================

    const editProduct = (
        product
    ) => {

        setEditingId(
            product._id
        );


        setForm({

            name:
                product.name || "",

            wholesalePrice:
                product.wholesalePrice ??
                "",

            retailPrice:
                product.retailPrice ??
                "",

            quantity:
                product.quantity ??
                "",

            barcode:
                product.barcode ||
                "",

            lowStockLevel:
                product.lowStockLevel ??
                3,

        });


        setShowForm(
            true
        );


        window.scrollTo({

            top: 0,

            behavior:
                "smooth",

        });
    };


    // =====================================================
    // CANCEL FORM
    // =====================================================

    const cancelForm = () => {

        setEditingId(
            null
        );


        setForm({

            name: "",

            wholesalePrice: "",

            retailPrice: "",

            quantity: "",

            barcode: "",

            lowStockLevel: 0,

        });


        setShowForm(
            false
        );
    };


    // =====================================================
    // SAVE / UPDATE PRODUCT
    // =====================================================

    const handleSubmit = async (
        e
    ) => {

        e.preventDefault();


        if (
            !form.name.trim()
        ) {

            alert(
                "Enter product name"
            );

            return;
        }


        if (
            form.wholesalePrice === ""
        ) {

            alert(
                "Enter wholesale price"
            );

            return;
        }


        if (
            form.retailPrice === ""
        ) {

            alert(
                "Enter retail price"
            );

            return;
        }


        if (
            form.quantity === ""
        ) {

            alert(
                "Enter quantity"
            );

            return;
        }


        if (
            form.lowStockLevel === "" ||
            Number(
                form.lowStockLevel
            ) < 0
        ) {

            alert(
                "Enter a valid low stock level"
            );

            return;
        }


        try {

            const productData = {

                name:
                    form.name.trim(),


                wholesalePrice:
                    Number(
                        form.wholesalePrice
                    ),


                retailPrice:
                    Number(
                        form.retailPrice
                    ),


                quantity:
                    Number(
                        form.quantity
                    ),


                barcode:
                    form.barcode.trim() ||
                    null,


                lowStockLevel:
                    Number(
                        form.lowStockLevel
                    ),

            };


            // =================================================
            // UPDATE
            // =================================================

            if (
                editingId
            ) {

                await api.put(

                    `/products/${editingId}`,

                    productData

                );


                alert(
                    "Product updated successfully"
                );
            }


                // =================================================
                // CREATE
            // =================================================

            else {

                await api.post(

                    "/products",

                    productData

                );


                alert(
                    "Product added successfully"
                );
            }


            cancelForm();


            loadProducts();


        } catch (error) {

            console.error(
                error
            );


            alert(

                error.response?.data
                    ?.message ||

                "Failed to save product"

            );
        }
    };


    // =====================================================
    // DELETE PRODUCT
    // =====================================================

    const deleteProduct =
        async (
            product
        ) => {

            const confirmed =
                window.confirm(

                    `Are you sure you want to delete "${product.name}"?`

                );


            if (
                !confirmed
            ) {

                return;
            }


            try {

                await api.delete(

                    `/products/${product._id}`

                );


                alert(
                    "Product deleted successfully"
                );


                loadProducts();


            } catch (error) {

                console.error(
                    error
                );


                alert(

                    error.response?.data
                        ?.message ||

                    "Failed to delete product"

                );
            }
        };


    // =====================================================
    // PRINT BARCODE
    // =====================================================

    const printBarcode = (
        barcode
    ) => {

        if (!barcode) {

            alert(
                "This product does not have a barcode"
            );

            return;
        }


        navigate(

            `/barcode-print?barcode=${encodeURIComponent(
                barcode
            )}`

        );
    };


    // =====================================================
    // RETURN
    // =====================================================

    return (

        <div className="max-w-7xl mx-auto">


            {/* =================================================
                HEADER
            ================================================== */}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

                <div>

                    <h2 className="text-2xl font-bold">
                        Products
                    </h2>


                    <p className="text-gray-500">
                        Manage your products
                    </p>

                </div>


                <button

                    onClick={
                        openAddForm
                    }

                    className="flex items-center justify-center gap-2 bg-black text-white px-4 py-2 rounded-lg"

                >

                    <Plus
                        size={18}
                    />

                    Add Product

                </button>

            </div>


            {/* =================================================
                SEARCH
            ================================================== */}

            <div className="bg-white border rounded-xl p-4 mb-6">

                <div className="flex flex-col sm:flex-row gap-3">

                    <div className="relative flex-1">

                        <Search
                            size={19}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />


                        <input

                            type="text"

                            value={
                                search
                            }

                            onChange={(e) =>
                                setSearch(
                                    e.target.value
                                )
                            }

                            placeholder="Search product name or barcode..."

                            className="w-full border rounded-lg pl-10 pr-10 py-2.5 outline-none focus:ring-2 focus:ring-black"

                        />


                        {search && (

                            <button

                                type="button"

                                onClick={
                                    clearSearch
                                }

                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"

                            >

                                <X
                                    size={18}
                                />

                            </button>

                        )}

                    </div>


                    <div className="flex items-center text-sm text-gray-500 px-1">

                        {filteredProducts.length}{" "}

                        {filteredProducts.length === 1
                            ? "product"
                            : "products"}

                    </div>

                </div>

            </div>


            {/* =================================================
                ADD / EDIT FORM
            ================================================== */}

            {showForm && (

                <div className="bg-white border rounded-xl p-5 mb-6">


                    <div className="flex items-center justify-between mb-4">

                        <h3 className="font-semibold">

                            {editingId
                                ? "Edit Product"
                                : "Add Product"}

                        </h3>


                        <button

                            type="button"

                            onClick={
                                cancelForm
                            }

                            className="text-gray-500 hover:text-black"

                        >

                            Cancel

                        </button>

                    </div>


                    <form

                        onSubmit={
                            handleSubmit
                        }

                        className="grid grid-cols-1 md:grid-cols-2 gap-4"

                    >


                        {/* Product Name */}

                        <div>

                            <label className="text-sm">
                                Product Name
                            </label>


                            <input

                                name="name"

                                value={
                                    form.name
                                }

                                onChange={
                                    handleChange
                                }

                                className="w-full border rounded-lg p-2 mt-1"

                                placeholder="Enter product name"

                                required

                            />

                        </div>


                        {/* Wholesale */}

                        <div>

                            <label className="text-sm">
                                Wholesale Price
                            </label>


                            <input

                                type="number"

                                name="wholesalePrice"

                                value={
                                    form.wholesalePrice
                                }

                                onChange={
                                    handleChange
                                }

                                className="w-full border rounded-lg p-2 mt-1"

                                min="0"

                                required

                            />

                        </div>


                        {/* Retail */}

                        <div>

                            <label className="text-sm">
                                Retail Price
                            </label>


                            <input

                                type="number"

                                name="retailPrice"

                                value={
                                    form.retailPrice
                                }

                                onChange={
                                    handleChange
                                }

                                className="w-full border rounded-lg p-2 mt-1"

                                min="0"

                                required

                            />

                        </div>


                        {/* Quantity */}

                        <div>

                            <label className="text-sm">
                                Quantity
                            </label>


                            <input

                                type="number"

                                name="quantity"

                                value={
                                    form.quantity
                                }

                                onChange={
                                    handleChange
                                }

                                className="w-full border rounded-lg p-2 mt-1"

                                min="0"

                                required

                            />

                        </div>


                        {/* Low Stock */}

                        <div>

                            <label className="text-sm">
                                Low Stock Alert At
                            </label>


                            <input

                                type="number"

                                name="lowStockLevel"

                                value={
                                    form.lowStockLevel
                                }

                                onChange={
                                    handleChange
                                }

                                className="w-full border rounded-lg p-2 mt-1"

                                min="0"

                                required

                            />


                            <p className="text-xs text-gray-500 mt-1">

                                Show this product as low stock when quantity reaches this level.

                            </p>

                        </div>


                        {/* Barcode */}

                        <div className="md:col-span-2">

                            <label className="text-sm">
                                Barcode
                            </label>


                            <div className="flex gap-2 mt-1">

                                <input

                                    name="barcode"

                                    value={
                                        form.barcode
                                    }

                                    onChange={
                                        handleChange
                                    }

                                    className="flex-1 border rounded-lg p-2"

                                    placeholder="Enter or scan barcode"

                                />


                                <button

                                    type="button"

                                    onClick={() =>
                                        setShowScanner(
                                            true
                                        )
                                    }

                                    className="border px-3 rounded-lg"

                                    title="Scan barcode"

                                >

                                    <ScanBarcode
                                        size={20}
                                    />

                                </button>


                                {!editingId && (

                                    <button

                                        type="button"

                                        onClick={
                                            generateBarcode
                                        }

                                        className="bg-gray-900 text-white px-3 rounded-lg"

                                    >

                                        Generate

                                    </button>

                                )}

                            </div>

                        </div>


                        {/* Barcode Preview */}

                        {form.barcode && (

                            <div className="md:col-span-2 border rounded-lg p-4">

                                <p className="text-sm text-gray-500 mb-2">
                                    Barcode Preview
                                </p>


                                <svg
                                    ref={
                                        barcodeRef
                                    }
                                ></svg>

                            </div>

                        )}


                        {/* Save */}

                        <div className="md:col-span-2">

                            <button

                                type="submit"

                                className="bg-black text-white px-5 py-2 rounded-lg"

                            >

                                {editingId
                                    ? "Update Product"
                                    : "Save Product"}

                            </button>

                        </div>

                    </form>

                </div>

            )}


            {/* =================================================
                PRODUCT TABLE
            ================================================== */}

            <div className="bg-white border rounded-xl overflow-hidden">


                <div className="p-4 border-b">

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

                        <div>

                            <h3 className="font-semibold">
                                Product List
                            </h3>


                            <p className="text-xs text-gray-500 mt-1">

                                Showing{" "}

                                {filteredProducts.length}

                                {" "}of{" "}

                                {products.length}

                                {" "}products

                            </p>

                        </div>

                    </div>

                </div>


                <div className="overflow-x-auto">

                    <table className="w-full text-sm">

                        <thead className="bg-gray-50">

                        <tr>

                            <th className="text-left p-3">
                                Product
                            </th>


                            <th className="text-left p-3">
                                Wholesale
                            </th>


                            <th className="text-left p-3">
                                Retail
                            </th>


                            <th className="text-left p-3">
                                Quantity
                            </th>


                            <th className="text-left p-3">
                                Low Stock At
                            </th>


                            <th className="text-left p-3">
                                Barcode
                            </th>


                            <th className="text-left p-3">
                                Actions
                            </th>

                        </tr>

                        </thead>


                        <tbody>


                        {/* =================================================
                                FILTERED PRODUCTS
                            ================================================== */}

                        {filteredProducts.map(

                            (product) => (

                                <tr

                                    key={
                                        product._id
                                    }

                                    className="border-t"

                                >


                                    {/* Product */}

                                    <td className="p-3 font-medium">

                                        {
                                            product.name
                                        }

                                    </td>


                                    {/* Wholesale */}

                                    <td className="p-3">

                                        Rs.{" "}

                                        {
                                            product.wholesalePrice
                                        }

                                    </td>


                                    {/* Retail */}

                                    <td className="p-3">

                                        Rs.{" "}

                                        {
                                            product.retailPrice
                                        }

                                    </td>


                                    {/* Quantity */}

                                    <td className="p-3">

                                            <span

                                                className={

                                                    Number(
                                                        product.quantity
                                                    ) <=
                                                    Number(
                                                        product.lowStockLevel ??
                                                        0
                                                    )

                                                        ? "text-red-600 font-semibold"

                                                        : ""

                                                }

                                            >

                                                {
                                                    product.quantity
                                                }

                                            </span>

                                    </td>


                                    {/* Low Stock */}

                                    <td className="p-3">

                                        {
                                            product.lowStockLevel ??
                                            3
                                        }

                                    </td>


                                    {/* Barcode */}

                                    <td className="p-3">

                                        {product.barcode ? (

                                            <button

                                                type="button"

                                                onClick={() =>
                                                    printBarcode(
                                                        product.barcode
                                                    )
                                                }

                                                className="text-blue-600 hover:text-blue-800 underline"

                                                title="Print barcode labels"

                                            >

                                                {
                                                    product.barcode
                                                }

                                            </button>

                                        ) : (

                                            <span className="text-gray-400">

                                                    No barcode

                                                </span>

                                        )}

                                    </td>


                                    {/* Actions */}

                                    <td className="p-3">

                                        <div className="flex items-center gap-2">


                                            {/* Edit */}

                                            <button

                                                type="button"

                                                onClick={() =>
                                                    editProduct(
                                                        product
                                                    )
                                                }

                                                className="flex items-center gap-1 border px-3 py-1.5 rounded-lg hover:bg-gray-50"

                                            >

                                                <Pencil
                                                    size={15}
                                                />

                                                Edit

                                            </button>


                                            {/* Print */}

                                            {product.barcode && (

                                                <button

                                                    type="button"

                                                    onClick={() =>
                                                        printBarcode(
                                                            product.barcode
                                                        )
                                                    }

                                                    className="flex items-center gap-1 border px-3 py-1.5 rounded-lg hover:bg-gray-50"

                                                >

                                                    <Printer
                                                        size={15}
                                                    />

                                                    Print

                                                </button>

                                            )}


                                            {/* Delete */}

                                            <button

                                                type="button"

                                                onClick={() =>
                                                    deleteProduct(
                                                        product
                                                    )
                                                }

                                                className="flex items-center gap-1 border border-red-200 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50"

                                            >

                                                <Trash2
                                                    size={15}
                                                />

                                                Delete

                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            )

                        )}


                        {/* =================================================
                                NO RESULTS
                            ================================================== */}

                        {!filteredProducts.length && (

                            <tr>

                                <td

                                    colSpan="7"

                                    className="p-10 text-center"

                                >

                                    <div className="flex flex-col items-center">

                                        <Search
                                            size={32}
                                            className="text-gray-300 mb-2"
                                        />


                                        <p className="font-medium text-gray-600">

                                            {search
                                                ? "No products found"
                                                : "No products available"}

                                        </p>


                                        {search && (

                                            <button

                                                type="button"

                                                onClick={
                                                    clearSearch
                                                }

                                                className="text-sm text-blue-600 hover:underline mt-2"

                                            >

                                                Clear search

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
                BARCODE SCANNER
            ================================================== */}

            {showScanner && (

                <BarcodeScanner

                    onScan={
                        handleScan
                    }

                    onClose={() =>
                        setShowScanner(
                            false
                        )
                    }

                />

            )}

        </div>
    );
}