import BlurImage from '../../../components/blur-image'
import { placeholderBlurhash } from '../../../lib/utils'
import poster from '../../../public/100xcoding-auth-image.webp'
const AuthLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className='bg-muted dark:bg-background justify-center  flex h-screen overflow-hidden'>
            <div className="container   mx-auto py-10 remove-scrollbar overflow-y-scroll ">
                {children}
            </div>

            <BlurImage
                src={poster}
                className="object-cover max-w-[70%] w-full hidden md:block "

                width={500}
                height={1000}
                alt={"thumbnail-poster"} blurDataURL={placeholderBlurhash} />
            {/* <Image
                src="https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa"
                width={1000}
                height={1000}
                className="object-cover max-w-[70%] w-full hidden md:block "
                // placeholder="blur"
                alt="poster"
            /> */}
        </div>
    )
}

export default AuthLayout