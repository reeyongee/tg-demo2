'use client'

import React, { useRef, useEffect } from 'react'
import WorkItem from './WorkItem'
import { PROJECTS } from '@/data/projects'
import gsap from 'gsap'
import { useStore } from '@/store/useStore'

export default function WorkList() {
    const colRef1 = useRef<HTMLUListElement>(null)
    const colRef2 = useRef<HTMLUListElement>(null)
    const colRef3 = useRef<HTMLUListElement>(null)

    // Columns separation
    const col1Projects = PROJECTS.filter((_, i) => i % 3 === 0)
    const col2Projects = PROJECTS.filter((_, i) => i % 3 === 1)
    const col3Projects = PROJECTS.filter((_, i) => i % 3 === 2)

    // Use Lenis scroll for parallax
    useEffect(() => {
        // We can hook into GSAP ticker or useStore subscriber if we want strict parallax
        // For now, simpler CSS based staggering or basic scroll listener might be enough?
        // Reference Plane.js uses 'render' loop. 
        // Work.vue uses 'tick(scrollTop)'.

        // Let's implement basic entrance animation first
        const items = document.querySelectorAll('.works-container')
        gsap.fromTo(items,
            { opacity: 0, y: 100 },
            { opacity: 1, y: 0, duration: 1.5, stagger: 0.1, ease: 'power4.out', delay: 0.5 }
        )
    }, [])

    return (
        <ul className="flex flex-wrap justify-between w-full max-w-[1400px] mx-auto pt-[20vh] px-4">
            {/* Column 1 - Top aligned */}
            <li ref={colRef1} className="w-full md:w-[28%] mt-[35vh]">
                <div className="works-container">
                    {col1Projects.map(p => <WorkItem key={p.id} project={p} />)}
                </div>
            </li>

            {/* Column 2 - Middle aligned */}
            <li ref={colRef2} className="w-full md:w-[28%] mt-[15vh]">
                <div className="works-container">
                    {col2Projects.map(p => <WorkItem key={p.id} project={p} />)}
                </div>
            </li>

            {/* Column 3 - Bottom aligned */}
            <li ref={colRef3} className="w-full md:w-[28%] mt-[55vh]">
                <div className="works-container">
                    {col3Projects.map(p => <WorkItem key={p.id} project={p} />)}
                </div>
            </li>
        </ul>
    )
}
