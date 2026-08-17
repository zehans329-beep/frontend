import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from "react";

import { useSearchParams } from "react-router-dom";

import JsBarcode from "jsbarcode";

import {
    Printer,
    Tag,
    Settings2,
    FileText,
    AlertTriangle,
    Loader2,
    Check,
} from "lucide-react";

import api from "../api/axios";


// =====================================================
// BARCODE SIZE PRESETS
// =====================================================

const BARCODE_SIZES = {
    extraSmall: {
        name: "Extra Small",
        shortName: "XS",
        width: 1.0,
        height: 25,
        fontSize: 8,
    },

    small: {
        name: "Small",
        shortName: "S",
        width: 1.2,
        height: 30,
        fontSize: 9,
    },

    medium: {
        name: "Medium",
        shortName: "M",
        width: 1.6,
        height: 38,
        fontSize: 10,
    },

    large: {
        name: "Large",
        shortName: "L",
        width: 1.8,
        height: 44,
        fontSize: 11,
    },

    extraLarge: {
        name: "Extra Large",
        shortName: "XL",
        width: 2.0,
        height: 50,
        fontSize: 12,
    },
};


// =====================================================
// BARCODE LABEL COMPONENT
// =====================================================

function BarcodeLabel({
                          product,
                          barcodeSize,
                      }) {

    const barcodeRef =
        useRef(null);


    // =================================================
    // PRODUCT VALUES
    // =================================================

    const productName =
        String(
            product?.name ||
            "Product"
        ).trim();


    const barcodeValue =
        String(
            product?.barcode ||
            ""
        ).trim();


    const retailPrice =
        Number(
            product?.retailPrice
        );


    const formattedPrice =
        Number.isFinite(
            retailPrice
        )
            ? retailPrice.toLocaleString(
                "en-LK",
                {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                }
            )
            : "0.00";


    // =================================================
    // BARCODE SETTINGS
    // =================================================

    const settings =
        BARCODE_SIZES[
            barcodeSize
            ] ||
        BARCODE_SIZES.medium;


    // =================================================
    // GENERATE BARCODE
    // =================================================

    useLayoutEffect(() => {

        if (
            !barcodeRef.current ||
            !barcodeValue
        ) {
            return;
        }


        try {

            // Clear previous barcode

            barcodeRef.current.innerHTML =
                "";


            JsBarcode(
                barcodeRef.current,
                barcodeValue,
                {
                    format: "CODE128",

                    width:
                    settings.width,

                    height:
                    settings.height,

                    displayValue:
                        true,

                    fontSize:
                    settings.fontSize,

                    fontOptions:
                        "bold",

                    textMargin: 2,

                    margin: 0,

                    background:
                        "#ffffff",

                    lineColor:
                        "#000000",

                    flat: true,
                }
            );

        } catch (error) {

            console.error(
                "Barcode generation error:",
                error
            );

        }

    }, [
        barcodeValue,
        barcodeSize,
        settings.width,
        settings.height,
        settings.fontSize,
    ]);


    // =================================================
    // LABEL
    // =================================================

    return (

        <div
            className="
                barcode-label

                flex
                flex-col
                items-center
                justify-center

                p-2.5

                border
                border-slate-300
                border-dashed

                rounded-lg

                bg-white

                w-full

                overflow-hidden

                text-center

                print:border-solid
                print:border-slate-300
                print:rounded-none

                break-inside-avoid
                page-break-inside-avoid
            "
        >

            {/* ==========================================
                PRODUCT NAME
            ========================================== */}

            <div
                className="
                    label-name

                    text-[10px]
                    font-bold

                    text-slate-800

                    uppercase
                    tracking-tight

                    truncate

                    w-full

                    leading-tight

                    mb-1
                "
                title={productName}
            >
                {productName}
            </div>


            {/* ==========================================
                BARCODE
            ========================================== */}

            {barcodeValue ? (

                <svg
                    ref={barcodeRef}
                    className="
                        barcode-svg

                        max-w-full

                        block
                    "
                    preserveAspectRatio="xMidYMid meet"
                />

            ) : (

                <div
                    className="
                        no-barcode

                        flex
                        items-center
                        justify-center

                        h-[40px]

                        text-[9px]

                        font-bold

                        text-red-600
                    "
                >
                    NO BARCODE
                </div>

            )}


            {/* ==========================================
                PRICE
            ========================================== */}

            <div
                className="
                    label-price

                    text-[11px]

                    font-black

                    text-slate-900

                    mt-1

                    tracking-tighter

                    whitespace-nowrap
                "
            >
                Rs. {formattedPrice}
            </div>

        </div>

    );
}


// =====================================================
// MAIN COMPONENT
// =====================================================

export default function BarcodePrint() {

    // =================================================
    // URL
    // =================================================

    const [
        searchParams,
    ] = useSearchParams();


    // =================================================
    // STATE
    // =================================================

    const [
        product,
        setProduct,
    ] = useState(null);


    const [
        quantity,
        setQuantity,
    ] = useState(10);


    const [
        loading,
        setLoading,
    ] = useState(true);


    const [
        error,
        setError,
    ] = useState("");


    // =================================================
    // BARCODE SIZE
    //
    // Medium is default.
    // Remember selected size.
    // =================================================

    const [
        barcodeSize,
        setBarcodeSize,
    ] = useState(() => {

        const savedSize =
            localStorage.getItem(
                "seyloraBarcodeSize"
            );


        if (
            savedSize &&
            BARCODE_SIZES[
                savedSize
                ]
        ) {

            return savedSize;

        }


        return "medium";

    });


    // =================================================
    // BARCODE FROM URL
    // =================================================

    const barcode =
        searchParams.get(
            "barcode"
        );


    // =================================================
    // SAVE BARCODE SIZE
    // =================================================

    useEffect(() => {

        localStorage.setItem(
            "seyloraBarcodeSize",
            barcodeSize
        );

    }, [barcodeSize]);


    // =================================================
    // LOAD PRODUCT
    // =================================================

    useEffect(() => {

        let mounted = true;


        const loadProduct =
            async () => {

                if (!barcode) {

                    if (mounted) {

                        setError(
                            "No barcode selected."
                        );

                        setLoading(false);

                    }

                    return;

                }


                try {

                    if (mounted) {

                        setLoading(true);

                        setError("");

                    }


                    const response =
                        await api.get(
                            `/products/barcode/${encodeURIComponent(
                                barcode
                            )}`
                        );


                    if (
                        !response.data
                    ) {

                        if (mounted) {

                            setProduct(
                                null
                            );

                            setError(
                                "Product not found."
                            );

                        }

                        return;

                    }


                    if (mounted) {

                        setProduct(
                            response.data
                        );

                    }

                } catch (error) {

                    console.error(
                        "Product loading error:",
                        error
                    );


                    if (mounted) {

                        setProduct(
                            null
                        );


                        setError(
                            error.response
                                ?.data
                                ?.message ||
                            "Unable to load product."
                        );

                    }

                } finally {

                    if (mounted) {

                        setLoading(
                            false
                        );

                    }

                }

            };


        loadProduct();


        return () => {

            mounted = false;

        };

    }, [barcode]);


    // =================================================
    // PRINT
    // =================================================

    const printBarcodes =
        async () => {

            if (!product) {

                alert(
                    "Product not loaded."
                );

                return;

            }


            if (
                !quantity ||
                quantity < 1
            ) {

                alert(
                    "Enter a valid quantity."
                );

                return;

            }


            // Wait for barcode rendering

            await new Promise(
                (resolve) => {

                    requestAnimationFrame(
                        () => {

                            requestAnimationFrame(
                                resolve
                            );

                        }
                    );

                }
            );


            // Wait for fonts

            if (
                document.fonts?.ready
            ) {

                await document.fonts.ready;

            }


            window.print();

        };


    // =================================================
    // LABELS
    // =================================================

    const labels =
        Array.from(
            {
                length:
                    Number(
                        quantity
                    ) || 0,
            },
            (_, index) =>
                index
        );


    // =================================================
    // LOADING
    // =================================================

    if (loading) {

        return (

            <div
                className="
                    max-w-[1400px]
                    mx-auto

                    p-6
                    lg:p-8

                    font-sans
                "
            >

                <div
                    className="mb-8"
                >

                    <h2
                        className="
                            text-3xl
                            font-extrabold
                            text-slate-900
                            tracking-tight
                        "
                    >
                        Barcode Engine
                    </h2>


                    <p
                        className="
                            text-sm
                            text-slate-500
                            mt-1
                            font-medium
                        "
                    >
                        Initializing print
                        layout...
                    </p>

                </div>


                <div
                    className="
                        bg-white
                        border
                        border-slate-200

                        rounded-2xl

                        p-16

                        flex
                        flex-col
                        items-center
                        justify-center

                        text-slate-400

                        shadow-sm
                    "
                >

                    <Loader2
                        size={36}
                        className="
                            animate-spin
                            mb-4
                            text-slate-900
                        "
                    />


                    <p
                        className="
                            font-bold
                            text-slate-700
                        "
                    >
                        Retrieving Product
                        Data
                    </p>


                    <p
                        className="
                            text-sm
                            mt-1
                        "
                    >
                        Fetching barcode
                        specifics from the
                        database.
                    </p>

                </div>

            </div>

        );

    }


    // =================================================
    // ERROR
    // =================================================

    if (
        error ||
        !product
    ) {

        return (

            <div
                className="
                    max-w-[1400px]
                    mx-auto

                    p-6
                    lg:p-8

                    font-sans
                "
            >

                <div
                    className="mb-8"
                >

                    <h2
                        className="
                            text-3xl
                            font-extrabold
                            text-slate-900
                            tracking-tight
                        "
                    >
                        Barcode Engine
                    </h2>

                </div>


                <div
                    className="
                        bg-rose-50
                        border-l-4
                        border-rose-500

                        text-rose-700

                        p-5

                        rounded-r-xl

                        shadow-sm

                        flex
                        items-start
                        gap-4
                    "
                >

                    <AlertTriangle
                        size={24}
                        className="
                            text-rose-600
                            shrink-0
                        "
                    />


                    <div>

                        <p
                            className="
                                font-bold
                                text-rose-900
                            "
                        >
                            System Alert
                        </p>


                        <p
                            className="
                                text-sm
                                mt-1
                            "
                        >
                            {
                                error ||
                                "Product not found."
                            }
                        </p>

                    </div>

                </div>

            </div>

        );

    }


    // =================================================
    // MAIN UI
    // =================================================

    return (

        <div
            className="
                barcode-print-page

                max-w-[1400px]
                mx-auto

                p-6
                lg:p-8

                font-sans

                text-slate-800

                min-h-screen

                bg-slate-50/50

                print:p-0
                print:m-0
                print:bg-white
                print:min-h-0
            "
        >

            {/* =================================================
                HEADER
            ================================================= */}

            <div
                className="
                    mb-8
                    print:hidden
                "
            >

                <h2
                    className="
                        text-3xl
                        font-extrabold
                        text-slate-900
                        tracking-tight
                    "
                >
                    Print Barcodes
                </h2>


                <p
                    className="
                        text-sm
                        text-slate-500
                        mt-1
                        font-medium
                    "
                >
                    Configure and generate
                    physical product labels
                </p>

            </div>


            {/* =================================================
                WORKSPACE
            ================================================= */}

            <div
                className="
                    grid
                    grid-cols-1
                    lg:grid-cols-12

                    gap-8

                    print:hidden
                "
            >

                {/* =================================================
                    LEFT PANEL
                ================================================= */}

                <div
                    className="
                        lg:col-span-4

                        flex
                        flex-col
                        gap-6
                    "
                >

                    <div
                        className="
                            bg-white

                            border
                            border-slate-200

                            rounded-2xl

                            shadow-sm

                            overflow-hidden

                            sticky
                            top-8
                        "
                    >

                        {/* HEADER */}

                        <div
                            className="
                                bg-slate-900

                                px-6
                                py-4

                                flex
                                items-center
                                gap-3
                            "
                        >

                            <Settings2
                                className="
                                    text-slate-300
                                "
                                size={20}
                            />


                            <h3
                                className="
                                    font-bold
                                    text-white
                                    uppercase
                                    tracking-wider
                                    text-sm
                                "
                            >
                                Print Configuration
                            </h3>

                        </div>


                        <div
                            className="
                                p-6
                                space-y-5
                            "
                        >

                            {/* PRODUCT NAME */}

                            <div>

                                <label
                                    className="
                                        text-[11px]
                                        font-bold
                                        uppercase
                                        tracking-wider
                                        text-slate-500
                                        mb-1.5
                                        block
                                    "
                                >
                                    Product Name
                                </label>


                                <input
                                    value={
                                        product.name ||
                                        ""
                                    }
                                    readOnly
                                    className="
                                        w-full

                                        bg-slate-50

                                        border
                                        border-slate-200

                                        rounded-xl

                                        px-4
                                        py-3

                                        text-sm
                                        font-bold

                                        text-slate-700

                                        outline-none

                                        cursor-not-allowed
                                    "
                                />

                            </div>


                            {/* BARCODE */}

                            <div>

                                <label
                                    className="
                                        text-[11px]
                                        font-bold
                                        uppercase
                                        tracking-wider
                                        text-slate-500
                                        mb-1.5
                                        block
                                    "
                                >
                                    Assigned Barcode
                                </label>


                                <div
                                    className="
                                        relative
                                    "
                                >

                                    <Tag
                                        size={16}
                                        className="
                                            absolute
                                            left-4
                                            top-1/2
                                            -translate-y-1/2
                                            text-slate-400
                                        "
                                    />


                                    <input
                                        value={
                                            product.barcode ||
                                            ""
                                        }
                                        readOnly
                                        className="
                                            w-full

                                            bg-slate-50

                                            border
                                            border-slate-200

                                            rounded-xl

                                            py-3
                                            pl-10
                                            pr-4

                                            text-sm

                                            font-mono
                                            font-bold

                                            text-slate-700

                                            outline-none

                                            cursor-not-allowed
                                        "
                                    />

                                </div>

                            </div>


                            {/* PRICE */}

                            <div>

                                <label
                                    className="
                                        text-[11px]
                                        font-bold
                                        uppercase
                                        tracking-wider
                                        text-slate-500
                                        mb-1.5
                                        block
                                    "
                                >
                                    Retail Price
                                </label>


                                <input
                                    value={
                                        `Rs. ${Number(
                                            product.retailPrice
                                        ).toLocaleString(
                                            "en-LK",
                                            {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            }
                                        )}`
                                    }
                                    readOnly
                                    className="
                                        w-full

                                        bg-slate-50

                                        border
                                        border-slate-200

                                        rounded-xl

                                        px-4
                                        py-3

                                        text-sm
                                        font-bold

                                        text-emerald-700

                                        outline-none

                                        cursor-not-allowed
                                    "
                                />

                            </div>


                            {/* QUANTITY */}

                            <div
                                className="
                                    pt-2

                                    border-t
                                    border-slate-100
                                "
                            >

                                <label
                                    className="
                                        text-[11px]
                                        font-bold
                                        uppercase
                                        tracking-wider
                                        text-slate-900
                                        mb-1.5
                                        block
                                    "
                                >
                                    Number of Labels
                                </label>


                                <input
                                    type="number"
                                    min="1"
                                    value={
                                        quantity
                                    }
                                    onChange={(e) => {

                                        const value =
                                            Number(
                                                e.target.value
                                            );

                                        setQuantity(
                                            value
                                        );

                                    }}
                                    className="
                                        w-full

                                        bg-white

                                        border
                                        border-slate-300

                                        rounded-xl

                                        px-4
                                        py-3

                                        text-base
                                        font-black

                                        focus:ring-2
                                        focus:ring-slate-900

                                        focus:border-transparent

                                        outline-none

                                        transition-all

                                        shadow-sm
                                    "
                                />

                            </div>


                            {/* =================================================
                                BARCODE SIZE
                            ================================================= */}

                            <div
                                className="
                                    pt-4

                                    border-t
                                    border-slate-100
                                "
                            >

                                <div
                                    className="
                                        flex
                                        items-center
                                        justify-between

                                        mb-3
                                    "
                                >

                                    <label
                                        className="
                                            text-[11px]
                                            font-bold
                                            uppercase
                                            tracking-wider
                                            text-slate-900
                                        "
                                    >
                                        Barcode Size
                                    </label>


                                    <span
                                        className="
                                            text-[10px]
                                            font-bold
                                            text-slate-400
                                            uppercase
                                        "
                                    >
                                        {
                                            BARCODE_SIZES[
                                                barcodeSize
                                                ].name
                                        }
                                    </span>

                                </div>


                                {/* SIZE BUTTONS */}

                                <div
                                    className="
                                        grid
                                        grid-cols-5
                                        gap-1.5
                                    "
                                >

                                    {Object.entries(
                                        BARCODE_SIZES
                                    ).map(
                                        ([
                                             key,
                                             size,
                                         ]) => {

                                            const active =
                                                barcodeSize ===
                                                key;


                                            return (

                                                <button
                                                    key={
                                                        key
                                                    }
                                                    type="button"
                                                    onClick={() =>
                                                        setBarcodeSize(
                                                            key
                                                        )
                                                    }
                                                    className={`
                                                        relative

                                                        h-11

                                                        rounded-lg

                                                        border

                                                        text-[10px]

                                                        font-bold

                                                        transition-all

                                                        ${
                                                        active
                                                            ? "bg-slate-900 text-white border-slate-900 shadow-md"
                                                            : "bg-white text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-900"
                                                    }
                                                    `}
                                                    title={
                                                        size.name
                                                    }
                                                >

                                                    {active && (

                                                        <Check
                                                            size={
                                                                11
                                                            }
                                                            className="
                                                                absolute
                                                                top-1
                                                                right-1
                                                            "
                                                        />

                                                    )}


                                                    <span
                                                        className="
                                                            block
                                                            text-[11px]
                                                        "
                                                    >
                                                        {
                                                            size.shortName
                                                        }
                                                    </span>


                                                    <span
                                                        className="
                                                            block
                                                            text-[8px]
                                                            opacity-70
                                                            mt-0.5
                                                        "
                                                    >
                                                        {
                                                            size.name
                                                        }
                                                    </span>

                                                </button>

                                            );

                                        }
                                    )}

                                </div>


                                {/* SIZE DESCRIPTION */}

                                <div
                                    className="
                                        mt-3

                                        rounded-lg

                                        bg-slate-50

                                        border
                                        border-slate-100

                                        px-3
                                        py-2

                                        text-[10px]

                                        text-slate-500

                                        leading-relaxed
                                    "
                                >

                                    <span
                                        className="
                                            font-bold
                                            text-slate-700
                                        "
                                    >
                                        {
                                            BARCODE_SIZES[
                                                barcodeSize
                                                ].name
                                        }
                                    </span>

                                    {" "}
                                    size:

                                    {" "}
                                    Width{" "}
                                    {
                                        BARCODE_SIZES[
                                            barcodeSize
                                            ].width
                                    }

                                    {" • "}

                                    Height{" "}
                                    {
                                        BARCODE_SIZES[
                                            barcodeSize
                                            ].height
                                    }

                                    {" • "}

                                    Text{" "}
                                    {
                                        BARCODE_SIZES[
                                            barcodeSize
                                            ].fontSize
                                    }

                                </div>

                            </div>


                            {/* =================================================
                                SINGLE PREVIEW
                            ================================================= */}

                            <div
                                className="
                                    pt-4
                                    pb-2
                                "
                            >

                                <label
                                    className="
                                        text-[10px]
                                        font-bold
                                        uppercase
                                        tracking-wider
                                        text-slate-400
                                        mb-2
                                        block
                                        text-center
                                    "
                                >
                                    Live Label Preview
                                </label>


                                <div
                                    className="
                                        max-w-[220px]
                                        mx-auto

                                        pointer-events-none

                                        drop-shadow-md
                                    "
                                >

                                    <BarcodeLabel
                                        product={
                                            product
                                        }
                                        barcodeSize={
                                            barcodeSize
                                        }
                                    />

                                </div>

                            </div>

                        </div>


                        {/* PRINT BUTTON */}

                        <div
                            className="
                                p-6

                                bg-slate-50

                                border-t
                                border-slate-200
                            "
                        >

                            <button
                                onClick={
                                    printBarcodes
                                }
                                className="
                                    w-full

                                    bg-indigo-600

                                    text-white

                                    rounded-xl

                                    py-3.5
                                    px-4

                                    text-sm
                                    font-bold

                                    shadow-md

                                    hover:bg-indigo-700

                                    focus:ring-4
                                    focus:ring-indigo-600/20

                                    transition-all

                                    active:scale-[0.98]

                                    flex
                                    items-center
                                    justify-center
                                    gap-2
                                "
                            >

                                <Printer
                                    size={18}
                                />


                                Print {quantity}{" "}

                                {
                                    quantity === 1
                                        ? "Label"
                                        : "Labels"
                                }

                            </button>

                        </div>

                    </div>

                </div>


                {/* =================================================
                    RIGHT - A4 PREVIEW
                ================================================= */}

                <div
                    className="
                        lg:col-span-8

                        flex
                        flex-col
                    "
                >

                    <div
                        className="
                            flex
                            items-center
                            justify-between

                            mb-4
                            px-2
                        "
                    >

                        <h3
                            className="
                                font-bold
                                text-slate-900

                                uppercase

                                tracking-wider

                                text-sm

                                flex
                                items-center
                                gap-2
                            "
                        >

                            <FileText
                                size={18}
                                className="
                                    text-slate-400
                                "
                            />

                            A4 Sheet Preview

                        </h3>


                        <span
                            className="
                                bg-slate-200

                                text-slate-600

                                text-xs

                                font-bold

                                px-3
                                py-1

                                rounded-full
                            "
                        >
                            {quantity} Labels
                            Generated
                        </span>

                    </div>


                    {/* A4 */}

                    <div
                        className="
                            flex-1

                            bg-slate-200

                            rounded-2xl

                            p-4
                            sm:p-8

                            overflow-auto

                            shadow-inner

                            flex
                            justify-center

                            border
                            border-slate-300
                        "
                    >

                        <div
                            className="
                                bg-white

                                shadow-2xl

                                w-[210mm]

                                min-h-[297mm]

                                p-6

                                shrink-0

                                border
                                border-slate-100

                                pointer-events-none
                            "
                        >

                            <div
                                className="
                                    grid

                                    grid-cols-4
                                    sm:grid-cols-5

                                    gap-3
                                "
                            >

                                {labels.map(
                                    (index) => (

                                        <BarcodeLabel
                                            key={
                                                index
                                            }
                                            product={
                                                product
                                            }
                                            barcodeSize={
                                                barcodeSize
                                            }
                                        />

                                    )
                                )}

                            </div>

                        </div>

                    </div>

                </div>

            </div>


            {/* =================================================
                ACTUAL PRINT AREA
            ================================================= */}

            <div
                className="
                    print-area

                    hidden

                    print:block

                    w-full

                    bg-white
                "
            >

                <div
                    className="
                        barcode-grid

                        grid

                        grid-cols-5

                        gap-x-2
                        gap-y-4

                        w-full
                    "
                >

                    {labels.map(
                        (index) => (

                            <BarcodeLabel
                                key={
                                    index
                                }
                                product={
                                    product
                                }
                                barcodeSize={
                                    barcodeSize
                                }
                            />

                        )
                    )}

                </div>

            </div>

        </div>

    );

}