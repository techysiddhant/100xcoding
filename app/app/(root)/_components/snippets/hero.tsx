"use client";
import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";

export const Hero = () => {
    return (
        <div className="text-center max-w-3xl mx-auto mb-16">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r
             from-green-600 to-emerald-500 text-sm text-white mb-6"
            >
                <BookOpen className="w-4 h-4" />
                Community Code Library
            </motion.div>
            <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-4xl md:text-5xl font-bold bg-gradient-to-r dark:from-gray-100 dark:to-gray-300 from-slate-800 to-black    text-transparent bg-clip-text mb-6"
            >
                Discover & Share Code Snippets
            </motion.h1>
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-lg dark:text-gray-400 text-muted-foreground mb-8 "
            >
                Explore a curated collection of code snippets from the community
            </motion.p>
        </div>
    )
}
