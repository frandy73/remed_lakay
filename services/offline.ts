import { Plant, Maladie } from '../types';

const STORAGE_KEYS = {
    PLANTS: 'remed_lakay_plants',
    MALADIES: 'remed_lakay_maladies',
};

export const offlineService = {
    saveData(plants: Plant[], maladies: Maladie[]) {
        try {
            localStorage.setItem(STORAGE_KEYS.PLANTS, JSON.stringify(plants));
            localStorage.setItem(STORAGE_KEYS.MALADIES, JSON.stringify(maladies));
        } catch (err) {
            console.error('Error saving to offline storage:', err);
        }
    },

    loadData(): { plants: Plant[]; maladies: Maladie[] } {
        try {
            const plants = JSON.parse(localStorage.getItem(STORAGE_KEYS.PLANTS) || '[]');
            const maladies = JSON.parse(localStorage.getItem(STORAGE_KEYS.MALADIES) || '[]');
            return { plants, maladies };
        } catch (err) {
            console.error('Error loading from offline storage:', err);
            return { plants: [], maladies: [] };
        }
    }
};
