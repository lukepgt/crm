'use client'

import { useMemo, useRef, useState } from 'react'

type HourlyBookingPoint = {
  hour: number
  count: number
}

type TooltipState = {
  x: number
  y: number
  label: string
} | null

type HourlyBookingChartProps = {
  data: HourlyBookingPoint[]
}

export default function HourlyBookingChart({ data }: HourlyBookingChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [tooltip, setTooltip] = useState<TooltipState>(null)

  const {
    chartWidth,
    chartHeight,
    chartPaddingX,
    chartPaddingY,
    innerWidth,
    innerHeight,
    xStep,
    points,
    maxCount,
  } = useMemo(() => {
    const width = 1000
    const height = 160
    const paddingX = 24
    const paddingY = 20
    const innerW = width - paddingX * 2
    const innerH = height - paddingY * 2
    const step = data.length > 1 ? innerW / (data.length - 1) : innerW
    const max = Math.max(1, ...data.map(point => point.count))
    const pointString = data
      .map((point, index) => {
        const x = paddingX + index * step
        const y = paddingY + (1 - point.count / max) * innerH
        return `${x},${y}`
      })
      .join(' ')

    return {
      chartWidth: width,
      chartHeight: height,
      chartPaddingX: paddingX,
      chartPaddingY: paddingY,
      innerWidth: innerW,
      innerHeight: innerH,
      xStep: step,
      points: pointString,
      maxCount: max,
    }
  }, [data])

  const formatHour = (hour: number) => {
    if (hour === 0) return '12 AM'
    if (hour === 12) return '12 PM'
    if (hour > 12) return `${hour - 12} PM`
    return `${hour} AM`
  }

  const handleHover = (event: React.MouseEvent<SVGRectElement>, hour: number, count: number) => {
    if (!containerRef.current) {
      return
    }
    const bounds = containerRef.current.getBoundingClientRect()
    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    const label = `${formatHour(hour)}: ${count} ${count === 1 ? 'booking' : 'bookings'}`
    setTooltip({ x, y, label })
  }

  return (
    <div ref={containerRef} className="relative w-full">
      {tooltip && (
        <div
          className="absolute z-10 rounded-md bg-slate-900 px-2 py-1 text-xs text-white shadow-lg"
          style={{ left: tooltip.x + 12, top: tooltip.y - 28 }}
        >
          {tooltip.label}
        </div>
      )}
      <div className="w-full">
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-40">
          <defs>
            <linearGradient id="bookingFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon
            points={`${points} ${chartWidth - chartPaddingX},${chartHeight - chartPaddingY} ${chartPaddingX},${chartHeight - chartPaddingY}`}
            fill="url(#bookingFill)"
          />
          {data.map((_, index) => {
            const x = chartPaddingX + index * xStep
            return (
              <line
                key={`grid-${index}`}
                x1={x}
                x2={x}
                y1={chartPaddingY}
                y2={chartHeight - chartPaddingY}
                stroke="#94a3b8"
                strokeOpacity="0.25"
                strokeWidth="1"
              />
            )
          })}
          <polyline
            points={points}
            fill="none"
            stroke="#2563eb"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {data.map((point, index) => {
            const x = chartPaddingX + index * xStep
            const y = chartPaddingY + (1 - point.count / maxCount) * innerHeight
            return (
              <circle
                key={point.hour}
                cx={x}
                cy={y}
                r="4"
                className="fill-blue-500"
                stroke="#1d4ed8"
                strokeWidth="1.5"
              />
            )
          })}
          {data.map((point, index) => {
            const x = chartPaddingX + index * xStep
            const width = index === 0 || index === data.length - 1 ? xStep / 2 : xStep
            const left = index === 0 ? chartPaddingX : x - xStep / 2
            return (
              <rect
                key={`hit-${point.hour}`}
                x={left}
                y={chartPaddingY}
                width={width}
                height={innerHeight}
                fill="transparent"
                onMouseMove={(event) => handleHover(event, point.hour, point.count)}
                onMouseLeave={() => setTooltip(null)}
              />
            )
          })}
          {data.map((point, index) => {
            const x = chartPaddingX + index * xStep
            return (
              <text
                key={`label-${point.hour}`}
                x={x}
                y={chartHeight - 4}
                textAnchor={index === 0 ? 'start' : index === data.length - 1 ? 'end' : 'middle'}
                className="fill-slate-500 text-[10px]"
              >
                {formatHour(point.hour)}
              </text>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
