export async function GET(
  request: Request,
  { params }: { params: { buildingId: string } }
) {
  const { buildingId } = params
  const type = new URL(request.url).searchParams.get('type')
  
  // Morris Houses data
  if (buildingId === '2' && type === 'facade') {
    return Response.json({
      items: [
        { item: 'A1', division: 'Division-4 Masonry', description: 'FACE BRICK REPOINTING', quantity: 4000, unit: 'SF', price: 26, subtotal: 104000 },
        { item: 'A2', division: 'Division-4 Masonry', description: 'BRICK CLEANING AT STUBBORN STAIN & EFFLORESCENCE', quantity: 100, unit: 'SF', price: 170, subtotal: 17000 },
        { item: 'B1', division: 'Division-4 Masonry', description: 'FACE BRICK REPLACEMENT', quantity: 4000, unit: 'SF', price: 90, subtotal: 360000 },
        { item: 'D6', division: 'Division-4 Masonry', description: '9TH FL SETBACK ROOF RAILING REMOVAL AND WATERPROOFING', quantity: 70, unit: 'LF', price: 625, subtotal: 43750 },
        { item: 'H1', division: 'Division-4 Masonry', description: 'SEALANT REPLACEMENT', quantity: 300, unit: 'LF', price: 21, subtotal: 6300 },
        { item: 'H2', division: 'Division-4 Masonry', description: 'SEALANT INSTALLATION', quantity: 700, unit: 'LF', price: 18, subtotal: 12600 },
        { item: 'XH2', division: 'Abatement', description: 'AC SLEEVE PERIMETER SEALANT REMOVAL AND ABATEMENT', quantity: 758, unit: 'LF', price: 90, subtotal: 68155 },
        { item: 'I1', division: 'Division-4 Masonry', description: 'HELIFIX PINNING', quantity: 11000, unit: 'EA', price: 22.5, subtotal: 247500 },
        { item: 'K2', division: 'Division-4 Masonry', description: 'LINTEL MAINTENANCE', quantity: 1300, unit: 'LF', price: 18, subtotal: 23400 },
        { item: 'K2b', division: 'Division-4 Masonry', description: 'LEAD ABATEMENT (100% of existing lintel to remain)', quantity: 1300, unit: 'LF', price: 37, subtotal: 48100 },
        { item: 'M1', division: 'Division-4 Masonry', description: 'MINERAL COATING APPLICATION OVER EXISTING FACE BRICK', quantity: 6000, unit: 'SF', price: 19, subtotal: 114000 },
        { item: 'GC1a', division: 'Division-1 General', description: 'GENERAL CONDITIONS & MOBILIZATION - SCAFFOLDING', quantity: 1, unit: 'LS', price: 139762, subtotal: 139762 },
        { item: 'GC1b', division: 'Division-1 General', description: 'GENERAL CONDITIONS & MOBILIZATION - INSURANCE & EQUIPMENT', quantity: 1, unit: 'LS', price: 15415, subtotal: 15415 },
        { item: 'GC2', division: 'Division-1 General', description: 'SITE & TEMPORARY ROOF PROTECTION', quantity: 1, unit: 'LS', price: 20000, subtotal: 20000 },
        { item: 'GC3', division: 'Division-1 General', description: 'PROFESSIONAL SERVICES', quantity: 1, unit: 'LS', price: 8500, subtotal: 8500 },
        { item: 'Insurance', division: 'Insurance', description: 'GENERAL LIABILITY INSURANCE', quantity: 1, unit: '%', price: 7.35, subtotal: 90293 }
      ],
      subtotal: 1228482,
      insurance: 90293,
      total: 1318775
    })
  }
  
  if (buildingId === '2' && type === 'roofing') {
    return Response.json({
      items: [
        { item: 'A', division: 'Division-7 Roofing', description: 'EXISTING ROOF SYSTEM REMOVAL AND ABATEMENT', quantity: 20349, unit: 'SF', price: 22, subtotal: 447678 },
        { item: 'B', division: 'Division-7 Roofing', description: 'ROOF REPLACEMENT - INSTALL NEW MODIFIED BITUMEN', quantity: 20349, unit: 'SF', price: 120, subtotal: 2441880 },
        { item: 'C', division: 'Division-7 Roofing', description: 'DECK REPAIR - PROVIDE ALLOWANCE FOR REPAIRS', quantity: 4000, unit: 'SF', price: 60, subtotal: 240000 }
      ],
      subtotal: 3129558,
      insurance: 0,
      total: 3129558
    })
  }
  
  return Response.json({ error: 'SOV data not found' }, { status: 404 })
}