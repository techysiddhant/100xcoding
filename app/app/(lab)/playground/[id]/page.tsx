"use client";
import React from 'react'
import { EditorHeader } from '../../_components/editor-header'
import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from "@/components/ui/resizable"
import { ChallengeDescription } from '../../_components/challenge-description'
import { CustomSandpack } from '../../_components/custom-sandpack'

const PlaygroundPage = () => {
    return (
        <div className="relative grid grid-rows-[50px_minmax(0,_1fr)] grid-cols-1 gap-4 h-screen xxl:max-w-screen-xxl mx-auto">
            <EditorHeader />
            <CustomSandpack />
        </div>
    )
}

export default PlaygroundPage