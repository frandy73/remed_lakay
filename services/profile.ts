import { supabase } from './supabase';
import { UserProfile } from '../types';

export const profileService = {
    async getProfile(userId: string): Promise<UserProfile | null> {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (error) {
            console.error('Error fetching profile:', error);
            return null;
        }
        return data;
    },

    async createProfile(userId: string, email: string): Promise<UserProfile | null> {
        const { data, error } = await supabase
            .from('profiles')
            .insert([
                { id: userId, email, is_premium: false, ai_usage_count: 0, plant_scan_count: 0 }
            ])
            .select()
            .single();

        if (error) {
            console.error('Error creating profile:', error);
            return null;
        }
        return data;
    },

    async updateUsage(userId: string, field: 'ai_usage_count' | 'plant_scan_count') {
        const { error } = await supabase.rpc('increment_usage', {
            user_id: userId,
            field_name: field
        });

        if (error) {
            // Fallback if RPC doesn't exist yet (though it should be created in Supabase)
            const { data: profile } = await supabase.from('profiles').select(field).eq('id', userId).single();
            if (profile) {
                await supabase.from('profiles').update({ [field]: (profile[field] || 0) + 1 }).eq('id', userId);
            }
        }
    }
};
