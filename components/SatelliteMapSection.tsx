'use client'

import { useState } from 'react'

interface SatelliteMapSectionProps {
  buildings: any[]
  selectedBuilding: any
  onMarkerClick: (id: number) => void
  onBuildingSelect: (building: any) => void
  onSOVClick?: (building: any, type: 'roofing' | 'facade') => void
}

export default function SatelliteMapSection({ 
  buildings, 
  selectedBuilding, 
  onMarkerClick, 
  onBuildingSelect,
  onSOVClick 
}: SatelliteMapSectionProps) {
  const [currentView, setCurrentView] = useState<number>(0)

  // Center coordinates for Harlem area
  const centerLat = 40.8050
  const centerLng = -73.9450

  // Create Google Maps embed URL for satellite view
  const getMapEmbedUrl = (lat?: number, lng?: number) => {
    const targetLat = lat || centerLat
    const targetLng = lng || centerLng
    const zoom = lat ? 20 : 15
    return `https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d1000!2d${targetLng}!3d${targetLat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e1!3m2!1sen!2sus!4v1609459200000!5m2!1sen!2sus&t=k&z=${zoom}`
  }

  const handleBuildingSelect = (building: any) => {
    setCurrentView(building.id)
    onMarkerClick(building.id)
    onBuildingSelect(building)
  }

  const currentBuilding = selectedBuilding || buildings[0]

  return (
    <div className="space-y-4">
      {/* Satellite Map */}
      <div className="bg-white p-2 rounded-xl shadow-lg">
        <div className="relative">
          <iframe
            width="100%"
            height="600"
            style={{ border: 0, borderRadius: '12px' }}
            loading="lazy"
            allowFullScreen
            src={getMapEmbedUrl(currentBuilding?.lat, currentBuilding?.lng)}
            title={`Satellite view of ${currentBuilding?.name || 'Harlem Buildings'}`}
          />
          
          {/* Overlay info panel */}
          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg p-4 shadow-lg max-w-xs">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                {buildings.findIndex(b => b.id === currentBuilding?.id) + 1 || 1}
              </div>
              <h3 className="font-bold text-sm">{currentBuilding?.name}</h3>
            </div>
            <p className="text-xs text-gray-600 mb-2">{currentBuilding?.address}</p>
            <div className="flex gap-2 text-xs">
              <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                ${currentBuilding?.roofingCost}M Roof
              </span>
              <span className="bg-red-100 text-red-800 px-2 py-1 rounded">
                ${currentBuilding?.facadeCost}M Facade
              </span>
            </div>
          </div>

          {/* Map controls */}
          <div className="absolute top-4 right-4 space-y-2">
            <button
              onClick={() => window.open(`https://maps.google.com/maps?q=${currentBuilding?.lat},${currentBuilding?.lng}&t=k&z=20`, '_blank')}
              className="bg-blue-500 text-white px-3 py-2 rounded-lg text-sm font-medium shadow-lg hover:bg-blue-600 transition-colors"
            >
              🛰️ Full Screen
            </button>
          </div>
        </div>
      </div>

      {/* Building Grid Selector */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="font-bold text-lg mb-4 text-gray-800">Select Building for Satellite View</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {buildings.map((building, index) => (
            <button
              key={building.id}
              onClick={() => handleBuildingSelect(building)}
              className={`p-3 rounded-lg border-2 transition-all text-left ${
                currentBuilding?.id === building.id
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-200 hover:border-red-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                  currentBuilding?.id === building.id ? 'bg-red-600' : 'bg-red-500'
                }`}>
                  {index + 1}
                </div>
                <span className="font-medium text-sm">{building.name}</span>
              </div>
              <p className="text-xs text-gray-600">{building.zone}</p>
              <div className="flex gap-1 mt-2">
                <span className="text-xs bg-green-100 text-green-700 px-1 py-0.5 rounded">
                  R: ${building.roofingCost}M
                </span>
                <span className="text-xs bg-red-100 text-red-700 px-1 py-0.5 rounded">
                  F: ${building.facadeCost}M
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Current Building Details */}
        {currentBuilding && (
          <div className="border-t pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-bold text-lg text-gray-800">{currentBuilding.name}</h4>
                <p className="text-sm text-gray-600 mb-1">{currentBuilding.address}</p>
                <p className="text-xs text-gray-500 mb-3">{currentBuilding.zone} • {currentBuilding.floors} floors</p>
                
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3 border border-blue-200">
                  <p className="text-xl font-bold text-blue-900">${currentBuilding.totalInvestment}M</p>
                  <p className="text-sm text-blue-700">Total Investment</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <button 
                  onClick={() => window.open(`https://maps.google.com/maps?q=${currentBuilding.lat},${currentBuilding.lng}&t=k&z=20`, '_blank')}
                  className="w-full bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors font-medium shadow-md"
                >
                  🛰️ Google Maps Satellite
                </button>
                <button 
                  onClick={() => onSOVClick?.(currentBuilding, 'roofing')}
                  disabled={currentBuilding.roofingCost === 0}
                  className={`w-full px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentBuilding.roofingCost > 0
                      ? 'bg-green-500 text-white hover:bg-green-600 shadow-md'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  🟢 Roofing SOV (${currentBuilding.roofingCost}M)
                </button>
                <button 
                  onClick={() => onSOVClick?.(currentBuilding, 'facade')}
                  disabled={currentBuilding.facadeCost === 0}
                  className={`w-full px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentBuilding.facadeCost > 0
                      ? 'bg-red-500 text-white hover:bg-red-600 shadow-md'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  🔴 Facade SOV (${currentBuilding.facadeCost}M)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}