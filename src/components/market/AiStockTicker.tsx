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
  showSymbolLogo: false,
  colorTheme: "dark",
  isTransparent: true,
  displayMode: "regular",
  locale: "en",
}

export function AiStockTicker({ nonce }: { nonce?: string }) {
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
      widgetHost.className = "tradingview-widget-container__widget h-[34px]"

      const attribution = document.createElement("div")
      attribution.className = "sr-only"
      attribution.textContent = "Market data widget by TradingView."

      const script = document.createElement("script")
      script.type = "text/javascript"
      script.async = true
      script.src = TRADINGVIEW_SCRIPT_URL
      if (nonce) {
        script.setAttribute("nonce", nonce)
      }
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
  }, [nonce])

  return (
    <section
      aria-label="AI market pulse"
      className="h-[39px] border-b border-white/10 bg-[linear-gradient(90deg,rgba(0,229,255,0.06),rgba(5,6,8,0.96)_22%,rgba(5,6,8,0.96)_78%,rgba(16,185,129,0.05))]"
    >
      <div className="mx-auto max-w-screen-2xl px-3 py-0.5 md:px-8">
        <div className="flex min-h-[34px] items-center gap-2 overflow-hidden rounded-full border border-white/10 bg-black/55 px-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_rgba(0,0,0,0.16)] sm:gap-3 sm:px-3">
          <div className="flex shrink-0 items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-signal-cyan shadow-[0_0_12px_rgba(0,229,255,0.9)]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-signal-cyan sm:tracking-[0.24em]">
              <span className="sm:hidden">AI Pulse</span>
              <span className="hidden sm:inline">AI Market Pulse</span>
            </span>
          </div>
          <div className="h-5 w-px shrink-0 bg-white/10" aria-hidden="true" />
          <div className="relative min-w-0 flex-1 overflow-hidden" aria-hidden={failed}>
            {!failed ? (
              <div
                ref={containerRef}
                className="tradingview-widget-container h-[30px] max-h-[30px] overflow-hidden [&_iframe]:!h-[30px]"
              />
            ) : null}
          </div>
          <div className="hidden shrink-0 items-center gap-1.5 border-l border-white/10 pl-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground-muted lg:flex">
            <span>Market data</span>
            <span className="text-signal-cyan/80">TradingView</span>
          </div>
        </div>
      </div>
    </section>
  )
}
