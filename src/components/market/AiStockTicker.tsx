"use client"

import { useEffect, useRef, useState } from "react"

const TRADINGVIEW_SCRIPT_URL =
  "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js"

const SYMBOLS = [
  { proName: "NASDAQ:NVDA", description: "Nvidia" },
  { proName: "NASDAQ:MSFT", description: "Microsoft" },
  { proName: "NASDAQ:GOOGL", description: "Alphabet" },
  { proName: "NASDAQ:META", description: "Meta" },
  { proName: "NASDAQ:AMZN", description: "Amazon" },
  { proName: "NASDAQ:AMD", description: "AMD" },
  { proName: "NASDAQ:AVGO", description: "Broadcom" },
  { proName: "NYSE:TSM", description: "TSMC" },
  { proName: "NASDAQ:ARM", description: "Arm" },
  { proName: "NASDAQ:PLTR", description: "Palantir" },
  { proName: "NYSE:ORCL", description: "Oracle" },
  { proName: "NASDAQ:SMCI", description: "Super Micro Computer" },
  { proName: "NASDAQ:TSLA", description: "Tesla" },
]

const WIDGET_CONFIG = {
  symbols: SYMBOLS,
  showSymbolLogo: true,
  colorTheme: "dark",
  isTransparent: true,
  displayMode: "regular",
  locale: "en",
}

export function AiStockTicker() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const container = containerRef.current

    if (!container) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      if (!containerRef.current) {
        return
      }

      const widgetHost = document.createElement("div")
      widgetHost.className = "tradingview-widget-container__widget h-[38px]"

      const attribution = document.createElement("div")
      attribution.className = "sr-only"
      attribution.textContent = "Market data widget by TradingView."

      const script = document.createElement("script")
      script.type = "text/javascript"
      script.async = true
      script.src = TRADINGVIEW_SCRIPT_URL
      script.textContent = JSON.stringify(WIDGET_CONFIG)
      script.onerror = () => {
        setFailed(true)
      }

      container.textContent = ""
      container.append(widgetHost, attribution, script)
    }, 300)

    return () => {
      window.clearTimeout(timeoutId)
      container.textContent = ""
    }
  }, [])

  return (
    <section
      aria-label="AI market pulse"
      className="border-b border-white/10 bg-black/85"
    >
      <div className="mx-auto flex min-h-[42px] max-w-screen-2xl items-center gap-3 px-4 md:px-8">
        <span className="shrink-0 rounded-full border border-signal-cyan/30 bg-signal-cyan/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-signal-cyan shadow-[0_0_18px_rgba(0,229,255,0.08)]">
          AI Market Pulse
        </span>
        <div className="min-w-0 flex-1 overflow-hidden" aria-hidden={failed}>
          {!failed ? (
            <div
              ref={containerRef}
              className="tradingview-widget-container h-[38px] overflow-hidden"
            />
          ) : null}
        </div>
      </div>
    </section>
  )
}
