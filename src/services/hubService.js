import { supabase } from './supabaseClient.js';
import placesFallback from '../data/places.json';

function normalizeFallbackPlace(p) {
  return {
    id: p.id,
    title: p.title,
    kind: p.kind,
    city_label: 'Your city',
    when_label: p.when,
    area_note: p.note,
    tip: p.why,
    vibe_score: 4,
    talk_score: 4,
    budget_score: 4,
    is_featured: true,
    created_by: null
  };
}

export const hubService = {
  async listPlaces() {
    if (!supabase) {
      return placesFallback.places.map(normalizeFallbackPlace);
    }
    const { data, error } = await supabase
      .from('hub_places')
      .select('*')
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false });
    if (error || !data) {
      return placesFallback.places.map(normalizeFallbackPlace);
    }
    return data;
  },

  async createPlace(payload, userId) {
    if (!supabase || !userId) {
      return {
        data: {
          id: `local_${Date.now()}`,
          created_by: null,
          is_featured: false,
          ...payload
        },
        localOnly: true
      };
    }

    const { data, error } = await supabase
      .from('hub_places')
      .insert({
        created_by: userId,
        title: payload.title,
        kind: payload.kind,
        city_label: payload.city_label || 'Your city',
        when_label: payload.when_label || 'Anytime',
        area_note: payload.area_note || '',
        tip: payload.tip || '',
        vibe_score: payload.vibe_score,
        talk_score: payload.talk_score,
        budget_score: payload.budget_score,
        is_featured: false
      })
      .select('*')
      .single();

    if (!error && data) {
      // Auto-pin the card you created onto your own board
      await supabase.from('user_boards').upsert(
        { user_id: userId, place_id: data.id, personal_note: payload.tip || '' },
        { onConflict: 'user_id,place_id' }
      );
    }

    return { data, error, localOnly: false };
  },

  async listMyBoardIds(userId) {
    if (!supabase || !userId) return [];
    const { data } = await supabase
      .from('user_boards')
      .select('place_id')
      .eq('user_id', userId);
    return (data || []).map((row) => row.place_id);
  },

  async addToBoard(userId, placeId) {
    if (!supabase || !userId) return { error: null };
    return supabase
      .from('user_boards')
      .upsert({ user_id: userId, place_id: placeId }, { onConflict: 'user_id,place_id' });
  },

  async removeFromBoard(userId, placeId) {
    if (!supabase || !userId) return { error: null };
    return supabase
      .from('user_boards')
      .delete()
      .eq('user_id', userId)
      .eq('place_id', placeId);
  }
};
