import { useEffect, useRef, useState } from "react";
import {
    ScanBarcode,
    Search,
    Trash2,
    CheckCircle2,
    Receipt,
} from "lucide-react";

import api from "../api/axios";
import BarcodeScanner from "../components/BarcodeScanner";

export default function Billing() {

    // =========================
    // STATE MANAGEMENT (Unchanged)
    // =========================
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [search, setSearch] = useState("");
    const [mobile, setMobile] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("cash");
    const [showScanner, setShowScanner] = useState(false);
    const [loading, setLoading] = useState(false);
    const [lastSaleNumber, setLastSaleNumber] = useState(null);
    const [error, setError] = useState("");

    const lastScannedBarcode = useRef("");
    const lastScanTime = useRef(0);

    // =====================================================
    // LOAD PRODUCTS (Unchanged)
    // =====================================================
    const loadProducts = async () => {
        try {
            setError("");
            const response = await api.get("/products");

            if (Array.isArray(response.data)) {
                setProducts(response.data);
            } else {
                console.error("Invalid products response:", response.data);
                setProducts([]);
                setError(response.data?.message || "Unable to load products.");
            }
        } catch (error) {
            console.error("Product loading error:", error);
            setProducts([]);
            if (error.response?.status === 401) {
                setError("Please login again.");
            } else {
                setError(error.response?.data?.message || "Unable to load products.");
            }
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    // =====================================================
    // LOGIC FUNCTIONS (Unchanged)
    // =====================================================
    const addProduct = (product) => {
        if (!product) return;

        if (Number(product.quantity) <= 0) {
            alert(`${product.name} is out of stock`);
            return;
        }

        setCart((currentCart) => {
            const existing = currentCart.find((item) => item._id === product._id);

            if (existing) {
                if (existing.cartQuantity >= Number(product.quantity)) {
                    alert(`Only ${product.quantity} units available`);
                    return currentCart;
                }
                return currentCart.map((item) =>
                    item._id === product._id
                        ? {
                            ...item,
                            cartQuantity: item.cartQuantity + 1,
                            discount: Number(item.discount) || 0,
                        }
                        : item
                );
            }

            return [
                ...currentCart,
                {
                    ...product,
                    cartQuantity: 1,
                    discount: 0,
                },
            ];
        });
        setSearch("");
    };

    const handleSearchChange = (value) => {
        setSearch(value);
        const barcode = value.trim();
        if (!barcode) return;

        const product = products.find(
            (item) => item.barcode && String(item.barcode) === barcode
        );
        if (!product) return;

        const now = Date.now();
        if (lastScannedBarcode.current === barcode && now - lastScanTime.current < 500) {
            return;
        }

        lastScannedBarcode.current = barcode;
        lastScanTime.current = now;
        addProduct(product);
    };

    const handleBarcodeKeyDown = async (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();

        const barcode = search.trim();
        if (!barcode) return;

        const localProduct = products.find(
            (item) => item.barcode && String(item.barcode) === barcode
        );

        if (localProduct) {
            addProduct(localProduct);
            setSearch("");
            return;
        }

        try {
            const response = await api.get(`/products/barcode/${encodeURIComponent(barcode)}`);
            if (response.data) addProduct(response.data);
            setSearch("");
        } catch (error) {
            console.error("Barcode lookup error:", error);
            if (error.response?.status === 404) {
                alert("Product not found");
            } else {
                alert(error.response?.data?.message || "Unable to find product");
            }
            setSearch("");
        }
    };

    const scanProduct = async (barcode) => {
        const cleanBarcode = String(barcode).trim();
        if (!cleanBarcode) return;

        const localProduct = products.find(
            (item) => item.barcode && String(item.barcode) === cleanBarcode
        );

        if (localProduct) {
            addProduct(localProduct);
            setShowScanner(false);
            return;
        }

        try {
            const response = await api.get(`/products/barcode/${encodeURIComponent(cleanBarcode)}`);
            if (!response.data) {
                alert("Product not found");
                return;
            }
            addProduct(response.data);
        } catch (error) {
            console.error("Camera barcode error:", error);
            alert(error.response?.data?.message || "Product not found");
        } finally {
            setShowScanner(false);
        }
    };

    const changeQuantity = (id, quantity) => {
        const product = products.find((item) => item._id === id);
        if (!product) return;
        if (quantity < 0) return;
        if (quantity > Number(product.quantity)) {
            alert(`Only ${product.quantity} units available`);
            return;
        }

        setCart((currentCart) =>
            currentCart.map((item) =>
                item._id === id ? { ...item, cartQuantity: quantity } : item
            )
        );
    };

    const changeDiscount = (id, discount) => {
        const item = cart.find((cartItem) => cartItem._id === id);
        if (!item) return;

        const price = Number(item.retailPrice) || 0;
        let value = Number(discount);

        if (Number.isNaN(value) || value < 0) value = 0;
        if (value > price) value = price;

        setCart((currentCart) =>
            currentCart.map((cartItem) =>
                cartItem._id === id ? { ...cartItem, discount: value } : cartItem
            )
        );
    };

    const removeProduct = (id) => {
        setCart((currentCart) => currentCart.filter((item) => item._id !== id));
    };

    // =====================================================
    // CALCULATIONS (Unchanged)
    // =====================================================
    const subtotal = cart.reduce((sum, item) => {
        const price = Number(item.retailPrice) || 0;
        const quantity = Number(item.cartQuantity) || 0;
        return sum + price * quantity;
    }, 0);

    const totalDiscount = cart.reduce((sum, item) => {
        const discount = Number(item.discount) || 0;
        const quantity = Number(item.cartQuantity) || 0;
        return sum + discount * quantity;
    }, 0);

    const total = subtotal - totalDiscount;

    const profit = cart.reduce((sum, item) => {
        const retailPrice = Number(item.retailPrice) || 0;
        const wholesalePrice = Number(item.wholesalePrice) || 0;
        const discount = Number(item.discount) || 0;
        const quantity = Number(item.cartQuantity) || 0;
        const sellingPrice = retailPrice - discount;
        return sum + (sellingPrice - wholesalePrice) * quantity;
    }, 0);

    const totalItems = cart.reduce((sum, item) => sum + Number(item.cartQuantity), 0);

    // =====================================================
    // COMPLETE BILL (Unchanged)
    // =====================================================
    const completeBill = async () => {
        if (!cart.length) {
            alert("Cart is empty");
            return;
        }

        for (const item of cart) {
            const discount = Number(item.discount) || 0;
            const price = Number(item.retailPrice) || 0;
            if (discount < 0 || discount > price) {
                alert(`Invalid discount for ${item.name}`);
                return;
            }
        }

        setLoading(true);

        try {
            const response = await api.post("/sales", {
                items: cart.map((item) => ({
                    productId: item._id,
                    name: item.name,
                    quantity: Number(item.cartQuantity),
                    price: Number(item.retailPrice),
                    wholesalePrice: Number(item.wholesalePrice),
                    discount: Number(item.discount) || 0,
                })),
                total: total,
                profit: profit,
                customerMobile: mobile.trim(),
                paymentMethod: paymentMethod,
            });

            const createdSale = response.data?.sale;
            const saleNumber = createdSale?.saleNumber;

            if (saleNumber) {
                setLastSaleNumber(saleNumber);
                const formattedSaleNumber = String(saleNumber).padStart(6, "0");
                alert(
                    `Bill completed successfully\n\n` +
                    `Sale ID: #${formattedSaleNumber}\n` +
                    `Total: Rs. ${Number(total).toLocaleString()}`
                );
            } else {
                setLastSaleNumber(null);
                alert("Bill completed successfully");
            }

            setCart([]);
            setMobile("");
            setSearch("");
            await loadProducts();
        } catch (error) {
            console.error("Complete bill error:", error);
            alert(error.response?.data?.message || "Failed to complete bill");
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = Array.isArray(products)
        ? products.filter((product) =>
            product.name?.toLowerCase().includes(search.toLowerCase())
        )
        : [];

    // =====================================================
    // PREMIUM UI RENDER
    // =====================================================
    return (
        <div className="max-w-[1400px] mx-auto p-6 lg:p-8 text-slate-800 font-sans min-h-screen">



            {/* --- ERROR BANNER --- */}
            {error && (
                <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-700 p-4 rounded-r-lg mb-8 shadow-sm">
                    <p className="font-semibold">System Alert</p>
                    <p className="text-sm mt-1">{error}</p>
                </div>
            )}

            {/* --- MAIN GRID --- */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                {/* =================================================
                    LEFT COLUMN: PRODUCTS & SEARCH (7/12)
                ================================================== */}
                <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">

                    {/* --- SEARCH / SCANNER --- */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div className="flex gap-3">
                            <div className="relative flex-1">
                                <Search
                                    size={20}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    value={search}
                                    onChange={(e) => handleSearchChange(e.target.value)}
                                    onKeyDown={handleBarcodeKeyDown}
                                    placeholder="Scan barcode or search by product name..."
                                    className="w-full border-none bg-slate-50 ring-1 ring-slate-200 rounded-xl py-3.5 pl-12 pr-4 text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all shadow-inner font-medium"
                                    autoFocus
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowScanner(true)}
                                className="bg-slate-900 text-white px-5 rounded-xl hover:bg-slate-800 focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all shadow-sm flex items-center justify-center"
                                title="Scan barcode with camera"
                            >
                                <ScanBarcode size={22} />
                            </button>
                        </div>
                    </div>

                    {/* --- PRODUCTS GRID --- */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                        {filteredProducts.map((product) => (
                            <button
                                type="button"
                                key={product._id}
                                onClick={() => addProduct(product)}
                                className="group bg-white border border-slate-200 rounded-2xl p-4 text-left hover:border-slate-400 hover:shadow-md transition-all duration-200 flex flex-col justify-between h-full relative overflow-hidden"
                            >
                                <div>
                                    <p className="font-semibold text-slate-900 leading-snug line-clamp-2">
                                        {product.name}
                                    </p>
                                    <p className="text-sm font-medium text-emerald-600 mt-2 bg-emerald-50 inline-block px-2 py-0.5 rounded-md">
                                        Rs. {Number(product.retailPrice).toLocaleString()}
                                    </p>
                                </div>

                                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center w-full">
                                    <span className="text-xs font-medium text-slate-500">Available:</span>
                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                        Number(product.quantity) < 3
                                            ? "bg-rose-100 text-rose-700"
                                            : "bg-slate-100 text-slate-700"
                                    }`}>
                                        {product.quantity}
                                    </span>
                                </div>
                            </button>
                        ))}

                        {/* --- NO PRODUCTS STATE --- */}
                        {!filteredProducts.length && !error && (
                            <div className="col-span-full flex flex-col items-center justify-center py-16 px-4 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 text-slate-400">
                                <Search size={40} className="mb-3 opacity-50" />
                                <p className="font-medium text-lg">
                                    {search ? "No matching products" : "No products available"}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* =================================================
                    RIGHT COLUMN: CURRENT BILL (5/12)
                ================================================== */}
                <div className="lg:col-span-5 xl:col-span-4 sticky top-8 flex flex-col gap-4">

                    {/* --- SUCCESS NOTIFICATION --- */}
                    {lastSaleNumber && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 shadow-sm flex items-start gap-4">
                            <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={24} />
                            <div>
                                <p className="font-bold text-emerald-900">Transaction Complete</p>
                                <p className="text-2xl font-black text-emerald-700 mt-1 tracking-tight">
                                    #{String(lastSaleNumber).padStart(6, "0")}
                                </p>
                                <p className="text-sm text-emerald-600 mt-1 font-medium">
                                    Keep this Sale ID for future returns.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* --- BILLING PANEL --- */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">

                        {/* Panel Header */}
                        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <Receipt className="text-slate-400" size={20} />
                                <h3 className="font-bold text-slate-900 uppercase tracking-wider text-sm">
                                    Current Invoice
                                </h3>
                            </div>
                            {cart.length > 0 && (
                                <span className="bg-slate-900 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                                    {totalItems} items
                                </span>
                            )}
                        </div>

                        {/* --- CART ITEMS LIST --- */}
                        <div className="flex-1 overflow-y-auto max-h-[45vh] bg-white divide-y divide-slate-100">
                            {cart.map((item) => {
                                const price = Number(item.retailPrice) || 0;
                                const quantity = item.cartQuantity === "" || item.cartQuantity == null ? 0 : Number(item.cartQuantity);
                                const discount = Number(item.discount) || 0;
                                const itemSubtotal = price * quantity;
                                const itemDiscount = discount * quantity;
                                const itemTotal = itemSubtotal - itemDiscount;

                                return (
                                    <div key={item._id} className="p-6 transition-colors hover:bg-slate-50/50">

                                        {/* Product Header */}
                                        <div className="flex justify-between gap-4 items-start mb-4">
                                            <div className="min-w-0">
                                                <p className="font-bold text-slate-900 truncate">
                                                    {item.name}
                                                </p>
                                                <p className="text-sm font-medium text-slate-500 mt-0.5">
                                                    Rs. {price.toLocaleString()} / unit
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeProduct(item._id)}
                                                className="text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 p-2 rounded-lg transition-colors shrink-0"
                                                title="Remove Item"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>

                                        {/* Quantity & Discount Inputs */}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">
                                                    Qty
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max={item.quantity}
                                                    value={item.cartQuantity ?? ""}
                                                    onChange={(e) => {
                                                        const value = e.target.value;
                                                        if (value === "") {
                                                            setCart((currentCart) =>
                                                                currentCart.map((cartItem) =>
                                                                    cartItem._id === item._id
                                                                        ? { ...cartItem, cartQuantity: "" }
                                                                        : cartItem
                                                                )
                                                            );
                                                            return;
                                                        }
                                                        const qty = Number(value);
                                                        if (qty < 0) return;
                                                        if (qty > Number(item.quantity)) {
                                                            alert(`Only ${item.quantity} units available`);
                                                            return;
                                                        }
                                                        setCart((currentCart) =>
                                                            currentCart.map((cartItem) =>
                                                                cartItem._id === item._id
                                                                    ? { ...cartItem, cartQuantity: qty }
                                                                    : cartItem
                                                            )
                                                        );
                                                    }}
                                                    onBlur={() => {
                                                        if (item.cartQuantity === "" || item.cartQuantity == null) {
                                                            changeQuantity(item._id, 1);
                                                        }
                                                    }}
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">
                                                    Discount / Unit
                                                </label>
                                                <div className="relative">
                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">Rs.</span>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max={price}
                                                        value={discount || ""}
                                                        onChange={(e) => changeDiscount(item._id, e.target.value)}
                                                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                                                        placeholder="0"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Item Totals Math */}
                                        <div className="mt-4 pt-3 border-t border-slate-100/80 space-y-1.5 text-sm">
                                            <div className="flex justify-between text-slate-500">
                                                <span>Subtotal</span>
                                                <span className="font-medium">Rs. {itemSubtotal.toLocaleString()}</span>
                                            </div>
                                            {discount > 0 && (
                                                <div className="flex justify-between text-rose-500">
                                                    <span>Discount</span>
                                                    <span className="font-medium">- Rs. {itemDiscount.toLocaleString()}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between font-bold text-slate-900 pt-1">
                                                <span>Item Total</span>
                                                <span>Rs. {itemTotal.toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Empty State */}
                            {!cart.length && (
                                <div className="py-12 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50">
                                    <ShoppingCartIcon size={48} className="mb-3 opacity-20" />
                                    <p className="font-medium text-slate-500">Cart is empty</p>
                                    <p className="text-sm mt-1">Scan or search to add items</p>
                                </div>
                            )}
                        </div>

                        {/* --- CHECKOUT FOOTER --- */}
                        <div className="bg-slate-50 border-t border-slate-200 p-6">

                            {/* Calculation Breakdown */}
                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between text-slate-600 font-medium">
                                    <span>Subtotal</span>
                                    <span>Rs. {subtotal.toLocaleString()}</span>
                                </div>
                                {totalDiscount > 0 && (
                                    <div className="flex justify-between text-rose-500 font-medium">
                                        <span>Total Discount</span>
                                        <span>- Rs. {totalDiscount.toLocaleString()}</span>
                                    </div>
                                )}
                                <div className="flex justify-between items-center border-t border-slate-200 pt-3 mt-3">
                                    <span className="text-lg font-bold text-slate-900">Total Due</span>
                                    <span className="text-2xl font-black text-slate-900 tracking-tight">
                                        Rs. {total.toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {/* Payment Options */}
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div>
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">
                                        Payment Method
                                    </label>
                                    <select
                                        value={paymentMethod}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-sm font-medium focus:ring-2 focus:ring-slate-900 outline-none transition-all shadow-sm"
                                    >
                                        <option value="cash">Cash Payment</option>
                                        <option value="card">Card Payment</option>
                                        <option value="credit">Store Credit</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">
                                        Customer Mobile
                                    </label>
                                    <input
                                        type="tel"
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value)}
                                        placeholder="Optional..."
                                        className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-sm font-medium focus:ring-2 focus:ring-slate-900 outline-none transition-all shadow-sm"
                                    />
                                </div>
                            </div>

                            {/* Submit Action */}
                            <button
                                type="button"
                                onClick={completeBill}
                                disabled={loading || !cart.length}
                                className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold tracking-wide shadow-md hover:bg-slate-800 focus:ring-4 focus:ring-slate-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] flex justify-center items-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                        Processing...
                                    </>
                                ) : (
                                    "Complete Transaction"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MOBILE BARCODE SCANNER MODAL --- */}
            {showScanner && (
                <BarcodeScanner
                    onScan={scanProduct}
                    onClose={() => setShowScanner(false)}
                />
            )}
        </div>
    );
}

// Simple internal icon for empty state
function ShoppingCartIcon(props) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </svg>
    );
}