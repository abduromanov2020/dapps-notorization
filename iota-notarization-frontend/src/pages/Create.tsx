import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { FileUp, Loader2, Lock, Unlock, ArrowLeft, CheckCircle2 } from "lucide-react";
import { api } from "../services/api";
import { useCurrentAccount, useSignAndExecuteTransaction } from "@iota/dapp-kit";
import { Transaction } from "@iota/iota-sdk/transactions";
import { motion, AnimatePresence } from "framer-motion";
import { fadeIn, slideUp, scaleOnHover } from "../components/Animations";

export default function Create() {
    const navigate = useNavigate();
    const account = useCurrentAccount();
    const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [fileHash, setFileHash] = useState("");

    // Form
    const [type, setType] = useState<"Dynamic" | "Locked">("Dynamic");
    const [description, setDescription] = useState("");
    const [metadata, setMetadata] = useState("");

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;
        const f = e.target.files[0];
        setLoading(true);
        try {
            const hash = await api.createFileHash(f);
            setFileHash(hash);
            // Small delay for visual feedback
            setTimeout(() => setStep(2), 500);
        } catch (e) {
            alert("Failed to hash file");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const sender = account?.address;
            let res;

            if (type === "Dynamic") {
                res = await api.createDynamic(fileHash, metadata, description, null, sender);
            } else {
                res = await api.createLocked(fileHash, metadata, description, null, sender);
            }

            // Client-side signing path
            if (res.transactionBytes) {
                if (!account) throw new Error("Wallet disconnected");

                const txBytes = Uint8Array.from(atob(res.transactionBytes), c => c.charCodeAt(0));
                const tx = Transaction.from(txBytes);

                const result = await signAndExecute({
                    transaction: tx as any,
                });

                console.log("Transaction executed:", result);
                alert("Notarization submitted! Transaction Digest: " + result.digest);
                navigate("/");
                return;
            }

            // Server-side path (Mock/Fallback)
            const history = JSON.parse(localStorage.getItem("notarization_history") || "[]");
            history.push({
                id: res.notarizationId,
                type,
                timestamp: new Date().toISOString(),
                description
            });
            localStorage.setItem("notarization_history", JSON.stringify(history));

            navigate(`/verify?id=${res.notarizationId}`);
        } catch (e: any) {
            console.error(e);
            alert("Failed to create notarization: " + (e.response?.data?.error || e.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            className="max-w-3xl mx-auto space-y-8"
        >
            <motion.div variants={slideUp} className="flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
                <div>
                    <h2 className="text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                        Create Notarization
                    </h2>
                    <p className="text-slate-500 mt-2 text-lg">Permanently record a document's existence.</p>
                </div>
                {!account && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-sm text-amber-700 bg-amber-50 px-4 py-2 rounded-full border border-amber-200 shadow-sm"
                    >
                        Connect wallet for self-custody
                    </motion.div>
                )}
            </motion.div>

            <AnimatePresence mode="wait">
                {step === 1 && (
                    <motion.div
                        key="step1"
                        variants={fadeIn}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                    >
                        <div className="glass-card rounded-3xl p-10 text-center border-dashed border-2 border-slate-300 hover:border-blue-400 transition-colors relative group">
                            <AnimatePresence>
                                {loading ? (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="absolute inset-0 z-10 bg-white/80 backdrop-blur-sm flex items-center justify-center rounded-3xl"
                                    >
                                        <div className="flex flex-col items-center">
                                            <Loader2 className="h-10 w-10 animate-spin text-blue-600 mb-2" />
                                            <span className="text-sm font-medium text-slate-600">Calculating Hash...</span>
                                        </div>
                                    </motion.div>
                                ) : null}
                            </AnimatePresence>

                            <motion.div whileHover={{ scale: 1.05 }} className="inline-flex h-20 w-20 bg-blue-50 rounded-full items-center justify-center mb-6 group-hover:bg-blue-100 transition-colors">
                                <FileUp className="h-8 w-8 text-blue-600" />
                            </motion.div>

                            <h3 className="text-2xl font-semibold text-slate-800 mb-2">Upload Document</h3>
                            <p className="text-slate-500 max-w-sm mx-auto mb-8">
                                Select a file to calculate its unique SHA-256 hash locally. The file itself is never uploaded to the server.
                            </p>

                            <div className="relative max-w-xs mx-auto">
                                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg shadow-xl shadow-blue-500/20 relative overflow-hidden pointer-events-none">
                                    Choose File
                                </Button>
                                <Input
                                    type="file"
                                    className="absolute inset-0 opacity-0 cursor-pointer h-full w-full"
                                    onChange={handleFileChange}
                                    disabled={loading}
                                />
                            </div>
                        </div>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div
                        key="step2"
                        variants={slideUp}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="glass-card rounded-3xl overflow-hidden"
                    >
                        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                    <CheckCircle2 className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg text-slate-900">Hash Calculated</h3>
                                    <p className="font-mono text-xs text-slate-500 bg-white px-2 py-1 rounded border border-slate-200 mt-1 inline-block">
                                        {fileHash}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="p-8 space-y-8">
                            <div className="space-y-4">
                                <label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Notarization Type</label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <motion.div
                                        whileHover={scaleOnHover}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => setType("Dynamic")}
                                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${type === 'Dynamic'
                                            ? 'border-blue-500 bg-blue-50/50 ring-4 ring-blue-500/10'
                                            : 'border-slate-200 hover:border-slate-300 bg-white'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <span className={`font-bold ${type === 'Dynamic' ? 'text-blue-700' : 'text-slate-700'}`}>Dynamic Asset</span>
                                            {type === 'Dynamic' && <div className="h-2 w-2 rounded-full bg-blue-600" />}
                                        </div>
                                        <p className="text-xs text-slate-500">Mutable metadata, ownership transfer supported. Good for general proofs.</p>
                                    </motion.div>

                                    <motion.div
                                        whileHover={scaleOnHover}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => setType("Locked")}
                                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${type === 'Locked'
                                            ? 'border-amber-500 bg-amber-50/50 ring-4 ring-amber-500/10'
                                            : 'border-slate-200 hover:border-slate-300 bg-white'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <span className={`font-bold ${type === 'Locked' ? 'text-amber-700' : 'text-slate-700'}`}>Locked Asset</span>
                                            {type === 'Locked' && <div className="h-2 w-2 rounded-full bg-amber-600" />}
                                        </div>
                                        <p className="text-xs text-slate-500">Immutable forever. Cannot be changed or transferred. Pure proof of existence.</p>
                                    </motion.div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Description</label>
                                    <Input
                                        placeholder="E.g., Procurement Contract Q4 2024"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Public Metadata (Optional)</label>
                                    <Input
                                        placeholder="Any additional public tag or note"
                                        value={metadata}
                                        onChange={(e) => setMetadata(e.target.value)}
                                        className="bg-white"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <Button
                                    variant="outline"
                                    onClick={() => setStep(1)}
                                    className="flex-1 py-6 bg-white hover:bg-slate-50"
                                >
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Back
                                </Button>
                                <Button
                                    onClick={handleSubmit}
                                    disabled={loading || !description}
                                    className="flex-1 py-6 bg-slate-900 hover:bg-slate-800 text-white shadow-xl shadow-slate-900/10"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            {type === "Dynamic" ? <Unlock className="mr-2 h-4 w-4" /> : <Lock className="mr-2 h-4 w-4" />}
                                            Create Notarization
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
