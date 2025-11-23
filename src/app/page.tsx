"use client"

import { useState, useMemo, useEffect } from "react"
import { Search, Filter, Plus, Trash2, Eye, BookOpen, Swords, Shield, Heart, Zap, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { supabase, type VTESCard } from "@/lib/supabase"

// Mock data - cartas de exemplo (usado quando Supabase não está configurado)
const mockCards = [
  {
    id: "1",
    name: "Arika",
    card_type: "Vampire",
    clan: "Gangrel",
    capacity: 8,
    discipline: "Animalism, Fortitude, Protean",
    card_text: "Advanced. Arika can burn 1 blood to get +1 intercept. +1 bleed.",
    rarity: "Rare",
    set_name: "Anarchs",
    flavor_text: null,
    artist: null,
    image_url: null,
    blood_cost: null,
    pool_cost: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "2",
    name: "Govern the Unaligned",
    card_type: "Master",
    clan: "Any",
    capacity: 0,
    discipline: "Dominate",
    card_text: "Master: trifle. Put this card on a vampire. This vampire gets +1 bleed.",
    rarity: "Common",
    set_name: "Jyhad",
    flavor_text: null,
    artist: null,
    image_url: null,
    blood_cost: null,
    pool_cost: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "3",
    name: "Blood Doll",
    card_type: "Ally",
    clan: "Any",
    capacity: 0,
    discipline: null,
    card_text: "Unique mortal. 1 life. Tap: Move 1 blood from the blood bank to a vampire.",
    rarity: "Uncommon",
    set_name: "Camarilla Edition",
    flavor_text: null,
    artist: null,
    image_url: null,
    blood_cost: null,
    pool_cost: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "4",
    name: "Enkil Cog",
    card_type: "Equipment",
    clan: "Any",
    capacity: 0,
    discipline: null,
    card_text: "Weapon. 1R damage each strike. Bearer gets +1 strength.",
    rarity: "Rare",
    set_name: "Third Edition",
    flavor_text: null,
    artist: null,
    image_url: null,
    blood_cost: null,
    pool_cost: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "5",
    name: "Deflection",
    card_type: "Reaction",
    clan: "Any",
    capacity: 0,
    discipline: "Dominate",
    card_text: "[dom] Only usable when a bleed is successful. Reduce the bleed amount by 1.",
    rarity: "Common",
    set_name: "Jyhad",
    flavor_text: null,
    artist: null,
    image_url: null,
    blood_cost: null,
    pool_cost: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "6",
    name: "Lucinde",
    card_type: "Vampire",
    clan: "Ventrue",
    capacity: 7,
    discipline: "Dominate, Fortitude, Presence",
    card_text: "Primogen. Lucinde gets +1 bleed when bleeding a Methuselah other than your prey.",
    rarity: "Uncommon",
    set_name: "Camarilla Edition",
    flavor_text: null,
    artist: null,
    image_url: null,
    blood_cost: null,
    pool_cost: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "7",
    name: "Freak Drive",
    card_type: "Action Modifier",
    clan: "Any",
    capacity: 0,
    discipline: "Fortitude",
    card_text: "[for] If this action is successful, untap this vampire.",
    rarity: "Rare",
    set_name: "Jyhad",
    flavor_text: null,
    artist: null,
    image_url: null,
    blood_cost: null,
    pool_cost: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "8",
    name: "Immortal Grapple",
    card_type: "Combat",
    clan: "Any",
    capacity: 0,
    discipline: "Potence",
    card_text: "[pot] Press. This vampire gets +2 strength this round.",
    rarity: "Common",
    set_name: "Dark Sovereigns",
    flavor_text: null,
    artist: null,
    image_url: null,
    blood_cost: null,
    pool_cost: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
]

const clans = ["All", "Gangrel", "Ventrue", "Toreador", "Tremere", "Nosferatu", "Malkavian", "Brujah", "Any"]
const cardTypes = ["All", "Vampire", "Master", "Action", "Ally", "Equipment", "Reaction", "Combat", "Action Modifier"]
const rarities = ["All", "Common", "Uncommon", "Rare", "Vampire"]

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedClan, setSelectedClan] = useState("All")
  const [selectedType, setSelectedType] = useState("All")
  const [selectedRarity, setSelectedRarity] = useState("All")
  const [deck, setDeck] = useState<VTESCard[]>([])
  const [selectedCard, setSelectedCard] = useState<VTESCard | null>(null)
  const [cards, setCards] = useState<VTESCard[]>(mockCards)
  const [isLoading, setIsLoading] = useState(true)
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(false)

  // Carregar cartas do Supabase ou usar mock data
  useEffect(() => {
    async function loadCards() {
      setIsLoading(true)
      
      // Verificar se Supabase está configurado
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      
      if (!supabaseUrl || !supabaseKey) {
        console.log('Supabase não configurado, usando dados mock')
        setCards(mockCards)
        setIsSupabaseConnected(false)
        setIsLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from('vtes_cards')
          .select('*')
          .order('name', { ascending: true })

        if (error) {
          console.error('Erro ao carregar cartas:', error)
          setCards(mockCards)
          setIsSupabaseConnected(false)
        } else if (data && data.length > 0) {
          setCards(data)
          setIsSupabaseConnected(true)
        } else {
          // Tabela existe mas está vazia, usar mock
          setCards(mockCards)
          setIsSupabaseConnected(true)
        }
      } catch (error) {
        console.error('Erro ao conectar com Supabase:', error)
        setCards(mockCards)
        setIsSupabaseConnected(false)
      }

      setIsLoading(false)
    }

    loadCards()
  }, [])

  // Filtrar cartas
  const filteredCards = useMemo(() => {
    return cards.filter(card => {
      const matchesSearch = card.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (card.card_text?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
      const matchesClan = selectedClan === "All" || card.clan === selectedClan
      const matchesType = selectedType === "All" || card.card_type === selectedType
      const matchesRarity = selectedRarity === "All" || card.rarity === selectedRarity
      
      return matchesSearch && matchesClan && matchesType && matchesRarity
    })
  }, [cards, searchTerm, selectedClan, selectedType, selectedRarity])

  const addToDeck = (card: VTESCard) => {
    setDeck([...deck, card])
  }

  const removeFromDeck = (index: number) => {
    setDeck(deck.filter((_, i) => i !== index))
  }

  const getTypeIcon = (type: string) => {
    switch(type) {
      case "Vampire": return <Moon className="w-4 h-4" />
      case "Master": return <BookOpen className="w-4 h-4" />
      case "Action": return <Swords className="w-4 h-4" />
      case "Combat": return <Zap className="w-4 h-4" />
      case "Reaction": return <Shield className="w-4 h-4" />
      case "Ally": return <Heart className="w-4 h-4" />
      default: return <Sun className="w-4 h-4" />
    }
  }

  const getTypeColor = (type: string) => {
    switch(type) {
      case "Vampire": return "from-purple-500 to-pink-600"
      case "Master": return "from-blue-500 to-cyan-600"
      case "Action": return "from-red-500 to-orange-600"
      case "Combat": return "from-yellow-500 to-red-600"
      case "Reaction": return "from-green-500 to-teal-600"
      case "Ally": return "from-pink-500 to-rose-600"
      default: return "from-gray-500 to-slate-600"
    }
  }

  const getDisciplines = (discipline: string | null): string[] => {
    if (!discipline) return []
    return discipline.split(',').map(d => d.trim())
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Header */}
      <header className="border-b border-purple-500/20 bg-black/40 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                <Moon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Amaranth VTES
                </h1>
                <p className="text-xs text-purple-300/60">Deck Builder & Card Database</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {!isSupabaseConnected && (
                <Badge variant="outline" className="border-yellow-500/50 text-yellow-300 text-xs">
                  Mock Data
                </Badge>
              )}
              {isSupabaseConnected && (
                <Badge variant="outline" className="border-green-500/50 text-green-300 text-xs">
                  ✓ Supabase
                </Badge>
              )}
              <Badge variant="outline" className="border-purple-500/50 text-purple-300">
                {filteredCards.length} Cards
              </Badge>
              <Badge variant="outline" className="border-pink-500/50 text-pink-300">
                Deck: {deck.length}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="cards" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 bg-black/40 border border-purple-500/20">
            <TabsTrigger value="cards" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-600">
              <Search className="w-4 h-4 mr-2" />
              Card Library
            </TabsTrigger>
            <TabsTrigger value="deck" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-600">
              <BookOpen className="w-4 h-4 mr-2" />
              My Deck
            </TabsTrigger>
          </TabsList>

          {/* Card Library Tab */}
          <TabsContent value="cards" className="mt-6 space-y-6">
            {/* Filters */}
            <Card className="bg-black/40 border-purple-500/20 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-300">
                  <Filter className="w-5 h-5" />
                  Search & Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
                  <Input
                    placeholder="Search cards by name or text..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-black/60 border-purple-500/30 text-white placeholder:text-purple-300/40 focus:border-purple-500"
                  />
                </div>

                {/* Filter Selects */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Select value={selectedClan} onValueChange={setSelectedClan}>
                    <SelectTrigger className="bg-black/60 border-purple-500/30 text-white">
                      <SelectValue placeholder="Clan" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-purple-500/30">
                      {clans.map(clan => (
                        <SelectItem key={clan} value={clan} className="text-white focus:bg-purple-500/20">
                          {clan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="bg-black/60 border-purple-500/30 text-white">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-purple-500/30">
                      {cardTypes.map(type => (
                        <SelectItem key={type} value={type} className="text-white focus:bg-purple-500/20">
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedRarity} onValueChange={setSelectedRarity}>
                    <SelectTrigger className="bg-black/60 border-purple-500/30 text-white">
                      <SelectValue placeholder="Rarity" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-purple-500/30">
                      {rarities.map(rarity => (
                        <SelectItem key={rarity} value={rarity} className="text-white focus:bg-purple-500/20">
                          {rarity}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Loading State */}
            {isLoading && (
              <Card className="bg-black/40 border-purple-500/20 backdrop-blur-sm">
                <CardContent className="py-12 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
                  <p className="text-purple-300/70">Loading cards...</p>
                </CardContent>
              </Card>
            )}

            {/* Cards Grid */}
            {!isLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredCards.map((card) => (
                  <Card 
                    key={card.id} 
                    className="bg-black/40 border-purple-500/20 backdrop-blur-sm hover:border-purple-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 cursor-pointer group"
                    onClick={() => setSelectedCard(card)}
                  >
                    <CardHeader className="pb-3">
                      <div className={`w-full h-2 rounded-full bg-gradient-to-r ${getTypeColor(card.card_type)} mb-2`} />
                      <CardTitle className="text-lg text-purple-100 flex items-center justify-between">
                        <span className="truncate">{card.name}</span>
                        {card.capacity && card.capacity > 0 && (
                          <Badge variant="secondary" className="ml-2 bg-purple-500/20 text-purple-300 border-purple-500/30">
                            {card.capacity}
                          </Badge>
                        )}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2 text-purple-300/70">
                        {getTypeIcon(card.card_type)}
                        <span>{card.card_type}</span>
                        {card.clan && card.clan !== "Any" && (
                          <>
                            <span className="text-purple-500/50">•</span>
                            <span>{card.clan}</span>
                          </>
                        )}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pb-3">
                      <p className="text-sm text-purple-200/80 line-clamp-3 mb-3">
                        {card.card_text}
                      </p>
                      {card.discipline && getDisciplines(card.discipline).length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {getDisciplines(card.discipline).map((disc, idx) => (
                            <Badge 
                              key={idx} 
                              variant="outline" 
                              className="text-xs border-pink-500/30 text-pink-300"
                            >
                              {disc}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="pt-3 border-t border-purple-500/10 flex justify-between items-center">
                      <Badge variant="outline" className="border-purple-500/30 text-purple-300 text-xs">
                        {card.rarity}
                      </Badge>
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          addToDeck(card)
                        }}
                        className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white border-0"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}

            {!isLoading && filteredCards.length === 0 && (
              <Card className="bg-black/40 border-purple-500/20 backdrop-blur-sm">
                <CardContent className="py-12 text-center">
                  <Search className="w-12 h-12 mx-auto mb-4 text-purple-400/50" />
                  <p className="text-purple-300/70">No cards found matching your filters</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Deck Tab */}
          <TabsContent value="deck" className="mt-6 space-y-6">
            <Card className="bg-black/40 border-purple-500/20 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-purple-300">
                  <span className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5" />
                    My Deck
                  </span>
                  <Badge variant="outline" className="border-pink-500/50 text-pink-300">
                    {deck.length} cards
                  </Badge>
                </CardTitle>
                <CardDescription className="text-purple-300/60">
                  Build your perfect vampire deck
                </CardDescription>
              </CardHeader>
              <CardContent>
                {deck.length === 0 ? (
                  <div className="py-12 text-center">
                    <BookOpen className="w-12 h-12 mx-auto mb-4 text-purple-400/50" />
                    <p className="text-purple-300/70 mb-2">Your deck is empty</p>
                    <p className="text-sm text-purple-300/50">Add cards from the Card Library</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {deck.map((card, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 rounded-lg bg-black/40 border border-purple-500/20 hover:border-purple-500/40 transition-all"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {getTypeIcon(card.card_type)}
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-purple-100 truncate">{card.name}</p>
                            <p className="text-xs text-purple-300/60">{card.card_type} • {card.clan}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setSelectedCard(card)}
                            className="text-purple-300 hover:text-purple-100 hover:bg-purple-500/20"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeFromDeck(index)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Card Detail Modal */}
      {selectedCard && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedCard(null)}
        >
          <Card 
            className="max-w-2xl w-full bg-gradient-to-br from-slate-900 to-purple-900 border-purple-500/30 shadow-2xl shadow-purple-500/20"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader>
              <div className={`w-full h-3 rounded-full bg-gradient-to-r ${getTypeColor(selectedCard.card_type)} mb-4`} />
              <CardTitle className="text-2xl text-purple-100 flex items-center justify-between">
                <span>{selectedCard.name}</span>
                {selectedCard.capacity && selectedCard.capacity > 0 && (
                  <Badge className="bg-purple-500/30 text-purple-200 border-purple-500/50 text-lg px-3 py-1">
                    {selectedCard.capacity}
                  </Badge>
                )}
              </CardTitle>
              <CardDescription className="flex items-center gap-2 text-purple-300 text-base">
                {getTypeIcon(selectedCard.card_type)}
                <span>{selectedCard.card_type}</span>
                {selectedCard.clan && selectedCard.clan !== "Any" && (
                  <>
                    <span className="text-purple-500/50">•</span>
                    <span>{selectedCard.clan}</span>
                  </>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-black/40 border border-purple-500/20">
                <p className="text-purple-100 leading-relaxed">{selectedCard.card_text}</p>
              </div>
              
              {selectedCard.discipline && getDisciplines(selectedCard.discipline).length > 0 && (
                <div>
                  <p className="text-sm font-medium text-purple-300 mb-2">Disciplines:</p>
                  <div className="flex flex-wrap gap-2">
                    {getDisciplines(selectedCard.discipline).map((disc, idx) => (
                      <Badge 
                        key={idx} 
                        className="bg-gradient-to-r from-pink-500 to-purple-600 text-white border-0"
                      >
                        {disc}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-purple-500/20">
                <div className="space-y-1">
                  <p className="text-xs text-purple-300/60">Rarity</p>
                  <Badge variant="outline" className="border-purple-500/50 text-purple-300">
                    {selectedCard.rarity}
                  </Badge>
                </div>
                {selectedCard.set_name && (
                  <div className="space-y-1">
                    <p className="text-xs text-purple-300/60">Set</p>
                    <Badge variant="outline" className="border-purple-500/50 text-purple-300">
                      {selectedCard.set_name}
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button
                onClick={() => {
                  addToDeck(selectedCard)
                  setSelectedCard(null)
                }}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white border-0"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add to Deck
              </Button>
              <Button
                variant="outline"
                onClick={() => setSelectedCard(null)}
                className="border-purple-500/50 text-purple-300 hover:bg-purple-500/20"
              >
                Close
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  )
}
