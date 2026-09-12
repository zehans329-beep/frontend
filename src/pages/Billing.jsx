import { useEffect, useRef, useState } from "react";
import {
    ScanBarcode,
    Search,
    Trash2,
    CheckCircle2,
    Receipt,
    X,
    CreditCard,
    Smartphone,
    ShoppingCart,
    User
} from "lucide-react";
import api from "../api/axios";
import BarcodeScanner from "../components/BarcodeScanner";

export default function Billing() {

    // =====================================================
    // STATE
    // =====================================================
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [search, setSearch] = useState("");
    const [mobile, setMobile] = useState("");
    const [showScanner, setShowScanner] = useState(false);
    const [loading, setLoading] = useState(false);
    const [lastSaleNumber, setLastSaleNumber] = useState(null);
    const [error, setError] = useState("");

    const lastScannedBarcode = useRef("");
    const lastScanTime = useRef(0);

    const [customerName, setCustomerName] =
        useState("");

    const [paymentMethod, setPaymentMethod] =
        useState("cash");

    // Auto-scroll refs
    const cartEndRef = useRef(null);
    const prevCartLength = useRef(0);

    // =====================================================
    // AUTO SCROLL LOGIC
    // =====================================================
    useEffect(() => {
        // Only trigger scroll when a NEW item is added
        if (cart.length > prevCartLength.current) {
            // A tiny timeout ensures React has actually painted the new row in the DOM
            setTimeout(() => {
                cartEndRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "end" // Aligns the bottom of the dummy div to the bottom of the viewport (minus our CSS scroll-margin)
                });
            }, 50);
        }
        prevCartLength.current = cart.length;
    }, [cart.length]);

    // =====================================================
    // LOAD PRODUCTS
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
    // ADD PRODUCT TO BILL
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
                            cartQuantity: Number(item.cartQuantity) + 1,
                            discount: Number(item.discount) || 0,
                        }
                        : item
                );
            }

            return [
                ...currentCart,
                {
                    ...product,
                    cartQuantity: 0.001,
                    discount: 0,
                },
            ];
        });

        setSearch("");
    };

    // =====================================================
    // SEARCH & BARCODE HANDLERS
    // =====================================================
    const handleSearchChange = (value) => {
        setSearch(value);
        const barcode = value.trim();
        if (!barcode) return;

        const product = products.find((item) => item.barcode && String(item.barcode) === barcode);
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

        const localProduct = products.find((item) => item.barcode && String(item.barcode) === barcode);

        if (localProduct) {
            addProduct(localProduct);
            setSearch("");
            return;
        }

        try {
            const response = await api.get(`/products/barcode/${encodeURIComponent(barcode)}`);
            if (response.data) {
                addProduct(response.data);
            }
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

        const localProduct = products.find((item) => item.barcode && String(item.barcode) === cleanBarcode);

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

    // =====================================================
    // CART MODIFICATIONS
    // =====================================================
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

    const clearBill = () => {
        if (!cart.length) return;
        const confirmed = window.confirm("Are you sure you want to clear this bill?");
        if (!confirmed) return;
        setCart([]);
        window.scrollTo({ top: 0, behavior: "smooth" }); // Scroll to top on clear
    };

    // =====================================================
    // CALCULATIONS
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
    // COMPLETE BILL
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

        for (const item of cart) {
            const quantity = Number(item.cartQuantity) || 0;
            if (quantity <= 0) {
                alert(`Quantity must be at least 1 for ${item.name}`);
                return;
            }
            if (quantity > Number(item.quantity)) {
                alert(`Only ${item.quantity} units available for ${item.name}`);
                return;
            }
        }

        if (paymentMethod === "credit") {
            if (!customerName.trim()) {
                alert("Please enter customer name for a credit bill.");
                return;
            }

            if (!mobile.trim()) {
                alert("Please enter customer mobile number for a credit bill.");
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
                customerName: customerName.trim(),
                customerMobile: mobile.trim(),
                paymentMethod: paymentMethod,
                creditAmount:
                    paymentMethod === "credit"
                        ? Number(total)
                        : 0,
                creditStatus:
                    paymentMethod === "credit"
                        ? "unpaid"
                        : "paid",
            });

            const createdSale = response.data?.sale;
            const saleNumber = createdSale?.saleNumber;

            if (saleNumber) {
                setLastSaleNumber(saleNumber);
                const formattedSaleNumber = String(saleNumber).padStart(6, "0");

                alert(
                    paymentMethod === "credit"
                        ? `Credit bill saved successfully\n\n` +
                        `Bill No: #${formattedSaleNumber}\n` +
                        `Customer: ${customerName.trim()}\n` +
                        `Credit: Rs. ${Number(total).toLocaleString()}`
                        : `Bill completed successfully\n\n` +
                        `Sale ID: #${formattedSaleNumber}\n` +
                        `Total: Rs. ${Number(total).toLocaleString()}`
                );
            } else {
                setLastSaleNumber(null);
                alert("Bill completed successfully");
            }

            setCart([]);
            setMobile("");
            setCustomerName("");
            setPaymentMethod("cash");
            setSearch("");
            await loadProducts();

            window.scrollTo({ top: 0, behavior: "smooth" });

        } catch (error) {
            console.error("Complete bill error:", error);
            alert(error.response?.data?.message || "Failed to complete bill");
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = Array.isArray(products)
        ? products.filter((product) => {
            const value = search.trim().toLowerCase();
            if (!value) return false;
            const name = String(product.name || "").toLowerCase();
            const barcode = String(product.barcode || "").toLowerCase();
            return name.includes(value) || barcode.includes(value);
        })
        : [];

    // =====================================================
    // UI RENDER
    // =====================================================
    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col relative">

            {/* --- NOTIFICATIONS --- */}
            {error && (
                <div className="max-w-[1400px] mx-auto px-3 sm:px-4 pt-4 w-full">
                    <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-lg px-4 py-2.5 shadow-sm">
                        <p className="font-bold text-xs uppercase tracking-wider">System Alert</p>
                        <p className="text-sm font-medium mt-0.5">{error}</p>
                    </div>
                </div>
            )}

            {lastSaleNumber && (
                <div className="max-w-[1400px] mx-auto px-3 sm:px-4 pt-4 w-full">
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 shadow-sm flex items-center gap-3">
                        <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-emerald-900">Transaction Complete</p>
                            <p className="text-sm font-medium text-emerald-700">Sale #{String(lastSaleNumber).padStart(6, "0")}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* --- TOP SEARCH BAR --- */}
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
                <div className="max-w-[1400px] mx-auto px-3 sm:px-4 py-2.5 flex gap-2 items-center">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            onKeyDown={handleBarcodeKeyDown}
                            placeholder="Scan barcode or search product..."
                            className="w-full h-9 pl-9 pr-8 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium outline-none focus:bg-white focus:border-slate-400 focus:ring-1 focus:ring-slate-200 transition-all"
                            autoFocus
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-200"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowScanner(true)}
                        className="h-9 px-3 shrink-0 bg-slate-900 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors shadow-sm"
                        title="Camera Scan"
                    >
                        <ScanBarcode size={16} />
                        <span className="hidden sm:block text-xs font-bold uppercase tracking-wider">Scan</span>
                    </button>
                </div>

                {/* SEARCH RESULTS DROPDOWN */}
                {search.trim() && (
                    <div className="absolute top-full left-0 right-0 max-w-[1400px] mx-auto px-3 sm:px-4 mt-1 z-40">
                        <div className="bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
                            {filteredProducts.length > 0 ? (
                                <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                                    {filteredProducts.map((product) => (
                                        <button
                                            key={product._id}
                                            type="button"
                                            onClick={() => addProduct(product)}
                                            className="w-full px-4 py-2 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors focus:bg-slate-50 outline-none"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-slate-900 truncate">{product.name}</p>
                                                <p className="text-xs font-mono text-slate-400">{product.barcode || "No barcode"}</p>
                                            </div>
                                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 shrink-0 text-right sm:text-left">
                                                <span className="text-sm font-black text-slate-700">Rs. {Number(product.retailPrice || 0).toLocaleString()}</span>
                                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                                                    Number(product.quantity) <= 0 ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"
                                                }`}>
                                                    Stock: {product.quantity}
                                                </span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="px-4 py-3 text-sm font-medium text-slate-500 text-center">
                                    No matching products found.
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* --- MAIN CART AREA --- */}
            {/* Added plenty of bottom padding so the list doesn't get stuck behind the footer naturally */}
            <main className="flex-1 w-full max-w-[1400px] mx-auto px-2 sm:px-4 py-4 pb-[240px] md:pb-[140px]">
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">

                    {/* CART HEADER */}
                    <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <ShoppingCart size={16} className="text-slate-400" />
                            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-600">Active Invoice</h2>
                        </div>
                        <span className="bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full">
                            {totalItems} {totalItems === 1 ? "Item" : "Items"}
                        </span>
                    </div>

                    {/* CART ITEMS LIST */}
                    <div className="divide-y divide-slate-100">
                        {cart.map((item, index) => {
                            const price = Number(item.retailPrice) || 0;
                            const quantity = item.cartQuantity === "" || item.cartQuantity == null ? 0 : Number(item.cartQuantity);
                            const discount = Number(item.discount) || 0;
                            const itemTotal = (price * quantity) - (discount * quantity);

                            return (
                                <div key={item._id} className="px-3 sm:px-5 py-3 hover:bg-slate-50/50 transition-colors group">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

                                        {/* Name & Price */}
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            <div className="w-7 h-7 rounded bg-slate-100 flex items-center justify-center text-[11px] font-black text-slate-400 shrink-0">
                                                {index + 1}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-slate-900 truncate leading-tight">{item.name}</p>
                                                <p className="text-xs font-medium text-slate-500 mt-0.5">Rs. {price.toLocaleString()} / unit</p>
                                            </div>
                                        </div>

                                        {/* Inputs & Totals */}
                                        <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 w-full sm:w-auto pl-10 sm:pl-0">

                                            {/* QTY Input */}
                                            <div className="w-14 sm:w-16">
                                                <label className="block text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1 text-center sm:text-left">
                                                    QTY
                                                </label>

                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    max={item.quantity}
                                                    value={item.cartQuantity ?? ""}
                                                    onChange={(e) => {
                                                        const value = e.target.value;

                                                        // Allow empty input while typing
                                                        if (value === "") {
                                                            setCart((c) =>
                                                                c.map((ci) =>
                                                                    ci._id === item._id
                                                                        ? {
                                                                            ...ci,
                                                                            cartQuantity: "",
                                                                        }
                                                                        : ci
                                                                )
                                                            );
                                                            return;
                                                        }

                                                        const qty = Number(value);

                                                        // Invalid number
                                                        if (Number.isNaN(qty)) return;

                                                        // Negative quantity
                                                        if (qty < 0) return;

                                                        // More than available stock
                                                        if (qty > Number(item.quantity)) {
                                                            alert(
                                                                `Only ${item.quantity} units available`
                                                            );
                                                            return;
                                                        }

                                                        setCart((c) =>
                                                            c.map((ci) =>
                                                                ci._id === item._id
                                                                    ? {
                                                                        ...ci,
                                                                        cartQuantity: qty,
                                                                    }
                                                                    : ci
                                                            )
                                                        );
                                                    }}
                                                    onBlur={() => {
                                                        if (
                                                            item.cartQuantity === "" ||
                                                            item.cartQuantity == null ||
                                                            Number(item.cartQuantity) <= 0
                                                        ) {
                                                            changeQuantity(item._id, 1);
                                                        }
                                                    }}
                                                    className="w-full h-8 bg-white border border-slate-200 rounded-md px-1 text-sm font-bold text-center outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-200 transition-colors"
                                                />
                                            </div>

                                            {/* DISC Input */}
                                            <div className="w-16 sm:w-20">
                                                <label className="block text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1 text-center sm:text-left">DISC/UNIT</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max={price}
                                                    value={discount || ""}
                                                    onChange={(e) => changeDiscount(item._id, e.target.value)}
                                                    placeholder="0"
                                                    className="w-full h-8 bg-white border border-slate-200 rounded-md px-1 text-sm font-bold text-center outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-200 transition-colors"
                                                />
                                            </div>

                                            {/* Item Total */}
                                            <div className="text-right min-w-[65px] sm:min-w-[80px]">
                                                <p className="text-sm font-black text-slate-900 leading-none">
                                                    Rs. {itemTotal.toLocaleString()}
                                                </p>
                                                {discount > 0 && (
                                                    <p className="text-[10px] font-bold text-rose-500 mt-1 leading-none">-Rs. {(discount * quantity).toLocaleString()}</p>
                                                )}
                                            </div>

                                            {/* Remove Button */}
                                            <button
                                                type="button"
                                                onClick={() => removeProduct(item._id)}
                                                className="w-8 h-8 flex items-center justify-center rounded-md text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-colors shrink-0"
                                                title="Remove Item"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {/* Dummy div acts as the scroll target.
                            scroll-mb-[220px] on mobile and md:scroll-mb-[120px] ensures the browser
                            STOPS scrolling right before the dummy div slides under the floating checkout footer! */}
                        <div ref={cartEndRef} className="h-2 w-full bg-transparent scroll-mb-[220px] md:scroll-mb-[120px]" />

                        {/* EMPTY STATE */}
                        {!cart.length && (
                            <div className="py-24 flex flex-col items-center justify-center text-slate-400 px-4 bg-slate-50/30">
                                <ShoppingCart size={40} strokeWidth={1} className="mb-3 opacity-40" />
                                <p className="font-bold text-slate-600">Invoice is empty</p>
                                <p className="text-xs font-medium mt-1 text-center max-w-xs">
                                    Use the search bar above to scan or manually add products to the bill.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* --- PROFESSIONAL CHECKOUT FOOTER (Mobile Responsive) --- */}
            <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-[0_-8px_30px_rgba(0,0,0,0.06)]">
                <div className="max-w-[1400px] mx-auto px-3 py-3 sm:px-4 sm:py-3">

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

                        {/* Row 1: Payment & Customer Inputs */}
                        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                            <div className="relative flex-1 sm:w-32">
                                <CreditCard size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <select
                                    value={paymentMethod}
                                    onChange={(e) => {
                                        const method = e.target.value;
                                        setPaymentMethod(method);
                                        if (method !== "credit") {
                                            setCustomerName("");
                                        }
                                    }}
                                    className={`w-full h-9 pl-8 pr-2 border rounded-lg text-xs font-bold outline-none cursor-pointer appearance-none ${
                                        paymentMethod === "credit"
                                            ? "bg-amber-50 border-amber-300 text-amber-900"
                                            : "bg-slate-50 border-slate-200"
                                    }`}
                                >
                                    <option value="cash">Cash</option>
                                    <option value="card">Card</option>
                                    <option value="credit">Credit</option>
                                </select>
                            </div>

                            {paymentMethod === "credit" && (
                                <div className="relative flex-1 sm:w-40">
                                    <User size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-amber-600" />
                                    <input
                                        type="text"
                                        value={customerName}
                                        onChange={(e) => setCustomerName(e.target.value)}
                                        placeholder="Customer Name *"
                                        className="w-full h-9 pl-8 pr-2 bg-amber-50 border border-amber-300 rounded-lg text-xs font-semibold outline-none focus:bg-white focus:border-amber-500"
                                    />
                                </div>
                            )}

                            <div className="relative flex-1 sm:w-40">
                                <Smartphone size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="tel"
                                    value={mobile}
                                    onChange={(e) => setMobile(e.target.value)}
                                    placeholder={paymentMethod === "credit" ? "Mobile *" : "Mobile (Opt)"}
                                    className={`w-full h-9 pl-8 pr-2 border rounded-lg text-xs font-medium outline-none focus:bg-white focus:border-slate-400 ${
                                        paymentMethod === "credit"
                                            ? "bg-amber-50 border-amber-300"
                                            : "bg-slate-50 border-slate-200"
                                    }`}
                                />
                            </div>
                        </div>

                        {/* Row 2: Total & Actions */}
                        <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">

                            {/* Total Area */}
                            <div className="text-left sm:text-right flex-shrink-0">
                                <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-0.5">Total Amount</p>
                                <p className="text-xl sm:text-2xl font-black text-slate-900 tracking-tighter leading-none">
                                    Rs. {total.toLocaleString()}
                                </p>
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-2 flex-1 sm:flex-none">
                                <button
                                    type="button"
                                    disabled={loading || !cart.length}
                                    onClick={clearBill}
                                    className="h-9 px-4 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 hover:text-rose-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    Clear
                                </button>
                                <button
                                    type="button"
                                    onClick={completeBill}
                                    disabled={loading || !cart.length}
                                    className="h-9 px-4 sm:px-6 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.98] flex flex-1 sm:flex-none items-center justify-center gap-1.5 shadow-sm"
                                >
                                    {loading ? (
                                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <CheckCircle2 size={16} />
                                    )}
                                    {loading ? "Process..." : "Complete Bill"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MOBILE SCANNER MODAL --- */}
            {showScanner && (
                <BarcodeScanner onScan={scanProduct} onClose={() => setShowScanner(false)} />
            )}

        </div>
    );
}