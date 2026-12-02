import { Outlet } from "react-router";

import Header from "../components/public/Header";
import Footer from "../components/public/Footer";

import "./PublicLayout.css";

export default function PublicLayout() {
    return (
        <div className="public-layout">
            <Header />

            <main className="public-main">
                <Outlet />
            </main>

            <Footer />
        </div>
    );
}
