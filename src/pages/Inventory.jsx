import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Inventory() {

    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);


    // =====================================================
    // LOAD PRODUCTS
    // =====================================================

    useEffect(() => {
        loadProducts();
    }, []);


    const loadProducts = async () => {

        try {

            setLoading(true);

            const response =
                await api.get("/products");


            setProducts(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );

        } catch (error) {

            console.error(
                "Failed to load inventory:",
                error
            );

            setProducts([]);

        } finally {

            setLoading(false);

        }
    };


    // =====================================================
    // CHECK LOW STOCK
    // =====================================================

    const isLowStock = (product) => {

        const quantity =
            Number(product.quantity) || 0;

        const lowStockLevel =
            Number(
                product.lowStockLevel ?? 3
            );

        return quantity <= lowStockLevel;
    };


    // =====================================================
    // UI
    // =====================================================

    return (

        <div className="max-w-7xl mx-auto">

            {/* =================================================
                HEADER
            ================================================== */}

            <div className="mb-6">

                <h2 className="text-2xl font-bold">
                    Inventory
                </h2>

                <p className="text-gray-500">
                    Check your current stock
                </p>

            </div>


            {/* =================================================
                INVENTORY TABLE
            ================================================== */}

            <div className="bg-white border rounded-xl overflow-hidden">

                <div className="overflow-x-auto">

                    <table className="w-full text-sm">

                        <thead className="bg-gray-50">

                        <tr>

                            <th className="text-left p-3">
                                Product
                            </th>

                            <th className="text-left p-3">
                                Barcode
                            </th>

                            <th className="text-left p-3">
                                Stock
                            </th>

                            <th className="text-left p-3">
                                Low Stock At
                            </th>

                            <th className="text-left p-3">
                                Status
                            </th>

                        </tr>

                        </thead>


                        <tbody>

                        {/* =================================================
                                LOADING
                            ================================================== */}

                        {loading && (

                            <tr>

                                <td
                                    colSpan="5"
                                    className="p-8 text-center text-gray-500"
                                >
                                    Loading inventory...
                                </td>

                            </tr>

                        )}


                        {/* =================================================
                                PRODUCTS
                            ================================================== */}

                        {!loading &&
                            products.map(
                                (product) => {

                                    const lowStock =
                                        isLowStock(
                                            product
                                        );


                                    const lowStockLevel =
                                        Number(
                                            product.lowStockLevel ?? 3
                                        );


                                    return (

                                        <tr
                                            key={
                                                product._id
                                            }
                                            className={`border-t ${
                                                lowStock
                                                    ? "bg-red-50"
                                                    : ""
                                            }`}
                                        >

                                            {/* Product */}

                                            <td className="p-3 font-medium">

                                                {
                                                    product.name
                                                }

                                            </td>


                                            {/* Barcode */}

                                            <td className="p-3">

                                                {
                                                    product.barcode ||
                                                    "-"
                                                }

                                            </td>


                                            {/* Current Stock */}

                                            <td
                                                className={`p-3 font-medium ${
                                                    lowStock
                                                        ? "text-red-600"
                                                        : ""
                                                }`}
                                            >

                                                {
                                                    product.quantity
                                                }

                                            </td>


                                            {/* Low Stock Level */}

                                            <td className="p-3">

                                                {
                                                    lowStockLevel
                                                }

                                            </td>


                                            {/* Status */}

                                            <td className="p-3">

                                                {lowStock ? (

                                                    <span className="text-red-600 font-medium">

                                                            Low Stock

                                                        </span>

                                                ) : (

                                                    <span className="text-green-600">

                                                            Available

                                                        </span>

                                                )}

                                            </td>

                                        </tr>

                                    );

                                }
                            )}


                        {/* =================================================
                                EMPTY
                            ================================================== */}

                        {!loading &&
                            products.length === 0 && (

                                <tr>

                                    <td
                                        colSpan="5"
                                        className="p-8 text-center text-gray-500"
                                    >

                                        No products found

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