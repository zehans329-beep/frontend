import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import JsBarcode from "jsbarcode";

import api from "../api/axios";


// =====================================================
// BARCODE LABEL
// =====================================================

function BarcodeLabel({ product }) {
    const barcodeRef = useRef(null);

    useEffect(() => {
        if (
            !barcodeRef.current ||
            !product?.barcode
        ) {
            return;
        }

        try {
            // Clear previous barcode
            barcodeRef.current.innerHTML = "";

            JsBarcode(
                barcodeRef.current,
                String(product.barcode),
                {
                    format: "CODE128",

                    width: 1.6,

                    height: 38,

                    displayValue: true,

                    fontSize: 10,

                    fontOptions: "bold",

                    textMargin: 2,

                    margin: 0,

                    background: "#ffffff",

                    lineColor: "#000000",
                }
            );
        } catch (error) {
            console.error(
                "Barcode generation error:",
                error
            );
        }
    }, [product]);


    return (
        <div className="barcode-label">

            {/* Product Name */}

            <div className="label-name">
                {product.name}
            </div>


            {/* Barcode */}

            <svg
                ref={barcodeRef}
                className="barcode-svg"
            />


            {/* Price */}

            <div className="label-price">
                Rs.{" "}
                {Number(
                    product.retailPrice
                ).toLocaleString()}
            </div>

        </div>
    );
}


// =====================================================
// MAIN COMPONENT
// =====================================================

export default function BarcodePrint() {

    const [searchParams] =
        useSearchParams();

    const [product, setProduct] =
        useState(null);

    const [quantity, setQuantity] =
        useState(10);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    // =================================================
    // GET BARCODE FROM URL
    // =================================================

    const barcode =
        searchParams.get("barcode");


    // =================================================
    // LOAD PRODUCT
    // =================================================

    useEffect(() => {

        const loadProduct = async () => {

            if (!barcode) {

                setError(
                    "No barcode selected."
                );

                setLoading(false);

                return;
            }


            try {

                setLoading(true);

                setError("");


                const response =
                    await api.get(
                        `/products/barcode/${encodeURIComponent(
                            barcode
                        )}`
                    );


                if (
                    !response.data
                ) {

                    setError(
                        "Product not found."
                    );

                    setProduct(null);

                    return;
                }


                setProduct(
                    response.data
                );

            } catch (error) {

                console.error(
                    "Product loading error:",
                    error
                );


                setProduct(null);


                setError(
                    error.response?.data
                        ?.message ||
                    "Unable to load product."
                );

            } finally {

                setLoading(false);

            }
        };


        loadProduct();

    }, [barcode]);


    // =================================================
    // PRINT
    // =================================================

    const printBarcodes = () => {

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


        window.print();
    };


    // =================================================
    // LABELS
    // =================================================

    const labels = Array.from(
        {
            length:
                Number(quantity) || 0,
        },
        (_, index) => index
    );


    // =================================================
    // LOADING
    // =================================================

    if (loading) {

        return (
            <div className="max-w-7xl mx-auto">

                <h2 className="text-2xl font-bold mb-2">
                    Print Barcodes
                </h2>

                <p className="text-gray-500">
                    Loading product...
                </p>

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
            <div className="max-w-7xl mx-auto">

                <h2 className="text-2xl font-bold mb-2">
                    Print Barcodes
                </h2>

                <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4">
                    {error ||
                        "Product not found."}
                </div>

            </div>
        );
    }


    // =================================================
    // PAGE
    // =================================================

    return (
        <div className="barcode-print-page">

            {/* =================================================
                CONTROLS
            ================================================= */}

            <div className="print-controls">

                <div className="mb-6">

                    <h2 className="text-2xl font-bold">
                        Print Barcodes
                    </h2>

                    <p className="text-gray-500">
                        Print product barcode labels
                    </p>

                </div>


                <div className="bg-white border rounded-xl p-5 max-w-xl">

                    {/* Product */}

                    <div className="mb-4">

                        <label>
                            Product Name
                        </label>

                        <input
                            value={
                                product.name
                            }
                            readOnly
                        />

                    </div>


                    {/* Barcode */}

                    <div className="mb-4">

                        <label>
                            Barcode
                        </label>

                        <input
                            value={
                                product.barcode ||
                                ""
                            }
                            readOnly
                        />

                    </div>


                    {/* Price */}

                    <div className="mb-4">

                        <label>
                            Retail Price
                        </label>

                        <input
                            value={`Rs. ${Number(
                                product.retailPrice
                            ).toLocaleString()}`}
                            readOnly
                        />

                    </div>


                    {/* Quantity */}

                    <div className="mb-5">

                        <label>
                            Number of Labels
                        </label>

                        <input
                            type="number"
                            min="1"
                            value={
                                quantity
                            }
                            onChange={(e) =>
                                setQuantity(
                                    Number(
                                        e.target.value
                                    )
                                )
                            }
                        />

                    </div>


                    {/* Preview */}

                    <div className="single-label-preview">

                        <BarcodeLabel
                            product={
                                product
                            }
                        />

                    </div>


                    {/* Print */}

                    <button
                        onClick={
                            printBarcodes
                        }
                        className="print-button"
                    >
                        Print{" "}
                        {quantity}{" "}
                        Barcodes
                    </button>

                </div>

            </div>


            {/* =================================================
                A4 PREVIEW
            ================================================= */}

            <div className="a4-preview-container">

                <div className="preview-title">
                    Print Preview
                </div>


                <div className="a4-page">

                    <div className="barcode-grid">

                        {labels.map(
                            (index) => (

                                <BarcodeLabel
                                    key={index}
                                    product={
                                        product
                                    }
                                />

                            )
                        )}

                    </div>

                </div>

            </div>


            {/* =================================================
                PRINT AREA
            ================================================= */}

            <div className="print-area">

                <div className="barcode-grid">

                    {labels.map(
                        (index) => (

                            <BarcodeLabel
                                key={index}
                                product={
                                    product
                                }
                            />

                        )
                    )}

                </div>

            </div>

        </div>
    );
}