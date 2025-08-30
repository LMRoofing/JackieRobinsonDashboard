'use client'

import { useState, useEffect } from 'react'

interface SOVModalProps {
  building: any
  type: 'roofing' | 'facade'
  onClose: () => void
}

export default function SOVModal({ building, type, onClose }: SOVModalProps) {
  const [items, setItems] = useState<any[]>([])

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }
    
    // Auto-calculate subtotal when quantity or price changes
    if (field === 'quantity' || field === 'price') {
      newItems[index].subtotal = newItems[index].quantity * newItems[index].price
    }
    
    setItems(newItems)
  }

  const addNewItem = () => {
    const newItem = {
      item: `NEW${items.length + 1}`,
      description: 'New Item Description',
      quantity: 1,
      unit: 'EA',
      price: 0,
      subtotal: 0
    }
    setItems([...items, newItem])
  }

  const recalculateAll = () => {
    const newItems = items.map(item => ({
      ...item,
      subtotal: item.quantity * item.price
    }))
    setItems(newItems)
  }

  const clearAll = () => {
    if (window.confirm('Are you sure you want to clear all items? This action cannot be undone.')) {
      setItems([])
    }
  }

  useEffect(() => {
    // Load the correct data based on building and type
    if (building.name === "Morris Houses" && type === 'facade') {
      // Full Morris facade data
      setItems([
        { item: 'A1', description: 'FACE BRICK REPOINTING', quantity: 4000, unit: 'SF', price: 26, subtotal: 104000 },
        { item: 'A2', description: 'BRICK CLEANING AT STUBBORN STAIN & EFFLORESCENCE', quantity: 100, unit: 'SF', price: 170, subtotal: 17000 },
        { item: 'B1', description: 'FACE BRICK REPLACEMENT', quantity: 4000, unit: 'SF', price: 90, subtotal: 360000 },
        { item: 'D6', description: '9TH FL SETBACK ROOF RAILING REMOVAL AND WATERPROOFING', quantity: 70, unit: 'LF', price: 625, subtotal: 43750 },
        { item: 'H1', description: 'SEALANT REPLACEMENT', quantity: 300, unit: 'LF', price: 21, subtotal: 6300 },
        { item: 'H2', description: 'SEALANT INSTALLATION', quantity: 700, unit: 'LF', price: 18, subtotal: 12600 },
        { item: 'XH2', description: 'AC SLEEVE PERIMETER SEALANT REMOVAL AND ABATEMENT', quantity: 758, unit: 'LF', price: 90, subtotal: 68155 },
        { item: 'I1', description: 'HELIFIX PINNING', quantity: 11000, unit: 'EA', price: 22.5, subtotal: 247500 },
        { item: 'K2', description: 'LINTEL MAINTENANCE', quantity: 1300, unit: 'LF', price: 18, subtotal: 23400 },
        { item: 'K2B', description: 'LINTEL MAINTENANCE - LEAD ABATEMENT', quantity: 1300, unit: 'LF', price: 37, subtotal: 48100 },
        { item: 'M1', description: 'MINERAL COATING APPLICATION OVER EXISTING FACE BRICK', quantity: 6000, unit: 'SF', price: 19, subtotal: 114000 },
        { item: 'GC1', description: 'GENERAL CONDITIONS & MOBILIZATION', quantity: 1, unit: 'LS', price: 155177, subtotal: 155177 },
        { item: 'GC2', description: 'SITE & TEMPORARY ROOF PROTECTION', quantity: 1, unit: 'LS', price: 20000, subtotal: 20000 },
        { item: 'GC3', description: 'PROFESSIONAL SERVICES', quantity: 1, unit: 'LS', price: 8500, subtotal: 8500 }
      ])
    } else if (building.name === "Morris Houses" && type === 'roofing') {
      // Morris roofing data
      setItems([
        { item: 'A', description: 'Existing Roof System Removal and Abatement', quantity: 20349, unit: 'SF', price: 22, subtotal: 447678 },
        { item: 'B', description: 'Roof Replacement - Install new modified bitumen', quantity: 20349, unit: 'SF', price: 120, subtotal: 2441880 },
        { item: 'C', description: 'Deck Repair - Provide allowance for repairs', quantity: 4000, unit: 'SF', price: 60, subtotal: 240000 }
      ])
    } else if (type === 'roofing') {
      // Default roofing data for other buildings
      setItems([
        { item: 'A', description: 'Existing Roof System Removal and Abatement', quantity: 20349, unit: 'SF', price: 22, subtotal: 447678 },
        { item: 'B', description: 'Roof Replacement - Install new modified bitumen', quantity: 20349, unit: 'SF', price: 120, subtotal: 2441880 },
        { item: 'C', description: 'Deck Repair - Provide allowance for repairs', quantity: 4000, unit: 'SF', price: 60, subtotal: 240000 },
        { item: 'D', description: 'Roof Drain Replacement', quantity: 6, unit: 'EA', price: 3300, subtotal: 19800 },
        { item: 'E', description: 'Chainlink Fence Replacement', quantity: 1100, unit: 'LF', price: 295, subtotal: 324500 }
      ])
    } else {
      // Default facade data for other buildings
      setItems([
        { item: 'A', description: 'Facade Cleaning and Preparation', quantity: 15000, unit: 'SF', price: 15, subtotal: 225000 },
        { item: 'B', description: 'Brick Repointing', quantity: 8000, unit: 'SF', price: 35, subtotal: 280000 },
        { item: 'C', description: 'Window Lintel Repair', quantity: 250, unit: 'LF', price: 125, subtotal: 31250 }
      ])
    }
  }, [building, type])

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)
  const insurance = building.name === "Morris Houses" && type === 'facade' ? 90293 : 0
  const total = subtotal + insurance

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        <div className="bg-red-600 text-white p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">
              {building.name} - {type === 'roofing' ? 'Roofing' : 'Facade'} Schedule of Values
            </h2>
            <p className="text-sm opacity-90 mt-1">
              {building.address} • Date: {new Date().toLocaleDateString()}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="text-white hover:bg-red-700 rounded-lg p-2 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="flex gap-3 mb-4">
            <button 
              onClick={addNewItem}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm font-medium"
            >
              ➕ Add Line Item
            </button>
            <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm font-medium">
              📁 Load Template
            </button>
            <button 
              onClick={recalculateAll}
              className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 text-sm font-medium"
            >
              🔄 Recalculate
            </button>
            <button 
              onClick={clearAll}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm font-medium"
            >
              🗑️ Clear All
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-4 py-2 text-left text-sm font-semibold">ITEM</th>
                  <th className="border border-gray-300 px-4 py-2 text-left text-sm font-semibold">DESCRIPTION OF WORK</th>
                  <th className="border border-gray-300 px-4 py-2 text-right text-sm font-semibold">QUANTITY</th>
                  <th className="border border-gray-300 px-4 py-2 text-center text-sm font-semibold">UNIT</th>
                  <th className="border border-gray-300 px-4 py-2 text-right text-sm font-semibold">UNIT PRICE</th>
                  <th className="border border-gray-300 px-4 py-2 text-right text-sm font-semibold">SUB-TOTAL</th>
                  <th className="border border-gray-300 px-4 py-2 text-center text-sm font-semibold">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={item.item} className="hover:bg-gray-50">
                    <td className="border border-gray-300 px-4 py-2 text-sm font-medium">{item.item}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(index, 'description', e.target.value)}
                        className="w-full bg-transparent border-none outline-none text-sm hover:bg-blue-50 focus:bg-blue-50 px-1 py-1 rounded"
                      />
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-right text-sm">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                        className="w-full bg-transparent border-none outline-none text-right text-sm hover:bg-blue-50 focus:bg-blue-50 px-1 py-1 rounded"
                      />
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center text-sm">
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => updateItem(index, 'unit', e.target.value)}
                        className="w-full bg-transparent border-none outline-none text-center text-sm hover:bg-blue-50 focus:bg-blue-50 px-1 py-1 rounded"
                      />
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-right text-sm">
                      <div className="flex items-center">
                        <span className="text-gray-400">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={item.price}
                          onChange={(e) => updateItem(index, 'price', parseFloat(e.target.value) || 0)}
                          className="w-full bg-transparent border-none outline-none text-right text-sm ml-1 hover:bg-blue-50 focus:bg-blue-50 px-1 py-1 rounded"
                        />
                      </div>
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-right text-sm font-medium text-green-600">
                      ${item.subtotal.toLocaleString()}
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      <button 
                        onClick={() => {
                          const newItems = items.filter((_, i) => i !== index)
                          setItems(newItems)
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50">
                  <td colSpan={5} className="border border-gray-300 px-4 py-2 text-right font-semibold">
                    Restoration Subtotal:
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-right font-semibold">
                    ${subtotal.toLocaleString()}
                  </td>
                  <td className="border border-gray-300"></td>
                </tr>
                {building.name === "Morris Houses" && type === 'facade' && (
                  <tr className="bg-gray-50">
                    <td colSpan={5} className="border border-gray-300 px-4 py-2 text-right">
                      General Liability Insurance (7.35%):
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-right">
                      ${insurance.toLocaleString()}
                    </td>
                    <td className="border border-gray-300"></td>
                  </tr>
                )}
                <tr className="bg-gray-100 font-bold">
                  <td colSpan={5} className="border border-gray-300 px-4 py-3 text-right text-lg">
                    TOTAL:
                  </td>
                  <td className="border border-gray-300 px-4 py-3 text-right text-green-600 text-lg">
                    ${total.toLocaleString()}
                  </td>
                  <td className="border border-gray-300"></td>
                </tr>
              </tfoot>
            </table>
          </div>
          
          <div className="flex justify-end gap-3 mt-6">
            <button className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 font-medium">
              📊 Export Excel
            </button>
            <button className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 font-medium">
              📄 Export PDF
            </button>
            <button className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium">
              💾 Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}