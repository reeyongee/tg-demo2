'use client'

import { useRef, useEffect, useLayoutEffect, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import WheelHelper from '@/utils/WheelHelper'
import { useMouse } from './useMouse'
import { useStore } from '@/store/useStore'
import { Project } from '@/data/projects'
// Ensure WavyMaterial is registered (it's registered in FloatingImage, likely globally but better to be safe or import it)
// We'll trust it's registered or import the shader material setup if needed. 
// Actually, `FloatingImage` registers it. If `FloatingListImage` is used alone, we might need to register it here too.
// Let's import the file that does the extend() if possible, or just copy the extend logic.
// For safety, I'll copy the registration logic here too.
import { shaderMaterial } from '@react-three/drei'
import { extend } from '@react-three/fiber'
import { vertexShader, fragmentShader } from './shaders/wavyMaterial'

const WavyMaterial = shaderMaterial(
    {
        uTime: 0,
        uTransition: 0,
        uMap: null,
        uAlpha: 0,
        uResolution: new THREE.Vector2(0, 0),
    },
    vertexShader,
    fragmentShader
)
extend({ WavyMaterial })

export default function FloatingListImage({ project }: { project: Project }) {
    const meshRef = useRef<THREE.Mesh>(null)
    const materialRef = useRef<any>(null)

    // NOTE: Loading ALL textures at once might be heavy?
    // But there are only ~6 projects. Typically okay.
    // We use the mocked image URL.
    const texture = useTexture(project.image)

    const { size, viewport, camera } = useThree()
    const mouse = useMouse()
    const hoveredProject = useStore((state) => state.hoveredProject)
    const transitioningToProject = useStore((state) => state.transitioningToProject)

    // Is this project currently active?
    const isActive = hoveredProject === project.slug
    const isTransitioning = transitioningToProject === project.slug
    const wasActive = useRef(false)
    const wasTransitioning = useRef(false)

    // Physics Constants (Work page values from Main.js)
    const MOUSE_ANGLE_DIVIDER = 50
    const TILT_FACTOR = 0.1

    // Animation State
    const anim = useRef({
        x: 16,      // Reset Start X (from Plane.js reset())
        y: -60,     // Reset Start Y
        z: 40,      // Reset Start Z
        alpha: 0,
        transition: 1, // Full distortion

        // Transition Rotations (The "Twist" animations)
        transRotX: 1,
        transRotY: 1,
        transRotZ: 1,
    })

    // GSAP Context
    useLayoutEffect(() => {
        const ctx = gsap.context(() => { })
        return () => ctx.revert()
    }, [])

    // CHANGE PAGE Animation (when clicking to navigate)
    useEffect(() => {
        if (isTransitioning && !wasTransitioning.current) {
            // CHANGE PAGE ANIMATION - Ref Plane.js changePage()
            // This runs when the user clicks to navigate to this project
            gsap.killTweensOf(anim.current)

            // Start from current visible position (already at center)
            // The "tilt the OTHER way" effect with yoyo
            gsap.to(anim.current, {
                transition: 0.5,       // Slight distortion pulse
                z: 20,                 // Push forward
                transRotX: -0.4,       // Tilt OPPOSITE direction
                transRotY: 0.4,        // Tilt OPPOSITE direction  
                duration: 0.75,
                delay: 0.25,
                repeat: 1,
                yoyo: true,            // Bounce back!
                ease: 'power3.out'
            })

            // Settle to center with new default tilt
            gsap.to(anim.current, {
                y: 0,
                x: 0,
                duration: 2,
                ease: 'power3.inOut'
            })

            // Keep alpha at 1
            gsap.to(anim.current, {
                alpha: 1,
                duration: 2,
                delay: 0.25,
                ease: 'power4.out'
            })
        }
        wasTransitioning.current = isTransitioning
    }, [isTransitioning])

    // Normal hover show/hide animations
    useEffect(() => {
        // Skip normal hide if we're transitioning to project page
        if (isTransitioning) return

        if (isActive && !wasActive.current) {
            // SHOW ANIMATION (Fly In) - Ref Plane.js show()
            gsap.killTweensOf(anim.current)

            gsap.to(anim.current, {
                transition: 0,
                duration: 3,
                ease: 'elastic.out(1, 0.3)'
            })

            gsap.to(anim.current, {
                alpha: 1,
                duration: 0.3
            })

            gsap.to(anim.current, {
                z: 0,
                x: size.width < 1000 ? 0 : -4,
                y: 0,
                transRotZ: 0,
                transRotX: 0,
                transRotY: 0,
                duration: 2,
                ease: 'power4.out'
            })
        }
        else if (!isActive && wasActive.current) {
            // HIDE ANIMATION (Fly Out) - Skip if transitioning
            if (isTransitioning) return

            gsap.killTweensOf(anim.current)

            gsap.to(anim.current, {
                z: -10,
                x: -75,
                y: 100,
                transRotZ: -1,
                transRotX: -1,
                transRotY: -1,
                transition: 1,
                duration: 0.8,
                ease: 'power4.in'
            })

            gsap.to(anim.current, {
                alpha: 0,
                delay: 0,
                duration: 0.5,
                ease: 'power4.out',
                onComplete: () => {
                    anim.current.x = 16
                    anim.current.y = -60
                    anim.current.z = 40
                    anim.current.transRotX = 1
                    anim.current.transRotY = 1
                    anim.current.transRotZ = 1
                    anim.current.transition = 1
                }
            })
        }

        wasActive.current = isActive
    }, [isActive, size.width, isTransitioning])

    useFrame((state, delta) => {
        if (!meshRef.current || !materialRef.current) return

        // Physics Update
        const diffX = mouse.easeX - mouse.easeSlowX
        const diffY = mouse.easeY - mouse.easeSlowY

        const rotX = (THREE.MathUtils.clamp(diffY * TILT_FACTOR, -15, 15) * Math.PI) / MOUSE_ANGLE_DIVIDER
        const rotY = (-THREE.MathUtils.clamp(diffX * TILT_FACTOR, -15, 15) * Math.PI) / MOUSE_ANGLE_DIVIDER

        // Scroll influence?
        // Reference Plane.js render(): 
        // "index" -> (scrollTop - pageHeight) / 8 ... 
        // We'll ignore complex scroll offset for now and focus on visual hover.

        // Apply Rotations
        // rotX + (-Math.PI / 6) * transRotX
        meshRef.current.rotation.x = rotX + (-Math.PI / 6 * anim.current.transRotX)
        meshRef.current.rotation.y = rotY + (Math.PI / 5 * anim.current.transRotY)

        // Default Z tilt
        // rotZ + (-Math.PI / 6) * transRotZ
        const defaultRotZ = Math.PI / 20
        meshRef.current.rotation.z = defaultRotZ + (-Math.PI / 6 * anim.current.transRotZ)

        // Position
        meshRef.current.position.x = anim.current.x
        meshRef.current.position.y = anim.current.y
        meshRef.current.position.z = anim.current.z

        // Shader
        materialRef.current.uTime += delta
        materialRef.current.uAlpha = anim.current.alpha
        materialRef.current.uTransition = anim.current.transition
        // Note: scroll velocity also affects transition in reference, but here the 'transition' uniform is heavily driven by the enter/exit animation.
    })

    // Dimensions (Same as FloatingImage to match scale)
    const width = 60
    const height = width * 1.25

    return (
        <mesh ref={meshRef}>
            <planeGeometry args={[width, height, 64, 64]} />
            <wavyMaterial
                ref={materialRef}
                uMap={texture}
                transparent
                toneMapped={false}
            />
        </mesh>
    )
}
