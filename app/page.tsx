import SearchComponent from './components/SearchComponent';
import Dashboard from './components/Dashboard';

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-poke-red/20 to-transparent pointer-events-none" />

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Pokéball Header */}
        <header className="text-center mb-16 relative">
          <div className="inline-block relative">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-poke-red to-red-600 rounded-full border-4 border-poke-white shadow-[0_0_20px_rgba(239,83,80,0.5)] flex items-center justify-center relative overflow-hidden group transition-transform hover:scale-110 duration-300">
              <div className="absolute top-1/2 left-0 w-full h-2 bg-poke-dark -translate-y-1/2" />
              <div className="absolute top-1/2 left-1/2 w-8 h-8 bg-poke-white rounded-full border-4 border-poke-dark -translate-x-1/2 -translate-y-1/2 z-10 shadow-inner" />
              <div className="absolute top-0 left-0 w-full h-1/2 bg-white/10" />
            </div>
          </div>

          <h1 className="text-6xl font-extrabold text-white mb-2 tracking-tight drop-shadow-lg">
            Collector's <span className="text-poke-red">Vault</span>
          </h1>
          <p className="text-xl text-gray-400 font-light tracking-wide">
            Gotta Track 'Em All • High Value Card Manager
          </p>
        </header>

        <div className="mb-16">
          <Dashboard />
        </div>

        <SearchComponent />
      </div>
    </main>
  );
}
