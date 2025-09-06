"use client"

import { useState } from "react"

interface SimpleSquareProps {
  locations: Array<{ id: string; name: string }>
  onLocationSelect: (location: { id: string; name: string }) => void
}

export default function SimpleSquare({ locations, onLocationSelect }: SimpleSquareProps) {
  const [isSpinning, setIsSpinning] = useState(false)

  const handleClick = () => {
    if (isSpinning || locations.length === 0) return

    setIsSpinning(true)

    // After animation, select random location
    setTimeout(() => {
      setIsSpinning(false)
      const randomLocation = locations[Math.floor(Math.random() * locations.length)]
      onLocationSelect(randomLocation)
    }, 800)
  }

  return (
    <div className="flex items-center justify-center">
      <div
        onClick={handleClick}
        className={`
          w-32 h-32 bg-accent rounded-lg cursor-pointer
          flex items-center justify-center text-4xl
          transition-all duration-300 hover:scale-105
          ${isSpinning ? "animate-spin" : ""}
          ${locations.length === 0 ? "opacity-50 cursor-not-allowed" : ""}
        `}
      >
        🍽️
      </div>
    </div>
  )
}
