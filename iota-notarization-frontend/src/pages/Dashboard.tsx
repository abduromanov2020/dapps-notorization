import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/Card";
import { Button } from "../components/Button";
import { FilePlus, ShieldCheck, ArrowRight, History, Activity, Box } from "lucide-react";
import { motion } from "framer-motion";
import { containerStagger, listItem, slideUp, scaleOnHover } from "../components/Animations";

export default function Dashboard() {
    const [history, setHistory] = useState<any[]>([]);

    useEffect(() => {
        const saved = localStorage.getItem("notarization_history");
        if (saved) {
            setHistory(JSON.parse(saved).reverse());
        }
    }, []);

    // Simple stats
    const total = history.length;
    const locked = history.filter(h => h.type === "Locked").length;
    const dynamic = total - locked;

    return (
        <motion.div
            variants={containerStagger}
            initial="hidden"
            animate="visible"
            className="space-y-8"
        >
            <motion.div variants={slideUp}>
                <h2 className="text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-violet-600">
                    Dashboard
                </h2>
                <p className="text-slate-500 mt-2 text-lg">Manage your document proofs and verify integrity on IOTA.</p>
            </motion.div>

            {/* Stats */}
            <motion.div variants={slideUp} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-blue-100/50 text-blue-600">
                        <Activity className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-sm text-slate-500">Total Notarizations</div>
                        <div className="text-2xl font-bold text-slate-900">{total}</div>
                    </div>
                </div>
                <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-violet-100/50 text-violet-600">
                        <Box className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-sm text-slate-500">Dynamic Assets</div>
                        <div className="text-2xl font-bold text-slate-900">{dynamic}</div>
                    </div>
                </div>
                <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-amber-100/50 text-amber-600">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-sm text-slate-500">Locked Assets</div>
                        <div className="text-2xl font-bold text-slate-900">{locked}</div>
                    </div>
                </div>
            </motion.div>

            {/* Actions */}
            <motion.div variants={slideUp} className="grid gap-6 md:grid-cols-2">
                <motion.div whileHover={scaleOnHover} className="glass-card rounded-2xl p-1 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-xl">
                            <FilePlus className="h-6 w-6 text-blue-600" />
                            New Notarization
                        </CardTitle>
                        <CardDescription>Create a proof of existence for a document.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link to="/create">
                            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 py-6 text-lg">
                                Start Notarizing
                                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                            </Button>
                        </Link>
                    </CardContent>
                </motion.div>

                <motion.div whileHover={scaleOnHover} className="glass-card rounded-2xl p-1 relative overflow-hidden group">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-xl">
                            <ShieldCheck className="h-6 w-6 text-emerald-600" />
                            Verify Document
                        </CardTitle>
                        <CardDescription>Check if a document matches its on-chain record.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link to="/verify">
                            <Button variant="outline" className="w-full border-2 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 py-6 text-lg">
                                Verify Integrity
                            </Button>
                        </Link>
                    </CardContent>
                </motion.div>
            </motion.div>

            {/* List */}
            <motion.div variants={slideUp} className="space-y-6">
                <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                    <History className="h-5 w-5 text-slate-400" />
                    Recent Activity
                </h3>

                {history.length === 0 ? (
                    <div className="glass p-12 rounded-2xl border-dashed border-2 border-slate-200 text-center text-slate-400 flex flex-col items-center">
                        <Box className="w-12 h-12 mb-4 opacity-50" />
                        No notarizations found in this browser.
                    </div>
                ) : (
                    <>
                        {history.map((item: any, i: number) => (
                            <motion.div
                                key={i}
                                whileHover={{ scale: 1.01, x: 4 }}
                                className="glass-card bg-white shadow-sm border border-slate-200 p-4 rounded-xl flex items-center justify-between group cursor-pointer"
                            >
                                <div className="flex flex-col gap-1 overflow-hidden">
                                    <span className="font-mono text-sm text-slate-600 truncate w-full group-hover:text-blue-600 transition-colors">
                                        {item.id}
                                    </span>
                                    <div className="flex gap-3 text-xs text-slate-500 items-center">
                                        <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${item.type === 'Locked'
                                            ? 'bg-amber-100 text-amber-700'
                                            : 'bg-blue-100 text-blue-700'
                                            }`}>
                                            {item.type}
                                        </span>
                                    </div>
                                </div>
                                <Link to={`/verify?id=${item.id}`}>
                                    <Button size="sm" variant="ghost" className="text-slate-400 group-hover:text-blue-600">
                                        View
                                        <ArrowRight className="w-4 h-4 ml-1" />
                                    </Button>
                                </Link>
                            </motion.div>
                        ))}
                    </>
                )}
            </motion.div>
        </motion.div>
    );
}
