"use client";

import { defineMonacoThemes, LANGUAGE_CONFIG } from "@/constants/compiler";
import { useCodeEditorStore } from "@/hooks/use-code-editor-store";
import { Editor } from "@monaco-editor/react";

export const EditorBox = () => {
    const { language, theme, fontSize, editor, setFontSize, setEditor } = useCodeEditorStore();

    const handleEditorChange = (value: string | undefined) => {
        if (value) localStorage.setItem(`editor-code-${language}`, value);
    };
    return (
        <div className="relative  h-full  group rounded-xl overflow-hidden ring-1 ring-white/[0.05]">
            {/* here check for user */}
            <Editor
                // height="600px"
                language={LANGUAGE_CONFIG[language].monacoLanguage}
                onChange={handleEditorChange}
                theme={theme}
                beforeMount={defineMonacoThemes}
                onMount={(editor) => setEditor(editor)}
                options={{
                    minimap: { enabled: false },
                    fontSize,
                    automaticLayout: true,
                    scrollBeyondLastLine: false,
                    padding: { top: 16, bottom: 16 },
                    renderWhitespace: "selection",
                    fontFamily: '"Fira Code", "Cascadia Code", Consolas, monospace',
                    fontLigatures: true,
                    cursorBlinking: "smooth",
                    smoothScrolling: true,
                    contextmenu: true,
                    renderLineHighlight: "all",
                    lineHeight: 1.6,
                    letterSpacing: 0.5,
                    roundedSelection: true,
                    scrollbar: {
                        verticalScrollbarSize: 8,
                        horizontalScrollbarSize: 8,
                    },
                }}
            />
            {/* for loading show the editor skeleton */}
        </div>

    )
}