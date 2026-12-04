import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'

// Change this password to update the Admin Editor access code
const ADMIN_PASSWORD = 'admin123'

const STORAGE_KEYS = {
  works: 'devina_kathrine_works_v1',
  hero: 'devina_kathrine_hero_v1',
}

interface Artwork {
  id: string
  title: string
  year: string
  medium: string
  size: string
  image: string
}

interface HeroConfig {
  workId: string
  customImage: string | null
}

const DEFAULT_WORKS: Artwork[] = [
  {
    id: 'work-1',
    title: 'Where Light Begins',
    year: '2025',
    medium: 'Oil & pigment on canvas',
    size: '100 × 140 cm',
    image:
      'https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?auto=format&fit=crop&w=1200&q=88',
  },
  {
    id: 'work-2',
    title: 'A Quiet Current',
    year: '2024',
    medium: 'Acrylic on raw linen',
    size: '90 × 120 cm',
    image:
      'https://images.unsplash.com/photo-1618331833071-ce81bd50d300?auto=format&fit=crop&w=1200&q=88',
  },
  {
    id: 'work-3',
    title: 'Soft Collision',
    year: '2025',
    medium: 'Mixed media on canvas',
    size: '120 × 120 cm',
    image:
      'https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1200&q=88',
  },
  {
    id: 'work-4',
    title: 'After the Rain',
    year: '2024',
    medium: 'Oil on canvas',
    size: '80 × 100 cm',
    image:
      'https://images.unsplash.com/photo-1618331835717-801e976710b2?auto=format&fit=crop&w=1200&q=88',
  },
]

const rooms = [
  {
    name: 'Gallery',
    value: 'gallery',
    image: '',
  },
  {
    name: 'Living',
    value: 'living',
    image: '/assets/aistudio/sofa-living-room-with-copy-space_0124c02c.jpg',
  },
  {
    name: 'Coffee',
    value: 'coffee',
    image:
      '/assets/aistudio/vertical-shot-black-stools-beside-pedestal-tables-benches-inside-cafe_591e1e90.jpg',
  },
  {
    name: 'Bedroom',
    value: 'bedroom',
    image: '/assets/aistudio/image_5175331e.png',
  },
]

function loadStoredWorks(): Artwork[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.works)
    if (!raw) return DEFAULT_WORKS
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.filter(
        (item): item is Artwork =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          typeof item.image === 'string',
      )
    }
  } catch {
    // Fallback to defaults if storage is unavailable or malformed
  }
  return DEFAULT_WORKS
}

function loadStoredHero(works: Artwork[]): HeroConfig {
  const fallbackId = works[0]?.id ?? DEFAULT_WORKS[0].id
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.hero)
    if (!raw) return { workId: fallbackId, customImage: null }
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed.workId === 'string') {
      const hasWork = works.some((w) => w.id === parsed.workId)
      return {
        workId: hasWork ? parsed.workId : fallbackId,
        customImage: typeof parsed.customImage === 'string' ? parsed.customImage : null,
      }
    }
  } catch {
    // Fallback to default hero
  }
  return { workId: fallbackId, customImage: null }
}

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read the selected image file.'))
    reader.onload = () => {
      const dataUrl = reader.result
      if (typeof dataUrl !== 'string') {
        reject(new Error('Invalid image format.'))
        return
      }
      const img = new Image()
      img.onload = () => {
        const maxDim = 1400
        let { width, height } = img
        if (width <= maxDim && height <= maxDim && dataUrl.length < 450_000) {
          resolve(dataUrl)
          return
        }
        const scale = Math.min(1, maxDim / Math.max(width, height))
        width = Math.max(1, Math.round(width * scale))
        height = Math.max(1, Math.round(height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(dataUrl)
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.86))
      }
      img.onerror = () => resolve(dataUrl)
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  })
}

type IconName =
  | 'arrow'
  | 'close'
  | 'upload'
  | 'message'
  | 'volume'
  | 'chevron'
  | 'sliders'
  | 'lock'
  | 'trash'
  | 'plus'
  | 'eye'
  | 'eyeOff'
  | 'star'

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12" />
        <path d="M18 6 6 18" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V4" />
        <path d="m7 9 5-5 5 5" />
        <path d="M5 20h14" />
      </>
    ),
    message: (
      <>
        <path d="M20 15a4 4 0 0 1-4 4H8l-4 3V7a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4Z" />
        <path d="M8 9h8M8 13h5" />
      </>
    ),
    volume: (
      <>
        <path d="M11 5 6 9H3v6h3l5 4Z" />
        <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
      </>
    ),
    chevron: <path d="m8 10 4 4 4-4" />,
    sliders: (
      <>
        <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3" />
        <path d="M1 14h6M9 8h6M17 16h6" />
      </>
    ),
    lock: (
      <>
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v5M14 11v5" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    eyeOff: (
      <>
        <path d="M3 3l18 18" />
        <path d="M10.6 10.6a2.5 2.5 0 0 0 3.4 3.4" />
        <path d="M9.4 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a16.8 16.8 0 0 1-3.3 4.3" />
        <path d="M6.6 6.6C4 8.3 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1" />
      </>
    ),
    star: (
      <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9Z" />
    ),
  }

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
    >
      {paths[name]}
    </svg>
  )
}

function CatVisitor({ walking = false }: { walking?: boolean }) {
  return (
    <div className={`cat-visitor ${walking ? 'is-walking' : ''}`} aria-hidden="true">
      <div className="cat-shadow" />
      <svg
        className="cat-svg"
        viewBox="0 0 140 104"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Tail */}
        <g className="cat-tail-group">
          <path
            d="M34 59C20 58 11 47 13 33C14 25 20 20 25 21"
            stroke="#DFD5C5"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M14.2 31C15 24.5 20 20.5 25 21"
            stroke="#1A1816"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
        </g>

        {/* Far back leg (black-footed) */}
        <g className="cat-leg cat-leg-back-far">
          <path
            d="M42 66L38 89"
            stroke="#C9BEA9"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M39.2 83L38 90.5H44.5"
            stroke="#171614"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Far front leg (black-footed) */}
        <g className="cat-leg cat-leg-front-far">
          <path
            d="M84 65L86 89"
            stroke="#C9BEA9"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M85.5 83L86 90.5H92"
            stroke="#171614"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Torso & Neck */}
        <g className="cat-body-group">
          <path
            d="M35 58C35 47 47 43 64 43C79 43 89 48 93 56C95 62 91 70 83 71C70 73 48 73 39 70C35.5 68.5 35 63.5 35 58Z"
            fill="#E7DEC9"
          />
          {/* Subtle back markings characteristic of a black-footed cat */}
          <path
            d="M49 46C51 50 51 53 49.5 56M58 44.5C60 49 60 52 58.5 55M67 45C68.5 49 68 52 66.5 54.5"
            stroke="#A59782"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.65"
          />

          {/* Near back leg (black-footed) */}
          <g className="cat-leg cat-leg-back-near">
            <path
              d="M47 64C44 72 44 80 46 89"
              stroke="#E7DEC9"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M45 82.5L46 91H52.5"
              stroke="#171614"
              strokeWidth="6.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Near front leg (black-footed) */}
          <g className="cat-leg cat-leg-front-near">
            <path
              d="M78 63L79 89"
              stroke="#E7DEC9"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path
              d="M78.8 82.5L79 91H85.5"
              stroke="#171614"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Head & Ears */}
          <g className="cat-head-group">
            {/* Far ear */}
            <path d="M97 34L102 20L109 32Z" fill="#C9BEA9" />
            <path d="M100.2 25L102 20L105 24.8Z" fill="#171614" />
            {/* Head */}
            <ellipse cx="97" cy="40" rx="13.5" ry="11.5" fill="#E7DEC9" />
            {/* Near ear */}
            <path d="M87 34L89 19L99 30Z" fill="#E7DEC9" />
            <path d="M88.2 24.5L89 19L92.8 23.2Z" fill="#171614" />
            {/* Eye & Nose */}
            <circle cx="102.5" cy="39" r="1.6" fill="#171614" />
            <path d="M109.5 41.5L108 43.2" stroke="#171614" strokeWidth="1.8" strokeLinecap="round" />
            {/* Minimalist whiskers */}
            <path
              d="M106 43.5L115 42.5M106 45L114 46.5"
              stroke="#7A7062"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.7"
            />
          </g>
        </g>
      </svg>
    </div>
  )
}

function VenusStatue() {
  return (
    <div className="venus-statue" aria-hidden="true">
      <div className="venus-shadow" />
      <svg
        viewBox="0 0 130 290"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="venus-svg"
      >
        <defs>
          <linearGradient id="marbleBody" x1="25%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#F1ECE2" />
            <stop offset="55%" stopColor="#DDD5C7" />
            <stop offset="100%" stopColor="#B8AE9E" />
          </linearGradient>
          <linearGradient id="marbleDrape" x1="20%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor="#E6DFD2" />
            <stop offset="60%" stopColor="#C9C0B0" />
            <stop offset="100%" stopColor="#9E9484" />
          </linearGradient>
          <linearGradient id="plinthGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D7CFC1" />
            <stop offset="60%" stopColor="#C7BEB0" />
            <stop offset="100%" stopColor="#A9A091" />
          </linearGradient>
        </defs>

        {/* Classical Head & Chignon */}
        <path
          d="M54 27C52 21 55 15 62 14C69 13 75 18 75 25C75 30 73 35 70 38L68 45L58 45L58 38C55 35 54 31 54 27Z"
          fill="url(#marbleBody)"
        />
        {/* Sculpted Hair Bun */}
        <circle cx="53.5" cy="23" r="5" fill="#CFC6B6" />
        <path
          d="M56 17C61 13 70 15 73 21"
          stroke="#B5AB9B"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Upper Torso with iconic Venus de Milo truncated arms */}
        <path
          d="M57 45C51 47 43 52 40 60L38 72L47 75L50 64C51 74 51 82 49 92L76 92C75 82 76 74 79 65L84 79L92 75L86 58C83 51 76 47 70 45Z"
          fill="url(#marbleBody)"
        />
        {/* Subtle collarbone & torso shadow */}
        <path
          d="M55 51C60 53 67 53 72 51"
          stroke="#B5AB9A"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M64 56C63 66 64 76 62 88"
          stroke="#B5AB9A"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* Flowing Himation Drapery (Hips to Feet) */}
        <path
          d="M49 91C45 96 42 106 43 118C44 137 45 162 43 185L86 185C84 162 82 135 81 114C80 103 78 96 76 91C68 95 57 95 49 91Z"
          fill="url(#marbleDrape)"
        />
        {/* Waist Roll & Diagonal Drape Folds */}
        <path
          d="M45 95C56 102 68 103 79 97"
          stroke="#ACA292"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M48 106C56 116 68 122 79 117M47 122C56 135 66 146 78 148M46 144C54 159 62 171 67 183M72 128C74 148 76 167 78 184"
          stroke="#9E9483"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Sculpture Base Block */}
        <rect x="38" y="184" width="52" height="8" rx="1" fill="#C9C0B1" />

        {/* Architectural Museum Plinth */}
        <rect x="26" y="192" width="76" height="8" fill="#DED7CA" />
        <rect x="30" y="200" width="68" height="76" fill="url(#plinthGrad)" />
        <rect x="25" y="276" width="78" height="10" fill="#B5AC9C" />
        <line x1="30" y1="201" x2="98" y2="201" stroke="#9F9687" strokeWidth="1" />
      </svg>
    </div>
  )
}

function PalmPlant() {
  return (
    <div className="palm-plant" aria-hidden="true">
      <div className="palm-shadow" />
      <svg
        viewBox="0 0 180 230"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="palm-svg"
      >
        {/* Back palm fronds */}
        <g opacity="0.88">
          <path
            d="M90 156C88 112 72 68 38 42C56 44 74 58 84 82C90 54 96 34 106 18C105 46 100 76 96 106C112 74 134 52 162 40C138 66 114 98 96 156Z"
            fill="#47553B"
          />
          {/* Left arching frond */}
          <path
            d="M88 158C76 122 50 94 14 86C34 78 56 84 74 102C60 76 38 56 14 52C40 46 66 64 84 102"
            fill="#566748"
          />
          {/* Right arching frond */}
          <path
            d="M94 158C108 124 136 98 168 92C148 82 126 88 108 106C124 80 144 62 168 58C144 52 118 68 98 104"
            fill="#4E5E41"
          />
        </g>

        {/* Central feather palm stalks & leaflets */}
        <path
          d="M89 158C84 114 66 66 44 30"
          stroke="#3E4B33"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M91 158C95 106 108 58 134 26"
          stroke="#46543A"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M90 158C91 112 91 72 86 24"
          stroke="#5A6C4B"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Foreground crisp palm leaves */}
        <path
          d="M89 156C72 130 48 118 22 122C42 112 66 114 86 134"
          fill="#637554"
        />
        <path
          d="M93 156C110 130 134 120 158 124C138 112 114 116 95 134"
          fill="#5B6D4D"
        />
        <path
          d="M78 74C64 60 44 54 26 56C44 48 64 52 78 66Z"
          fill="#687A58"
        />
        <path
          d="M104 70C120 56 140 50 158 54C140 44 120 48 104 64Z"
          fill="#607250"
        />
        <path
          d="M89 52C82 36 74 22 64 12C78 16 86 28 90 44C96 28 106 16 118 12C108 24 98 38 92 52Z"
          fill="#6E815D"
        />

        {/* Terracotta / Clay Planter */}
        <ellipse cx="90" cy="156" rx="30" ry="5" fill="#3B3128" />
        <path
          d="M60 156H120L111 218C110 222 104 224 90 224C76 224 70 222 69 218L60 156Z"
          fill="#6E5746"
        />
        <path
          d="M90 156H120L111 218C110 222 104 224 90 224V156Z"
          fill="#5B4739"
          opacity="0.5"
        />
        <rect x="57" y="152" width="66" height="9" rx="2" fill="#7D6451" />
      </svg>
    </div>
  )
}

export default function App() {
  const [works, setWorks] = useState<Artwork[]>(() => loadStoredWorks())
  const [heroConfig, setHeroConfig] = useState<HeroConfig>(() => loadStoredHero(works))

  const [scene, setScene] = useState<'intro' | 'walking' | 'gallery'>('intro')
  const [collectionOpen, setCollectionOpen] = useState(false)
  const [studioOpen, setStudioOpen] = useState(false)
  const [selectedWork, setSelectedWork] = useState(0)
  const [room, setRoom] = useState('gallery')
  const [customRoom, setCustomRoom] = useState<string | null>(null)
  const [frame, setFrame] = useState('walnut')
  const [artSize, setArtSize] = useState(52)
  const [soundOn, setSoundOn] = useState(false)

  // Admin Editor state
  const [adminOpen, setAdminOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [passwordInput, setPasswordInput] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState('')
  const [storageNotice, setStorageNotice] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  // New work form state
  const [newTitle, setNewTitle] = useState('')
  const [newMedium, setNewMedium] = useState('')
  const [newSize, setNewSize] = useState('')
  const [newYear, setNewYear] = useState('2026')
  const [newImage, setNewImage] = useState<string | null>(null)
  const [isProcessingImage, setIsProcessingImage] = useState(false)

  const timers = useRef<number[]>([])

  useEffect(() => {
    return () => timers.current.forEach(window.clearTimeout)
  }, [])

  // Persist works & hero config to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.works, JSON.stringify(works))
      localStorage.setItem(STORAGE_KEYS.hero, JSON.stringify(heroConfig))
      setStorageNotice('')
    } catch {
      setStorageNotice(
        'Storage limit reached in this browser. Try removing older custom uploads or using smaller images.',
      )
    }
  }, [works, heroConfig])

  // Keep selectedWork index valid if works change
  useEffect(() => {
    if (selectedWork >= works.length && works.length > 0) {
      setSelectedWork(works.length - 1)
    }
  }, [works.length, selectedWork])

  // Close overlays on Escape
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (adminOpen) setAdminOpen(false)
      else if (studioOpen) setStudioOpen(false)
      else if (collectionOpen) setCollectionOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [adminOpen, studioOpen, collectionOpen])

  const startTour = () => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
    setScene('walking')
    setCollectionOpen(false)
    timers.current.push(
      window.setTimeout(() => setScene('gallery'), 3000),
      window.setTimeout(() => setCollectionOpen(true), 3500),
    )
  }

  const openStudio = (index: number) => {
    setSelectedWork(index)
    setCollectionOpen(false)
    setStudioOpen(true)
  }

  const uploadRoom = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (customRoom) URL.revokeObjectURL(customRoom)
    setCustomRoom(URL.createObjectURL(file))
    setRoom('custom')
  }

  const handlePasswordSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAuthenticated(true)
      setAuthError('')
      setPasswordInput('')
    } else {
      setAuthError('Incorrect password. Please try again.')
    }
  }

  const handleNewImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setIsProcessingImage(true)
    try {
      const dataUrl = await readImageAsDataUrl(file)
      setNewImage(dataUrl)
      setStorageNotice('')
    } catch {
      setStorageNotice('Unable to load the selected image file.')
    } finally {
      setIsProcessingImage(false)
    }
  }

  const handleAddWork = (event: FormEvent) => {
    event.preventDefault()
    if (!newImage) return
    const created: Artwork = {
      id: `work-${Date.now()}`,
      title: newTitle.trim() || 'Untitled Study',
      medium: newMedium.trim() || 'Mixed media on canvas',
      size: newSize.trim() || '100 × 120 cm',
      year: newYear.trim() || '2026',
      image: newImage,
    }
    setWorks((prev) => [created, ...prev])
    setNewTitle('')
    setNewMedium('')
    setNewSize('')
    setNewYear('2026')
    setNewImage(null)
  }

  const handleUpdateWork = (id: string, field: keyof Artwork, value: string) => {
    setWorks((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
  }

  const handleReplaceWorkImage = async (id: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setIsProcessingImage(true)
    try {
      const dataUrl = await readImageAsDataUrl(file)
      handleUpdateWork(id, 'image', dataUrl)
    } catch {
      setStorageNotice('Unable to replace artwork image.')
    } finally {
      setIsProcessingImage(false)
    }
  }

  const handleDeleteWork = (id: string) => {
    const next = works.filter((item) => item.id !== id)
    setWorks(next)
    if (heroConfig.workId === id && next.length > 0) {
      setHeroConfig((curr) => ({ ...curr, workId: next[0].id }))
    }
  }

  const handleHeroImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setIsProcessingImage(true)
    try {
      const dataUrl = await readImageAsDataUrl(file)
      setHeroConfig((prev) => ({ ...prev, customImage: dataUrl }))
    } catch {
      setStorageNotice('Unable to upload hero painting.')
    } finally {
      setIsProcessingImage(false)
    }
  }

  const handleResetDefaults = () => {
    if (!confirmReset) {
      setConfirmReset(true)
      return
    }
    setWorks(DEFAULT_WORKS)
    setHeroConfig({ workId: DEFAULT_WORKS[0].id, customImage: null })
    setSelectedWork(0)
    setConfirmReset(false)
  }

  const roomImage = room === 'custom' ? customRoom : rooms.find((item) => item.value === room)?.image
  const selected = works[selectedWork] ?? works[0] ?? DEFAULT_WORKS[0]
  const featuredWork = works.find((w) => w.id === heroConfig.workId) ?? works[0] ?? DEFAULT_WORKS[0]
  const heroImage = heroConfig.customImage || featuredWork.image

  const isDarkRoom =
    scene !== 'intro' && (room === 'bedroom' || room === 'coffee' || room === 'custom')

  return (
    <main className={`app scene-${scene}${isDarkRoom ? ' has-light-topbar' : ''}`}>
      <header className="topbar">
        <button
          className="wordmark"
          type="button"
          onClick={() => {
            timers.current.forEach(window.clearTimeout)
            setScene('intro')
            setCollectionOpen(false)
            setStudioOpen(false)
          }}
        >
          DEVINA <span>KATHRINE</span>
        </button>
        <nav aria-label="Main navigation">
          <button type="button" onClick={() => setCollectionOpen(true)}>
            Selected works
          </button>
          <button type="button" onClick={() => setStudioOpen(true)}>
            View in your space
          </button>
          <a href="mailto:studio@example.com?subject=Painting%20commission">Commission</a>
        </nav>
        <button
          aria-label={soundOn ? 'Mute ambient sound' : 'Play ambient sound'}
          className="sound-button"
          type="button"
          onClick={() => setSoundOn((value) => !value)}
        >
          <Icon name="volume" size={17} />
          <span>{soundOn ? 'Sound on' : 'Sound off'}</span>
        </button>
      </header>

      <section className="intro-scene" aria-hidden={scene !== 'intro'}>
        <div className="paint-film" />
        <div className="studio-light-sweep" aria-hidden="true" />
        <div className="studio-foliage-shadow" aria-hidden="true" />
        <div className="studio-motes" aria-hidden="true" />
        <div className="film-grain" />
        <div className="intro-stage">
          <div className="intro-copy">
            <span className="eyebrow">Original works · Indonesia / Malang</span>
            <h1>
              Friction, made
              <br />
              visible.
            </h1>
            <p>
              Experimental paintings shaped by raw gesture, scraped layers, and the quiet tension
              between form and space.
            </p>
            <button className="primary-button dark" type="button" onClick={startTour}>
              <span>Take the tour</span>
              <Icon name="arrow" />
            </button>
          </div>
          <div className="intro-art" aria-hidden="true">
            <img src={heroImage} alt="" referrerPolicy="no-referrer" />
          </div>
        </div>

        <button
          className="manage-works-button"
          type="button"
          onClick={() => {
            setConfirmReset(false)
            setAuthError('')
            setAdminOpen(true)
          }}
        >
          <Icon name="sliders" size={14} />
          <span>Manage Works</span>
        </button>

        <CatVisitor />
      </section>

      <section
        className={`gallery-scene room-${room} ${studioOpen ? 'is-studio-open' : ''}`}
        aria-hidden={scene === 'intro'}
      >
        <div className="room-stage">
          {room === 'gallery' ? (
            <>
              <div className="gallery-light" />
              <div className="gallery-wall-line" />
              <div className={`display-art frame-${frame}`} style={{ width: `${artSize}vh` }}>
                <img
                  src={selected.image}
                  alt={`${selected.title}, ${selected.medium}`}
                  referrerPolicy="no-referrer"
                />
                {scene === 'gallery' && !collectionOpen && !studioOpen && (
                  <button
                    className="room-cta"
                    type="button"
                    onClick={() => setCollectionOpen(true)}
                  >
                    <span>Explore the collection</span>
                    <Icon name="arrow" />
                  </button>
                )}
              </div>
              {!studioOpen && (
                <div className="art-caption">
                  <span>{selected.title}</span>
                  <small>{selected.year}</small>
                </div>
              )}
              <div className="bench">
                <span />
              </div>
              <VenusStatue />
              <PalmPlant />
              {scene === 'walking' ? <CatVisitor walking /> : <CatVisitor />}
            </>
          ) : (
            <div className={`photo-room-canvas canvas-${room}`}>
              {roomImage && (
                <img
                  className="photo-room-bg"
                  src={roomImage}
                  alt={`${room} interior`}
                  referrerPolicy="no-referrer"
                />
              )}
              <div
                className={`display-art frame-${frame}`}
                style={{
                  width: `${
                    room === 'living'
                      ? Math.round(artSize * 0.64)
                      : room === 'bedroom'
                        ? Math.round(artSize * 0.62)
                        : Math.round(artSize * 0.72)
                  }%`,
                }}
              >
                <img
                  src={selected.image}
                  alt={`${selected.title}, ${selected.medium}`}
                  referrerPolicy="no-referrer"
                />
                {scene === 'gallery' && !collectionOpen && !studioOpen && (
                  <button
                    className="room-cta"
                    type="button"
                    onClick={() => setCollectionOpen(true)}
                  >
                    <span>Explore the collection</span>
                    <Icon name="arrow" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
        {studioOpen && <span className="mockup-label">Live painting mockup · {room}</span>}
        {scene === 'walking' && (
          <div className="walking-status" role="status">
            <span />
            Moving to the next room
          </div>
        )}
      </section>

      {collectionOpen && (
        <div className="overlay" role="presentation" onMouseDown={() => setCollectionOpen(false)}>
          <section
            className="collection-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="collection-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="drawer-header">
              <div>
                <span className="eyebrow">Private viewing</span>
                <h2 id="collection-title">Selected works</h2>
              </div>
              <button
                aria-label="Close collection"
                className="icon-button"
                type="button"
                onClick={() => setCollectionOpen(false)}
              >
                <Icon name="close" />
              </button>
            </div>
            {works.length === 0 ? (
              <div className="empty-collection">
                <p>No artworks are currently in the collection.</p>
                <button
                  type="button"
                  className="text-link-button"
                  onClick={() => {
                    setCollectionOpen(false)
                    setAdminOpen(true)
                  }}
                >
                  Open Manage Works to add paintings <Icon name="arrow" size={15} />
                </button>
              </div>
            ) : (
              <div className="works-grid">
                {works.map((work, index) => (
                  <article className="work-card" key={work.id}>
                    <button className="work-image" type="button" onClick={() => openStudio(index)}>
                      <img src={work.image} alt={work.title} referrerPolicy="no-referrer" />
                      <span>
                        View in a room <Icon name="arrow" size={15} />
                      </span>
                    </button>
                    <div className="work-info">
                      <div>
                        <h3>{work.title}</h3>
                        <p>
                          {work.medium}
                          <br />
                          {work.size}
                        </p>
                      </div>
                      <span className="tabular-nums">{work.year}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
            <div className="drawer-footer">
              <p>Every work is signed and accompanied by a certificate of authenticity.</p>
              <a
                href="mailto:studio@example.com?subject=Custom%20painting%20enquiry"
                className="text-link"
              >
                Request a custom painting <Icon name="message" size={17} />
              </a>
            </div>
          </section>
        </div>
      )}

      {studioOpen && (
        <aside className="studio-panel" aria-label="Artwork room customizer">
          <div className="studio-header">
            <div>
              <span className="eyebrow">In your space</span>
              <h2>Make it yours</h2>
            </div>
            <button
              aria-label="Close customizer"
              className="icon-button light"
              type="button"
              onClick={() => setStudioOpen(false)}
            >
              <Icon name="close" />
            </button>
          </div>

          <div className="studio-scroll">
            <div className="selected-work">
              <img src={selected.image} alt="" referrerPolicy="no-referrer" />
              <div>
                <strong>{selected.title}</strong>
                <span>{selected.size}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStudioOpen(false)
                  setCollectionOpen(true)
                }}
              >
                Change
              </button>
            </div>

            <fieldset>
              <legend>Choose your room</legend>
              <div className="room-options">
                {rooms.map((option) => (
                  <button
                    className={room === option.value ? 'active' : ''}
                    type="button"
                    key={option.value}
                    onClick={() => setRoom(option.value)}
                  >
                    <span className={`room-swatch ${option.value}`} />
                    {option.name}
                  </button>
                ))}
              </div>
              <label className={`upload-button ${room === 'custom' ? 'active' : ''}`}>
                <Icon name="upload" />
                <span>
                  <strong>Upload your own room</strong>
                  <small>JPG or PNG</small>
                </span>
                <input type="file" accept="image/png,image/jpeg" onChange={uploadRoom} />
              </label>
            </fieldset>

            <fieldset>
              <legend>Frame finish</legend>
              <div className="frame-options">
                {['walnut', 'oak', 'black', 'white'].map((option) => (
                  <button
                    aria-label={`${option} frame`}
                    className={`${option} ${frame === option ? 'active' : ''}`}
                    type="button"
                    key={option}
                    onClick={() => setFrame(option)}
                  >
                    <span />
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <div className="range-label">
                <legend>Artwork scale</legend>
                <output className="tabular-nums">{Math.round(artSize * 1.9)} cm</output>
              </div>
              <input
                aria-label="Artwork scale"
                className="range"
                type="range"
                min="34"
                max="68"
                value={artSize}
                onChange={(event) => setArtSize(Number(event.target.value))}
              />
              <div className="range-ends">
                <span>Small</span>
                <span>Statement</span>
              </div>
            </fieldset>
          </div>

          <div className="studio-footer">
            <a
              className="primary-button dark"
              href={`mailto:studio@example.com?subject=Enquiry%20about%20${encodeURIComponent(selected.title)}`}
            >
              Message the studio <Icon name="message" />
            </a>
            <p>Usually replies within 1–2 working days</p>
          </div>
        </aside>
      )}

      {adminOpen && (
        <div
          className="overlay admin-overlay"
          role="presentation"
          onMouseDown={() => setAdminOpen(false)}
        >
          <section
            className={`admin-modal ${isAuthenticated ? 'is-expanded' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="admin-header">
              <div>
                <span className="eyebrow">
                  {isAuthenticated ? 'Studio archive · Saved locally' : 'Studio access'}
                </span>
                <h2 id="admin-modal-title">
                  {isAuthenticated ? 'Manage Works' : 'Enter Studio Password'}
                </h2>
              </div>
              <div className="admin-header-actions">
                {isAuthenticated && (
                  <button
                    className="admin-lock-button"
                    type="button"
                    onClick={() => setIsAuthenticated(false)}
                  >
                    <Icon name="lock" size={14} />
                    <span>Lock</span>
                  </button>
                )}
                <button
                  aria-label="Close manage works"
                  className="icon-button"
                  type="button"
                  onClick={() => setAdminOpen(false)}
                >
                  <Icon name="close" />
                </button>
              </div>
            </div>

            {!isAuthenticated ? (
              <form className="admin-auth-form" onSubmit={handlePasswordSubmit}>
                <p className="admin-auth-copy">
                  Unlock the studio archive to upload paintings, replace the featured hero canvas,
                  and edit artwork metadata.
                </p>
                <label className="admin-field">
                  <span>Password</span>
                  <div className="password-input-wrap">
                    <input
                      autoFocus
                      type={showPassword ? 'text' : 'password'}
                      value={passwordInput}
                      onChange={(event) => {
                        setPasswordInput(event.target.value)
                        if (authError) setAuthError('')
                      }}
                      placeholder="Enter studio password"
                    />
                    <button
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="password-toggle"
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                    >
                      <Icon name={showPassword ? 'eyeOff' : 'eye'} size={16} />
                    </button>
                  </div>
                </label>
                {authError && (
                  <p className="admin-error" role="alert">
                    {authError}
                  </p>
                )}
                <div className="admin-auth-actions">
                  <button
                    className="admin-secondary-btn"
                    type="button"
                    onClick={() => setAdminOpen(false)}
                  >
                    Cancel
                  </button>
                  <button className="admin-primary-btn" type="submit">
                    Unlock Editor
                  </button>
                </div>
              </form>
            ) : (
              <div className="admin-body">
                {storageNotice && (
                  <div className="admin-error" role="alert">
                    {storageNotice}
                  </div>
                )}

                {/* Featured Hero Painting */}
                <section className="admin-section">
                  <div className="admin-section-head">
                    <h3>Featured Hero Painting</h3>
                    <span>Displayed on home screen</span>
                  </div>
                  <div className="hero-editor-row">
                    <div className="hero-thumb">
                      <img src={heroImage} alt="Featured hero" referrerPolicy="no-referrer" />
                    </div>
                    <div className="hero-editor-controls">
                      <label className="admin-field">
                        <span>Select from collection</span>
                        <select
                          value={heroConfig.workId}
                          onChange={(event) =>
                            setHeroConfig({ workId: event.target.value, customImage: null })
                          }
                        >
                          {works.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.title} ({w.year})
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="hero-upload-row">
                        <label className="admin-upload-inline">
                          <Icon name="upload" size={14} />
                          <span>
                            {isProcessingImage ? 'Processing...' : 'Upload custom hero image'}
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleHeroImageUpload}
                          />
                        </label>
                        {heroConfig.customImage && (
                          <button
                            className="admin-text-btn"
                            type="button"
                            onClick={() =>
                              setHeroConfig((prev) => ({ ...prev, customImage: null }))
                            }
                          >
                            Revert to selected work
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Upload New Artwork */}
                <section className="admin-section">
                  <div className="admin-section-head">
                    <h3>Add New Artwork</h3>
                    <span>Uploads save automatically</span>
                  </div>
                  <form className="new-work-form" onSubmit={handleAddWork}>
                    <label className={`new-work-dropzone ${newImage ? 'has-image' : ''}`}>
                      {newImage ? (
                        <img src={newImage} alt="New upload preview" />
                      ) : (
                        <>
                          <Icon name="upload" size={18} />
                          <strong>Choose painting image</strong>
                          <small>JPG, PNG, or WebP</small>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleNewImageUpload}
                      />
                    </label>
                    <div className="new-work-fields">
                      <label className="admin-field">
                        <span>Title</span>
                        <input
                          type="text"
                          value={newTitle}
                          onChange={(event) => setNewTitle(event.target.value)}
                          placeholder="e.g. Echoes in Plaster"
                        />
                      </label>
                      <label className="admin-field">
                        <span>Medium / Description</span>
                        <input
                          type="text"
                          value={newMedium}
                          onChange={(event) => setNewMedium(event.target.value)}
                          placeholder="e.g. Oil & cold wax on linen"
                        />
                      </label>
                      <div className="admin-field-pair">
                        <label className="admin-field">
                          <span>Dimensions / Size</span>
                          <input
                            type="text"
                            value={newSize}
                            onChange={(event) => setNewSize(event.target.value)}
                            placeholder="100 × 140 cm"
                          />
                        </label>
                        <label className="admin-field">
                          <span>Year</span>
                          <input
                            type="text"
                            value={newYear}
                            onChange={(event) => setNewYear(event.target.value)}
                            placeholder="2026"
                          />
                        </label>
                      </div>
                      <button
                        className="admin-primary-btn"
                        type="submit"
                        disabled={!newImage || isProcessingImage}
                      >
                        <Icon name="plus" size={15} />
                        <span>Add to Collection</span>
                      </button>
                    </div>
                  </form>
                </section>

                {/* Existing Selected Works */}
                <section className="admin-section">
                  <div className="admin-section-head">
                    <h3>Selected Works ({works.length})</h3>
                    <span>Edit metadata or swap paintings</span>
                  </div>
                  <div className="admin-works-list">
                    {works.map((work, index) => {
                      const isHero = !heroConfig.customImage && heroConfig.workId === work.id
                      return (
                        <article className="admin-work-item" key={work.id}>
                          <div className="admin-work-thumb-col">
                            <img src={work.image} alt={work.title} referrerPolicy="no-referrer" />
                            <label className="admin-replace-btn">
                              <Icon name="upload" size={13} />
                              <span>Replace</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(event) => handleReplaceWorkImage(work.id, event)}
                              />
                            </label>
                          </div>
                          <div className="admin-work-inputs">
                            <label className="admin-field">
                              <span>Title</span>
                              <input
                                type="text"
                                value={work.title}
                                onChange={(event) =>
                                  handleUpdateWork(work.id, 'title', event.target.value)
                                }
                              />
                            </label>
                            <label className="admin-field">
                              <span>Medium / Description</span>
                              <input
                                type="text"
                                value={work.medium}
                                onChange={(event) =>
                                  handleUpdateWork(work.id, 'medium', event.target.value)
                                }
                              />
                            </label>
                            <div className="admin-field-pair">
                              <label className="admin-field">
                                <span>Dimensions</span>
                                <input
                                  type="text"
                                  value={work.size}
                                  onChange={(event) =>
                                    handleUpdateWork(work.id, 'size', event.target.value)
                                  }
                                />
                              </label>
                              <label className="admin-field">
                                <span>Year</span>
                                <input
                                  type="text"
                                  value={work.year}
                                  onChange={(event) =>
                                    handleUpdateWork(work.id, 'year', event.target.value)
                                  }
                                />
                              </label>
                            </div>
                          </div>
                          <div className="admin-work-actions">
                            <button
                              className={`admin-chip-btn ${isHero ? 'is-active' : ''}`}
                              type="button"
                              onClick={() =>
                                setHeroConfig({ workId: work.id, customImage: null })
                              }
                            >
                              <Icon name="star" size={13} />
                              <span>{isHero ? 'Hero Work' : 'Set as Hero'}</span>
                            </button>
                            <button
                              className="admin-chip-btn"
                              type="button"
                              onClick={() => {
                                setAdminOpen(false)
                                setSelectedWork(index)
                                setScene('gallery')
                                setStudioOpen(true)
                              }}
                            >
                              <span>Preview Room</span>
                            </button>
                            <button
                              aria-label={`Delete ${work.title}`}
                              className="admin-delete-btn"
                              type="button"
                              onClick={() => handleDeleteWork(work.id)}
                            >
                              <Icon name="trash" size={14} />
                              <span>Remove</span>
                            </button>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </section>

                <div className="admin-footer">
                  <button
                    className={`admin-reset-btn ${confirmReset ? 'is-armed' : ''}`}
                    type="button"
                    onClick={handleResetDefaults}
                  >
                    {confirmReset ? 'Confirm restore defaults?' : 'Restore default works'}
                  </button>
                  <button
                    className="admin-primary-btn"
                    type="button"
                    onClick={() => setAdminOpen(false)}
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
