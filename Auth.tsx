import React, { useState } from 'react';
import { supabase } from './services/supabase';
import {
    Lock,
    Mail,
    UserPlus,
    LogIn,
    Loader2,
    AlertCircle,
    Leaf,
    ArrowRight
} from 'lucide-react';

export const Auth = ({ onAuthSuccess }: { onAuthSuccess: () => void }) => {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isSignUp) {
                const { error: signUpError } = await supabase.auth.signUp({
                    email,
                    password,
                });
                if (signUpError) throw signUpError;
                alert('Tcheke imel ou pou nou konfime kont ou!');
            } else {
                const { error: signInError } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (signInError) throw signInError;
                onAuthSuccess();
            }
        } catch (err: any) {
            setError(err.message || 'Gen yon pwoblèm ki rive.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F0FDF4] flex flex-col items-center justify-center p-6 animate-in fade-in duration-700">
            {/* Logo/Icon */}
            <div className="mb-8 flex flex-col items-center">
                <div className="w-20 h-20 bg-green-700 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-green-200 mb-4 animate-bounce">
                    <Leaf size={40} />
                </div>
                <h1 className="text-3xl font-black text-gray-800 tracking-tight">Remèd Lakay</h1>
                <p className="text-gray-500 font-medium">Sante w nan men w, kote w pase.</p>
            </div>

            {/* Auth Card */}
            <div className="w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl border border-gray-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full -mr-16 -mt-16 opacity-50"></div>

                <h2 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-2">
                    {isSignUp ? <UserPlus className="text-green-600" /> : <LogIn className="text-green-600" />}
                    {isSignUp ? 'Kreye yon Kont' : 'Konekte w'}
                </h2>

                <form onSubmit={handleAuth} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Imel</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-green-500 transition" size={18} />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="eg: user@lakay.com"
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-green-500 transition shadow-inner"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Motdephas</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-green-500 transition" size={18} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-green-500 transition shadow-inner"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center gap-2 text-xs font-bold animate-in slide-in-from-top-2">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#2E7D32] text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-green-100 active:scale-95 transition-all hover:bg-green-800 flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin" size={20} />
                        ) : (
                            <>
                                {isSignUp ? 'Mwen Enskri' : 'Mwen Konekte'}
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                    <p className="text-sm text-gray-500 font-medium">
                        {isSignUp ? 'Ou gen yon kont deja?' : 'Ou poko gen yon kont?'}
                    </p>
                    <button
                        onClick={() => setIsSignUp(!isSignUp)}
                        className="mt-2 text-[#2E7D32] font-black uppercase tracking-tighter text-sm hover:underline"
                    >
                        {isSignUp ? 'Konekte Isit la' : 'Enskri Isit la'}
                    </button>
                </div>
            </div>

            <p className="mt-8 text-[10px] text-gray-400 font-black uppercase tracking-[0.2em]">Remèd Lakay © 2024</p>
        </div>
    );
};
