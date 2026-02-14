import React, { useState, useEffect } from 'react';
import {
    Users,
    Leaf,
    Stethoscope,
    TrendingUp,
    Plus,
    Edit2,
    Trash2,
    ArrowLeft,
    Loader2,
    Lock,
    X
} from 'lucide-react';
import { dataService } from './services/data';
import { storageService } from './services/storage';
import { Plant, Maladie, UserProfile, Gravite } from './types';

interface AdminProps {
    onBack: () => void;
}

export const Admin: React.FC<AdminProps> = ({ onBack }) => {
    const [activeTab, setActiveTab] = useState<'users' | 'plants' | 'diseases'>('users');
    const [loading, setLoading] = useState(true);
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [plants, setPlants] = useState<Plant[]>([]);
    const [maladies, setMaladies] = useState<Maladie[]>([]);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    // Plant modal state
    const [showPlantModal, setShowPlantModal] = useState(false);
    const [editingPlant, setEditingPlant] = useState<Plant | null>(null);
    const [plantForm, setPlantForm] = useState({
        nom_kreyol: '',
        nom_scientifique: '',
        nom_francais: '',
        famille: '',
        description: '',
        proprietes: '',
        contre_indications: '',
        effets_secondaires: '',
        image: '',
        region: '',
        preparation: '',
        dosage: ''
    });

    // Disease modal state
    const [showDiseaseModal, setShowDiseaseModal] = useState(false);
    const [editingDisease, setEditingDisease] = useState<Maladie | null>(null);
    const [diseaseForm, setDiseaseForm] = useState({
        nom: '',
        categorie: '',
        symptomes: '',
        causes: '',
        prevention: '',
        gravite: Gravite.LEGER,
        remedes_ids: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [p, pl, m] = await Promise.all([
                dataService.getAllProfiles(),
                dataService.getPlants(),
                dataService.getMaladies()
            ]);
            setProfiles(p);
            setPlants(pl);
            setMaladies(m);
        } catch (err) {
            console.error('Error loading admin data:', err);
            // Ensure we have empty arrays on error to avoid undefined map errors
            setProfiles([]);
            setPlants([]);
            setMaladies([]);
        } finally {
            setLoading(false);
        }
    };

    const handleTogglePremium = async (userId: string, currentStatus: boolean) => {
        try {
            await dataService.togglePremium(userId, !currentStatus);
            setProfiles(profiles.map(p => p.id === userId ? { ...p, is_premium: !currentStatus } : p));
        } catch (err) {
            alert('Seksyon sa a echwe');
        }
    };

    // Plant handlers
    const openPlantModal = (plant?: Plant) => {
        if (plant) {
            setEditingPlant(plant);
            setPlantForm({
                nom_kreyol: plant.nom_kreyol,
                nom_scientifique: plant.nom_scientifique,
                nom_francais: plant.nom_francais,
                famille: plant.famille,
                description: plant.description,
                proprietes: plant.proprietes?.join(', ') || '',
                contre_indications: plant.contre_indications?.join(', ') || '',
                effets_secondaires: plant.effets_secondaires?.join(', ') || '',
                image: plant.image,
                region: plant.region,
                preparation: plant.preparation,
                dosage: plant.dosage
            });
        } else {
            setEditingPlant(null);
            setPlantForm({
                nom_kreyol: '',
                nom_scientifique: '',
                nom_francais: '',
                famille: '',
                description: '',
                proprietes: '',
                contre_indications: '',
                effets_secondaires: '',
                image: '',
                region: '',
                preparation: '',
                dosage: ''
            });
        }
        setShowPlantModal(true);
    };

    const savePlant = async () => {
        try {
            const plantData = {
                ...plantForm,
                proprietes: plantForm.proprietes.split(',').map(s => s.trim()).filter(Boolean),
                contre_indications: plantForm.contre_indications.split(',').map(s => s.trim()).filter(Boolean),
                effets_secondaires: plantForm.effets_secondaires.split(',').map(s => s.trim()).filter(Boolean)
            };

            if (editingPlant) {
                await dataService.updatePlant(editingPlant.id, plantData);
            } else {
                await dataService.addPlant(plantData);
            }

            await loadData();
            setShowPlantModal(false);
        } catch (err) {
            console.error('Error saving plant:', err);
            alert('Erè nan sovgad plant la');
        }
    };

    const deletePlant = async (id: string) => {
        if (!confirm('Ou sèten ou vle efase plant sa a?')) return;
        try {
            await dataService.deletePlant(id);
            await loadData();
        } catch (err) {
            alert('Erè nan efase plant la');
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const url = await storageService.uploadPlantPhoto(file);
            setPlantForm(prev => ({ ...prev, image: url }));
        } catch (err) {
            console.error('Error uploading image:', err);
            alert('Erè nan transmèt foto a');
        } finally {
            setUploading(false);
        }
    };

    // Disease handlers
    const openDiseaseModal = (disease?: Maladie) => {
        if (disease) {
            setEditingDisease(disease);
            setDiseaseForm({
                nom: disease.nom,
                categorie: disease.categorie,
                symptomes: disease.symptomes?.join(', ') || '',
                causes: disease.causes,
                prevention: disease.prevention,
                gravite: disease.gravite,
                remedes_ids: disease.remedes_ids?.join(', ') || ''
            });
        } else {
            setEditingDisease(null);
            setDiseaseForm({
                nom: '',
                categorie: '',
                symptomes: '',
                causes: '',
                prevention: '',
                gravite: Gravite.LEGER,
                remedes_ids: ''
            });
        }
        setShowDiseaseModal(true);
    };

    const saveDisease = async () => {
        try {
            const diseaseData = {
                ...diseaseForm,
                symptomes: diseaseForm.symptomes.split(',').map(s => s.trim()).filter(Boolean),
                remedes_ids: diseaseForm.remedes_ids.split(',').map(s => s.trim()).filter(Boolean)
            };

            if (editingDisease) {
                await dataService.updateMaladie(editingDisease.id, diseaseData);
            } else {
                await dataService.addMaladie(diseaseData);
            }

            await loadData();
            setShowDiseaseModal(false);
        } catch (err) {
            console.error('Error saving disease:', err);
            alert('Erè nan sovgad maladi a');
        }
    };

    const deleteDisease = async (id: string) => {
        if (!confirm('Ou sèten ou vle efase maladi sa a?')) return;
        try {
            await dataService.deleteMaladie(id);
            await loadData();
        } catch (err) {
            alert('Erè nan efase maladi a');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
                <Loader2 className="animate-spin text-green-600 mb-4" size={48} />
                <p className="font-black text-gray-500 uppercase tracking-widest">M ap chaje done yo...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <header className="bg-white border-b border-gray-200 p-6 flex items-center justify-between sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition">
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className="text-2xl font-black text-gray-800">Admin Panel</h1>
                </div>
                <div className="bg-green-100 text-green-700 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2">
                    <Lock size={14} /> Aksè Sekirize
                </div>
            </header>

            <div className="p-6 space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Itilizatè', value: profiles.length, icon: Users, bgColor: 'bg-blue-50', textColor: 'text-blue-600' },
                        { label: 'Premium', value: profiles.filter(p => p.is_premium).length, icon: TrendingUp, bgColor: 'bg-amber-50', textColor: 'text-amber-600' },
                        { label: 'Plant', value: plants.length, icon: Leaf, bgColor: 'bg-green-50', textColor: 'text-green-600' },
                        { label: 'Maladi', value: maladies.length, icon: Stethoscope, bgColor: 'bg-red-50', textColor: 'text-red-600' },
                    ].map((stat, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center">
                            <div className={`p-3 ${stat.bgColor} ${stat.textColor} rounded-2xl mb-3`}>
                                <stat.icon size={24} />
                            </div>
                            <span className="text-2xl font-black text-gray-800">{stat.value}</span>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</span>
                        </div>
                    ))}
                </div>

                {/* Tab Navigation */}
                <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100">
                    {[
                        { id: 'users', label: 'Itilizatè', icon: Users },
                        { id: 'plants', label: 'Plant', icon: Leaf },
                        { id: 'diseases', label: 'Maladi', icon: Stethoscope },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-sm transition ${activeTab === tab.id ? 'bg-green-600 text-white shadow-lg shadow-green-200' : 'text-gray-400 hover:text-green-600'
                                }`}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="space-y-4">
                    {activeTab === 'users' && (
                        <div className="bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Imel</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Aksyon</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {profiles.map((p) => (
                                        <tr key={p.id} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4">
                                                <p className="text-sm font-bold text-gray-700">{p.email}</p>
                                                <p className="text-[10px] text-gray-400">{new Date(p.created_at || p.updated_at || '').toLocaleDateString()}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                {p.is_premium ? (
                                                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight">Premium</span>
                                                ) : (
                                                    <span className="bg-gray-100 text-gray-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight">Gratis</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleTogglePremium(p.id, p.is_premium)}
                                                    className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl transition ${p.is_premium ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'
                                                        }`}
                                                >
                                                    {p.is_premium ? 'Anile' : 'Aktive'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'plants' && (
                        <div className="space-y-4">
                            <button
                                onClick={() => openPlantModal()}
                                className="w-full bg-green-50 text-green-700 border-2 border-dashed border-green-200 p-6 rounded-3xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-green-100 transition">
                                <Plus size={24} /> Ajoute yon nouvo plant
                            </button>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {plants.map(p => (
                                    <div key={p.id} className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center overflow-hidden">
                                            {p.image ? (
                                                <img src={p.image} className="w-full h-full object-cover" alt={p.nom_kreyol} />
                                            ) : (
                                                <Leaf className="text-gray-200" size={24} />
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-black text-gray-800">{p.nom_kreyol}</h4>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase">{p.famille}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => openPlantModal(p)}
                                                className="p-2 bg-gray-50 text-gray-400 rounded-xl hover:bg-green-50 hover:text-green-600">
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => deletePlant(p.id)}
                                                className="p-2 bg-gray-50 text-gray-400 rounded-xl hover:bg-red-50 hover:text-red-600">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'diseases' && (
                        <div className="space-y-4">
                            <button
                                onClick={() => openDiseaseModal()}
                                className="w-full bg-red-50 text-red-700 border-2 border-dashed border-red-200 p-6 rounded-3xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-red-100 transition">
                                <Plus size={24} /> Ajoute yon nouvo maladi
                            </button>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {maladies.map(m => (
                                    <div key={m.id} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
                                        <div>
                                            <h4 className="font-black text-gray-800">{m.nom}</h4>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] text-gray-400 font-bold uppercase">{m.categorie}</span>
                                                <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${m.gravite === Gravite.GRAVE ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>{m.gravite}</span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => openDiseaseModal(m)}
                                                className="p-2 bg-gray-50 text-gray-400 rounded-xl hover:bg-green-50 hover:text-green-600">
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => deleteDisease(m.id)}
                                                className="p-2 bg-gray-50 text-gray-400 rounded-xl hover:bg-red-50 hover:text-red-600">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Plant Modal */}
            {showPlantModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-black text-gray-800">
                                {editingPlant ? 'Modifye Plant' : 'Nouvo Plant'}
                            </h2>
                            <button onClick={() => setShowPlantModal(false)} className="p-2 hover:bg-gray-100 rounded-full">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <input type="text" placeholder="Non Kreyòl *" value={plantForm.nom_kreyol} onChange={(e) => setPlantForm({ ...plantForm, nom_kreyol: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl" />
                            <input type="text" placeholder="Non Syantifik" value={plantForm.nom_scientifique} onChange={(e) => setPlantForm({ ...plantForm, nom_scientifique: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl" />
                            <input type="text" placeholder="Non Fransè" value={plantForm.nom_francais} onChange={(e) => setPlantForm({ ...plantForm, nom_francais: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl" />
                            <input type="text" placeholder="Fanmi" value={plantForm.famille} onChange={(e) => setPlantForm({ ...plantForm, famille: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl" />
                            <textarea placeholder="Deskripsyon" value={plantForm.description} onChange={(e) => setPlantForm({ ...plantForm, description: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl h-24" />
                            <input type="text" placeholder="Pwopriyete (separe ak vigil)" value={plantForm.proprietes} onChange={(e) => setPlantForm({ ...plantForm, proprietes: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl" />
                            <input type="text" placeholder="Kont-endikasyon (separe ak vigil)" value={plantForm.contre_indications} onChange={(e) => setPlantForm({ ...plantForm, contre_indications: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl" />
                            <input type="text" placeholder="Efè segondè (separe ak vigil)" value={plantForm.effets_secondaires} onChange={(e) => setPlantForm({ ...plantForm, effets_secondaires: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl" />
                            <div className="space-y-2">
                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Imaj Plant la</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="URL Imaj"
                                        value={plantForm.image}
                                        onChange={(e) => setPlantForm({ ...plantForm, image: e.target.value })}
                                        className="flex-1 p-3 border border-gray-200 rounded-xl"
                                    />
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleImageUpload}
                                        className="hidden"
                                        accept="image/*"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={uploading}
                                        className="bg-gray-100 text-gray-700 px-4 rounded-xl font-bold text-sm hover:bg-gray-200 transition flex items-center gap-2 whitespace-nowrap"
                                    >
                                        {uploading ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
                                        {uploading ? 'Transmèt...' : 'Mete Foto'}
                                    </button>
                                </div>
                                {plantForm.image && (
                                    <div className="mt-2 relative w-24 h-24 rounded-xl overflow-hidden shadow-md">
                                        <img src={plantForm.image} className="w-full h-full object-cover" alt="Preview" />
                                        <button
                                            onClick={() => setPlantForm({ ...plantForm, image: '' })}
                                            className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full"
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                )}
                            </div>
                            <input type="text" placeholder="Rejyon" value={plantForm.region} onChange={(e) => setPlantForm({ ...plantForm, region: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl" />
                            <textarea placeholder="Preparasyon" value={plantForm.preparation} onChange={(e) => setPlantForm({ ...plantForm, preparation: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl h-24" />
                            <textarea placeholder="Dozaj" value={plantForm.dosage} onChange={(e) => setPlantForm({ ...plantForm, dosage: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl h-24" />
                            <div className="flex gap-3">
                                <button onClick={() => setShowPlantModal(false)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-black uppercase">Anile</button>
                                <button onClick={savePlant} className="flex-1 bg-green-600 text-white py-3 rounded-xl font-black uppercase">Sovgade</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Disease Modal */}
            {showDiseaseModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-black text-gray-800">
                                {editingDisease ? 'Modifye Maladi' : 'Nouvo Maladi'}
                            </h2>
                            <button onClick={() => setShowDiseaseModal(false)} className="p-2 hover:bg-gray-100 rounded-full">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <input type="text" placeholder="Non Maladi *" value={diseaseForm.nom} onChange={(e) => setDiseaseForm({ ...diseaseForm, nom: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl" />
                            <input type="text" placeholder="Kategori" value={diseaseForm.categorie} onChange={(e) => setDiseaseForm({ ...diseaseForm, categorie: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl" />
                            <input type="text" placeholder="Sentòm (separe ak vigil)" value={diseaseForm.symptomes} onChange={(e) => setDiseaseForm({ ...diseaseForm, symptomes: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl" />
                            <textarea placeholder="Kòz" value={diseaseForm.causes} onChange={(e) => setDiseaseForm({ ...diseaseForm, causes: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl h-24" />
                            <textarea placeholder="Prevansyon" value={diseaseForm.prevention} onChange={(e) => setDiseaseForm({ ...diseaseForm, prevention: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl h-24" />
                            <select value={diseaseForm.gravite} onChange={(e) => setDiseaseForm({ ...diseaseForm, gravite: e.target.value as Gravite })} className="w-full p-3 border border-gray-200 rounded-xl">
                                <option value={Gravite.LEGER}>Lejè</option>
                                <option value={Gravite.MODERE}>Modere</option>
                                <option value={Gravite.GRAVE}>Grav</option>
                            </select>
                            <input type="text" placeholder="ID Remèd yo (separe ak vigil)" value={diseaseForm.remedes_ids} onChange={(e) => setDiseaseForm({ ...diseaseForm, remedes_ids: e.target.value })} className="w-full p-3 border border-gray-200 rounded-xl" />
                            <div className="flex gap-3">
                                <button onClick={() => setShowDiseaseModal(false)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-black uppercase">Anile</button>
                                <button onClick={saveDisease} className="flex-1 bg-green-600 text-white py-3 rounded-xl font-black uppercase">Sovgade</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
