import gsap from 'gsap'

/**
 * PlaneAnimator - Imperative animation controller for a single 3D image
 * Matches the reference Plane.js approach with show(), hide(), changePage() methods
 */
export class PlaneAnimator {
    id: number
    slug: string
    reducedMotion: boolean
    routeName: string = 'work'
    w: number = 1920
    h: number = 1080

    // Animation state (GSAP animates these directly)
    alpha: number = 0
    positionX: number = 16
    positionY: number = -60
    positionZ: number = 40
    transitionRotX: number = 1
    transitionRotY: number = 1
    transitionRotZ: number = 1
    rotZ: number = Math.PI / 20
    transition: number = 1

    constructor(id: number, slug: string, reducedMotion: boolean = false) {
        this.id = id
        this.slug = slug
        this.reducedMotion = reducedMotion
        this.reset()
    }

    show() {
        gsap.killTweensOf(this)

        gsap.to(this, {
            transition: 0,
            duration: this.reducedMotion ? 0 : 3,
            ease: 'elastic.out(1, 0.3)'
        })

        gsap.to(this, {
            alpha: 1,
            duration: this.reducedMotion ? 0 : 0.3
        })

        gsap.to(this, {
            positionZ: 0,
            positionX: this.w < 1000 ? 0 : -4,
            positionY: 0,
            transitionRotZ: 0,
            transitionRotX: 0,
            transitionRotY: 0,
            duration: this.reducedMotion ? 0 : 2,
            ease: 'power4.out'
        })
    }

    hide() {
        gsap.killTweensOf(this)

        gsap.to(this, {
            positionZ: -10,
            positionX: -75,
            positionY: 100,
            transitionRotZ: -1,
            transitionRotX: -1,
            transitionRotY: -1,
            transition: 1,
            duration: this.reducedMotion ? 0 : 1.5,
            ease: 'power4.in'
        })

        gsap.to(this, {
            alpha: 0,
            delay: 0.3,
            duration: this.reducedMotion ? 0 : 1.2,
            ease: 'power4.out',
            onComplete: () => {
                this.reset()
            }
        })
    }

    changePage() {
        // Set to visible state first (in case coming from hover)
        this.positionZ = 0
        this.transitionRotZ = 0
        this.transitionRotX = 0
        this.transitionRotY = 0
        this.transition = 0

        gsap.killTweensOf(this)

        // Yoyo tilt animation
        gsap.to(this, {
            transition: 0.5,
            positionZ: 20,
            transitionRotX: -0.4,
            transitionRotY: 0.4,
            duration: this.reducedMotion ? 0 : 0.75,
            delay: 0.25,
            repeat: 1,
            yoyo: true,
            ease: 'power3.out'
        })

        // Ensure alpha and rotation
        gsap.to(this, {
            rotZ: -Math.PI / 20,
            duration: this.reducedMotion ? 0 : 2,
            alpha: 1,
            delay: 0.25,
            ease: 'power4.out'
        })

        // Settle position
        gsap.to(this, {
            positionY: 0,
            positionX: 0,
            duration: this.reducedMotion ? 0 : 2,
            ease: 'power3.inOut'
        })
    }

    reset() {
        this.alpha = 0
        this.positionZ = 40
        this.positionX = 16
        this.positionY = -60
        this.transitionRotZ = 1
        this.transitionRotX = 1
        this.transitionRotY = 1
        this.rotZ = Math.PI / 20
        this.transition = 1
    }

    resize(w: number, h: number) {
        this.w = w
        this.h = h
    }

    setRouteName(name: string) {
        this.routeName = name
    }
}

/**
 * SceneAnimator - Main controller that manages all plane animators
 * Matches the reference Main.js approach
 */
export class SceneAnimator {
    planes: PlaneAnimator[] = []
    currentId: number = -1
    isTransitioning: boolean = false
    reducedMotion: boolean = false
    routeName: string = 'work'

    // Camera settings
    cameraZ: number = 150
    mousePosCoef: number = 0.8
    mouseAngleDivider: number = 50
    cameraX: number = 0
    cameraY: number = 0

    constructor(projectSlugs: string[], reducedMotion: boolean = false) {
        this.reducedMotion = reducedMotion
        projectSlugs.forEach((slug, i) => {
            this.planes.push(new PlaneAnimator(i, slug, reducedMotion))
        })
    }

    getPlaneBySlug(slug: string): PlaneAnimator | undefined {
        return this.planes.find(p => p.slug === slug)
    }

    onWorkEnter(slug: string) {
        const plane = this.getPlaneBySlug(slug)
        if (!plane) return

        // Reset ALL visible planes except the target (don't rely on currentId which may be -1)
        // This prevents clipping when quickly hovering between projects
        this.planes.forEach((p) => {
            if (p.slug !== slug && p.alpha > 0) {
                gsap.killTweensOf(p)
                p.reset()  // Instant hide to prevent overlap
            }
        })

        this.currentId = plane.id
        plane.show()
    }

    onWorkLeave(slug: string) {
        if (this.isTransitioning) return

        const plane = this.getPlaneBySlug(slug)
        if (!plane) return

        this.currentId = -1
        plane.hide()
    }

    doRouteTransition(slug: string) {
        const plane = this.getPlaneBySlug(slug)
        if (!plane) return

        this.isTransitioning = true
        this.currentId = plane.id

        // Animate camera to project page settings
        gsap.to(this, {
            cameraZ: 100,
            mousePosCoef: 0.2,
            mouseAngleDivider: 100,
            cameraX: 0,
            cameraY: 0,
            duration: this.reducedMotion ? 0 : 2,
            ease: 'power3.inOut'
        })

        // Trigger changePage on the target plane
        plane.changePage()
    }

    setRouteName(name: string) {
        const wasTransitioning = this.isTransitioning
        const previousCurrentId = this.currentId

        this.routeName = name
        this.isTransitioning = false

        if (name === 'work') {
            // Reset camera to work page settings
            this.cameraZ = 150
            this.mousePosCoef = 0.8
            this.mouseAngleDivider = 50

            // Graceful hide for the currently visible plane (elegant transition)
            if (previousCurrentId !== -1) {
                const currentPlane = this.planes[previousCurrentId]
                if (currentPlane && currentPlane.alpha > 0) {
                    currentPlane.hide()  // Animated fade out instead of instant reset
                }
            }

            // Reset other planes that aren't the current one
            this.planes.forEach((plane, i) => {
                plane.setRouteName(name)
                if (i !== previousCurrentId) {
                    gsap.killTweensOf(plane)
                    plane.reset()
                }
            })

            this.currentId = -1
        } else {
            // For non-work pages, keep standard settings
            if (!wasTransitioning) {
                this.cameraX = 0
                this.cameraY = 0
                this.mousePosCoef = 0.2
                this.mouseAngleDivider = 100
                this.cameraZ = 100
            }

            // Reset non-current planes
            this.planes.forEach((plane, i) => {
                plane.setRouteName(name)
                if (i !== this.currentId) {
                    plane.reset()
                }
            })
        }
    }

    resize(w: number, h: number) {
        this.planes.forEach(plane => {
            plane.resize(w, h)
        })
    }
}
