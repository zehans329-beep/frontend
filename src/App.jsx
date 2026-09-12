import { Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Billing from "./pages/Billing";
import Inventory from "./pages/Inventory";
import Reports from "./pages/Reports";
import BarcodePrint from "./pages/BarcodePrint";
import Returns from "./pages/Returns";
import Accounts from "./pages/Accounts";
import Suppliers from "./pages/Suppliers";
import Layout from "./components/Layout";
import CreditAccounts from "./pages/CreditAccounts";
import Bills from "./pages/Bills";


// =====================================================
// PROTECTED ROUTE
// =====================================================
function ProtectedRoute({ children }) {
    const token = localStorage.getItem("token");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return children;
}


// =====================================================
// ROLE BASED ROUTE
// =====================================================
function RoleRoute({ allowedRoles, children }) {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    // No login
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // User data missing
    if (!user) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        return <Navigate to="/login" replace />;
    }

    // Check role
    if (!allowedRoles.includes(user.role)) {
        // Admin users go to Billing
        if (user.role === "admin") {
            return <Navigate to="/billing" replace />;
        }

        // Super admin / unknown role
        return <Navigate to="/" replace />;
    }

    return children;
}


export default function App() {
    return (
        <Routes>

            {/* =================================================
                LOGIN
            ================================================= */}
            <Route
                path="/login"
                element={<Login />}
            />


            {/* =================================================
                PROTECTED POS
            ================================================= */}
            <Route
                path="/"
                element={
                    <ProtectedRoute>
                        <Layout />
                    </ProtectedRoute>
                }
            >

                {/* =================================================
                    SUPER ADMIN ONLY
                ================================================= */}

                {/* Dashboard */}
                <Route
                    index
                    element={
                        <RoleRoute allowedRoles={["superadmin"]}>
                            <Dashboard />
                        </RoleRoute>
                    }
                />

                {/* Products */}
                <Route
                    path="products"
                    element={
                        <RoleRoute allowedRoles={["superadmin"]}>
                            <Products />
                        </RoleRoute>
                    }
                />

                {/* Accounts */}
                <Route
                    path="accounts"
                    element={
                        <RoleRoute allowedRoles={["superadmin"]}>
                            <Accounts />
                        </RoleRoute>
                    }
                />

                {/* Credit Accounts */}
                <Route
                    path="credit-accounts"
                    element={
                        <RoleRoute allowedRoles={["superadmin", "admin"]}>
                            <CreditAccounts />
                        </RoleRoute>
                    }
                />

                {/* Reports */}
                <Route
                    path="reports"
                    element={
                        <RoleRoute allowedRoles={["superadmin"]}>
                            <Reports />
                        </RoleRoute>
                    }
                />

                {/* Suppliers */}
                <Route
                    path="suppliers"
                    element={
                        <RoleRoute allowedRoles={["superadmin"]}>
                            <Suppliers />
                        </RoleRoute>
                    }
                />

                {/* Barcode Print */}
                <Route
                    path="barcode-print"
                    element={
                        <RoleRoute allowedRoles={["superadmin"]}>
                            <BarcodePrint />
                        </RoleRoute>
                    }
                />


                {/* =================================================
                    SUPER ADMIN + ADMIN
                ================================================= */}

                {/* Billing */}
                <Route
                    path="billing"
                    element={
                        <RoleRoute allowedRoles={["superadmin", "admin"]}>
                            <Billing />
                        </RoleRoute>
                    }
                />

                {/* Inventory */}
                <Route
                    path="inventory"
                    element={
                        <RoleRoute allowedRoles={["superadmin", "admin"]}>
                            <Inventory />
                        </RoleRoute>
                    }
                />

                {/* Returns */}
                <Route
                    path="returns"
                    element={
                        <RoleRoute allowedRoles={["superadmin", "admin"]}>
                            <Returns />
                        </RoleRoute>
                    }
                />

                {/* Bills */}
                <Route
                    path="bills"
                    element={
                        <RoleRoute allowedRoles={["superadmin", "admin"]}>
                            <Bills />
                        </RoleRoute>
                    }
                />

            </Route>


            {/* =================================================
                UNKNOWN PAGE
            ================================================= */}
            <Route
                path="*"
                element={
                    <Navigate
                        to="/"
                        replace
                    />
                }
            />

        </Routes>
    );
}