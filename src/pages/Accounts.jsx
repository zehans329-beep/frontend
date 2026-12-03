import { useEffect, useState } from "react";
import {
    Download,
    TrendingUp,
    TrendingDown,
    Wallet,
    Calendar,
    Plus,
    Trash2,
    FileText,
    Receipt,
    ArrowRightLeft
} from "lucide-react";
import jsPDF from "jspdf";
import api from "../api/axios";

// =====================================================
// MONTHS & YEARS
// =====================================================
const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

const years = [];
for (let year = 2026; year <= 2030; year++) {
    years.push(year);
}

// =====================================================
// ACCOUNTS
// =====================================================
export default function Accounts() {

    // =====================================================
    // STATE MANAGEMENT (Unchanged)
    // =====================================================
    const currentDate = new Date();
    const [month, setMonth] = useState(currentDate.getMonth() + 1);
    const [year, setYear] = useState(currentDate.getFullYear());
    const [loading, setLoading] = useState(true);

    const [data, setData] = useState({
        openingBalance: 0,
        totalIncome: 0,
        totalExpense: 0,
        cashBalance: 0,
        transactions: [],
    });

    const [form, setForm] = useState({
        date: new Date().toISOString().split("T")[0],
        description: "",
        type: "income",
        amount: "",
    });

    // =====================================================
    // LOAD ACCOUNTS (Unchanged)
    // =====================================================
    useEffect(() => {
        loadAccounts();
    }, [month, year]);

    const loadAccounts = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/accounts?year=${year}&month=${month}`);
            setData(response.data);
        } catch (error) {
            console.error("Account loading error:", error);
            alert(error.response?.data?.message || "Failed to load accounts");
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // ADD TRANSACTION (Unchanged)
    // =====================================================
    const addTransaction = async (e) => {
        e.preventDefault();

        if (!form.description.trim()) return alert("Enter description");
        if (!form.amount || Number(form.amount) <= 0) return alert("Enter valid amount");

        try {
            await api.post("/accounts", {
                date: form.date,
                description: form.description,
                type: form.type,
                amount: Number(form.amount),
            });

            setForm({
                ...form,
                description: "",
                amount: "",
            });

            loadAccounts();
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Failed to add transaction");
        }
    };

    // =====================================================
    // DELETE TRANSACTION (Unchanged)
    // =====================================================
    const deleteTransaction = async (id) => {
        if (!window.confirm("Delete this transaction?")) return;

        try {
            await api.delete(`/accounts/${id}`);
            loadAccounts();
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Failed to delete transaction");
        }
    };

    // =====================================================
    // UTILS (Unchanged)
    // =====================================================
    const money = (value) => Number(value || 0).toLocaleString("en-LK", { minimumFractionDigits: 2 });
    const formatDate = (date) => new Date(date).toLocaleDateString("en-GB");

    // =====================================================
    // DOWNLOAD SELECTED MONTH PDF (Unchanged)
    // =====================================================
    const downloadMonthlyAccounts = () => {
        try {
            const doc = new jsPDF();
            const monthName = months[month - 1];
            const generatedDate = new Date();

            const reportDate = generatedDate.toLocaleDateString("en-LK", {
                timeZone: "Asia/Colombo",
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
            });

            const reportTime = generatedDate.toLocaleTimeString("en-LK", {
                timeZone: "Asia/Colombo",
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
            });

            // HEADER
            doc.setFont("helvetica", "bold");
            doc.setFontSize(20);
            doc.text("Zehans POS", 105, 20, { align: "center" });

            doc.setFontSize(15);
            doc.text("Monthly Accounts Report", 105, 30, { align: "center" });

            doc.setFont("helvetica", "normal");
            doc.setFontSize(11);
            doc.text(`${monthName} ${year}`, 105, 38, { align: "center" });

            doc.setFontSize(9);
            doc.text(`Generated: ${reportDate} ${reportTime}`, 105, 44, { align: "center" });

            // HEADER LINE
            doc.line(20, 50, 190, 50);

            // SUMMARY
            let y = 63;
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.text("Account Summary", 20, y);

            y += 12;
            doc.setFont("helvetica", "normal");
            doc.setFontSize(11);

            const summaryRow = (label, value, bold = false) => {
                doc.setFont("helvetica", bold ? "bold" : "normal");
                doc.text(label, 25, y);
                doc.text(`Rs. ${money(value)}`, 185, y, { align: "right" });
                y += 9;
            };

            summaryRow("Opening Balance", data.openingBalance);
            summaryRow("Total Income", data.totalIncome);
            summaryRow("Total Expenses", data.totalExpense);

            // LINE
            y += 2;
            doc.line(25, y, 185, y);
            y += 10;

            summaryRow("Closing / Cash Balance", data.cashBalance, true);

            // TRANSACTION SUMMARY
            y += 7;
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.text("Transaction Summary", 20, y);

            y += 12;
            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);

            const transactions = Array.isArray(data.transactions) ? data.transactions : [];

            // TABLE HEADER
            doc.setFont("helvetica", "bold");
            doc.text("Date", 20, y);
            doc.text("Description", 45, y);
            doc.text("Source", 115, y);
            doc.text("Income", 145, y, { align: "right" });
            doc.text("Expense", 175, y, { align: "right" });

            y += 4;
            doc.line(20, y, 190, y);
            y += 8;

            doc.setFont("helvetica", "normal");

            // TRANSACTIONS
            transactions.forEach((transaction) => {
                if (y > 265) {
                    doc.addPage();
                    y = 20;
                    doc.setFont("helvetica", "bold");
                    doc.setFontSize(12);
                    doc.text(`${monthName} ${year} - Accounts`, 20, y);
                    y += 12;
                    doc.setFontSize(10);
                }

                doc.setFont("helvetica", "normal");
                doc.text(formatDate(transaction.date), 20, y);

                let description = transaction.description || "-";
                if (description.length > 35) {
                    description = description.substring(0, 32) + "...";
                }
                doc.text(description, 45, y);

                let source = "Manual";
                if (transaction.source === "sale") source = "POS Sale";
                else if (transaction.source === "return") source = "POS Return";
                doc.text(source, 115, y);

                if (Number(transaction.income) > 0) {
                    doc.text(`Rs. ${money(transaction.income)}`, 145, y, { align: "right" });
                } else {
                    doc.text("-", 145, y, { align: "right" });
                }

                if (Number(transaction.expense) > 0) {
                    doc.text(`Rs. ${money(transaction.expense)}`, 185, y, { align: "right" });
                } else {
                    doc.text("-", 185, y, { align: "right" });
                }

                y += 8;
            });

            if (transactions.length === 0) {
                doc.text("No transactions for this month.", 20, y);
                y += 12;
            }

            // FINAL SUMMARY
            if (y > 235) {
                doc.addPage();
                y = 25;
            }

            y += 8;
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.text("Final Summary", 20, y);

            y += 12;
            doc.setFontSize(11);

            doc.text("Total Income", 25, y);
            doc.text(`Rs. ${money(data.totalIncome)}`, 185, y, { align: "right" });

            y += 9;
            doc.text("Total Expenses", 25, y);
            doc.text(`Rs. ${money(data.totalExpense)}`, 185, y, { align: "right" });

            y += 5;
            doc.line(25, y, 185, y);
            y += 10;

            doc.setFontSize(12);
            doc.text("Closing Balance", 25, y);
            doc.text(`Rs. ${money(data.cashBalance)}`, 185, y, { align: "right" });

            // FOOTER
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.line(20, 280, 190, 280);
            doc.text("Generated by Zehans POS", 105, 287, { align: "center" });
            doc.text("Seylora IT Solutions", 105, 293, { align: "center" });

            // SAVE
            doc.save(`Zehans-Accounts-${monthName}-${year}.pdf`);
        } catch (error) {
            console.error("PDF generation error:", error);
            alert("Failed to generate PDF report");
        }
    };

    // =====================================================
    // PREMIUM UI RENDER
    // =====================================================
    return (
        <div className="max-w-[1400px] mx-auto p-6 lg:p-8 font-sans text-slate-800">

            {/* =================================================
                HEADER & PERIOD SELECTOR
            ================================================== */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-8">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        Financial Accounts
                    </h2>
                    <p className="text-sm text-slate-500 mt-1 font-medium">
                        Manage cash flow, monitor expenses, and review financial ledgers
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 bg-white border border-slate-200 p-2.5 rounded-2xl shadow-sm">
                    <div className="flex items-center gap-2 pl-3 text-slate-500">
                        <Calendar size={18} />
                        <span className="text-xs font-bold uppercase tracking-wider">Report Period</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <select
                            value={month}
                            onChange={(e) => setMonth(Number(e.target.value))}
                            className="bg-slate-50 hover:bg-slate-100 border border-transparent rounded-xl px-4 py-2 text-sm font-bold text-slate-900 focus:bg-white focus:border-slate-300 focus:ring-2 focus:ring-slate-900 outline-none transition-all cursor-pointer"
                        >
                            {months.map((monthName, index) => (
                                <option key={index} value={index + 1}>{monthName}</option>
                            ))}
                        </select>
                        <select
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                            className="bg-slate-50 hover:bg-slate-100 border border-transparent rounded-xl px-4 py-2 text-sm font-bold text-slate-900 focus:bg-white focus:border-slate-300 focus:ring-2 focus:ring-slate-900 outline-none transition-all cursor-pointer"
                        >
                            {years.map((yearValue) => (
                                <option key={yearValue} value={yearValue}>{yearValue}</option>
                            ))}
                        </select>
                    </div>
                    <button
                        type="button"
                        onClick={downloadMonthlyAccounts}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 bg-slate-900 text-white rounded-xl px-5 py-2 text-sm font-bold shadow-sm hover:bg-slate-800 focus:ring-4 focus:ring-slate-900/20 disabled:opacity-50 transition-all ml-auto w-full sm:w-auto"
                    >
                        <Download size={16} />
                        Export PDF
                    </button>
                </div>
            </div>

            {/* =================================================
                FINANCIAL DASHBOARD CARDS
            ================================================== */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

                {/* Income */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{months[month - 1]} Income</p>
                            <h3 className="text-3xl font-black text-emerald-600 mt-2 tracking-tight">
                                <span className="text-lg text-emerald-400 font-bold mr-1">Rs.</span>
                                {money(data.totalIncome)}
                            </h3>
                        </div>
                        <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                            <TrendingUp className="text-emerald-600" size={24} />
                        </div>
                    </div>
                </div>

                {/* Expense */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{months[month - 1]} Expenses</p>
                            <h3 className="text-3xl font-black text-rose-600 mt-2 tracking-tight">
                                <span className="text-lg text-rose-400 font-bold mr-1">Rs.</span>
                                {money(data.totalExpense)}
                            </h3>
                        </div>
                        <div className="bg-rose-50 p-3 rounded-xl border border-rose-100">
                            <TrendingDown className="text-rose-600" size={24} />
                        </div>
                    </div>
                </div>

                {/* Balance */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <Wallet size={120} className="text-white" />
                    </div>
                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Closing Cash Balance</p>
                            <h3 className="text-3xl font-black text-white mt-2 tracking-tight">
                                <span className="text-lg text-slate-400 font-bold mr-1">Rs.</span>
                                {money(data.cashBalance)}
                            </h3>
                        </div>
                    </div>
                </div>

            </div>

            {/* =================================================
                ADD TRANSACTION FORM
            ================================================== */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 mb-8 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-5 flex items-center gap-2">
                    <Plus size={18} className="text-indigo-600" />
                    Record Manual Transaction
                </h3>

                <form onSubmit={addTransaction} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">

                    <div className="lg:col-span-2">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Date</label>
                        <input
                            type="date"
                            value={form.date}
                            onChange={(e) => setForm({ ...form, date: e.target.value })}
                            className="w-full bg-white border border-slate-300 rounded-xl py-2.5 px-3 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
                            required
                        />
                    </div>

                    <div className="lg:col-span-4">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Description / Reference</label>
                        <input
                            type="text"
                            placeholder="e.g., Office Supplies"
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            className="w-full bg-white border border-slate-300 rounded-xl py-2.5 px-3 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
                            required
                        />
                    </div>

                    <div className="lg:col-span-2">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Type</label>
                        <select
                            value={form.type}
                            onChange={(e) => setForm({ ...form, type: e.target.value })}
                            className="w-full bg-white border border-slate-300 rounded-xl py-2.5 px-3 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow cursor-pointer"
                        >
                            <option value="income">Income</option>
                            <option value="expense">Expense</option>
                            <option value="opening">Opening Balance</option>
                        </select>
                    </div>

                    <div className="lg:col-span-2">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Amount (Rs)</label>
                        <input
                            type="number"
                            min="0"
                            placeholder="0.00"
                            value={form.amount}
                            onChange={(e) => setForm({ ...form, amount: e.target.value })}
                            className="w-full bg-white border border-slate-300 rounded-xl py-2.5 px-3 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
                            required
                        />
                    </div>

                    <div className="lg:col-span-2">
                        <button
                            type="submit"
                            className="w-full bg-indigo-600 text-white rounded-xl py-2.5 px-4 text-sm font-bold shadow-sm hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-600/20 transition-all active:scale-[0.98]"
                        >
                            Save Entry
                        </button>
                    </div>
                </form>
            </div>

            {/* =================================================
                LEDGER TABLE
            ================================================== */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">

                {/* Table Header Strip */}
                <div className="bg-white px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-200 gap-2">
                    <div className="flex items-center gap-3">
                        <FileText size={20} className="text-slate-400" />
                        <h3 className="font-bold text-slate-900 uppercase tracking-wider text-sm">
                            {months[month - 1]} {year} Ledger
                        </h3>
                    </div>
                    <span className="bg-slate-100 text-slate-600 text-xs font-bold px-3 py-1 rounded-full border border-slate-200">
                        {data.transactions?.length || 0} Registered Entries
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Date</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Description</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Source</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-right">Income</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-right">Expense</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-900 text-right">Balance</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-center">Action</th>
                        </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">

                        {/* --- OPENING BALANCE ROW --- */}
                        <tr className="bg-indigo-50/50 hover:bg-indigo-50 transition-colors">
                            <td className="px-6 py-4 text-slate-400 text-sm font-medium">-</td>
                            <td className="px-6 py-4 font-bold text-indigo-900">Opening Balance</td>
                            <td className="px-6 py-4 text-slate-400 text-sm font-medium">-</td>
                            <td className="px-6 py-4 text-right font-medium text-emerald-600">
                                Rs. {money(data.openingBalance)}
                            </td>
                            <td className="px-6 py-4 text-right text-slate-400">-</td>
                            <td className="px-6 py-4 text-right font-black text-indigo-900">
                                Rs. {money(data.openingBalance)}
                            </td>
                            <td className="px-6 py-4"></td>
                        </tr>

                        {/* --- LOADING / EMPTY STATES --- */}
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="px-6 py-12 text-center text-slate-500 bg-slate-50/50">
                                    <div className="flex flex-col items-center justify-center">
                                        <span className="w-8 h-8 border-4 border-slate-200 border-t-slate-600 rounded-full animate-spin mb-3"></span>
                                        <span className="font-medium text-sm">Loading ledger entries...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : data.transactions.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="px-6 py-16 text-center text-slate-500 bg-slate-50/50">
                                    <div className="flex flex-col items-center justify-center">
                                        <ArrowRightLeft size={32} className="text-slate-300 mb-3" />
                                        <span className="font-bold text-slate-700">No transactions recorded</span>
                                        <span className="text-sm mt-1">There is no financial activity for {months[month - 1]} {year}.</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            /* --- TRANSACTIONS --- */
                            data.transactions.map((transaction) => (
                                <tr key={transaction.id} className="hover:bg-slate-50/50 transition-colors group">

                                    <td className="px-6 py-4 text-sm font-medium text-slate-600 whitespace-nowrap">
                                        {formatDate(transaction.date)}
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-900">
                                            {transaction.description}
                                        </div>
                                        {transaction.reference && (
                                            <div className="text-[11px] font-medium text-slate-400 mt-0.5 uppercase tracking-wider">
                                                Ref: {transaction.reference}
                                            </div>
                                        )}
                                    </td>

                                    <td className="px-6 py-4">
                                        {transaction.source === "sale" ? (
                                            <span className="inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-100">
                                                    <Receipt size={12} className="mr-1" /> POS Sale
                                                </span>
                                        ) : transaction.source === "return" ? (
                                            <span className="inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-100">
                                                    <ArrowRightLeft size={12} className="mr-1" /> POS Return
                                                </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
                                                    Manual
                                                </span>
                                        )}
                                    </td>

                                    <td className="px-6 py-4 text-right">
                                        {transaction.income > 0 ? (
                                            <span className="font-bold text-emerald-600 bg-emerald-50/50 px-2 py-1 rounded">
                                                    Rs. {money(transaction.income)}
                                                </span>
                                        ) : (
                                            <span className="text-slate-300 font-medium">-</span>
                                        )}
                                    </td>

                                    <td className="px-6 py-4 text-right">
                                        {transaction.expense > 0 ? (
                                            <span className="font-bold text-rose-600 bg-rose-50/50 px-2 py-1 rounded">
                                                    Rs. {money(transaction.expense)}
                                                </span>
                                        ) : (
                                            <span className="text-slate-300 font-medium">-</span>
                                        )}
                                    </td>

                                    <td className="px-6 py-4 text-right font-black text-slate-900">
                                        Rs. {money(transaction.balance)}
                                    </td>

                                    <td className="px-6 py-4 text-center">
                                        {transaction.editable ? (
                                            <button
                                                type="button"
                                                onClick={() => deleteTransaction(transaction.transactionId)}
                                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                                                title="Delete Entry"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        ) : (
                                            <span className="text-slate-300 text-xs italic" title="System generated entries cannot be manually deleted">Lock</span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}