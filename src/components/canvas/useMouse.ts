import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Global singleton to match reference's MouseHelper.js behavior across components
const mouse = {
    x: 0,
    y: 0,
    easeX: 0,
    easeY: 0,
    easeSlowX: 0,
    easeSlowY: 0
}

// Initialize listener once (checking for window)
if (typeof window !== 'undefined') {
    mouse.x = window.innerWidth / 2
    mouse.y = window.innerHeight / 2
    mouse.easeX = mouse.x
    mouse.easeY = mouse.y
    mouse.easeSlowX = mouse.x
    mouse.easeSlowY = mouse.y

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX
        mouse.y = e.clientY
    }, { passive: true })
}

export function useMouse() {
    const { size } = useThree()

    useFrame(() => {
        // Exact damping math from MouseHelper.js tick()
        // dX = this.x - this.easeX
        // this.easeX += dX / 10
        const dX = mouse.x - mouse.easeX
        const dY = mouse.y - mouse.easeY

        // dSlowX = this.x - this.easeSlowX
        // this.easeSlowX += dSlowX / 20
        const dSlowX = mouse.x - mouse.easeSlowX
        const dSlowY = mouse.y - mouse.easeSlowY

        mouse.easeX += dX / 10
        mouse.easeY += dY / 10
        mouse.easeSlowX += dSlowX / 20
        mouse.easeSlowY += dSlowY / 20
    })

    // Expose the raw object directly for performance reading in other hooks
    return mouse
}
