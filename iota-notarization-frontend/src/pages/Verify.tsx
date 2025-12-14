import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { CardTitle } from "../components/Card";
import { Button } from "../components/Button";
import { Search, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { api, type NotarizationDetails, type VerifyResult } from "../services/api";
import { cn } from "../lib/utils";
import { Input } from "../components/Input";
import { motion } from "framer-motion";
import { slideUp, fadeIn } from "../components/Animations";

export default function Verify() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [id, setId] = useState(searchParams.get("id") || "");
    const [details, setDetails] = useState<NotarizationDetails | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [verificationResult, setVerificationResult] = useState<VerifyResult | null>(null);
    const [verifying, setVerifying] = useState(false);

    useEffect(() => {
        if (searchParams.get("id")) {
            handleSearch();
        }
    }, []);

    const handleSearch = async () => {
        if (!id) return;
        setLoading(true);
        setError("");
        setDetails(null);
        setVerificationResult(null);

        try {
            const data = await api.getDetails(id);
            setDetails(data);
            setSearchParams({ id });
        } catch (e: any) {
            setError(e.response?.data?.error || "Failed to fetch details");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0] || !details) return;
        setVerifying(true);
        try {
            const file = e.target.files[0];
            const hash = await api.createFileHash(file);
            const result = await api.verify(details.notarizationId, hash);
            setVerificationResult(result);
        } catch (e) {
            alert("Verification failed");
        } finally {
            setVerifying(false);
        }
    };

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            className="space-y-8 max-w-3xl mx-auto"
        >
            <motion.div variants={slideUp}>
                <h2 className="text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-600">
                    Verify Notarization
                </h2>
                <p className="text-slate-500 mt-2 text-lg">Check the status and integrity of IOTA notarizations.</p>
            </motion.div>

            <motion.div variants={slideUp} className="glass-card rounded-2xl p-2 flex gap-2 items-center">
                <Input
                    className="border-0 bg-transparent focus-visible:ring-0 text-lg h-12"
                    placeholder="Enter Notarization ID (0x...)"
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button onClick={handleSearch} disabled={loading} className="h-12 w-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-lg">
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
                </Button>
            </motion.div>

            {error && (
                <motion.div variants={fadeIn} className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-2">
                    <XCircle className="w-5 h-5" />
                    {error}
                </motion.div>
            )}

            {details && (
                <motion.div className="space-y-6">
                    <div className="glass-card rounded-3xl overflow-hidden active-card-highlight">
                        <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <CardTitle className="text-xl">Notarization Details</CardTitle>
                            <span className={cn(
                                "text-sm font-bold px-3 py-1 rounded-full border shadow-sm",
                                details.method === "Locked" ? "bg-amber-100 text-amber-700 border-amber-200" : "bg-blue-100 text-blue-700 border-blue-200"
                            )}>
                                {details.method}
                            </span>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-1">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description</span>
                                <p className="font-semibold text-lg text-slate-800">{details.description || "No description provided"}</p>
                            </div>
                            <div className="space-y-1">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Versions</span>
                                <p className="font-mono text-lg text-slate-800">{details.versionCount}</p>
                            </div>
                            <div className="col-span-2 space-y-1">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">On-Chain Content Hash</span>
                                <p className="font-mono text-xs bg-slate-100 p-3 rounded-lg text-slate-600 break-all select-all border border-slate-200">
                                    {details.state.content}
                                </p>
                            </div>
                            <div className="col-span-2 space-y-1">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Public Metadata</span>
                                <p className="font-mono text-xs bg-slate-100 p-3 rounded-lg text-slate-600 border border-slate-200">
                                    {details.state.metadata || "None"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className={cn(
                        "glass-card rounded-3xl p-8 transition-all duration-300 border-2",
                        verificationResult
                            ? (verificationResult.verified ? "border-green-400 shadow-[0_0_30px_-5px_rgba(74,222,128,0.3)]" : "border-red-400 shadow-[0_0_30px_-5px_rgba(248,113,113,0.3)]")
                            : "border-transparent"
                    )}>
                        <h3 className="text-xl font-bold mb-2">Content Verification</h3>
                        <p className="text-slate-500 mb-6">Upload the original file to verify it matches the on-chain record.</p>

                        {!verificationResult ? (
                            <div className="relative group">
                                <div className="absolute inset-0 bg-blue-500/5 rounded-xl group-hover:bg-blue-500/10 transition-colors pointer-events-none" />
                                <div className="h-24 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center group-hover:border-blue-400 transition-colors">
                                    {verifying ? (
                                        <div className="flex items-center gap-2 text-blue-600">
                                            <Loader2 className="animate-spin h-5 w-5" />
                                            <span className="font-medium">Verifying Hash...</span>
                                        </div>
                                    ) : (
                                        <span className="text-slate-500 font-medium group-hover:text-blue-600 transition-colors">
                                            Drag & Drop or Click to Verify File
                                        </span>
                                    )}
                                </div>
                                <Input
                                    type="file"
                                    className="absolute inset-0 opacity-0 cursor-pointer h-full w-full"
                                    onChange={handleVerifyFile}
                                    disabled={verifying}
                                />
                            </div>
                        ) : (
                            <div className="flex flex-col gap-6">
                                <div className="flex items-center gap-4 bg-white/50 p-4 rounded-xl border border-white">
                                    {verificationResult.verified ? (
                                        <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 shrink-0">
                                            <CheckCircle className="h-6 w-6" />
                                        </div>
                                    ) : (
                                        <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 shrink-0">
                                            <XCircle className="h-6 w-6" />
                                        </div>
                                    )}
                                    <div>
                                        <h4 className={cn("font-bold text-lg", verificationResult.verified ? "text-green-700" : "text-red-700")}>
                                            {verificationResult.verified ? "Verified Match" : "Mismatch Detected"}
                                        </h4>
                                        <p className="text-sm text-slate-600">
                                            {verificationResult.verified
                                                ? "The file content matches the notarized record exactly."
                                                : "This file does NOT match the original notarized document."}
                                        </p>
                                    </div>
                                </div>
                                <Button variant="outline" onClick={() => setVerificationResult(null)} className="self-end">
                                    Verify Another File
                                </Button>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
}
