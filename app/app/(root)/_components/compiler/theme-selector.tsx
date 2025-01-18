"use client";
import { THEMES } from '@/constants/compiler';
import { useCodeEditorStore } from '@/hooks/use-code-editor-store';
import useMounted from '@/hooks/use-mounted';
import { AnimatePresence, motion } from "framer-motion";
import { CircleOff, Cloud, Github, Laptop, Moon, Palette, Sun } from "lucide-react";
import React, { useEffect, useRef, useState } from 'react'
const THEME_ICONS: Record<string, React.ReactNode> = {
    "vs-dark": <Moon className="size-4" />,
    "vs-light": <Sun className="size-4" />,
    "github-dark": <Github className="size-4" />,
    monokai: <Laptop className="size-4" />,
    "solarized-dark": <Cloud className="size-4" />,
};
export const ThemeSelector = () => {
    const [isOpen, setIsOpen] = useState(false);
    const mounted = useMounted();
    const { theme, setTheme } = useCodeEditorStore();
    const dropdownRef = useRef<HTMLDivElement>(null);
    const currentTheme = THEMES.find((t) => t.id === theme);
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    if (!mounted) return null;

    return (
        <div className="relative" ref={dropdownRef}>
            <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsOpen(!isOpen)}
                className="w-48 group relative flex items-center gap-2 px-4 py-2  hover:bg-dark-500/50 
        rounded-lg transition-all duration-200 border dark:border-muted-foreground hover:border-secondary-foreground"
            >
                {/* hover state bg decorator */}
                <div className="absolute inset-0 bg-gradient-to-r from-cb-500/5 to-cb-300/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" />

                <Palette className="w-4 h-4 dark:text-gray-400 dark:group-hover:text-gray-300 transition-colors" />

                <span className="dark:text-gray-300 min-w-[80px] text-left dark:group-hover:text-white transition-colors">
                    {currentTheme?.label}
                </span>

                {/* color indicator */}

                <div
                    className="relative w-4 h-4 rounded-full border  group-hover:border-gray-500 transition-colors"
                    style={{ background: currentTheme?.color }}
                />
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 mt-2 w-full min-w-[240px]  
             rounded-xl  border bg-white/90 dark:bg-background dark:border-none shadow-2xl py-2 z-50"
                    >
                        <div className="px-2 pb-2 mb-2 border-b border-secondary-foreground dark:border-muted-foreground">
                            <p className=" font-medium  text-secondary-foreground px-2">Select Theme</p>
                        </div>

                        {THEMES.map((t, index) => (
                            <motion.div
                                key={t.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: index * 0.1 }}
                                className='px-2 relative group'

                            >
                                <button
                                    className={`
                                    relative  w-full flex items-center  gap-3 px-3 py-2.5 hover:bg-primary rounded-lg transition-all duration-200
                                    ${theme === t.id ? "bg-green-500/10 text-primary" : "text-secondary-foreground"}
                                  `}
                                    onClick={() => {
                                        setTheme(t.id)
                                        setIsOpen(false);
                                    }}
                                >


                                    {/* icon */}
                                    <div
                                        className={`
                flex items-center justify-center size-8 rounded-lg
                ${theme === t.id ? "bg-primary text-green-200" : "bg-gray-400/50 text-secondary-foreground"}
                group-hover:scale-110 transition-all duration-200
              `}
                                    >
                                        {THEME_ICONS[t.id] || <CircleOff className="w-4 h-4" />}
                                    </div>
                                    {/* label */}
                                    <span className="flex-1 text-left group-hover:text-white transition-colors">
                                        {t.label}
                                    </span>

                                    {/* color indicator */}
                                    <div
                                        className="relative size-4 rounded-full border border-gray-300 
                group-hover:border-gray-500 transition-colors"
                                        style={{ background: t.color }}
                                    />

                                    {/* active theme border */}
                                    {theme === t.id && (
                                        <motion.div
                                            className="absolute inset-0 border-2 border-primary rounded-lg"
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                        />
                                    )}

                                </button>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}