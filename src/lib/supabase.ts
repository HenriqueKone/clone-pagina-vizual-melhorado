import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Tipos para as cartas VTES
export interface VTESCard {
  id: string
  name: string
  card_type: string
  clan: string | null
  discipline: string | null
  capacity: number | null
  card_text: string | null
  flavor_text: string | null
  artist: string | null
  set_name: string | null
  rarity: string | null
  image_url: string | null
  blood_cost: number | null
  pool_cost: number | null
  created_at: string
  updated_at: string
}

// Função para buscar todas as cartas
export async function getAllCards() {
  const { data, error } = await supabase
    .from('vtes_cards')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching cards:', error)
    return []
  }

  return data as VTESCard[]
}

// Função para buscar cartas com filtros
export async function searchCards(filters: {
  searchTerm?: string
  clan?: string
  cardType?: string
  rarity?: string
}) {
  let query = supabase.from('vtes_cards').select('*')

  if (filters.searchTerm) {
    query = query.or(`name.ilike.%${filters.searchTerm}%,card_text.ilike.%${filters.searchTerm}%`)
  }

  if (filters.clan && filters.clan !== 'All') {
    query = query.eq('clan', filters.clan)
  }

  if (filters.cardType && filters.cardType !== 'All') {
    query = query.eq('card_type', filters.cardType)
  }

  if (filters.rarity && filters.rarity !== 'All') {
    query = query.eq('rarity', filters.rarity)
  }

  const { data, error } = await query.order('name', { ascending: true })

  if (error) {
    console.error('Error searching cards:', error)
    return []
  }

  return data as VTESCard[]
}

// Função para adicionar uma carta
export async function addCard(card: Omit<VTESCard, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('vtes_cards')
    .insert([card])
    .select()

  if (error) {
    console.error('Error adding card:', error)
    return null
  }

  return data[0] as VTESCard
}

// Função para adicionar múltiplas cartas (bulk insert)
export async function addCards(cards: Omit<VTESCard, 'id' | 'created_at' | 'updated_at'>[]) {
  const { data, error } = await supabase
    .from('vtes_cards')
    .insert(cards)
    .select()

  if (error) {
    console.error('Error adding cards:', error)
    return []
  }

  return data as VTESCard[]
}
