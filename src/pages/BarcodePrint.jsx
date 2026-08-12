import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import JsBarcode from "jsbarcode";
import {
    Printer,
    Tag,
    Settings2,
    FileText,
    AlertTriangle,
    Loader2
} from "lucide-react";

import api from "../api/axios";

// =====================================================
// BARCODE LABEL COMPONENT
// =====================================================
function BarcodeLabel({ product }) {
    const barcodeRef = useRef(null);

    useEffect(() => {
        if (!barcodeRef.current || !product?.barcode) {
            return;
        }

        try {
            barcodeRef.current.innerHTML = "";
            JsBarcode(barcodeRef.current, String(product.barcode), {
                format: "CODE128",
                width: 1.6,
                height: 38,
                displayValue: true,
                fontSize: 10,
                fontOptions: "bold",
                textMargin: 2,
                margin: 0,
                background: "#ffffff",
                lineColor: "#0f172a", // Match slate-900 for premium look
            });
        } catch (error) {
            console.error("Barcode generation error:", error);
        }
    }, [product]);

    return (
        <div className="flex flex-col items-center justify-center p-2.5 border border-slate-300 border-dashed rounded-lg bg-white w-full h-[95px] overflow-hidden text-center print:border-solid print:border-slate-300 print:rounded-none">
            {/* Product Name */}
            <div className="text-[10px] font-bold text-slate-800 uppercase tracking-tight truncate w-full leading-tight mb-1">
                {product.name}
            </div>

            {/* Barcode */}
            <svg
                ref={barcodeRef}
                className="w-full h-[40px] max-w-[130px]"
                preserveAspectRatio="xMidYMid meet"
            />

            {/* Price */}
            <div className="text-[11px] font-black text-slate-900 mt-1 tracking-tighter">
                Rs. {Number(product.retailPrice).toLocaleString()}
            </div>
        </div>
    );
}

// =====================================================
// MAIN COMPONENT
// =====================================================
export default function BarcodePrint() {

    // =================================================
    // STATE MANAGEMENT (Unchanged)
    // =================================================
    const [searchParams] = useSearchParams();
    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(10);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const barcode = searchParams.get("barcode");

    // =================================================
    // LOAD PRODUCT (Unchanged)
    // =================================================
    useEffect(() => {
        const loadProduct = async () => {
            if (!barcode) {
                setError("No barcode selected.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const response = await api.get(`/products/barcode/${encodeURIComponent(barcode)}`);

                if (!response.data) {
                    setError("Product not found.");
                    setProduct(null);
                    return;
                }

                setProduct(response.data);
            } catch (error) {
                console.error("Product loading error:", error);
                setProduct(null);
                setError(error.response?.data?.message || "Unable to load product.");
            } finally {
                setLoading(false);
            }
        };

        loadProduct();
    }, [barcode]);

    // =================================================
    // PRINT LOGIC (Unchanged)
    // =================================================
    const printBarcodes = () => {
        if (!product) return alert("Product not loaded.");
        if (!quantity || quantity < 1) return alert("Enter a valid quantity.");

        window.print();
    };

    const labels = Array.from({ length: Number(quantity) || 0 }, (_, index) => index);

    // =================================================
    // LOADING UI
    // =================================================
    if (loading) {
        return (
            <div className="max-w-[1400px] mx-auto p-6 lg:p-8 font-sans">
                <div className="mb-8">
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Barcode Engine</h2>
                    <p className="text-sm text-slate-500 mt-1 font-medium">Initializing print layout...</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-16 flex flex-col items-center justify-center text-slate-400 shadow-sm">
                    <Loader2 size={36} className="animate-spin mb-4 text-slate-900" />
                    <p className="font-bold text-slate-700">Retrieving Product Data</p>
                    <p className="text-sm mt-1">Fetching barcode specifics from the database.</p>
                </div>
            </div>
        );
    }

    // =================================================
    // ERROR UI
    // =================================================
    if (error || !product) {
        return (
            <div className="max-w-[1400px] mx-auto p-6 lg:p-8 font-sans">
                <div className="mb-8">
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Barcode Engine</h2>
                </div>
                <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-700 p-5 rounded-r-xl shadow-sm flex items-start gap-4">
                    <AlertTriangle size={24} className="text-rose-600 shrink-0" />
                    <div>
                        <p className="font-bold text-rose-900">System Alert</p>
                        <p className="text-sm mt-1">{error || "Product not found."}</p>
                    </div>
                </div>
            </div>
        );
    }

    // =================================================
    // PREMIUM UI RENDER
    // =================================================
    return (
        <div className="max-w-[1400px] mx-auto p-6 lg:p-8 font-sans text-slate-800 min-h-screen bg-slate-50/50 print:p-0 print:m-0 print:bg-white print:min-h-0">

            {/* --- HEADER (Hidden on print) --- */}
            <div className="mb-8 print:hidden">
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    Print Barcodes
                </h2>
                <p className="text-sm text-slate-500 mt-1 font-medium">
                    Configure and generate physical product labels
                </p>
            </div>

            {/* --- WORKSPACE GRID (Hidden on print) --- */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 print:hidden">

                {/* =================================================
                    LEFT: CONTROLS PANEL
                ================================================= */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden sticky top-8">

                        <div className="bg-slate-900 px-6 py-4 flex items-center gap-3">
                            <Settings2 className="text-slate-300" size={20} />
                            <h3 className="font-bold text-white uppercase tracking-wider text-sm">
                                Print Configuration
                            </h3>
                        </div>

                        <div className="p-6 space-y-5">

                            {/* Product Name */}
                            <div>
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                                    Product Name
                                </label>
                                <input
                                    value={product.name}
                                    readOnly
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none cursor-not-allowed"
                                />
                            </div>

                            {/* Barcode */}
                            <div>
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                                    Assigned Barcode
                                </label>
                                <div className="relative">
                                    <Tag size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        value={product.barcode || ""}
                                        readOnly
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-sm font-mono font-bold text-slate-700 outline-none cursor-not-allowed"
                                    />
                                </div>
                            </div>

                            {/* Price */}
                            <div>
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                                    Retail Price
                                </label>
                                <input
                                    value={`Rs. ${Number(product.retailPrice).toLocaleString()}`}
                                    readOnly
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-emerald-700 outline-none cursor-not-allowed"
                                />
                            </div>

                            {/* Quantity Input */}
                            <div className="pt-2 border-t border-slate-100">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-900 mb-1.5 block">
                                    Number of Labels
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    value={quantity}
                                    onChange={(e) => setQuantity(Number(e.target.value))}
                                    className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-base font-black focus:bg-white focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition-all shadow-sm"
                                />
                            </div>

                            {/* Live Single Preview */}
                            <div className="pt-4 pb-2">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 block text-center">
                                    Single Label Preview
                                </label>
                                <div className="max-w-[200px] mx-auto pointer-events-none drop-shadow-md">
                                    <BarcodeLabel product={product} />
                                </div>
                            </div>
                        </div>

                        {/* Print Button Area */}
                        <div className="p-6 bg-slate-50 border-t border-slate-200">
                            <button
                                onClick={printBarcodes}
                                className="w-full bg-indigo-600 text-white rounded-xl py-3.5 px-4 text-sm font-bold shadow-md hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                            >
                                <Printer size={18} />
                                Print {quantity} {quantity === 1 ? 'Label' : 'Labels'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* =================================================
                    RIGHT: A4 PREVIEW WORKSPACE
                ================================================= */}
                <div className="lg:col-span-8 flex flex-col">
                    <div className="flex items-center justify-between mb-4 px-2">
                        <h3 className="font-bold text-slate-900 uppercase tracking-wider text-sm flex items-center gap-2">
                            <FileText size={18} className="text-slate-400" />
                            A4 Sheet Preview
                        </h3>
                        <span className="bg-slate-200 text-slate-600 text-xs font-bold px-3 py-1 rounded-full">
                            {quantity} Labels Generated
                        </span>
                    </div>

                    {/* Realistic A4 Paper Canvas */}
                    <div className="flex-1 bg-slate-200 rounded-2xl p-4 sm:p-8 overflow-auto shadow-inner flex justify-center border border-slate-300">
                        <div className="bg-white shadow-2xl w-[210mm] min-h-[297mm] p-6 shrink-0 border border-slate-100 pointer-events-none">
                            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                                {labels.map((index) => (
                                    <BarcodeLabel key={index} product={product} />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* =================================================
                ACTUAL PRINT AREA (Only visible when printing)
            ================================================= */}
            <div className="hidden print:block w-full bg-white">
                <div className="grid grid-cols-5 gap-x-2 gap-y-4 w-full">
                    {labels.map((index) => (
                        <BarcodeLabel key={index} product={product} />
                    ))}
                </div>
            </div>

        </div>
    );
}