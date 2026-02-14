
export enum Gravite {
  LEGER = 'lejè',
  MODERE = 'modere',
  GRAVE = 'grav'
}

export interface Plant {
  id: string;
  nom_kreyol: string;
  nom_scientifique: string;
  nom_francais: string;
  famille: string;
  description: string;
  proprietes: string[];
  contre_indications: string[];
  effets_secondaires: string[];
  image: string;
  region: string;
  preparation: string;
  dosage: string;
}

export interface Maladie {
  id: string;
  nom: string;
  categorie: string;
  symptomes: string[];
  causes: string;
  prevention: string;
  gravite: Gravite;
  remedes_ids: string[]; // IDs of plants used for this disease
}

export interface UserContribution {
  id: string;
  userName: string;
  remedeName: string;
  content: string;
  rating: number;
  date: string;
}

export interface UserProfile {
  id: string;
  email: string;
  is_premium: boolean;
  is_admin: boolean;
  ai_usage_count: number;
  plant_scan_count: number;
  created_at: string;
  updated_at?: string;
}

export interface PersonalRecipe {
  id: string;
  user_id: string;
  titre: string;
  ingredients: string[];
  preparasyon: string;
  notes?: string;
  created_at: string;
}

export const FREE_LIMITS = {
  AI_MESSAGES: 3,
  PLANT_SCANS: 1,
  VISIBLE_PLANTS: 10
};
