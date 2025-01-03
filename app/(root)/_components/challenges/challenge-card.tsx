import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card'
import { sliceText } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import React, { Suspense } from 'react'
export interface Challenge {
    id: string;
    title: string;
    description: string;
    type: string;
    difficulty: 'Starter' | 'Learner' | 'Skilled' | 'Master';
    image: string;
    completionRate?: number;
    estimatedTime?: string;
    participants?: number;
}
export const ChallengeCard = ({
    title,
    description,
    type,
    image,
    difficulty,
    completionRate = 0,
    estimatedTime = '2-3 hours',
    participants = 0,
}: Challenge) => {
    const getDifficultyColor = (difficulty: string) => {
        const colors = {
            Starter: 'bg-blue-700 text-sky-100',
            Learner: 'bg-fuchsia-700 text-fuchsia-200',
            Skilled: 'bg-green-700 text-green-200',
            Master: "bg-red-800 text-red-200"
        };
        return colors[difficulty as keyof typeof colors] || 'bg-gray-500';
    };
    return (
        <Card className="group bg-cardBox bg-cover text-white relative overflow-hidden hover:shadow-xl transition-all duration-300 border-2 border-dark-500  hover:border-[#24AE73]">
            <div className="relative h-48">
                <Image
                    src={image}
                    alt={title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-4 right-4 flex items-center gap-2">
                    <span className={`text-sm font-medium  px-2 py-1 rounded-full ${getDifficultyColor(difficulty)}`}>
                        {difficulty}
                    </span>
                </div>
            </div>
            <div className="p-6 space-y-4">
                <div className="space-y-2">
                    <Link
                        // aria-label={slug}
                        href={`/challenges/${"slug"}`}
                        className="block hover:underline underline-offset-2 capitalize  tracking-wider text-xl md:text-2xl lg:text-3xl font-bold"
                    >
                        {title}
                    </Link>
                    <p className=" text-sm md:text-base text-dark-700 tracking-wide leading-[2rem!important]">
                        {
                            sliceText(description, 120)
                        }
                    </p>
                </div>
                <Button
                    className="w-full bg-[#24AE73] hover:bg-[#1e9862] transition-all duration-300 
                     hover:translate-y-[-2px] active:translate-y-[0px]"
                >
                    Take a challenge 🚀
                </Button>
            </div>

        </Card>
    )
}
