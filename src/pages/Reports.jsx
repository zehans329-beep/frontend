import { useEffect, useState } from "react";
import {
    CalendarDays,
    Printer,
} from "lucide-react";
import jsPDF from "jspdf";
import api from "../api/axios";


// =====================================================
// SRI LANKA TODAY
// =====================================================

const getSriLankaToday = () => {

    const parts = new Intl.DateTimeFormat(
        "en-CA",
        {
            timeZone: "Asia/Colombo",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }
    ).formatToParts(new Date());

    const year =
        parts.find(
            (part) => part.type === "year"
        )?.value;

    const month =
        parts.find(
            (part) => part.type === "month"
        )?.value;

    const day =
        parts.find(
            (part) => part.type === "day"
        )?.value;

    return `${year}-${month}-${day}`;
};


export default function Reports() {

    // =====================================================
    // SELECTED DATE
    // =====================================================

    const [selectedDate, setSelectedDate] =
        useState(getSriLankaToday());


    // =====================================================
    // SELECTED MONTH & YEAR
    // =====================================================

    const currentDate = new Date();

    const [selectedMonth, setSelectedMonth] =
        useState(currentDate.getMonth() + 1);

    const [selectedYear, setSelectedYear] =
        useState(currentDate.getFullYear());


    // =====================================================
    // MONTHS
    // =====================================================

    const months = [
        { value: 1, label: "January" },
        { value: 2, label: "February" },
        { value: 3, label: "March" },
        { value: 4, label: "April" },
        { value: 5, label: "May" },
        { value: 6, label: "June" },
        { value: 7, label: "July" },
        { value: 8, label: "August" },
        { value: 9, label: "September" },
        { value: 10, label: "October" },
        { value: 11, label: "November" },
        { value: 12, label: "December" },
    ];


    // =====================================================
    // YEARS
    // =====================================================

    const years = [];

    for (
        let year = currentDate.getFullYear();
        year >= 2020;
        year--
    ) {
        years.push(year);
    }


    // =====================================================
    // DAILY REPORT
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

        cash: 0,
        card: 0,
        credit: 0,
    });


    // =====================================================
    // MONTHLY REPORT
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

    const loadReports = async () => {

        try {

            setLoading(true);

            const [
                dailyResponse,
                monthlyResponse,
            ] = await Promise.all([

                // Selected date
                api.get(
                    `/reports/daily?date=${selectedDate}`
                ),

                // Selected monthly report
                api.get(
                    `/reports/monthly?year=${selectedYear}&month=${selectedMonth}`
                ),

            ]);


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
    // LOAD WHEN DATE / MONTH / YEAR CHANGES
    // =====================================================

    useEffect(() => {

        loadReports();

    }, [
        selectedDate,
        selectedMonth,
        selectedYear,
    ]);


    // =====================================================
    // FORMAT MONEY
    // =====================================================

    const money = (value) => {

        return Number(
            value || 0
        ).toLocaleString(
            "en-LK",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        );

    };


    // =====================================================
    // PRINT MONTHLY REPORT
    // =====================================================

    const printMonthlyReport = () => {

        const doc = new jsPDF();


        // =================================================
        // HEADER
        // =================================================

        doc.setFont(
            "helvetica",
            "bold"
        );

        doc.setFontSize(20);

        doc.text(
            "SEYLORA POS",
            105,
            20,
            {
                align: "center",
            }
        );


        doc.setFontSize(11);

        doc.setFont(
            "helvetica",
            "normal"
        );

        doc.text(
            "Monthly Business Report",
            105,
            28,
            {
                align: "center",
            }
        );


        doc.text(
            "Seylora IT Solutions",
            105,
            35,
            {
                align: "center",
            }
        );


        // =================================================
        // REPORT PERIOD - SELECTED MONTH & YEAR
        // =================================================

        const monthStr =
            months.find(
                (month) =>
                    month.value === selectedMonth
            )?.label || "";

        const year =
            selectedYear;


        let y = 48;


        doc.setFontSize(13);

        doc.setFont(
            "helvetica",
            "bold"
        );

        doc.text(
            `${monthStr} ${year}`,
            20,
            y
        );


        y += 14;


        // =================================================
        // FINANCIAL SUMMARY
        // =================================================

        doc.setFontSize(13);

        doc.setFont(
            "helvetica",
            "bold"
        );

        doc.text(
            "Financial Summary",
            20,
            y
        );


        y += 12;


        doc.setFontSize(11);

        doc.setFont(
            "helvetica",
            "normal"
        );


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


        y += 4;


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
        // PAYMENT SUMMARY
        // =================================================

        y += 10;


        doc.setFontSize(13);

        doc.setFont(
            "helvetica",
            "bold"
        );

        doc.text(
            "Payment Summary",
            20,
            y
        );


        y += 12;


        doc.setFontSize(11);

        doc.setFont(
            "helvetica",
            "normal"
        );


        addRow(
            "Cash",
            monthly.cash
        );

        addRow(
            "Card",
            monthly.card
        );

        addRow(
            "Credit",
            monthly.credit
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
        // FINAL SUMMARY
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
            "Generated by Seylora POS",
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
        // SAVE
        // =================================================

        doc.save(
            `Seylora-Monthly-Report-${monthStr}-${year}.pdf`
        );

    };


    // =====================================================
    // LOADING UI
    // =====================================================

    if (loading) {

        return (

            <div className="
                max-w-7xl
                mx-auto
                p-6
                lg:p-8
                font-sans
            ">

                <div className="mb-8">

                    <h2 className="
                        text-3xl
                        font-extrabold
                        text-slate-900
                        tracking-tight
                    ">
                        Business Reports
                    </h2>

                    <p className="
                        text-sm
                        text-slate-500
                        mt-1
                        font-medium
                    ">
                        Comprehensive sales, profit,
                        and payment analytics
                    </p>

                </div>


                <div className="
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
                ">

                    <span className="
                        w-8
                        h-8
                        border-4
                        border-slate-200
                        border-t-slate-900
                        rounded-full
                        animate-spin
                        mb-4
                    " />

                    <p className="
                        font-bold
                        text-slate-700
                    ">
                        Aggregating Data...
                    </p>

                    <p className="text-sm mt-1">
                        Generating financial reports.
                    </p>

                </div>

            </div>

        );

    }


    // =====================================================
    // MAIN UI
    // =====================================================

    return (

        <div className="
            max-w-7xl
            mx-auto
            p-6
            lg:p-8
            font-sans
            text-slate-800
        ">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="
                flex
                flex-col
                sm:flex-row
                sm:items-end
                justify-between
                gap-4
                mb-8
            ">

                <div>

                    <h2 className="
                        text-3xl
                        font-extrabold
                        text-slate-900
                        tracking-tight
                    ">
                        Business Reports
                    </h2>

                    <p className="
                        text-sm
                        text-slate-500
                        mt-1
                        font-medium
                    ">
                        Comprehensive sales, profit,
                        and payment analytics
                    </p>

                </div>


                <button
                    type="button"
                    onClick={printMonthlyReport}
                    className="
                        inline-flex
                        items-center
                        justify-center
                        gap-2
                        px-5
                        py-2.5
                        bg-slate-900
                        text-white
                        text-sm
                        font-bold
                        rounded-xl
                        shadow-sm
                        hover:bg-slate-800
                        focus:outline-none
                        focus:ring-4
                        focus:ring-slate-900/20
                        transition-all
                        active:scale-[0.98]
                    "
                >

                    <Printer size={16} />

                    Export Monthly PDF

                </button>

            </div>


            {/* =================================================
                DATE PICKER
            ================================================= */}

            <div className="
                mb-6
                flex
                flex-wrap
                items-center
                gap-3
            ">

                <label className="
                    text-sm
                    font-semibold
                    text-slate-600
                ">
                    Date
                </label>


                <div className="
                    relative
                    flex
                    items-center
                ">

                    <CalendarDays
                        size={17}
                        className="
                            absolute
                            left-3
                            text-slate-400
                            pointer-events-none
                        "
                    />

                    <input
                        type="date"
                        value={selectedDate}
                        max={getSriLankaToday()}
                        onChange={(e) =>
                            setSelectedDate(
                                e.target.value
                            )
                        }
                        className="
                            border
                            border-slate-200
                            bg-white
                            rounded-xl
                            pl-10
                            pr-3
                            py-2.5
                            text-sm
                            font-medium
                            text-slate-700
                            outline-none
                            focus:ring-2
                            focus:ring-indigo-500
                            focus:border-indigo-500
                            shadow-sm
                        "
                    />

                </div>


                <button
                    type="button"
                    onClick={() =>
                        setSelectedDate(
                            getSriLankaToday()
                        )
                    }
                    className="
                        px-4
                        py-2.5
                        rounded-xl
                        border
                        border-slate-200
                        bg-white
                        text-sm
                        font-semibold
                        text-slate-700
                        hover:bg-slate-50
                        transition
                    "
                >
                    Today
                </button>

            </div>


            {/* =================================================
                REPORTS GRID
            ================================================= */}

            <div className="
                grid
                grid-cols-1
                lg:grid-cols-2
                gap-8
                items-start
            ">


                {/* =================================================
                    DAILY REPORT
                ================================================= */}

                <div className="
                    bg-white
                    border
                    border-slate-200
                    rounded-2xl
                    shadow-sm
                    overflow-hidden
                    flex
                    flex-col
                    h-full
                    animate-in
                    fade-in
                    slide-in-from-bottom-4
                    duration-500
                ">


                    {/* HEADER */}

                    <div className="
                        bg-slate-50
                        px-6
                        py-4
                        border-b
                        border-slate-200
                        flex
                        items-center
                        gap-3
                    ">

                        <CalendarDays
                            className="text-indigo-600"
                            size={22}
                        />

                        <h3 className="
                            font-bold
                            text-slate-900
                            uppercase
                            tracking-wider
                            text-sm
                        ">

                            {selectedDate ===
                            getSriLankaToday()
                                ? "Today's Performance"
                                : "Daily Performance"}

                        </h3>

                    </div>


                    <div className="
                        p-6
                        flex-1
                        flex
                        flex-col
                        gap-8
                    ">

                        <div className="space-y-3">

                            <div className="
                                flex
                                justify-between
                            ">

                                <span className="text-gray-600">
                                    Gross Sales
                                </span>

                                <strong>
                                    Rs.{" "}
                                    {money(daily.grossSales)}
                                </strong>

                            </div>


                            <div className="
                                flex
                                justify-between
                            ">

                                <span className="text-gray-600">
                                    Returns
                                </span>

                                <strong className="text-red-600">
                                    - Rs.{" "}
                                    {money(daily.returns)}
                                </strong>

                            </div>


                            <div className="
                                border-t
                                pt-4
                                flex
                                justify-between
                            ">

                                <span className="font-semibold">
                                    Net Sales
                                </span>

                                <strong className="text-lg">
                                    Rs.{" "}
                                    {money(daily.netSales)}
                                </strong>

                            </div>

                        </div>


                        {/* PAYMENT */}

                        <div>

                            <h4 className="
                                text-xs
                                font-bold
                                uppercase
                                tracking-wider
                                text-slate-400
                                mb-4
                            ">
                                Payment Breakdown
                            </h4>


                            <div className="space-y-3">

                                <div className="flex justify-between">

                                    <span className="text-gray-600">
                                        Cash
                                    </span>

                                    <strong>
                                        Rs.{" "}
                                        {money(daily.cash)}
                                    </strong>

                                </div>


                                <div className="flex justify-between">

                                    <span className="text-gray-600">
                                        Card
                                    </span>

                                    <strong>
                                        Rs.{" "}
                                        {money(daily.card)}
                                    </strong>

                                </div>


                                <div className="flex justify-between">

                                    <span className="text-gray-600">
                                        Credit
                                    </span>

                                    <strong>
                                        Rs.{" "}
                                        {money(daily.credit)}
                                    </strong>

                                </div>

                            </div>

                        </div>


                        {/* PROFIT */}

                        <div className="space-y-3">

                            <div className="flex justify-between">

                                <span className="text-gray-600">
                                    Gross Profit
                                </span>

                                <strong>
                                    Rs.{" "}
                                    {money(daily.grossProfit)}
                                </strong>

                            </div>


                            <div className="flex justify-between">

                                <span className="text-gray-600">
                                    Returned Profit
                                </span>

                                <strong className="text-red-600">
                                    - Rs.{" "}
                                    {money(daily.returnedProfit)}
                                </strong>

                            </div>


                            <div className="
                                border-t
                                pt-4
                                flex
                                justify-between
                            ">

                                <span className="font-semibold">
                                    Net Profit
                                </span>

                                <strong className="text-lg">
                                    Rs.{" "}
                                    {money(daily.netProfit)}
                                </strong>

                            </div>

                        </div>


                        {/* COUNTS */}

                        <div className="
                            border-t
                            pt-4
                            grid
                            grid-cols-2
                            gap-4
                        ">

                            <div>

                                <p className="
                                    text-sm
                                    text-gray-500
                                ">
                                    Bills
                                </p>

                                <p className="font-semibold">
                                    {daily.salesCount}
                                </p>

                            </div>


                            <div>

                                <p className="
                                    text-sm
                                    text-gray-500
                                ">
                                    Returns
                                </p>

                                <p className="font-semibold">
                                    {daily.returnsCount}
                                </p>

                            </div>


                            <div>

                                <p className="
                                    text-sm
                                    text-gray-500
                                ">
                                    Items Sold
                                </p>

                                <p className="font-semibold">
                                    {daily.itemsSold}
                                </p>

                            </div>


                            <div>

                                <p className="
                                    text-sm
                                    text-gray-500
                                ">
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
                    MONTHLY REPORT
                ================================================= */}

                <div className="
                    bg-white
                    border
                    border-slate-200
                    rounded-2xl
                    shadow-sm
                    overflow-hidden
                    flex
                    flex-col
                    h-full
                    animate-in
                    fade-in
                    slide-in-from-bottom-4
                    duration-500
                ">


                    {/* HEADER */}

                    <div className="
                        bg-slate-50
                        px-6
                        py-4
                        border-b
                        border-slate-200
                        flex
                        items-center
                        justify-between
                    ">

                        <div className="
                            flex
                            items-center
                            gap-3
                        ">

                            <CalendarDays
                                className="text-indigo-600"
                                size={22}
                            />

                            <h3 className="
                                font-bold
                                text-slate-900
                                uppercase
                                tracking-wider
                                text-sm
                            ">
                                Monthly Report
                            </h3>

                        </div>


                        <button
                            type="button"
                            onClick={printMonthlyReport}
                            className="
                                flex
                                items-center
                                gap-2
                                bg-black
                                text-white
                                px-3
                                py-2
                                rounded-lg
                                text-sm
                                hover:bg-gray-800
                            "
                        >

                            <Printer size={16} />

                            PDF

                        </button>

                    </div>


                    {/* =================================================
                        MONTH & YEAR SELECTORS
                    ================================================= */}

                    <div className="
                        px-6
                        py-4
                        border-b
                        border-slate-200
                        flex
                        flex-col
                        sm:flex-row
                        gap-3
                    ">

                        {/* MONTH */}

                        <div className="flex-1">

                            <label className="
                                block
                                text-xs
                                font-bold
                                uppercase
                                tracking-wider
                                text-slate-400
                                mb-2
                            ">
                                Month
                            </label>

                            <select
                                value={selectedMonth}
                                onChange={(e) =>
                                    setSelectedMonth(
                                        Number(e.target.value)
                                    )
                                }
                                className="
                                    w-full
                                    border
                                    border-slate-200
                                    bg-white
                                    rounded-xl
                                    px-3
                                    py-2.5
                                    text-sm
                                    font-medium
                                    text-slate-700
                                    outline-none
                                    focus:ring-2
                                    focus:ring-indigo-500
                                    focus:border-indigo-500
                                    shadow-sm
                                "
                            >

                                {months.map((month) => (

                                    <option
                                        key={month.value}
                                        value={month.value}
                                    >
                                        {month.label}
                                    </option>

                                ))}

                            </select>

                        </div>


                        {/* YEAR */}

                        <div className="flex-1">

                            <label className="
                                block
                                text-xs
                                font-bold
                                uppercase
                                tracking-wider
                                text-slate-400
                                mb-2
                            ">
                                Year
                            </label>

                            <select
                                value={selectedYear}
                                onChange={(e) =>
                                    setSelectedYear(
                                        Number(e.target.value)
                                    )
                                }
                                className="
                                    w-full
                                    border
                                    border-slate-200
                                    bg-white
                                    rounded-xl
                                    px-3
                                    py-2.5
                                    text-sm
                                    font-medium
                                    text-slate-700
                                    outline-none
                                    focus:ring-2
                                    focus:ring-indigo-500
                                    focus:border-indigo-500
                                    shadow-sm
                                "
                            >

                                {years.map((year) => (

                                    <option
                                        key={year}
                                        value={year}
                                    >
                                        {year}
                                    </option>

                                ))}

                            </select>

                        </div>

                    </div>


                    <div className="
                        p-6
                        flex-1
                        flex
                        flex-col
                        gap-8
                    ">


                        {/* SALES */}

                        <div className="space-y-3">

                            <div className="flex justify-between">

                                <span className="text-gray-600">
                                    Gross Sales
                                </span>

                                <strong>
                                    Rs.{" "}
                                    {money(monthly.grossSales)}
                                </strong>

                            </div>


                            <div className="flex justify-between">

                                <span className="text-gray-600">
                                    Returns
                                </span>

                                <strong className="text-red-600">
                                    - Rs.{" "}
                                    {money(monthly.returns)}
                                </strong>

                            </div>


                            <div className="
                                border-t
                                pt-4
                                flex
                                justify-between
                            ">

                                <span className="font-semibold">
                                    Net Sales
                                </span>

                                <strong className="text-lg">
                                    Rs.{" "}
                                    {money(monthly.netSales)}
                                </strong>

                            </div>

                        </div>


                        {/* PAYMENT */}

                        <div>

                            <h4 className="
                                text-xs
                                font-bold
                                uppercase
                                tracking-wider
                                text-slate-400
                                mb-4
                            ">
                                Payment Breakdown
                            </h4>


                            <div className="space-y-3">

                                <div className="flex justify-between">

                                    <span className="text-gray-600">
                                        Cash
                                    </span>

                                    <strong>
                                        Rs.{" "}
                                        {money(monthly.cash)}
                                    </strong>

                                </div>


                                <div className="flex justify-between">

                                    <span className="text-gray-600">
                                        Card
                                    </span>

                                    <strong>
                                        Rs.{" "}
                                        {money(monthly.card)}
                                    </strong>

                                </div>


                                <div className="flex justify-between">

                                    <span className="text-gray-600">
                                        Credit
                                    </span>

                                    <strong>
                                        Rs.{" "}
                                        {money(monthly.credit)}
                                    </strong>

                                </div>

                            </div>

                        </div>


                        {/* PROFIT */}

                        <div className="space-y-3">

                            <div className="flex justify-between">

                                <span className="text-gray-600">
                                    Gross Profit
                                </span>

                                <strong>
                                    Rs.{" "}
                                    {money(monthly.grossProfit)}
                                </strong>

                            </div>


                            <div className="flex justify-between">

                                <span className="text-gray-600">
                                    Returned Profit
                                </span>

                                <strong className="text-red-600">
                                    - Rs.{" "}
                                    {money(monthly.returnedProfit)}
                                </strong>

                            </div>


                            <div className="
                                border-t
                                pt-4
                                flex
                                justify-between
                            ">

                                <span className="font-semibold">
                                    Net Profit
                                </span>

                                <strong className="text-lg">
                                    Rs.{" "}
                                    {money(monthly.netProfit)}
                                </strong>

                            </div>

                        </div>


                        {/* COUNTS */}

                        <div className="
                            border-t
                            pt-4
                            grid
                            grid-cols-2
                            gap-4
                        ">

                            <div>

                                <p className="
                                    text-sm
                                    text-gray-500
                                ">
                                    Bills
                                </p>

                                <p className="font-semibold">
                                    {monthly.salesCount}
                                </p>

                            </div>


                            <div>

                                <p className="
                                    text-sm
                                    text-gray-500
                                ">
                                    Returns
                                </p>

                                <p className="font-semibold">
                                    {monthly.returnsCount}
                                </p>

                            </div>


                            <div>

                                <p className="
                                    text-sm
                                    text-gray-500
                                ">
                                    Items Sold
                                </p>

                                <p className="font-semibold">
                                    {monthly.itemsSold}
                                </p>

                            </div>


                            <div>

                                <p className="
                                    text-sm
                                    text-gray-500
                                ">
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