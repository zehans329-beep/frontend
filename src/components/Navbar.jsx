import { useState } from "react";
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
    Menu,
    CreditCard,
    Receipt,
    X
} from "lucide-react";

export default function Navbar() {

    // =====================================================
    // STATE & ROUTING
    // =====================================================
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    };

    // =====================================================
    // GET LOGGED-IN USER
    // =====================================================
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const userRole = user?.role;

    const isSuperAdmin = userRole === "superadmin";
    const isAdmin = userRole === "admin";

    // =====================================================
    // LOGOUT
    // =====================================================
    const logout = () => {
        closeMobileMenu();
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
            roles: ["superadmin"]
        },
        {
            name: "Billing",
            path: "/billing",
            icon: ShoppingCart,
            roles: ["superadmin", "admin"]
        },
        {
            name: "Products",
            path: "/products",
            icon: Package,
            roles: ["superadmin"]
        },
        {
            name: "Inventory",
            path: "/inventory",
            icon: Boxes,
            roles: ["superadmin", "admin"]
        },
        {
            name: "Returns",
            path: "/returns",
            icon: RotateCcw,
            roles: ["superadmin", "admin"]
        },
        {
            name: "Accounts",
            path: "/accounts",
            icon: Wallet,
            roles: ["superadmin"]
        },
        {
            name: "Credit",
            path: "/credit-accounts",
            icon: CreditCard,
            roles: ["superadmin", "admin"]
        },
        {
            name: "Reports",
            path: "/reports",
            icon: BarChart3,
            roles: ["superadmin"]
        },
        {
            name: "Suppliers",
            path: "/suppliers",
            icon: Truck,
            roles: ["superadmin"]
        },
        {
            name: "Bills",
            path: "/bills",
            icon: Receipt,
            roles: ["superadmin", "admin"]
        }
    ];

    // =====================================================
    // FILTER LINKS BASED ON USER ROLE
    // =====================================================
    const visibleLinks = links.filter((link) =>
        link.roles.includes(userRole)
    );

    // =====================================================
    // COMPACT PREMIUM UI RENDER
    // =====================================================
    return (
        <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm font-sans h-16 flex items-center relative">
            <div className="w-full max-w-[1500px] mx-auto px-4 lg:px-6 flex items-center justify-between gap-2 xl:gap-4">

                {/* =================================================
                    LEFT: Mobile Toggle & Brand Lockup
                ================================================== */}
                <div className="flex items-center gap-3 select-none shrink-0">

                    {/* Mobile Hamburger Icon */}
                    <button
                        onClick={toggleMobileMenu}
                        className="lg:hidden p-1.5 -ml-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-slate-200"
                        aria-label="Toggle Menu"
                    >
                        {isMobileMenuOpen ? (
                            <X size={22} />
                        ) : (
                            <Menu size={22} />
                        )}
                    </button>

                    {/* Logo & Brand Name */}
                    <div
                        className="flex items-center gap-2.5 cursor-pointer"
                        onClick={() => navigate("/")}
                    >
                        <img
                            src="/seylora-logo.jpg"
                            alt="Seylora IT Solutions"
                            className="h-8 sm:h-9 w-auto object-contain rounded-md"
                        />

                        <div className="flex flex-col justify-center">
                            <h1 className="text-[15px] sm:text-[17px] font-black text-slate-900 tracking-tight leading-none">
                                Seylora POS
                            </h1>

                            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mt-0.5 leading-none">
                                Enterprise
                            </span>
                        </div>
                    </div>
                </div>

                {/* =================================================
                    MIDDLE: Desktop Navigation
                ================================================== */}
                <nav className="hidden lg:flex flex-1 items-center justify-center gap-1 xl:gap-1.5 select-none overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-2">

                    {visibleLinks.map((link) => {
                        const Icon = link.icon;

                        return (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                end={link.path === "/"}
                                className={({ isActive }) =>
                                    `flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg whitespace-nowrap text-[13px] font-bold transition-all active:scale-[0.98] ${
                                        isActive
                                            ? "bg-slate-900 text-white shadow-md shadow-slate-900/10"
                                            : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <Icon
                                            size={15}
                                            strokeWidth={
                                                isActive ? 2.5 : 2
                                            }
                                            className={
                                                isActive
                                                    ? "text-slate-200"
                                                    : "text-slate-400"
                                            }
                                        />

                                        {link.name}
                                    </>
                                )}
                            </NavLink>
                        );
                    })}

                </nav>

                {/* =================================================
                    RIGHT: Action Area - Logout
                ================================================== */}
                <button
                    onClick={logout}
                    className="hidden sm:flex group items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-all active:scale-95 shrink-0"
                    title="Sign Out of Workspace"
                >
                    <span className="hidden xl:block">
                        Sign Out
                    </span>

                    <LogOut
                        size={16}
                        strokeWidth={2.5}
                        className="text-slate-400 group-hover:text-rose-500 transition-colors"
                    />
                </button>

            </div>

            {/* =================================================
                MOBILE DROPDOWN MENU
            ================================================== */}
            {isMobileMenuOpen && (
                <div className="absolute top-16 left-0 right-0 bg-slate-50/95 backdrop-blur-md border-b border-slate-200 shadow-xl lg:hidden flex flex-col z-40 max-h-[calc(100vh-4rem)] overflow-y-auto animate-in slide-in-from-top-2 duration-200 pb-6 pt-2 px-3">

                    <div className="flex flex-col gap-1.5 bg-white p-3 rounded-2xl shadow-sm border border-slate-100">

                        {visibleLinks.map((link) => {
                            const Icon = link.icon;

                            return (
                                <NavLink
                                    key={link.path}
                                    to={link.path}
                                    end={link.path === "/"}
                                    onClick={closeMobileMenu}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                                            isActive
                                                ? "bg-slate-900 text-white shadow-md"
                                                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <Icon
                                                size={18}
                                                strokeWidth={
                                                    isActive ? 2.5 : 2
                                                }
                                                className={
                                                    isActive
                                                        ? "text-slate-200"
                                                        : "text-slate-400"
                                                }
                                            />

                                            {link.name}
                                        </>
                                    )}
                                </NavLink>
                            );
                        })}

                        {/* Mobile Logout */}
                        <div className="h-px bg-slate-100 my-1 mx-2" />

                        <button
                            onClick={logout}
                            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 transition-all text-left"
                        >
                            <LogOut
                                size={18}
                                strokeWidth={2.5}
                                className="text-rose-500"
                            />

                            Sign Out
                        </button>

                    </div>
                </div>
            )}
        </header>
    );
}