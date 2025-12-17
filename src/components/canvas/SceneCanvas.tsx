'use client'

import { Canvas } from '@react-three/fiber'
import { View, Preload, PerspectiveCamera } from '@react-three/drei'
import { Suspense } from 'react'
import { usePathname } from 'next/navigation'
import dynamic from 'next/dynamic'

// Dynamically import the persistent scene
const PersistentScene = dynamic(() => import('./PersistentScene'), { ssr: false })

export default function SceneCanvas() {
    return (
        <div className='fixed top-0 left-0 w-full h-full pointer-events-none z-50'>
            <Canvas
                eventSource={typeof window !== 'undefined' ? document.body : undefined}
                eventPrefix='client'
                shadows
                style={{ pointerEvents: 'none' }}
                gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
            >
                <Suspense fallback={null}>
                    {/* Persistent scene that stays across routes */}
                    <PersistentScene />
                    {/* View.Port for any page-specific Views */}
                    <View.Port />
                    <Preload all />
                </Suspense>
            </Canvas>
        </div>
    )
}
