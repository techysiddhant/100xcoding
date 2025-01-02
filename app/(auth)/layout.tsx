import Image from 'next/image'
import React from 'react'

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className='bg-dark-300 justify-center text-white flex h-screen overflow-hidden'>
            <div className="container flex flex-col justify-center  mx-auto py-10 remove-scrollbar overflow-y-scroll ">
                {children}
            </div>
            <Image
                src="https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa"
                width={1000}
                height={1000}
                className="object-cover max-w-[70%] w-full hidden md:block "
                // placeholder="blur"
                alt="poster"
            />
        </div>
    )
}

export default AuthLayout