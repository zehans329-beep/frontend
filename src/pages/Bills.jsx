import { useEffect, useState } from "react";
import {
    Receipt,
    Search,
    Eye,
    X,
    Calendar,
    Clock,
    User,
    Phone,
    CreditCard,
    Loader2,
    Package,
    RotateCcw,
    AlertCircle
} from "lucide-react";
import api from "../api/axios";

export default function Bills() {

    // =====================================================
    // STATE MANAGEMENT (Unchanged)
    // =====================================================
    const [bills, setBills] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedBill, setSelectedBill] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // =====================================================
    // LOAD BILLS (Unchanged)
    // =====================================================
    const loadBills = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await api.get("/sales");
            setBills(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Load bills error:", error);
            setError(error.response?.data?.message || "Failed to load bills");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBills();
    }, []);

    // =====================================================
    // FORMATTING & CALCULATIONS (Unchanged)
    // =====================================================
    const formatMoney = (amount) => {
        return `Rs. ${Number(amount || 0).toLocaleString("en-LK", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString("en-GB", {
            timeZone: "Asia/Colombo",
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatTime = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleTimeString("en-LK", {
            timeZone: "Asia/Colombo",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
        });
    };

    const getBillNumber = (bill) => String(bill?.saleNumber ?? "").padStart(6, "0");

    const getPaymentMethod = (method) => {
        const methods = { cash: "Cash", card: "Card", credit: "Credit" };
        return methods[method] || method || "Cash";
    };

    const getItemOriginalTotal = (item) => (Number(item.quantity) || 0) * (Number(item.price) || 0);
    const getItemDiscountTotal = (item) => (Number(item.quantity) || 0) * (Number(item.discount) || 0);
    const getItemFinalTotal = (item) => (Number(item.quantity) || 0) * (Number(item.finalPrice) || 0);

    const getBillSubtotal = (bill) => (bill.items || []).reduce((sum, item) => sum + getItemOriginalTotal(item), 0);
    const getBillDiscount = (bill) => (bill.items || []).reduce((sum, item) => sum + getItemDiscountTotal(item), 0);
    const getTotalQuantity = (bill) => (bill.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

    // =====================================================
    // SEARCH & FILTERING (Unchanged)
    // =====================================================
    const filteredBills = bills.filter((bill) => {
        const value = search.trim().toLowerCase();
        if (!value) return true;

        const billNumber = String(bill.saleNumber ?? "").toLowerCase();
        const customerName = String(bill.customerName ?? "").toLowerCase();
        const customerMobile = String(bill.customerMobile ?? "").toLowerCase();

        return (
            billNumber.includes(value) ||
            customerName.includes(value) ||
            customerMobile.includes(value)
        );
    });

    // =====================================================
    // MODAL CONTROLS (Unchanged)
    // =====================================================
    const openBill = (bill) => setSelectedBill(bill);
    const closeBill = () => setSelectedBill(null);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") setSelectedBill(null);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    // =====================================================
    // PREMIUM UI RENDER
    // =====================================================
    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 font-sans p-4 lg:p-8">
            <div className="max-w-[1400px] mx-auto">

                {/* =================================================
                    PAGE HEADER
                ================================================= */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-sm shrink-0">
                            <Receipt size={24} strokeWidth={2} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                                Transaction History
                            </h1>
                            <p className="text-sm font-medium text-slate-500 mt-0.5">
                                Search, view, and audit completed bills
                            </p>
                        </div>
                    </div>
                </div>

                {/* =================================================
                    SEARCH BAR & METRICS
                ================================================= */}
                <div className="bg-white border border-slate-200 rounded-2xl p-2.5 mb-8 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
                    <div className="relative w-full max-w-xl">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by Bill Number, Customer Name, or Mobile..."
                            className="w-full h-11 bg-slate-50 hover:bg-slate-100 focus:bg-white border border-transparent rounded-xl pl-11 pr-4 text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-slate-300 focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                        />
                        {search && (
                            <button
                                onClick={() => setSearch("")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 bg-white rounded-full p-1 shadow-sm border border-slate-200"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>
                    <div className="px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-600 w-full sm:w-auto text-center shrink-0">
                        {filteredBills.length} {filteredBills.length === 1 ? "Record" : "Records"} Found
                    </div>
                </div>

                {/* =================================================
                    ERROR STATE
                ================================================= */}
                {error && (
                    <div className="mb-8 bg-rose-50 border-l-4 border-rose-500 text-rose-700 p-4 rounded-r-xl shadow-sm flex items-start gap-3">
                        <AlertCircle size={20} className="mt-0.5 shrink-0" />
                        <div>
                            <p className="font-bold">System Alert</p>
                            <p className="text-sm mt-0.5">{error}</p>
                        </div>
                    </div>
                )}

                {/* =================================================
                    DATA TABLE
                ================================================= */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                    {loading ? (
                        <div className="min-h-[400px] flex flex-col items-center justify-center text-slate-400 bg-slate-50/50">
                            <Loader2 size={36} className="animate-spin mb-4 text-slate-900" />
                            <p className="font-bold text-slate-800 text-lg">Retrieving Records</p>
                            <p className="text-sm mt-1">Please wait while we load transaction history...</p>
                        </div>
                    ) : filteredBills.length === 0 ? (
                        <div className="min-h-[400px] flex flex-col items-center justify-center text-slate-400 bg-slate-50/50">
                            <Receipt size={48} strokeWidth={1} className="mb-4 text-slate-300" />
                            <p className="font-bold text-slate-700 text-lg">No bills found</p>
                            <p className="text-sm mt-1 max-w-sm text-center">
                                {search ? `No records matched your search for "${search}".` : "There are currently no completed transactions to display."}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[900px]">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 w-24">Bill No</th>
                                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Date & Time</th>
                                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Customer</th>
                                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Payment</th>
                                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-right">Discount</th>
                                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-right">Total</th>
                                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-center">Action</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                {filteredBills.map((bill) => (
                                    <tr key={bill._id} className="hover:bg-slate-50/70 transition-colors group">

                                        {/* Bill Number */}
                                        <td className="px-6 py-4">
                                                <span className="font-bold text-sm text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                                                    #{getBillNumber(bill)}
                                                </span>
                                        </td>

                                        {/* Date & Time */}
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-bold text-slate-800">{formatDate(bill.createdAt)}</div>
                                            <div className="text-[11px] font-medium text-slate-400 mt-0.5 tracking-wide">{formatTime(bill.createdAt)}</div>
                                        </td>

                                        {/* Customer & Mobile */}
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-bold text-slate-800">
                                                {bill.customerName || (bill.customerMobile ? bill.customerMobile : "Walk-in Customer")}
                                            </div>
                                            {bill.customerMobile && bill.customerName && (
                                                <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 mt-0.5">
                                                    <Phone size={11} className="text-slate-400" />
                                                    <span>{bill.customerMobile}</span>
                                                </div>
                                            )}
                                        </td>

                                        {/* Payment Method */}
                                        <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
                                                    {getPaymentMethod(bill.paymentMethod)}
                                                </span>
                                        </td>

                                        {/* Discount */}
                                        <td className="px-6 py-4 text-right">
                                            {getBillDiscount(bill) > 0 ? (
                                                <span className="text-sm font-bold text-rose-500 bg-rose-50 px-2.5 py-1 rounded-md">
                                                        - {formatMoney(getBillDiscount(bill))}
                                                    </span>
                                            ) : (
                                                <span className="text-slate-300 font-medium">-</span>
                                            )}
                                        </td>

                                        {/* Total */}
                                        <td className="px-6 py-4 text-right">
                                                <span className="text-base font-black text-slate-900 tracking-tight">
                                                    {formatMoney(bill.total)}
                                                </span>
                                        </td>

                                        {/* Action */}
                                        <td className="px-6 py-4 text-center">
                                            <button
                                                onClick={() => openBill(bill)}
                                                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-sm hover:bg-slate-800 focus:ring-4 focus:ring-slate-900/20 transition-all active:scale-95 mx-auto"
                                            >
                                                <Eye size={14} />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* =====================================================
                FULL BILL MODAL (Digital Receipt)
            ====================================================== */}
            {selectedBill && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
                    <div className="bg-white w-full max-w-3xl max-h-[94vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">

                        {/* MODAL HEADER */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50 shrink-0">
                            <div className="flex items-center gap-3">
                                <Receipt className="text-slate-400" size={20} />
                                <div>
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 leading-none">
                                        Digital Receipt
                                    </h2>
                                    <p className="text-[11px] font-medium text-slate-500 mt-1">
                                        Transaction #{getBillNumber(selectedBill)}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={closeBill}
                                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* RECEIPT CONTENT */}
                        <div className="overflow-y-auto p-6 sm:p-8 flex-1">

                            {/* COMPANY HEADER */}
                            <div className="text-center pb-6 border-b-2 border-dashed border-slate-200">
                                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                                    Zehans POS
                                </h1>
                                <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1.5">
                                    Customer Copy
                                </p>
                            </div>

                            {/* BILL INFORMATION GRID */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 py-6 border-b-2 border-dashed border-slate-200">

                                {/* Bill Number */}
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Bill Number</p>
                                    <p className="text-sm font-black text-slate-900 bg-slate-100 inline-block px-2.5 py-1 rounded border border-slate-200 font-mono">
                                        #{getBillNumber(selectedBill)}
                                    </p>
                                </div>

                                {/* Date & Time */}
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Date & Time</p>
                                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                                        <Calendar size={14} className="text-slate-400" />
                                        <span>{formatDate(selectedBill.createdAt)}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 mt-0.5">
                                        <Clock size={12} className="text-slate-400" />
                                        <span>{formatTime(selectedBill.createdAt)}</span>
                                    </div>
                                </div>

                                {/* Customer Name */}
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Customer Name</p>
                                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                                        <User size={14} className="text-slate-400" />
                                        <span className="truncate">{selectedBill.customerName || "Walk-in Customer"}</span>
                                    </div>
                                </div>

                                {/* Customer Mobile */}
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Mobile Number</p>
                                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                                        <Phone size={14} className="text-slate-400" />
                                        <span>{selectedBill.customerMobile || "Not provided"}</span>
                                    </div>
                                </div>

                                {/* Payment Method */}
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Payment Method</p>
                                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                                        <CreditCard size={14} className="text-slate-400" />
                                        <span>{getPaymentMethod(selectedBill.paymentMethod)}</span>
                                    </div>
                                </div>

                                {/* Credit Status (If applicable) */}
                                {selectedBill.paymentMethod === "credit" && (
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Credit Status</p>
                                        <span className={`inline-flex text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded border ${
                                            selectedBill.creditStatus === "paid"
                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                : "bg-amber-50 text-amber-700 border-amber-200"
                                        }`}>
                                            {selectedBill.creditStatus === "paid" ? "Paid" : "Unpaid"}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* ITEMS LIST */}
                            <div className="mt-8">
                                <div className="flex items-center gap-2 mb-4">
                                    <Package size={18} className="text-slate-400" />
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                                        Purchased Items
                                    </h3>
                                    <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full ml-auto">
                                        {getTotalQuantity(selectedBill)} Units
                                    </span>
                                </div>

                                <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">

                                    {/* Desktop Table Header */}
                                    <div className="hidden sm:grid grid-cols-[1fr_60px_100px_90px_110px] gap-3 px-5 py-3 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                        <span>Product Description</span>
                                        <span className="text-center">Qty</span>
                                        <span className="text-right">Unit Price</span>
                                        <span className="text-right">Discount</span>
                                        <span className="text-right">Total</span>
                                    </div>

                                    {/* Items Row */}
                                    <div className="divide-y divide-slate-100">
                                        {(selectedBill.items || []).map((item, index) => {
                                            const quantity = Number(item.quantity) || 0;
                                            const price = Number(item.price) || 0;
                                            const discount = Number(item.discount) || 0;
                                            const finalPrice = Number(item.finalPrice) || 0;

                                            const discountTotal = quantity * discount;
                                            const finalTotal = quantity * finalPrice;
                                            const returned = Number(item.returnedQuantity) || 0;

                                            return (
                                                <div key={index} className="px-5 py-3 bg-white">

                                                    {/* Desktop Layout */}
                                                    <div className="hidden sm:grid grid-cols-[1fr_60px_100px_90px_110px] gap-3 items-center">
                                                        <div className="font-bold text-sm text-slate-900 truncate pr-2">
                                                            {item.name}
                                                        </div>
                                                        <div className="text-center text-sm font-bold text-slate-700">
                                                            {quantity}
                                                        </div>
                                                        <div className="text-right text-sm font-medium text-slate-500">
                                                            {formatMoney(price)}
                                                        </div>
                                                        <div className="text-right text-sm font-bold text-rose-500">
                                                            {discount > 0 ? `-${formatMoney(discountTotal)}` : "-"}
                                                        </div>
                                                        <div className="text-right text-sm font-black text-slate-900">
                                                            {formatMoney(finalTotal)}
                                                        </div>
                                                    </div>

                                                    {/* Mobile Layout */}
                                                    <div className="sm:hidden flex flex-col gap-1.5">
                                                        <div className="flex justify-between items-start gap-4">
                                                            <p className="text-sm font-bold text-slate-900 leading-tight">
                                                                {item.name}
                                                            </p>
                                                            <p className="text-sm font-black text-slate-900 whitespace-nowrap">
                                                                {formatMoney(finalTotal)}
                                                            </p>
                                                        </div>
                                                        <div className="flex justify-between items-center text-xs text-slate-500 font-medium mt-1">
                                                            <span>{quantity} × {formatMoney(price)}</span>
                                                            {discount > 0 && (
                                                                <span className="text-rose-500 font-bold bg-rose-50 px-1.5 rounded">
                                                                    Disc: -{formatMoney(discountTotal)}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Return Indicator */}
                                                    {returned > 0 && (
                                                        <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 inline-flex px-2 py-0.5 rounded">
                                                            <RotateCcw size={12} strokeWidth={2.5} />
                                                            Returned: {returned} Units
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* =================================================
                                BILL SUMMARY
                            ================================================= */}
                            <div className="mt-8 ml-auto w-full sm:w-[380px] bg-slate-50 rounded-2xl p-6 border border-slate-200">
                                <div className="space-y-3 mb-4">
                                    <div className="flex justify-between items-center text-sm font-medium text-slate-500">
                                        <span>Subtotal</span>
                                        <span className="text-slate-800 font-bold">{formatMoney(getBillSubtotal(selectedBill))}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm font-medium text-slate-500">
                                        <span>Total Discount</span>
                                        <span className="text-rose-600 font-bold">- {formatMoney(getBillDiscount(selectedBill))}</span>
                                    </div>
                                </div>

                                <div className="flex justify-between items-end pt-4 border-t border-slate-200">
                                    <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                                        Grand Total
                                    </span>
                                    <span className="text-3xl font-black text-slate-900 tracking-tighter leading-none">
                                        {formatMoney(selectedBill.total)}
                                    </span>
                                </div>

                                {/* Credit Block */}
                                {selectedBill.paymentMethod === "credit" && (
                                    <div className="mt-5 p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col gap-2">
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="font-bold text-amber-900 uppercase tracking-wider text-[10px]">Credit Amount</span>
                                            <span className="font-black text-amber-700">{formatMoney(selectedBill.creditAmount)}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="font-bold text-amber-900 uppercase tracking-wider text-[10px]">Status</span>
                                            <span className="font-bold text-amber-700 uppercase tracking-wider text-[10px] bg-amber-200/50 px-2 py-0.5 rounded">
                                                {selectedBill.creditStatus}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* =================================================
                                FOOTER
                            ================================================= */}
                            <div className="text-center mt-10 pt-6 border-t-2 border-dashed border-slate-200">
                                <p className="text-sm font-bold text-slate-700">
                                    Thank you for your business.
                                </p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1.5">
                                    Powered by Seylora IT Solutions | 077 688 9699
                                </p>
                            </div>

                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}