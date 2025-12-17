'use client'

import WorkList from '@/components/dom/WorkList'

export default function WorkPage() {
    return (
        <div className='relative w-full min-h-screen bg-[#EDEDED] text-black'>
            {/* 3D Scene is now rendered by PersistentScene in SceneCanvas at layout level */}

            {/* Content - Scrollable */}
            <main className='relative z-30 w-full min-h-screen pb-[20vh]'>
                <WorkList />
            </main>
        </div>
    )
}
