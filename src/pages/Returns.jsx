import { useState } from "react";

import {
    Search,
    RotateCcw,
} from "lucide-react";

import api from "../api/axios";


export default function Returns() {

    // =====================================================
    // SALE NUMBER SEARCH
    // =====================================================

    const [saleNumber, setSaleNumber] =
        useState("");


    // =====================================================
    // SALE
    // =====================================================

    const [sale, setSale] =
        useState(null);


    // =====================================================
    // RETURN QUANTITIES
    // =====================================================

    const [returnQuantities, setReturnQuantities] =
        useState({});


    // =====================================================
    // REASON
    // =====================================================

    const [reason, setReason] =
        useState("");


    // =====================================================
    // LOADING
    // =====================================================

    const [loading, setLoading] =
        useState(false);


    // =====================================================
    // SEARCH SALE BY SIMPLE SALE NUMBER
    // Example: 123 -> SALE #000123
    // =====================================================

    const searchSale = async () => {

        const cleanNumber =
            saleNumber.trim();


        if (!cleanNumber) {

            alert("Enter a Sale ID");

            return;
        }


        if (
            !/^\d+$/.test(cleanNumber)
        ) {

            alert(
                "Enter a valid Sale ID. Example: 123"
            );

            return;
        }


        setLoading(true);

        setSale(null);
        setReturnQuantities({});


        try {

            const response =
                await api.get(
                    `/sales/number/${cleanNumber}`
                );


            const saleData =
                response.data;


            if (!saleData) {

                alert("Sale not found");

                return;
            }


            // =================================================
            // CALCULATE RETURN AVAILABILITY
            // =================================================

            const items =
                Array.isArray(
                    saleData.items
                )
                    ? saleData.items.map(
                        (item) => {

                            const returnedQuantity =
                                Number(
                                    item.returnedQuantity
                                ) || 0;


                            const originalQuantity =
                                Number(
                                    item.quantity
                                ) || 0;


                            const availableQuantity =
                                Math.max(
                                    0,
                                    originalQuantity -
                                    returnedQuantity
                                );


                            return {
                                ...item,

                                returnedQuantity:
                                returnedQuantity,

                                availableQuantity:
                                availableQuantity,
                            };
                        }
                    )
                    : [];


            setSale({
                ...saleData,
                items,
            });


        } catch (error) {

            console.error(
                "Sale search error:",
                error
            );


            setSale(null);


            alert(
                error.response?.data?.message ||
                "Sale not found"
            );


        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // CHANGE RETURN QUANTITY
    // =====================================================

    const changeReturnQuantity = (
        productId,
        quantity,
        max
    ) => {

        let value =
            Number(quantity);


        if (
            Number.isNaN(value) ||
            value < 0
        ) {
            value = 0;
        }


        if (value > max) {
            value = max;
        }


        setReturnQuantities(
            (current) => ({
                ...current,

                [productId]:
                value,
            })
        );
    };


    // =====================================================
    // SELECTED ITEMS
    // =====================================================

    const selectedItems =
        sale
            ? sale.items
                .filter(
                    (item) =>
                        Number(
                            returnQuantities[
                                String(
                                    item.productId
                                )
                                ]
                        ) > 0
                )
                .map(
                    (item) => ({

                        productId:
                        item.productId,

                        quantity:
                            Number(
                                returnQuantities[
                                    String(
                                        item.productId
                                    )
                                    ]
                            ),
                    })
                )
            : [];


    // =====================================================
    // REFUND TOTAL
    // =====================================================

    const refundTotal =
        sale
            ? sale.items.reduce(
                (total, item) => {

                    const quantity =
                        Number(
                            returnQuantities[
                                String(
                                    item.productId
                                )
                                ]
                        ) || 0;


                    const finalPrice =
                        Number(
                            item.finalPrice
                        ) || 0;


                    return (
                        total +
                        finalPrice *
                        quantity
                    );
                },

                0
            )
            : 0;


    // =====================================================
    // RETURNED PROFIT
    // =====================================================

    const returnedProfit =
        sale
            ? sale.items.reduce(
                (total, item) => {

                    const quantity =
                        Number(
                            returnQuantities[
                                String(
                                    item.productId
                                )
                                ]
                        ) || 0;


                    const finalPrice =
                        Number(
                            item.finalPrice
                        ) || 0;


                    const wholesalePrice =
                        Number(
                            item.wholesalePrice
                        ) || 0;


                    return (
                        total +
                        (
                            finalPrice -
                            wholesalePrice
                        ) *
                        quantity
                    );
                },

                0
            )
            : 0;


    // =====================================================
    // PROCESS RETURN
    // =====================================================

    const processReturn = async () => {

        if (!sale) {

            alert(
                "Search for a sale first"
            );

            return;
        }


        if (
            selectedItems.length === 0
        ) {

            alert(
                "Select at least one item to return"
            );

            return;
        }


        // =================================================
        // REQUIRE REASON
        // =================================================

        if (!reason.trim()) {

            alert(
                "Please select a return reason"
            );

            return;
        }


        // =================================================
        // CONFIRM
        // =================================================

        const confirmed =
            window.confirm(
                `Process return of Rs. ${refundTotal.toLocaleString()}?`
            );


        if (!confirmed) {
            return;
        }


        setLoading(true);


        try {

            const response =
                await api.post(
                    "/returns",
                    {

                        // IMPORTANT:
                        // Backend Return model uses
                        // the MongoDB sale _id.

                        saleId:
                        sale._id,

                        items:
                        selectedItems,

                        reason:
                            reason.trim(),
                    }
                );


            alert(
                response.data?.message ||
                "Return processed successfully"
            );


            // =================================================
            // RELOAD SAME SALE USING SIMPLE SALE NUMBER
            // =================================================

            const updatedResponse =
                await api.get(
                    `/sales/number/${sale.saleNumber}`
                );


            const updatedSale =
                updatedResponse.data;


            const updatedItems =
                Array.isArray(
                    updatedSale.items
                )
                    ? updatedSale.items.map(
                        (item) => {

                            const returnedQuantity =
                                Number(
                                    item.returnedQuantity
                                ) || 0;


                            const originalQuantity =
                                Number(
                                    item.quantity
                                ) || 0;


                            return {
                                ...item,

                                returnedQuantity:
                                returnedQuantity,

                                availableQuantity:
                                    Math.max(
                                        0,
                                        originalQuantity -
                                        returnedQuantity
                                    ),
                            };
                        }
                    )
                    : [];


            setSale({
                ...updatedSale,
                items:
                updatedItems,
            });


            // Clear selected return quantities

            setReturnQuantities({});


            // Clear reason

            setReason("");


        } catch (error) {

            console.error(
                "Return error:",
                error
            );


            alert(
                error.response?.data?.message ||
                "Failed to process return"
            );


        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // FORMAT SALE NUMBER
    // =====================================================

    const formattedSaleNumber =
        sale?.saleNumber != null
            ? String(
                sale.saleNumber
            ).padStart(6, "0")
            : "";


    // =====================================================
    // UI
    // =====================================================

    return (

        <div className="max-w-6xl mx-auto">

            {/* =================================================
                HEADER
            ================================================== */}

            <div className="mb-6">

                <h2 className="text-2xl font-bold">
                    Return Bill
                </h2>

                <p className="text-gray-500">
                    Process product returns using the Sale ID
                </p>

            </div>


            {/* =================================================
                SEARCH
            ================================================== */}

            <div className="bg-white border rounded-xl p-5 mb-6">

                <label className="text-sm font-medium">
                    Sale ID
                </label>

                <p className="text-xs text-gray-500 mt-1">
                    Enter the number shown on the customer's bill or SMS.
                    Example: 123
                </p>


                <div className="flex gap-2 mt-3">

                    <div className="relative flex-1">

                        <Search
                            size={18}
                            className="absolute left-3 top-3 text-gray-400"
                        />


                        <input
                            type="text"
                            inputMode="numeric"
                            value={
                                saleNumber
                            }
                            onChange={(e) =>
                                setSaleNumber(
                                    e.target.value.replace(
                                        /\D/g,
                                        ""
                                    )
                                )
                            }
                            onKeyDown={(e) => {

                                if (
                                    e.key ===
                                    "Enter"
                                ) {

                                    searchSale();
                                }
                            }}
                            placeholder="Example: 123"
                            className="w-full border rounded-lg py-2 pl-10 pr-3"
                            autoFocus
                        />

                    </div>


                    <button
                        type="button"
                        onClick={
                            searchSale
                        }
                        disabled={
                            loading
                        }
                        className="bg-black text-white px-5 rounded-lg disabled:opacity-50"
                    >

                        {loading
                            ? "Searching..."
                            : "Search"}

                    </button>

                </div>

            </div>


            {/* =================================================
                SALE
            ================================================== */}

            {sale && (

                <div className="bg-white border rounded-xl p-5">

                    {/* =================================================
                        SALE INFO
                    ================================================== */}

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

                        <div>

                            <div className="flex items-center gap-3">

                                <h3 className="font-semibold">
                                    Original Bill
                                </h3>

                                <span className="bg-gray-100 px-3 py-1 rounded-full text-sm font-semibold">
                                    #{formattedSaleNumber}
                                </span>

                            </div>


                            <p className="text-sm text-gray-500 mt-1">

                                {sale.createdAt
                                    ? new Date(
                                        sale.createdAt
                                    ).toLocaleString()
                                    : "-"}

                            </p>

                        </div>


                        <div className="text-left sm:text-right">

                            <p className="text-sm text-gray-500">
                                Original Total
                            </p>

                            <p className="font-bold text-lg">

                                Rs.{" "}

                                {Number(
                                    sale.total
                                ).toLocaleString()}

                            </p>

                        </div>

                    </div>


                    {/* =================================================
                        PRODUCTS
                    ================================================== */}

                    <div className="overflow-x-auto">

                        <table className="w-full">

                            <thead>

                            <tr className="border-b text-left text-sm text-gray-500">

                                <th className="py-3 pr-4">
                                    Product
                                </th>

                                <th className="pr-4">
                                    Price
                                </th>

                                <th className="pr-4">
                                    Sold
                                </th>

                                <th className="pr-4">
                                    Returned
                                </th>

                                <th className="pr-4">
                                    Available
                                </th>

                                <th>
                                    Return Qty
                                </th>

                            </tr>

                            </thead>


                            <tbody>

                            {sale.items.map(
                                (item) => {

                                    const productId =
                                        String(
                                            item.productId
                                        );


                                    const returnQuantity =
                                        Number(
                                            returnQuantities[
                                                productId
                                                ]
                                        ) || 0;


                                    const available =
                                        Number(
                                            item.availableQuantity
                                        ) || 0;


                                    const itemRefund =
                                        (
                                            Number(
                                                item.finalPrice
                                            ) || 0
                                        ) *
                                        returnQuantity;


                                    return (

                                        <tr
                                            key={
                                                productId
                                            }
                                            className="border-b"
                                        >

                                            <td className="py-4 pr-4">

                                                <p className="font-medium">
                                                    {
                                                        item.name
                                                    }
                                                </p>

                                            </td>


                                            <td className="pr-4">

                                                Rs.{" "}

                                                {Number(
                                                    item.finalPrice
                                                ).toLocaleString()}

                                                {Number(
                                                    item.discount
                                                ) > 0 && (

                                                    <p className="text-xs text-red-500">
                                                        Discount: Rs.{" "}
                                                        {Number(
                                                            item.discount
                                                        ).toLocaleString()}
                                                    </p>

                                                )}

                                            </td>


                                            <td className="pr-4">
                                                {
                                                    item.quantity
                                                }
                                            </td>


                                            <td className="pr-4">

                                                {
                                                    item.returnedQuantity
                                                }

                                            </td>


                                            <td className="pr-4">

                                                    <span
                                                        className={
                                                            available > 0
                                                                ? "text-green-600 font-medium"
                                                                : "text-gray-400"
                                                        }
                                                    >
                                                        {available}
                                                    </span>

                                            </td>


                                            <td>

                                                <div className="flex items-center gap-2">

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max={
                                                            available
                                                        }
                                                        disabled={
                                                            available <= 0 ||
                                                            loading
                                                        }
                                                        value={
                                                            returnQuantity
                                                        }
                                                        onChange={(
                                                            e
                                                        ) =>
                                                            changeReturnQuantity(
                                                                productId,
                                                                e.target.value,
                                                                available
                                                            )
                                                        }
                                                        className="w-24 border rounded-lg px-3 py-2 disabled:bg-gray-100 disabled:text-gray-400"
                                                    />


                                                    {returnQuantity >
                                                        0 && (

                                                            <span className="text-xs text-gray-500">
                                                                Rs.{" "}
                                                                {itemRefund.toLocaleString()}
                                                            </span>

                                                        )}

                                                </div>

                                            </td>

                                        </tr>

                                    );
                                }
                            )}

                            </tbody>

                        </table>

                    </div>


                    {/* =================================================
                        ALL ITEMS ALREADY RETURNED
                    ================================================== */}

                    {sale.items.length > 0 &&
                        sale.items.every(
                            (item) =>
                                Number(
                                    item.availableQuantity
                                ) <= 0
                        ) && (

                            <div className="bg-gray-50 border rounded-lg p-4 mt-5 text-sm text-gray-600">

                                All items from this bill have
                                already been returned.

                            </div>

                        )}


                    {/* =================================================
                        RETURN REASON
                    ================================================== */}

                    <div className="mt-6">

                        <label className="text-sm font-medium">
                            Return Reason
                        </label>


                        <select
                            value={
                                reason
                            }
                            onChange={(e) =>
                                setReason(
                                    e.target.value
                                )
                            }
                            disabled={
                                loading
                            }
                            className="w-full border rounded-lg p-2 mt-1 disabled:bg-gray-100"
                        >

                            <option value="">
                                Select reason
                            </option>

                            <option value="Wrong Size">
                                Wrong Size
                            </option>

                            <option value="Damaged">
                                Damaged
                            </option>

                            <option value="Customer Changed Mind">
                                Customer Changed Mind
                            </option>

                            <option value="Wrong Product">
                                Wrong Product
                            </option>

                            <option value="Other">
                                Other
                            </option>

                        </select>

                    </div>


                    {/* =================================================
                        REFUND SUMMARY
                    ================================================== */}

                    <div className="border-t mt-6 pt-5">

                        <div className="flex justify-between text-sm text-gray-500">

                            <span>
                                Items to Return
                            </span>

                            <span>
                                {
                                    selectedItems.reduce(
                                        (sum, item) =>
                                            sum +
                                            item.quantity,
                                        0
                                    )
                                }
                            </span>

                        </div>


                        <div className="flex justify-between text-sm text-gray-500 mt-2">

                            <span>
                                Profit Reversed
                            </span>

                            <span>
                                - Rs.{" "}
                                {returnedProfit.toLocaleString()}
                            </span>

                        </div>


                        <div className="flex justify-between text-lg font-bold mt-3">

                            <span>
                                Refund Amount
                            </span>

                            <span>
                                Rs.{" "}
                                {refundTotal.toLocaleString()}
                            </span>

                        </div>


                        <button
                            type="button"
                            onClick={
                                processReturn
                            }
                            disabled={
                                loading ||
                                selectedItems.length ===
                                0 ||
                                !reason
                            }
                            className="w-full bg-black text-white py-3 rounded-lg mt-4 flex items-center justify-center gap-2 disabled:opacity-50"
                        >

                            <RotateCcw
                                size={18}
                            />

                            {loading
                                ? "Processing..."
                                : "Process Return"}

                        </button>

                    </div>

                </div>
            )}

        </div>
    );
}