import normalizeWheel from 'normalize-wheel'

function clamp(val: number, min: number, max: number) {
    return Math.min(Math.max(val, min), max)
}

class WheelHelper {
    delta = 0
    deltaEase = 0

    constructor() {
        if (typeof window !== 'undefined') {
            window.addEventListener('wheel', this.onWheel.bind(this), {
                passive: true
            })
            // Start internal loop
            this.tickLoop()
        }
    }

    onWheel(e: any) {
        const normalized = normalizeWheel(e)
        // Reference: this.delta = clamp(normalized.pixelY, -60, 60)
        this.delta = clamp(normalized.pixelY, -60, 60)
    }

    tick() {
        // Reference cleanup logic
        // let delta = Math.abs(this.delta)
        // delta--
        // if (delta < 0) delta = 0
        // this.delta = Math.sign(this.delta) * delta

        // Explanation: It reduces raw delta by 1 every frame (friction)
        let frictionDelta = Math.abs(this.delta)
        frictionDelta -= 1
        if (frictionDelta < 0) frictionDelta = 0
        this.delta = Math.sign(this.delta) * frictionDelta

        // Easing logic
        // const dX = this.delta - this.deltaEase
        // this.deltaEase += dX / 10
        const dX = this.delta - this.deltaEase
        this.deltaEase += dX / 10
    }

    tickLoop = () => {
        this.tick()
        requestAnimationFrame(this.tickLoop)
    }
}

// Singleton
export default new WheelHelper()
