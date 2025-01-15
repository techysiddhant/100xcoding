import Image from 'next/image'

export const Logo = () => {
    return (
        <Image src={"/logo.svg"} alt="100xcoding logo" width={200} height={50} />
    )
}