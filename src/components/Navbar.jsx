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
    X
} from "lucide-react";

export default function Navbar() {

    // =====================================================
    // STATE & ROUTING
    // =====================================================
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
    const closeMobileMenu = () => setIsMobileMenuOpen(false);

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
        { name: "Dashboard", path: "/", icon: LayoutDashboard },
        { name: "Billing", path: "/billing", icon: ShoppingCart },
        { name: "Products", path: "/products", icon: Package },
        { name: "Inventory", path: "/inventory", icon: Boxes },
        { name: "Returns", path: "/returns", icon: RotateCcw },
        { name: "Accounts", path: "/accounts", icon: Wallet },
        {name: "Credit", path: "/credit-accounts", icon: CreditCard},
        { name: "Reports", path: "/reports", icon: BarChart3 },
        { name: "Suppliers", path: "/suppliers", icon: Truck },
    ];

    // =====================================================
    // COMPACT PREMIUM UI RENDER
    // =====================================================
    return (
        <header className="pos-navbar bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm font-sans h-16 flex items-center relative">
            <div className="w-full max-w-[1400px] mx-auto px-4 lg:px-8 flex items-center justify-between gap-4">

                {/* =================================================
                    LEFT: Mobile Toggle & Brand Lockup
                ================================================== */}
                <div className="flex items-center gap-3 select-none shrink-0">

                    {/* Mobile Hamburger Icon */}
                    <button
                        onClick={toggleMobileMenu}
                        className="lg:hidden p-1.5 -ml-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                        aria-label="Toggle Menu"
                    >
                        {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>

                    {/* Logo */}
                    <div className="flex items-center gap-3">

                        <img
                            src="/seylora-logo.jpg"
                            alt="Seylora IT Solutions"
                            className="h-10 w-auto object-contain"
                        />

                        <div className="flex flex-col">
                            <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-none">
                                Seylora POS
                            </h1>

                            <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">
        Enterprise
    </span>
                        </div>

                    </div>
                </div>

                {/* =================================================
                    MIDDLE: Desktop Navigation (Hidden on mobile)
                ================================================== */}
                <nav className="hidden lg:flex flex-1 items-center gap-1.5 justify-center select-none px-2">
                    {links.map((link) => {
                        const Icon = link.icon;

                        return (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                end={link.path === "/"}
                                className={({ isActive }) =>
                                    `flex items-center gap-2 px-3 py-2 rounded-xl whitespace-nowrap text-sm font-bold transition-all active:scale-[0.98] ${
                                        isActive
                                            ? "bg-slate-900 text-white shadow-md shadow-slate-900/10"
                                            : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <Icon
                                            size={16}
                                            strokeWidth={isActive ? 2.5 : 2}
                                            className={isActive ? "text-slate-200" : "text-slate-400"}
                                        />
                                        {link.name}
                                    </>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>

                {/* =================================================
                    RIGHT: Action Area (Logout)
                ================================================== */}
                <button
                    onClick={logout}
                    className="group flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-all active:scale-95 shrink-0"
                    title="Sign Out of Workspace"
                >
                    <span className="hidden md:block">Sign Out</span>
                    <LogOut size={18} strokeWidth={2.5} className="text-slate-400 group-hover:text-rose-500 transition-colors" />
                </button>

            </div>

            {/* =================================================
                MOBILE DROPDOWN MENU
            ================================================== */}
            {isMobileMenuOpen && (
                <div className="absolute top-16 left-0 right-0 bg-white border-b border-slate-200 shadow-xl lg:hidden flex flex-col p-3 gap-1 z-40 max-h-[calc(100vh-4rem)] overflow-y-auto animate-in slide-in-from-top-2 duration-200">
                    {links.map((link) => {
                        const Icon = link.icon;

                        return (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                end={link.path === "/"}
                                onClick={closeMobileMenu}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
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
                                            strokeWidth={isActive ? 2.5 : 2}
                                            className={isActive ? "text-slate-200" : "text-slate-400"}
                                        />
                                        {link.name}
                                    </>
                                )}
                            </NavLink>
                        );
                    })}
                </div>
            )}
        </header>
    );
}