import React from 'react';
import { CreditCard, CheckCircle2, ShieldAlert, X, Leaf } from 'lucide-react';

interface PaywallProps {
    onClose: () => void;
    onUpgrade: () => void;
    reason?: string;
}

export const Paywall: React.FC<PaywallProps> = ({ onClose, onUpgrade, reason }) => {
    return (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-300">
            <div className="w-full max-w-sm bg-white rounded-[2.5rem] overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-300">
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-400 transition"
                >
                    <X size={20} />
                </button>

                <div className="bg-gradient-to-br from-[#2E7D32] to-[#14532D] p-10 text-center relative overflow-hidden">
                    <div className="relative z-10 flex flex-col items-center">
                        <div className="w-20 h-20 bg-white/20 rounded-3xl backdrop-blur-md flex items-center justify-center mb-4 text-[#FFD700]">
                            <CreditCard size={40} />
                        </div>
                        <h2 className="text-2xl font-black text-white">Upgrade Premium</h2>
                        {reason && <p className="text-white/80 text-sm mt-2 font-medium">{reason}</p>}
                    </div>
                    <Leaf className="absolute -bottom-10 -right-10 text-white opacity-10 rotate-45" size={150} />
                </div>

                <div className="p-8 space-y-6">
                    <div className="space-y-3">
                        {[
                            'Aksè ilimite ak Doktè Fèy AI',
                            'Tout plant medisinal yo',
                            'Personalize konsèy pou ou',
                            'Idantifikasyon plant pa foto'
                        ].map((item, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                                <div className="bg-green-100 p-1 rounded-full">
                                    <CheckCircle2 size={16} className="text-[#2E7D32]" />
                                </div>
                                <span className="text-sm text-gray-700 font-bold">{item}</span>
                            </div>
                        ))}
                    </div>

                    <div className="pt-2">
                        <button
                            onClick={onUpgrade}
                            className="w-full bg-[#2E7D32] text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-green-100 active:scale-95 transition-all hover:bg-green-800"
                        >
                            Pran Abònman (500 GDES)
                        </button>
                        <p className="text-[10px] text-gray-400 text-center mt-4 font-black uppercase tracking-widest">
                            Sante w se pi gwo richès ou
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
