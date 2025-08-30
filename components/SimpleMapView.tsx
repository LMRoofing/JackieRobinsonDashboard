'use client'

interface SimpleMapViewProps {
  buildings: any[]
  selectedBuilding: any
  onMarkerClick: (id: number) => void
}

export default function SimpleMapView({ buildings, selectedBuilding, onMarkerClick }: SimpleMapViewProps) {
  return (
    <div className="w-full h-full bg-blue-100 flex items-center justify-center flex-col">
      <h3 className="text-lg font-bold text-blue-800 mb-4">Interactive Map</h3>
      <div className="grid grid-cols-5 gap-2">
        {buildings.map((building, index) => (
          <button
            key={building.id}
            onClick={() => onMarkerClick(building.id)}
            className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white ${
              selectedBuilding?.id === building.id 
                ? 'bg-red-600 ring-2 ring-red-300' 
                : 'bg-red-500 hover:bg-red-600'
            }`}
          >
            {index + 1}
          </button>
        ))}
      </div>
      <p className="text-sm text-blue-600 mt-4">Click markers to highlight buildings</p>
    </div>
  )
}