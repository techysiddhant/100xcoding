"use client";
import { ShareIcon } from "lucide-react";
import { useCodeEditorStore } from "@/hooks/use-code-editor-store";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { addSnippet } from "@/actions/snippet";
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod";
import { snippetSchema } from "@/lib/zod";
import { Form } from "@/components/ui/form";
import { CustomFormField } from "@/components/custom-form-field";
import { FormFieldType } from "@/types";
import { LoadingButton } from "@/components/loading-button";
export const ShareSnippetDialog = () => {
    const { language, getCode } = useCodeEditorStore();
    const form = useForm<z.infer<typeof snippetSchema>>({
        resolver: zodResolver(snippetSchema),
        defaultValues: {
            title: "",
        },
    })
    const onSubmit = async (values: z.infer<typeof snippetSchema>) => {

        try {
            const code = getCode();
            const title = values.title;
            await addSnippet({ language, code, title });
            toast.success("Snippet shared successfully");
            form.reset();
        } catch (error) {
            toast.error("Error creating snippet");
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
                    <div>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <CustomFormField fieldType={FormFieldType.INPUT} control={form.control}
                                    name="title"
                                    label="Title"
                                    placeholder="Enter Snippet Title" />
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <LoadingButton type="submit">Share</LoadingButton>
                                    </DialogClose>
                                </DialogFooter>
                            </form>
                        </Form>
                    </div>

                </DialogContent>
            </Dialog>

        </>
    )
}