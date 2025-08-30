'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { buildingsData } from '../lib/buildingsData'
import SOVModal from './SOVModal'

// Dynamic import for Google Maps to avoid SSR issues
const GoogleMapSection = dynamic(() => import('./GoogleMapSection'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-96 bg-gray-100 rounded-lg">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-2"></div>
        <p className="text-gray-600">Loading Google Maps satellite view...</p>
      </div>
    </div>
  )
})

export default function Dashboard() {
  const [selectedBuilding, setSelectedBuilding] = useState<any>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalType, setModalType] = useState<'roofing' | 'facade'>('roofing')
  const [showMap, setShowMap] = useState(false)

  const totalInvestment = buildingsData.reduce((sum, b) => sum + b.totalInvestment, 0)
  const totalRoofing = buildingsData.reduce((sum, b) => sum + b.roofingCost, 0)
  const totalFacade = buildingsData.reduce((sum, b) => sum + b.facadeCost, 0)

  const handleSOVClick = (building: any, type: 'roofing' | 'facade') => {
    setSelectedBuilding(building)
    setModalType(type)
    setModalOpen(true)
  }

  const handleMarkerClick = (buildingId: number) => {
    const building = buildingsData.find(b => b.id === buildingId)
    setSelectedBuilding(building)
    const element = document.getElementById(`building-${buildingId}`)
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-red-600 text-white p-4 shadow-lg">
        <h1 className="text-2xl font-bold">Building Management Dashboard</h1>
        <p className="text-sm opacity-90">L&M Roofing - Jackie Robinson Houses - 10 Active Projects</p>
      </div>

      <div className="flex">
        {/* Left Sidebar */}
        <div className="w-80 bg-white shadow-lg p-6 min-h-screen">
          <div className="mb-6">
            <h2 className="text-lg font-bold mb-4 text-gray-800">Portfolio Overview</h2>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
              <p className="text-3xl font-bold text-blue-900">${totalInvestment.toFixed(2)}M</p>
              <p className="text-sm text-blue-700">Total Investment</p>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold mb-3 text-gray-700">Cost Breakdown</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                <span className="text-green-700 font-medium">🟢 Roofing</span>
                <span className="font-bold text-green-800">${totalRoofing.toFixed(2)}M</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-red-50 rounded">
                <span className="text-red-700 font-medium">🔴 Facade</span>
                <span className="font-bold text-red-800">${totalFacade.toFixed(2)}M</span>
              </div>
            </div>
            <div className="mt-4 h-8 flex rounded-lg overflow-hidden shadow-inner">
              <div 
                className="bg-gradient-to-r from-green-500 to-green-400 flex items-center justify-center text-white text-xs font-bold"
                style={{ width: `${(totalRoofing / totalInvestment) * 100}%` }}
              >
                {((totalRoofing / totalInvestment) * 100).toFixed(0)}%
              </div>
              <div 
                className="bg-gradient-to-r from-red-500 to-red-400 flex items-center justify-center text-white text-xs font-bold"
                style={{ width: `${(totalFacade / totalInvestment) * 100}%` }}
              >
                {((totalFacade / totalInvestment) * 100).toFixed(0)}%
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold mb-3 text-gray-700">Zone Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                <span className="text-gray-600">East Harlem</span>
                <span className="font-medium text-gray-800">5 buildings</span>
              </div>
              <div className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                <span className="text-gray-600">West Harlem</span>
                <span className="font-medium text-gray-800">5 buildings</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <button className="bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
              📊 Export CSV
            </button>
            <button className="bg-green-600 text-white py-2 px-3 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
              📋 Reports
            </button>
          </div>

          {/* Map Toggle Button */}
          <button 
            onClick={() => setShowMap(!showMap)}
            className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium mb-6 shadow-md"
          >
            {showMap ? '📋 Show Grid View' : '🛰️ Show Satellite Map'}
          </button>

          {/* Interactive Map Preview */}
          <div className="bg-blue-100 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 mb-3">Quick Map View</h4>
            <div className="grid grid-cols-5 gap-1">
              {buildingsData.map((building, index) => (
                <button
                  key={building.id}
                  onClick={() => handleMarkerClick(building.id)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white transition-all ${
                    selectedBuilding?.id === building.id 
                      ? 'bg-red-700 ring-2 ring-red-300 transform scale-110' 
                      : 'bg-red-500 hover:bg-red-600'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            <p className="text-xs text-blue-600 mt-2 text-center">Click markers to view buildings</p>
          </div>
        </div>

        {/* Main Content - Toggle between Map and Grid */}
        <div className="flex-1 p-6">
          <div className="mb-4 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">
              {showMap ? 'Interactive Building Map' : 'Building Portfolio'}
            </h2>
            {!showMap && (
              <div className="flex gap-2">
                <select className="border border-gray-300 rounded-lg px-3 py-1 text-sm">
                  <option>All Projects</option>
                  <option>Roofing Only</option>
                  <option>Facade Only</option>
                </select>
              </div>
            )}
          </div>

          {showMap ? (
            <GoogleMapSection 
              buildings={buildingsData}
              selectedBuilding={selectedBuilding}
              onMarkerClick={handleMarkerClick}
              onBuildingSelect={setSelectedBuilding}
              onSOVClick={handleSOVClick}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {buildingsData.map(building => (
              <div 
                key={building.id} 
                id={`building-${building.id}`}
                className={`bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition-all transform hover:scale-105 border-2 ${
                  selectedBuilding?.id === building.id 
                    ? 'border-red-500 shadow-lg ring-2 ring-red-200' 
                    : 'border-transparent'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg text-gray-800">{building.name}</h3>
                  <span className="text-xs px-2 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full font-medium">
                    {building.zone}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-1">{building.address}</p>
                <p className="text-xs text-gray-500 mb-4">{building.floors} floors</p>
                
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 mb-4 border">
                  <p className="text-2xl font-bold text-gray-800">${building.totalInvestment}M</p>
                  <p className="text-xs text-gray-600">Total Investment</p>
                </div>
                
                <div className="mb-4">
                  <div className="flex h-6 rounded-lg overflow-hidden mb-2 shadow-inner">
                    {building.roofingPercent > 0 && (
                      <div 
                        className="bg-gradient-to-r from-green-500 to-green-400 flex items-center justify-center text-white text-xs font-bold"
                        style={{ width: `${building.roofingPercent}%` }}
                      >
                        ${building.roofingCost}M
                      </div>
                    )}
                    {building.facadePercent > 0 && (
                      <div 
                        className="bg-gradient-to-r from-red-500 to-red-400 flex items-center justify-center text-white text-xs font-bold"
                        style={{ width: `${building.facadePercent}%` }}
                      >
                        ${building.facadeCost}M
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-green-600 font-medium">Roofing: {building.roofingPercent}%</span>
                    <span className="text-red-600 font-medium">Facade: {building.facadePercent}%</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <button 
                    onClick={() => handleSOVClick(building, 'roofing')}
                    disabled={building.roofingCost === 0}
                    className={`py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                      building.roofingCost > 0
                        ? 'bg-green-500 text-white hover:bg-green-600 active:scale-95 shadow-md'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    🟢 Roofing SOV
                  </button>
                  <button 
                    onClick={() => handleSOVClick(building, 'facade')}
                    disabled={building.facadeCost === 0}
                    className={`py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                      building.facadeCost > 0
                        ? 'bg-red-500 text-white hover:bg-red-600 active:scale-95 shadow-md'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    🔴 Facade SOV
                  </button>
                </div>
                
                <button 
                  onClick={() => handleMarkerClick(building.id)}
                  className="w-full text-blue-500 text-xs hover:text-blue-700 hover:underline font-medium py-1"
                >
                  📍 Highlight on Map
                </button>
              </div>
            ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {modalOpen && selectedBuilding && (
        <SOVModal 
          building={selectedBuilding} 
          type={modalType}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  )
}