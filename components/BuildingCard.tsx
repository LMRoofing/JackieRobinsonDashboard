'use client'

import { useState } from 'react'

interface BuildingCardProps {
  building: any
  isSelected: boolean
  onSOVClick: (building: any, type: 'roofing' | 'facade') => void
}

export default function BuildingCard({ building, isSelected, onSOVClick }: BuildingCardProps) {
  const [expandedView, setExpandedView] = useState<'none' | 'roofing' | 'facade'>('none')
  const [sovData, setSovData] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const loadSOVData = async (type: 'roofing' | 'facade') => {
    if (expandedView === type) {
      setExpandedView('none')
      return
    }
    
    setLoading(true)
    try {
      const res = await fetch(`/api/sov/${building.id}?type=${type}`)
      const data = await res.json()
      setSovData(data)
      setExpandedView(type)
    } catch (error) {
      console.error('Failed to load SOV data:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div 
      id={`building-${building.id}`}
      className={`bg-white border rounded-xl p-4 transition-all ${
        isSelected 
          ? 'border-red-500 shadow-lg ring-2 ring-red-200' 
          : 'border-gray-200 hover:shadow-md'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-900">{building.name}</h3>
        <span className="text-xs px-2 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full">
          {building.zone}
        </span>
      </div>
      
      <p className="text-sm text-gray-600 mb-1">{building.address}</p>
      <p className="text-xs text-gray-500 mb-3">{building.floors} floors</p>
      
      <div className="bg-gray-50 rounded-lg p-3 mb-3">
        <p className="text-2xl font-bold text-gray-900">${building.totalInvestment}M</p>
        <p className="text-xs text-gray-600">Total Investment</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-2 my-3 p-3 bg-gray-50 rounded">
        <div>
          <p className="text-xs text-gray-500">Roofing</p>
          <p className="font-bold text-green-600">
            ${(building.roofingCost || 0).toFixed(2)}M
          </p>
          <p className="text-xs text-gray-500">
            {building.sovSummary?.roofing?.itemCount || 0} items
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Facade</p>
          <p className="font-bold text-red-600">
            ${(building.facadeCost || 0).toFixed(2)}M
          </p>
          <p className="text-xs text-gray-500">
            {building.sovSummary?.facade?.itemCount || 0} items
          </p>
        </div>
      </div>
      
      <div className="mb-3">
        <div className="flex h-8 rounded-lg overflow-hidden mb-2">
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

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2 mb-2">
        <button 
          onClick={() => loadSOVData('roofing')}
          disabled={building.roofingCost === 0}
          className={`py-2 px-3 rounded text-sm font-medium transition-all ${
            expandedView === 'roofing' 
              ? 'bg-green-600 text-white' 
              : building.roofingCost > 0
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {loading && expandedView !== 'roofing' ? '⏳' : '📋'} 
          {expandedView === 'roofing' ? 'Hide' : 'Show'} Roofing
        </button>
        <button 
          onClick={() => loadSOVData('facade')}
          disabled={building.facadeCost === 0}
          className={`py-2 px-3 rounded text-sm font-medium transition-all ${
            expandedView === 'facade' 
              ? 'bg-red-600 text-white' 
              : building.facadeCost > 0
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {loading && expandedView !== 'facade' ? '⏳' : '📋'} 
          {expandedView === 'facade' ? 'Hide' : 'Show'} Facade
        </button>
      </div>

      {/* Expandable SOV Table */}
      {expandedView !== 'none' && sovData && (
        <div className="mt-4 border-t pt-4 max-h-96 overflow-y-auto">
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-semibold text-sm">
              {expandedView === 'roofing' ? '🟢 Roofing' : '🔴 Facade'} Schedule of Values
            </h4>
            <button 
              onClick={() => onSOVClick(building, expandedView)}
              className="text-xs text-blue-600 hover:underline"
            >
              Open Full View →
            </button>
          </div>
          
          <table className="w-full text-xs">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-1 text-left">Item</th>
                <th className="p-1 text-left">Description</th>
                <th className="p-1 text-right">Qty</th>
                <th className="p-1 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {sovData.items.slice(0, 5).map((item: any) => (
                <tr key={item.item} className="border-b">
                  <td className="p-1 font-medium">{item.item}</td>
                  <td className="p-1 truncate max-w-[150px]" title={item.description}>
                    {item.description}
                  </td>
                  <td className="p-1 text-right">{item.quantity.toLocaleString()}</td>
                  <td className="p-1 text-right font-medium">
                    ${item.subtotal.toLocaleString()}
                  </td>
                </tr>
              ))}
              {sovData.items.length > 5 && (
                <tr>
                  <td colSpan={4} className="p-1 text-center text-gray-500">
                    +{sovData.items.length - 5} more items...
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="font-bold bg-gray-50">
                <td colSpan={3} className="p-2 text-right">Total:</td>
                <td className="p-2 text-right text-green-600">
                  ${sovData.total.toLocaleString()}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
      
      <button className="w-full text-center text-blue-500 text-sm font-medium hover:text-blue-600 mt-2">
        📍 View on Map
      </button>
    </div>
  )
}