import * as React from "react"

const brands = [
  { name: "Google", style: "font-sans font-medium tracking-normal" },
  { name: "Microsoft", style: "font-sans font-semibold tracking-tight" },
  { name: "Meta", style: "font-sans font-bold tracking-tight" },
  { name: "Anthropic", style: "font-sans font-normal tracking-wide" },
  { name: "Bloomberg", style: "font-display font-bold tracking-tight uppercase text-[80%]" },
  { name: "Reuters", style: "font-display font-bold tracking-widest uppercase text-[80%]" },
]

export function TrustStrip() {
  return (
    <div className="w-full border-y border-border-subtle bg-background-secondary/50 py-5 overflow-hidden">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col items-center justify-center gap-4 md:flex-row md:gap-8">
          <div className="flex items-center gap-4">
            <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.2em] text-foreground-muted">
              Read at
            </span>
            <div className="hidden md:block h-4 w-[1px] bg-border-subtle"></div>
          </div>

          {/* Desktop: static row */}
          <div className="hidden md:flex items-center gap-8 lg:gap-10">
            {brands.map((brand) => (
              <span
                key={brand.name}
                className={`text-sm lg:text-base text-foreground-muted/50 hover:text-foreground-muted transition-colors duration-300 select-none ${brand.style}`}
              >
                {brand.name}
              </span>
            ))}
          </div>

          {/* Mobile: scrolling marquee */}
          <div className="flex md:hidden w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div className="flex shrink-0 animate-[ticker_25s_linear_infinite] items-center gap-10">
              {[...brands, ...brands].map((brand, i) => (
                <span
                  key={`${brand.name}-${i}`}
                  className={`text-sm text-foreground-muted/50 whitespace-nowrap select-none ${brand.style}`}
                >
                  {brand.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
