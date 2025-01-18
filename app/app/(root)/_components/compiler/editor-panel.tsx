"use client";

import { LANGUAGE_CONFIG } from "@/constants/compiler";
import { useCodeEditorStore } from "@/hooks/use-code-editor-store";
import useMounted from "@/hooks/use-mounted";
import { RotateCcwIcon, ShareIcon, TypeIcon } from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";
import { motion } from "framer-motion";
import LanguageSelector from "./language-selector";
import { ThemeSelector } from "./theme-selector";
import { RunButton } from "./run-button";
import { EditorBox } from "./editor-box";
import { OutputPanel } from "./output-panel";
import { ShareSnippetDialog } from "./share-snippet-dialog";
export const EditorPanel = () => {
    const { language, theme, fontSize, editor, setFontSize, setEditor } = useCodeEditorStore();
    const mounted = useMounted();
    useEffect(() => {
        const savedCode = localStorage.getItem(`editor-code-${language}`);
        const newCode = savedCode || LANGUAGE_CONFIG[language].defaultCode;
        if (editor) editor.setValue(newCode);
    }, [language, editor]);

    useEffect(() => {
        const savedFontSize = localStorage.getItem("editor-font-size");
        if (savedFontSize) setFontSize(parseInt(savedFontSize));
    }, [setFontSize]);

    const handleRefresh = () => {
        const defaultCode = LANGUAGE_CONFIG[language].defaultCode;
        if (editor) editor.setValue(defaultCode);
        localStorage.removeItem(`editor-code-${language}`);
    };
    const handleFontSizeChange = (newSize: number) => {
        const size = Math.min(Math.max(newSize, 12), 24);
        setFontSize(size);
        localStorage.setItem("editor-font-size", size.toString());
    };

    if (!mounted) return null;
    return (
        <div className="relative">
            <div className="relative  shadow backdrop-blur rounded-xl border dark:border-none  p-6">
                {/* header */}
                <div className="flex flex-wrap gap-y-3 items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-background dark:bg-[#1e1e2e] ring-1 ring-white/5">
                            <Image src={"/" + language + ".png"} alt={language} width={24} height={24} />
                        </div>
                        <div>
                            <h2 className="text-sm font-medium  dark:text-white">Code Editor</h2>
                            <p className="text-xs text-primary">Write and execute your code</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <ThemeSelector />
                        <LanguageSelector hasAccess />

                        {/* Font Size Slider */}
                        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-muted-foreground">
                            <TypeIcon className="size-4 text-secondary-foreground" />
                            <div className="flex items-center gap-3">
                                <input
                                    type="range"
                                    min="12"
                                    max="24"
                                    value={fontSize}
                                    onChange={(e) => handleFontSizeChange(parseInt(e.target.value))}
                                    className="w-20 h-1 bg-gray-600 rounded-lg cursor-pointer"
                                />
                                <span className="text-sm font-medium text-secondary-foreground min-w-[2rem] text-center">
                                    {fontSize}
                                </span>
                            </div>
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleRefresh}
                            className="p-3  group hover:bg-primary rounded-lg border border-primary  transition-colors"
                            aria-label="Reset to default code"
                        >
                            <RotateCcwIcon className="size-4 text-secondary-foreground group-hover:text-white" />
                        </motion.button>

                        <ShareSnippetDialog />
                        {/* Share Button */}
                        <RunButton />
                    </div>
                </div>
                {/* editor */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <EditorBox />
                    <OutputPanel />
                </div>
            </div>
        </div>
    )
}
