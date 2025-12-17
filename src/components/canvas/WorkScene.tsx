'use client'

import React, { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import { PROJECTS } from '@/data/projects'
import FloatingListImage from './FloatingListImage'
import { useMouse } from './useMouse'
import { useStore } from '@/store/useStore'
import gsap from 'gsap'
import * as THREE from 'three'

export default function WorkScene() {
    const cameraRef = useRef<THREE.PerspectiveCamera>(null)
    const mouse = useMouse()
    const { size } = useThree()
    const transitioningToProject = useStore((state) => state.transitioningToProject)

    // Camera settings - animated during page transition
    const cameraSettings = useRef({
        z: 150,           // Work page: 150, Project page: 100
        mousePosCoef: 0.8, // Work page: 0.8, Project page: 0.2
    })

    useEffect(() => {
        if (cameraRef.current) {
            cameraRef.current.position.z = cameraSettings.current.z
            cameraRef.current.updateProjectionMatrix()
        }
    }, [])

    // Animate camera settings when transitioning to project page
    useEffect(() => {
        if (transitioningToProject) {
            // Transition camera to project page settings
            // Reference Main.js doRouteTransition()
            gsap.to(cameraSettings.current, {
                z: 100,
                mousePosCoef: 0.2,
                duration: 2,
                ease: 'power3.inOut'
            })
        }
    }, [transitioningToProject])

    // Camera Parallax
    useFrame(() => {
        if (!cameraRef.current) return

        // Calculate visible dimensions at current camera Z
        const vFOV = (cameraRef.current.fov * Math.PI) / 180
        const visibleHeight = 2 * Math.tan(vFOV / 2) * Math.abs(cameraSettings.current.z)
        const visibleWidth = visibleHeight * (size.width / size.height)

        // Camera strafe based on mouse position
        const targetCameraX = -((mouse.easeX - size.width / 2) / size.width) * visibleWidth * cameraSettings.current.mousePosCoef
        const targetCameraY = ((mouse.easeY - size.height / 2) / size.height) * visibleHeight * cameraSettings.current.mousePosCoef

        // Apply to camera
        cameraRef.current.position.x = targetCameraX
        cameraRef.current.position.y = targetCameraY
        cameraRef.current.position.z = cameraSettings.current.z
    })

    return (
        <>
            <PerspectiveCamera makeDefault ref={cameraRef} fov={60} position={[0, 0, 150]} />
            {PROJECTS.map((project) => (
                <FloatingListImage key={project.id} project={project} />
            ))}
        </>
    )
}
