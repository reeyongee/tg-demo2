'use client'

import { useRef, useEffect, useLayoutEffect } from 'react'
import { useFrame, useThree, extend } from '@react-three/fiber'
import { useTexture, shaderMaterial, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import WheelHelper from '@/utils/WheelHelper'
import { vertexShader, fragmentShader } from './shaders/wavyMaterial'
import { useMouse } from './useMouse'
import { useStore } from '@/store/useStore'

// --- Shader Material ---
const WavyMaterial = shaderMaterial(
    {
        uTime: 0,
        uTransition: 0,
        uMap: null,
        uAlpha: 1,
        uResolution: new THREE.Vector2(0, 0),
    },
    vertexShader,
    fragmentShader
)
extend({ WavyMaterial })

declare global {
    namespace JSX {
        interface IntrinsicElements {
            wavyMaterial: any
        }
    }
}

export default function FloatingImage({ url }: { url: string }) {
    const meshRef = useRef<THREE.Mesh>(null)
    const materialRef = useRef<any>(null)
    const cameraRef = useRef<THREE.PerspectiveCamera>(null)

    // Use the URL passed as prop (from PROJECTS data)
    const texture = useTexture(url)

    const { viewport, size } = useThree()
    const mouse = useMouse()

    // Check if we're coming from work page transition
    const transitioningToProject = useStore((state) => state.transitioningToProject)
    const setTransitioningToProject = useStore((state) => state.setTransitioningToProject)
    const isFromWorkPage = useRef(transitioningToProject !== null)

    // Constants (Visual Tuning) - Project page values
    const CAMERA_Z = 100   // Zoomed in for project page
    const MOUSE_POS_COEF = 0.2  // Reduced parallax for project page
    const MOUSE_ANGLE_DIVIDER = 100
    const TILT_FACTOR = 0.1

    // If coming from work page, start already centered
    // If not, start from fly-in position
    const anim = useRef({
        x: isFromWorkPage.current ? 0 : 16,
        y: isFromWorkPage.current ? 0 : -60,
        z: isFromWorkPage.current ? 0 : 40,
        alpha: isFromWorkPage.current ? 1 : 0,
        rotateMix: isFromWorkPage.current ? 0 : 1
    })

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            if (isFromWorkPage.current) {
                // Coming from work page - image is already visible, just settle
                // Clear the transition state after a moment
                setTimeout(() => {
                    setTransitioningToProject(null)
                }, 500)

                // No fly-in needed, just ensure settled state
                gsap.to(anim.current, {
                    x: 0, y: 0, z: 0, rotateMix: 0,
                    duration: 1, ease: 'power3.out'
                })
            } else {
                // Normal entry - do full fly-in animation
                anim.current.alpha = 0
                anim.current.x = 16
                anim.current.y = -60
                anim.current.z = 40

                gsap.to(anim.current, {
                    alpha: 1,
                    duration: 1.5,
                    ease: 'power2.inOut',
                    onUpdate: () => {
                        if (materialRef.current) materialRef.current.uAlpha = anim.current.alpha
                    }
                })
                gsap.to(anim.current, {
                    x: 0, y: 0, z: 0, rotateMix: 0,
                    duration: 2.5, ease: 'power4.out', delay: 0.1
                })
            }
        })
        return () => ctx.revert()
    }, [setTransitioningToProject])

    useEffect(() => {
        if (cameraRef.current) {
            cameraRef.current.position.z = CAMERA_Z
            cameraRef.current.updateProjectionMatrix()
        }
    }, [])

    useFrame((state, delta) => {
        if (!meshRef.current || !materialRef.current || !cameraRef.current) return

        // Shader distortion from wheel
        const scrollInfluence = Math.abs(WheelHelper.deltaEase) * 0.08
        materialRef.current.uTransition = scrollInfluence
        materialRef.current.uTime += delta

        // Calculate visible dimensions
        const vFOV = (cameraRef.current.fov * Math.PI) / 180
        const visibleHeight = 2 * Math.tan(vFOV / 2) * Math.abs(CAMERA_Z)
        const visibleWidth = visibleHeight * (size.width / size.height)

        // Camera parallax
        const targetCameraX = -((mouse.easeX - size.width / 2) / size.width) * visibleWidth * MOUSE_POS_COEF
        const targetCameraY = ((mouse.easeY - size.height / 2) / size.height) * visibleHeight * MOUSE_POS_COEF
        cameraRef.current.position.x = targetCameraX
        cameraRef.current.position.y = targetCameraY

        // Tilt based on mouse movement
        const diffX = mouse.easeX - mouse.easeSlowX
        const diffY = mouse.easeY - mouse.easeSlowY
        const baseRotX = (THREE.MathUtils.clamp(diffY * TILT_FACTOR, -15, 15) * Math.PI) / MOUSE_ANGLE_DIVIDER
        const baseRotY = (-THREE.MathUtils.clamp(diffX * TILT_FACTOR, -15, 15) * Math.PI) / MOUSE_ANGLE_DIVIDER

        // Apply entry animation rotation mix
        const entryRotX = (-Math.PI / 6) * anim.current.rotateMix
        const entryRotY = (Math.PI / 5) * anim.current.rotateMix
        const entryRotZ = (-Math.PI / 6) * anim.current.rotateMix
        const defaultRotZ = Math.PI / 20

        meshRef.current.rotation.x = baseRotX + entryRotX
        meshRef.current.rotation.y = baseRotY + entryRotY
        meshRef.current.rotation.z = defaultRotZ + entryRotZ

        // Position
        meshRef.current.position.x = anim.current.x
        meshRef.current.position.y = anim.current.y
        meshRef.current.position.z = anim.current.z

        // Alpha
        materialRef.current.uAlpha = anim.current.alpha
    })

    // Dimensions
    const width = 60
    const height = width * 1.25

    return (
        <>
            <PerspectiveCamera makeDefault ref={cameraRef} fov={60} position={[0, 0, CAMERA_Z]} />
            <mesh ref={meshRef}>
                <planeGeometry args={[width, height, 64, 64]} />
                <wavyMaterial
                    ref={materialRef}
                    uMap={texture}
                    transparent
                    toneMapped={false}
                />
            </mesh>
        </>
    )
}
