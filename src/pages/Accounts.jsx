import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import jsPDF from "jspdf";
import api from "../api/axios";

// =====================================================
// MONTHS
// =====================================================

const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];


// =====================================================
// YEARS
// =====================================================

const years = [];

for (let year = 2026; year <= 2030; year++) {
    years.push(year);
}


// =====================================================
// ACCOUNTS
// =====================================================

export default function Accounts() {

    // =====================================================
    // CURRENT DATE
    // =====================================================

    const currentDate =
        new Date();


    // =====================================================
    // SELECTED MONTH
    // =====================================================

    const [month, setMonth] =
        useState(
            currentDate.getMonth() + 1
        );


    // =====================================================
    // SELECTED YEAR
    // =====================================================

    const [year, setYear] =
        useState(
            currentDate.getFullYear()
        );


    // =====================================================
    // ACCOUNT DATA
    // =====================================================

    const [data, setData] =
        useState({

            openingBalance: 0,

            totalIncome: 0,

            totalExpense: 0,

            cashBalance: 0,

            transactions: [],
        });


    // =====================================================
    // LOADING
    // =====================================================

    const [loading, setLoading] =
        useState(true);


    // =====================================================
    // FORM
    // =====================================================

    const [form, setForm] =
        useState({

            date:
                new Date()
                    .toISOString()
                    .split("T")[0],

            description: "",

            type: "income",

            amount: "",
        });


    // =====================================================
    // LOAD ACCOUNTS
    // =====================================================

    useEffect(() => {

        loadAccounts();

    }, [month, year]);


    const loadAccounts = async () => {

        try {

            setLoading(true);

            const response =
                await api.get(
                    `/accounts?year=${year}&month=${month}`
                );


            setData(
                response.data
            );

        } catch (error) {

            console.error(
                "Account loading error:",
                error
            );

            alert(
                error.response?.data
                    ?.message ||
                "Failed to load accounts"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // ADD TRANSACTION
    // =====================================================

    const addTransaction =
        async (e) => {

            e.preventDefault();


            if (
                !form.description.trim()
            ) {

                alert(
                    "Enter description"
                );

                return;
            }


            if (
                !form.amount ||
                Number(form.amount) <= 0
            ) {

                alert(
                    "Enter valid amount"
                );

                return;
            }


            try {

                await api.post(
                    "/accounts",
                    {
                        date:
                        form.date,

                        description:
                        form.description,

                        type:
                        form.type,

                        amount:
                            Number(
                                form.amount
                            ),
                    }
                );


                setForm({
                    ...form,

                    description:
                        "",

                    amount:
                        "",
                });


                loadAccounts();

            } catch (error) {

                console.error(
                    error
                );

                alert(
                    error.response?.data
                        ?.message ||
                    "Failed to add transaction"
                );
            }
        };


    // =====================================================
    // DELETE TRANSACTION
    // =====================================================

    const deleteTransaction =
        async (id) => {

            if (
                !window.confirm(
                    "Delete this transaction?"
                )
            ) {

                return;
            }


            try {

                await api.delete(
                    `/accounts/${id}`
                );


                loadAccounts();

            } catch (error) {

                console.error(
                    error
                );

                alert(
                    error.response?.data
                        ?.message ||
                    "Failed to delete transaction"
                );
            }
        };


    // =====================================================
    // MONEY
    // =====================================================

    const money = (value) =>
        Number(
            value || 0
        ).toLocaleString(
            "en-LK"
        );


    // =====================================================
    // DATE
    // =====================================================

    const formatDate = (date) => {

        return new Date(
            date
        ).toLocaleDateString(
            "en-GB"
        );
    };


    // =====================================================
    // DOWNLOAD SELECTED MONTH PDF
    // =====================================================

    const downloadMonthlyAccounts =
        () => {

            try {

                const doc =
                    new jsPDF();


                // =================================================
                // SELECTED MONTH NAME
                // =================================================

                const monthName =
                    months[
                    month - 1
                        ];


                // =================================================
                // GENERATION DATE/TIME
                // SRI LANKA
                // =================================================

                const generatedDate =
                    new Date();


                const reportDate =
                    generatedDate.toLocaleDateString(
                        "en-LK",
                        {
                            timeZone:
                                "Asia/Colombo",

                            day:
                                "2-digit",

                            month:
                                "2-digit",

                            year:
                                "numeric",
                        }
                    );


                const reportTime =
                    generatedDate.toLocaleTimeString(
                        "en-LK",
                        {
                            timeZone:
                                "Asia/Colombo",

                            hour:
                                "2-digit",

                            minute:
                                "2-digit",

                            hour12:
                                true,
                        }
                    );


                // =================================================
                // HEADER
                // =================================================

                doc.setFont(
                    "helvetica",
                    "bold"
                );

                doc.setFontSize(
                    20
                );

                doc.text(
                    "ZEHANS POS",
                    105,
                    20,
                    {
                        align:
                            "center",
                    }
                );


                doc.setFontSize(
                    15
                );

                doc.text(
                    "Monthly Accounts Report",
                    105,
                    30,
                    {
                        align:
                            "center",
                    }
                );


                doc.setFont(
                    "helvetica",
                    "normal"
                );

                doc.setFontSize(
                    11
                );

                doc.text(
                    `${monthName} ${year}`,
                    105,
                    38,
                    {
                        align:
                            "center",
                    }
                );


                doc.setFontSize(
                    9
                );

                doc.text(
                    `Generated: ${reportDate} ${reportTime}`,
                    105,
                    44,
                    {
                        align:
                            "center",
                    }
                );


                // =================================================
                // HEADER LINE
                // =================================================

                doc.line(
                    20,
                    50,
                    190,
                    50
                );


                // =================================================
                // SUMMARY
                // =================================================

                let y = 63;


                doc.setFont(
                    "helvetica",
                    "bold"
                );

                doc.setFontSize(
                    14
                );

                doc.text(
                    "Account Summary",
                    20,
                    y
                );


                y += 12;


                doc.setFont(
                    "helvetica",
                    "normal"
                );

                doc.setFontSize(
                    11
                );


                const summaryRow =
                    (
                        label,
                        value,
                        bold = false
                    ) => {

                        doc.setFont(
                            "helvetica",
                            bold
                                ? "bold"
                                : "normal"
                        );


                        doc.text(
                            label,
                            25,
                            y
                        );


                        doc.text(
                            `Rs. ${money(
                                value
                            )}`,
                            185,
                            y,
                            {
                                align:
                                    "right",
                            }
                        );


                        y += 9;
                    };


                summaryRow(
                    "Opening Balance",
                    data.openingBalance
                );


                summaryRow(
                    "Total Income",
                    data.totalIncome
                );


                summaryRow(
                    "Total Expenses",
                    data.totalExpense
                );


                // =================================================
                // LINE
                // =================================================

                y += 2;

                doc.line(
                    25,
                    y,
                    185,
                    y
                );

                y += 10;


                summaryRow(
                    "Closing / Cash Balance",
                    data.cashBalance,
                    true
                );


                // =================================================
                // TRANSACTION SUMMARY
                // =================================================

                y += 7;


                doc.setFont(
                    "helvetica",
                    "bold"
                );

                doc.setFontSize(
                    14
                );

                doc.text(
                    "Transaction Summary",
                    20,
                    y
                );


                y += 12;


                doc.setFont(
                    "helvetica",
                    "normal"
                );

                doc.setFontSize(
                    10
                );


                const transactions =
                    Array.isArray(
                        data.transactions
                    )
                        ? data.transactions
                        : [];


                // =================================================
                // TABLE HEADER
                // =================================================

                doc.setFont(
                    "helvetica",
                    "bold"
                );


                doc.text(
                    "Date",
                    20,
                    y
                );


                doc.text(
                    "Description",
                    45,
                    y
                );


                doc.text(
                    "Source",
                    115,
                    y
                );


                doc.text(
                    "Income",
                    145,
                    y,
                    {
                        align:
                            "right",
                    }
                );


                doc.text(
                    "Expense",
                    175,
                    y,
                    {
                        align:
                            "right",
                    }
                );


                y += 4;


                doc.line(
                    20,
                    y,
                    190,
                    y
                );


                y += 8;


                doc.setFont(
                    "helvetica",
                    "normal"
                );


                // =================================================
                // TRANSACTIONS
                // =================================================

                transactions.forEach(
                    (transaction) => {

                        // -----------------------------------------
                        // NEW PAGE IF NEEDED
                        // -----------------------------------------

                        if (
                            y > 265
                        ) {

                            doc.addPage();

                            y = 20;


                            doc.setFont(
                                "helvetica",
                                "bold"
                            );

                            doc.setFontSize(
                                12
                            );

                            doc.text(
                                `${monthName} ${year} - Accounts`,
                                20,
                                y
                            );


                            y += 12;


                            doc.setFontSize(
                                10
                            );
                        }


                        // -----------------------------------------
                        // DATE
                        // -----------------------------------------

                        doc.setFont(
                            "helvetica",
                            "normal"
                        );


                        doc.text(
                            formatDate(
                                transaction.date
                            ),
                            20,
                            y
                        );


                        // -----------------------------------------
                        // DESCRIPTION
                        // -----------------------------------------

                        let description =
                            transaction.description ||
                            "-";


                        // Limit description length
                        // to keep table aligned

                        if (
                            description.length >
                            35
                        ) {

                            description =
                                description.substring(
                                    0,
                                    32
                                ) + "...";
                        }


                        doc.text(
                            description,
                            45,
                            y
                        );


                        // -----------------------------------------
                        // SOURCE
                        // -----------------------------------------

                        let source =
                            "Manual";


                        if (
                            transaction.source ===
                            "sale"
                        ) {

                            source =
                                "POS Sale";

                        } else if (
                            transaction.source ===
                            "return"
                        ) {

                            source =
                                "POS Return";
                        }


                        doc.text(
                            source,
                            115,
                            y
                        );


                        // -----------------------------------------
                        // INCOME
                        // -----------------------------------------

                        if (
                            Number(
                                transaction.income
                            ) > 0
                        ) {

                            doc.text(
                                `Rs. ${money(
                                    transaction.income
                                )}`,
                                145,
                                y,
                                {
                                    align:
                                        "right",
                                }
                            );

                        } else {

                            doc.text(
                                "-",
                                145,
                                y,
                                {
                                    align:
                                        "right",
                                }
                            );
                        }


                        // -----------------------------------------
                        // EXPENSE
                        // -----------------------------------------

                        if (
                            Number(
                                transaction.expense
                            ) > 0
                        ) {

                            doc.text(
                                `Rs. ${money(
                                    transaction.expense
                                )}`,
                                185,
                                y,
                                {
                                    align:
                                        "right",
                                }
                            );

                        } else {

                            doc.text(
                                "-",
                                185,
                                y,
                                {
                                    align:
                                        "right",
                                }
                            );
                        }


                        y += 8;
                    }
                );


                // =================================================
                // NO TRANSACTIONS
                // =================================================

                if (
                    transactions.length ===
                    0
                ) {

                    doc.text(
                        "No transactions for this month.",
                        20,
                        y
                    );


                    y += 12;
                }


                // =================================================
                // FINAL SUMMARY
                // =================================================

                if (
                    y > 235
                ) {

                    doc.addPage();

                    y = 25;
                }


                y += 8;


                doc.setFont(
                    "helvetica",
                    "bold"
                );

                doc.setFontSize(
                    14
                );

                doc.text(
                    "Final Summary",
                    20,
                    y
                );


                y += 12;


                doc.setFontSize(
                    11
                );


                doc.text(
                    "Total Income",
                    25,
                    y
                );

                doc.text(
                    `Rs. ${money(
                        data.totalIncome
                    )}`,
                    185,
                    y,
                    {
                        align:
                            "right",
                    }
                );


                y += 9;


                doc.text(
                    "Total Expenses",
                    25,
                    y
                );

                doc.text(
                    `Rs. ${money(
                        data.totalExpense
                    )}`,
                    185,
                    y,
                    {
                        align:
                            "right",
                    }
                );


                y += 5;


                doc.line(
                    25,
                    y,
                    185,
                    y
                );


                y += 10;


                doc.setFontSize(
                    12
                );

                doc.text(
                    "Closing Balance",
                    25,
                    y
                );

                doc.text(
                    `Rs. ${money(
                        data.cashBalance
                    )}`,
                    185,
                    y,
                    {
                        align:
                            "right",
                    }
                );


                // =================================================
                // FOOTER
                // =================================================

                doc.setFont(
                    "helvetica",
                    "normal"
                );

                doc.setFontSize(
                    9
                );


                doc.line(
                    20,
                    280,
                    190,
                    280
                );


                doc.text(
                    "Generated by Zehans POS",
                    105,
                    287,
                    {
                        align:
                            "center",
                    }
                );


                doc.text(
                    "Seylora IT Solutions",
                    105,
                    293,
                    {
                        align:
                            "center",
                    }
                );


                // =================================================
                // SAVE
                // =================================================

                doc.save(
                    `Zehans-Accounts-${monthName}-${year}.pdf`
                );


            } catch (error) {

                console.error(
                    "PDF generation error:",
                    error
                );


                alert(
                    "Failed to generate PDF report"
                );
            }
        };


    // =====================================================
    // RETURN
    // =====================================================

    return (

        <div className="max-w-7xl mx-auto">

            {/* =================================================
                HEADER
            ================================================== */}

            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-5">

                <div>

                    <h2 className="text-2xl font-bold">
                        Accounts
                    </h2>

                    <p className="text-gray-500">
                        Cash book and account management
                    </p>

                </div>


                {/* =================================================
                    DOWNLOAD BUTTON
                ================================================== */}

                <button
                    type="button"
                    onClick={
                        downloadMonthlyAccounts
                    }
                    disabled={loading}
                    className="flex items-center justify-center gap-2 bg-black text-white rounded-lg px-4 py-2 hover:bg-gray-800 disabled:opacity-50"
                >

                    <Download
                        size={18}
                    />

                    Download Accounts PDF

                </button>

            </div>


            {/* =================================================
                MONTH YEAR
            ================================================== */}

            <div className="bg-white border rounded-xl p-4 mb-5">

                <div className="flex flex-col sm:flex-row gap-3 sm:items-center">

                    <div>

                        <p className="text-sm text-gray-500">
                            Select Report Period
                        </p>

                        <p className="font-semibold">
                            Download accounts for the selected month
                        </p>

                    </div>


                    <div className="flex gap-3 sm:ml-auto">

                        <select
                            value={month}
                            onChange={(e) =>
                                setMonth(
                                    Number(
                                        e.target.value
                                    )
                                )
                            }
                            className="border rounded-lg px-3 py-2 bg-white"
                        >

                            {months.map(
                                (
                                    monthName,
                                    index
                                ) => (

                                    <option
                                        key={
                                            index
                                        }
                                        value={
                                            index + 1
                                        }
                                    >

                                        {
                                            monthName
                                        }

                                    </option>

                                )
                            )}

                        </select>


                        <select
                            value={year}
                            onChange={(e) =>
                                setYear(
                                    Number(
                                        e.target.value
                                    )
                                )
                            }
                            className="border rounded-lg px-3 py-2 bg-white"
                        >

                            {years.map(
                                (yearValue) => (

                                    <option
                                        key={
                                            yearValue
                                        }
                                        value={
                                            yearValue
                                        }
                                    >

                                        {
                                            yearValue
                                        }

                                    </option>

                                )
                            )}

                        </select>

                    </div>

                </div>

            </div>


            {/* =================================================
                SUMMARY
            ================================================== */}

            <div className="grid grid-cols-1 md:grid-cols-3 mb-6">

                {/* =================================================
                    INCOME
                ================================================== */}

                <div className="bg-green-50 border p-5">

                    <p className="text-sm text-green-700">

                        {
                            months[
                            month - 1
                                ]
                        }{" "}
                        Income

                    </p>


                    <h3 className="text-xl font-bold text-green-700">

                        Rs.{" "}

                        {money(
                            data.totalIncome
                        )}

                    </h3>

                </div>


                {/* =================================================
                    EXPENSE
                ================================================== */}

                <div className="bg-red-50 border p-5">

                    <p className="text-sm text-red-700">

                        {
                            months[
                            month - 1
                                ]
                        }{" "}
                        Expenses

                    </p>


                    <h3 className="text-xl font-bold text-red-700">

                        Rs.{" "}

                        {money(
                            data.totalExpense
                        )}

                    </h3>

                </div>


                {/* =================================================
                    BALANCE
                ================================================== */}

                <div className="bg-yellow-50 border p-5">

                    <p className="text-sm text-yellow-700">
                        Cash Balance
                    </p>


                    <h3 className="text-xl font-bold">

                        Rs.{" "}

                        {money(
                            data.cashBalance
                        )}

                    </h3>

                </div>

            </div>


            {/* =================================================
                ADD TRANSACTION
            ================================================== */}

            <div className="bg-white border rounded-xl p-5 mb-6">

                <h3 className="font-semibold mb-4">
                    Add Transaction
                </h3>


                <form
                    onSubmit={
                        addTransaction
                    }
                    className="grid grid-cols-1 md:grid-cols-5 gap-3"
                >

                    {/* DATE */}

                    <input
                        type="date"
                        value={
                            form.date
                        }
                        onChange={(e) =>
                            setForm({
                                ...form,

                                date:
                                e.target.value,
                            })
                        }
                        className="border rounded-lg px-3 py-2"
                        required
                    />


                    {/* DESCRIPTION */}

                    <input
                        type="text"
                        placeholder="Description"
                        value={
                            form.description
                        }
                        onChange={(e) =>
                            setForm({
                                ...form,

                                description:
                                e.target.value,
                            })
                        }
                        className="border rounded-lg px-3 py-2"
                        required
                    />


                    {/* TYPE */}

                    <select
                        value={
                            form.type
                        }
                        onChange={(e) =>
                            setForm({
                                ...form,

                                type:
                                e.target.value,
                            })
                        }
                        className="border rounded-lg px-3 py-2"
                    >

                        <option value="income">
                            Income
                        </option>

                        <option value="expense">
                            Expense
                        </option>

                        <option value="opening">
                            Opening Balance
                        </option>

                    </select>


                    {/* AMOUNT */}

                    <input
                        type="number"
                        min="0"
                        placeholder="Amount"
                        value={
                            form.amount
                        }
                        onChange={(e) =>
                            setForm({
                                ...form,

                                amount:
                                e.target.value,
                            })
                        }
                        className="border rounded-lg px-3 py-2"
                        required
                    />


                    {/* ADD */}

                    <button
                        type="submit"
                        className="bg-black text-white rounded-lg px-4 py-2 hover:bg-gray-800"
                    >
                        Add Transaction
                    </button>

                </form>

            </div>


            {/* =================================================
                TRANSACTIONS
            ================================================== */}

            <div className="bg-white border rounded-xl overflow-hidden">

                <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

                    <div>

                        <h3 className="font-semibold">

                            {
                                months[
                                month - 1
                                    ]
                            }{" "}
                            {year} Cash Book

                        </h3>


                        <p className="text-xs text-gray-500">
                            {data.transactions?.length || 0} transactions
                        </p>

                    </div>


                    <button
                        type="button"
                        onClick={
                            downloadMonthlyAccounts
                        }
                        disabled={loading}
                        className="flex items-center justify-center gap-2 border rounded-lg px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
                    >

                        <Download
                            size={16}
                        />

                        Download PDF

                    </button>

                </div>


                <div className="overflow-x-auto">

                    <table className="w-full text-sm">

                        <thead className="bg-gray-50">

                        <tr>

                            <th className="text-left p-3">
                                Date
                            </th>

                            <th className="text-left p-3">
                                Description
                            </th>

                            <th className="text-left p-3">
                                Source
                            </th>

                            <th className="text-right p-3">
                                Income
                            </th>

                            <th className="text-right p-3">
                                Expense
                            </th>

                            <th className="text-right p-3">
                                Balance
                            </th>

                            <th className="text-right p-3">
                                Action
                            </th>

                        </tr>

                        </thead>


                        <tbody>

                        {/* =================================================
                                OPENING BALANCE
                            ================================================== */}

                        <tr className="border-t bg-yellow-50">

                            <td className="p-3">
                                -
                            </td>


                            <td className="p-3 font-medium">
                                Opening Balance
                            </td>


                            <td className="p-3">
                                -
                            </td>


                            <td className="p-3 text-right">

                                Rs.{" "}

                                {money(
                                    data.openingBalance
                                )}

                            </td>


                            <td className="p-3 text-right">
                                -
                            </td>


                            <td className="p-3 text-right font-semibold">

                                Rs.{" "}

                                {money(
                                    data.openingBalance
                                )}

                            </td>


                            <td>
                            </td>

                        </tr>


                        {/* =================================================
                                LOADING
                            ================================================== */}

                        {loading ? (

                            <tr>

                                <td
                                    colSpan="7"
                                    className="p-8 text-center text-gray-500"
                                >

                                    Loading...

                                </td>

                            </tr>

                        ) : data.transactions.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="7"
                                    className="p-8 text-center text-gray-500"
                                >

                                    No transactions for this month

                                </td>

                            </tr>

                        ) : (

                            data.transactions.map(
                                (transaction) => (

                                    <tr
                                        key={
                                            transaction.id
                                        }
                                        className="border-t"
                                    >

                                        {/* DATE */}

                                        <td className="p-3">

                                            {
                                                formatDate(
                                                    transaction.date
                                                )
                                            }

                                        </td>


                                        {/* DESCRIPTION */}

                                        <td className="p-3">

                                            <div className="font-medium">

                                                {
                                                    transaction.description
                                                }

                                            </div>


                                            {transaction.reference && (

                                                <div className="text-xs text-gray-400">

                                                    {
                                                        transaction.reference
                                                    }

                                                </div>

                                            )}

                                        </td>


                                        {/* SOURCE */}

                                        <td className="p-3">

                                            {transaction.source ===
                                            "sale" ? (

                                                <span className="text-green-600">
                                                        POS Sale
                                                    </span>

                                            ) : transaction.source ===
                                            "return" ? (

                                                <span className="text-red-600">
                                                        POS Return
                                                    </span>

                                            ) : (

                                                <span>
                                                        Manual
                                                    </span>

                                            )}

                                        </td>


                                        {/* INCOME */}

                                        <td className="p-3 text-right text-green-600">

                                            {transaction.income >
                                            0
                                                ? `Rs. ${money(
                                                    transaction.income
                                                )}`
                                                : "-"}

                                        </td>


                                        {/* EXPENSE */}

                                        <td className="p-3 text-right text-red-600">

                                            {transaction.expense >
                                            0
                                                ? `Rs. ${money(
                                                    transaction.expense
                                                )}`
                                                : "-"}

                                        </td>


                                        {/* BALANCE */}

                                        <td className="p-3 text-right font-semibold">

                                            Rs.{" "}

                                            {money(
                                                transaction.balance
                                            )}

                                        </td>


                                        {/* ACTION */}

                                        <td className="p-3 text-right">

                                            {transaction.editable && (

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        deleteTransaction(
                                                            transaction.transactionId
                                                        )
                                                    }
                                                    className="text-red-600 hover:underline"
                                                >

                                                    Delete

                                                </button>

                                            )}

                                        </td>

                                    </tr>

                                )
                            )

                        )}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>
    );
}