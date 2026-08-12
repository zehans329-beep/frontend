import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Command,
    User,
    Lock,
    AlertCircle,
    Loader2
} from "lucide-react";
import api from "../api/axios";

export default function Login() {
    // =====================================================
    // STATE & ROUTING (Unchanged)
    // =====================================================
    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // =====================================================
    // LOGIC (Unchanged)
    // =====================================================
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await api.post("/auth/login", form);

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(response.data.user));

            navigate("/");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Invalid username or password"
            );
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // PREMIUM UI RENDER
    // =====================================================
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans selection:bg-indigo-100 selection:text-indigo-900">

            <div className="w-full max-w-[420px]">

                {/* --- BRAND HEADER --- */}
                <div className="flex flex-col items-center mb-8 animate-in slide-in-from-bottom-4 fade-in duration-500">
                    <div className="bg-slate-900 p-3.5 rounded-2xl shadow-lg mb-4">
                        <Command size={32} className="text-white" strokeWidth={2.5} />
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                        Seylora POS
                    </h1>
                    <p className="text-sm font-medium text-slate-500 mt-1.5 uppercase tracking-widest">
                        Secure Access Portal
                    </p>
                </div>

                {/* --- LOGIN CARD --- */}
                <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 animate-in slide-in-from-bottom-5 fade-in duration-700">

                    <div className="mb-8">
                        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                            Welcome Back
                        </h2>
                        <p className="text-sm text-slate-500 mt-1 font-medium">
                            Please authenticate your account to continue
                        </p>
                    </div>

                    {/* ERROR BANNER */}
                    {error && (
                        <div className="mb-6 bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-xl flex items-start gap-3">
                            <AlertCircle size={20} className="text-rose-500 shrink-0 mt-0.5" />
                            <p className="text-sm font-medium leading-tight">
                                {error}
                            </p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* USERNAME INPUT */}
                        <div>
                            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                                Username
                            </label>
                            <div className="relative">
                                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    name="username"
                                    value={form.username}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-11 pr-4 text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all shadow-sm"
                                    placeholder="Enter your username"
                                    required
                                    autoComplete="username"
                                />
                            </div>
                        </div>

                        {/* PASSWORD INPUT */}
                        <div>
                            <div className="flex justify-between items-center mb-1.5">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                                    Password
                                </label>
                            </div>
                            <div className="relative">
                                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="password"
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-11 pr-4 text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all shadow-sm"
                                    placeholder="••••••••"
                                    required
                                    autoComplete="current-password"
                                />
                            </div>
                        </div>

                        {/* SUBMIT BUTTON */}
                        <div className="pt-2">
                            <button
                                disabled={loading}
                                className="w-full bg-slate-900 text-white py-3.5 rounded-xl text-sm font-bold tracking-wide shadow-md hover:bg-slate-800 focus:ring-4 focus:ring-slate-900/20 disabled:opacity-70 disabled:cursor-not-allowed transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Authenticating...
                                    </>
                                ) : (
                                    "Sign In to Workspace"
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* --- FOOTER --- */}
                <div className="mt-8 text-center animate-in fade-in duration-1000 delay-300">
                    <p className="text-xs font-medium text-slate-400">
                        &copy; {new Date().getFullYear()} Seylora IT Solutions. All rights reserved.
                    </p>
                </div>

            </div>
        </div>
    );
}