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
    Command
} from "lucide-react";

export default function Navbar() {

    // =====================================================
    // STATE & ROUTING (Unchanged)
    // =====================================================
    const navigate = useNavigate();

    // =====================================================
    // LOGOUT (Unchanged)
    // =====================================================
    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    // =====================================================
    // NAVIGATION LINKS (Unchanged)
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
    // PREMIUM UI RENDER
    // =====================================================
    return (
        <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm font-sans">
            <div className="max-w-[1400px] mx-auto px-4 lg:px-8">

                {/* =================================================
                    TOP HEADER (Brand & Actions)
                ================================================== */}
                <div className="flex items-center justify-between h-20">

                    {/* Brand Lockup */}
                    <div className="flex items-center gap-3 select-none">
                        <div className="bg-slate-900 p-2.5 rounded-xl shadow-sm">
                            <Command size={22} className="text-white" strokeWidth={2.5} />
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">
                                Seylora POS
                            </h1>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                                Enterprise Edition
                            </span>
                        </div>
                    </div>

                    {/* Action Area (Logout) */}
                    <button
                        onClick={logout}
                        className="group flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-all active:scale-95"
                        title="Sign Out of Workspace"
                    >
                        <span className="hidden sm:block">Sign Out</span>
                        <LogOut size={18} strokeWidth={2.5} className="text-slate-400 group-hover:text-rose-500 transition-colors" />
                    </button>
                </div>

                {/* =================================================
                    NAVIGATION STRIP
                ================================================== */}
                <nav className="flex gap-2 overflow-x-auto pb-4 pt-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden select-none">
                    {links.map((link) => {
                        const Icon = link.icon;

                        return (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                end={link.path === "/"}
                                className={({ isActive }) =>
                                    `flex items-center gap-2.5 px-4 py-2.5 rounded-xl whitespace-nowrap text-sm font-bold transition-all active:scale-[0.98] ${
                                        isActive
                                            ? "bg-slate-900 text-white shadow-md shadow-slate-900/10"
                                            : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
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
                </nav>
            </div>
        </header>
    );
}