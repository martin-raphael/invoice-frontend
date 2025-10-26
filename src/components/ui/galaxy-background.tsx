'use client'

import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  size: number
  opacity: number
  pulseSpeed: number
  pulseOffset: number
}

export function GalaxyBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Detect theme
    const isDark = document.documentElement.classList.contains('dark') || 
                   window.matchMedia('(prefers-color-scheme: dark)').matches

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // Create static particles with elegant distribution
    const particles: Particle[] = []
    const particleCount = Math.min(150, Math.floor((window.innerWidth * window.innerHeight) / 10000))
    
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.5 + 0.3,
        opacity: Math.random() * 0.6 + 0.4,
        pulseSpeed: Math.random() * 0.015 + 0.005,
        pulseOffset: Math.random() * Math.PI * 2
      })
    }

    // Create static nebula clouds
    const nebulas = [
      {
        x: canvas.width * 0.25,
        y: canvas.height * 0.3,
        radius: Math.min(canvas.width, canvas.height) * 0.25,
        color: isDark ? '#10b981' : '#059669',
        opacity: isDark ? 0.06 : 0.12
      },
      {
        x: canvas.width * 0.75,
        y: canvas.height * 0.4,
        radius: Math.min(canvas.width, canvas.height) * 0.2,
        color: isDark ? '#059669' : '#10b981',
        opacity: isDark ? 0.05 : 0.1
      },
      {
        x: canvas.width * 0.5,
        y: canvas.height * 0.7,
        radius: Math.min(canvas.width, canvas.height) * 0.22,
        color: isDark ? '#047857' : '#047857',
        opacity: isDark ? 0.04 : 0.08
      }
    ]

    let animationFrameId: number
    let time = 0

    const animate = () => {
      time++
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw static nebulas with gentle pulse
      nebulas.forEach(nebula => {
        const pulse = Math.sin(time * 0.0003) * 0.15 + 0.85
        
        const gradient = ctx.createRadialGradient(
          nebula.x,
          nebula.y,
          0,
          nebula.x,
          nebula.y,
          nebula.radius
        )
        
        const currentOpacity = nebula.opacity * pulse
        gradient.addColorStop(0, `${nebula.color}${Math.round(currentOpacity * 255).toString(16).padStart(2, '0')}`)
        gradient.addColorStop(0.6, `${nebula.color}${Math.round(currentOpacity * 80).toString(16).padStart(2, '0')}`)
        gradient.addColorStop(1, `${nebula.color}00`)
        
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(nebula.x, nebula.y, nebula.radius, 0, Math.PI * 2)
        ctx.fill()
      })

      // Draw particles with gentle pulsing
      particles.forEach(particle => {
        const pulse = Math.sin(time * particle.pulseSpeed + particle.pulseOffset) * 0.3 + 0.7
        const currentOpacity = particle.opacity * pulse

        // Subtle glow
        const glow = ctx.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          particle.size * 3
        )
        
        const glowColor = isDark ? 'rgba(16, 185, 129,' : 'rgba(5, 150, 105,'
        glow.addColorStop(0, `${glowColor} ${currentOpacity * (isDark ? 0.6 : 0.8)})`)
        glow.addColorStop(0.5, `${glowColor} ${currentOpacity * (isDark ? 0.2 : 0.3)})`)
        glow.addColorStop(1, `${glowColor} 0)`)
        
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size * 3, 0, Math.PI * 2)
        ctx.fill()

        // Bright core
        ctx.fillStyle = isDark 
          ? `rgba(255, 255, 255, ${currentOpacity})` 
          : `rgba(5, 150, 105, ${currentOpacity * 0.9})`
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fill()
      })

      // Subtle central glow
      const centerGlow = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        0,
        canvas.width / 2,
        canvas.height / 2,
        Math.min(canvas.width, canvas.height) * 0.4
      )
      
      const centerGlowColor = isDark ? 'rgba(16, 185, 129,' : 'rgba(5, 150, 105,'
      centerGlow.addColorStop(0, `${centerGlowColor} ${isDark ? 0.02 : 0.04})`)
      centerGlow.addColorStop(0.7, `${centerGlowColor} ${isDark ? 0.01 : 0.02})`)
      centerGlow.addColorStop(1, `${centerGlowColor} 0)`)
      
      ctx.fillStyle = centerGlow
      ctx.beginPath()
      ctx.arc(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.4, 0, Math.PI * 2)
      ctx.fill()

      animationFrameId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-70"
      style={{ background: 'transparent' }}
    />
  )
}