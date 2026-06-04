import React, { useState, useEffect } from 'react';
import { Ambulance, Clock, LogOut, Menu, X, Sun, Moon, MapPin, Phone, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function MenuOperador() {
    const navigate = useNavigate();
    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window === 'undefined') return false;
        const savedTheme = localStorage.getItem('app-theme');
        if (savedTheme === 'dark') return true;
        if (savedTheme === 'light') return false;
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [hora, setHora] = useState(new Date().toLocaleTimeString());
    
    const toggleTheme = () => setDarkMode(!darkMode);
    
    useEffect(() => {
        localStorage.setItem('app-theme', darkMode ? 'dark' : 'light');
    }, [darkMode]);

    useEffect(() => {
        const timer = setInterval(() => {
            setHora(new Date().toLocaleTimeString());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const usuarioLogueado = localStorage.getItem('user_name') || 'Operador';

    const servicios = [
        { id: 1, folio: 'IMSS-001', paciente: 'Juan Pérez', origen: 'Hospital A', destino: 'Hospital B', estado: 'EN_SERVICIO', tiempo: '15 min' },
        { id: 2, folio: 'PRIV-002', paciente: 'María García', origen: 'Clínica C', destino: 'Hospital D', estado: 'EN_SERVICIO', tiempo: '8 min' },
        { id: 3, folio: 'IMSS-003', paciente: 'Carlos López', origen: 'Domicilio', destino: 'Hospital A', estado: 'NUEVO', tiempo: '--- min' },
    ];

    return (
        <div className={`min-h-screen flex flex-col sm:flex-row transition-colors duration-500 ${darkMode ? 'bg-[#050a18] text-white' : 'bg-white text-gray-900'}`}>
            
            {/* Sidebar para móvil */}
            {sidebarOpen && (
                <div className="fixed inset-0 bg-black/50 z-30 sm:hidden backdrop-blur-sm"
                    onClick={() => setSidebarOpen(false)} />
            )}

            {/* Header móvil */}
            <div className={`sm:hidden sticky top-0 z-40 flex justify-between items-center p-3 transition-colors duration-500 border-b ${
                darkMode ? 'bg-[#050a18]/80 border-gray-800 backdrop-blur-md': 'bg-white/80 border-gray-100 backdrop-blur-md'
            }`}>
                <div className="flex items-center gap-2 min-w-0">
                    <button onClick={() => setSidebarOpen(true)}
                        className={`p-2 rounded-lg border-2 shrink-0 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <Menu className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                        <h1 className={`text-lg font-bold truncate ${darkMode ? 'text-white' : 'text-gray-950'}`}>Menú Operador</h1>
                        <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{hora}</p>
                    </div>
                </div>
                <button onClick={toggleTheme} className={`p-2 rounded-lg border-2 ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-yellow-400' : 'bg-white border-gray-300 text-gray-600'
                }`}>
                    {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
            </div>

            {/* Sidebar */}
            <aside className={`w-56 sm:w-64 fixed sm:relative h-screen sm:h-full shadow-xl border-r z-40 sm:z-0 transition-transform duration-300 flex flex-col
                ${darkMode ? 'bg-[#0b1120] border-gray-800' : 'bg-white border-gray-100'}
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} sm:translate-x-0`}>
                
                <div className="p-4 sm:p-6 pb-2 hidden sm:block">
                    <h1 className={`text-lg sm:text-xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-gray-900'}`}>VitalRoute</h1>
                    <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Operador</p>
                </div>

                <nav className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 space-y-2">
                    <p className={`text-xs uppercase tracking-widest font-bold opacity-60 mb-3 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Opciones</p>
                    
                    <button className={`w-full text-left px-3 py-2.5 rounded-lg transition-all ${
                        darkMode ? 'hover:bg-blue-500/20 text-gray-300 hover:text-blue-400' : 'hover:bg-blue-50 text-gray-600 hover:text-blue-600'
                    }`}>
                        <div className="flex items-center gap-3">
                            <Ambulance className="w-4 h-4 shrink-0" />
                            <span className="text-sm truncate">Mis Servicios</span>
                        </div>
                    </button>
                    
                    <button className={`w-full text-left px-3 py-2.5 rounded-lg transition-all ${
                        darkMode ? 'hover:bg-green-500/20 text-gray-300 hover:text-green-400' : 'hover:bg-green-50 text-gray-600 hover:text-green-600'
                    }`}>
                        <div className="flex items-center gap-3">
                            <MapPin className="w-4 h-4 shrink-0" />
                            <span className="text-sm truncate">Mi Ubicación</span>
                        </div>
                    </button>
                    
                    <button className={`w-full text-left px-3 py-2.5 rounded-lg transition-all ${
                        darkMode ? 'hover:bg-yellow-500/20 text-gray-300 hover:text-yellow-400' : 'hover:bg-yellow-50 text-gray-600 hover:text-yellow-600'
                    }`}>
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span className="text-sm truncate">Reportar Incidencia</span>
                        </div>
                    </button>
                </nav>

                <div className={`p-3 sm:p-4 border-t ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                    <button onClick={() => window.location.href = '/'} 
                        className={`flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                            darkMode ? 'text-gray-400 hover:text-red-500 hover:bg-red-500/10' : 'text-gray-600 hover:text-red-600 hover:bg-red-50'
                        }`}>
                        <LogOut className="w-4 h-4 shrink-0" />
                        <span className="truncate">Cerrar Sesión</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 w-full min-h-screen flex flex-col">
                {/* Header Desktop */}
                <header className={`hidden sm:flex sticky top-0 z-20 justify-between items-center p-4 md:p-6 transition-colors duration-500 border-b ${
                    darkMode ? 'bg-[#050a18]/80 border-gray-800 backdrop-blur-md': 'bg-white/80 border-gray-100 backdrop-blur-md'
                }`}>
                    <div className="min-w-0">
                        <h2 className={`text-xl sm:text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-950'}`}>Bienvenido, {usuarioLogueado}</h2>
                        <p className={`text-xs sm:text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Panel de Control del Operador</p>
                    </div>
                    <button onClick={toggleTheme} className={`p-2 md:p-2.5 rounded-lg border-2 transition-all ${
                        darkMode ? 'bg-gray-800 border-gray-700 text-yellow-400' : 'bg-white border-gray-300 text-gray-600'
                    }`}>
                        {darkMode ? <Sun className="w-4 h-4 md:w-5 h-5" /> : <Moon className="w-4 h-4 md:w-5 h-5" />}
                    </button>
                </header>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-8">
                    {/* Status Card */}
                    <div className={`rounded-lg sm:rounded-xl border-2 p-4 sm:p-6 mb-4 sm:mb-6 transition-all ${
                        darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                    }`}>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                            <div className="text-center">
                                <p className={`text-xs sm:text-sm uppercase font-bold opacity-70 mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Estado</p>
                                <p className="text-lg sm:text-xl font-bold text-green-500">En Línea</p>
                            </div>
                            <div className="text-center">
                                <p className={`text-xs sm:text-sm uppercase font-bold opacity-70 mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Servicios Activos</p>
                                <p className="text-lg sm:text-xl font-bold">2</p>
                            </div>
                            <div className="text-center">
                                <p className={`text-xs sm:text-sm uppercase font-bold opacity-70 mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Calificación</p>
                                <p className="text-lg sm:text-xl font-bold text-yellow-500">4.8/5</p>
                            </div>
                        </div>
                    </div>

                    {/* Servicios Activos */}
                    <div className={`rounded-lg sm:rounded-xl border-2 p-4 sm:p-6 transition-all ${
                        darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                    }`}>
                        <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4">Servicios Activos</h3>
                        
                        <div className="space-y-2 sm:space-y-3">
                            {servicios.map((servicio) => (
                                <div key={servicio.id} className={`p-3 sm:p-4 rounded-lg border-l-4 transition-all hover:scale-[1.01] cursor-pointer ${
                                    servicio.estado === 'EN_SERVICIO'
                                        ? darkMode ? 'border-l-green-500 bg-green-500/10' : 'border-l-green-500 bg-green-50'
                                        : darkMode ? 'border-l-amber-500 bg-amber-500/10' : 'border-l-amber-500 bg-amber-50'
                                }`}>
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
                                        <div className="min-w-0">
                                            <p className="text-sm sm:text-base font-bold truncate">{servicio.folio} - {servicio.paciente}</p>
                                            <p className={`text-xs sm:text-sm truncate ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                                {servicio.origen} → {servicio.destino}
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 text-xs sm:text-sm">
                                            <span className={`px-2 py-1 rounded font-bold whitespace-nowrap ${
                                                servicio.estado === 'EN_SERVICIO'
                                                    ? 'bg-green-500/20 text-green-500'
                                                    : 'bg-amber-500/20 text-amber-500'
                                            }`}>
                                                {servicio.estado}
                                            </span>
                                            <span className={`font-bold whitespace-nowrap ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                                {servicio.tiempo}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default MenuOperador;