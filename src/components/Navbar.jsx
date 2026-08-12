import { NavLink, useNavigate } from "react-router-dom";

import {
    RotateCcw,
    BarChart3,
    Boxes,
    LayoutDashboard,
    LogOut,
    Package,
    ShoppingCart,
    Truck,
    Wallet,
} from "lucide-react";


export default function Navbar() {

    const navigate = useNavigate();


    // =====================================================
    // LOGOUT
    // =====================================================

    const logout = () => {

        localStorage.removeItem("token");

        localStorage.removeItem("user");

        navigate("/login");
    };


    // =====================================================
    // NAVIGATION LINKS
    // =====================================================

    const links = [

        {
            name: "Dashboard",
            path: "/",
            icon: LayoutDashboard,
        },

        {
            name: "Billing",
            path: "/billing",
            icon: ShoppingCart,
        },

        {
            name: "Products",
            path: "/products",
            icon: Package,
        },

        {
            name: "Inventory",
            path: "/inventory",
            icon: Boxes,
        },

        {
            name: "Returns",
            path: "/returns",
            icon: RotateCcw,
        },

        {
            name: "Accounts",
            path: "/accounts",
            icon: Wallet,
        },

        {
            name: "Reports",
            path: "/reports",
            icon: BarChart3,
        },
        {
            name: "Suppliers",
            path: "/suppliers",
            icon: Truck,
        },

    ];


    // =====================================================
    // UI
    // =====================================================

    return (

        <header className="bg-white border-b">

            <div className="max-w-7xl mx-auto px-4">


                {/* =================================================
                    TOP HEADER
                ================================================== */}

                <div className="flex items-center justify-between h-16">

                    <h1 className="text-xl font-bold">
                        Seylora POS Systems
                    </h1>


                    {/* Logout */}

                    <button
                        onClick={logout}
                        className="flex items-center gap-2 text-gray-600 hover:text-red-600"
                    >

                        <LogOut size={18} />

                        <span className="hidden sm:block">
                            Logout
                        </span>

                    </button>

                </div>


                {/* =================================================
                    NAVIGATION
                ================================================== */}

                <nav className="flex gap-2 overflow-x-auto pb-2">

                    {links.map((link) => {

                        const Icon =
                            link.icon;


                        return (

                            <NavLink
                                key={link.path}
                                to={link.path}
                                end={
                                    link.path === "/"
                                }
                                className={({
                                                isActive,
                                            }) =>
                                    `flex items-center gap-2 px-3 py-2 rounded-lg whitespace-nowrap text-sm ${
                                        isActive
                                            ? "bg-black text-white"
                                            : "text-gray-600 hover:bg-gray-100"
                                    }`
                                }
                            >

                                <Icon size={17} />

                                {link.name}

                            </NavLink>

                        );

                    })}

                </nav>

            </div>

        </header>

    );
}