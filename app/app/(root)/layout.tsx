import { Footer } from '@/components/footer'
import { Navbar } from '@/components/navbar'
import React from 'react'

const RootLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="flex flex-col min-h-screen bg-background dark:bg-background">
            <Navbar />
            <main className="flex-1 bg-background dark:bg-background">
                {children}
            </main>
            <Footer />
        </div>
    )
}

export default RootLayout