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

function ProtectedRoute({ children }) {
    const token = localStorage.getItem("token");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default function App() {
    return (
        <Routes>

            {/* Login */}
            <Route
                path="/login"
                element={<Login />}
            />

            {/* Protected POS */}
            <Route
                path="/"
                element={
                    <ProtectedRoute>
                        <Layout />
                    </ProtectedRoute>
                }
            >

                <Route
                    path="/credit-accounts"
                    element={
                        <CreditAccounts />
                    }
                />

                <Route
                    path="/bills"
                    element={<Bills />}
                />

                <Route
                    index
                    element={<Dashboard />}
                />

                <Route
                    path="/returns"
                    element={
                        <Returns />
                    }
                />
                <Route
                    path="/accounts"
                    element={<Accounts />}
                />

                <Route
                    path="products"
                    element={<Products />}
                />

                <Route
                    path="billing"
                    element={<Billing />}
                />

                <Route
                    path="inventory"
                    element={<Inventory />}
                />

                <Route
                    path="reports"
                    element={<Reports />}
                />

                <Route
                    path="barcode-print"
                    element={<BarcodePrint />}
                />
                <Route
                    path="/suppliers"
                    element={<Suppliers />}
                />

            </Route>

            {/* Unknown page */}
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