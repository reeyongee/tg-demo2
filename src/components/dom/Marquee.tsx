'use client'

import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import WheelHelper from '@/utils/WheelHelper'

interface MarqueeProps {
    text: string
    repeat?: number
}

export default function Marquee({ text, repeat = 4 }: MarqueeProps) {
    const containerRef = useRef<HTMLDivElement>(null)
    const innerRef = useRef<HTMLDivElement>(null)

    // Skew State for inertia (Visual only)
    const skewState = useRef({ current: 0 })

    useEffect(() => {
        // Entrance animation
        const ctx = gsap.context(() => {
            gsap.fromTo(
                innerRef.current,
                { y: '110%', opacity: 0 },
                {
                    y: '0%',
                    opacity: 1,
                    duration: 1.5,
                    ease: 'power4.out',
                    delay: 0.2,
                }
            )
        }, containerRef)

        return () => ctx.revert()
    }, [])

    useEffect(() => {
        let xPercent = 0
        let loopId: number

        const animate = () => {
            // 1. Infinite Loop Logic
            if (xPercent <= -100) xPercent = 0
            if (xPercent > 0) xPercent = -100

            // 2. Velocity Logic from Reference Title.vue
            // Reference: this.id += 2 + Math.abs(WheelHelper.deltaEase) / 2
            // Implies: Base Delta = 2px. Turbo = DeltaEase / 2.

            // We convert this to our percentage system.
            // Base Speed: 0.05 (calibrated to appear as steady walk)
            // Turbo Factor: We need to match the ratio.
            // Reference Ratio: TurboMax (60/2 = 30) / Base (2) = 15x.

            const baseSpeed = 0.08
            // Max DeltaEase is 60. 
            // We want Max Turbo to be 15 * Base = 1.2
            // 60 * K = 1.2 => K = 0.02

            const acceleration = Math.abs(WheelHelper.deltaEase) * 0.02

            xPercent -= (baseSpeed + acceleration)

            // 3. Skew Logic
            // Keep existing logic but drive with WheelHelper for consistency
            const targetSkew = Math.max(Math.min(WheelHelper.deltaEase * 0.5, 15), -15)
            skewState.current.current = gsap.utils.interpolate(
                skewState.current.current,
                targetSkew,
                0.1
            )

            if (innerRef.current) {
                innerRef.current.style.transform = `translate3d(${xPercent}%, 0, 0) skewX(${-skewState.current.current}deg)`
            }

            loopId = requestAnimationFrame(animate)
        }

        loopId = requestAnimationFrame(animate)
        return () => cancelAnimationFrame(loopId)
    }, []) // Removed lenis dependency as we use global WheelHelper

    return (
        <div
            ref={containerRef}
            className="relative w-full overflow-hidden whitespace-nowrap py-10 z-0 mix-blend-difference pointer-events-none opacity-40"
        >
            <div ref={innerRef} className="flex relative will-change-transform opacity-0">
                {Array.from({ length: repeat }).map((_, i) => (
                    <span
                        key={i}
                        className="text-[18vw] leading-[0.85] uppercase px-4 text-white block"
                        style={{ fontFamily: 'var(--font-orpheus), serif' }}
                    >
                        {text}
                    </span>
                ))}
            </div>
        </div>
    )
}
