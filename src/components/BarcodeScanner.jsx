import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

export default function BarcodeScanner({
                                           onScan,
                                           onClose,
                                       }) {
    const videoRef = useRef(null);
    const readerRef = useRef(null);

    // Prevent the same barcode from being
    // processed multiple times
    const scannedRef = useRef(false);

    const [error, setError] = useState("");
    const [starting, setStarting] = useState(true);


    // =====================================================
    // START CAMERA
    // =====================================================

    useEffect(() => {

        let mounted = true;

        const reader =
            new BrowserMultiFormatReader();

        readerRef.current = reader;

        const startScanner =
            async () => {

                try {

                    setError("");
                    setStarting(true);


                    // =================================================
                    // GET CAMERAS
                    // =================================================

                    const devices =
                        await BrowserMultiFormatReader
                            .listVideoInputDevices();


                    if (
                        !devices ||
                        devices.length === 0
                    ) {

                        if (mounted) {

                            setError(
                                "No camera found."
                            );

                            setStarting(false);
                        }

                        return;
                    }


                    // =================================================
                    // SELECT BACK CAMERA
                    // =================================================

                    const backCamera =
                        devices.find(
                            (device) => {

                                const label =
                                    device.label
                                        ?.toLowerCase() ||
                                    "";

                                return (
                                    label.includes(
                                        "back"
                                    ) ||
                                    label.includes(
                                        "rear"
                                    ) ||
                                    label.includes(
                                        "environment"
                                    )
                                );
                            }
                        ) ||
                        devices[
                        devices.length - 1
                            ];


                    console.log(
                        "Selected camera:",
                        backCamera
                    );


                    if (!mounted) {
                        return;
                    }


                    setStarting(false);


                    // =================================================
                    // START BARCODE SCANNER
                    // =================================================

                    await reader.decodeFromVideoDevice(

                        backCamera.deviceId,

                        videoRef.current,

                        (result, scanError) => {

                            // Ignore normal ZXing
                            // scanning errors

                            if (
                                scanError
                            ) {
                                return;
                            }


                            if (
                                !result
                            ) {
                                return;
                            }


                            // Prevent duplicate scanning

                            if (
                                scannedRef.current
                            ) {
                                return;
                            }


                            scannedRef.current =
                                true;


                            const barcode =
                                result.getText()
                                    ?.trim();


                            if (
                                !barcode
                            ) {

                                scannedRef.current =
                                    false;

                                return;
                            }


                            console.log(
                                "Barcode scanned:",
                                barcode
                            );


                            // Stop scanner

                            try {
                                reader.reset();
                            } catch (
                                resetError
                                ) {
                                console.error(
                                    "Scanner reset error:",
                                    resetError
                                );
                            }


                            // Send barcode to Billing.jsx

                            onScan(
                                barcode
                            );
                        }
                    );

                } catch (err) {

                    console.error(
                        "Barcode scanner error:",
                        err
                    );


                    if (mounted) {

                        setStarting(
                            false
                        );

                        setError(
                            "Unable to access camera. Please allow camera permission."
                        );
                    }
                }
            };


        startScanner();


        // =================================================
        // CLEANUP
        // =================================================

        return () => {

            mounted = false;


            try {

                reader.reset();

            } catch (error) {

                console.error(
                    "Scanner cleanup error:",
                    error
                );
            }

            readerRef.current =
                null;
        };

    }, [onScan]);


    // =====================================================
    // CLOSE SCANNER
    // =====================================================

    const handleClose = () => {

        try {

            if (
                readerRef.current
            ) {

                readerRef.current.reset();
            }

        } catch (error) {

            console.error(
                "Scanner close error:",
                error
            );
        }


        onClose();
    };


    // =====================================================
    // UI
    // =====================================================

    return (

        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">

            <div className="w-full max-w-lg">

                <div className="bg-white rounded-xl overflow-hidden shadow-2xl">


                    {/* =================================================
                        HEADER
                    ================================================= */}

                    <div className="p-4 flex items-center justify-between border-b">

                        <div>

                            <h2 className="font-semibold text-lg">
                                Scan Barcode
                            </h2>

                            <p className="text-xs text-gray-500 mt-1">
                                Point your camera at the product barcode
                            </p>

                        </div>


                        <button
                            type="button"
                            onClick={
                                handleClose
                            }
                            className="text-gray-500 hover:text-black px-3 py-2"
                        >
                            Close
                        </button>

                    </div>


                    {/* =================================================
                        CAMERA
                    ================================================= */}

                    <div className="bg-black relative">

                        <video
                            ref={videoRef}
                            className="w-full aspect-video object-cover"
                            autoPlay
                            muted
                            playsInline
                        />


                        {/* =================================================
                            SCAN AREA
                        ================================================= */}

                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">

                            <div className="w-72 h-32 border-2 border-white rounded-lg shadow-lg" />

                        </div>


                        {/* =================================================
                            SCANNING TEXT
                        ================================================= */}

                        {!error &&
                            !starting && (

                                <div className="absolute bottom-4 left-0 right-0 text-center">

                                    <span className="inline-block bg-black/70 text-white text-sm px-4 py-2 rounded-full">

                                        Scanning barcode...

                                    </span>

                                </div>

                            )}

                    </div>


                    {/* =================================================
                        STARTING
                    ================================================= */}

                    {starting &&
                        !error && (

                            <div className="p-4 text-center text-sm text-gray-500">

                                Starting camera...

                            </div>

                        )}


                    {/* =================================================
                        ERROR
                    ================================================= */}

                    {error && (

                        <div className="p-4">

                            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">

                                {error}

                            </div>

                            <p className="text-xs text-gray-500 mt-3">

                                Please make sure your browser has
                                permission to access the camera.

                            </p>

                        </div>

                    )}


                    {/* =================================================
                        FOOTER
                    ================================================= */}

                    <div className="p-4 border-t">

                        <button
                            type="button"
                            onClick={
                                handleClose
                            }
                            className="w-full border border-gray-300 rounded-lg py-2.5 font-medium hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}