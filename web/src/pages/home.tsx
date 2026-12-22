import { useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'

const SNOWFLAKES = [
  { left: '5%', size: 'text-sm', duration: '11s', delay: '0s' },
  { left: '14%', size: 'text-lg', duration: '15s', delay: '2s' },
  { left: '24%', size: 'text-xs', duration: '10s', delay: '4s' },
  { left: '36%', size: 'text-base', duration: '14s', delay: '1s' },
  { left: '48%', size: 'text-sm', duration: '12s', delay: '5s' },
  { left: '58%', size: 'text-xl', duration: '16s', delay: '0.5s' },
  { left: '68%', size: 'text-xs', duration: '11s', delay: '3s' },
  { left: '78%', size: 'text-base', duration: '13s', delay: '6s' },
  { left: '87%', size: 'text-sm', duration: '10s', delay: '2.5s' },
  { left: '94%', size: 'text-lg', duration: '14s', delay: '4.5s' },
]

export default function Home() {
  const [isScanning, setIsScanning] = useState(false)
  const [qrValue, setQrValue] = useState<string | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([])
  const [selectedCameraId, setSelectedCameraId] = useState<string>('')
  const result = (qrValue:string) => {
    let res = "";
    res+=qrValue.charAt(3);
    res+=qrValue.charAt(6);
    res+=qrValue.charAt(4);
    // Примерно # # (1 символ) (3 символ) # (2 символ) # #
    return res;
  }
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number | null>(null)

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }

  const closeScanner = () => {
    stopCamera()
    setIsScanning(false)
  }

  const openScanner = () => {
    setCameraError(null)
    setIsScanning(true)
  }

  const refreshCameras = async (activeDeviceId?: string) => {
    if (!navigator.mediaDevices?.enumerateDevices) return
    try {
      const devices = await navigator.mediaDevices.enumerateDevices()
      const videoDevices = devices.filter(
        (device) => device.kind === 'videoinput' && Boolean(device.deviceId),
      )
      setCameras(videoDevices)
      setSelectedCameraId((prev) => {
        if (prev && videoDevices.some((device) => device.deviceId === prev)) {
          return prev
        }
        if (activeDeviceId && videoDevices.some((device) => device.deviceId === activeDeviceId)) {
          return activeDeviceId
        }
        return ''
      })
    } catch {
      // Игнорируем ошибку получения списка устройств
    }
  }

  useEffect(() => {
    refreshCameras()
  }, [])

  useEffect(() => {
    if (!isScanning) return

    let cancelled = false

    const scanFrame = () => {
      if (cancelled) return

      const video = videoRef.current
      const canvas = canvasRef.current

      if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (ctx) {
          canvas.width = video.videoWidth
          canvas.height = video.videoHeight
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          })

          if (code && code.data) {
            setQrValue(code.data)
            stopCamera()
            setIsScanning(false)
            return
          }
        }
      }

      rafRef.current = requestAnimationFrame(scanFrame)
    }

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Камера не поддерживается в этом браузере.')
        setIsScanning(false)
        return
      }

      try {
        const videoConstraints: MediaTrackConstraints = selectedCameraId
          ? { deviceId: { exact: selectedCameraId } }
          : { facingMode: { ideal: 'environment' } }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        })

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        streamRef.current = stream
        const activeDeviceId = stream.getVideoTracks()[0]?.getSettings().deviceId
        refreshCameras(activeDeviceId)

        const video = videoRef.current
        if (!video) {
          stopCamera()
          setIsScanning(false)
          return
        }

        video.srcObject = stream
        await video.play()

        if (!cancelled) {
          rafRef.current = requestAnimationFrame(scanFrame)
        }
      } catch {
        if (!cancelled) {
          setCameraError('Не удалось получить доступ к камере. Проверьте разрешения.')
          stopCamera()
          setIsScanning(false)
        }
      }
    }

    startCamera()

    return () => {
      cancelled = true
      stopCamera()
    }
  }, [isScanning, selectedCameraId])

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">


      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {SNOWFLAKES.map((flake, index) => (
          <span
            key={index}
            className={`snowflake ${flake.size}`}
            style={{
              left: flake.left,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
            }}
          >
            ❄
          </span>
        ))}
      </div>

      <main className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-4 py-12 sm:px-6 md:py-16">
        <div className="w-full max-w-xl rounded-3xl border border-red-200/20 bg-red-950/45 p-6 text-center shadow-2xl shadow-red-950/60 backdrop-blur-md sm:p-10">

          <h1 className="text-xl font-bold tracking-tight text-white sm:text-5xl">
            Отсканируйте Qr-Code 
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-red-100/85 sm:text-base">
            Желательно понизить яркость смартфона
          </p>


          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {!isScanning ? (
              <button
                type="button"
                onClick={openScanner}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-950/50 transition hover:from-red-500 hover:to-rose-500 focus:outline-none focus:ring-2 focus:ring-red-300 focus:ring-offset-2 focus:ring-offset-red-950 active:scale-[0.99] sm:w-auto sm:text-base"
              >
                <span>Сканировать QR-код</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={closeScanner}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-red-200/30 bg-red-950/40 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-red-800/50 focus:outline-none focus:ring-2 focus:ring-red-300 sm:w-auto sm:text-base"
              >
                <span>✕</span>
                <span>Закрыть сканер</span>
              </button>
            )}
          </div>

          {cameras.length > 1 && (
            <div className="mt-4">
              <select
                aria-label="Выбор камеры"
                value={selectedCameraId}
                onChange={(e) => setSelectedCameraId(e.target.value)}
                className="w-full max-w-xs cursor-pointer rounded-2xl border border-red-200/30 bg-red-950/60 px-4 py-2.5 text-sm text-white focus:border-red-300 focus:outline-none"
              >
                {!selectedCameraId && (
                  <option value="" className="bg-red-950 text-white">
                    Камера по умолчанию
                  </option>
                )}
                {cameras.map((camera, index) => (
                  <option
                    key={camera.deviceId}
                    value={camera.deviceId}
                    className="bg-red-950 text-white"
                  >
                    {camera.label || `Камера ${index + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {cameraError && (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-red-300/40 bg-red-950/70 px-4 py-3 text-sm text-red-100"
            >
              {cameraError}
            </div>
          )}

          {isScanning && (
            <div className="mt-6">
              <div className="relative mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-2xl border-2 border-red-300/70 bg-red-950/80 shadow-xl">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-6 rounded-xl border-2 border-dashed border-red-200/85"
                />
              </div>
              <p className="mt-3 text-xs text-red-100/80 sm:text-sm">
                Наведите камеру на QR-код — сканер закроется автоматически.
              </p>
              <canvas ref={canvasRef} className="hidden" />
            </div>
          )}
        </div>
        

       {qrValue && (
         <section
          aria-label="Подарок"
          className="mt-8  w-full max-w-3xl grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-3"
        >
          <div className="rounded-2xl border border-red-200/25 bg-red-950/50 p-4 text-center backdrop-blur-sm">
            <h2 className="mt-2 text-sm font-semibold text-red-200">Ваш подарок под кодом</h2>
            <p className="mt-1 text-sm leading-relaxed text-red-50">
              {result(qrValue)}
            </p>
          </div>
          </section>
       )}
      </main>
    </div>
  )
}
