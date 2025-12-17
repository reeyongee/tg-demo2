'use client'

import { useRef, useEffect } from 'react'
import { useFrame, useThree, extend } from '@react-three/fiber'
import { PerspectiveCamera, useTexture, shaderMaterial } from '@react-three/drei'
import { usePathname } from 'next/navigation'
import { PROJECTS } from '@/data/projects'
import { useStore } from '@/store/useStore'
import { useMouse } from './useMouse'
import { SceneAnimator, PlaneAnimator } from './SceneAnimator'
import gsap from 'gsap'
import * as THREE from 'three'
import { vertexShader, fragmentShader } from './shaders/wavyMaterial'

// Register shader material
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

// Single persistent image component - reads from PlaneAnimator, no React effects for animation
function PersistentImage({ project, animator }: { project: typeof PROJECTS[0], animator: PlaneAnimator }) {
    const meshRef = useRef<THREE.Mesh>(null)
    const materialRef = useRef<any>(null)
    const texture = useTexture(project.image)
    const { size } = useThree()
    const mouse = useMouse()
    const pathname = usePathname()
    const lenis = useStore((state) => state.lenis)

    // Update animator with current dimensions
    useEffect(() => {
        animator.resize(size.width, size.height)
    }, [size.width, size.height, animator])

    // Update route name when pathname changes
    useEffect(() => {
        const routeName = pathname === '/work' ? 'work' : pathname?.startsWith('/project/') ? 'project' : 'index'
        animator.setRouteName(routeName)
    }, [pathname, animator])

    // Render loop - apply animator state to mesh
    useFrame((state, delta) => {
        if (!meshRef.current || !materialRef.current) return

        const isOnWorkPage = pathname === '/work'
        const mouseAngleDivider = isOnWorkPage ? 50 : 100

        // Get scroll for project page
        const scrollTop = lenis?.scroll || (typeof window !== 'undefined' ? window.scrollY : 0)
        const isOnThisProjectPage = pathname === `/project/${project.slug}`
        const scrollYOffset = isOnThisProjectPage ? scrollTop / 10 : 0
        const scrollRotY = isOnThisProjectPage ? scrollTop / 2000 : 0

        // Mouse-based rotation
        const diffX = mouse.easeX - mouse.easeSlowX
        const diffY = mouse.easeY - mouse.easeSlowY
        const rotX = (THREE.MathUtils.clamp(diffY * 0.1, -15, 15) * Math.PI) / mouseAngleDivider
        const rotY = (-THREE.MathUtils.clamp(diffX * 0.1, -15, 15) * Math.PI) / mouseAngleDivider

        // Apply animator state to mesh (animator state is updated by GSAP)
        meshRef.current.position.x = animator.positionX
        meshRef.current.position.y = animator.positionY + scrollYOffset
        meshRef.current.position.z = animator.positionZ

        meshRef.current.rotation.x = rotX + (-Math.PI / 6) * animator.transitionRotX
        meshRef.current.rotation.y = rotY + (Math.PI / 5) * animator.transitionRotY + scrollRotY
        meshRef.current.rotation.z = animator.rotZ + (-Math.PI / 6) * animator.transitionRotZ

        materialRef.current.uTime += delta
        materialRef.current.uAlpha = animator.alpha
        materialRef.current.uTransition = animator.transition
    })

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

export default function PersistentScene() {
    const cameraRef = useRef<THREE.PerspectiveCamera>(null)
    const mouse = useMouse()
    const { size } = useThree()
    const pathname = usePathname()
    const setSceneAnimator = useStore((state) => state.setSceneAnimator)
    const sceneAnimator = useStore((state) => state.sceneAnimator)

    // Create SceneAnimator once on mount
    const animatorRef = useRef<SceneAnimator | null>(null)

    useEffect(() => {
        if (!animatorRef.current) {
            const slugs = PROJECTS.map(p => p.slug)
            animatorRef.current = new SceneAnimator(slugs, false)
            setSceneAnimator(animatorRef.current)
        }
    }, [setSceneAnimator])

    // Update route name when pathname changes
    useEffect(() => {
        if (animatorRef.current) {
            const routeName = pathname === '/work' ? 'work' : pathname?.startsWith('/project/') ? 'project' : 'index'
            animatorRef.current.setRouteName(routeName)
        }
    }, [pathname])

    // Camera animation
    useFrame(() => {
        if (!cameraRef.current || !animatorRef.current) return

        const animator = animatorRef.current

        const vFOV = (cameraRef.current.fov * Math.PI) / 180
        const visibleHeight = 2 * Math.tan(vFOV / 2) * Math.abs(animator.cameraZ)
        const visibleWidth = visibleHeight * (size.width / size.height)

        // Camera parallax
        const targetCameraX = -((mouse.easeX - size.width / 2) / size.width) * visibleWidth * animator.mousePosCoef
        const targetCameraY = ((mouse.easeY - size.height / 2) / size.height) * visibleHeight * animator.mousePosCoef

        cameraRef.current.position.x = targetCameraX
        cameraRef.current.position.y = targetCameraY
        cameraRef.current.position.z = animator.cameraZ
    })

    // Wait for animator to be created
    if (!animatorRef.current) return null

    return (
        <>
            <PerspectiveCamera makeDefault ref={cameraRef} fov={60} position={[0, 0, 150]} />
            {PROJECTS.map((project, i) => (
                <PersistentImage
                    key={project.id}
                    project={project}
                    animator={animatorRef.current!.planes[i]}
                />
            ))}
        </>
    )
}
