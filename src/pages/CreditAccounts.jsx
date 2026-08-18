import { useEffect, useMemo, useState } from "react";

import {
    AlertCircle,
    Check,
    CheckCircle2,
    Clock,
    CreditCard,
    DollarSign,
    Phone,
    RefreshCw,
    Search,
    Trash2,
    User,
    XCircle,
} from "lucide-react";

import api from "../api/axios.js";


// =====================================================
// CREDIT ACCOUNTS
// =====================================================

export default function CreditAccounts() {

    // =====================================================
    // STATE
    // =====================================================

    const [credits, setCredits] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [actionLoading, setActionLoading] =
        useState(null);

    const [filter, setFilter] =
        useState("unpaid");

    const [search, setSearch] =
        useState("");


    // =====================================================
    // LOAD CREDIT ACCOUNTS
    // =====================================================

    const loadCredits = async () => {

        try {

            setLoading(true);

            const response =
                await api.get(
                    "/sales/credit"
                );

            const data =
                Array.isArray(
                    response.data
                )
                    ? response.data
                    : [];

            setCredits(data);

        } catch (error) {

            console.error(
                "Failed to load credit accounts:",
                error
            );

            alert(
                error.response?.data?.message ||
                "Failed to load credit accounts"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // INITIAL LOAD
    // =====================================================

    useEffect(() => {

        loadCredits();

    }, []);


    // =====================================================
    // FORMAT CURRENCY
    // =====================================================

    const formatCurrency = (
        amount
    ) => {

        return Number(
            amount || 0
        ).toLocaleString(
            "en-LK",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        );
    };


    // =====================================================
    // FORMAT DATE
    // =====================================================

    const formatDate = (
        date
    ) => {

        if (!date) {
            return "-";
        }

        return new Date(
            date
        ).toLocaleDateString(
            "en-LK",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
            }
        );
    };


    // =====================================================
    // FORMAT BILL NUMBER
    // =====================================================

    const formatBillNumber = (
        saleNumber
    ) => {

        if (
            saleNumber ===
            undefined ||
            saleNumber ===
            null
        ) {
            return "-";
        }

        return `#${String(
            saleNumber
        ).padStart(
            6,
            "0"
        )}`;
    };


    // =====================================================
    // TOTALS
    // =====================================================

    const statistics =
        useMemo(() => {

            const activeCredits =
                credits.filter(
                    (credit) =>
                        !credit.creditDeleted
                );


            const unpaid =
                activeCredits.filter(
                    (credit) =>
                        credit.creditStatus ===
                        "unpaid"
                );


            const paid =
                activeCredits.filter(
                    (credit) =>
                        credit.creditStatus ===
                        "paid"
                );


            const totalUnpaid =
                unpaid.reduce(
                    (
                        total,
                        credit
                    ) =>
                        total +
                        Number(
                            credit.creditAmount ||
                            credit.total ||
                            0
                        ),

                    0
                );


            const totalPaid =
                paid.reduce(
                    (
                        total,
                        credit
                    ) =>
                        total +
                        Number(
                            credit.creditAmount ||
                            credit.total ||
                            0
                        ),

                    0
                );


            return {

                total:
                activeCredits.length,

                unpaid:
                unpaid.length,

                paid:
                paid.length,

                totalUnpaid:
                totalUnpaid,

                totalPaid:
                totalPaid,
            };

        }, [
            credits,
        ]);


    // =====================================================
    // FILTER + SEARCH + SORT
    // =====================================================

    const filteredCredits =
        useMemo(() => {

            const searchValue =
                search
                    .trim()
                    .toLowerCase();


            let result =
                credits.filter(
                    (credit) => {

                        // ---------------------------------
                        // Hide soft deleted accounts
                        // ---------------------------------

                        if (
                            credit.creditDeleted
                        ) {
                            return false;
                        }


                        // ---------------------------------
                        // Status filter
                        // ---------------------------------

                        if (
                            filter !==
                            "all" &&
                            credit.creditStatus !==
                            filter
                        ) {
                            return false;
                        }


                        // ---------------------------------
                        // Search
                        // ---------------------------------

                        if (
                            searchValue
                        ) {

                            const name =
                                String(
                                    credit.customerName ||
                                    ""
                                ).toLowerCase();


                            const mobile =
                                String(
                                    credit.customerMobile ||
                                    ""
                                ).toLowerCase();


                            const bill =
                                String(
                                    credit.saleNumber ||
                                    ""
                                ).toLowerCase();


                            if (
                                !name.includes(
                                    searchValue
                                ) &&
                                !mobile.includes(
                                    searchValue
                                ) &&
                                !bill.includes(
                                    searchValue
                                )
                            ) {

                                return false;
                            }
                        }


                        return true;
                    }
                );


            // ---------------------------------------------
            // ALWAYS PUT UNPAID FIRST
            // ---------------------------------------------

            result.sort(
                (
                    a,
                    b
                ) => {

                    if (
                        a.creditStatus ===
                        "unpaid" &&
                        b.creditStatus ===
                        "paid"
                    ) {
                        return -1;
                    }


                    if (
                        a.creditStatus ===
                        "paid" &&
                        b.creditStatus ===
                        "unpaid"
                    ) {
                        return 1;
                    }


                    return (
                        new Date(
                            b.createdAt
                        ) -
                        new Date(
                            a.createdAt
                        )
                    );
                }
            );


            return result;

        }, [
            credits,
            filter,
            search,
        ]);


    // =====================================================
    // MARK PAID
    // =====================================================

    const markPaid = async (
        id
    ) => {

        try {

            setActionLoading(
                id
            );

            await api.put(
                `/sales/credit/${id}/paid`
            );

            await loadCredits();

        } catch (error) {

            console.error(
                error
            );

            alert(
                error.response?.data?.message ||
                "Failed to mark credit as paid"
            );

        } finally {

            setActionLoading(
                null
            );
        }
    };


    // =====================================================
    // MARK UNPAID
    // =====================================================

    const markUnpaid = async (
        id
    ) => {

        try {

            setActionLoading(
                id
            );

            await api.put(
                `/sales/credit/${id}/unpaid`
            );

            await loadCredits();

        } catch (error) {

            console.error(
                error
            );

            alert(
                error.response?.data?.message ||
                "Failed to mark credit as unpaid"
            );

        } finally {

            setActionLoading(
                null
            );
        }
    };


    // =====================================================
    // DELETE
    // =====================================================

    const deleteCredit = async (
        id
    ) => {

        const confirmed =
            window.confirm(
                "Are you sure you want to remove this credit account?"
            );


        if (!confirmed) {
            return;
        }


        try {

            setActionLoading(
                id
            );

            await api.delete(
                `/sales/credit/${id}`
            );

            await loadCredits();

        } catch (error) {

            console.error(
                error
            );

            alert(
                error.response?.data?.message ||
                "Failed to delete credit account"
            );

        } finally {

            setActionLoading(
                null
            );
        }
    };


    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {

        return (
            <div
                className="
                    min-h-[calc(100vh-64px)]

                    bg-slate-50

                    flex
                    items-center
                    justify-center
                "
            >

                <div
                    className="
                        flex
                        flex-col
                        items-center
                        gap-3
                    "
                >

                    <RefreshCw
                        size={26}
                        className="
                            animate-spin
                            text-slate-700
                        "
                    />

                    <p
                        className="
                            text-sm
                            font-semibold
                            text-slate-500
                        "
                    >
                        Loading credit accounts...
                    </p>

                </div>

            </div>
        );
    }


    // =====================================================
    // UI
    // =====================================================

    return (

        <div
            className="
                min-h-[calc(100vh-64px)]

                bg-slate-50

                px-4
                py-5

                sm:px-6
                lg:px-8
            "
        >

            <div
                className="
                    max-w-[1400px]
                    mx-auto
                "
            >

                {/* =================================================
                    HEADER
                ================================================= */}

                <div
                    className="
                        flex
                        flex-col
                        gap-4

                        sm:flex-row
                        sm:items-center
                        sm:justify-between

                        mb-6
                    "
                >

                    <div>

                        <div
                            className="
                                flex
                                items-center
                                gap-2
                            "
                        >

                            <div
                                className="
                                    w-10
                                    h-10

                                    rounded-xl

                                    bg-amber-100

                                    flex
                                    items-center
                                    justify-center
                                "
                            >

                                <CreditCard
                                    size={20}
                                    className="
                                        text-amber-700
                                    "
                                />

                            </div>


                            <div>

                                <h1
                                    className="
                                        text-xl
                                        sm:text-2xl

                                        font-black

                                        text-slate-900
                                    "
                                >
                                    Credit Accounts
                                </h1>

                                <p
                                    className="
                                        text-xs
                                        sm:text-sm

                                        text-slate-500

                                        mt-0.5
                                    "
                                >
                                    Manage customer outstanding balances
                                </p>

                            </div>

                        </div>

                    </div>


                    <button
                        onClick={
                            loadCredits
                        }
                        disabled={
                            loading
                        }
                        className="
                            self-start
                            sm:self-auto

                            flex
                            items-center
                            justify-center
                            gap-2

                            px-4
                            py-2.5

                            rounded-xl

                            bg-white

                            border
                            border-slate-200

                            text-sm
                            font-bold

                            text-slate-700

                            hover:bg-slate-100

                            transition
                        "
                    >

                        <RefreshCw
                            size={16}
                        />

                        Refresh

                    </button>

                </div>


                {/* =================================================
                    STATISTICS
                ================================================= */}

                <div
                    className="
                        grid

                        grid-cols-1
                        sm:grid-cols-2
                        lg:grid-cols-4

                        gap-4

                        mb-6
                    "
                >

                    {/* TOTAL UNPAID */}

                    <div
                        className="
                            bg-white

                            border
                            border-slate-200

                            rounded-2xl

                            p-5

                            shadow-sm
                        "
                    >

                        <div
                            className="
                                flex
                                items-center
                                justify-between
                            "
                        >

                            <div>

                                <p
                                    className="
                                        text-xs
                                        font-bold
                                        uppercase
                                        tracking-wider
                                        text-slate-400
                                    "
                                >
                                    Total Unpaid
                                </p>

                                <p
                                    className="
                                        text-2xl
                                        font-black

                                        text-red-600

                                        mt-2
                                    "
                                >
                                    Rs.{" "}
                                    {formatCurrency(
                                        statistics.totalUnpaid
                                    )}
                                </p>

                            </div>


                            <div
                                className="
                                    w-10
                                    h-10

                                    rounded-xl

                                    bg-red-50

                                    flex
                                    items-center
                                    justify-center
                                "
                            >

                                <AlertCircle
                                    size={19}
                                    className="
                                        text-red-500
                                    "
                                />

                            </div>

                        </div>

                    </div>


                    {/* UNPAID ACCOUNTS */}

                    <div
                        className="
                            bg-white

                            border
                            border-slate-200

                            rounded-2xl

                            p-5

                            shadow-sm
                        "
                    >

                        <div
                            className="
                                flex
                                items-center
                                justify-between
                            "
                        >

                            <div>

                                <p
                                    className="
                                        text-xs
                                        font-bold
                                        uppercase
                                        tracking-wider
                                        text-slate-400
                                    "
                                >
                                    Unpaid Accounts
                                </p>

                                <p
                                    className="
                                        text-2xl
                                        font-black
                                        text-slate-900
                                        mt-2
                                    "
                                >
                                    {
                                        statistics.unpaid
                                    }
                                </p>

                            </div>


                            <div
                                className="
                                    w-10
                                    h-10

                                    rounded-xl

                                    bg-amber-50

                                    flex
                                    items-center
                                    justify-center
                                "
                            >

                                <Clock
                                    size={19}
                                    className="
                                        text-amber-600
                                    "
                                />

                            </div>

                        </div>

                    </div>


                    {/* PAID */}

                    <div
                        className="
                            bg-white

                            border
                            border-slate-200

                            rounded-2xl

                            p-5

                            shadow-sm
                        "
                    >

                        <div
                            className="
                                flex
                                items-center
                                justify-between
                            "
                        >

                            <div>

                                <p
                                    className="
                                        text-xs
                                        font-bold
                                        uppercase
                                        tracking-wider
                                        text-slate-400
                                    "
                                >
                                    Paid Accounts
                                </p>

                                <p
                                    className="
                                        text-2xl
                                        font-black
                                        text-emerald-600
                                        mt-2
                                    "
                                >
                                    {
                                        statistics.paid
                                    }
                                </p>

                            </div>


                            <div
                                className="
                                    w-10
                                    h-10

                                    rounded-xl

                                    bg-emerald-50

                                    flex
                                    items-center
                                    justify-center
                                "
                            >

                                <CheckCircle2
                                    size={19}
                                    className="
                                        text-emerald-600
                                    "
                                />

                            </div>

                        </div>

                    </div>


                    {/* TOTAL ACCOUNTS */}

                    <div
                        className="
                            bg-white

                            border
                            border-slate-200

                            rounded-2xl

                            p-5

                            shadow-sm
                        "
                    >

                        <div
                            className="
                                flex
                                items-center
                                justify-between
                            "
                        >

                            <div>

                                <p
                                    className="
                                        text-xs
                                        font-bold
                                        uppercase
                                        tracking-wider
                                        text-slate-400
                                    "
                                >
                                    Total Accounts
                                </p>

                                <p
                                    className="
                                        text-2xl
                                        font-black
                                        text-slate-900
                                        mt-2
                                    "
                                >
                                    {
                                        statistics.total
                                    }
                                </p>

                            </div>


                            <div
                                className="
                                    w-10
                                    h-10

                                    rounded-xl

                                    bg-slate-100

                                    flex
                                    items-center
                                    justify-center
                                "
                            >

                                <DollarSign
                                    size={19}
                                    className="
                                        text-slate-700
                                    "
                                />

                            </div>

                        </div>

                    </div>

                </div>


                {/* =================================================
                    MAIN CARD
                ================================================= */}

                <div
                    className="
                        bg-white

                        border
                        border-slate-200

                        rounded-2xl

                        shadow-sm

                        overflow-hidden
                    "
                >

                    {/* =================================================
                        TOOLBAR
                    ================================================= */}

                    <div
                        className="
                            p-4

                            border-b
                            border-slate-200

                            flex
                            flex-col

                            lg:flex-row

                            gap-3

                            lg:items-center
                            lg:justify-between
                        "
                    >

                        {/* FILTERS */}

                        <div
                            className="
                                flex
                                items-center
                                gap-1

                                bg-slate-100

                                rounded-xl

                                p-1

                                w-full
                                lg:w-auto
                            "
                        >

                            {[
                                {
                                    key: "all",
                                    label: "All",
                                },
                                {
                                    key: "unpaid",
                                    label: "Unpaid",
                                },
                                {
                                    key: "paid",
                                    label: "Paid",
                                },
                            ].map(
                                (item) => (

                                    <button
                                        key={
                                            item.key
                                        }
                                        onClick={() =>
                                            setFilter(
                                                item.key
                                            )
                                        }
                                        className={`
                                            flex-1
                                            lg:flex-none

                                            px-4
                                            py-2

                                            rounded-lg

                                            text-xs
                                            sm:text-sm

                                            font-bold

                                            transition

                                            ${
                                            filter ===
                                            item.key

                                                ? "bg-white text-slate-900 shadow-sm"

                                                : "text-slate-500 hover:text-slate-900"
                                        }
                                        `}
                                    >

                                        {item.label}

                                    </button>

                                )
                            )}

                        </div>


                        {/* SEARCH */}

                        <div
                            className="
                                relative

                                w-full
                                lg:w-80
                            "
                        >

                            <Search
                                size={16}
                                className="
                                    absolute

                                    left-3
                                    top-1/2

                                    -translate-y-1/2

                                    text-slate-400
                                "
                            />

                            <input
                                type="text"
                                value={
                                    search
                                }
                                onChange={(
                                    e
                                ) =>
                                    setSearch(
                                        e.target.value
                                    )
                                }
                                placeholder="
                                    Search customer, mobile or bill...
                                "
                                className="
                                    w-full

                                    h-10

                                    pl-9
                                    pr-3

                                    bg-slate-50

                                    border
                                    border-slate-200

                                    rounded-xl

                                    text-sm
                                    font-medium

                                    text-slate-900

                                    outline-none

                                    focus:bg-white

                                    focus:border-slate-400
                                "
                            />

                        </div>

                    </div>


                    {/* =================================================
                        DESKTOP TABLE
                    ================================================= */}

                    <div
                        className="
                            hidden
                            md:block

                            overflow-x-auto
                        "
                    >

                        <table
                            className="
                                w-full
                                min-w-[900px]
                            "
                        >

                            <thead>

                            <tr
                                className="
                                        bg-slate-50

                                        border-b
                                        border-slate-200
                                    "
                            >

                                <th
                                    className="
                                            text-left
                                            px-5
                                            py-3

                                            text-[11px]
                                            font-black
                                            uppercase
                                            tracking-wider

                                            text-slate-400
                                        "
                                >
                                    Bill
                                </th>

                                <th
                                    className="
                                            text-left
                                            px-5
                                            py-3

                                            text-[11px]
                                            font-black
                                            uppercase
                                            tracking-wider

                                            text-slate-400
                                        "
                                >
                                    Customer
                                </th>

                                <th
                                    className="
                                            text-left
                                            px-5
                                            py-3

                                            text-[11px]
                                            font-black
                                            uppercase
                                            tracking-wider

                                            text-slate-400
                                        "
                                >
                                    Mobile
                                </th>

                                <th
                                    className="
                                            text-left
                                            px-5
                                            py-3

                                            text-[11px]
                                            font-black
                                            uppercase
                                            tracking-wider

                                            text-slate-400
                                        "
                                >
                                    Amount
                                </th>

                                <th
                                    className="
                                            text-left
                                            px-5
                                            py-3

                                            text-[11px]
                                            font-black
                                            uppercase
                                            tracking-wider

                                            text-slate-400
                                        "
                                >
                                    Date
                                </th>

                                <th
                                    className="
                                            text-left
                                            px-5
                                            py-3

                                            text-[11px]
                                            font-black
                                            uppercase
                                            tracking-wider

                                            text-slate-400
                                        "
                                >
                                    Status
                                </th>

                                <th
                                    className="
                                            text-right
                                            px-5
                                            py-3

                                            text-[11px]
                                            font-black
                                            uppercase
                                            tracking-wider

                                            text-slate-400
                                        "
                                >
                                    Actions
                                </th>

                            </tr>

                            </thead>


                            <tbody>

                            {filteredCredits.length ===
                            0 ? (

                                <tr>

                                    <td
                                        colSpan="7"
                                        className="
                                                px-5
                                                py-16

                                                text-center
                                            "
                                    >

                                        <CreditCard
                                            size={36}
                                            className="
                                                    mx-auto

                                                    text-slate-300
                                                "
                                        />

                                        <p
                                            className="
                                                    mt-3

                                                    text-sm
                                                    font-bold

                                                    text-slate-500
                                                "
                                        >
                                            No credit accounts found
                                        </p>

                                    </td>

                                </tr>

                            ) : (

                                filteredCredits.map(
                                    (
                                        credit
                                    ) => {

                                        const isPaid =
                                            credit.creditStatus ===
                                            "paid";

                                        const isLoading =
                                            actionLoading ===
                                            credit._id;


                                        return (

                                            <tr
                                                key={
                                                    credit._id
                                                }
                                                className="
                                                        border-b
                                                        border-slate-100

                                                        hover:bg-slate-50

                                                        transition
                                                    "
                                            >

                                                {/* BILL */}

                                                <td
                                                    className="
                                                            px-5
                                                            py-4
                                                        "
                                                >

                                                        <span
                                                            className="
                                                                font-black
                                                                text-sm
                                                                text-slate-900
                                                            "
                                                        >
                                                            {
                                                                formatBillNumber(
                                                                    credit.saleNumber
                                                                )
                                                            }
                                                        </span>

                                                </td>


                                                {/* CUSTOMER */}

                                                <td
                                                    className="
                                                            px-5
                                                            py-4
                                                        "
                                                >

                                                    <div
                                                        className="
                                                                flex
                                                                items-center
                                                                gap-3
                                                            "
                                                    >

                                                        <div
                                                            className="
                                                                    w-9
                                                                    h-9

                                                                    rounded-full

                                                                    bg-slate-100

                                                                    flex
                                                                    items-center
                                                                    justify-center
                                                                "
                                                        >

                                                            <User
                                                                size={16}
                                                                className="
                                                                        text-slate-500
                                                                    "
                                                            />

                                                        </div>


                                                        <div>

                                                            <p
                                                                className="
                                                                        text-sm
                                                                        font-bold
                                                                        text-slate-900
                                                                    "
                                                            >
                                                                {
                                                                    credit.customerName ||
                                                                    "Unknown Customer"
                                                                }
                                                            </p>

                                                        </div>

                                                    </div>

                                                </td>


                                                {/* MOBILE */}

                                                <td
                                                    className="
                                                            px-5
                                                            py-4
                                                        "
                                                >

                                                    <a
                                                        href={
                                                            credit.customerMobile
                                                                ? `tel:${credit.customerMobile}`
                                                                : undefined
                                                        }
                                                        className="
                                                                flex
                                                                items-center
                                                                gap-2

                                                                text-sm
                                                                font-medium
                                                                text-slate-600

                                                                hover:text-slate-900
                                                            "
                                                    >

                                                        <Phone
                                                            size={14}
                                                        />

                                                        {
                                                            credit.customerMobile ||
                                                            "-"
                                                        }

                                                    </a>

                                                </td>


                                                {/* AMOUNT */}

                                                <td
                                                    className="
                                                            px-5
                                                            py-4
                                                        "
                                                >

                                                    <p
                                                        className={`
                                                                text-sm
                                                                font-black

                                                                ${
                                                            isPaid
                                                                ? "text-emerald-600"
                                                                : "text-red-600"
                                                        }
                                                            `}
                                                    >
                                                        Rs.{" "}
                                                        {
                                                            formatCurrency(
                                                                credit.creditAmount ||
                                                                credit.total
                                                            )
                                                        }
                                                    </p>

                                                </td>


                                                {/* DATE */}

                                                <td
                                                    className="
                                                            px-5
                                                            py-4
                                                        "
                                                >

                                                    <div
                                                        className="
                                                                flex
                                                                items-center
                                                                gap-2

                                                                text-xs
                                                                font-medium
                                                                text-slate-500
                                                            "
                                                    >

                                                        <Clock
                                                            size={13}
                                                        />

                                                        {
                                                            formatDate(
                                                                credit.createdAt
                                                            )
                                                        }

                                                    </div>

                                                </td>


                                                {/* STATUS */}

                                                <td
                                                    className="
                                                            px-5
                                                            py-4
                                                        "
                                                >

                                                    {isPaid ? (

                                                        <span
                                                            className="
                                                                    inline-flex
                                                                    items-center
                                                                    gap-1.5

                                                                    px-2.5
                                                                    py-1

                                                                    rounded-full

                                                                    bg-emerald-50

                                                                    text-emerald-700

                                                                    text-[11px]

                                                                    font-black
                                                                "
                                                        >

                                                                <Check
                                                                    size={12}
                                                                />

                                                                PAID

                                                            </span>

                                                    ) : (

                                                        <span
                                                            className="
                                                                    inline-flex
                                                                    items-center
                                                                    gap-1.5

                                                                    px-2.5
                                                                    py-1

                                                                    rounded-full

                                                                    bg-red-50

                                                                    text-red-700

                                                                    text-[11px]

                                                                    font-black
                                                                "
                                                        >

                                                                <XCircle
                                                                    size={12}
                                                                />

                                                                UNPAID

                                                            </span>

                                                    )}

                                                </td>


                                                {/* ACTIONS */}

                                                <td
                                                    className="
                                                            px-5
                                                            py-4
                                                        "
                                                >

                                                    <div
                                                        className="
                                                                flex
                                                                items-center
                                                                justify-end
                                                                gap-2
                                                            "
                                                    >

                                                        {isPaid ? (

                                                            <button
                                                                onClick={() =>
                                                                    markUnpaid(
                                                                        credit._id
                                                                    )
                                                                }
                                                                disabled={
                                                                    isLoading
                                                                }
                                                                className="
                                                                        inline-flex
                                                                        items-center
                                                                        gap-1.5

                                                                        px-3
                                                                        py-2

                                                                        rounded-lg

                                                                        bg-amber-50

                                                                        text-amber-700

                                                                        text-xs
                                                                        font-bold

                                                                        hover:bg-amber-100

                                                                        disabled:opacity-50
                                                                    "
                                                            >

                                                                <Clock
                                                                    size={13}
                                                                />

                                                                Mark Unpaid

                                                            </button>

                                                        ) : (

                                                            <button
                                                                onClick={() =>
                                                                    markPaid(
                                                                        credit._id
                                                                    )
                                                                }
                                                                disabled={
                                                                    isLoading
                                                                }
                                                                className="
                                                                        inline-flex
                                                                        items-center
                                                                        gap-1.5

                                                                        px-3
                                                                        py-2

                                                                        rounded-lg

                                                                        bg-emerald-50

                                                                        text-emerald-700

                                                                        text-xs
                                                                        font-bold

                                                                        hover:bg-emerald-100

                                                                        disabled:opacity-50
                                                                    "
                                                            >

                                                                <Check
                                                                    size={13}
                                                                />

                                                                Mark Paid

                                                            </button>

                                                        )}


                                                        <button
                                                            onClick={() =>
                                                                deleteCredit(
                                                                    credit._id
                                                                )
                                                            }
                                                            disabled={
                                                                isLoading
                                                            }
                                                            className="
                                                                    inline-flex
                                                                    items-center
                                                                    justify-center

                                                                    w-9
                                                                    h-9

                                                                    rounded-lg

                                                                    bg-red-50

                                                                    text-red-600

                                                                    hover:bg-red-100

                                                                    disabled:opacity-50
                                                                "
                                                            title="Delete"
                                                        >

                                                            <Trash2
                                                                size={14}
                                                            />

                                                        </button>

                                                    </div>

                                                </td>

                                            </tr>

                                        );
                                    }
                                )

                            )}

                            </tbody>

                        </table>

                    </div>


                    {/* =================================================
                        MOBILE CARDS
                    ================================================= */}

                    <div
                        className="
                            md:hidden
                        "
                    >

                        {filteredCredits.length ===
                        0 ? (

                            <div
                                className="
                                    px-5
                                    py-16

                                    text-center
                                "
                            >

                                <CreditCard
                                    size={36}
                                    className="
                                        mx-auto
                                        text-slate-300
                                    "
                                />

                                <p
                                    className="
                                        mt-3

                                        text-sm
                                        font-bold

                                        text-slate-500
                                    "
                                >
                                    No credit accounts found
                                </p>

                            </div>

                        ) : (

                            <div
                                className="
                                    divide-y
                                    divide-slate-100
                                "
                            >

                                {filteredCredits.map(
                                    (
                                        credit
                                    ) => {

                                        const isPaid =
                                            credit.creditStatus ===
                                            "paid";

                                        const isLoading =
                                            actionLoading ===
                                            credit._id;


                                        return (

                                            <div
                                                key={
                                                    credit._id
                                                }
                                                className="
                                                    p-4

                                                    hover:bg-slate-50
                                                "
                                            >

                                                {/* TOP */}

                                                <div
                                                    className="
                                                        flex
                                                        items-start
                                                        justify-between
                                                        gap-3
                                                    "
                                                >

                                                    <div>

                                                        <p
                                                            className="
                                                                text-sm
                                                                font-black
                                                                text-slate-900
                                                            "
                                                        >
                                                            {
                                                                formatBillNumber(
                                                                    credit.saleNumber
                                                                )
                                                            }
                                                        </p>

                                                        <div
                                                            className="
                                                                flex
                                                                items-center
                                                                gap-2

                                                                mt-2
                                                            "
                                                        >

                                                            <div
                                                                className="
                                                                    w-8
                                                                    h-8

                                                                    rounded-full

                                                                    bg-slate-100

                                                                    flex
                                                                    items-center
                                                                    justify-center
                                                                "
                                                            >

                                                                <User
                                                                    size={14}
                                                                />

                                                            </div>

                                                            <p
                                                                className="
                                                                    text-sm
                                                                    font-bold
                                                                    text-slate-800
                                                                "
                                                            >
                                                                {
                                                                    credit.customerName ||
                                                                    "Unknown Customer"
                                                                }
                                                            </p>

                                                        </div>

                                                    </div>


                                                    {isPaid ? (

                                                        <span
                                                            className="
                                                                inline-flex
                                                                items-center
                                                                gap-1

                                                                px-2
                                                                py-1

                                                                rounded-full

                                                                bg-emerald-50

                                                                text-emerald-700

                                                                text-[10px]

                                                                font-black
                                                            "
                                                        >

                                                            <Check
                                                                size={11}
                                                            />

                                                            PAID

                                                        </span>

                                                    ) : (

                                                        <span
                                                            className="
                                                                inline-flex
                                                                items-center
                                                                gap-1

                                                                px-2
                                                                py-1

                                                                rounded-full

                                                                bg-red-50

                                                                text-red-700

                                                                text-[10px]

                                                                font-black
                                                            "
                                                        >

                                                            <XCircle
                                                                size={11}
                                                            />

                                                            UNPAID

                                                        </span>

                                                    )}

                                                </div>


                                                {/* DETAILS */}

                                                <div
                                                    className="
                                                        grid
                                                        grid-cols-2

                                                        gap-3

                                                        mt-4

                                                        p-3

                                                        bg-slate-50

                                                        rounded-xl
                                                    "
                                                >

                                                    <div>

                                                        <p
                                                            className="
                                                                text-[10px]
                                                                font-bold
                                                                uppercase
                                                                tracking-wide
                                                                text-slate-400
                                                            "
                                                        >
                                                            Mobile
                                                        </p>

                                                        <p
                                                            className="
                                                                text-xs
                                                                font-semibold
                                                                text-slate-700
                                                                mt-1
                                                            "
                                                        >
                                                            {
                                                                credit.customerMobile ||
                                                                "-"
                                                            }
                                                        </p>

                                                    </div>


                                                    <div>

                                                        <p
                                                            className="
                                                                text-[10px]
                                                                font-bold
                                                                uppercase
                                                                tracking-wide
                                                                text-slate-400
                                                            "
                                                        >
                                                            Date
                                                        </p>

                                                        <p
                                                            className="
                                                                text-xs
                                                                font-semibold
                                                                text-slate-700
                                                                mt-1
                                                            "
                                                        >
                                                            {
                                                                formatDate(
                                                                    credit.createdAt
                                                                )
                                                            }
                                                        </p>

                                                    </div>


                                                    <div>

                                                        <p
                                                            className="
                                                                text-[10px]
                                                                font-bold
                                                                uppercase
                                                                tracking-wide
                                                                text-slate-400
                                                            "
                                                        >
                                                            Credit Amount
                                                        </p>

                                                        <p
                                                            className={`
                                                                text-base
                                                                font-black
                                                                mt-1

                                                                ${
                                                                isPaid
                                                                    ? "text-emerald-600"
                                                                    : "text-red-600"
                                                            }
                                                            `}
                                                        >
                                                            Rs.{" "}
                                                            {
                                                                formatCurrency(
                                                                    credit.creditAmount ||
                                                                    credit.total
                                                                )
                                                            }
                                                        </p>

                                                    </div>

                                                </div>


                                                {/* ACTIONS */}

                                                <div
                                                    className="
                                                        flex
                                                        gap-2

                                                        mt-3
                                                    "
                                                >

                                                    {isPaid ? (

                                                        <button
                                                            onClick={() =>
                                                                markUnpaid(
                                                                    credit._id
                                                                )
                                                            }
                                                            disabled={
                                                                isLoading
                                                            }
                                                            className="
                                                                flex-1

                                                                flex
                                                                items-center
                                                                justify-center
                                                                gap-2

                                                                py-2.5

                                                                rounded-xl

                                                                bg-amber-50

                                                                text-amber-700

                                                                text-xs
                                                                font-bold
                                                            "
                                                        >

                                                            <Clock
                                                                size={14}
                                                            />

                                                            Mark Unpaid

                                                        </button>

                                                    ) : (

                                                        <button
                                                            onClick={() =>
                                                                markPaid(
                                                                    credit._id
                                                                )
                                                            }
                                                            disabled={
                                                                isLoading
                                                            }
                                                            className="
                                                                flex-1

                                                                flex
                                                                items-center
                                                                justify-center
                                                                gap-2

                                                                py-2.5

                                                                rounded-xl

                                                                bg-emerald-50

                                                                text-emerald-700

                                                                text-xs
                                                                font-bold
                                                            "
                                                        >

                                                            <Check
                                                                size={14}
                                                            />

                                                            Mark Paid

                                                        </button>

                                                    )}


                                                    <button
                                                        onClick={() =>
                                                            deleteCredit(
                                                                credit._id
                                                            )
                                                        }
                                                        disabled={
                                                            isLoading
                                                        }
                                                        className="
                                                            w-11

                                                            flex
                                                            items-center
                                                            justify-center

                                                            rounded-xl

                                                            bg-red-50

                                                            text-red-600
                                                        "
                                                    >

                                                        <Trash2
                                                            size={15}
                                                        />

                                                    </button>

                                                </div>

                                            </div>

                                        );
                                    }
                                )}

                            </div>

                        )}

                    </div>


                    {/* =================================================
                        FOOTER
                    ================================================= */}

                    {filteredCredits.length >
                        0 && (

                            <div
                                className="
                                px-4
                                py-3

                                sm:px-5

                                border-t
                                border-slate-200

                                bg-slate-50

                                text-xs
                                font-semibold

                                text-slate-500
                            "
                            >

                                Showing{" "}
                                <span
                                    className="
                                    text-slate-900
                                "
                                >
                                {
                                    filteredCredits.length
                                }
                            </span>{" "}
                                credit account
                                {filteredCredits.length !==
                                1
                                    ? "s"
                                    : ""}

                            </div>

                        )}

                </div>

            </div>

        </div>
    );
}