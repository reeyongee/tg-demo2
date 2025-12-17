'use client'

import { useRef, useEffect, useCallback } from 'react'
import Image from 'next/image'
import gsap from 'gsap'

interface ImageTrailProps {
    imageSrc: string
    poolSize?: number
    threshold?: number
}

// Linear interpolation
const lerp = (a: number, b: number, n: number) => (1 - n) * a + n * b

export default function ImageTrail({
    imageSrc,
    poolSize = 8,  // Reduced from 12 for better performance
    threshold = 80  // Slightly higher threshold
}: ImageTrailProps) {
    const containerRef = useRef<HTMLDivElement>(null)
    const imagesRef = useRef<(HTMLDivElement | null)[]>([])
    const imgPosition = useRef(0)
    const zIndexVal = useRef(1)
    const lastMousePos = useRef({ x: 0, y: 0 })
    const cacheMousePos = useRef({ x: 0, y: 0 })
    const mousePos = useRef({ x: 0, y: 0 })
    const rafId = useRef<number | null>(null)

    // Smaller image dimensions
    const imgWidth = 120  // Smaller for better performance
    const imgHeight = 170

    // Region constraint (center area matching 3D image)
    const getRegionBounds = useCallback(() => {
        if (typeof window === 'undefined') return { minX: 0, maxX: 1920, minY: 0, maxY: 1080 }
        const w = window.innerWidth
        const h = window.innerHeight
        return {
            minX: w * 0.2,
            maxX: w * 0.8,
            minY: h * 0.15,
            maxY: h * 0.85
        }
    }, [])

    // Track mouse position
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            mousePos.current = { x: e.clientX, y: e.clientY }  // clientX/Y is faster than pageX/Y
        }
        window.addEventListener('mousemove', handleMouseMove, { passive: true })
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [])

    // Show next image in pool
    const showNextImage = useCallback(() => {
        const imgWrapper = imagesRef.current[imgPosition.current]
        if (!imgWrapper) return

        // Check if mouse is within region
        const bounds = getRegionBounds()
        if (
            mousePos.current.x < bounds.minX ||
            mousePos.current.x > bounds.maxX ||
            mousePos.current.y < bounds.minY ||
            mousePos.current.y > bounds.maxY
        ) {
            return
        }

        gsap.killTweensOf(imgWrapper)

        // Use GSAP with force3D for GPU acceleration
        gsap.set(imgWrapper, {
            opacity: 1,
            scale: 1,
            zIndex: zIndexVal.current,
            x: cacheMousePos.current.x - imgWidth / 2,
            y: cacheMousePos.current.y - imgHeight / 2,
            force3D: true
        })

        // Single timeline with optimized settings
        gsap.to(imgWrapper, {
            x: mousePos.current.x - imgWidth / 2,
            y: mousePos.current.y - imgHeight / 2,
            duration: 1,
            ease: 'power3.out',
            force3D: true
        })

        gsap.to(imgWrapper, {
            opacity: 0,
            scale: 1.3,
            duration: 0.6,
            delay: 0.4,
            ease: 'power2.out',
            force3D: true
        })

        zIndexVal.current++
        imgPosition.current = (imgPosition.current + 1) % poolSize
    }, [poolSize, imgWidth, imgHeight, getRegionBounds])

    // Animation loop - optimized
    useEffect(() => {
        let lastTime = 0
        const targetFPS = 60
        const frameInterval = 1000 / targetFPS

        const render = (currentTime: number) => {
            // Throttle to target FPS
            const deltaTime = currentTime - lastTime
            if (deltaTime < frameInterval) {
                rafId.current = requestAnimationFrame(render)
                return
            }
            lastTime = currentTime - (deltaTime % frameInterval)

            // Faster lerp for snappier feel
            cacheMousePos.current.x = lerp(
                cacheMousePos.current.x || mousePos.current.x,
                mousePos.current.x,
                0.2
            )
            cacheMousePos.current.y = lerp(
                cacheMousePos.current.y || mousePos.current.y,
                mousePos.current.y,
                0.2
            )

            // Check distance from last spawn position
            const dx = mousePos.current.x - lastMousePos.current.x
            const dy = mousePos.current.y - lastMousePos.current.y
            const distance = dx * dx + dy * dy  // Skip sqrt for performance

            if (distance > threshold * threshold) {
                showNextImage()
                lastMousePos.current = { ...mousePos.current }
            }

            rafId.current = requestAnimationFrame(render)
        }

        rafId.current = requestAnimationFrame(render)
        return () => {
            if (rafId.current) cancelAnimationFrame(rafId.current)
        }
    }, [threshold, showNextImage])

    return (
        <div
            ref={containerRef}
            className="fixed inset-0 z-[1] pointer-events-none overflow-hidden"
            style={{ contain: 'strict' }}  // CSS containment for better performance
        >
            {Array(poolSize).fill(null).map((_, i) => (
                <div
                    key={i}
                    ref={(el) => { imagesRef.current[i] = el }}
                    className="absolute top-0 left-0 opacity-0"
                    style={{
                        width: imgWidth,
                        height: imgHeight,
                        willChange: 'transform, opacity',
                        backfaceVisibility: 'hidden',
                        transform: 'translate3d(0, 0, 0)'  // Force GPU layer
                    }}
                >
                    <Image
                        src={imageSrc}
                        alt=""
                        fill
                        sizes={`${imgWidth}px`}
                        className="object-cover"
                        priority={i < 2}
                        loading={i < 2 ? 'eager' : 'lazy'}
                    />
                </div>
            ))}
        </div>
    )
}


