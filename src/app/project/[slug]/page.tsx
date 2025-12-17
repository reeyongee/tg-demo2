'use client'

import Marquee from '@/components/dom/Marquee'
import ImageTrail from '@/components/dom/ImageTrail'
import { useParams } from 'next/navigation'
import { PROJECTS } from '@/data/projects'
import TransitionCanvas from '@/components/dom/TransitionCanvas'
import { useStore } from '@/store/useStore'

export default function ProjectPage() {
    const params = useParams()
    const slug = params?.slug as string
    const trailEnabled = useStore((state) => state.trailEnabled)
    const toggleTrail = useStore((state) => state.toggleTrail)

    // Lookup project
    const project = PROJECTS.find(p => p.slug === slug)
    const currentProject = project || PROJECTS[0]

    const title = currentProject.title.toUpperCase()

    return (
        <div className='relative w-full min-h-screen text-white'>
            {/* Trail Toggle Button - Upper Right */}
            <button
                onClick={toggleTrail}
                className='fixed top-6 right-6 z-50 px-4 py-2 text-xs uppercase tracking-widest 
                           bg-white/10 hover:bg-white/20 border border-white/20 
                           backdrop-blur-sm rounded transition-all duration-200'
                style={{ fontFamily: 'var(--font-orpheus)' }}
            >
                Trail: {trailEnabled ? 'On' : 'Off'}
            </button>

            {/* Image Trail Effect - beneath 3D scene */}
            {trailEnabled && <ImageTrail imageSrc={currentProject.image} />}

            {/* Page Transition Reveal Effect */}
            <TransitionCanvas color={currentProject.color} />

            {/* Header Section */}
            <div className='h-screen w-full flex flex-col justify-center items-center relative overflow-hidden'>
                {/* 3D Scene is now rendered by PersistentScene in SceneCanvas at layout level */}

                {/* Marquee Title - Background */}
                <div className='relative z-0 w-full origin-center pointer-events-none select-none opacity-40'>
                    <Marquee text={title} repeat={6} />
                </div>
            </div>

            {/* Content Section */}
            <div className='min-h-screen w-full container mx-auto px-4 py-24 z-20 relative bg-black'>
                <h2 className='text-4xl mb-8 font-light' style={{ fontFamily: 'var(--font-orpheus)', color: currentProject.color }}>
                    {currentProject.title}
                </h2>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-12 text-lg text-zinc-400 font-light leading-relaxed'>
                    <div>
                        <p className="mb-6">
                            {currentProject.title}'s purpose is ultimately to delight fashion and luxury lovers with an audacious Parisian mindset & a daring ultra-selective range of products.
                        </p>
                        <p>
                            Windows to create a dialogue, offering different journeys, stories, moods, attitudes that always surprise. Windows as works of art, featuring products that reflect a distinct point of view.
                        </p>
                    </div>
                    <div>
                        <ul className='space-y-4 border-l border-zinc-800 pl-6 list-none'>
                            <li><span className="block text-xs uppercase tracking-widest text-zinc-600 mb-1">Role</span>Art Direction, Interface Design</li>
                            <li><span className="block text-xs uppercase tracking-widest text-zinc-600 mb-1">Client</span>{currentProject.title} Paris</li>
                            <li><span className="block text-xs uppercase tracking-widest text-zinc-600 mb-1">Year</span>2023</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}

