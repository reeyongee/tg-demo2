'use client'

import React, { useRef, useEffect, useState } from 'react'
import gsap from 'gsap'

export default function TransitionCanvas({ color }: { color: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    // State to track if we are currently transitioning (defaults to true on mount)
    const [active, setActive] = useState(true)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // Visual State
        const state = { progress: 0 } // 0 = Full Cover, 1 = Fully Revealed

        // Resize Handler
        const resize = () => {
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
            draw()
        }

        const draw = () => {
            const w = canvas.width
            const h = canvas.height

            ctx.clearRect(0, 0, w, h)
            ctx.fillStyle = color

            // Logic from transition.vue:
            // transition = -0.5 + this.transition * 2 (maps 0..1 to -0.5..1.5)
            // actually let's implement the wipe logic simply:
            // We want to wipe from BOTTOM to TOP? Or Top to Bottom?
            // Reference: rect(0, h, w, top). 

            // Let's implement a simple curve wipe up.
            // progress 0 -> Full screen filled.
            // progress 1 -> Empty (wiped up)

            const p = state.progress
            const height = h * (1 - p) // Height of the colored block

            // Curve factor
            // We want a curve that bows out?
            const curve = Math.sin(p * Math.PI) * 100 // bulge

            ctx.beginPath()
            ctx.moveTo(0, 0) // Top Left (Start empty?)
            // Wait, if it's FULL, it covers everything.

            // Let's try drawing the "Remaining" part (Color)
            // We want to clear the TOP part.

            // Draw the colored block at the bottom?
            // No, typically reveals from bottom up or top down.
            // Reference wipes UP? "transition" increases.

            // Let's match visual intuition:
            // Start: Fill Screen.
            // End: Fill Nothing (y > height).

            const y = h * p // The top edge of the wipe moves down? Or Up? 
            // If y moves down, we reveal from top.

            // Let's draw the shape that IS the color.
            // It starts at y and goes to h.
            ctx.moveTo(0, y)
            // Curve logic:
            ctx.quadraticCurveTo(w / 2, y + curve, w, y)
            ctx.lineTo(w, h)
            ctx.lineTo(0, h)
            ctx.fill()
        }

        window.addEventListener('resize', resize)
        resize()

        // Animation Sequence (Reveal)
        // Delay slightly to match the previous page's "Fill" timing?
        // Actually, assume previous page filled it 100%. We start at 100% full (p=0).
        const tl = gsap.timeline({
            onUpdate: draw,
            onComplete: () => {
                setActive(false)
            }
        })

        tl.to(state, {
            progress: 1,
            duration: 2,
            ease: 'power2.inOut',
            delay: 0.2
        })

        return () => {
            window.removeEventListener('resize', resize)
            tl.kill()
        }
    }, [color])

    if (!active) return null

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-[100]"
        />
    )
}
