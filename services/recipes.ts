import { supabase } from './supabase';
import { PersonalRecipe } from '../types';

export const recipeService = {
    async getRecipes(userId: string): Promise<PersonalRecipe[]> {
        const { data, error } = await supabase
            .from('personal_recipes')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    },

    async addRecipe(recipe: Omit<PersonalRecipe, 'id' | 'created_at'>) {
        const { data, error } = await supabase
            .from('personal_recipes')
            .insert([recipe])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateRecipe(id: string, updates: Partial<PersonalRecipe>) {
        const { error } = await supabase
            .from('personal_recipes')
            .update(updates)
            .eq('id', id);

        if (error) throw error;
    },

    async deleteRecipe(id: string) {
        const { error } = await supabase
            .from('personal_recipes')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }
};
