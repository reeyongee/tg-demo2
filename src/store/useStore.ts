import { create } from 'zustand'
import Lenis from 'lenis'
import { SceneAnimator } from '@/components/canvas/SceneAnimator'

interface State {
    lenis: Lenis | undefined
    setLenis: (lenis: Lenis) => void
    overflow: boolean
    setOverflow: (overflow: boolean) => void
    triggerTransition: string
    setTriggerTransition: (triggerTransition: string) => void
    // Imperative animation controller
    sceneAnimator: SceneAnimator | null
    setSceneAnimator: (animator: SceneAnimator) => void
    // Image trail toggle
    trailEnabled: boolean
    toggleTrail: () => void
    // Work page to project page transition
    transitioningToProject: string | null
    setTransitioningToProject: (projectId: string | null) => void
    // Hovered project in work page list
    hoveredProject: string | null
    setHoveredProject: (projectSlug: string | null) => void
}

export const useStore = create<State>((set) => ({
    lenis: undefined,
    setLenis: (lenis) => set({ lenis }),
    overflow: true,
    setOverflow: (overflow) => set({ overflow }),
    triggerTransition: '',
    setTriggerTransition: (triggerTransition) => set({ triggerTransition }),
    sceneAnimator: null,
    setSceneAnimator: (animator) => set({ sceneAnimator: animator }),
    trailEnabled: true,
    toggleTrail: () => set((state) => ({ trailEnabled: !state.trailEnabled })),
    transitioningToProject: null,
    setTransitioningToProject: (projectId) => set({ transitioningToProject: projectId }),
    hoveredProject: null,
    setHoveredProject: (projectSlug) => set({ hoveredProject: projectSlug }),
}))


