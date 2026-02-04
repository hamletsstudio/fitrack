import { useState, useRef, useEffect, useCallback } from 'react'
import { Camera, Loader2 } from 'lucide-react'
import Quagga from '@ericblade/quagga2'
import { Button, Modal } from '../ui'
import { getFoodByBarcode } from '../../lib/openFoodFacts'
import type { OpenFoodFactsProduct } from '../../types'

interface BarcodeScannerProps {
  onProductFound: (product: OpenFoodFactsProduct) => void
}

export function BarcodeScanner({ onProductFound }: BarcodeScannerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [manualBarcode, setManualBarcode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null)
  const scannerRef = useRef<HTMLDivElement>(null)
  const isInitializedRef = useRef(false)

  const stopScanner = useCallback(() => {
    if (isInitializedRef.current) {
      Quagga.stop()
      isInitializedRef.current = false
    }
    setScanning(false)
  }, [])

  const lookupBarcode = useCallback(async (barcode: string) => {
    if (!barcode.trim()) return

    // Prevent duplicate lookups
    if (barcode === lastScannedCode) return
    setLastScannedCode(barcode)

    setLoading(true)
    setError(null)

    const product = await getFoodByBarcode(barcode.trim())

    if (product) {
      stopScanner()
      onProductFound(product)
      setIsOpen(false)
    } else {
      setError('Product not found. Try a different barcode or add manually.')
      // Reset so user can scan again
      setTimeout(() => setLastScannedCode(null), 2000)
    }

    setLoading(false)
  }, [lastScannedCode, onProductFound, stopScanner])

  const startScanner = useCallback(async () => {
    if (!scannerRef.current || isInitializedRef.current) return

    setScanning(true)
    setError(null)

    try {
      const config = {
        inputStream: {
          name: 'Live',
          type: 'LiveStream',
          target: scannerRef.current,
          constraints: {
            facingMode: 'environment',
            width: { min: 640, ideal: 1280, max: 1920 },
            height: { min: 480, ideal: 720, max: 1080 },
          },
        },
        decoder: {
          readers: [
            'ean_reader',
            'ean_8_reader',
            'upc_reader',
            'upc_e_reader',
          ],
        },
        locate: true,
        locator: {
          patchSize: 'medium',
          halfSample: true,
        },
      }
      await Quagga.init(config as Parameters<typeof Quagga.init>[0])

      isInitializedRef.current = true
      Quagga.start()

      Quagga.onDetected((result) => {
        if (result?.codeResult?.code) {
          const code = result.codeResult.code
          // Play a subtle feedback
          if ('vibrate' in navigator) {
            navigator.vibrate(100)
          }
          lookupBarcode(code)
        }
      })
    } catch (err) {
      console.error('Scanner init error:', err)
      setError('Could not access camera. Please enter barcode manually.')
      setScanning(false)
    }
  }, [lookupBarcode])

  useEffect(() => {
    if (isOpen && scannerRef.current) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        startScanner()
      }, 100)
      return () => clearTimeout(timer)
    }
    return () => {
      stopScanner()
    }
  }, [isOpen, startScanner, stopScanner])

  function handleOpen() {
    setIsOpen(true)
    setError(null)
    setManualBarcode('')
    setLastScannedCode(null)
  }

  function handleClose() {
    stopScanner()
    setIsOpen(false)
    setError(null)
    setLastScannedCode(null)
  }

  return (
    <>
      <Button
        variant="secondary"
        onClick={handleOpen}
        className="w-full"
      >
        <Camera size={18} className="mr-2" />
        Scan barcode
      </Button>

      <Modal isOpen={isOpen} onClose={handleClose} title="Scan Barcode" size="md">
        <div className="space-y-4">
          {/* Scanner View */}
          <div className="relative aspect-[4/3] bg-neutral-900 rounded-xl overflow-hidden">
            <div ref={scannerRef} className="w-full h-full">
              {/* Quagga will inject video here */}
            </div>

            {/* Scanning overlay */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Scan line animation */}
              <div className="absolute inset-x-8 top-1/2 -translate-y-1/2">
                <div className="h-0.5 bg-red-500/70 animate-pulse" />
              </div>

              {/* Corner brackets */}
              <div className="absolute inset-8 border-2 border-white/30 rounded-lg">
                <div className="absolute -top-0.5 -left-0.5 w-6 h-6 border-t-2 border-l-2 border-white rounded-tl" />
                <div className="absolute -top-0.5 -right-0.5 w-6 h-6 border-t-2 border-r-2 border-white rounded-tr" />
                <div className="absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-2 border-l-2 border-white rounded-bl" />
                <div className="absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-2 border-r-2 border-white rounded-br" />
              </div>
            </div>

            {/* Status indicator */}
            <div className="absolute bottom-3 left-0 right-0 text-center">
              {scanning && !loading && (
                <span className="inline-flex items-center gap-2 px-3 py-1 bg-black/50 rounded-full text-white text-sm">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  Scanning...
                </span>
              )}
              {loading && (
                <span className="inline-flex items-center gap-2 px-3 py-1 bg-black/50 rounded-full text-white text-sm">
                  <Loader2 size={14} className="animate-spin" />
                  Looking up...
                </span>
              )}
            </div>
          </div>

          <div className="text-center text-sm text-neutral-500">
            Or enter barcode manually:
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value)}
              placeholder="e.g., 5000112637922"
              className="input flex-1"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  lookupBarcode(manualBarcode)
                }
              }}
            />
            <Button
              onClick={() => lookupBarcode(manualBarcode)}
              loading={loading}
            >
              Look up
            </Button>
          </div>

          {error && (
            <p className="text-sm text-red-500 text-center">{error}</p>
          )}

          <p className="text-xs text-neutral-400 text-center">
            Barcode data from Open Food Facts database
          </p>
        </div>
      </Modal>

      <style>{`
        #interactive.viewport > video {
          width: 100% !important;
          height: 100% !important;
          object-fit: cover !important;
        }
        #interactive.viewport > canvas {
          display: none !important;
        }
      `}</style>
    </>
  )
}
