'use client'
import { useEffect, useState } from 'react'

export default function Toast({ message, visible }) {
  return (
    <div style={{
      position: 'fixed',
      top: 20,
      left: '50%',
      transform: `translateX(-50%) translateY(${visible ? '0' : '-80px'})`,
      background: '#2D1B33',
      color: 'white',
      padding: '10px 20px',
      borderRadius: 20,
      fontSize: 13,
      fontWeight: 700,
      zIndex: 999,
      transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)',
      whiteSpace: 'nowrap',
      pointerEvents: 'none',
      fontFamily: 'Nunito, sans-serif',
    }}>
      {message}
    </div>
  )
}
