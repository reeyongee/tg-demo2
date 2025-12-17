'use client'

import React, { useRef } from 'react'
import { useRouter } from 'next/navigation'
import gsap from 'gsap'
import Logo from './Logo'
import { useStore } from '@/store/useStore'
import { Project } from '@/data/projects'

export default function WorkItem({ project }: { project: Project }) {
    const router = useRouter()
    const sceneAnimator = useStore((state) => state.sceneAnimator)
    const svgRef = useRef<HTMLDivElement>(null)
    const isAnimating = useRef(false)

    const handleMouseEnter = () => {
        // Imperative: directly call animator method
        sceneAnimator?.onWorkEnter(project.slug)
    }

    const handleMouseLeave = () => {
        // Imperative: directly call animator method
        sceneAnimator?.onWorkLeave(project.slug)
    }

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (isAnimating.current) return
        isAnimating.current = true

        // Imperative: directly call animator method for page transition
        sceneAnimator?.doRouteTransition(project.slug)

        if (svgRef.current) {
            const article = e.currentTarget as HTMLElement
            article.style.zIndex = '200'
            article.style.position = 'relative'
            svgRef.current.style.zIndex = '200'

            gsap.killTweensOf(svgRef.current)

            gsap.to(svgRef.current, {
                scale: 20,
                duration: 1,
                ease: 'power4.inOut',
                onComplete: () => {
                    router.push(`/project/${project.slug}`)
                }
            })
        } else {
            router.push(`/project/${project.slug}`)
        }
    }

    return (
        <article
            className="relative block mb-[200px] w-full cursor-pointer"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={handleClick}
        >
            <div ref={svgRef} className="origin-center w-fit mx-auto relative z-10">
                <Logo
                    fill={project.color}
                    className="w-[100px] h-auto md:w-[150px]"
                />
            </div>
            <h3
                className="text-[40px] text-center mt-4 uppercase font-light leading-none"
                style={{ fontFamily: 'var(--font-orpheus)', color: project.color }}
            >
                {project.title}
            </h3>
        </article>
    )
}
