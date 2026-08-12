import { useEffect, useRef, useState } from "react";

import {
    ScanBarcode,
    Search,
    Trash2,
} from "lucide-react";

import api from "../api/axios";
import BarcodeScanner from "../components/BarcodeScanner";


export default function Billing() {

    // =========================
    // PRODUCTS
    // =========================

    const [products, setProducts] =
        useState([]);


    // =========================
    // CART
    // =========================

    const [cart, setCart] =
        useState([]);


    // =========================
    // SEARCH
    // =========================

    const [search, setSearch] =
        useState("");


    // =========================
    // CUSTOMER MOBILE
    // =========================

    const [mobile, setMobile] =
        useState("");

    const [paymentMethod, setPaymentMethod] =
        useState("cash");


    // =========================
    // CAMERA SCANNER
    // =========================

    const [showScanner, setShowScanner] =
        useState(false);


    // =========================
    // LOADING
    // =========================

    const [loading, setLoading] =
        useState(false);

    // =========================
    // LAST SALE NUMBER
    // =========================

    const [lastSaleNumber, setLastSaleNumber] =
        useState(null);


    // =========================
    // ERROR
    // =========================

    const [error, setError] =
        useState("");


    // =========================
    // BARCODE DUPLICATE CONTROL
    // =========================

    const lastScannedBarcode =
        useRef("");

    const lastScanTime =
        useRef(0);


    // =====================================================
    // LOAD PRODUCTS
    // =====================================================

    const loadProducts = async () => {

        try {

            setError("");

            const response =
                await api.get("/products");


            if (
                Array.isArray(
                    response.data
                )
            ) {

                setProducts(
                    response.data
                );

            } else {

                console.error(
                    "Invalid products response:",
                    response.data
                );

                setProducts([]);

                setError(
                    response.data?.message ||
                    "Unable to load products."
                );
            }

        } catch (error) {

            console.error(
                "Product loading error:",
                error
            );

            setProducts([]);

            if (
                error.response?.status ===
                401
            ) {

                setError(
                    "Please login again."
                );

            } else {

                setError(
                    error.response?.data
                        ?.message ||
                    "Unable to load products."
                );
            }
        }
    };


    // =====================================================
    // LOAD PRODUCTS WHEN PAGE OPENS
    // =====================================================

    useEffect(() => {

        loadProducts();

    }, []);


    // =====================================================
    // ADD PRODUCT TO CART
    // =====================================================

    const addProduct = (product) => {

        if (!product) {
            return;
        }


        // Check stock

        if (
            Number(product.quantity) <= 0
        ) {

            alert(
                `${product.name} is out of stock`
            );

            return;
        }


        setCart((currentCart) => {

            const existing =
                currentCart.find(
                    (item) =>
                        item._id ===
                        product._id
                );


            // =========================
            // PRODUCT ALREADY IN CART
            // =========================

            if (existing) {

                if (
                    existing.cartQuantity >=
                    Number(product.quantity)
                ) {

                    alert(
                        `Only ${product.quantity} units available`
                    );

                    return currentCart;
                }


                return currentCart.map(
                    (item) =>
                        item._id ===
                        product._id
                            ? {
                                ...item,

                                cartQuantity:
                                    item.cartQuantity +
                                    1,

                                // Keep existing
                                // discount
                                discount:
                                    Number(
                                        item.discount
                                    ) || 0,
                            }
                            : item
                );
            }


            // =========================
            // NEW PRODUCT
            // =========================

            return [
                ...currentCart,

                {
                    ...product,

                    cartQuantity: 1,

                    // Discount for THIS
                    // product only
                    discount: 0,
                },
            ];
        });


        // Clear search

        setSearch("");
    };


    // =====================================================
    // HANDLE SEARCH / USB SCANNER
    // =====================================================

    const handleSearchChange = (value) => {

        setSearch(value);


        const barcode =
            value.trim();


        if (!barcode) {
            return;
        }


        // =========================
        // FIND BARCODE LOCALLY
        // =========================

        const product =
            products.find(
                (item) =>
                    item.barcode &&
                    String(
                        item.barcode
                    ) === barcode
            );


        if (!product) {
            return;
        }


        // =========================
        // PREVENT DUPLICATE SCAN
        // =========================

        const now =
            Date.now();


        if (
            lastScannedBarcode.current ===
            barcode &&
            now -
            lastScanTime.current <
            500
        ) {

            return;
        }


        lastScannedBarcode.current =
            barcode;

        lastScanTime.current =
            now;


        addProduct(product);
    };


    // =====================================================
    // USB BARCODE SCANNER
    // =====================================================

    const handleBarcodeKeyDown =
        async (e) => {

            if (e.key !== "Enter") {
                return;
            }


            e.preventDefault();


            const barcode =
                search.trim();


            if (!barcode) {
                return;
            }


            // =========================
            // CHECK LOCAL PRODUCTS
            // =========================

            const localProduct =
                products.find(
                    (item) =>
                        item.barcode &&
                        String(
                            item.barcode
                        ) === barcode
                );


            if (localProduct) {

                addProduct(
                    localProduct
                );

                setSearch("");

                return;
            }


            // =========================
            // CHECK BACKEND
            // =========================

            try {

                const response =
                    await api.get(
                        `/products/barcode/${encodeURIComponent(
                            barcode
                        )}`
                    );


                if (response.data) {

                    addProduct(
                        response.data
                    );
                }


                setSearch("");

            } catch (error) {

                console.error(
                    "Barcode lookup error:",
                    error
                );


                if (
                    error.response?.status ===
                    404
                ) {

                    alert(
                        "Product not found"
                    );

                } else {

                    alert(
                        error.response?.data
                            ?.message ||
                        "Unable to find product"
                    );
                }


                setSearch("");
            }
        };


    // =====================================================
    // MOBILE CAMERA SCANNER
    // =====================================================

    const scanProduct = async (
        barcode
    ) => {

        const cleanBarcode =
            String(barcode).trim();


        if (!cleanBarcode) {
            return;
        }


        // =========================
        // CHECK LOCAL PRODUCTS
        // =========================

        const localProduct =
            products.find(
                (item) =>
                    item.barcode &&
                    String(
                        item.barcode
                    ) === cleanBarcode
            );


        if (localProduct) {

            addProduct(
                localProduct
            );

            setShowScanner(false);

            return;
        }


        // =========================
        // CHECK BACKEND
        // =========================

        try {

            const response =
                await api.get(
                    `/products/barcode/${encodeURIComponent(
                        cleanBarcode
                    )}`
                );


            if (!response.data) {

                alert(
                    "Product not found"
                );

                return;
            }


            addProduct(
                response.data
            );

        } catch (error) {

            console.error(
                "Camera barcode error:",
                error
            );


            alert(
                error.response?.data
                    ?.message ||
                "Product not found"
            );

        } finally {

            setShowScanner(false);
        }
    };


    // =====================================================
// CHANGE CART QUANTITY
// =====================================================

    const changeQuantity = (
        id,
        quantity
    ) => {

        const product =
            products.find(
                (item) =>
                    item._id === id
            );

        if (!product) {
            return;
        }


        // =================================================
        // ALLOW ZERO
        // =================================================

        if (quantity < 0) {
            return;
        }


        // =================================================
        // CHECK STOCK
        // =================================================

        if (
            quantity >
            Number(product.quantity)
        ) {

            alert(
                `Only ${product.quantity} units available`
            );

            return;
        }


        // =================================================
        // UPDATE CART
        // =================================================

        setCart(
            (currentCart) =>
                currentCart.map(
                    (item) =>
                        item._id === id
                            ? {
                                ...item,

                                cartQuantity:
                                quantity,
                            }
                            : item
                )
        );
    };

    // =====================================================
    // CHANGE ITEM DISCOUNT
    // =====================================================

    const changeDiscount = (
        id,
        discount
    ) => {

        const item =
            cart.find(
                (cartItem) =>
                    cartItem._id === id
            );


        if (!item) {
            return;
        }


        const price =
            Number(
                item.retailPrice
            ) || 0;


        let value =
            Number(discount);


        if (
            Number.isNaN(value) ||
            value < 0
        ) {

            value = 0;
        }


        // Discount cannot be
        // greater than one item's
        // retail price

        if (
            value > price
        ) {

            value = price;
        }


        setCart(
            (currentCart) =>
                currentCart.map(
                    (cartItem) =>
                        cartItem._id === id
                            ? {
                                ...cartItem,

                                discount:
                                value,
                            }
                            : cartItem
                )
        );
    };


    // =====================================================
    // REMOVE PRODUCT
    // =====================================================

    const removeProduct = (id) => {

        setCart(
            (currentCart) =>
                currentCart.filter(
                    (item) =>
                        item._id !== id
                )
        );
    };


    // =====================================================
    // SUBTOTAL
    // =====================================================

    const subtotal =
        cart.reduce(
            (sum, item) => {

                const price =
                    Number(
                        item.retailPrice
                    ) || 0;

                const quantity =
                    Number(
                        item.cartQuantity
                    ) || 0;

                return (
                    sum +
                    price *
                    quantity
                );
            },

            0
        );


    // =====================================================
    // TOTAL DISCOUNT
    // =====================================================

    const totalDiscount =
        cart.reduce(
            (sum, item) => {

                const discount =
                    Number(
                        item.discount
                    ) || 0;

                const quantity =
                    Number(
                        item.cartQuantity
                    ) || 0;

                return (
                    sum +
                    discount *
                    quantity
                );
            },

            0
        );


    // =====================================================
    // FINAL TOTAL
    // =====================================================

    const total =
        subtotal -
        totalDiscount;


    // =====================================================
    // PROFIT AFTER DISCOUNT
    // =====================================================

    const profit =
        cart.reduce(
            (sum, item) => {

                const retailPrice =
                    Number(
                        item.retailPrice
                    ) || 0;

                const wholesalePrice =
                    Number(
                        item.wholesalePrice
                    ) || 0;

                const discount =
                    Number(
                        item.discount
                    ) || 0;

                const quantity =
                    Number(
                        item.cartQuantity
                    ) || 0;


                // Actual selling price
                // after discount

                const sellingPrice =
                    retailPrice -
                    discount;


                return (
                    sum +
                    (
                        sellingPrice -
                        wholesalePrice
                    ) *
                    quantity
                );
            },

            0
        );


    // =====================================================
    // TOTAL ITEMS
    // =====================================================

    const totalItems =
        cart.reduce(
            (sum, item) =>
                sum +
                Number(
                    item.cartQuantity
                ),

            0
        );


    // =====================================================
    // COMPLETE BILL
    // =====================================================

    const completeBill =
        async () => {

            // =========================
            // CHECK CART
            // =========================

            if (!cart.length) {

                alert(
                    "Cart is empty"
                );

                return;
            }


            // =========================
            // CHECK MOBILE
            // =========================

            if (!mobile.trim()) {

                alert(
                    "Enter customer mobile number"
                );

                return;
            }


            // =========================
            // CHECK DISCOUNTS
            // =========================

            for (
                const item of cart
                ) {

                const discount =
                    Number(
                        item.discount
                    ) || 0;

                const price =
                    Number(
                        item.retailPrice
                    ) || 0;


                if (
                    discount < 0 ||
                    discount > price
                ) {

                    alert(
                        `Invalid discount for ${item.name}`
                    );

                    return;
                }
            }


            setLoading(true);


            try {

                // =========================
                // CREATE SALE
                // =========================

                const response =
                    await api.post(
                        "/sales",
                        {
                            // =========================================
                            // ITEMS
                            // =========================================

                            items:
                                cart.map(
                                    (item) => ({
                                        productId:
                                        item._id,

                                        name:
                                        item.name,

                                        quantity:
                                            Number(
                                                item.cartQuantity
                                            ),

                                        price:
                                            Number(
                                                item.retailPrice
                                            ),

                                        wholesalePrice:
                                            Number(
                                                item.wholesalePrice
                                            ),

                                        discount:
                                            Number(
                                                item.discount
                                            ) || 0,
                                    })
                                ),


                            // =========================================
                            // TOTAL
                            // =========================================

                            total:
                            total,


                            // =========================================
                            // PROFIT
                            // =========================================

                            profit:
                            profit,


                            // =========================================
                            // CUSTOMER MOBILE
                            // =========================================

                            customerMobile:
                                mobile.trim(),


                            // =========================================
                            // PAYMENT METHOD
                            // IMPORTANT
                            // =========================================

                            paymentMethod:
                            paymentMethod,
                        }
                    );

                // =========================
                // GET SALE NUMBER
                // =========================

                const createdSale =
                    response.data?.sale;

                const saleNumber =
                    createdSale?.saleNumber;


                if (saleNumber) {

                    setLastSaleNumber(
                        saleNumber
                    );

                    const formattedSaleNumber =
                        String(
                            saleNumber
                        ).padStart(
                            6,
                            "0"
                        );

                    alert(
                        `Bill completed successfully\n\nSale ID: #${formattedSaleNumber}\nTotal: Rs. ${Number(total).toLocaleString()}`
                    );

                } else {

                    setLastSaleNumber(
                        null
                    );

                    alert(
                        "Bill completed successfully"
                    );
                }


                // =========================
                // CLEAR CART
                // =========================

                setCart([]);


                // =========================
                // CLEAR MOBILE
                // =========================

                setMobile(
                    ""
                );


                // =========================
                // CLEAR SEARCH
                // =========================

                setSearch(
                    ""
                );


                // =========================
                // REFRESH PRODUCTS
                // =========================

                await loadProducts();


            } catch (error) {

                console.error(
                    "Complete bill error:",
                    error
                );

                alert(
                    error.response?.data
                        ?.message ||
                    "Failed to complete bill"
                );

            } finally {

                setLoading(
                    false
                );
            }
        };


    // =====================================================
    // FILTER PRODUCTS
    // =====================================================

    const filteredProducts =
        Array.isArray(products)
            ? products.filter(
                (product) =>
                    product.name
                        ?.toLowerCase()
                        .includes(
                            search.toLowerCase()
                        )
            )
            : [];


    // =====================================================
    // PAGE
    // =====================================================

    return (

        <div className="max-w-7xl mx-auto">

            {/* =================================================
                HEADER
            ================================================== */}

            <div className="mb-6">

                <h2 className="text-2xl font-bold">
                    Billing
                </h2>

                <p className="text-gray-500">
                    Create a new bill
                </p>

            </div>


            {/* =================================================
                ERROR
            ================================================== */}

            {error && (

                <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg mb-6">

                    {error}

                </div>
            )}


            {/* =================================================
                MAIN GRID
            ================================================== */}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">


                {/* =================================================
                    PRODUCTS
                ================================================== */}

                <div className="lg:col-span-2">

                    <div className="bg-white border rounded-xl p-4">


                        {/* =================================================
                            SEARCH / SCANNER
                        ================================================== */}

                        <div className="flex gap-2 mb-4">

                            <div className="relative flex-1">

                                <Search
                                    size={18}
                                    className="absolute left-3 top-3 text-gray-400"
                                />


                                <input
                                    value={search}
                                    onChange={(e) =>
                                        handleSearchChange(
                                            e.target.value
                                        )
                                    }
                                    onKeyDown={
                                        handleBarcodeKeyDown
                                    }
                                    placeholder="Scan barcode or search product..."
                                    className="w-full border rounded-lg py-2 pl-10 pr-3"
                                    autoFocus
                                />

                            </div>


                            {/* =================================================
                                CAMERA SCANNER
                            ================================================== */}

                            <button
                                type="button"
                                onClick={() =>
                                    setShowScanner(
                                        true
                                    )
                                }
                                className="bg-black text-white px-4 rounded-lg"
                                title="Scan barcode with camera"
                            >

                                <ScanBarcode
                                    size={20}
                                />

                            </button>

                        </div>


                        {/* =================================================
                            PRODUCTS
                        ================================================== */}

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">

                            {filteredProducts.map(
                                (product) => (

                                    <button
                                        type="button"
                                        key={
                                            product._id
                                        }
                                        onClick={() =>
                                            addProduct(
                                                product
                                            )
                                        }
                                        className="border rounded-lg p-3 text-left hover:bg-gray-50"
                                    >

                                        <p className="font-medium">

                                            {
                                                product.name
                                            }

                                        </p>


                                        <p className="text-sm text-gray-500 mt-1">

                                            Rs.{" "}

                                            {
                                                product.retailPrice
                                            }

                                        </p>


                                        <p
                                            className={
                                                Number(
                                                    product.quantity
                                                ) < 3

                                                    ? "text-xs text-red-500 mt-1"

                                                    : "text-xs text-gray-400 mt-1"
                                            }
                                        >

                                            Stock:{" "}

                                            {
                                                product.quantity
                                            }

                                        </p>

                                    </button>
                                )
                            )}


                            {/* =================================================
                                NO PRODUCTS
                            ================================================== */}

                            {!filteredProducts.length &&
                                !error && (

                                    <div className="col-span-full text-center py-10 text-gray-400">

                                        {search
                                            ? "No matching products"
                                            : "No products found"}

                                    </div>
                                )}

                        </div>

                    </div>

                </div>


                {/* =================================================
                    CURRENT BILL
                ================================================== */}

                <div>

                    {lastSaleNumber && (

                        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">

                            <p className="text-sm text-green-600">
                                Bill completed successfully
                            </p>

                            <p className="text-xl font-bold text-green-800 mt-1">
                                Sale ID: #{String(lastSaleNumber).padStart(6, "0")}
                            </p>

                            <p className="text-sm text-green-700 mt-1">
                                Keep this Sale ID for returns.
                            </p>

                        </div>

                    )}


                    <div className="bg-white border rounded-xl p-4">


                        <h3 className="font-semibold mb-4">
                            Current Bill
                        </h3>


                        {/* =================================================
                            CART
                        ================================================== */}

                        <div className="space-y-3 max-h-96 overflow-y-auto">

                            {cart.map(
                                (item) => {

                                    const price =
                                        Number(
                                            item.retailPrice
                                        ) || 0;

                                    const quantity =
                                        item.cartQuantity === "" ||
                                        item.cartQuantity === null ||
                                        item.cartQuantity === undefined
                                            ? 0
                                            : Number(item.cartQuantity);

                                    const discount =
                                        Number(
                                            item.discount
                                        ) || 0;

                                    const itemSubtotal =
                                        price *
                                        quantity;

                                    const itemDiscount =
                                        discount *
                                        quantity;

                                    const itemTotal =
                                        itemSubtotal -
                                        itemDiscount;


                                    return (

                                        <div
                                            key={
                                                item._id
                                            }
                                            className="border-b pb-4"
                                        >


                                            {/* =================================================
                                                PRODUCT HEADER
                                            ================================================== */}

                                            <div className="flex justify-between gap-2">

                                                <div className="min-w-0">

                                                    <p className="font-medium truncate">

                                                        {
                                                            item.name
                                                        }

                                                    </p>


                                                    <p className="text-xs text-gray-500 mt-1">

                                                        Rs.{" "}

                                                        {price.toLocaleString()}

                                                        {" "}per item

                                                    </p>

                                                </div>


                                                {/* REMOVE */}

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeProduct(
                                                            item._id
                                                        )
                                                    }
                                                    className="text-red-500 shrink-0"
                                                    title="Remove"
                                                >

                                                    <Trash2
                                                        size={
                                                            16
                                                        }
                                                    />

                                                </button>

                                            </div>


                                            {/* =================================================
                                                QUANTITY + DISCOUNT
                                            ================================================== */}

                                            <div className="grid grid-cols-2 gap-2 mt-3">


                                                {/* QUANTITY */}

                                                <div>

                                                    <label className="text-xs text-gray-500">

                                                        Quantity

                                                    </label>


                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max={item.quantity}
                                                        value={item.cartQuantity ?? ""}
                                                        onChange={(e) => {
                                                            const value = e.target.value;

                                                            // Allow the input to be temporarily empty
                                                            if (value === "") {
                                                                setCart((currentCart) =>
                                                                    currentCart.map((cartItem) =>
                                                                        cartItem._id === item._id
                                                                            ? {
                                                                                ...cartItem,
                                                                                cartQuantity: "",
                                                                            }
                                                                            : cartItem
                                                                    )
                                                                );

                                                                return;
                                                            }

                                                            const quantity = Number(value);

                                                            if (quantity < 0) {
                                                                return;
                                                            }

                                                            if (quantity > Number(item.quantity)) {
                                                                alert(
                                                                    `Only ${item.quantity} units available`
                                                                );
                                                                return;
                                                            }

                                                            setCart((currentCart) =>
                                                                currentCart.map((cartItem) =>
                                                                    cartItem._id === item._id
                                                                        ? {
                                                                            ...cartItem,
                                                                            cartQuantity: quantity,
                                                                        }
                                                                        : cartItem
                                                                )
                                                            );
                                                        }}
                                                        onBlur={() => {
                                                            // If left empty, restore quantity to 1
                                                            if (
                                                                item.cartQuantity === "" ||
                                                                item.cartQuantity === null ||
                                                                item.cartQuantity === undefined
                                                            ) {
                                                                changeQuantity(item._id, 1);
                                                            }
                                                        }}
                                                        className="w-full border rounded-lg p-2 mt-1"
                                                    />
                                                </div>


                                                {/* DISCOUNT */}

                                                <div>

                                                    <label className="text-xs text-gray-500">

                                                        Discount / Item

                                                    </label>


                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max={
                                                            price
                                                        }
                                                        value={
                                                            discount
                                                        }
                                                        onChange={(
                                                            e
                                                        ) =>
                                                            changeDiscount(
                                                                item._id,
                                                                e.target.value
                                                            )
                                                        }
                                                        className="w-full border rounded-lg p-2 mt-1"
                                                        placeholder="0"
                                                    />

                                                </div>

                                            </div>


                                            {/* =================================================
                                                ITEM CALCULATION
                                            ================================================== */}

                                            <div className="mt-3 space-y-1 text-sm">


                                                {/* Item subtotal */}

                                                <div className="flex justify-between text-gray-500">

                                                    <span>
                                                        Subtotal
                                                    </span>

                                                    <span>
                                                        Rs.{" "}
                                                        {itemSubtotal.toLocaleString()}
                                                    </span>

                                                </div>


                                                {/* Item discount */}

                                                {discount >
                                                    0 && (

                                                        <div className="flex justify-between text-red-500">

                                                        <span>
                                                            Discount
                                                        </span>

                                                            <span>
                                                            - Rs.{" "}
                                                                {itemDiscount.toLocaleString()}
                                                        </span>

                                                        </div>
                                                    )}


                                                {/* Item final */}

                                                <div className="flex justify-between font-semibold">

                                                    <span>
                                                        Item Total
                                                    </span>

                                                    <span>
                                                        Rs.{" "}
                                                        {itemTotal.toLocaleString()}
                                                    </span>

                                                </div>

                                            </div>

                                        </div>
                                    );
                                }
                            )}


                            {/* =================================================
                                EMPTY CART
                            ================================================== */}

                            {!cart.length && (

                                <p className="text-center text-gray-400 py-8">

                                    No products added

                                </p>
                            )}

                        </div>


                        {/* =================================================
                            TOTALS
                        ================================================== */}

                        <div className="border-t mt-4 pt-4 space-y-2">


                            {/* ITEMS */}

                            <div className="flex justify-between">

                                <span>
                                    Items
                                </span>

                                <span>
                                    {
                                        totalItems
                                    }
                                </span>

                            </div>


                            {/* SUBTOTAL */}

                            <div className="flex justify-between">

                                <span>
                                    Subtotal
                                </span>

                                <span>
                                    Rs.{" "}
                                    {subtotal.toLocaleString()}
                                </span>

                            </div>


                            {/* DISCOUNT */}

                            <div className="flex justify-between text-red-600">

                                <span>
                                    Discount
                                </span>

                                <span>
                                    - Rs.{" "}
                                    {totalDiscount.toLocaleString()}
                                </span>

                            </div>


                            {/* TOTAL */}

                            <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">

                                <span>
                                    Total
                                </span>

                                <span>
                                    Rs.{" "}
                                    {total.toLocaleString()}
                                </span>

                            </div>

                        </div>

                        {/* =================================================
    PAYMENT METHOD
================================================= */}

                        <div className="mt-4">

                            <label className="text-sm font-medium">
                                Payment Method
                            </label>

                            <select
                                value={paymentMethod}
                                onChange={(e) =>
                                    setPaymentMethod(
                                        e.target.value
                                    )
                                }
                                className="w-full border rounded-lg p-2 mt-1"
                            >
                                <option value="cash">
                                    Cash
                                </option>

                                <option value="card">
                                    Card
                                </option>

                                <option value="credit">
                                    Credit
                                </option>
                            </select>

                        </div>


                        {/* =================================================
                            CUSTOMER MOBILE
                        ================================================== */}

                        <div className="mt-4">

                            <label className="text-sm">

                                Customer Mobile

                            </label>


                            <input
                                type="tel"
                                value={
                                    mobile
                                }
                                onChange={(e) =>
                                    setMobile(
                                        e.target.value
                                    )
                                }
                                placeholder="0771234567"
                                className="w-full border rounded-lg p-2 mt-1"
                            />

                        </div>


                        {/* =================================================
                            COMPLETE BILL
                        ================================================== */}

                        <button
                            type="button"
                            onClick={
                                completeBill
                            }
                            disabled={
                                loading ||
                                !cart.length
                            }
                            className="w-full bg-black text-white py-3 rounded-lg mt-4 disabled:opacity-50"
                        >

                            {loading
                                ? "Processing..."
                                : "Complete Bill"}

                        </button>

                    </div>

                </div>

            </div>


            {/* =================================================
                MOBILE BARCODE SCANNER
            ================================================== */}

            {showScanner && (

                <BarcodeScanner
                    onScan={
                        scanProduct
                    }
                    onClose={() =>
                        setShowScanner(
                            false
                        )
                    }
                />

            )}

        </div>
    );
}