"use client";

import { useState } from "react";
import { ShareIcon, X } from "lucide-react";
import { useCodeEditorStore } from "@/hooks/use-code-editor-store";
import { toast } from "sonner";
import { motion } from "framer-motion";

import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button";
export const ShareSnippetDialog = () => {
    const [title, setTitle] = useState("");
    const [isSharing, setIsSharing] = useState(false);
    const { language, getCode } = useCodeEditorStore();
    // const createSnippet = useMutation(api.snippets.createSnippet);
    const handleShare = async (e: React.FormEvent) => {
        e.preventDefault();

        setIsSharing(true);

        try {
            const code = getCode();
            // await createSnippet({ title, language, code });
            // onClose();
            setTitle("");
            toast.success("Snippet shared successfully");
        } catch (error) {
            // console.log("Error creating snippet:", error);
            toast.error("Error creating snippet");
        } finally {
            setIsSharing(false);
        }
    };
    return (
        <>
            <Dialog>
                <DialogTrigger asChild>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="inline-flex group items-center gap-2 px-4 py-2.5 rounded-lg overflow-hidden border border-primary hover:bg-primary hover:border-green-700/50  opacity-90 hover:opacity-100 transition-opacity"
                    >
                        <ShareIcon className="size-4 text-secondary-foreground group-hover:text-white" />
                        <span className="text-sm font-medium text-secondary-foreground group-hover:text-white">Share</span>
                    </motion.button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Share Snippet</DialogTitle>

                    </DialogHeader>
                    <div className="">
                        <Label htmlFor="name" className="text-right">
                            Snippet Title
                        </Label>
                        <Input id="name" value="Pedro Duarte" className="col-span-3" />
                    </div>
                    <DialogFooter>
                        <Button type="submit">Share</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </>
    )
}