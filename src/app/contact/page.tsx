import { Metadata } from "next"
import { Mail, MessageSquare, Shield, Megaphone } from "lucide-react"

export const metadata: Metadata = {
  title: "Contact | AIFreshWire",
  description: "Get in touch with the AIFreshWire editorial, partnership, and support teams.",
}

const CONTACT_ROUTES = [
  {
    title: "Editorial Tips",
    description: "Submit breaking news, insider tips, or corrections to our editorial team.",
    icon: MessageSquare,
    email: "tips@aifreshwire.com",
    tag: "SECURE"
  },
  {
    title: "Partnerships & Ads",
    description: "Discuss sponsorship placements, B2B intelligence, or content syndication.",
    icon: Megaphone,
    email: "partners@aifreshwire.com",
    tag: "COMMERCIAL"
  },
  {
    title: "General Support",
    description: "Get help with your account, newsletter subscription, or billing.",
    icon: Mail,
    email: "support@aifreshwire.com",
    tag: "HELP"
  },
  {
    title: "Legal & Privacy",
    description: "Inquiries regarding our privacy policy, terms of service, or data requests.",
    icon: Shield,
    email: "legal@aifreshwire.com",
    tag: "COMPLIANCE"
  }
]

export default function ContactPage() {
  return (
    <main className="container mx-auto max-w-7xl px-4 py-12 md:px-8">
      <section className="pt-8">
        {/* Terminal Status Eyebrow */}
        <div className="mb-6 flex items-center justify-center gap-3 font-mono text-[10px] sm:text-xs font-bold tracking-widest text-signal-cyan">
          <div className="flex h-2 w-2 items-center justify-center">
            <span className="absolute h-2 w-2 animate-ping rounded-full bg-signal-cyan opacity-75"></span>
            <span className="relative h-1.5 w-1.5 rounded-full bg-signal-cyan"></span>
          </div>
          <span>COMMS LINK</span>
          <span className="text-foreground-muted opacity-50">/</span>
          <span className="text-foreground-secondary">SECURE CHANNELS</span>
        </div>

        <div className="text-center mb-16">
          <h1 className="mb-6 text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-foreground font-display">
            Direct routing.
          </h1>
          <p className="mx-auto max-w-2xl text-lg sm:text-xl text-foreground-secondary leading-relaxed font-light">
            Select the appropriate channel below. We prioritize editorial tips and active partnership inquiries.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
          {CONTACT_ROUTES.map((route) => (
            <a 
              key={route.title} 
              href={`mailto:${route.email}`}
              className="relative group block"
            >
              <div className="absolute -inset-0.5 rounded-xl bg-signal-cyan/0 group-hover:bg-signal-cyan/10 blur transition-colors duration-300"></div>
              <div className="relative h-full flex flex-col rounded-xl border border-border-subtle bg-surface/50 p-6 hover:border-signal-cyan/50 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-surface-elevated">
                    <route.icon className="w-5 h-5 text-signal-cyan" />
                  </div>
                  <span className="font-mono text-[10px] font-bold tracking-widest text-foreground-muted bg-surface px-2 py-1 rounded">
                    {route.tag}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-foreground mb-2">{route.title}</h3>
                <p className="text-sm text-foreground-secondary leading-relaxed mb-6 flex-grow">
                  {route.description}
                </p>
                
                <div className="font-mono text-xs text-signal-cyan mt-auto">
                  {route.email} &rarr;
                </div>
              </div>
            </a>
          ))}
        </div>

      </section>
    </main>
  )
}
