
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SandpackFileExplorer } from '@codesandbox/sandpack-react'

export const ChallengeDescription = () => {
    return (
        <div className="bg-slate-800 h-full p-1 overflow-y-auto remove-scrollbar">
            <Tabs defaultValue="account" className="w-full ">
                <TabsList className=' w-full'>
                    <TabsTrigger value="account" className=''>Description</TabsTrigger>
                    <TabsTrigger value="file">File Explorer</TabsTrigger>
                </TabsList>
                <TabsContent value="account">
                    <div className="">
                        Description
                    </div>
                </TabsContent>
                <TabsContent value="file">
                    <SandpackFileExplorer style={{ height: "100vh" }} />
                </TabsContent>
            </Tabs>
        </div>
    )
}
