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
    // DAILY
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


    // =====================================================
    // MONTHLY
    // =====================================================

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


    // =====================================================
    // PRODUCTS
    // =====================================================

    const [products, setProducts] =
        useState([]);


    // =====================================================
    // LOADING
    // =====================================================

    const [loading, setLoading] =
        useState(true);


    // =====================================================
    // ERROR
    // =====================================================

    const [error, setError] =
        useState("");


    // =====================================================
    // LOAD DASHBOARD
    // =====================================================

    const loadDashboard = async () => {

        try {

            setLoading(true);
            setError("");


            const [
                dailyResponse,
                monthlyResponse,
                productsResponse,
            ] = await Promise.all([

                api.get(
                    "/reports/daily"
                ),

                api.get(
                    "/reports/monthly"
                ),

                api.get(
                    "/products"
                ),

            ]);


            console.log(
                "DAILY REPORT:",
                dailyResponse.data
            );


            console.log(
                "MONTHLY REPORT:",
                monthlyResponse.data
            );


            // =================================================
            // DAILY
            // =================================================

            const dailyData =
                dailyResponse.data || {};


            setDaily({

                grossSales:
                    Number(
                        dailyData.grossSales
                    ) || 0,

                returns:
                    Number(
                        dailyData.returns
                    ) || 0,

                netSales:
                    Number(
                        dailyData.netSales
                    ) || 0,


                grossProfit:
                    Number(
                        dailyData.grossProfit
                    ) || 0,

                returnedProfit:
                    Number(
                        dailyData.returnedProfit
                    ) || 0,

                netProfit:
                    Number(
                        dailyData.netProfit
                    ) || 0,


                salesCount:
                    Number(
                        dailyData.salesCount
                    ) || 0,

                returnsCount:
                    Number(
                        dailyData.returnsCount
                    ) || 0,
            });


            // =================================================
            // MONTHLY
            // =================================================

            const monthlyData =
                monthlyResponse.data || {};


            setMonthly({

                grossSales:
                    Number(
                        monthlyData.grossSales
                    ) || 0,

                returns:
                    Number(
                        monthlyData.returns
                    ) || 0,

                netSales:
                    Number(
                        monthlyData.netSales
                    ) || 0,


                grossProfit:
                    Number(
                        monthlyData.grossProfit
                    ) || 0,

                returnedProfit:
                    Number(
                        monthlyData.returnedProfit
                    ) || 0,

                netProfit:
                    Number(
                        monthlyData.netProfit
                    ) || 0,


                salesCount:
                    Number(
                        monthlyData.salesCount
                    ) || 0,

                returnsCount:
                    Number(
                        monthlyData.returnsCount
                    ) || 0,
            });


            // =================================================
            // PRODUCTS
            // =================================================

            if (
                Array.isArray(
                    productsResponse.data
                )
            ) {

                setProducts(
                    productsResponse.data
                );

            } else {

                setProducts([]);

            }


        } catch (error) {

            console.error(
                "Dashboard error:",
                error
            );


            if (
                error.response?.status ===
                401
            ) {

                setError(
                    "Session expired. Please login again."
                );

            } else {

                setError(
                    error.response?.data?.message ||
                    "Failed to load dashboard."
                );

            }

        } finally {

            setLoading(false);

        }

    };


    // =====================================================
    // LOAD WHEN PAGE OPENS
    // =====================================================

    useEffect(() => {

        loadDashboard();

    }, []);


    // =====================================================
    // LOW STOCK
    // =====================================================

    const lowStockProducts =
        products.filter(
            (product) =>
                Number(product.quantity) <=
                Number(product.lowStockLevel ?? 3)
        );


    // =====================================================
    // TOTAL PRODUCTS
    // =====================================================

    const totalProducts =
        products.length;


    // =====================================================
    // MONEY FORMAT
    // =====================================================

    const money = (value) => {

        return Number(
            value || 0
        ).toLocaleString(
            "en-LK"
        );

    };


    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {

        return (

            <div className="max-w-7xl mx-auto">

                <div className="mb-6">

                    <h2 className="text-2xl font-bold">
                        Dashboard
                    </h2>

                    <p className="text-gray-500">
                        Overview of your POS
                    </p>

                </div>


                <div className="bg-white border rounded-xl p-8 text-center">

                    <p className="text-gray-500">
                        Loading dashboard...
                    </p>

                </div>

            </div>

        );

    }


    // =====================================================
    // DASHBOARD
    // =====================================================

    return (

        <div className="max-w-7xl mx-auto">


            {/* =================================================
                HEADER
            ================================================== */}

            <div className="flex items-center justify-between mb-6">

                <div>

                    <h2 className="text-2xl font-bold">
                        Dashboard
                    </h2>

                    <p className="text-gray-500">
                        Overview of your POS
                    </p>

                </div>


                <button
                    onClick={loadDashboard}
                    className="flex items-center gap-2 border px-3 py-2 rounded-lg hover:bg-gray-50"
                >

                    <RefreshCw
                        size={17}
                    />

                    Refresh

                </button>

            </div>


            {/* =================================================
                ERROR
            ================================================== */}

            {error && (

                <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg mb-6">

                    {error}

                </div>

            )}


            {/* =================================================
                TODAY
            ================================================== */}

            <div className="mb-3">

                <h3 className="font-semibold text-lg">
                    Today
                </h3>

            </div>


            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">


                {/* =================================================
                    TODAY'S SALES
                ================================================== */}

                <div className="bg-white border rounded-xl p-5">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-gray-500">
                                Today's Sales
                            </p>

                            <h3 className="text-2xl font-bold mt-1">

                                Rs.{" "}

                                {money(
                                    daily.netSales
                                )}

                            </h3>

                        </div>


                        <div className="bg-gray-100 p-3 rounded-lg">

                            <DollarSign
                                size={22}
                            />

                        </div>

                    </div>

                </div>


                {/* =================================================
                    TODAY'S PROFIT
                ================================================== */}

                <div className="bg-white border rounded-xl p-5">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-gray-500">
                                Today's Profit
                            </p>

                            <h3 className="text-2xl font-bold mt-1">

                                Rs.{" "}

                                {money(
                                    daily.netProfit
                                )}

                            </h3>

                        </div>


                        <div className="bg-gray-100 p-3 rounded-lg">

                            <TrendingUp
                                size={22}
                            />

                        </div>

                    </div>

                </div>


                {/* =================================================
                    TODAY'S BILLS
                ================================================== */}

                <div className="bg-white border rounded-xl p-5">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-gray-500">
                                Today's Bills
                            </p>

                            <h3 className="text-2xl font-bold mt-1">

                                {daily.salesCount}

                            </h3>

                        </div>


                        <div className="bg-gray-100 p-3 rounded-lg">

                            <ShoppingCart
                                size={22}
                            />

                        </div>

                    </div>

                </div>


                {/* =================================================
                    TOTAL PRODUCTS
                ================================================== */}

                <div className="bg-white border rounded-xl p-5">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-gray-500">
                                Total Products
                            </p>

                            <h3 className="text-2xl font-bold mt-1">

                                {totalProducts}

                            </h3>

                        </div>


                        <div className="bg-gray-100 p-3 rounded-lg">

                            <Package
                                size={22}
                            />

                        </div>

                    </div>

                </div>

            </div>


            {/* =================================================
                TODAY'S RETURN INFORMATION
            ================================================== */}

            <div className="bg-white border rounded-xl p-5 mb-8">

                <div className="flex justify-between items-center">

                    <div>

                        <p className="text-sm text-gray-500">
                            Today's Returns
                        </p>

                        <h3 className="text-xl font-bold mt-1">

                            Rs.{" "}

                            {money(
                                daily.returns
                            )}

                        </h3>

                    </div>


                    <div>

                        <p className="text-sm text-gray-500 text-right">
                            Return Bills
                        </p>

                        <h3 className="text-xl font-bold mt-1 text-right">

                            {daily.returnsCount}

                        </h3>

                    </div>

                </div>

            </div>


            {/* =================================================
                THIS MONTH
            ================================================== */}

            <div className="mb-3">

                <h3 className="font-semibold text-lg">
                    This Month
                </h3>

            </div>


            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">


                {/* =================================================
                    MONTHLY SALES
                ================================================== */}

                <div className="bg-white border rounded-xl p-5">

                    <p className="text-sm text-gray-500">
                        Monthly Sales
                    </p>

                    <h3 className="text-2xl font-bold mt-1">

                        Rs.{" "}

                        {money(
                            monthly.netSales
                        )}

                    </h3>

                    <p className="text-sm text-gray-400 mt-2">

                        {monthly.salesCount} bills

                    </p>

                </div>


                {/* =================================================
                    MONTHLY PROFIT
                ================================================== */}

                <div className="bg-white border rounded-xl p-5">

                    <p className="text-sm text-gray-500">
                        Monthly Profit
                    </p>

                    <h3 className="text-2xl font-bold mt-1">

                        Rs.{" "}

                        {money(
                            monthly.netProfit
                        )}

                    </h3>

                    <p className="text-sm text-gray-400 mt-2">

                        Current month

                    </p>

                </div>


                {/* =================================================
                    LOW STOCK
                ================================================== */}

                <div className="bg-white border rounded-xl p-5">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-gray-500">
                                Low Stock
                            </p>

                            <h3 className="text-2xl font-bold mt-1">

                                {
                                    lowStockProducts.length
                                }

                            </h3>

                        </div>


                        <div className="bg-gray-100 p-3 rounded-lg">

                            <AlertTriangle
                                size={22}
                            />

                        </div>

                    </div>


                    <p className="text-sm text-gray-400 mt-2">

                        Products at or below their individual low-stock level

                    </p>

                </div>

            </div>


            {/* =================================================
                MONTHLY RETURN
            ================================================== */}

            <div className="bg-white border rounded-xl p-5 mb-8">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    <div>

                        <p className="text-sm text-gray-500">
                            Monthly Gross Sales
                        </p>

                        <p className="text-xl font-bold mt-1">

                            Rs.{" "}

                            {money(
                                monthly.grossSales
                            )}

                        </p>

                    </div>


                    <div>

                        <p className="text-sm text-gray-500">
                            Monthly Returns
                        </p>

                        <p className="text-xl font-bold mt-1">

                            Rs.{" "}

                            {money(
                                monthly.returns
                            )}

                        </p>

                    </div>


                    <div>

                        <p className="text-sm text-gray-500">
                            Net Monthly Sales
                        </p>

                        <p className="text-xl font-bold mt-1">

                            Rs.{" "}

                            {money(
                                monthly.netSales
                            )}

                        </p>

                    </div>

                </div>

            </div>


            {/* =================================================
                LOW STOCK PRODUCTS
            ================================================== */}

            <div className="bg-white border rounded-xl">

                <div className="p-4 border-b">

                    <h3 className="font-semibold">
                        Low Stock Products
                    </h3>

                </div>


                {lowStockProducts.length === 0 ? (

                    <div className="p-6 text-center text-gray-400">

                        No low-stock products

                    </div>

                ) : (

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
                                    Quantity
                                </th>

                                <th className="text-left p-3">
                                    Alert At
                                </th>

                            </tr>

                            </thead>


                            <tbody>

                            {lowStockProducts.map(
                                (product) => (

                                    <tr
                                        key={
                                            product._id
                                        }
                                        className="border-t"
                                    >

                                        <td className="p-3 font-medium">

                                            {
                                                product.name
                                            }

                                        </td>


                                        <td className="p-3">

                                            {
                                                product.barcode ||
                                                "-"
                                            }

                                        </td>


                                        <td className="p-3 text-red-600 font-semibold">

                                            {
                                                product.quantity
                                            }

                                        </td>


                                        <td className="p-3">

                                            {
                                                product.lowStockLevel ?? 3
                                            }

                                        </td>

                                    </tr>

                                )
                            )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
}