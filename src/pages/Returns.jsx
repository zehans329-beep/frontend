import { useState } from "react";

import {
    Search,
    RotateCcw,
    Receipt,
    Calendar,
    Banknote,
    AlertCircle,
    Info,
} from "lucide-react";

import api from "../api/axios";


export default function Returns() {

    // =====================================================
    // STATE MANAGEMENT
    // =====================================================

    const [saleNumber, setSaleNumber] = useState("");

    const [sale, setSale] = useState(null);

    const [returnQuantities, setReturnQuantities] =
        useState({});

    const [reason, setReason] = useState("");

    const [loading, setLoading] = useState(false);


    // =====================================================
    // SEARCH SALE
    // =====================================================

    const searchSale = async () => {

        const cleanNumber =
            saleNumber.trim();


        if (!cleanNumber) {

            alert("Enter a Sale ID");

            return;
        }


        if (!/^\d+$/.test(cleanNumber)) {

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
            // PREPARE SALE ITEMS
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


        // Invalid value
        if (
            Number.isNaN(value) ||
            value < 0
        ) {

            value = 0;

        }


        // Cannot exceed available quantity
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
    // SELECTED RETURN ITEMS
    // =====================================================

    const selectedItems = sale
        ? sale.items

            .filter(
                (item) =>
                    Number(
                        returnQuantities[
                            String(item.productId)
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

    const refundTotal = sale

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

    const returnedProfit = sale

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


        if (!reason.trim()) {

            alert(
                "Please select a return reason"
            );

            return;
        }


        const confirmed =
            window.confirm(
                `Process return of Rs. ${refundTotal.toLocaleString(
                    "en-LK",
                    {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    }
                )}?`
            );


        if (!confirmed) return;


        setLoading(true);


        try {

            const response =
                await api.post(
                    "/returns",
                    {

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
            // RELOAD SALE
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


            setReturnQuantities({});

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
    // FORMATTED SALE NUMBER
    // =====================================================

    const formattedSaleNumber =
        sale?.saleNumber != null

            ? String(
                sale.saleNumber
            ).padStart(6, "0")

            : "";


    // =====================================================
    // MONEY FORMAT
    // =====================================================

    const formatMoney = (value) => {

        return Number(
            value || 0
        ).toLocaleString(
            "en-LK",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        );

    };


    // =====================================================
    // QUANTITY FORMAT
    // =====================================================

    const formatQuantity = (value) => {

        const number =
            Number(value) || 0;


        return number.toLocaleString(
            "en-US",
            {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
            }
        );

    };


    // =====================================================
    // UI
    // =====================================================

    return (

        <div className="max-w-[1200px] mx-auto p-6 lg:p-8 font-sans text-slate-800">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="mb-8">

                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    Returns Management
                </h2>

                <p className="text-sm text-slate-500 mt-1 font-medium">
                    Locate transactions and process product returns safely
                </p>

            </div>


            {/* =================================================
                SEARCH TERMINAL
            ================================================= */}

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-8">

                <div className="max-w-2xl">

                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                        Locate Original Invoice
                    </label>


                    <p className="text-sm text-slate-400 mb-4">
                        Enter the numeric Sale ID printed on the customer's receipt (e.g., 123).
                    </p>


                    <div className="flex flex-col sm:flex-row gap-3">


                        <div className="relative flex-1">

                            <Search
                                size={20}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />


                            <input
                                type="text"
                                inputMode="numeric"
                                value={saleNumber}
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
                                placeholder="Enter Sale ID..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 text-slate-900 font-medium focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all shadow-inner"
                                autoFocus
                            />

                        </div>


                        <button
                            type="button"
                            onClick={searchSale}
                            disabled={
                                loading ||
                                !saleNumber.trim()
                            }
                            className="bg-slate-900 text-white px-8 py-3.5 rounded-xl font-bold tracking-wide shadow-sm hover:bg-slate-800 focus:ring-4 focus:ring-slate-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                        >

                            {loading ? (

                                <>

                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>

                                    Searching...

                                </>

                            ) : (

                                "Search Records"

                            )}

                        </button>

                    </div>

                </div>

            </div>


            {/* =================================================
                SALE DETAILS
            ================================================= */}

            {sale && (

                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">


                    {/* =================================================
                        SALE INFO HEADER
                    ================================================= */}

                    <div className="bg-slate-50 px-6 py-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">


                        <div className="flex items-center gap-4">

                            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm text-slate-700">

                                <Receipt size={24} />

                            </div>


                            <div>

                                <div className="flex items-center gap-2">

                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Original Invoice
                                    </h3>


                                    <span className="bg-slate-900 text-white px-2 py-0.5 rounded text-xs font-bold font-mono">
                                        #{formattedSaleNumber}
                                    </span>

                                </div>


                                <div className="flex items-center gap-1.5 text-sm font-medium text-slate-600 mt-1">

                                    <Calendar
                                        size={14}
                                        className="text-slate-400"
                                    />

                                    {sale.createdAt
                                        ? new Date(
                                            sale.createdAt
                                        ).toLocaleString()
                                        : "Date Unavailable"}

                                </div>

                            </div>

                        </div>


                        <div className="bg-white border border-slate-200 rounded-xl px-5 py-3 shadow-sm flex items-center gap-4">

                            <div>

                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-right">
                                    Original Total
                                </p>


                                <p className="font-black text-xl text-slate-900 tracking-tight">
                                    Rs.{" "}
                                    {formatMoney(
                                        sale.total
                                    )}
                                </p>

                            </div>


                            <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">

                                <Banknote size={20} />

                            </div>

                        </div>

                    </div>


                    {/* =================================================
                        PRODUCTS TABLE
                    ================================================= */}

                    <div className="overflow-x-auto">

                        <table className="w-full text-left border-collapse">

                            <thead className="bg-white border-b border-slate-100">

                            <tr>

                                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400 w-1/3">
                                    Product Name
                                </th>

                                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                    Unit Price
                                </th>

                                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                    Qty Sold
                                </th>

                                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                    Returned
                                </th>

                                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                    Available
                                </th>

                                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-900 bg-slate-50 rounded-tl-lg">
                                    Return Qty
                                </th>

                            </tr>

                            </thead>


                            <tbody className="divide-y divide-slate-100">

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


                                    const hasDiscount =
                                        Number(
                                            item.discount
                                        ) > 0;


                                    return (

                                        <tr
                                            key={productId}
                                            className="hover:bg-slate-50/50 transition-colors"
                                        >


                                            {/* PRODUCT */}

                                            <td className="px-6 py-4">

                                                <p className="font-bold text-slate-900">
                                                    {item.name}
                                                </p>

                                            </td>


                                            {/* PRICE */}

                                            <td className="px-6 py-4">

                                                <p className="font-semibold text-slate-700">

                                                    Rs.{" "}
                                                    {formatMoney(
                                                        item.finalPrice
                                                    )}

                                                </p>


                                                {hasDiscount && (

                                                    <p className="text-[11px] font-medium text-rose-500 bg-rose-50 inline-block px-1.5 py-0.5 rounded mt-1">

                                                        Disc: Rs.{" "}
                                                        {formatMoney(
                                                            item.discount
                                                        )}

                                                    </p>

                                                )}

                                            </td>


                                            {/* SOLD QTY */}

                                            <td className="px-6 py-4 text-sm font-medium text-slate-600">

                                                {formatQuantity(
                                                    item.quantity
                                                )}

                                            </td>


                                            {/* RETURNED */}

                                            <td className="px-6 py-4 text-sm font-medium text-slate-400">

                                                {formatQuantity(
                                                    item.returnedQuantity
                                                )}

                                            </td>


                                            {/* AVAILABLE */}

                                            <td className="px-6 py-4">

                                                {available > 0 ? (

                                                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">

                                                            {formatQuantity(
                                                                available
                                                            )}{" "}
                                                        units

                                                        </span>

                                                ) : (

                                                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-400 border border-slate-200">

                                                            0 units

                                                        </span>

                                                )}

                                            </td>


                                            {/* RETURN QTY */}

                                            <td className="px-6 py-4 bg-slate-50/30">

                                                <div className="flex items-center gap-3">

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max={available}
                                                        step="0.01"
                                                        inputMode="decimal"
                                                        disabled={
                                                            available <= 0 ||
                                                            loading
                                                        }
                                                        value={
                                                            returnQuantities[
                                                                productId
                                                                ] === undefined ||
                                                            returnQuantities[
                                                                productId
                                                                ] === 0
                                                                ? ""
                                                                : returnQuantities[
                                                                    productId
                                                                    ]
                                                        }
                                                        onChange={(e) =>
                                                            changeReturnQuantity(
                                                                productId,
                                                                e.target.value,
                                                                available
                                                            )
                                                        }
                                                        className="w-20 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold focus:ring-2 focus:ring-slate-900 outline-none disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-all shadow-sm"
                                                        placeholder="0.00"
                                                    />


                                                    {returnQuantity > 0 && (

                                                        <span className="text-xs font-bold text-rose-600 whitespace-nowrap">

                                                                + Rs.{" "}
                                                            {formatMoney(
                                                                itemRefund
                                                            )}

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
                        ALL RETURNED ALERT
                    ================================================= */}

                    {sale.items.length > 0 &&
                        sale.items.every(
                            (item) =>
                                Number(
                                    item.availableQuantity
                                ) <= 0
                        ) && (

                            <div className="mx-6 mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-amber-800">

                                <Info
                                    className="shrink-0 mt-0.5"
                                    size={20}
                                />


                                <div>

                                    <p className="font-bold">
                                        Transaction Fully Returned
                                    </p>


                                    <p className="text-sm mt-0.5">
                                        All items from this invoice have already been processed for returns. No further action is available.
                                    </p>

                                </div>

                            </div>

                        )}


                    {/* =================================================
                        BOTTOM SECTION
                    ================================================= */}

                    <div className="mt-6 border-t border-slate-200 bg-slate-50 grid grid-cols-1 md:grid-cols-2">


                        {/* =================================================
                            RETURN REASON
                        ================================================= */}

                        <div className="p-6 md:border-r border-slate-200">

                            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">
                                Reason for Return
                            </label>


                            <select
                                value={reason}
                                onChange={(e) =>
                                    setReason(
                                        e.target.value
                                    )
                                }
                                disabled={loading}
                                className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm font-medium focus:ring-2 focus:ring-slate-900 outline-none disabled:bg-slate-100 disabled:text-slate-400 transition-all shadow-sm cursor-pointer"
                            >

                                <option
                                    value=""
                                    disabled
                                >
                                    Select official reason...
                                </option>

                                <option value="Wrong Size">
                                    Wrong Size
                                </option>

                                <option value="Damaged">
                                    Damaged / Defective
                                </option>

                                <option value="Customer Changed Mind">
                                    Customer Changed Mind
                                </option>

                                <option value="Wrong Product">
                                    Wrong Product Dispensed
                                </option>

                                <option value="Other">
                                    Other / Miscellaneous
                                </option>

                            </select>


                            <p className="text-[11px] text-slate-400 mt-2 font-medium">
                                A valid reason is required for accounting purposes.
                            </p>

                        </div>


                        {/* =================================================
                            REFUND SUMMARY
                        ================================================= */}

                        <div className="p-6 bg-white">

                            <div className="space-y-3 mb-6">


                                {/* TOTAL QUANTITY */}

                                <div className="flex justify-between items-center text-sm font-medium text-slate-500">

                                    <span>
                                        Total Items Processing
                                    </span>


                                    <span className="bg-slate-100 px-2.5 py-0.5 rounded-full text-slate-700 font-bold">

                                        {formatQuantity(
                                            selectedItems.reduce(
                                                (
                                                    sum,
                                                    item
                                                ) =>
                                                    sum +
                                                    Number(
                                                        item.quantity
                                                    ),
                                                0
                                            )
                                        )}

                                    </span>

                                </div>


                                {/* PROFIT REVERSAL */}

                                <div className="flex justify-between items-center text-sm font-medium text-slate-500">

                                    <span>
                                        Profit Reversal
                                    </span>


                                    <span className="text-rose-500">

                                        - Rs.{" "}
                                        {formatMoney(
                                            returnedProfit
                                        )}

                                    </span>

                                </div>


                                {/* REFUND */}

                                <div className="flex justify-between items-end border-t border-slate-100 pt-3">

                                    <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                                        Total Refund Due
                                    </span>


                                    <span className="text-3xl font-black text-slate-900 tracking-tight leading-none">

                                        Rs.{" "}
                                        {formatMoney(
                                            refundTotal
                                        )}

                                    </span>

                                </div>

                            </div>


                            {/* PROCESS RETURN */}

                            <button
                                type="button"
                                onClick={processReturn}
                                disabled={
                                    loading ||
                                    selectedItems.length === 0 ||
                                    !reason
                                }
                                className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold tracking-wide shadow-md hover:bg-slate-800 focus:ring-4 focus:ring-slate-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                            >

                                <RotateCcw size={18} />

                                {loading
                                    ? "Processing Refund..."
                                    : "Authorize Return"}

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}