import { useEffect, useState } from "react";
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


export default function Accounts() {

    const currentDate =
        new Date();


    const [month, setMonth] =
        useState(
            currentDate.getMonth() + 1
        );


    const [year, setYear] =
        useState(
            currentDate.getFullYear()
        );


    const [data, setData] =
        useState({
            openingBalance: 0,
            totalIncome: 0,
            totalExpense: 0,
            cashBalance: 0,
            transactions: [],
        });


    const [loading, setLoading] =
        useState(true);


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
    // LOAD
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
                    description: "",
                    amount: "",
                });


                loadAccounts();

            } catch (error) {

                console.error(error);

                alert(
                    error.response?.data
                        ?.message ||
                    "Failed to add transaction"
                );
            }
        };


    // =====================================================
    // DELETE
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

                console.error(error);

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


    return (

        <div className="max-w-7xl mx-auto">


            {/* =================================================
                HEADER
            ================================================== */}

            <div className="flex justify-between items-center mb-5">

                <div>

                    <h2 className="text-2xl font-bold">
                        Accounts
                    </h2>

                    <p className="text-gray-500">
                        Cash book and account management
                    </p>

                </div>

            </div>


            {/* =================================================
                MONTH YEAR
            ================================================== */}

            <div className="flex gap-3 mb-5">

                <select
                    value={month}
                    onChange={(e) =>
                        setMonth(
                            Number(
                                e.target.value
                            )
                        )
                    }
                    className="border rounded-lg px-3 py-2"
                >

                    {months.map(
                        (
                            monthName,
                            index
                        ) => (

                            <option
                                key={index}
                                value={index + 1}
                            >
                                {monthName}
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
                    className="border rounded-lg px-3 py-2"
                >

                    {years.map(
                        (year) => (

                            <option
                                key={year}
                                value={year}
                            >
                                {year}
                            </option>

                        )
                    )}

                </select>

            </div>


            {/* =================================================
                SUMMARY
            ================================================== */}

            <div className="grid grid-cols-1 md:grid-cols-3 mb-6">


                {/* Income */}

                <div className="bg-green-50 border p-5">

                    <p className="text-sm text-green-700">
                        {months[month - 1]} Income
                    </p>

                    <h3 className="text-xl font-bold text-green-700">

                        Rs.{" "}
                        {money(
                            data.totalIncome
                        )}

                    </h3>

                </div>


                {/* Expense */}

                <div className="bg-red-50 border p-5">

                    <p className="text-sm text-red-700">
                        {months[month - 1]} Expenses
                    </p>

                    <h3 className="text-xl font-bold text-red-700">

                        Rs.{" "}
                        {money(
                            data.totalExpense
                        )}

                    </h3>

                </div>


                {/* Balance */}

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

                    {/* Date */}

                    <input
                        type="date"
                        value={form.date}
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


                    {/* Description */}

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


                    {/* Type */}

                    <select
                        value={form.type}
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


                    {/* Amount */}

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


                    <button
                        type="submit"
                        className="bg-black text-white rounded-lg px-4 py-2"
                    >
                        Add Transaction
                    </button>

                </form>

            </div>


            {/* =================================================
                TRANSACTIONS
            ================================================== */}

            <div className="bg-white border rounded-xl overflow-hidden">

                <div className="p-4 border-b">

                    <h3 className="font-semibold">
                        {months[month - 1]} {year} Cash Book
                    </h3>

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

                        {/* Opening Balance */}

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

                                        <td className="p-3">

                                            {formatDate(
                                                transaction.date
                                            )}

                                        </td>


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


                                        <td className="p-3 text-right text-green-600">

                                            {transaction.income >
                                            0
                                                ? `Rs. ${money(
                                                    transaction.income
                                                )}`
                                                : "-"}

                                        </td>


                                        <td className="p-3 text-right text-red-600">

                                            {transaction.expense >
                                            0
                                                ? `Rs. ${money(
                                                    transaction.expense
                                                )}`
                                                : "-"}

                                        </td>


                                        <td className="p-3 text-right font-semibold">

                                            Rs.{" "}
                                            {money(
                                                transaction.balance
                                            )}

                                        </td>


                                        <td className="p-3 text-right">

                                            {transaction.editable && (

                                                <button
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