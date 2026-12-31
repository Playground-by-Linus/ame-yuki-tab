export type SceneMode = 'rain' | 'snow'

type Ctx = CanvasRenderingContext2D
type CreateCanvas = (width: number, height: number) => HTMLCanvasElement

type Palette = {
  sky: [string, string, string]
  far: string
  farLight: string
  shop: [string, string]
  mullion: string
  sign: string
  signRed: string
  awning: string
  ground: [string, string]
  car: string
  carDark: string
  carGlow: string
  umbrella: string
  umbrellaShade: string
  figure: string
  haze: string
  hazeAlpha: number
  reflection: number
}

type Drop = { x: number; y: number; r: number; speed: number; wait: number; wobble: number }
/** x、y 是相對畫面大小的比例。 */
type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number }

const PALETTES: Record<SceneMode, Palette> = {
  rain: {
    sky: ['#10171a', '#1d2a2d', '#2c3634'],
    far: '#26403f',
    farLight: '#8fa79a',
    shop: ['#d79a4e', '#7c4a22'],
    mullion: '#1a1512',
    sign: '#b9cdb7',
    signRed: '#a2352a',
    awning: '#090d0e',
    ground: ['#1b2526', '#0d1213'],
    car: '#d0922f',
    carDark: '#1d1a14',
    carGlow: '#ffe2ab',
    umbrella: '#c0382b',
    umbrellaShade: '#7d211b',
    figure: '#0b0f10',
    haze: '#5d6d6c',
    hazeAlpha: 0.2,
    reflection: 0.62,
  },
  snow: {
    sky: ['#d3d9d9', '#dfe3e1', '#e9ebe8'],
    far: '#b4bfbf',
    farLight: '#eef0ec',
    shop: ['#d9b98c', '#a58763'],
    mullion: '#6c6a63',
    sign: '#8fa8a0',
    signRed: '#a8473b',
    awning: '#c3cbcb',
    ground: ['#eef0ee', '#dfe4e3'],
    car: '#cf9a45',
    carDark: '#4b4a45',
    carGlow: '#fff3d6',
    umbrella: '#bb3a2d',
    umbrellaShade: '#8c2a21',
    figure: '#34393a',
    haze: '#e6eae9',
    hazeAlpha: 0.42,
    reflection: 0.16,
  },
}

// 各圖層用較低的解析度繪製再放大：看起來像失焦的景深，也比較省電。
const STREET_SCALE = 5
const MIST_SCALE = 14
const FOG_SCALE = 3
/** 地平線在畫面高度的比例。 */
const HORIZON = 0.8
/** 速度達到這個值的水滴會往下滑並留下水痕。 */
const RUNNING_SPEED = 0.05
const SEED = 1953

/** mulberry32：固定種子，讓每次打開的水珠位置一致。 */
const createRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const get2d = (canvas: HTMLCanvasElement) => canvas.getContext('2d') as Ctx

export class WindowScene {
  private width = 1
  private height = 1
  private street!: HTMLCanvasElement
  private mist!: HTMLCanvasElement
  private fog!: HTMLCanvasElement
  private fogged!: HTMLCanvasElement
  private beads!: HTMLCanvasElement
  private drops: Drop[] = []
  private flakes: Flake[] = []
  private random = createRandom(SEED)
  private readonly mode: SceneMode
  private readonly createCanvas: CreateCanvas

  constructor(mode: SceneMode, createCanvas: CreateCanvas) {
    this.mode = mode
    this.createCanvas = createCanvas
  }

  resize(width: number, height: number) {
    this.width = Math.max(1, Math.round(width))
    this.height = Math.max(1, Math.round(height))
    const layer = (scale: number) =>
      this.createCanvas(Math.ceil(this.width / scale), Math.ceil(this.height / scale))
    this.random = createRandom(SEED)
    this.street = layer(STREET_SCALE)
    this.mist = layer(MIST_SCALE)
    this.fog = layer(FOG_SCALE)
    this.fogged = layer(FOG_SCALE)
    this.beads = layer(1)
    this.seedFog()
    this.seedBeads()
    this.seedWeather()
  }

  /** 指標滑過玻璃時擦開霧氣。 */
  wipe(x: number, y: number, radius = 42) {
    this.clearFog(x, y, radius, 0.55)
  }

  /** 由遠到近：街景、霧氣、雪、水珠、水滴。 */
  draw(ctx: Ctx, time: number, delta: number) {
    this.drawStreet(time)
    this.drawMist()
    this.moveWeather(time, delta)
    this.healFog(delta)
    const { width, height } = this
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(this.street, 0, 0, width, height)
    const fogged = get2d(this.fogged)
    fogged.globalCompositeOperation = 'source-over'
    fogged.clearRect(0, 0, this.fogged.width, this.fogged.height)
    fogged.drawImage(this.mist, 0, 0, this.fogged.width, this.fogged.height)
    fogged.globalCompositeOperation = 'destination-in'
    fogged.drawImage(this.fog, 0, 0)
    ctx.drawImage(this.fogged, 0, 0, width, height)
    if (this.mode === 'snow') {
      this.drawFlakes(ctx)
    }
    ctx.drawImage(this.beads, 0, 0)
    this.drawDrops(ctx)
  }

  private drawStreet(time: number) {
    const palette = PALETTES[this.mode]
    const canvas = this.street
    const ctx = get2d(canvas)
    const width = canvas.width
    const height = canvas.height
    const unit = height / 100
    const horizon = height * HORIZON
    ctx.filter = 'none'
    ctx.globalAlpha = 1
    const sky = ctx.createLinearGradient(0, 0, 0, horizon)
    palette.sky.forEach((color, index) => sky.addColorStop(index / 2, color))
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = palette.far
    ctx.fillRect(-2, height * 0.1, width * 0.36, horizon - height * 0.1)
    ctx.globalAlpha = 0.5
    ctx.fillRect(width * 0.5, height * 0.2, width * 0.6, horizon - height * 0.2)
    ctx.globalAlpha = 0.34
    ctx.fillStyle = palette.farLight
    for (let row = 0; row < 4; row++) {
      for (let column = 0; column < 3; column++) {
        if ((row * 3 + column * 5) % 4 !== 1) {
          ctx.fillRect(
            width * (0.05 + column * 0.1),
            height * (0.27 + row * 0.1),
            width * 0.055,
            height * 0.055
          )
        }
      }
    }
    ctx.globalAlpha = 1
    const shop = ctx.createLinearGradient(0, height * 0.5, 0, horizon)
    shop.addColorStop(0, palette.shop[1])
    shop.addColorStop(0.45, palette.shop[0])
    shop.addColorStop(1, palette.shop[1])
    ctx.fillStyle = shop
    ctx.fillRect(width * 0.58, height * 0.53, width * 0.5, horizon - height * 0.53)
    ctx.fillStyle = palette.mullion
    ctx.fillRect(width * 0.58, height * 0.51, width * 0.5, 2.6 * unit)
    for (const pillar of [0.58, 0.72, 0.87]) {
      ctx.fillRect(width * pillar, height * 0.53, 1.1 * unit, horizon - height * 0.53)
    }
    ctx.globalAlpha = 0.85
    ctx.fillStyle = palette.sign
    ctx.fillRect(width * 0.43, height * 0.33, 3.4 * unit, 21 * unit)
    ctx.fillStyle = palette.signRed
    ctx.fillRect(width * 0.84, height * 0.3, 4.2 * unit, 13 * unit)
    ctx.globalAlpha = 1
    const ground = ctx.createLinearGradient(0, horizon, 0, height)
    ground.addColorStop(0, palette.ground[0])
    ground.addColorStop(1, palette.ground[1])
    ctx.fillStyle = ground
    ctx.fillRect(0, horizon, width, height - horizon)
    this.drawCar(ctx, width, unit, horizon, time)
    this.drawPerson(
      ctx,
      width * 0.27 + Math.sin(time / 17000) * width * 0.05,
      unit * 0.74,
      horizon + 2 * unit,
      time
    )
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, horizon + 2 * unit, width, height)
    ctx.clip()
    ctx.globalAlpha = palette.reflection
    ctx.translate(0, horizon + 2 * unit)
    ctx.scale(1, -0.8)
    ctx.filter = `blur(${(1.1 * unit).toFixed(1)}px)`
    ctx.drawImage(canvas, 0, horizon - 26 * unit, width, 26 * unit, 0, -26 * unit, width, 26 * unit)
    ctx.restore()
    ctx.fillStyle = palette.awning
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(width, 0)
    ctx.lineTo(width, height * 0.13)
    ctx.lineTo(0, height * 0.19)
    ctx.closePath()
    ctx.fill()
    ctx.filter = `blur(${(0.7 * unit).toFixed(1)}px)`
    ctx.drawImage(canvas, 0, 0)
    ctx.filter = 'none'
  }

  private drawCar(ctx: Ctx, width: number, unit: number, horizon: number, time: number) {
    const palette = PALETTES[this.mode]
    const progress = ((time + 9500) % 26000) / 13000
    if (progress > 1.15) return
    const carWidth = 46 * unit
    const x = width - progress * (width + carWidth) + carWidth * 0.08
    const y = horizon - 1.5 * unit
    ctx.fillStyle = palette.car
    ctx.beginPath()
    ctx.roundRect(x, y - 10 * unit, carWidth, 10 * unit, 3 * unit)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(x + 9 * unit, y - 9 * unit)
    ctx.lineTo(x + 15 * unit, y - 16 * unit)
    ctx.lineTo(x + 33 * unit, y - 16 * unit)
    ctx.lineTo(x + 39 * unit, y - 9 * unit)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = palette.carDark
    ctx.beginPath()
    ctx.moveTo(x + 12.5 * unit, y - 9.6 * unit)
    ctx.lineTo(x + 16.5 * unit, y - 14.6 * unit)
    ctx.lineTo(x + 31.6 * unit, y - 14.6 * unit)
    ctx.lineTo(x + 35.6 * unit, y - 9.6 * unit)
    ctx.closePath()
    ctx.fill()
    for (const wheel of [10, 36]) {
      ctx.beginPath()
      ctx.arc(x + wheel * unit, y, 3.4 * unit, 0, Math.PI * 2)
      ctx.fill()
    }
    const headlight = ctx.createRadialGradient(x, y - 5 * unit, 0, x, y - 5 * unit, 11 * unit)
    headlight.addColorStop(0, palette.carGlow)
    headlight.addColorStop(0.18, palette.carGlow + '99')
    headlight.addColorStop(1, palette.carGlow + '00')
    ctx.fillStyle = headlight
    ctx.fillRect(x - 11 * unit, y - 16 * unit, 22 * unit, 22 * unit)
  }

  private drawPerson(ctx: Ctx, x: number, unit: number, ground: number, time: number) {
    const palette = PALETTES[this.mode]
    const step = Math.sin(time / 900) * 0.5 * unit
    const top = ground - 27 * unit + Math.abs(step) * 0.4
    ctx.fillStyle = palette.figure
    ctx.beginPath()
    ctx.roundRect(x - 3.6 * unit, top + 8 * unit, 7.6 * unit, 17 * unit, 3 * unit)
    ctx.fill()
    ctx.fillRect(x - 2.6 * unit + step, top + 22 * unit, 2.3 * unit, 9.5 * unit)
    ctx.fillRect(x + 0.7 * unit - step, top + 22 * unit, 2.3 * unit, 9.5 * unit)
    ctx.beginPath()
    ctx.arc(x + 0.3 * unit, top + 6 * unit, 2.7 * unit, 0, Math.PI * 2)
    ctx.fill()
    ctx.save()
    ctx.translate(x + 0.8 * unit, top + 4.5 * unit)
    ctx.rotate(-0.12)
    ctx.fillStyle = palette.umbrella
    ctx.beginPath()
    ctx.moveTo(-12.5 * unit, 0)
    ctx.quadraticCurveTo(-10.5 * unit, -10.5 * unit, 0, -11 * unit)
    ctx.quadraticCurveTo(10.5 * unit, -10.5 * unit, 12.5 * unit, 0)
    ctx.quadraticCurveTo(6 * unit, -2.4 * unit, 0, -0.4 * unit)
    ctx.quadraticCurveTo(-6 * unit, -2.4 * unit, -12.5 * unit, 0)
    ctx.fill()
    ctx.fillStyle = palette.umbrellaShade
    ctx.globalAlpha = 0.6
    ctx.beginPath()
    ctx.moveTo(1.5 * unit, -10.9 * unit)
    ctx.quadraticCurveTo(10.5 * unit, -10.2 * unit, 12.5 * unit, 0)
    ctx.quadraticCurveTo(8.5 * unit, -2.2 * unit, 5.5 * unit, -1.6 * unit)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  private drawMist() {
    const palette = PALETTES[this.mode]
    const ctx = get2d(this.mist)
    const { width, height } = this.mist
    ctx.globalAlpha = 1
    ctx.filter = `blur(${Math.max(1, height / 62).toFixed(1)}px)`
    ctx.drawImage(this.street, -4, -4, width + 8, height + 8)
    ctx.filter = 'none'
    ctx.globalAlpha = palette.hazeAlpha
    ctx.fillStyle = palette.haze
    ctx.fillRect(0, 0, width, height)
    ctx.globalAlpha = 1
  }

  private seedFog() {
    const ctx = get2d(this.fog)
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, this.fog.width, this.fog.height)
  }

  /** 被擦開的霧氣會慢慢補回來。 */
  private healFog(delta: number) {
    const ctx = get2d(this.fog)
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = `rgba(0,0,0,${Math.min(0.08, delta / 14000).toFixed(4)})`
    ctx.fillRect(0, 0, this.fog.width, this.fog.height)
  }

  private clearFog(x: number, y: number, radius: number, strength: number) {
    const ctx = get2d(this.fog)
    const fogX = x / FOG_SCALE
    const fogY = y / FOG_SCALE
    const fogRadius = radius / FOG_SCALE
    ctx.globalCompositeOperation = 'destination-out'
    const gradient = ctx.createRadialGradient(fogX, fogY, 0, fogX, fogY, fogRadius)
    gradient.addColorStop(0, `rgba(0,0,0,${strength})`)
    gradient.addColorStop(0.55, `rgba(0,0,0,${strength * 0.75})`)
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(fogX - fogRadius, fogY - fogRadius, fogRadius * 2, fogRadius * 2)
    ctx.globalCompositeOperation = 'source-over'
  }

  private seedBeads() {
    const ctx = get2d(this.beads)
    const raining = this.mode === 'rain'
    const count = Math.round((this.width * this.height) / (raining ? 520 : 1700))
    for (let index = 0; index < count; index++) {
      const radius = 0.5 + this.random() ** 3 * (raining ? 2.6 : 1.8)
      const x = this.random() * this.width
      const y = this.random() * this.height
      ctx.globalAlpha = 0.1 + this.random() * 0.22
      ctx.fillStyle = raining ? '#050809' : '#7f8b8c'
      ctx.beginPath()
      ctx.arc(x, y + radius * 0.35, radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = (raining ? 0.24 : 0.7) * (0.5 + this.random() * 0.5)
      ctx.fillStyle = raining ? '#dfe8e2' : '#ffffff'
      ctx.beginPath()
      ctx.arc(x, y + radius * 0.5, radius * 0.55, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  private seedWeather() {
    const area = this.width * this.height
    this.drops = Array.from(
      {
        length: Math.round(area / (this.mode === 'rain' ? 6200 : 60000)),
      },
      () => this.newDrop(true)
    )
    this.flakes =
      this.mode === 'snow'
        ? Array.from(
            {
              length: Math.min(170, Math.round(area / 3400)),
            },
            () => ({
              x: this.random(),
              y: this.random(),
              r: 1.2 + this.random() ** 2 * 6,
              speed: 0.018 + this.random() * 0.03,
              drift: 0.01 + this.random() * 0.03,
              phase: this.random() * 6.28,
            })
          )
        : []
    // 先替會滑動的水滴擦出一段水痕，畫面一打開就像已經下了一陣子。
    for (const drop of this.drops) {
      if (drop.speed < RUNNING_SPEED) continue
      const trail = 40 + this.random() * this.height * 0.35
      for (let y = Math.max(0, drop.y - trail); y < drop.y; y += 5) {
        this.clearFog(drop.x + Math.sin(y / 23 + drop.wobble) * 2, y, drop.r * 1.9, 0.34)
      }
    }
  }

  private newDrop(anywhere: boolean): Drop {
    const running = this.random() < 0.3
    return {
      x: this.random() * this.width,
      y: anywhere ? this.random() * this.height : -10,
      r: running ? 3.4 + this.random() * 2.6 : 1.8 + this.random() * 2.8,
      speed: running ? 0.05 + this.random() * 0.09 : 0.002,
      wait: this.random() * 5000,
      wobble: this.random() * 6.28,
    }
  }

  private moveWeather(time: number, delta: number) {
    this.drops.forEach((drop, index) => {
      drop.wait -= delta
      if (drop.wait > 0) return
      drop.y += drop.speed * delta
      if (drop.speed >= RUNNING_SPEED) {
        drop.x += Math.sin(drop.y / 23 + drop.wobble) * 0.12
        this.clearFog(drop.x, drop.y, drop.r * 1.9, 0.34)
        if (this.random() < delta / 2600) {
          drop.wait = 700 + this.random() * 5200
        }
      }
      if (drop.y - drop.r > this.height) {
        this.drops[index] = this.newDrop(false)
      }
    })
    for (const flake of this.flakes) {
      flake.y += (flake.speed * delta) / 1000
      flake.x += (Math.sin(time / 2600 + flake.phase) * flake.drift * delta) / 1000
      if (flake.y > 1.03) {
        flake.y = -0.03
        flake.x = this.random()
      }
    }
  }

  private drawFlakes(ctx: Ctx) {
    ctx.fillStyle = '#ffffff'
    for (const flake of this.flakes) {
      ctx.globalAlpha = flake.r > 4 ? 0.34 : 0.72
      ctx.beginPath()
      ctx.arc(flake.x * this.width, flake.y * this.height, flake.r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  private drawDrops(ctx: Ctx) {
    const { width, height } = this
    for (const drop of this.drops) {
      const { x, y, r } = drop
      const stretch = drop.speed >= RUNNING_SPEED ? 1.45 : 1.12
      ctx.save()
      ctx.beginPath()
      ctx.ellipse(x, y, r, r * stretch, 0, 0, Math.PI * 2)
      ctx.clip()
      // 水滴像透鏡，裡面是上下顛倒的街景。
      const reach = r * 16
      const sourceX = Math.min(Math.max(0, x - reach), Math.max(0, width - reach * 2))
      const sourceY = Math.min(Math.max(0, y - reach * 0.4), Math.max(0, height - reach * 2))
      ctx.translate(x, y)
      ctx.scale(1, -1)
      ctx.drawImage(
        this.street,
        sourceX / STREET_SCALE,
        sourceY / STREET_SCALE,
        (reach * 2) / STREET_SCALE,
        (reach * 2) / STREET_SCALE,
        -r,
        -r * stretch,
        r * 2,
        r * stretch * 2
      )
      ctx.restore()
      ctx.globalAlpha = 0.34
      ctx.strokeStyle = this.mode === 'rain' ? '#05090a' : '#6f7b7c'
      ctx.lineWidth = 0.8
      ctx.beginPath()
      ctx.ellipse(x, y, r, r * stretch, 0, Math.PI * 1.05, Math.PI * 1.95)
      ctx.stroke()
      ctx.globalAlpha = 0.8
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(x - r * 0.3, y - r * stretch * 0.38, Math.max(0.5, r * 0.2), 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    }
  }
}
