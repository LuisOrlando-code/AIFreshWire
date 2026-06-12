"use client"
import * as React from "react"
import { GlobalIntelligenceMap } from "@/components/dashboard/GlobalIntelligenceMap"
import { SentimentHeatmap } from "@/components/dashboard/SentimentHeatmap"
import { TrendingPanel } from "@/components/dashboard/TrendingPanel"
import { SourceVerification } from "@/components/dashboard/SourceVerification"
import { AnalystPanel } from "@/components/dashboard/AnalystPanel"
import { motion } from "framer-motion"

export function IntelligenceDashboard() {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } }
  }

  return (
    <section className="py-8 border-t border-border-subtle mt-4">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-foreground font-display flex items-center gap-2">
          <span className="h-4 w-1 bg-signal-cyan rounded-sm"></span>
          Intelligence Dashboard
        </h2>
      </div>
      <motion.div 
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-50px" }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <motion.div variants={item} className="lg:col-span-2">
          {/* We wrap the component to apply framer motion. The components internally handle their own heights and some col-span classes, but the wrapper dictates the grid cell. 
              Let's make sure the wrappers take full height of the cell. */}
          <div className="h-full"><GlobalIntelligenceMap /></div>
        </motion.div>
        <motion.div variants={item} className="h-full">
          <SentimentHeatmap />
        </motion.div>
        <motion.div variants={item} className="h-full">
          <TrendingPanel />
        </motion.div>
        <motion.div variants={item} className="h-full">
          <SourceVerification />
        </motion.div>
        <motion.div variants={item} className="lg:col-span-2 h-full">
          <AnalystPanel />
        </motion.div>
      </motion.div>
    </section>
  )
}
