import { EditorPanel } from "../_components/compiler/editor-panel"

const CompilerPage = () => {
    return (
        <div className="container mx-auto p-4">
            <div className="rounded-xl bg-muted ">
                <EditorPanel />
            </div>
        </div>
    )
}

export default CompilerPage