'use client'

import { useState, useCallback } from 'react'
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api'

const mapContainerStyle = {
  width: '100%',
  height: '800px',
  borderRadius: '12px'
}

// Calculate bounds to fit all buildings
const getBounds = (buildings: any[]) => {
  if (buildings.length === 0) return null
  
  let minLat = buildings[0].lat
  let maxLat = buildings[0].lat
  let minLng = buildings[0].lng
  let maxLng = buildings[0].lng
  
  buildings.forEach(building => {
    minLat = Math.min(minLat, building.lat)
    maxLat = Math.max(maxLat, building.lat)
    minLng = Math.min(minLng, building.lng)
    maxLng = Math.max(maxLng, building.lng)
  })
  
  // Minimal padding for very close zoom (about 0.0005 degrees ~ 50 meters)
  const padding = 0.0005
  
  return {
    north: maxLat + padding,
    south: minLat - padding,
    east: maxLng + padding,
    west: minLng - padding
  }
}

// Calculate center based on all building coordinates
const getCenter = (buildings: any[]) => {
  if (buildings.length === 0) return { lat: 40.8030, lng: -73.9450 }
  
  const avgLat = buildings.reduce((sum, building) => sum + building.lat, 0) / buildings.length
  const avgLng = buildings.reduce((sum, building) => sum + building.lng, 0) / buildings.length
  
  return {
    lat: avgLat,
    lng: avgLng
  }
}

const mapOptions = {
  mapTypeId: 'hybrid' as google.maps.MapTypeId, // Satellite view with street labels
  tilt: 0,
  streetViewControl: true,
  mapTypeControl: true,
  mapTypeControlOptions: {
    mapTypeIds: ['hybrid', 'satellite', 'roadmap']
  },
  zoomControl: true,
  scaleControl: true,
  fullscreenControl: true
}

interface GoogleMapSectionProps {
  buildings: any[]
  selectedBuilding: any
  onMarkerClick: (id: number) => void
  onBuildingSelect: (building: any) => void
  onSOVClick?: (building: any, type: 'roofing' | 'facade') => void
}

// Google Maps API key from environment variables
const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

export default function GoogleMapSection({ 
  buildings, 
  selectedBuilding, 
  onMarkerClick, 
  onBuildingSelect,
  onSOVClick 
}: GoogleMapSectionProps) {
  const [selectedMarker, setSelectedMarker] = useState<any>(null)
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [sovData, setSovData] = useState<any>(null)
  const [loadingSov, setLoadingSov] = useState<string | null>(null)

  const handleMarkerClick = useCallback((building: any) => {
    setSelectedMarker(building)
    onMarkerClick(building.id)
    onBuildingSelect(building)
  }, [onMarkerClick, onBuildingSelect])

  const onMapLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance)
    
    // Fit bounds to show all buildings with minimum zoom
    const bounds = getBounds(buildings)
    if (bounds) {
      mapInstance.fitBounds(bounds)
      
      // Set to a specific zoom level for closer view
      setTimeout(() => {
        mapInstance.setZoom(16)
      }, 100)
    }
  }, [buildings])

  const loadSOVData = async (building: any, type: 'roofing' | 'facade') => {
    setLoadingSov(`${building.id}-${type}`)
    try {
      const res = await fetch(`/api/sov/${building.id}?type=${type}`)
      const data = await res.json()
      setSovData({ ...data, type, buildingId: building.id })
    } catch (error) {
      console.error('Failed to load SOV data:', error)
    } finally {
      setLoadingSov(null)
    }
  }

  const handleSOVClick = (building: any, type: 'roofing' | 'facade') => {
    loadSOVData(building, type)
  }

  const fitAllBuildings = () => {
    if (map) {
      const bounds = getBounds(buildings)
      if (bounds) {
        map.fitBounds(bounds)
        
        // Set to a specific zoom level for closer view
        setTimeout(() => {
          map.setZoom(16)
        }, 100)
      }
    }
  }

  return (
    <LoadScript 
      googleMapsApiKey={GOOGLE_MAPS_API_KEY}
      loadingElement={
        <div className="flex items-center justify-center h-96 bg-gray-100 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-2"></div>
            <p className="text-gray-600">Loading Google Maps...</p>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="bg-white p-2 rounded-xl shadow-lg">
          {/* Map Controls */}
          <div className="flex justify-between items-center mb-2 px-2">
            <h3 className="font-semibold text-gray-700">Satellite View - All Buildings</h3>
            <button
              onClick={fitAllBuildings}
              className="bg-blue-500 text-white px-3 py-1 rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
            >
              📍 Fit All Buildings
            </button>
          </div>
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={getCenter(buildings)}
            options={mapOptions}
            onLoad={onMapLoad}
          >
            {buildings.map((building, index) => (
              <Marker
                key={building.id}
                position={{ lat: building.lat, lng: building.lng }}
                label={{
                  text: String(index + 1),
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}
                icon={{
                  path: window.google?.maps?.SymbolPath?.CIRCLE || 0,
                  scale: selectedBuilding?.id === building.id ? 18 : 15,
                  fillColor: selectedBuilding?.id === building.id ? '#dc2626' : '#ef4444',
                  fillOpacity: 1,
                  strokeColor: 'white',
                  strokeWeight: 2
                }}
                onClick={() => handleMarkerClick(building)}
              />
            ))}

            {selectedMarker && (
              <InfoWindow
                position={{ lat: selectedMarker.lat, lng: selectedMarker.lng }}
                onCloseClick={() => setSelectedMarker(null)}
              >
                <div style={{ padding: '15px', minWidth: '280px', maxWidth: '300px' }}>
                  <h3 style={{ margin: '0 0 8px 0', fontWeight: 'bold', fontSize: '18px' }}>
                    {selectedMarker.name}
                  </h3>
                  <p style={{ margin: '4px 0', fontSize: '13px', color: '#666' }}>
                    {selectedMarker.address}
                  </p>
                  <p style={{ margin: '4px 0 12px 0', fontSize: '12px', color: '#999' }}>
                    {selectedMarker.zone} • {selectedMarker.floors} floors
                  </p>
                  
                  <div style={{ 
                    background: '#f3f4f6', 
                    padding: '12px', 
                    borderRadius: '8px', 
                    marginBottom: '12px' 
                  }}>
                    <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>
                      ${selectedMarker.totalInvestment}M
                    </p>
                    <p style={{ margin: '0', fontSize: '12px', color: '#6b7280' }}>
                      Total Investment
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                    <div style={{ flex: 1, textAlign: 'center' }}>
                      <div style={{
                        background: '#10b981',
                        color: 'white',
                        padding: '6px',
                        borderRadius: '4px',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        ${selectedMarker.roofingCost}M
                      </div>
                      <p style={{ margin: '4px 0 0 0', fontSize: '10px', color: '#10b981' }}>
                        Roofing ({selectedMarker.roofingPercent}%)
                      </p>
                    </div>
                    <div style={{ flex: 1, textAlign: 'center' }}>
                      <div style={{
                        background: '#ef4444',
                        color: 'white',
                        padding: '6px',
                        borderRadius: '4px',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        ${selectedMarker.facadeCost}M
                      </div>
                      <p style={{ margin: '4px 0 0 0', fontSize: '10px', color: '#ef4444' }}>
                        Facade ({selectedMarker.facadePercent}%)
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                    <button
                      onClick={() => handleSOVClick(selectedMarker, 'roofing')}
                      disabled={selectedMarker.roofingCost === 0}
                      style={{
                        flex: 1,
                        padding: '8px 6px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '600',
                        border: 'none',
                        cursor: selectedMarker.roofingCost > 0 ? 'pointer' : 'not-allowed',
                        background: selectedMarker.roofingCost > 0 ? '#10b981' : '#d1d5db',
                        color: selectedMarker.roofingCost > 0 ? 'white' : '#9ca3af'
                      }}
                    >
                      {loadingSov === `${selectedMarker.id}-roofing` ? '⏳' : '🟢'} Roofing SOV
                    </button>
                    <button
                      onClick={() => handleSOVClick(selectedMarker, 'facade')}
                      disabled={selectedMarker.facadeCost === 0}
                      style={{
                        flex: 1,
                        padding: '8px 6px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '600',
                        border: 'none',
                        cursor: selectedMarker.facadeCost > 0 ? 'pointer' : 'not-allowed',
                        background: selectedMarker.facadeCost > 0 ? '#ef4444' : '#d1d5db',
                        color: selectedMarker.facadeCost > 0 ? 'white' : '#9ca3af'
                      }}
                    >
                      {loadingSov === `${selectedMarker.id}-facade` ? '⏳' : '🔴'} Facade SOV
                    </button>
                  </div>

                  {/* SOV Data Display */}
                  {sovData && sovData.buildingId === selectedMarker.id && (
                    <div style={{ 
                      marginTop: '12px', 
                      padding: '8px', 
                      background: '#f9fafb', 
                      borderRadius: '6px',
                      maxHeight: '200px',
                      overflowY: 'auto'
                    }}>
                      <div style={{ 
                        fontSize: '12px', 
                        fontWeight: 'bold', 
                        marginBottom: '6px',
                        color: sovData.type === 'roofing' ? '#10b981' : '#ef4444'
                      }}>
                        {sovData.type === 'roofing' ? '🟢' : '🔴'} {sovData.type === 'roofing' ? 'Roofing' : 'Facade'} Breakdown (Top 5)
                      </div>
                      <table style={{ width: '100%', fontSize: '10px' }}>
                        <thead style={{ background: '#e5e7eb' }}>
                          <tr>
                            <th style={{ padding: '2px 4px', textAlign: 'left' }}>Item</th>
                            <th style={{ padding: '2px 4px', textAlign: 'left' }}>Description</th>
                            <th style={{ padding: '2px 4px', textAlign: 'right' }}>Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sovData.items.slice(0, 5).map((item: any) => (
                            <tr key={item.item} style={{ borderBottom: '1px solid #e5e7eb' }}>
                              <td style={{ padding: '2px 4px', fontWeight: '600' }}>{item.item}</td>
                              <td style={{ 
                                padding: '2px 4px', 
                                maxWidth: '120px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}>
                                {item.description}
                              </td>
                              <td style={{ padding: '2px 4px', textAlign: 'right', fontWeight: '600' }}>
                                ${item.subtotal.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {sovData.items.length > 5 && (
                        <div style={{ 
                          textAlign: 'center', 
                          fontSize: '10px', 
                          color: '#6b7280', 
                          marginTop: '4px' 
                        }}>
                          +{sovData.items.length - 5} more items...
                        </div>
                      )}
                      <div style={{ 
                        marginTop: '6px', 
                        padding: '4px', 
                        background: '#fff', 
                        borderRadius: '4px',
                        textAlign: 'right',
                        fontWeight: 'bold',
                        fontSize: '12px',
                        color: '#10b981'
                      }}>
                        Total: ${sovData.total.toLocaleString()}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => window.open(`https://maps.google.com/maps?q=${selectedMarker.lat},${selectedMarker.lng}&t=k&z=20`, '_blank')}
                    style={{
                      width: '100%',
                      marginTop: '8px',
                      padding: '8px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '600',
                      border: 'none',
                      background: '#3b82f6',
                      color: 'white',
                      cursor: 'pointer'
                    }}
                  >
                    🛰️ Open in Google Maps
                  </button>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </div>
      </div>
    </LoadScript>
  )
}