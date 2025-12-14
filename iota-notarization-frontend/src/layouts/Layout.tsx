import { useState, useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { LayoutDashboard, FilePlus, ShieldCheck, Menu } from "lucide-react";
import { cn } from "../lib/utils";
import { api } from "../services/api";
import { ConnectButton } from "@iota/dapp-kit";
import { motion, AnimatePresence } from "framer-motion";
import { fadeIn } from "../components/Animations";

export default function Layout() {
    const [health, setHealth] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const location = useLocation();

    useEffect(() => {
        const checkHealth = async () => {
            try {
                const data = await api.getHealth();
                setHealth(data);
            } catch (e) {
                setHealth({ success: false });
            } finally {
                setLoading(false);
            }
        };
        checkHealth();
        const interval = setInterval(checkHealth, 30000);
        return () => clearInterval(interval);
    }, []);

    const navItems = [
        { label: "Dashboard", href: "/", icon: LayoutDashboard },
        { label: "Notarize", href: "/create", icon: FilePlus },
        { label: "Verify", href: "/verify", icon: ShieldCheck },
    ];

    return (
        <div className="flex min-h-screen bg-transparent font-sans selection:bg-blue-100">
            {/* Desktop Sidebar */}
            <motion.aside
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="w-72 hidden md:flex flex-col fixed left-0 top-0 bottom-0 p-4 z-50"
            >
                <div className="flex-1 glass rounded-3xl flex flex-col p-6 shadow-xl shadow-slate-200/50 relative overflow-hidden">
                    {/* Decorative Background Blob */}
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />

                    <div className="mb-10 flex items-center gap-3">
                        <div className="bg-blue-50 p-2 rounded-xl">
                            <ShieldCheck className="h-6 w-6 text-blue-600" />
                        </div>
                        <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
                            IOTA Notary
                        </span>
                    </div>

                    <nav className="space-y-2 flex-1 relative z-10">
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    to={item.href}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative overflow-hidden",
                                        isActive
                                            ? "text-blue-600 shadow-sm ring-1 ring-blue-100 bg-white"
                                            : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
                                    )}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeNav"
                                            className="absolute inset-0 bg-blue-50/50"
                                            initial={false}
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                    <item.icon className={cn("h-5 w-5 relative z-10 transition-transform group-hover:scale-110", isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600")} />
                                    <span className="relative z-10">{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="pt-6 mt-auto border-t border-slate-100 relative z-10">
                        <div className="flex items-center gap-3 text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <div className={`h-2 w-2 rounded-full ${health?.success ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
                            <span className="font-medium">
                                {loading ? "Connecting..." : health?.success ? "Testnet Active" : "Network Issue"}
                            </span>
                        </div>
                    </div>
                </div>
            </motion.aside>

            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 w-full z-40 p-4">
                <div className="glass rounded-2xl p-4 flex justify-between items-center shadow-lg">
                    <span className="font-bold">IOTA Notary</span>
                    <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                        <Menu className="w-6 h-6" />
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <main className="flex-1 md:ml-72 p-4 md:p-8 flex flex-col min-h-screen">
                {/* Top Bar */}
                {/* <header className="flex justify-end items-center mb-8 h-16">
                    <div className="flex items-center gap-4">
                        <ConnectButton className="!bg-blue-600 !text-white !rounded-xl !font-medium !h-10 !px-4 hover:!bg-blue-700 transition-colors shadow-lg shadow-blue-500/20" />
                    </div>
                </header> */}

                {/* Page Transition Wrapper */}
                <div className="flex-1 max-w-5xl mx-auto w-full">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            variants={fadeIn}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="h-full"
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
}
