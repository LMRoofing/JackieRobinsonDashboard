'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix for default markers in Next.js
if (typeof window !== 'undefined') {
  delete (L.Icon.Default.prototype as any)._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  })
}

interface MapSectionProps {
  buildings: any[]
  selectedBuilding: any
  onMarkerClick: (id: number) => void
  onBuildingSelect: (building: any) => void
  onSOVClick?: (building: any, type: 'roofing' | 'facade') => void
}

export default function MapSection({ buildings, selectedBuilding, onMarkerClick, onBuildingSelect, onSOVClick }: MapSectionProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<{ [key: number]: L.Marker }>({})

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    // Initialize map centered on Harlem with closer zoom
    const map = L.map(mapRef.current).setView([40.8030, -73.9400], 16)
    
    // Add OpenStreetMap tile layer - cleaner view
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map)

    mapInstanceRef.current = map

    // Create custom numbered icons
    const createNumberIcon = (number: number, isSelected: boolean = false) => {
      return L.divIcon({
        html: `
          <div style="
            background: ${isSelected ? '#dc2626' : '#ef4444'};
            color: white;
            width: ${isSelected ? '36px' : '30px'};
            height: ${isSelected ? '36px' : '30px'};
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: ${isSelected ? '16px' : '14px'};
            border: ${isSelected ? '3px' : '2px'} solid white;
            box-shadow: 0 ${isSelected ? '4px' : '2px'} ${isSelected ? '8px' : '4px'} rgba(0,0,0,0.3);
            transition: all 0.3s;
          ">
            ${number}
          </div>
        `,
        className: 'custom-div-icon',
        iconSize: isSelected ? [36, 36] : [30, 30],
        iconAnchor: isSelected ? [18, 18] : [15, 15],
      })
    }

    // Add markers for each building
    buildings.forEach((building, index) => {
      const marker = L.marker([building.lat, building.lng], {
        icon: createNumberIcon(index + 1, false)
      }).addTo(map)

      // Create popup content
      const popupContent = `
        <div style="min-width: 250px; padding: 10px;">
          <h3 style="margin: 0 0 8px 0; font-weight: bold; font-size: 16px;">${building.name}</h3>
          <p style="margin: 4px 0; color: #666; font-size: 13px;">${building.address}</p>
          <div style="background: #f3f4f6; padding: 8px; border-radius: 6px; margin: 8px 0;">
            <p style="margin: 0; font-size: 20px; font-weight: bold;">$${building.totalInvestment}M</p>
            <p style="margin: 0; font-size: 11px; color: #666;">Total Investment</p>
          </div>
          <div style="display: flex; gap: 8px; margin-top: 8px;">
            <div style="flex: 1;">
              <div style="background: #10b981; color: white; padding: 4px; border-radius: 4px; text-align: center; font-size: 12px; font-weight: bold;">
                $${building.roofingCost}M
              </div>
              <p style="margin: 2px 0 0 0; font-size: 10px; color: #10b981; text-align: center;">Roofing (${building.roofingPercent}%)</p>
            </div>
            <div style="flex: 1;">
              <div style="background: #ef4444; color: white; padding: 4px; border-radius: 4px; text-align: center; font-size: 12px; font-weight: bold;">
                $${building.facadeCost}M
              </div>
              <p style="margin: 2px 0 0 0; font-size: 10px; color: #ef4444; text-align: center;">Facade (${building.facadePercent}%)</p>
            </div>
          </div>
        </div>
      `

      marker.bindPopup(popupContent)

      // Handle marker click
      marker.on('click', () => {
        onMarkerClick(building.id)
        onBuildingSelect(building)
        
        // Update all markers to show selection
        Object.keys(markersRef.current).forEach(key => {
          const id = parseInt(key)
          const idx = buildings.findIndex(b => b.id === id)
          const isSelected = id === building.id
          markersRef.current[id].setIcon(createNumberIcon(idx + 1, isSelected))
        })
      })

      markersRef.current[building.id] = marker
    })

    // Cleanup on unmount
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }

  }, [buildings, onMarkerClick, onBuildingSelect])

  // Update marker selection when selectedBuilding changes
  useEffect(() => {
    if (selectedBuilding && markersRef.current[selectedBuilding.id]) {
      Object.keys(markersRef.current).forEach(key => {
        const id = parseInt(key)
        const idx = buildings.findIndex(b => b.id === id)
        const isSelected = id === selectedBuilding.id
        markersRef.current[id].setIcon(
          L.divIcon({
            html: `
              <div style="
                background: ${isSelected ? '#dc2626' : '#ef4444'};
                color: white;
                width: ${isSelected ? '36px' : '30px'};
                height: ${isSelected ? '36px' : '30px'};
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                font-size: ${isSelected ? '16px' : '14px'};
                border: ${isSelected ? '3px' : '2px'} solid white;
                box-shadow: 0 ${isSelected ? '4px' : '2px'} ${isSelected ? '8px' : '4px'} rgba(0,0,0,0.3);
              ">
                ${idx + 1}
              </div>
            `,
            className: 'custom-div-icon',
            iconSize: isSelected ? [36, 36] : [30, 30],
            iconAnchor: isSelected ? [18, 18] : [15, 15],
          })
        )
      })

      // Center map on selected building
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setView([selectedBuilding.lat, selectedBuilding.lng], 15, { animate: true })
      }
    }
  }, [selectedBuilding, buildings])

  return (
    <div className="space-y-4">
      <div 
        ref={mapRef} 
        className="w-full h-[600px] rounded-lg shadow-lg border border-gray-200" 
        style={{ zIndex: 1 }}
      />
      
      {selectedBuilding && (
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-bold text-lg text-gray-800">{selectedBuilding.name}</h3>
              <p className="text-sm text-gray-600">{selectedBuilding.address}</p>
              <p className="text-xs text-gray-500 mt-1">{selectedBuilding.zone} • {selectedBuilding.floors} floors</p>
            </div>
            <span className="text-xs px-2 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full font-medium">
              {selectedBuilding.zone}
            </span>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 mb-4 border border-blue-200">
            <p className="text-2xl font-bold text-blue-900">${selectedBuilding.totalInvestment}M</p>
            <p className="text-sm text-blue-700">Total Investment</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => onSOVClick?.(selectedBuilding, 'roofing')}
              disabled={selectedBuilding.roofingCost === 0}
              className={`py-3 px-4 rounded-lg font-medium text-sm transition-all ${
                selectedBuilding.roofingCost > 0
                  ? 'bg-green-500 text-white hover:bg-green-600 active:scale-95 shadow-md'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              🟢 Roofing SOV (${selectedBuilding.roofingCost}M)
            </button>
            <button 
              onClick={() => onSOVClick?.(selectedBuilding, 'facade')}
              disabled={selectedBuilding.facadeCost === 0}
              className={`py-3 px-4 rounded-lg font-medium text-sm transition-all ${
                selectedBuilding.facadeCost > 0
                  ? 'bg-red-500 text-white hover:bg-red-600 active:scale-95 shadow-md'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              🔴 Facade SOV (${selectedBuilding.facadeCost}M)
            </button>
          </div>
        </div>
      )}
    </div>
  )
}