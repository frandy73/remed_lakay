
import React, { useState, useRef } from 'react';
import {
  Home,
  Search,
  Heart,
  User,
  Leaf,
  Stethoscope,
  MessageCircle,
  ChevronRight,
  AlertTriangle,
  ArrowLeft,
  Send,
  Plus,
  Camera,
  Loader2,
  X,
  PhoneCall,
  ShieldAlert,
  Download,
  CreditCard,
  Copy,
  CheckCircle2,
  LogIn,
  Lock,
  Book
} from 'lucide-react';
import { MOCK_PLANTS, MOCK_MALADIES, COLORS } from './constants';
import { Plant, Maladie, Gravite } from './types';
import { getAIAdvice, identifyPlantFromImage } from './services/gemini';
import { supabase } from './services/supabase';
import { Auth } from './Auth';
import { Session } from '@supabase/supabase-js';
import { profileService } from './services/profile';
import { dataService } from './services/data';
import { offlineService } from './services/offline';
import { recipeService } from './services/recipes';
import { Paywall } from './Paywall';
import { Admin } from './Admin';
import { FREE_LIMITS, UserProfile, PersonalRecipe } from './types';

// --- Components ---

const Header = ({ title, showBack, onBack, isOffline, onPremiumClick, isPremium }: { title: string; showBack?: boolean; onBack?: () => void; isOffline?: boolean; onPremiumClick?: () => void; isPremium?: boolean }) => (
  <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-green-50 px-6 py-5 flex items-center justify-between">
    <div className="flex items-center gap-3">
      {showBack ? (
        <button onClick={onBack} className="p-2 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 transition shadow-sm">
          <ArrowLeft size={20} />
        </button>
      ) : (
        <div className="bg-[#2E7D32] p-2 rounded-xl shadow-lg shadow-green-200">
          <Leaf className="text-white" size={24} fill="currentColor" />
        </div>
      )}
      <div>
        <h1 className="text-xl font-black text-[#1B5E20] uppercase tracking-tighter truncate max-w-[180px]">{title}</h1>
        {isOffline && <div className="flex items-center gap-1 text-[10px] text-amber-600 font-bold uppercase animate-pulse">
          <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
          Mòd Oflayn
        </div>}
      </div>
    </div>
    {!isPremium && !showBack && (
      <button
        onClick={onPremiumClick}
        className="bg-amber-50 text-amber-600 p-2.5 rounded-2xl flex items-center gap-2 hover:bg-amber-100 transition shadow-sm border border-amber-200 active:scale-90"
      >
        <CreditCard size={18} />
        <span className="text-[10px] font-black uppercase tracking-widest hidden xs:block">Premium</span>
      </button>
    )}
  </header>
);

const TabBar = ({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) => (
  <nav className="sticky bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-gray-100 flex justify-around py-3 px-2 z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
    {[
      { id: 'home', icon: Home, label: 'Akèy' },
      { id: 'diseases', icon: Stethoscope, label: 'Maladi' },
      { id: 'plants', icon: Leaf, label: 'Plant' },
      { id: 'ai', icon: MessageCircle, label: 'AI' },
      { id: 'recipes', icon: Book, label: 'Rèsèt' },
      { id: 'profile', icon: User, label: 'Pwofil' },
    ].map((tab) => (
      <button
        key={tab.id}
        onClick={() => onTabChange(tab.id)}
        className={`flex flex-col items-center gap-1 transition-all duration-300 ${activeTab === tab.id ? 'text-[#2E7D32] scale-110' : 'text-gray-400 hover:text-green-400'
          }`}
      >
        <tab.icon size={22} fill={activeTab === tab.id ? 'currentColor' : 'none'} />
        <span className="text-[10px] font-bold uppercase tracking-tighter">{tab.label}</span>
      </button>
    ))}
  </nav>
);

const PlantDetail = ({ plant, onBack, onSaveAsRecipe }: { plant: Plant; onBack: () => void; onSaveAsRecipe: (plant: Plant) => void }) => (
  <div className="min-h-screen bg-white animate-in slide-in-from-right duration-500">
    <Header title={plant?.nom_kreyol || 'Plant'} showBack onBack={onBack} />
    <div className="relative">
      {plant?.image ? (
        <img src={plant.image} alt={plant.nom_kreyol} className="w-full h-72 object-cover" />
      ) : (
        <div className="w-full h-72 bg-green-50 flex items-center justify-center text-green-200">
          <Leaf size={120} fill="currentColor" />
        </div>
      )}
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white to-transparent"></div>
    </div>
    <div className="p-5 -mt-6 relative z-10 bg-white rounded-t-3xl space-y-6 shadow-sm">
      <section>
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-3xl font-black text-gray-800 tracking-tight">{plant?.nom_kreyol}</h2>
            <p className="text-sm italic text-[#2E7D32] font-semibold">{plant?.nom_scientifique || 'Non syantifik poko disponib'}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onSaveAsRecipe(plant)}
              className="bg-amber-50 text-amber-600 p-3 rounded-2xl shadow-sm hover:bg-amber-100 transition"
              title="Sove nan Liv Rèsèt"
            >
              <Plus size={24} />
            </button>
            <button className="bg-green-50 text-[#2E7D32] p-3 rounded-2xl shadow-sm">
              <Heart size={24} />
            </button>
          </div>
        </div>
        <p className="mt-4 text-gray-600 leading-relaxed text-base">{plant?.description || 'Deskripsyon ap vini kouvè...'}</p>
      </section>

      <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-xl shadow-sm">
        <div className="flex items-center gap-2 text-amber-800 font-bold mb-2">
          <AlertTriangle size={20} />
          <span>Atansyon!</span>
        </div>
        <p className="text-sm text-amber-700 font-medium">
          {plant?.contre_indications?.length > 0
            ? `Pa pou: ${plant.contre_indications.join(', ')}`
            : "Pa gen gwo kontendikasyon espesyal pou plant sa a."}
        </p>
      </div>

      <section>
        <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-3 text-lg">
          <Leaf size={20} className="text-[#2E7D32]" /> Pwopriyete Medikinal
        </h3>
        <div className="flex flex-wrap gap-2">
          {plant?.proprietes?.length > 0 ? (
            plant.proprietes.map(p => (
              <span key={p} className="bg-green-100 text-[#2E7D32] px-4 py-1.5 rounded-full text-sm font-bold border border-green-200">
                {p}
              </span>
            ))
          ) : (
            <span className="text-gray-400 italic text-sm">Poko gen enfòmasyon sou pwopriyete yo.</span>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4">
        <section className="bg-gray-50 p-5 rounded-2xl border border-gray-100 shadow-inner">
          <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
            <Plus size={18} className="text-green-600" /> Preparasyon
          </h3>
          <p className="text-gray-600 leading-relaxed">{plant?.preparation || 'Mande yon granmoun ki konnen kijan pou prepare l.'}</p>
        </section>
        <section className="bg-gray-50 p-5 rounded-2xl border border-gray-100 shadow-inner">
          <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
            <Stethoscope size={18} className="text-green-600" /> Dozaj
          </h3>
          <p className="text-gray-600 leading-relaxed">{plant?.dosage || 'Bwè l ak pridans, pa bwè twòp.'}</p>
        </section>
      </div>
    </div>
  </div>
);

const DiseaseDetail = ({ disease, plants, onBack, onSelectPlant, isOffline }: { disease: Maladie; plants: Plant[]; onBack: () => void; onSelectPlant: (p: Plant) => void; isOffline?: boolean }) => {
  const remedies = plants.filter(p => disease.remedes_ids?.includes(p.id));
  const isGrave = disease.gravite === Gravite.GRAVE;

  return (
    <div className="min-h-screen bg-white animate-in slide-in-from-right duration-500">
      <Header title={disease.nom} showBack onBack={onBack} isOffline={isOffline} />

      {isGrave && (
        <div className="bg-red-600 text-white p-8 animate-pulse shadow-2xl flex flex-col items-center text-center space-y-4">
          <ShieldAlert size={64} className="mb-2" />
          <h3 className="text-3xl font-black uppercase italic tracking-tighter">Sa se yon ijans!</h3>
          <p className="text-xl font-bold leading-tight max-w-xs mx-auto">
            Kouri al lopital imedyatman. Maladi sa a pa ka trete lakay sèlman!
          </p>
          <div className="bg-white text-red-600 px-6 py-3 rounded-full font-black flex items-center gap-2 text-lg shadow-xl cursor-pointer hover:scale-105 transition active:scale-95">
            <PhoneCall size={24} /> RELE 116 (ANBILANS)
          </div>
        </div>
      )}

      <div className="p-5 space-y-8">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div>
            <span className="bg-gray-100 text-gray-600 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">
              {disease.categorie}
            </span>
          </div>
          <span className={`px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest ${isGrave ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
            }`}>
            Nivo: {disease.gravite}
          </span>
        </div>

        <section>
          <h2 className="text-3xl font-black text-gray-800">{disease.nom}</h2>
          <p className="mt-3 text-gray-600 leading-relaxed text-lg">{disease.causes}</p>
        </section>

        <section className="bg-white p-6 rounded-3xl shadow-lg border border-gray-50 space-y-4">
          <h3 className="font-black text-gray-800 text-lg border-l-4 border-green-500 pl-3">Sentòm yo</h3>
          <ul className="grid grid-cols-1 gap-3">
            {disease.symptomes?.map(s => (
              <li key={s} className="flex items-center gap-3 text-gray-700 font-medium">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                {s}
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-green-50 p-6 rounded-3xl border border-green-100">
          <h3 className="font-black text-green-900 mb-2 flex items-center gap-2">
            <ShieldAlert size={20} /> Prevansyon
          </h3>
          <p className="text-green-800 leading-relaxed">{disease.prevention}</p>
        </section>

        {!isGrave && remedies.length > 0 && (
          <section>
            <h3 className="font-black text-gray-800 mb-4 flex items-center gap-2 text-xl">
              <Leaf size={24} className="text-[#2E7D32]" /> Remèd yo konseye
            </h3>
            <div className="grid grid-cols-1 gap-4">
              {remedies.map(plant => (
                <button
                  key={plant.id}
                  onClick={() => onSelectPlant(plant)}
                  className="group flex items-center gap-4 bg-white p-4 rounded-3xl shadow-md border border-gray-50 hover:border-green-400 transition-all hover:-translate-y-1 active:scale-95"
                >
                  <img src={plant.image} alt={plant.nom_kreyol} className="w-20 h-20 rounded-2xl object-cover shadow-sm group-hover:scale-110 transition duration-500" />
                  <div className="text-left flex-1">
                    <h4 className="font-black text-gray-800 text-lg">{plant.nom_kreyol}</h4>
                    <p className="text-xs text-green-600 font-bold uppercase tracking-tight">{plant.proprietes?.slice(0, 2).join(' • ') || 'Plizyè pwopriyete'}</p>
                  </div>
                  <ChevronRight size={24} className="text-gray-300 group-hover:text-green-500 transition" />
                </button>
              ))}
            </div>
          </section>
        )}

        {isGrave && (
          <div className="text-center p-8 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
            <p className="text-gray-400 font-bold italic text-sm">
              Pa sèvi ak remèd fèy pou maladi sa a san konsèy yon doktè kalifye.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Views ---

const HomeView = ({
  onNavigate,
  onScan,
  plants
}: {
  onNavigate: (tab: string) => void;
  onScan: () => void;
  plants: Plant[];
}) => (
  <div className="p-5 pb-10 space-y-8 animate-in fade-in zoom-in duration-500">
    <div className="bg-gradient-to-br from-[#2E7D32] to-[#14532D] p-8 rounded-[2rem] text-white shadow-2xl relative overflow-hidden group">
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-white/20 rounded-full">
            <User size={20} />
          </div>
          <h2 className="text-2xl font-black tracking-tight">Onè, Respè!</h2>
        </div>
        <p className="opacity-80 font-medium">Sante w nan men w ak nan tè a.</p>
        <div className="mt-8 flex gap-5 overflow-x-auto pb-4 scrollbar-hide">
          <button onClick={() => onNavigate('diseases')} className="flex-shrink-0 bg-white/15 p-4 rounded-3xl flex flex-col items-center gap-3 w-28 hover:bg-white/25 transition-all shadow-lg border border-white/10 active:scale-95">
            <Stethoscope size={28} />
            <span className="text-xs font-black uppercase tracking-tighter">Maladi</span>
          </button>
          <button onClick={() => onNavigate('plants')} className="flex-shrink-0 bg-white/15 p-4 rounded-3xl flex flex-col items-center gap-3 w-28 hover:bg-white/25 transition-all shadow-lg border border-white/10 active:scale-95">
            <Leaf size={28} />
            <span className="text-xs font-black uppercase tracking-tighter">Plant</span>
          </button>
          <button onClick={() => onNavigate('payment')} className="flex-shrink-0 bg-[#FFD700] text-green-950 p-4 rounded-3xl flex flex-col items-center gap-3 w-28 hover:scale-105 transition-all shadow-lg border border-white/10 active:scale-95">
            <CreditCard size={28} />
            <span className="text-xs font-black uppercase tracking-tighter">Premium</span>
          </button>
          <button onClick={onScan} className="flex-shrink-0 bg-white/15 p-4 rounded-3xl flex flex-col items-center gap-3 w-28 hover:bg-white/25 transition-all shadow-lg border border-white/10 active:scale-95">
            <Camera size={28} />
            <span className="text-xs font-black uppercase tracking-tighter">Scan Fèy</span>
          </button>
        </div>
      </div>
      <Leaf className="absolute -bottom-10 -right-10 text-white opacity-10 rotate-45 group-hover:scale-125 transition duration-1000" size={200} />
    </div>

    <section>
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-black text-gray-800 text-xl tracking-tight">Plant nan moman an</h3>
        <button onClick={() => onNavigate('plants')} className="text-[#2E7D32] text-sm font-black flex items-center gap-1">
          WÈ TOUT <ChevronRight size={14} />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-5">
        {plants.slice(0, 2).map(plant => (
          <div
            key={plant.id}
            onClick={() => onNavigate(`plant:${plant.id}`)}
            className="group bg-white rounded-[2rem] overflow-hidden shadow-md border border-gray-50 cursor-pointer hover:shadow-xl transition-all duration-300"
          >
            <div className="relative h-36 overflow-hidden">
              <img src={plant.image} alt={plant.nom_kreyol} className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
            </div>
            <div className="p-4">
              <h4 className="font-black text-gray-800 group-hover:text-green-700 transition">{plant.nom_kreyol}</h4>
              <p className="text-[10px] text-gray-400 uppercase font-black mt-1 tracking-widest">{plant.famille}</p>
            </div>
          </div>
        ))}
      </div>
    </section>

    <section className="pb-4">
      <div className="bg-amber-100/50 p-5 rounded-[2rem] border border-amber-200 flex items-center gap-5 shadow-sm">
        <div className="bg-white p-3 rounded-2xl text-amber-600 shadow-sm border border-amber-100">
          <ShieldAlert size={28} />
        </div>
        <div>
          <h4 className="font-black text-amber-900">Konsèy Sekirite</h4>
          <p className="text-xs text-amber-800 font-medium">Pa janm bliye: AI a bay konsèy, men doktè bay lòd. Toujou pran prekosyon!</p>
        </div>
      </div>
    </section>
  </div>
);

const DiseasesView = ({
  searchQuery,
  maladies,
  onSearchChange,
  onSelectDisease
}: {
  searchQuery: string;
  maladies: Maladie[];
  onSearchChange: (q: string) => void;
  onSelectDisease: (m: Maladie) => void;
}) => (
  <div className="p-5 pb-10 space-y-6">
    <div className="relative group">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition" size={20} />
      <input
        type="text"
        placeholder="Chache yon maladi (ex: Grip)..."
        className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-transparent shadow-md focus:border-green-500 focus:ring-0 bg-white text-gray-800 font-medium transition"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>

    <div className="space-y-4">
      {maladies.filter(m => (m.nom || '').toLowerCase().includes(searchQuery.toLowerCase())).map(m => (
        <button
          key={m.id}
          onClick={() => onSelectDisease(m)}
          className="w-full flex items-center justify-between bg-white p-5 rounded-3xl shadow-sm border border-gray-50 hover:border-green-300 hover:shadow-lg transition-all active:scale-[0.98]"
        >
          <div className="text-left">
            <h4 className="font-black text-gray-800 text-lg">{m.nom}</h4>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{m.categorie}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter ${m.gravite === Gravite.GRAVE ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
              }`}>
              {m.gravite}
            </span>
            <ChevronRight size={20} className="text-gray-200" />
          </div>
        </button>
      ))}
    </div>
  </div>
);

const PlantsView = ({
  searchQuery,
  plants,
  profile,
  onSearchChange,
  onSelectPlant,
  onScan,
  onShowPaywall
}: {
  searchQuery: string;
  plants: Plant[];
  profile: UserProfile | null;
  onSearchChange: (q: string) => void;
  onSelectPlant: (p: Plant) => void;
  onScan: () => void;
  onShowPaywall: (r: string) => void;
}) => (
  <div className="p-5 pb-10 space-y-6">
    <div className="flex gap-3">
      <div className="relative flex-1 group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition" size={20} />
        <input
          type="text"
          placeholder="Chache pa non (ex: Asosi)..."
          className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-transparent shadow-md focus:border-green-500 bg-white text-gray-800 font-medium transition"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <button
        onClick={onScan}
        className="bg-[#2E7D32] text-white p-4 rounded-2xl shadow-lg hover:bg-green-700 transition-all active:scale-90"
      >
        <Camera size={24} />
      </button>
    </div>

    <div className="grid grid-cols-2 gap-5">
      {(profile?.is_premium ? plants : plants.slice(0, FREE_LIMITS.VISIBLE_PLANTS)).filter(p => (p.nom_kreyol || '').toLowerCase().includes(searchQuery.toLowerCase())).map(p => (
        <div
          key={p.id}
          onClick={() => onSelectPlant(p)}
          className="group bg-white rounded-3xl overflow-hidden shadow-md border border-gray-50 cursor-pointer hover:shadow-xl transition-all duration-300"
        >
          <div className="relative h-32 overflow-hidden">
            <img src={p.image} alt={p.nom_kreyol} className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
          </div>
          <div className="p-4">
            <h4 className="font-black text-gray-800 group-hover:text-green-700 transition">{p.nom_kreyol}</h4>
            <p className="text-[10px] text-gray-400 uppercase font-black mt-1 line-clamp-1">{p.proprietes?.join(' • ') || p.famille || 'Plant Medisinal'}</p>
          </div>
        </div>
      ))}
      {!profile?.is_premium && plants.length > FREE_LIMITS.VISIBLE_PLANTS && (
        <div
          onClick={() => onShowPaywall(`Gen plis pase ${plants.length - FREE_LIMITS.VISIBLE_PLANTS} lòt plant ki disponib nan vèsyon Premium nan!`)}
          className="bg-green-50 rounded-3xl p-4 flex flex-col items-center justify-center text-center border-2 border-dashed border-green-200 cursor-pointer hover:bg-green-100 transition"
        >
          <ShieldAlert className="text-green-600 mb-2" size={32} />
          <p className="text-xs font-black text-green-800 uppercase">Wè plis plant...</p>
        </div>
      )}
    </div>
  </div>
);

const AIView = ({
  messages,
  input,
  onInputChange,
  onSend,
  isTyping,
  onSaveRecipe
}: {
  messages: { role: 'user' | 'bot', text: string }[];
  input: string;
  onInputChange: (v: string) => void;
  onSend: () => void;
  isTyping: boolean;
  onSaveRecipe: (text: string) => void;
}) => (
  <div className="flex flex-col h-[calc(100vh-160px)] bg-gray-100/50 m-5 rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/50 relative">
    <div className="bg-white/80 backdrop-blur-md p-5 border-b border-gray-100 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-green-700 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-green-200 animate-pulse">
          <MessageCircle size={24} />
        </div>
        <div>
          <h3 className="font-black text-gray-800">Doktè Fèy AI</h3>
          <p className="text-[10px] text-green-600 font-black uppercase tracking-widest">Disponib • Sante Lakay</p>
        </div>
      </div>
      <div className="bg-green-50 text-green-600 p-2 rounded-xl">
        <ShieldAlert size={20} />
      </div>
    </div>

    <div className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-hide">
      {messages.length === 0 && (
        <div className="text-center py-16 px-8 flex flex-col items-center">
          <div className="bg-white p-6 rounded-full shadow-xl mb-6 text-green-100">
            <Leaf size={64} fill="currentColor" />
          </div>
          <h4 className="text-gray-800 font-black text-xl mb-2">Mwen la pou ou!</h4>
          <p className="text-gray-400 text-sm italic font-medium">
            "Bonjou! Pa kache m anyen. Ki maladi k ap bat ou oswa sou ki plant ou vle konnen plis?"
          </p>
        </div>
      )}
      {messages.map((msg, idx) => (
        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
          <div className={`max-w-[85%] p-4 rounded-3xl text-sm font-medium shadow-sm ${msg.role === 'user'
            ? 'bg-[#2E7D32] text-white rounded-tr-none'
            : 'bg-white text-gray-700 border border-gray-100 rounded-tl-none leading-relaxed'
            }`}>
            {msg.text}
            {msg.role === 'bot' && (
              <button
                onClick={() => onSaveRecipe(msg.text)}
                className="mt-3 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-green-600 hover:text-green-800 transition pt-3 border-t border-gray-50 w-full"
              >
                <Plus size={14} /> Sove nan Liv Rèsèt
              </button>
            )}
          </div>
        </div>
      ))}
      {isTyping && (
        <div className="flex justify-start">
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 rounded-tl-none flex gap-1.5">
            <div className="w-2 h-2 bg-green-300 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
            <div className="w-2 h-2 bg-green-700 rounded-full animate-bounce [animation-delay:0.4s]"></div>
          </div>
        </div>
      )}
    </div>

    <div className="p-4 bg-white/80 backdrop-blur-md border-t border-gray-100 flex gap-3">
      <input
        type="text"
        value={input}
        onChange={(e) => onInputChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSend()}
        placeholder="Ekri yon kesyon pou AI a..."
        className="flex-1 bg-gray-100 border-none rounded-2xl px-5 py-3 text-sm font-medium focus:ring-2 focus:ring-green-500 transition"
      />
      <button
        onClick={onSend}
        className="bg-[#2E7D32] text-white p-3 rounded-2xl shadow-lg hover:bg-green-800 transition-all active:scale-90"
      >
        <Send size={22} />
      </button>
    </div>
  </div>
);

const RecipesView = ({
  recipes,
  isLoading,
  onAddRecipe,
  onDeleteRecipe
}: {
  recipes: PersonalRecipe[];
  isLoading: boolean;
  onAddRecipe: () => void;
  onDeleteRecipe: (id: string) => void;
}) => (
  <div className="p-5 pb-10 space-y-6 animate-in fade-in duration-700">
    <div className="flex items-center justify-between mb-4">
      <div>
        <h2 className="text-3xl font-black text-gray-800 tracking-tight">Liv Rèsèt Mwen</h2>
        <p className="text-sm text-green-600 font-bold uppercase tracking-widest mt-1">Konesans pa w sove la</p>
      </div>
      <button
        onClick={onAddRecipe}
        className="bg-[#2E7D32] text-white p-3 rounded-2xl shadow-lg hover:bg-green-800 transition-all active:scale-95"
      >
        <Plus size={24} />
      </button>
    </div>

    {isLoading ? (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="animate-spin text-green-600 mb-4" size={48} />
        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">M ap chaje rèsèt ou yo...</p>
      </div>
    ) : recipes.length === 0 ? (
      <div className="bg-white rounded-[2.5rem] p-12 text-center border-2 border-dashed border-gray-200">
        <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Leaf size={40} className="text-gray-300" />
        </div>
        <h4 className="text-xl font-black text-gray-800 mb-2">Liv ou a vid toujou!</h4>
        <p className="text-gray-500 font-medium mb-8 leading-relaxed">
          Ou pa gen okenn rèsèt pèsonèl ki anrejistre. Kòmanse ajoute konesans ou yo la!
        </p>
        <button
          onClick={onAddRecipe}
          className="bg-[#2E7D32] text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg hover:bg-green-800 transition-all active:scale-95"
        >
          Ajoute premye rèsèt la
        </button>
      </div>
    ) : (
      <div className="grid grid-cols-1 gap-4">
        {recipes.map((recipe) => (
          <div key={recipe.id} className="bg-white p-6 rounded-[2rem] shadow-md border border-gray-50 group hover:shadow-xl transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <h4 className="text-xl font-black text-gray-800 group-hover:text-green-700 transition">{recipe.titre}</h4>
              <button
                onClick={() => onDeleteRecipe(recipe.id)}
                className="text-gray-300 hover:text-red-500 transition p-2"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {recipe.ingredients.map((ing, idx) => (
                <span key={idx} className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                  {ing}
                </span>
              ))}
            </div>
            <p className="text-sm text-gray-600 font-medium leading-relaxed line-clamp-3">
              {recipe.preparasyon}
            </p>
            {recipe.notes && (
              <div className="mt-4 pt-4 border-t border-gray-50">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1 italic">Nòt pèsonèl:</p>
                <p className="text-xs text-gray-500 font-medium italic">"{recipe.notes}"</p>
              </div>
            )}
          </div>
        ))}
      </div>
    )}
  </div>
);

const AddRecipeModal = ({ onClose, onSave }: { onClose: () => void; onSave: (recipe: any) => void }) => {
  const [titre, setTitre] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [preparasyon, setPreparasyon] = useState('');
  const [notes, setNotes] = useState('');

  const handleSave = () => {
    if (!titre || !ingredients || !preparasyon) {
      alert('Tanpri ranpli tout chan obligatwa yo (Tit, Engredyan, Preparasyon)');
      return;
    }
    onSave({
      titre,
      ingredients: ingredients.split(',').map(s => s.trim()).filter(s => s !== ''),
      preparasyon,
      notes
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="bg-gradient-to-br from-[#2E7D32] to-[#1B5E20] p-6 text-white text-center">
          <Book className="mx-auto mb-2 text-[#FFD700]" size={32} />
          <h3 className="text-xl font-black uppercase tracking-widest">Ajoute yon Nouvo Rèsèt</h3>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Tit Rèsèt la *</label>
            <input
              type="text"
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
              placeholder="Ex: Te Asosi ak Sitwon"
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 text-sm font-bold focus:border-green-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Engredyan (separe ak vigul) *</label>
            <textarea
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              placeholder="Ex: Fèy asosi, 2 sitwon, dlo"
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 text-sm font-bold focus:border-green-500 outline-none transition-all h-20 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Kijan pou w prepare l *</label>
            <textarea
              value={preparasyon}
              onChange={(e) => setPreparasyon(e.target.value)}
              placeholder="Eksplike etap yo..."
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 text-sm font-bold focus:border-green-500 outline-none transition-all h-32 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Nòt pèsonèl (Opsyonèl)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Nenpòt lòt enfòmasyon..."
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 text-sm font-bold focus:border-green-500 outline-none transition-all h-20 resize-none"
            />
          </div>
        </div>

        <div className="p-6 bg-gray-50 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-gray-400 hover:text-gray-600 transition"
          >
            Anile
          </button>
          <button
            onClick={handleSave}
            className="flex-1 bg-[#2E7D32] text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg hover:bg-green-800 transition active:scale-95"
          >
            Sove l
          </button>
        </div>
      </div>
    </div>
  );
};

const PaymentView = ({ profile }: { profile: UserProfile | null }) => {
  const [copied, setCopied] = useState(false);
  const moncashNumber = '50937944651';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(moncashNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isPremium = profile?.is_premium;

  return (
    <div className="p-5 pb-10 space-y-6 animate-in fade-in duration-700">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-[#2E7D32] via-green-700 to-[#14532D] p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-white/20 p-4 rounded-3xl backdrop-blur-sm">
              <CreditCard size={48} className="text-[#FFD700]" />
            </div>
          </div>
          <h2 className="text-3xl font-black text-center mb-2 tracking-tight">Abònman Premium</h2>
          <p className="text-center text-white/80 font-medium">Aksè konplè ak tout fonksyon yo</p>
        </div>
        <Leaf className="absolute -bottom-10 -right-10 text-white opacity-10 rotate-45" size={200} />
      </div>

      {/* Premium Status or Pricing Card */}
      {isPremium ? (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-[2rem] p-8 shadow-xl border-2 border-green-200 relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="bg-green-600 text-white px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest shadow-lg">
                Kont Aktif
              </div>
              <CheckCircle2 size={32} className="text-green-600" />
            </div>

            <div className="space-y-2 mb-8">
              <h3 className="text-2xl font-black text-gray-800">Ou se yon Manm Premium!</h3>
              <p className="text-gray-600 font-medium">Mèsi de fason w ap sipòte konesans lakay la. Ou gen aksè ak tout bagay nèt.</p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 border border-white">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Benefis ou yo:</p>
              <div className="grid grid-cols-1 gap-3">
                {[
                  'Mesaj AI san limit',
                  'Scan plant san limit',
                  'Tout lis plant medisinal yo',
                  'Sipò priyorite',
                ].map((b, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm font-bold text-gray-700">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    {b}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <Leaf className="absolute -bottom-10 -right-10 text-green-200 opacity-20 rotate-12" size={150} />
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] p-8 shadow-xl border-2 border-green-100">
          <div className="text-center mb-6">
            <div className="inline-block bg-green-50 px-6 py-2 rounded-full mb-4">
              <span className="text-xs font-black text-green-700 uppercase tracking-widest">Pri Espesyal</span>
            </div>
            <div className="flex items-baseline justify-center gap-2">
              <span className="text-6xl font-black text-[#2E7D32]">500</span>
              <div className="text-left">
                <div className="text-xl font-black text-gray-600">Gourdes</div>
                <div className="text-sm text-gray-400 font-bold">pa mwa</div>
              </div>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            {[
              'Aksè ilimite ak Doktè Fèy AI',
              'Tout plant medisinal yo',
              'Konsèy pèsonalize',
              'Idantifikasyon plant pa foto',
              'Sipò 24/7',
            ].map((benefit, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="bg-green-100 p-1.5 rounded-full">
                  <CheckCircle2 size={16} className="text-[#2E7D32]" />
                </div>
                <span className="text-gray-700 font-medium">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment Instructions (Only for non-premium) */}
      {!isPremium && (
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-[2rem] p-6 border-2 border-amber-200 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-amber-500 p-2.5 rounded-2xl text-white">
              <PhoneCall size={24} />
            </div>
            <h3 className="text-xl font-black text-amber-900">Kijan pou Peye</h3>
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="text-sm font-bold text-gray-600 mb-2">Etap 1: Voye Lajan</p>
              <p className="text-gray-700 font-medium mb-3">Itilize MonCash pou voye 500 gourdes nan nimewo sa a:</p>

              <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-2xl p-4 flex items-center justify-between shadow-lg">
                <div className="text-white">
                  <p className="text-xs font-bold opacity-80 mb-1">Nimewo MonCash</p>
                  <p className="text-2xl font-black tracking-wider">{moncashNumber}</p>
                </div>
                <button
                  onClick={copyToClipboard}
                  className="bg-white/20 hover:bg-white/30 p-3 rounded-xl transition-all active:scale-90"
                >
                  {copied ? (
                    <CheckCircle2 size={24} className="text-[#FFD700]" />
                  ) : (
                    <Copy size={24} className="text-white" />
                  )}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="text-sm font-bold text-gray-600 mb-2">Etap 2: Konfime Peman</p>
              <p className="text-gray-700 font-medium">Apre w fin peye, kontakte nou ak:</p>
              <ul className="mt-2 space-y-1 text-sm text-gray-600 font-medium">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                  Non ou
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                  Nimewo referans MonCash
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                  Nimewo telefòn ou
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="text-sm font-bold text-gray-600 mb-2">Etap 3: Aktivasyon</p>
              <p className="text-gray-700 font-medium">Nou pral aktive kont ou nan mwens pase 24 èdtan!</p>
            </div>
          </div>
        </div>
      )}

      {/* Contact Info */}
      <div className="bg-white rounded-[2rem] p-6 shadow-lg border border-gray-100">
        <h4 className="font-black text-gray-800 mb-3 flex items-center gap-2">
          <MessageCircle size={20} className="text-[#2E7D32]" />
          Kontakte Nou
        </h4>
        <p className="text-gray-600 font-medium mb-3">Voye yon mesaj ak enfòmasyon peman ou yo:</p>
        <div className="bg-green-50 rounded-xl p-4 border border-green-100">
          <p className="text-[#2E7D32] font-black text-lg">{moncashNumber}</p>
          <p className="text-xs text-green-700 font-bold mt-1">WhatsApp / SMS / Apèl</p>
        </div>
      </div>

      {/* Security Notice */}
      <div className="bg-gray-50 rounded-[2rem] p-6 border border-gray-200">
        <div className="flex items-start gap-3">
          <ShieldAlert className="text-gray-400 flex-shrink-0" size={24} />
          <div>
            <h5 className="font-black text-gray-700 mb-1">Sekirite Garanti</h5>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              Tout peman yo sekirize. Nou pa janm pataje enfòmasyon pèsonèl ou ak lòt moun.
              Abònman ou ka anile nenpòt lè.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
const ProfileView = ({
  onLogout,
  profile,
  session,
  loadProfile,
  setIsAdminView,
  onNavigate
}: {
  onLogout: () => void;
  profile: UserProfile | null;
  session: Session | null;
  loadProfile: (userId: string, email: string) => void;
  setIsAdminView: (v: boolean) => void;
  onNavigate: (tab: string) => void;
}) => {
  if (!profile) {
    return (
      <div className="p-5 pb-10 flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <Loader2 className="animate-spin text-green-600" size={48} />
        <div className="text-center">
          <h3 className="text-xl font-black text-gray-800 mb-2">M ap chaje pwofil ou...</h3>
          <p className="text-sm text-gray-500">Si sa pran twòp tan, klike bouton anba a.</p>
        </div>
        <button
          onClick={() => session?.user && loadProfile(session.user.id, session.user.email!)}
          className="bg-green-600 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest hover:bg-green-700 transition"
        >
          Rafrechi
        </button>
      </div>
    );
  }

  return (
    <div className="p-5 pb-10 space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col items-center gap-4 py-8 relative">
        <div className="w-32 h-32 bg-white rounded-[2.5rem] shadow-2xl flex items-center justify-center text-gray-200 relative border-4 border-green-50 hover:scale-105 transition-all duration-500 group overflow-hidden">
          <User size={64} className="group-hover:text-green-500 transition" />
          <button className="absolute bottom-0 right-0 bg-[#2E7D32] text-white p-2.5 rounded-2xl border-4 border-white shadow-lg active:scale-90">
            <Plus size={20} />
          </button>
        </div>
        <div className="text-center">
          <h3 className="text-2xl font-black text-gray-800 tracking-tight">
            {profile.email ? profile.email.split('@')[0] : 'Itilizatè Lakay'}
          </h3>
          <p className="text-sm text-green-600 font-black uppercase tracking-widest mt-1">
            {profile.is_admin ? 'Administratè' : 'Gadyen Konesans'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 px-2">
        <button className="flex items-center justify-between p-5 bg-white rounded-3xl shadow-sm border border-gray-50 hover:border-green-300 transition-all hover:translate-x-1">
          <div className="flex items-center gap-4">
            <div className="bg-red-50 p-2.5 rounded-2xl text-red-500">
              <Heart size={22} fill="currentColor" />
            </div>
            <span className="font-black text-gray-700">Favori m yo</span>
          </div>
          <ChevronRight size={20} className="text-gray-200" />
        </button>

        <button
          onClick={() => onNavigate('payment')}
          className="flex items-center justify-between p-5 bg-white rounded-3xl shadow-sm border border-gray-50 hover:border-green-300 transition-all hover:translate-x-1"
        >
          <div className="flex items-center gap-4">
            <div className="bg-amber-50 p-2.5 rounded-2xl text-amber-500">
              <CreditCard size={22} />
            </div>
            <span className="font-black text-gray-700">Abònman Premium</span>
          </div>
          <ChevronRight size={20} className="text-gray-200" />
        </button>

        {profile.is_admin && (
          <button
            onClick={() => setIsAdminView(true)}
            className="w-full mb-2 flex items-center justify-center gap-3 p-5 bg-gray-800 text-white rounded-3xl shadow-lg hover:bg-black transition-all active:scale-95"
          >
            <Lock size={20} />
            <span className="font-black uppercase tracking-widest text-sm">Pannèl Administratè</span>
          </button>
        )}

        <button
          onClick={onLogout}
          className="flex items-center justify-between p-5 bg-red-50 rounded-3xl shadow-sm border border-red-100 hover:bg-red-100 transition-all hover:translate-x-1"
        >
          <div className="flex items-center gap-4">
            <div className="bg-white p-2.5 rounded-2xl text-red-500 shadow-sm">
              <LogIn size={22} className="rotate-180" />
            </div>
            <span className="font-black text-red-700">Dekonekte m</span>
          </div>
          <ArrowLeft size={20} className="text-red-300" />
        </button>
      </div>

      <div className="p-8 bg-gradient-to-br from-gray-50 to-white rounded-[2.5rem] border border-gray-100 shadow-inner text-center">
        <ShieldAlert className="mx-auto text-gray-200 mb-4" size={48} />
        <p className="text-xs text-gray-400 font-bold leading-relaxed px-4 italic">
          <strong>Avi Legal:</strong> Aplikasyon sa a se pou enfòmasyon sèlman. Medsin tradisyonèl se yon kilti, men sante se yon syans. Toujou konsilte yon doktè pou ka grav.
        </p>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [session, setSession] = React.useState<Session | null>(null);
  const [activeTab, setActiveTab] = useState('home');
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
  const [selectedDisease, setSelectedDisease] = useState<Maladie | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Vision state
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showPaywall, setShowPaywall] = useState<{ show: boolean, reason?: string }>({ show: false });
  const [isAdminView, setIsAdminView] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // Data state
  const [plants, setPlants] = useState<Plant[]>([]);
  const [maladies, setMaladies] = useState<Maladie[]>([]);
  const [personalRecipes, setPersonalRecipes] = useState<PersonalRecipe[]>([]);
  const [isRecipesLoading, setIsRecipesLoading] = useState(false);
  const [showAddRecipeModal, setShowAddRecipeModal] = useState(false);

  React.useEffect(() => {
    loadGlobalData();
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        loadProfile(session.user.id, session.user.email!);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        loadProfile(session.user.id, session.user.email!);
      } else {
        setProfile(null);
        setPersonalRecipes([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string, email: string) => {
    try {
      console.log('Chaje pwofil pou:', email);
      let p = await profileService.getProfile(userId);
      if (!p) {
        console.log('Pwofil pa jwenn, n ap kreye yonn...');
        p = await profileService.createProfile(userId, email);
      }
      console.log('Pwofil chaje ak siksè:', p);
      setProfile(p);
      if (userId) loadPersonalRecipes(userId);
    } catch (err) {
      console.error('Erè nan chajman pwofil:', err);
    }
  };

  const loadPersonalRecipes = async (userId: string) => {
    setIsRecipesLoading(true);
    try {
      const data = await recipeService.getRecipes(userId);
      setPersonalRecipes(data);
    } catch (err) {
      console.error('Erè nan chajman rèsèt:', err);
    } finally {
      setIsRecipesLoading(false);
    }
  };

  const handleAddRecipe = async (recipe: Omit<PersonalRecipe, 'id' | 'user_id' | 'created_at'>) => {
    if (!session?.user) return;
    try {
      await recipeService.addRecipe({
        ...recipe,
        user_id: session.user.id
      });
      loadPersonalRecipes(session.user.id);
      setShowAddRecipeModal(false);
    } catch (err) {
      console.error('Erè nan ajoute rèsèt:', err);
      alert('Erè nan sove rèsèt la. Tanpri eseye ankò.');
    }
  };

  const handleDeleteRecipe = async (id: string) => {
    if (!confirm('Eskè ou vle detwi rèsèt sa a nèt?')) return;
    try {
      await recipeService.deleteRecipe(id);
      if (session?.user) loadPersonalRecipes(session.user.id);
    } catch (err) {
      console.error('Erè nan detwi rèsèt:', err);
    }
  };

  const saveAiResponseAsRecipe = async (text: string) => {
    if (!session?.user) return;
    const lines = text.split('\n').filter(l => l.trim() !== '');
    const title = lines[0]?.substring(0, 50) || 'Rèsèt fèt pa AI';
    await handleAddRecipe({
      titre: title,
      ingredients: ['AI Suggestion'],
      preparasyon: text,
      notes: 'Sove soti nan chat AI'
    });
    alert('Rèsèt la sove ak siksè!');
  };

  const savePlantAsRecipe = async (plant: Plant) => {
    if (!session?.user) return;
    await handleAddRecipe({
      titre: `Remèd ak ${plant.nom_kreyol}`,
      ingredients: plant.proprietes,
      preparasyon: plant.description,
      notes: `Sove soti nan detay plant: ${plant.nom_scientifique}`
    });
    alert(`${plant.nom_kreyol} sove nan liv rèsèt ou!`);
  };

  const loadGlobalData = async () => {
    try {
      const [pl, m] = await Promise.all([
        dataService.getPlants(),
        dataService.getMaladies()
      ]);
      setPlants(pl);
      setMaladies(m);
      setIsOffline(false);
      offlineService.saveData(pl, m);
    } catch (err) {
      console.error('Error loading data, switching to offline mode:', err);
      const cached = offlineService.loadData();
      if (cached.plants.length > 0) {
        setPlants(cached.plants);
        setMaladies(cached.maladies);
        setIsOffline(true);
      }
    }
  };

  if (!session) {
    return <Auth onAuthSuccess={() => { }} />;
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    if (profile && !profile.is_premium && (profile.ai_usage_count || 0) >= FREE_LIMITS.AI_MESSAGES) {
      setShowPaywall({ show: true, reason: 'Ou fini kantite mesaj gratis ou yo pou jodi a.' });
      return;
    }

    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsTyping(true);

    try {
      // Create a context summary from the plant list
      const plantContext = plants.map(p => `- ${p.nom_kreyol}: ${(p.proprietes || []).join(', ')}`).join('\n');
      const response = await getAIAdvice(userMsg, plantContext);
      setChatMessages(prev => [...prev, { role: 'bot', text: response }]);
    } catch (error) {
      setChatMessages(prev => [...prev, { role: 'bot', text: "Padon, mwen gen yon ti pwoblèm kounye a." }]);
    } finally {
      setIsTyping(false);
    }

    if (session?.user) {
      await profileService.updateUsage(session.user.id, 'ai_usage_count');
      loadProfile(session.user.id, session.user.email!);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (profile && !profile.is_premium && (profile.plant_scan_count || 0) >= FREE_LIMITS.PLANT_SCANS) {
      setShowPaywall({ show: true, reason: 'Ou fini limit scan gratis ou yo. Pran Premium pou scan tout sa w vle!' });
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      setCapturedImage(base64);
      setIsScanning(true);
      setScanResult(null);

      const base64Clean = base64.split(',')[1];
      const result = await identifyPlantFromImage(base64Clean, file.type);
      setScanResult(result);
      setIsScanning(false);

      if (session?.user) {
        await profileService.updateUsage(session.user.id, 'plant_scan_count');
        loadProfile(session.user.id, session.user.email!);
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerCamera = () => {
    fileInputRef.current?.click();
  };





  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-[#F0FDF4] md:shadow-[0_0_100px_rgba(0,0,0,0.1)] relative overflow-x-hidden flex flex-col">
      {isAdminView && profile?.is_admin ? (
        <Admin onBack={() => { setIsAdminView(false); loadGlobalData(); }} />
      ) : (
        <>
          {showPaywall.show && (
            <Paywall
              reason={showPaywall.reason}
              onClose={() => setShowPaywall({ show: false })}
              onUpgrade={() => {
                setShowPaywall({ show: false });
                setActiveTab('payment');
              }}
            />
          )}

          {showAddRecipeModal && (
            <AddRecipeModal
              onClose={() => setShowAddRecipeModal(false)}
              onSave={handleAddRecipe}
            />
          )}
          {/* Scan Modal */}
          {(capturedImage || isScanning) && (
            <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col p-5 animate-in fade-in duration-500">
              <div className="flex justify-end mb-6">
                <button onClick={() => { setCapturedImage(null); setScanResult(null); }} className="text-white p-3 bg-white/10 rounded-full hover:bg-white/20 transition">
                  <X size={28} />
                </button>
              </div>

              <div className="flex-1 flex flex-col items-center justify-center space-y-8">
                <div className="w-full max-h-[45vh] rounded-[2rem] overflow-hidden border-4 border-green-500 shadow-2xl shadow-green-500/30 relative">
                  <img src={capturedImage!} alt="Scan" className="w-full h-full object-cover" />
                  {isScanning && (
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white">
                      <div className="relative">
                        <Loader2 size={64} className="animate-spin text-green-400" />
                        <Leaf size={24} className="absolute inset-0 m-auto text-white animate-pulse" />
                      </div>
                      <p className="font-black mt-4 uppercase tracking-widest text-sm">M ap analize fèy la...</p>
                    </div>
                  )}
                </div>

                <div className="w-full bg-white rounded-[2.5rem] p-8 overflow-y-auto max-h-[40vh] shadow-2xl animate-in slide-in-from-bottom duration-500">
                  {isScanning ? (
                    <div className="space-y-4">
                      <div className="h-8 bg-gray-100 rounded-full animate-pulse w-3/4"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-50 rounded-full animate-pulse w-full"></div>
                        <div className="h-4 bg-gray-50 rounded-full animate-pulse w-full"></div>
                        <div className="h-4 bg-gray-50 rounded-full animate-pulse w-2/3"></div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 text-[#2E7D32]">
                        <div className="bg-green-50 p-2 rounded-xl">
                          <Leaf size={28} />
                        </div>
                        <h3 className="text-2xl font-black uppercase tracking-tighter">Rezilta Analiz</h3>
                      </div>
                      <div className="prose prose-green prose-sm text-gray-700 font-medium whitespace-pre-wrap leading-relaxed">
                        {scanResult}
                      </div>
                      <button
                        onClick={() => { setCapturedImage(null); setScanResult(null); }}
                        className="w-full bg-[#2E7D32] text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all hover:bg-green-800"
                      >
                        Mwen konprann
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {selectedPlant ? (
            <PlantDetail
              plant={selectedPlant}
              onBack={() => setSelectedPlant(null)}
              onSaveAsRecipe={savePlantAsRecipe}
            />
          ) : selectedDisease ? (
            <DiseaseDetail
              disease={selectedDisease}
              plants={plants}
              isOffline={isOffline}
              onBack={() => setSelectedDisease(null)}
              onSelectPlant={(p) => { setSelectedDisease(null); setSelectedPlant(p); }}
            />
          ) : (
            <div className="flex flex-col flex-1">
              <Header
                isOffline={isOffline}
                isPremium={profile?.is_premium}
                onPremiumClick={() => setActiveTab('payment')}
                title={
                  activeTab === 'home' ? 'Remèd Lakay' :
                    activeTab === 'diseases' ? 'Lis Maladi' :
                      activeTab === 'plants' ? 'Plant Medisinal' :
                        activeTab === 'ai' ? 'Doktè Fèy AI' :
                          activeTab === 'recipes' ? 'Liv Rèsèt' :
                            activeTab === 'payment' ? 'Abònman' : 'Pwofil Mwen'
                }
              />

              <main className="flex-1 overflow-y-auto">
                {activeTab === 'home' && <HomeView plants={plants} onNavigate={(tab) => {
                  if (tab.startsWith('plant:')) {
                    const idStr = tab.split(':')[1];
                    const p = plants.find(pl => String(pl.id) === idStr);
                    if (p) setSelectedPlant(p);
                  } else {
                    setActiveTab(tab);
                  }
                }} onScan={triggerCamera} />}
                {activeTab === 'diseases' && <DiseasesView maladies={maladies} searchQuery={searchQuery} onSearchChange={setSearchQuery} onSelectDisease={setSelectedDisease} />}
                {activeTab === 'plants' && <PlantsView profile={profile} plants={plants} searchQuery={searchQuery} onSearchChange={setSearchQuery} onSelectPlant={setSelectedPlant} onScan={triggerCamera} onShowPaywall={(r) => setShowPaywall({ show: true, reason: r })} />}
                {activeTab === 'ai' && (
                  <AIView
                    messages={chatMessages}
                    input={chatInput}
                    onInputChange={setChatInput}
                    onSend={handleSendMessage}
                    isTyping={isTyping}
                    onSaveRecipe={saveAiResponseAsRecipe}
                  />
                )}
                {activeTab === 'recipes' && (
                  <RecipesView
                    recipes={personalRecipes}
                    isLoading={isRecipesLoading}
                    onAddRecipe={() => setShowAddRecipeModal(true)}
                    onDeleteRecipe={handleDeleteRecipe}
                  />
                )}
                {activeTab === 'payment' && <PaymentView profile={profile} />}
                {activeTab === 'profile' && (
                  <ProfileView
                    onLogout={handleLogout}
                    profile={profile}
                    session={session}
                    loadProfile={loadProfile}
                    setIsAdminView={setIsAdminView}
                    onNavigate={setActiveTab}
                  />
                )}
              </main>

              <TabBar activeTab={activeTab} onTabChange={(tab) => {
                setActiveTab(tab);
                setSearchQuery('');
              }} />

              <input
                type="file"
                accept="image/*"
                capture="environment"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
            </div >
          )}
        </>
      )}
    </div>
  );
}
