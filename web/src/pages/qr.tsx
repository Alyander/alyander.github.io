import { useState, type FormEvent } from 'react'
import QRCode from 'qrcode'

const PERSONAL_CODES: Record<string, string> = {
  'i3AJ': 'RW3VeDek',
 'K5Up': 'nhySyir9',
  'Bq2f': 'M29hbaZ3',
  '3Mnm': 'diiK4Mew',
  'dKb7': 'Kow2Fkgd',
  'AYc3': 'prjEtE43',
  'bjX3': 'SkoQdM9r',
}

export default function QR() {
  const [code, setCode] = useState('')
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = code.trim()
    const value = PERSONAL_CODES[trimmed]

    if (!value) {
      setQrDataUrl(null)
      setError('Неверный личный код')
      return
    }

    try {
      const url = await QRCode.toDataURL(value, { width: 280, margin: 2 })
      setError(null)
      setQrDataUrl(url)
    } catch {
      setQrDataUrl(null)
      setError('Не удалось создать QR-код')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-10 text-white">
      <main className="w-full max-w-md rounded-3xl border border-red-200/20 bg-red-950/45 p-6 text-center shadow-2xl backdrop-blur-md sm:p-8">
        <h1 className="text-2xl font-bold sm:text-3xl">Получить QR-код</h1>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Введите личный код"
            className="w-full rounded-xl border border-red-200/30 bg-red-950/60 px-4 py-3 text-center text-white placeholder-red-200/60 focus:border-red-300 focus:outline-none"
          />
          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-6 py-3 font-semibold text-white shadow-lg transition hover:from-red-500 hover:to-rose-500 active:scale-[0.99]"
          >
            Создать QR-код
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-200">
            {error}
          </p>
        )}

        {qrDataUrl && (
          <div className="mt-6 flex flex-col items-center gap-2">
            <img
              src={qrDataUrl}
              alt="QR-код"
              className="h-56 w-56 rounded-2xl bg-white p-2 shadow-lg sm:h-64 sm:w-64"
            />
            <p>Пройдите на кухню и Отсканируйте Qr code</p>
          </div>
        )}
      </main>
    </div>
  )
}
