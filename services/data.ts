import { supabase } from './supabase';
import { Plant, Maladie, UserProfile } from '../types';

export const dataService = {
    // Plants
    async getPlants(): Promise<Plant[]> {
        const { data, error } = await supabase
            .from('plants')
            .select('*')
            .order('nom_kreyol');

        if (error) throw error;
        return data || [];
    },

    async addPlant(plant: Omit<Plant, 'id'>) {
        const { data, error } = await supabase
            .from('plants')
            .insert([plant])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updatePlant(id: string, updates: Partial<Plant>) {
        const { error } = await supabase
            .from('plants')
            .update(updates)
            .eq('id', id);

        if (error) throw error;
    },

    async deletePlant(id: string) {
        const { error } = await supabase
            .from('plants')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },

    // Maladies
    async getMaladies(): Promise<Maladie[]> {
        const { data, error } = await supabase
            .from('maladies')
            .select('*')
            .order('nom');

        if (error) throw error;
        return data || [];
    },

    async addMaladie(maladie: Omit<Maladie, 'id'>) {
        const { data, error } = await supabase
            .from('maladies')
            .insert([maladie])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateMaladie(id: string, updates: Partial<Maladie>) {
        const { error } = await supabase
            .from('maladies')
            .update(updates)
            .eq('id', id);

        if (error) throw error;
    },

    async deleteMaladie(id: string) {
        const { error } = await supabase
            .from('maladies')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },

    // Users Management
    async getAllProfiles(): Promise<UserProfile[]> {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .order('updated_at', { ascending: false });

        if (error) throw error;
        return data || [];
    },

    async togglePremium(userId: string, status: boolean) {
        const { error } = await supabase
            .from('profiles')
            .update({ is_premium: status })
            .eq('id', userId);

        if (error) throw error;
    }
};
