'use client';

import { useCollectionStore } from '@/lib/store';
import { getCardMarketPrice } from '@/lib/pokemon-api';
import { useEffect, useState } from 'react';

export default function Dashboard() {
    const { collection, getTotalValue, removeFromCollection } = useCollectionStore();
    const [mounted, setMounted] = useState(false);

    // Prevent hydration mismatch for localStorage
    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    const totalValue = getTotalValue();

    if (collection.length === 0) {
        return (
            <div className="text-center py-16 bg-gray-900/50 rounded-3xl border border-gray-800 backdrop-blur-sm">
                <div className="text-6xl mb-4 opacity-50">📭</div>
                <h2 className="text-2xl font-bold text-gray-300 mb-2">Your Vault is Empty</h2>
                <p className="text-gray-400">Start scanning cards to build your portfolio.</p>
            </div>
        );
    }

    return (
        <div className="space-y-12">
            {/* Portfolio Summary Card */}
            <div className="relative overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-3xl border border-gray-700 shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-poke-blue/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10">
                    <h2 className="text-gray-400 text-sm font-mono uppercase tracking-widest mb-2">Total Portfolio Value</h2>
                    <div className="flex items-baseline gap-2">
                        <span className="text-6xl font-bold text-white tracking-tighter drop-shadow-lg">
                            ${totalValue.toFixed(2)}
                        </span>
                        <span className="text-green-400 font-mono text-sm">USD</span>
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-gray-400 text-sm">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        {collection.length} cards collected
                    </div>
                </div>
            </div>

            {/* Collection Grid */}
            <div>
                <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                    <span className="text-poke-red">●</span> My Collection
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {collection.map((card) => {
                        const price = getCardMarketPrice(card);
                        return (
                            <div key={card.id} className="group relative perspective-1000">
                                <div className="relative bg-gray-800 rounded-xl overflow-hidden transition-all duration-300 transform group-hover:-translate-y-2 group-hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] border border-gray-700 hover:border-poke-red">

                                    {/* Holographic Overlay */}
                                    <div className="absolute inset-0 opacity-0 group-hover:opacity-30 bg-gradient-to-tr from-transparent via-white to-transparent z-10 pointer-events-none transition-opacity duration-500" style={{ backgroundSize: '200% 200%' }} />

                                    <div className="relative aspect-[2.5/3.5] bg-gray-900 p-4">
                                        <img
                                            src={card.images.small}
                                            alt={card.name}
                                            className="w-full h-full object-contain drop-shadow-xl"
                                        />
                                        {/* Remove Button Overlay */}
                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                                            <button
                                                onClick={() => removeFromCollection(card.id)}
                                                className="bg-red-600 text-white px-6 py-2 rounded-full font-bold hover:bg-red-700 transform translate-y-4 group-hover:translate-y-0 transition-all shadow-lg"
                                            >
                                                REMOVE
                                            </button>
                                        </div>
                                    </div>

                                    <div className="p-5 bg-gradient-to-b from-gray-800 to-gray-900">
                                        <h3 className="font-bold text-lg text-white truncate mb-1">{card.name}</h3>
                                        <div className="flex justify-between items-end">
                                            <div className="flex flex-col">
                                                <span className="text-xs text-gray-500 font-mono">MARKET</span>
                                                <span className="text-poke-yellow font-mono font-bold text-2xl drop-shadow-sm">
                                                    ${price?.toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
