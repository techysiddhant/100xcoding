import React, { Suspense } from 'react'
import { ChallengeCard } from '../_components/challenges/challenge-card';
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
export const challenges: Challenge[] = [
    {
        id: '1',
        title: 'Build a REST API',
        description: 'Create a RESTful API with authentication and CRUD operations using Node.js and Express.',
        type: 'Backend',
        difficulty: 'Learner',
        image: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?q=80&w=2070',
        completionRate: 75,
        estimatedTime: '4-5 hours',
        participants: 1234,
    },
    {
        id: '2',
        title: 'React Shopping Cart',
        description: 'Implement a fully functional shopping cart with React, including state management and checkout.',
        type: 'Frontend',
        difficulty: 'Starter',
        image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=2070',
        completionRate: 85,
        estimatedTime: '2-3 hours',
        participants: 2156,
    },
    {
        id: '3',
        title: 'Real-time Chat App',
        description: 'Build a real-time chat application using WebSocket and modern frontend frameworks.',
        type: 'Full Stack',
        difficulty: 'Master',
        image: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?q=80&w=2070',
        completionRate: 45,
        estimatedTime: '6-8 hours',
        participants: 892,
    },
    {
        id: '4',
        title: 'Data Visualization Dashboard',
        description: 'Create an interactive dashboard using D3.js to visualize complex datasets.',
        type: 'Frontend',
        difficulty: 'Skilled',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070',
        completionRate: 65,
        estimatedTime: '4-5 hours',
        participants: 1567,
    },
    {
        id: '5',
        title: 'Authentication System',
        description: 'Implement a secure authentication system with JWT, OAuth, and role-based access control.',
        type: 'Backend',
        difficulty: 'Learner',
        image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=2070',
        completionRate: 35,
        estimatedTime: '5-6 hours',
        participants: 743,
    },
    {
        id: '6',
        title: 'Responsive Portfolio',
        description: 'Design and develop a responsive portfolio website using modern CSS techniques.',
        type: 'Frontend',
        difficulty: 'Starter',
        image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=2070',
        completionRate: 90,
        estimatedTime: '2-3 hours',
        participants: 3241,
    },
];
const ChallengePage = () => {
    return (
        <div className="container p-3 my-10 mx-auto text-white flex justify-between gap-10 flex-col min-h-[80vh]">
            <div className='space-y-4'>
                <div>
                    <h1 className="text-4xl font-bold">Coding Challenges</h1>
                    <p className="text-slate-400">
                        Test your skills with our collection of programming challenges
                    </p>
                </div>
                <Suspense fallback={<div>Loading</div>}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {challenges &&
                            challenges.map((challenge) => (
                                <ChallengeCard key={challenge.id} {...challenge} />
                            ))}
                    </div>
                    {/* {metadata && metadata?.totalPages > 1 && <Pagination {...metadata} />} */}
                </Suspense>
            </div>
        </div>

    )
}

export default ChallengePage