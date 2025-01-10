import React from 'react'
import { Header } from '../_components/compiler/header'
import { EditorPanel } from '../_components/compiler/editor-panel'
import { OutputPanel } from '../_components/compiler/output-panel'

const CompilerPage = () => {
    return (
        <div className="max-w-[1800px] mx-auto p-4">
            <Header />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <EditorPanel />
                <OutputPanel />
            </div>
        </div>
    )
}

export default CompilerPage