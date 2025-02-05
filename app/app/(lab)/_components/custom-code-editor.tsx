"use client";
import { SandpackCodeEditor, SandpackStack, SandpackTests, useSandpack } from "@codesandbox/sandpack-react";
import { EditorFooter } from "./editor-footer";
import { Button } from "@/components/ui/button";
import { useState } from "react";
export const CustomCodeEditor = () => {
    const [showTest, setShowTest] = useState(false);
    const { dispatch, listen, sandpack } = useSandpack();

    const handleRefresh = () => {
        // sends the refresh message to the bundler, should be logged by the listener
        dispatch({ type: "refresh" });
    };


    const handleTest = () => {
        setShowTest(true);
        sandpack.addFile("new.test.tsx", `
            
            
                    import React from "react";
    import { render, screen, fireEvent } from "@testing-library/react";
    import "@testing-library/jest-dom";
    import New from "./New";
    
    describe("New Component", () => {
      it("renders the button", () => {
        render(<New />);
        const buttonElement = screen.getByRole("button", { name: /click me/i });
        expect(buttonElement).toBeInTheDocument();
      });
    
      it("updates the count when the button is clicked", () => {
        render(<New />);
        const buttonElement = screen.getByRole("button", { name: /click me/i });
        const countText = screen.getByText(/count: 0/i);
    
        expect(countText).toBeInTheDocument();
    
        fireEvent.click(buttonElement);
    
        const updatedCountText = screen.getByText(/count: 1/i);
        expect(updatedCountText).toBeInTheDocument();
      });
    });
                    `, true
        )
    }
    return (
        <div className='h-full flex flex-col'>
            <SandpackStack style={{
                height: "100%",
            }}>
                <SandpackCodeEditor style={{ height: showTest ? "60%" : "80%" }}
                    showTabs
                    showLineNumbers={true}
                    showInlineErrors
                    wrapContent
                    closableTabs
                />
                {/* {
                    showTest && <SandpackTests hideTestsAndSupressLogs verbose showVerboseButton={false} style={{ height: "30%" }} />

                } */}
                <SandpackTests hideTestsAndSupressLogs verbose showVerboseButton={false} style={{ height: "30%", display: showTest ? "block" : "none" }} />
                <div className="flex justify-end border z-20">

                    <Button onClick={handleTest}>
                        Run Test
                    </Button>
                    <button type="button" onClick={handleRefresh}>
                        Refresh
                    </button>
                </div>
            </SandpackStack>
        </div>
    )
}
