import { supabase } from './supabase';

export const storageService = {
    async uploadPlantPhoto(file: File): Promise<string> {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
            .from('plant-photos')
            .upload(filePath, file);

        if (uploadError) {
            throw uploadError;
        }

        const { data } = supabase.storage
            .from('plant-photos')
            .getPublicUrl(filePath);

        return data.publicUrl;
    }
};
