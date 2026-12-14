'use client'

import { useEffect, useRef, useState } from 'react'

function parseStat(value: string) {
  const match = value.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/)
  if (!match) return null

  const decimalPlaces = match[2].split('.')[1]?.length ?? 0

  return {
    prefix: match[1],
    target: Number(match[2].replaceAll(',', '')),
    suffix: match[3],
    usesGrouping: match[2].includes(','),
    decimalPlaces,
  }
}

export function CountUpStat({ value, label }: { value: string; label: string }) {
  const parsed = parseStat(value)
  const elementRef = useRef<HTMLElement>(null)
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    if (!parsed || !elementRef.current) return

    const element = elementRef.current
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion || !('IntersectionObserver' in window)) {
      setCount(parsed.target)
      return
    }

    let frame = 0
    let observer: IntersectionObserver | undefined
    const duration = 1600

    observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return

      observer?.disconnect()
      const startedAt = performance.now()
      const animate = (now: number) => {
        const progress = Math.min((now - startedAt) / duration, 1)
        const easedProgress = 1 - (1 - progress) ** 4
        setCount(parsed.decimalPlaces > 0
          ? Number((parsed.target * easedProgress).toFixed(parsed.decimalPlaces))
          : Math.round(parsed.target * easedProgress))
        if (progress < 1) frame = requestAnimationFrame(animate)
      }
      frame = requestAnimationFrame(animate)
    }, { threshold: 0.35 })

    observer.observe(element)
    return () => {
      observer?.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [parsed?.target])

  if (!parsed) return <strong>{value}</strong>

  const displayedCount = count === null ? 0 : count
  const formattedCount = parsed.usesGrouping || parsed.decimalPlaces > 0
    ? displayedCount.toLocaleString('en-US', {
      minimumFractionDigits: parsed.decimalPlaces,
      maximumFractionDigits: parsed.decimalPlaces,
    })
    : String(displayedCount)

  return (
    <strong ref={elementRef} aria-label={`${value} ${label}`}>
      {parsed.prefix}{formattedCount}{parsed.suffix}
    </strong>
  )
}
