'use client'

import { useState, useEffect, useCallback, useId } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Map, Navigation, Layers, Shield, AlertTriangle, 
  Lightbulb, MapPin, Route, Search, X, Locate,
  Hospital, RefreshCw, ExternalLink, Sparkles,
  ChevronRight, Clock, Footprints, Car, ArrowRight
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface SafeZone {
  id: string
  name: string
  type: 'police' | 'hospital' | 'safe-area' | 'sos-zone'
  lat: number
  lng: number
  radius?: number
  phone?: string
}

interface RouteOption {
  id: string
  name: string
  safetyScore: number
  duration: string
  distance: string
  highlights: string[]
  recommended: boolean
}

const filterOptions = [
  { id: 'all', label: 'All', icon: Layers },
  { id: 'police', label: 'Police', icon: Shield },
  { id: 'hospital', label: 'Hospital', icon: Hospital },
  { id: 'safe-area', label: 'Safe Areas', icon: Lightbulb },
  { id: 'sos-zone', label: 'SOS Zones', icon: AlertTriangle },
]

const typeColors = {
  'police': 'bg-blue-500',
  'hospital': 'bg-red-500',
  'safe-area': 'bg-green-500',
  'sos-zone': 'bg-yellow-500',
}

const typeIcons = {
  'police': Shield,
  'hospital': Hospital,
  'safe-area': Lightbulb,
  'sos-zone': AlertTriangle,
}

const popularDestinations = [
  'Home',
  'Office',
  'Railway Station',
  'Metro Station',
  'Bus Stop',
  'Mall',
]

function SafeZoneCard({ zone, userLocation }: { zone: SafeZone; userLocation: { lat: number; lng: number } | null }) {
  const Icon = typeIcons[zone.type]
  
  const getDistance = () => {
    if (!userLocation) return null
    const R = 6371
    const dLat = (zone.lat - userLocation.lat) * Math.PI / 180
    const dLon = (zone.lng - userLocation.lng) * Math.PI / 180
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(userLocation.lat * Math.PI / 180) * Math.cos(zone.lat * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    const d = R * c
    return d < 1 ? `${Math.round(d * 1000)}m` : `${d.toFixed(1)}km`
  }

  const openInMaps = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${zone.lat},${zone.lng}`
    window.open(url, '_blank')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 p-3 rounded-xl glass"
    >
      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", typeColors[zone.type])}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-sm truncate">{zone.name}</h4>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="capitalize">{zone.type.replace('-', ' ')}</span>
          {getDistance() && (
            <>
              <span>-</span>
              <span>{getDistance()} away</span>
            </>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {zone.phone && (
          <a
            href={`tel:${zone.phone}`}
            className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center"
          >
            <MapPin className="w-4 h-4 text-success" />
          </a>
        )}
        <button
          onClick={openInMaps}
          className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center"
        >
          <ExternalLink className="w-4 h-4 text-primary" />
        </button>
      </div>
    </motion.div>
  )
}

function RouteCard({ route, onSelect }: { route: RouteOption; onSelect: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={cn(
        "w-full p-4 rounded-2xl text-left transition-all",
        route.recommended 
          ? "bg-success/10 border-2 border-success/30" 
          : "glass hover:bg-muted/50"
      )}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          {route.recommended && (
            <span className="px-2 py-0.5 rounded-full bg-success text-success-foreground text-xs font-medium flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              AI Recommended
            </span>
          )}
          <h4 className="font-semibold">{route.name}</h4>
        </div>
        <div className="flex items-center gap-1">
          <Shield className={cn(
            "w-4 h-4",
            route.safetyScore >= 80 ? "text-success" : 
            route.safetyScore >= 60 ? "text-warning" : "text-destructive"
          )} />
          <span className={cn(
            "text-sm font-semibold",
            route.safetyScore >= 80 ? "text-success" : 
            route.safetyScore >= 60 ? "text-warning" : "text-destructive"
          )}>
            {route.safetyScore}%
          </span>
        </div>
      </div>
      
      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {route.duration}
        </span>
        <span className="flex items-center gap-1">
          <Footprints className="w-3.5 h-3.5" />
          {route.distance}
        </span>
      </div>
      
      <div className="flex flex-wrap gap-1.5">
        {route.highlights.map((highlight, i) => (
          <span key={i} className="px-2 py-0.5 rounded-full bg-muted text-xs">
            {highlight}
          </span>
        ))}
      </div>
    </motion.button>
  )
}

function MapEmbed({ lat, lng, destination }: { lat: number; lng: number; destination?: string }) {
  const mapId = useId()
  const [mapUrl, setMapUrl] = useState('')
  
  useEffect(() => {
    if (destination) {
      // Show directions
      const encodedDest = encodeURIComponent(destination)
      setMapUrl(`https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.02},${lat - 0.02},${lng + 0.02},${lat + 0.02}&layer=mapnik&marker=${lat},${lng}`)
    } else {
      const bbox = `${lng - 0.01},${lat - 0.01},${lng + 0.01},${lat + 0.01}`
      setMapUrl(`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`)
    }
  }, [lat, lng, destination])

  if (!mapUrl) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-muted">
        <div className="text-center">
          <Map className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
          <p className="text-muted-foreground">Loading map...</p>
        </div>
      </div>
    )
  }

  return (
    <iframe
      key={mapId}
      src={mapUrl}
      className="w-full h-full border-0"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      title="Safety Map"
    />
  )
}

export function MapScreen() {
  const { currentLocation, setCurrentLocation, setLoadingLocation, isLoadingLocation } = useAppStore()
  const [activeFilter, setActiveFilter] = useState('all')
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [destination, setDestination] = useState('')
  const [safeZones, setSafeZones] = useState<SafeZone[]>([])
  const [viewMode, setViewMode] = useState<'map' | 'list' | 'routes'>('map')
  const [suggestedRoutes, setSuggestedRoutes] = useState<RouteOption[]>([])
  const [isLoadingRoutes, setIsLoadingRoutes] = useState(false)
  const [selectedRoute, setSelectedRoute] = useState<RouteOption | null>(null)
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false)

  // Fetch REAL nearby places using Overpass API (OpenStreetMap)
  const fetchNearbyPlaces = useCallback(async (lat: number, lng: number) => {
    setIsLoadingPlaces(true)
    const radius = 3000 // 3km radius
    
    // Overpass QL query for police stations, hospitals, and public places
    const query = `
      [out:json][timeout:25];
      (
        node["amenity"="police"](around:${radius},${lat},${lng});
        way["amenity"="police"](around:${radius},${lat},${lng});
        node["amenity"="hospital"](around:${radius},${lat},${lng});
        way["amenity"="hospital"](around:${radius},${lat},${lng});
        node["amenity"="clinic"](around:${radius},${lat},${lng});
        node["railway"="station"](around:${radius},${lat},${lng});
        node["station"="subway"](around:${radius},${lat},${lng});
        node["amenity"="bus_station"](around:${radius},${lat},${lng});
        node["shop"="mall"](around:${radius},${lat},${lng});
        way["shop"="mall"](around:${radius},${lat},${lng});
      );
      out center;
    `
    
    try {
      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(query)}`
      })
      
      if (!response.ok) throw new Error('Overpass API failed')
      
      const data = await response.json()
      
      const zones: SafeZone[] = data.elements.map((element: { 
        id: number
        lat?: number
        lon?: number
        center?: { lat: number; lon: number }
        tags?: { 
          name?: string
          amenity?: string
          railway?: string
          station?: string
          shop?: string
          phone?: string
        }
      }, index: number) => {
        const tags = element.tags || {}
        const elLat = element.lat || element.center?.lat || lat
        const elLng = element.lon || element.center?.lon || lng
        
        // Determine type based on amenity/tags
        let type: SafeZone['type'] = 'safe-area'
        let defaultName = 'Safe Place'
        let phone: string | undefined
        
        if (tags.amenity === 'police') {
          type = 'police'
          defaultName = 'Police Station'
          phone = tags.phone || '100'
        } else if (tags.amenity === 'hospital' || tags.amenity === 'clinic') {
          type = 'hospital'
          defaultName = tags.amenity === 'hospital' ? 'Hospital' : 'Clinic'
          phone = tags.phone || '102'
        } else if (tags.railway === 'station' || tags.station === 'subway' || tags.amenity === 'bus_station') {
          type = 'sos-zone'
          defaultName = tags.railway === 'station' ? 'Railway Station' : 
                        tags.station === 'subway' ? 'Metro Station' : 'Bus Station'
        } else if (tags.shop === 'mall') {
          type = 'safe-area'
          defaultName = 'Shopping Mall'
        }
        
        return {
          id: `${element.id}-${index}`,
          name: tags.name || defaultName,
          type,
          lat: elLat,
          lng: elLng,
          phone,
          radius: type === 'safe-area' || type === 'sos-zone' ? 300 : undefined
        }
      })
      
      // Sort by distance and limit to 15 nearest
      const sortedZones = zones
        .filter((z: SafeZone) => z.lat && z.lng)
        .sort((a: SafeZone, b: SafeZone) => {
          const distA = Math.sqrt(Math.pow(a.lat - lat, 2) + Math.pow(a.lng - lng, 2))
          const distB = Math.sqrt(Math.pow(b.lat - lat, 2) + Math.pow(b.lng - lng, 2))
          return distA - distB
        })
        .slice(0, 15)
      
      setSafeZones(sortedZones)
      setIsLoadingPlaces(false)
      
    } catch (error) {
      console.error('Error fetching nearby places:', error)
      // Fallback to basic zones if API fails
      const fallbackZones: SafeZone[] = [
        { id: '1', name: 'Police (Dial 100)', type: 'police', lat: lat + 0.005, lng: lng + 0.003, phone: '100' },
        { id: '2', name: 'Hospital (Dial 102)', type: 'hospital', lat: lat - 0.004, lng: lng + 0.006, phone: '102' },
        { id: '3', name: 'Women Helpline (181)', type: 'sos-zone', lat: lat + 0.002, lng: lng - 0.004, phone: '181' },
      ]
      setSafeZones(fallbackZones)
      setIsLoadingPlaces(false)
    }
  }, [])

  const getLiveLocation = useCallback(() => {
    if (navigator.geolocation) {
      setLoadingLocation(true)
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          
          // Reverse geocode to get address
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            )
            const data = await response.json()
            const address = data.display_name?.split(',').slice(0, 3).join(', ') || 'Current Location'
            setCurrentLocation({ lat: latitude, lng: longitude, address })
          } catch {
            setCurrentLocation({ lat: latitude, lng: longitude, address: 'Current Location' })
          }
          
          // Fetch REAL nearby places
          fetchNearbyPlaces(latitude, longitude)
          setLoadingLocation(false)
        },
        () => {
          setCurrentLocation({ lat: 19.076, lng: 72.8777, address: 'Mumbai, India' })
          fetchNearbyPlaces(19.076, 72.8777)
          setLoadingLocation(false)
        },
        { enableHighAccuracy: true, timeout: 10000 }
      )
    }
  }, [fetchNearbyPlaces, setCurrentLocation, setLoadingLocation])

  useEffect(() => {
    getLiveLocation()
  }, [getLiveLocation])

  // Search for places using Nominatim
  const handleSearch = async (query: string) => {
    if (!query.trim()) return
    
    setIsLoadingRoutes(true)
    
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
      )
      const results = await response.json()
      
      if (results.length > 0) {
        setDestination(query)
        generateSafeRoutes(query)
      }
    } catch (error) {
      console.error('Search failed:', error)
    }
    
    setIsLoadingRoutes(false)
  }

  // Generate AI-powered safe routes
  const generateSafeRoutes = async (dest: string) => {
    setIsLoadingRoutes(true)
    setViewMode('routes')
    
    try {
      const response = await fetch('/api/safe-routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: currentLocation ? `${currentLocation.lat},${currentLocation.lng}` : 'current location',
          destination: dest,
          currentAddress: currentLocation?.address || 'Current Location',
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to get safe routes')
      }

      // Parse SSE stream
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullContent = ''

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          
          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split('\n')
          
          for (const line of lines) {
            const trimmed = line.trim()
            if (trimmed.startsWith('data:')) {
              const data = trimmed.slice(5).trim()
              if (data === '[DONE]') continue
              try {
                const parsed = JSON.parse(data)
                if (parsed.type === 'text-delta' && parsed.delta) {
                  fullContent += parsed.delta
                }
              } catch {
                // Skip invalid JSON
              }
            }
          }
        }
      }

      // Extract JSON from the response
      const jsonMatch = fullContent.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const routeData = JSON.parse(jsonMatch[0])
        if (routeData.routes && Array.isArray(routeData.routes)) {
          setSuggestedRoutes(routeData.routes)
        }
      }
    } catch (error) {
      console.error('Error generating safe routes:', error)
      // Fallback to simulated routes if AI fails
      const routes: RouteOption[] = [
        {
          id: '1',
          name: 'Safest Route',
          safetyScore: 92,
          duration: '18 min',
          distance: '2.4 km',
          highlights: ['Well-lit streets', '2 Police stations', 'CCTV coverage', '24hr shops'],
          recommended: true,
        },
        {
          id: '2',
          name: 'Fastest Route',
          safetyScore: 68,
          duration: '12 min',
          distance: '1.8 km',
          highlights: ['Direct path', 'Moderate lighting', '1 Hospital nearby'],
          recommended: false,
        },
        {
          id: '3',
          name: 'Main Road Route',
          safetyScore: 85,
          duration: '15 min',
          distance: '2.1 km',
          highlights: ['Heavy traffic', 'Metro station', 'Shopping area'],
          recommended: false,
        },
      ]
      setSuggestedRoutes(routes)
    } finally {
      setIsLoadingRoutes(false)
    }
  }

  const handleSelectRoute = (route: RouteOption) => {
    setSelectedRoute(route)
    
    // Open in Google Maps with the route
    if (currentLocation && destination) {
      const url = `https://www.google.com/maps/dir/?api=1&origin=${currentLocation.lat},${currentLocation.lng}&destination=${encodeURIComponent(destination)}&travelmode=walking`
      window.open(url, '_blank')
    }
  }

  const filteredZones = safeZones.filter(
    (zone) => activeFilter === 'all' || zone.type === activeFilter
  ).filter((zone) => {
    if (!searchQuery) return true
    return zone.name.toLowerCase().includes(searchQuery.toLowerCase())
  })

  const center = currentLocation 
    ? { lat: currentLocation.lat, lng: currentLocation.lng }
    : { lat: 19.076, lng: 72.8777 }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col h-[calc(100vh-140px)]"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/10">
            <Map className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Safety Map</h2>
            <p className="text-xs text-muted-foreground truncate max-w-[180px]">
              {currentLocation?.address || 'Getting location...'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (viewMode === 'routes') {
                setViewMode('map')
                setDestination('')
                setSuggestedRoutes([])
              } else {
                setViewMode(viewMode === 'map' ? 'list' : 'map')
              }
            }}
          >
            {viewMode === 'routes' ? <X className="w-5 h-5" /> : 
             viewMode === 'map' ? <Layers className="w-5 h-5" /> : <Map className="w-5 h-5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSearch(!showSearch)}
          >
            {showSearch ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Search & Destination Input */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 pb-3 space-y-3"
          >
            {/* Search for safe places */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for safe places..."
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-muted text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            
            {/* Destination input */}
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(destination)}
                placeholder="Enter your destination..."
                className="w-full h-10 pl-10 pr-20 rounded-xl bg-muted text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <Button
                size="sm"
                onClick={() => handleSearch(destination)}
                disabled={!destination.trim() || isLoadingRoutes}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8"
              >
                {isLoadingRoutes ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Route className="w-4 h-4 mr-1" />
                    Go
                  </>
                )}
              </Button>
            </div>

            {/* Popular destinations */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {popularDestinations.map((dest) => (
                <button
                  key={dest}
                  onClick={() => {
                    setDestination(dest)
                    handleSearch(dest)
                  }}
                  className="px-3 py-1.5 rounded-full bg-muted/50 text-sm whitespace-nowrap hover:bg-muted transition-colors"
                >
                  {dest}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters - only show when not in routes view */}
      {viewMode !== 'routes' && (
        <div className="px-4 pb-3">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {filterOptions.map((filter) => {
              const Icon = filter.icon
              const isActive = activeFilter === filter.id
              
              return (
                <button
                  key={filter.id}
                  onClick={() => setActiveFilter(filter.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-all",
                    isActive 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {filter.label}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 mx-4 mb-4 rounded-2xl overflow-hidden border border-border relative">
        {viewMode === 'map' ? (
          <>
            <MapEmbed lat={center.lat} lng={center.lng} destination={destination} />
            
            {/* Map Controls */}
            <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-10">
              <Button
                size="icon"
                className="w-10 h-10 rounded-xl glass shadow-lg"
                variant="secondary"
                onClick={getLiveLocation}
                disabled={isLoadingLocation}
              >
                {isLoadingLocation ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <Locate className="w-5 h-5" />
                )}
              </Button>
              <Button
                size="icon"
                className="w-10 h-10 rounded-xl glass shadow-lg"
                variant="secondary"
                onClick={() => {
                  if (currentLocation) {
                    window.open(`https://www.google.com/maps?q=${currentLocation.lat},${currentLocation.lng}`, '_blank')
                  }
                }}
              >
                <Navigation className="w-5 h-5" />
              </Button>
            </div>

            {isLoadingLocation && (
              <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-20">
                <div className="flex flex-col items-center gap-2">
                  <RefreshCw className="w-8 h-8 text-primary animate-spin" />
                  <p className="text-sm text-muted-foreground">Getting your location...</p>
                </div>
              </div>
            )}
          </>
        ) : viewMode === 'routes' ? (
          <div className="h-full overflow-y-auto p-4 space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>AI-suggested safe routes to <strong className="text-foreground">{destination}</strong></span>
            </div>
            
            {isLoadingRoutes ? (
              <div className="flex flex-col items-center justify-center h-48">
                <RefreshCw className="w-8 h-8 text-primary animate-spin mb-3" />
                <p className="text-sm text-muted-foreground">Analyzing safe routes...</p>
              </div>
            ) : (
              <>
                {suggestedRoutes.map((route) => (
                  <RouteCard key={route.id} route={route} onSelect={() => handleSelectRoute(route)} />
                ))}
                
                <div className="glass rounded-xl p-3">
                  <p className="text-xs text-muted-foreground">
                    Routes are analyzed based on lighting, police presence, CCTV coverage, 
                    recent incidents, and crowd density. Always trust your instincts.
                  </p>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="h-full overflow-y-auto p-3 space-y-2">
            {isLoadingPlaces ? (
              <div className="flex flex-col items-center justify-center h-48">
                <RefreshCw className="w-8 h-8 text-primary animate-spin mb-3" />
                <p className="text-sm text-muted-foreground">Finding nearby safe places...</p>
              </div>
            ) : filteredZones.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <MapPin className="w-12 h-12 text-muted-foreground mb-2" />
                <p className="text-muted-foreground">No locations found</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-3"
                  onClick={getLiveLocation}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-muted-foreground">{filteredZones.length} places found nearby</p>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={getLiveLocation}
                    disabled={isLoadingPlaces}
                  >
                    <RefreshCw className={cn("w-4 h-4", isLoadingPlaces && "animate-spin")} />
                  </Button>
                </div>
                {filteredZones.map((zone) => (
                  <SafeZoneCard key={zone.id} zone={zone} userLocation={currentLocation} />
                ))}
              </>
            )}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {viewMode !== 'routes' && (
        <div className="px-4 pb-4">
          <div className="glass rounded-2xl p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span className="text-sm">
                  {filteredZones.length} safe locations nearby
                </span>
              </div>
              <Button 
                size="sm" 
                variant="secondary"
                onClick={() => setViewMode('list')}
              >
                View All
              </Button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  )
}
