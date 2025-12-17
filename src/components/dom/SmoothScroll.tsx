'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import { useStore } from '@/store/useStore'

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
    const setLenis = useStore((state) => state.setLenis)

    useEffect(() => {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
        })

        setLenis(lenis)

        function raf(time: number) {
            lenis.raf(time)
            requestAnimationFrame(raf)
        }

        requestAnimationFrame(raf)

        return () => {
            lenis.destroy()
            setLenis(undefined as any)
        }
    }, [setLenis])

    return <>{children}</>
}
