"use client";
import { useCodeEditorStore } from "@/hooks/use-code-editor-store";
import { AlertTriangle, CheckCircle, Clock, Copy, Terminal } from "lucide-react";
import { useState } from "react";
import RunningCodeSkeleton from "./running-code-skeleton";
export const OutputPanel = () => {
    const { output, error, isRunning } = useCodeEditorStore();
    const [isCopied, setIsCopied] = useState(false);

    const hasContent = error || output;

    const handleCopy = async () => {
        if (!hasContent) return;
        await navigator.clipboard.writeText(error || output);
        setIsCopied(true);

        setTimeout(() => setIsCopied(false), 2000);
    };
    return (
        <div className="relative rounded-xl p-4 border dark:border-muted-foreground shadow">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className="flex items-center justify-center w-6 h-6 rounded bg-dark-500/95 ring-1 ring-gray-800/50">
                        <Terminal className="size-5 text-secondary-foreground dark:text-primary" />
                    </div>
                    <span className="text-sm font-medium text-secondary-foreground dark:text-primary">Output</span>
                </div>
                {hasContent && (
                    <button
                        onClick={handleCopy}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-secondary-foreground hover:text-primary  
            rounded-lg ring-1 ring-primary transition-all"
                    >
                        {isCopied ? (
                            <>
                                <CheckCircle className="w-3.5 h-3.5" />
                                Copied!
                            </>
                        ) : (
                            <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy
                            </>
                        )}
                    </button>
                )}
            </div>
            {/* Output screen */}
            <div className="relative">
                <div className="relative  border border-muted-foreground  dark:border-muted-foreground/50
        rounded-xl p-4 h-[600px] overflow-auto font-mono text-sm">
                    {
                        isRunning ? (<RunningCodeSkeleton />) : error ? (
                            <div className="flex items-start gap-3 text-red-400">
                                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-1" />
                                <div className="space-y-1">
                                    <div className="font-medium">Execution Error</div>
                                    <pre className="whitespace-pre-wrap text-red-400/80">{error}</pre>
                                </div>
                            </div>
                        ) : output ? (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-emerald-600 mb-3">
                                    <CheckCircle className="w-5 h-5" />
                                    <span className="font-semibold">Execution Successful</span>
                                </div>
                                <pre className="whitespace-pre-wrap text-secondary-foreground">{output}</pre>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-800 dark:text-white">
                                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gray-400/50 dark:bg-accent ring-1 ring-gray-700/50 mb-4">
                                    <Clock className="w-6 h-6" />
                                </div>
                                <p className="text-center">Run your code to see the output here...</p>
                            </div>
                        )
                    }

                </div>
            </div>
        </div>
    )
}