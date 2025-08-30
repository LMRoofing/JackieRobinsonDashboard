'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface MapViewProps {
  buildings: any[]
  selectedBuilding: any
  onMarkerClick: (id: number) => void
}

export default function MapView({ buildings, selectedBuilding, onMarkerClick }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    // Initialize map
    const map = L.map(mapRef.current).setView([40.8020, -73.9400], 13)
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map)

    mapInstanceRef.current = map

    // Custom numbered icon
    const createNumberedIcon = (number: number, isSelected: boolean = false) => {
      return L.divIcon({
        html: `<div style="
          background: ${isSelected ? '#dc2626' : '#ef4444'};
          color: white;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          border: 2px solid white;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        ">${number}</div>`,
        className: 'numbered-marker',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      })
    }

    // Add markers
    buildings.forEach((building, index) => {
      const marker = L.marker([building.lat, building.lng], {
        icon: createNumberedIcon(index + 1)
      }).addTo(map)
      
      marker.bindPopup(`
        <div style="padding: 10px; min-width: 200px;">
          <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold;">${building.name}</h3>
          <p style="margin: 4px 0; color: #666; font-size: 13px;">${building.address}</p>
          <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #eee;">
            <p style="margin: 0; font-size: 14px;"><strong>$${building.totalInvestment}M</strong> Total Investment</p>
            <p style="margin: 4px 0; font-size: 12px; color: #10b981;">Roofing: $${building.roofingCost}M</p>
            <p style="margin: 0; font-size: 12px; color: #ef4444;">Facade: $${building.facadeCost}M</p>
          </div>
        </div>
      `)
      
      marker.on('click', () => {
        onMarkerClick(building.id)
        markersRef.current.forEach((m, i) => {
          m.setIcon(createNumberedIcon(i + 1, buildings[i].id === building.id))
        })
      })
      
      markersRef.current.push(marker)
    })
  }, [buildings, onMarkerClick])

  // Update selected marker
  useEffect(() => {
    if (selectedBuilding && markersRef.current.length > 0) {
      markersRef.current.forEach((marker, index) => {
        const isSelected = buildings[index].id === selectedBuilding.id
        const icon = L.divIcon({
          html: `<div style="
            background: ${isSelected ? '#dc2626' : '#ef4444'};
            color: white;
            width: ${isSelected ? '36px' : '30px'};
            height: ${isSelected ? '36px' : '30px'};
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            border: ${isSelected ? '3px' : '2px'} solid white;
            box-shadow: 0 ${isSelected ? '4px 12px' : '2px 6px'} rgba(0,0,0,${isSelected ? '0.4' : '0.3'});
            transition: all 0.3s;
          ">${index + 1}</div>`,
          className: 'numbered-marker',
          iconSize: isSelected ? [36, 36] : [30, 30],
          iconAnchor: isSelected ? [18, 18] : [15, 15]
        })
        marker.setIcon(icon)
      })
    }
  }, [selectedBuilding, buildings])

  return <div ref={mapRef} className="w-full h-full" />
}