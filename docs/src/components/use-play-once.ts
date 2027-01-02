'use client'

import { useEffect, useRef, useState } from 'react'

export type PlayState = 'before' | 'after'

export const usePlayOnce = () => {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<PlayState | null>(null)

  useEffect(() => {
    const target = ref.current
    if (!target || state !== null) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finish = () => setState((current) => current ?? 'after')
    if (motion.matches || !window.IntersectionObserver) {
      finish()
      return
    }

    let timer: number | undefined
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.intersectionRatio >= 0.65)) return
        observer.disconnect()
        timer = window.setTimeout(finish, 1200)
      },
      { threshold: 0.65 },
    )
    observer.observe(target)
    motion.addEventListener('change', finish)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      motion.removeEventListener('change', finish)
    }
  }, [state])

  return { ref, state: state ?? 'before', setState }
}
