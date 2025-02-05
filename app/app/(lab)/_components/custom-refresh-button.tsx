"use client";
import { Button } from "@/components/ui/button";
import { useSandpack } from "@codesandbox/sandpack-react";

const CustomRefreshButton = () => {
    const { dispatch, listen, sandpack } = useSandpack();

    const handleRefresh = () => {
        // sends the refresh message to the bundler, should be logged by the listener
        dispatch({ type: "refresh" });
    };


    const handleTest = () => {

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
        <div>
            <Button onClick={handleTest}>
                Run Test
            </Button>
            <button type="button" onClick={handleRefresh}>
                Refresh
            </button>
        </div>

    );
};

export default CustomRefreshButton;