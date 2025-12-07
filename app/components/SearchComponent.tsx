'use client';

import { useState, useEffect, useRef } from 'react';
import { searchCards, filterValuableCards, PokemonCard, getCardMarketPrice, getAllPokemonNames } from '@/lib/pokemon-api';
import { useCollectionStore } from '@/lib/store';

export default function SearchComponent() {
    const [query, setQuery] = useState('');
    const [allNames, setAllNames] = useState<string[]>([]);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [results, setResults] = useState<PokemonCard[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [searchTime, setSearchTime] = useState(0);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const { addToCollection, removeFromCollection, isInCollection } = useCollectionStore();

    useEffect(() => {
        // Prefetch all pokemon names on mount
        getAllPokemonNames().then(names => setAllNames(names));

        // Close suggestions when clicking outside
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    useEffect(() => {
        if (query.length >= 2 && allNames.length > 0) {
            // Local filtering - INSTANT
            const filtered = allNames
                .filter(name => name.toLowerCase().includes(query.toLowerCase()))
                .slice(0, 10); // Limit to 10 suggestions
            setSuggestions(filtered);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    }, [query, allNames]);

    // Timer effect
    useEffect(() => {
        if (loading) {
            setSearchTime(0);
            timerRef.current = setInterval(() => {
                setSearchTime(prev => prev + 1);
            }, 1000); // Update every second
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [loading]);

    const handleSearch = async (e?: React.FormEvent, searchQuery?: string) => {
        if (e) e.preventDefault();
        const q = searchQuery || query;
        if (!q.trim()) return;

        setShowSuggestions(false);
        setLoading(true);
        setError('');
        setResults([]);

        try {
            const cards = await searchCards(q);
            const valuableCards = filterValuableCards(cards, 5.0); // $5 threshold

            if (valuableCards.length === 0 && cards.length > 0) {
                setError(`Found ${cards.length} cards, but none are worth more than $5.`);
            } else if (cards.length === 0) {
                setError('No cards found.');
            }

            setResults(valuableCards);
        } catch (err: any) {
            console.error('Search Error:', err);
            if (err.message && err.message.includes('429')) {
                setError('Too many requests. Please wait a moment before searching again.');
            } else {
                setError(`Failed to fetch cards. (${err.message || 'Unknown error'})`);
            }
        } finally {
            setLoading(false);
        }
    };

    const selectSuggestion = (name: string) => {
        setQuery(name);
        handleSearch(undefined, name);
    };

    const toggleCollection = (card: PokemonCard) => {
        if (isInCollection(card.id)) {
            removeFromCollection(card.id);
        } else {
            addToCollection(card);
        }
    };

    return (
        <div className="w-full max-w-6xl mx-auto p-4">
            {/* Search Bar - Pokedex Style */}
            <div ref={wrapperRef} className="relative mb-12">
                <div className="bg-poke-red p-4 rounded-2xl shadow-xl border-b-8 border-red-800">
                    <div className="flex gap-4 items-center bg-poke-dark p-4 rounded-xl border-4 border-gray-700 shadow-inner">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onFocus={() => query.length >= 2 && setShowSuggestions(true)}
                                placeholder="Search Pokémon..."
                                className="w-full p-4 pl-12 rounded-lg bg-gray-800 text-green-400 font-mono text-lg border-2 border-gray-600 focus:border-green-400 focus:outline-none focus:shadow-[0_0_15px_rgba(74,222,128,0.5)] placeholder-gray-600"
                            />
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_red]" />
                            {/* Suggestions Dropdown */}
                            {showSuggestions && (
                                <ul className="absolute z-50 w-full mt-2 bg-gray-900 border-2 border-green-500 rounded-lg shadow-2xl max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-green-500 scrollbar-track-gray-900">
                                    {suggestions.length > 0 ? (
                                        suggestions.map((name, index) => (
                                            <li
                                                key={index}
                                                onClick={() => selectSuggestion(name)}
                                                className="px-4 py-3 hover:bg-green-900/30 cursor-pointer text-green-400 font-mono border-b border-gray-800 last:border-0 transition-colors"
                                            >
                                                {name}
                                            </li>
                                        ))
                                    ) : (
                                        <li className="px-4 py-3 text-gray-500 font-mono text-sm">No data found...</li>
                                    )}
                                </ul>
                            )}
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-8 py-4 bg-poke-blue text-white rounded-lg font-bold uppercase tracking-wider shadow-[0_4px_0_#1a237e] active:shadow-none active:translate-y-1 hover:bg-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed min-w-[140px]"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    {searchTime}s
                                </span>
                            ) : 'SCAN'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="p-4 mb-8 bg-red-900/50 border-l-4 border-poke-red text-white rounded-r-lg backdrop-blur-sm animate-in fade-in slide-in-from-top-4">
                    <p className="font-bold flex items-center gap-2">
                        <span className="text-2xl">⚠️</span> {error}
                    </p>
                </div>
            )}

            {/* Results Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {results.map((card) => {
                    const price = getCardMarketPrice(card);
                    const isOwned = isInCollection(card.id);

                    return (
                        <div key={card.id} className="group relative perspective-1000">
                            <div className={`relative bg-gray-800 rounded-xl overflow-hidden transition-all duration-300 transform group-hover:-translate-y-2 group-hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] ${isOwned ? 'ring-4 ring-green-500 shadow-[0_0_20px_rgba(34,197,94,0.4)]' : 'border border-gray-700'}`}>

                                {/* Holographic Overlay */}
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-30 bg-gradient-to-tr from-transparent via-white to-transparent z-10 pointer-events-none transition-opacity duration-500" style={{ backgroundSize: '200% 200%' }} />

                                <div className="relative aspect-[2.5/3.5] bg-gray-900 p-4">
                                    <img
                                        src={card.images.small}
                                        alt={card.name}
                                        className="w-full h-full object-contain drop-shadow-xl"
                                    />
                                </div>

                                <div className="p-5 bg-gradient-to-b from-gray-800 to-gray-900">
                                    <h3 className="font-bold text-lg text-white truncate mb-1">{card.name}</h3>
                                    <p className="text-gray-400 text-xs uppercase tracking-wider mb-3">{card.set.name}</p>

                                    <div className="flex justify-between items-end">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-gray-500 font-mono">MARKET</span>
                                            <span className="text-poke-yellow font-mono font-bold text-2xl drop-shadow-sm">
                                                ${price?.toFixed(2)}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => toggleCollection(card)}
                                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-lg ${isOwned
                                                ? 'bg-red-500 text-white hover:bg-red-600 rotate-45'
                                                : 'bg-gray-700 text-gray-300 hover:bg-green-500 hover:text-white'
                                                }`}
                                            title={isOwned ? "Remove from Collection" : "Add to Collection"}
                                        >
                                            <span className="text-xl font-bold">+</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
