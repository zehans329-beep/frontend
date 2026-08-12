import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import jsPDF from "jspdf";
import api from "../api/axios";

export default function Reports() {

    // =====================================================
    // DAILY
    // =====================================================

    const [daily, setDaily] = useState({

        grossSales: 0,
        returns: 0,
        netSales: 0,

        grossProfit: 0,
        returnedProfit: 0,
        netProfit: 0,

        salesCount: 0,
        returnsCount: 0,

        itemsSold: 0,
        itemsReturned: 0,

        // PAYMENT METHODS
        cash: 0,
        card: 0,
        credit: 0,
    });


    // =====================================================
    // MONTHLY
    // =====================================================

    const [monthly, setMonthly] = useState({

        grossSales: 0,
        returns: 0,
        netSales: 0,

        grossProfit: 0,
        returnedProfit: 0,
        netProfit: 0,

        salesCount: 0,
        returnsCount: 0,

        itemsSold: 0,
        itemsReturned: 0,

        // PAYMENT METHODS
        cash: 0,
        card: 0,
        credit: 0,
    });


    // =====================================================
    // LOADING
    // =====================================================

    const [loading, setLoading] =
        useState(true);


    // =====================================================
    // LOAD REPORTS
    // =====================================================

    useEffect(() => {

        loadReports();

    }, []);


    // =====================================================
// PRINT MONTHLY PDF REPORT
// =====================================================

    const printMonthlyReport = () => {

        const doc = new jsPDF();

        const currentDate =
            new Date().toLocaleDateString(
                "en-LK",
                {
                    timeZone: "Asia/Colombo",
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                }
            );

        const currentTime =
            new Date().toLocaleTimeString(
                "en-LK",
                {
                    timeZone: "Asia/Colombo",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                }
            );


        // =================================================
        // HEADER
        // =================================================

        doc.setFontSize(20);
        doc.setFont("helvetica", "bold");

        doc.text(
            "ZEEM POS",
            105,
            20,
            {
                align: "center",
            }
        );


        doc.setFontSize(15);

        doc.text(
            "Monthly Sales Report",
            105,
            30,
            {
                align: "center",
            }
        );


        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");

        doc.text(
            `Generated: ${currentDate} ${currentTime}`,
            105,
            38,
            {
                align: "center",
            }
        );


        // =================================================
        // LINE
        // =================================================

        doc.line(
            20,
            45,
            190,
            45
        );


        // =================================================
        // SALES SUMMARY
        // =================================================

        doc.setFontSize(13);
        doc.setFont("helvetica", "bold");

        doc.text(
            "Sales Summary",
            20,
            58
        );


        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");


        let y = 70;


        const addRow = (
            label,
            value,
            bold = false
        ) => {

            doc.setFont(
                "helvetica",
                bold
                    ? "bold"
                    : "normal"
            );


            doc.text(
                label,
                25,
                y
            );


            doc.text(
                `Rs. ${money(value)}`,
                185,
                y,
                {
                    align: "right",
                }
            );


            y += 10;
        };


        addRow(
            "Gross Sales",
            monthly.grossSales
        );


        addRow(
            "Returns",
            monthly.returns
        );


        y += 2;

        doc.line(
            25,
            y,
            185,
            y
        );

        y += 10;


        addRow(
            "Net Sales",
            monthly.netSales,
            true
        );


        y += 3;


        // =================================================
        // PROFIT
        // =================================================

        doc.setFontSize(13);
        doc.setFont(
            "helvetica",
            "bold"
        );

        doc.text(
            "Profit Summary",
            20,
            y
        );

        y += 12;


        doc.setFontSize(11);


        addRow(
            "Gross Profit",
            monthly.grossProfit
        );


        addRow(
            "Returned Profit",
            monthly.returnedProfit
        );


        y += 2;

        doc.line(
            25,
            y,
            185,
            y
        );

        y += 10;


        addRow(
            "Net Profit",
            monthly.netProfit,
            true
        );


        // =================================================
        // TRANSACTION SUMMARY
        // =================================================

        y += 8;


        doc.setFontSize(13);
        doc.setFont(
            "helvetica",
            "bold"
        );

        doc.text(
            "Transaction Summary",
            20,
            y
        );

        y += 12;


        doc.setFontSize(11);
        doc.setFont(
            "helvetica",
            "normal"
        );


        const addCountRow = (
            label,
            value
        ) => {

            doc.text(
                label,
                25,
                y
            );


            doc.text(
                String(value),
                185,
                y,
                {
                    align: "right",
                }
            );


            y += 10;
        };


        addCountRow(
            "Total Bills",
            monthly.salesCount
        );


        addCountRow(
            "Total Returns",
            monthly.returnsCount
        );


        addCountRow(
            "Items Sold",
            monthly.itemsSold
        );


        addCountRow(
            "Items Returned",
            monthly.itemsReturned
        );


        // =================================================
        // FINAL SUMMARY BOX
        // =================================================

        y += 10;


        doc.setFontSize(13);
        doc.setFont(
            "helvetica",
            "bold"
        );

        doc.text(
            "Monthly Summary",
            20,
            y
        );


        y += 12;


        doc.setFontSize(11);


        doc.text(
            "Net Sales",
            25,
            y
        );

        doc.text(
            `Rs. ${money(monthly.netSales)}`,
            185,
            y,
            {
                align: "right",
            }
        );


        y += 10;


        doc.text(
            "Net Profit",
            25,
            y
        );

        doc.text(
            `Rs. ${money(monthly.netProfit)}`,
            185,
            y,
            {
                align: "right",
            }
        );


        // =================================================
        // FOOTER
        // =================================================

        doc.line(
            20,
            270,
            190,
            270
        );


        doc.setFontSize(9);
        doc.setFont(
            "helvetica",
            "normal"
        );


        doc.text(
            "Generated by ZEEM POS",
            105,
            278,
            {
                align: "center",
            }
        );


        doc.text(
            "Seylora IT Solutions",
            105,
            284,
            {
                align: "center",
            }
        );


        // =================================================
        // SAVE PDF
        // =================================================

        const month =
            new Date().toLocaleString(
                "en-US",
                {
                    month: "long",
                }
            );

        const year =
            new Date().getFullYear();


        doc.save(
            `Zeem-Monthly-Report-${month}-${year}.pdf`
        );
    };

    const loadReports = async () => {

        try {

            setLoading(true);


            const [
                dailyResponse,
                monthlyResponse,
            ] = await Promise.all([

                api.get(
                    "/reports/daily"
                ),

                api.get(
                    "/reports/monthly"
                ),

            ]);


            console.log(
                "DAILY REPORT:",
                dailyResponse.data
            );


            console.log(
                "MONTHLY REPORT:",
                monthlyResponse.data
            );


            // =================================================
            // DAILY
            // =================================================

            setDaily({

                grossSales:
                    Number(
                        dailyResponse.data?.grossSales
                    ) || 0,

                returns:
                    Number(
                        dailyResponse.data?.returns
                    ) || 0,

                netSales:
                    Number(
                        dailyResponse.data?.netSales
                    ) || 0,


                grossProfit:
                    Number(
                        dailyResponse.data?.grossProfit
                    ) || 0,

                returnedProfit:
                    Number(
                        dailyResponse.data?.returnedProfit
                    ) || 0,

                netProfit:
                    Number(
                        dailyResponse.data?.netProfit
                    ) || 0,


                salesCount:
                    Number(
                        dailyResponse.data?.salesCount
                    ) || 0,

                returnsCount:
                    Number(
                        dailyResponse.data?.returnsCount
                    ) || 0,


                itemsSold:
                    Number(
                        dailyResponse.data?.itemsSold
                    ) || 0,

                itemsReturned:
                    Number(
                        dailyResponse.data?.itemsReturned
                    ) || 0,


                // =================================================
                // PAYMENT METHODS
                // =================================================

                cash:
                    Number(
                        dailyResponse.data?.cash
                    ) || 0,

                card:
                    Number(
                        dailyResponse.data?.card
                    ) || 0,

                credit:
                    Number(
                        dailyResponse.data?.credit
                    ) || 0,
            });


            // =================================================
            // MONTHLY
            // =================================================

            setMonthly({

                grossSales:
                    Number(
                        monthlyResponse.data?.grossSales
                    ) || 0,

                returns:
                    Number(
                        monthlyResponse.data?.returns
                    ) || 0,

                netSales:
                    Number(
                        monthlyResponse.data?.netSales
                    ) || 0,


                grossProfit:
                    Number(
                        monthlyResponse.data?.grossProfit
                    ) || 0,

                returnedProfit:
                    Number(
                        monthlyResponse.data?.returnedProfit
                    ) || 0,

                netProfit:
                    Number(
                        monthlyResponse.data?.netProfit
                    ) || 0,


                salesCount:
                    Number(
                        monthlyResponse.data?.salesCount
                    ) || 0,

                returnsCount:
                    Number(
                        monthlyResponse.data?.returnsCount
                    ) || 0,


                itemsSold:
                    Number(
                        monthlyResponse.data?.itemsSold
                    ) || 0,

                itemsReturned:
                    Number(
                        monthlyResponse.data?.itemsReturned
                    ) || 0,


                // =================================================
                // PAYMENT METHODS
                // =================================================

                cash:
                    Number(
                        monthlyResponse.data?.cash
                    ) || 0,

                card:
                    Number(
                        monthlyResponse.data?.card
                    ) || 0,

                credit:
                    Number(
                        monthlyResponse.data?.credit
                    ) || 0,
            });


        } catch (error) {

            console.error(
                "REPORT LOAD ERROR:",
                error
            );

        } finally {

            setLoading(false);

        }
    };


    // =====================================================
    // FORMAT MONEY
    // =====================================================

    const money = (value) => {

        return Number(
            value || 0
        ).toLocaleString(
            "en-LK"
        );

    };


    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {

        return (

            <div className="max-w-7xl mx-auto">

                <div className="mb-6">

                    <h2 className="text-2xl font-bold">
                        Reports
                    </h2>

                    <p className="text-gray-500">
                        Sales, profit and payment reports
                    </p>

                </div>


                <div className="bg-white border rounded-xl p-10 text-center text-gray-500">

                    Loading reports...

                </div>

            </div>

        );
    }


    // =====================================================
    // UI
    // =====================================================

    return (

        <div className="max-w-7xl mx-auto">

            {/* =================================================
                HEADER
            ================================================= */}

            <div className="mb-6">

                <h2 className="text-2xl font-bold">
                    Reports
                </h2>

                <p className="text-gray-500">
                    Sales, profit and payment reports
                </p>

            </div>


            {/* =================================================
                DAILY + MONTHLY
            ================================================= */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">


                {/* =================================================
                    TODAY
                ================================================= */}

                <div className="bg-white border rounded-xl p-5">

                    <h3 className="font-semibold text-lg mb-5">
                        Today's Report
                    </h3>


                    <div className="space-y-4">


                        {/* Gross Sales */}

                        <div className="flex justify-between">

                            <span className="text-gray-600">
                                Gross Sales
                            </span>

                            <strong>
                                Rs.{" "}
                                {money(
                                    daily.grossSales
                                )}
                            </strong>

                        </div>


                        {/* Returns */}

                        <div className="flex justify-between">

                            <span className="text-gray-600">
                                Returns
                            </span>

                            <strong className="text-red-600">

                                - Rs.{" "}

                                {money(
                                    daily.returns
                                )}

                            </strong>

                        </div>


                        {/* Net Sales */}

                        <div className="border-t pt-4 flex justify-between">

                            <span className="font-semibold">
                                Net Sales
                            </span>

                            <strong className="text-lg">

                                Rs.{" "}

                                {money(
                                    daily.netSales
                                )}

                            </strong>

                        </div>


                        {/* =================================================
                            PAYMENT BREAKDOWN
                        ================================================= */}

                        <div className="border-t pt-4">

                            <h4 className="font-semibold mb-3">
                                Payment Breakdown
                            </h4>


                            <div className="space-y-3">


                                {/* Cash */}

                                <div className="flex justify-between">

                                    <span className="text-gray-600">
                                        Cash
                                    </span>

                                    <strong>
                                        Rs.{" "}
                                        {money(
                                            daily.cash
                                        )}
                                    </strong>

                                </div>


                                {/* Card */}

                                <div className="flex justify-between">

                                    <span className="text-gray-600">
                                        Card
                                    </span>

                                    <strong>
                                        Rs.{" "}
                                        {money(
                                            daily.card
                                        )}
                                    </strong>

                                </div>


                                {/* Credit */}

                                <div className="flex justify-between">

                                    <span className="text-gray-600">
                                        Credit
                                    </span>

                                    <strong>
                                        Rs.{" "}
                                        {money(
                                            daily.credit
                                        )}
                                    </strong>

                                </div>

                            </div>

                        </div>


                        {/* Gross Profit */}

                        <div className="flex justify-between">

                            <span className="text-gray-600">
                                Gross Profit
                            </span>

                            <strong>

                                Rs.{" "}

                                {money(
                                    daily.grossProfit
                                )}

                            </strong>

                        </div>


                        {/* Returned Profit */}

                        <div className="flex justify-between">

                            <span className="text-gray-600">
                                Returned Profit
                            </span>

                            <strong className="text-red-600">

                                - Rs.{" "}

                                {money(
                                    daily.returnedProfit
                                )}

                            </strong>

                        </div>


                        {/* Net Profit */}

                        <div className="border-t pt-4 flex justify-between">

                            <span className="font-semibold">
                                Net Profit
                            </span>

                            <strong className="text-lg">

                                Rs.{" "}

                                {money(
                                    daily.netProfit
                                )}

                            </strong>

                        </div>


                        {/* Counts */}

                        <div className="border-t pt-4 grid grid-cols-2 gap-4">


                            <div>

                                <p className="text-sm text-gray-500">
                                    Bills
                                </p>

                                <p className="font-semibold">
                                    {daily.salesCount}
                                </p>

                            </div>


                            <div>

                                <p className="text-sm text-gray-500">
                                    Returns
                                </p>

                                <p className="font-semibold">
                                    {daily.returnsCount}
                                </p>

                            </div>


                            <div>

                                <p className="text-sm text-gray-500">
                                    Items Sold
                                </p>

                                <p className="font-semibold">
                                    {daily.itemsSold}
                                </p>

                            </div>


                            <div>

                                <p className="text-sm text-gray-500">
                                    Items Returned
                                </p>

                                <p className="font-semibold">
                                    {daily.itemsReturned}
                                </p>

                            </div>

                        </div>

                    </div>

                </div>


                {/* =================================================
                    MONTHLY
                ================================================= */}

                <div className="bg-white border rounded-xl p-5">

                    <div className="flex items-center justify-between mb-5">

                        <h3 className="font-semibold text-lg">
                            Monthly Report
                        </h3>

                        <button
                            type="button"
                            onClick={printMonthlyReport}
                            className="flex items-center gap-2 bg-black text-white px-3 py-2 rounded-lg text-sm hover:bg-gray-800"
                        >
                            <Printer size={16} />

                            Print / PDF
                        </button>

                    </div>


                    <div className="space-y-4">


                        {/* Gross Sales */}

                        <div className="flex justify-between">

                            <span className="text-gray-600">
                                Gross Sales
                            </span>

                            <strong>

                                Rs.{" "}

                                {money(
                                    monthly.grossSales
                                )}

                            </strong>

                        </div>


                        {/* Returns */}

                        <div className="flex justify-between">

                            <span className="text-gray-600">
                                Returns
                            </span>

                            <strong className="text-red-600">

                                - Rs.{" "}

                                {money(
                                    monthly.returns
                                )}

                            </strong>

                        </div>


                        {/* Net Sales */}

                        <div className="border-t pt-4 flex justify-between">

                            <span className="font-semibold">
                                Net Sales
                            </span>

                            <strong className="text-lg">

                                Rs.{" "}

                                {money(
                                    monthly.netSales
                                )}

                            </strong>

                        </div>


                        {/* =================================================
                            PAYMENT BREAKDOWN
                        ================================================= */}

                        <div className="border-t pt-4">

                            <h4 className="font-semibold mb-3">
                                Payment Breakdown
                            </h4>


                            <div className="space-y-3">


                                {/* Cash */}

                                <div className="flex justify-between">

                                    <span className="text-gray-600">
                                        Cash
                                    </span>

                                    <strong>
                                        Rs.{" "}
                                        {money(
                                            monthly.cash
                                        )}
                                    </strong>

                                </div>


                                {/* Card */}

                                <div className="flex justify-between">

                                    <span className="text-gray-600">
                                        Card
                                    </span>

                                    <strong>
                                        Rs.{" "}
                                        {money(
                                            monthly.card
                                        )}
                                    </strong>

                                </div>


                                {/* Credit */}

                                <div className="flex justify-between">

                                    <span className="text-gray-600">
                                        Credit
                                    </span>

                                    <strong>
                                        Rs.{" "}
                                        {money(
                                            monthly.credit
                                        )}
                                    </strong>

                                </div>

                            </div>

                        </div>


                        {/* Gross Profit */}

                        <div className="flex justify-between">

                            <span className="text-gray-600">
                                Gross Profit
                            </span>

                            <strong>

                                Rs.{" "}

                                {money(
                                    monthly.grossProfit
                                )}

                            </strong>

                        </div>


                        {/* Returned Profit */}

                        <div className="flex justify-between">

                            <span className="text-gray-600">
                                Returned Profit
                            </span>

                            <strong className="text-red-600">

                                - Rs.{" "}

                                {money(
                                    monthly.returnedProfit
                                )}

                            </strong>

                        </div>


                        {/* Net Profit */}

                        <div className="border-t pt-4 flex justify-between">

                            <span className="font-semibold">
                                Net Profit
                            </span>

                            <strong className="text-lg">

                                Rs.{" "}

                                {money(
                                    monthly.netProfit
                                )}

                            </strong>

                        </div>


                        {/* Counts */}

                        <div className="border-t pt-4 grid grid-cols-2 gap-4">


                            <div>

                                <p className="text-sm text-gray-500">
                                    Bills
                                </p>

                                <p className="font-semibold">
                                    {monthly.salesCount}
                                </p>

                            </div>


                            <div>

                                <p className="text-sm text-gray-500">
                                    Returns
                                </p>

                                <p className="font-semibold">
                                    {monthly.returnsCount}
                                </p>

                            </div>


                            <div>

                                <p className="text-sm text-gray-500">
                                    Items Sold
                                </p>

                                <p className="font-semibold">
                                    {monthly.itemsSold}
                                </p>

                            </div>


                            <div>

                                <p className="text-sm text-gray-500">
                                    Items Returned
                                </p>

                                <p className="font-semibold">
                                    {monthly.itemsReturned}
                                </p>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );
}