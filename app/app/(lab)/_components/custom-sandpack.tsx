import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from "@/components/ui/resizable";
import {
    SandpackProvider,
    SandpackLayout,
    SandpackPreview,
    SandpackCodeEditor,
    SandpackConsole,
    SandpackFileExplorer,
} from "@codesandbox/sandpack-react";
import { amethyst, cyberpunk } from "@codesandbox/sandpack-themes";
import { CustomCodeEditor } from "./custom-code-editor";
import { ChallengeDescription } from "./challenge-description";
export const CustomSandpack = () => {
    const file = {
        "New.tsx": {
            code: `
                import React, { useState } from "react";
                export default function New(): JSX.Element {
      const [count, setCount] = useState(0);
    
      const handleClick = () => {
        setCount(count + 1);
      };
    
      return (
        <div>
          <button>Click me</button>
          <p>Count: {count}</p>
        </div>
      );
    }
                `

        },

        //     "new.test.tsx": {
        //         code: `
        //                 import React from "react";
        // import { render, screen, fireEvent } from "@testing-library/react";
        // import "@testing-library/jest-dom";
        // import New from "./New";

        // describe("New Component", () => {
        //   it("renders the button", () => {
        //     render(<New />);
        //     const buttonElement = screen.getByRole("button", { name: /click me/i });
        //     expect(buttonElement).toBeInTheDocument();
        //   });

        //   it("updates the count when the button is clicked", () => {
        //     render(<New />);
        //     const buttonElement = screen.getByRole("button", { name: /click me/i });
        //     const countText = screen.getByText(/count: 0/i);

        //     expect(countText).toBeInTheDocument();

        //     fireEvent.click(buttonElement);

        //     const updatedCountText = screen.getByText(/count: 1/i);
        //     expect(updatedCountText).toBeInTheDocument();
        //   });
        // });
        //                 `
        //     }

    }
    return (
        <ResizablePanelGroup className="flex w-full h-full justify-between row-start-2 row-end-3"
            direction="horizontal">
            <SandpackProvider style={{ width: "100%" }} template="react"
                files={file}
                theme={cyberpunk}
                options={{
                    recompileMode: "delayed",
                    recompileDelay: 1000,
                    // autorun: false,
                    // autoReload: false
                }}
                customSetup={{
                    dependencies: {
                        "@testing-library/react": "latest",
                        "@testing-library/jest-dom": "latest",
                        "@testing-library/dom": "latest"
                    }
                }}
            >
                <SandpackLayout style={{ borderRadius: 0 }}>
                    <ResizablePanel collapsible
                        defaultSize={25}
                        className="w-80"
                        ref={null}>
                        <ChallengeDescription />
                        {/* <SandpackFileExplorer /> */}

                    </ResizablePanel>
                    <ResizableHandle withHandle />
                    <ResizablePanel defaultSize={75}
                        className="row-start-2 row-end-3 flex-1">
                        <div className="h-[calc(100vh-50px)] flex w-full gap-[1px]">
                            <ResizablePanelGroup direction="horizontal">
                                <ResizablePanel className="h-full w-full">
                                    <CustomCodeEditor />
                                </ResizablePanel>
                                <ResizableHandle
                                    withHandle
                                    className="w-1  transition-colors hover:bg-gray-600"
                                />
                                <ResizablePanel className=""
                                    collapsible={true}>
                                    <ResizablePanelGroup direction="vertical">
                                        <ResizablePanel
                                            defaultSize={75}
                                            className=""
                                        >
                                            <SandpackPreview
                                                showNavigator
                                                showOpenInCodeSandbox={false}
                                                style={{
                                                    height: "100%",
                                                }}
                                            />
                                        </ResizablePanel>
                                        <ResizableHandle
                                            withHandle
                                            className="h-[0.25rem] bg-dark-200 transition-colors hover:bg-gray-600"
                                        />
                                        <ResizablePanel
                                            defaultSize={30}
                                            collapsible={true}
                                        //   ref={consoleRef}
                                        >
                                            <SandpackConsole
                                                showResetConsoleButton
                                                style={{
                                                    height: "95%",
                                                }}
                                            />
                                        </ResizablePanel>
                                    </ResizablePanelGroup>
                                </ResizablePanel>
                            </ResizablePanelGroup>
                        </div>
                        <SandpackPreview />
                    </ResizablePanel>
                </SandpackLayout>
            </SandpackProvider>
        </ResizablePanelGroup>

    )
}
