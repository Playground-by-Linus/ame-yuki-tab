import { useEffect, useRef } from 'react'
import { useResolvedTheme } from '../hooks/useResolvedTheme'
import { WindowScene } from '../scene/WindowScene'

const FRAME_DURATION = 1000 / 24
/** 分頁剛恢復時避免一次補上太長的時間。 */
const MAX_DELTA = 120

const createCanvas = (width: number, height: number) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

/** 深色主題是雨夜，淺色主題是雪日。 */
export const WindowCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const theme = useResolvedTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    const container = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !container || !ctx) return

    const scene = new WindowScene(theme === 'dark' ? 'rain' : 'snow', createCanvas)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let lastFrame = 0
    let sized = false

    const draw = (delta: number) => scene.draw(ctx, performance.now(), delta)

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (now - lastFrame < FRAME_DURATION) return
      draw(Math.min(now - lastFrame, MAX_DELTA))
      lastFrame = now
    }

    const updatePlayback = () => {
      cancelAnimationFrame(frame)
      // 第一次量到尺寸之前還沒有圖層可以畫。
      if (sized && !reducedMotion.matches && !document.hidden) {
        frame = requestAnimationFrame(loop)
      }
    }

    const resizeObserver = new ResizeObserver(() => {
      const { width, height } = container.getBoundingClientRect()
      if (!width || !height) return
      canvas.width = Math.round(width)
      canvas.height = Math.round(height)
      scene.resize(canvas.width, canvas.height)
      draw(0)
      if (!sized) {
        sized = true
        updatePlayback()
      }
    })
    resizeObserver.observe(container)

    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect()
      if (!sized) return
      scene.wipe(event.clientX - bounds.left, event.clientY - bounds.top)
      if (reducedMotion.matches) draw(0)
    }

    container.addEventListener('pointermove', onPointerMove)
    document.addEventListener('visibilitychange', updatePlayback)
    reducedMotion.addEventListener('change', updatePlayback)

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      container.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', updatePlayback)
      reducedMotion.removeEventListener('change', updatePlayback)
    }
  }, [theme])

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
}
