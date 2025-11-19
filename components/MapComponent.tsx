"use client"

import { useEffect } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix for default marker icons in Leaflet with Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

interface MapComponentProps {
  center: [number, number]
  zoom: number
  markers: Array<{
    id: string
    position: [number, number]
    title: string
    price: number
    onClick: () => void
  }>
}

export default function MapComponent({ center, zoom, markers }: MapComponentProps) {
  useEffect(() => {
    // Initialize map
    const map = L.map('map').setView(center, zoom)

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    // Add markers
    markers.forEach((marker) => {
      const leafletMarker = L.marker(marker.position)
        .addTo(map)
        .bindPopup(`
          <div style="text-align: center;">
            <strong>${marker.title}</strong><br/>
            <span style="color: #3b82f6; font-weight: bold;">$${marker.price.toLocaleString()}</span>
          </div>
        `)
        .on('click', marker.onClick)
    })

    // Cleanup on unmount
    return () => {
      map.remove()
    }
  }, [center, zoom, markers])

  return <div id="map" style={{ width: '100%', height: '100vh' }} />
}
