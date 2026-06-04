import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Ambulance, UserCog, ShieldCheck, Radio, Backpack, MapPin, 
  Hospital, Map, Pill, ClipboardList, X, ChartNoAxesCombined, 
  CircleDollarSign, Building, TicketCheck, HeartHandshake, 
  AlertTriangle, Clipboard, Settings, LogOut, Clock, Menu, Sun, Moon,
  FireExtinguisher, RadioTower, Briefcase, BriefcaseMedical
} from 'lucide-react';
import KPIUnidades from '../components/KPIUnidades';


const ConfigItem = ({ icon: Icon, title, description, onClick, darkMode, color }) => (
  <button 
    onClick={onClick}
    className={`border p-3 sm:p-4 md:p-6 rounded-lg sm:rounded-xl md:rounded-2xl transition-all duration-300 text-left group cursor-pointer
      ${darkMode 
        ? 'bg-[#111827] border-gray-800 hover:border-blue-500/50' 
        : 'bg-white border-gray-100 shadow-sm hover:border-blue-400 hover:shadow-md'
      }`}
  >
    {/* Contenedor del icono: Fondo suave con color dinámico */}
    <div 
      className={`w-10 h-10 sm:w-12 h-12 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 transition-colors`}
      style={{ backgroundColor: `${color}20` }}
    >
      <Icon 
        className="w-5 h-5 sm:w-6 h-6" 
        style={{ color: color }}
      />
    </div>

    {/* Texto que cambia según el modo */}
    <h3 className={`font-bold text-sm sm:text-base md:text-lg transition-colors ${darkMode ? 'text-white' : 'text-gray-900'}`}>
      {title}
    </h3>
    <p className={`text-xs sm:text-sm mt-1 transition-colors ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
      {description}
    </p>
  </button>
);

// 1. Definir NavItem que falta
const NavItem = ({ icon: Icon, label, color, darkMode, onClick }) => {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 w-full p-2.5 rounded-xl transition-all duration-300 group cursor-pointer
        ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:bg-gray-50'}`}
      style={{ '--nav-color': color }}
    >
      <div className="p-1.5 rounded-lg transition-colors duration-300 group-hover:bg-[var(--nav-color)]/10">
        <Icon 
          className="w-5 h-5 shrink-0 transition-transform duration-300 group-hover:scale-110" 
          style={{ color: color }} 
        />
      </div>
      <span className="truncate whitespace-nowrap text-sm font-medium">
        {label}
      </span>
    </button>
  );
};

const MainConfig = () => {
  const navigate = useNavigate();
  
  // 2. Definir estados faltantes
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
      if (typeof window === 'undefined') return false;
      const savedTheme = localStorage.getItem('app-theme');
      if (savedTheme === 'dark') return true;
      if (savedTheme === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });
  const[hora, setHora] = useState(new Date().toLocaleTimeString());
  const[fecha, setFecha] =useState(new Date().toLocaleDateString('es-MX', {weekday:'long', year:'numeric', month:'long', day: 'numeric'}));

  const handleNavigation = (path) => navigate(path);
  const setTheme = (isDark) => {
    localStorage.setItem('app-theme', isDark ? 'dark' : 'light');
    setDarkMode(isDark);
  };
  const toggleTheme = () => setTheme(!darkMode);

  // Efecto para el reloj
  useEffect(() => {
    const interval = setInterval(() => {
      setHora(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`flex min-h-screen transition-colors duration-500 ${darkMode ? 'bg-[#050a18] text-white' : 'bg-white text-gray-900'}`}>
      
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
        onClick={() => setSidebarOpen(false)}/>
      )}

      {/* SIDEBAR - Responsivo: Se oculta en móvil, se muestra en PC (lg) */}
      <aside className={`w-56 sm:w-64 fixed h-full shadow-xl border-r z-50 transition-transform duration-300 flex flex-col
        ${darkMode ? 'bg-[#0b1120] border-gray-800' : 'bg-white border-gray-100'}
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}> 

        <div className="p-4 sm:p-6 pb-2">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h1 className={`text-lg sm:text-xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-gray-900'}`}>CECOM OS</h1>
            <button onClick={() => setSidebarOpen(false)} className='lg:hidden p-2 text-gray-500'>
              <X className="w-5 h-5 sm:w-6 h-6" />
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 sm:px-6 py-2 space-y-1">
          <p className="text-[9px] sm:text-[10px] uppercase tracking-widest font-bold opacity-60 mb-2">Principal</p>
          <button className={`flex items-center gap-3 w-full p-2 sm:p-2.5 rounded-lg sm:rounded-xl transition-all duration-300 group cursor-pointer
            ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:bg-gray-50'}`}
            onClick={() => handleNavigation('/dashboard')}>
            <ChartNoAxesCombined className="w-4 h-4 sm:w-5 h-5 shrink-0" color="#00D6C1" />
            <span className="text-xs sm:text-sm truncate">Panel de Control</span>
          </button>
          
          <p className="text-[9px] sm:text-[10px] uppercase tracking-widest font-bold opacity-60 mt-4 mb-2">Operación</p>
          <NavItem icon={Hospital} label="IMSS" color="#4CAE6B" darkMode={darkMode} onClick={() => handleNavigation('/folios-imss')} />
          <NavItem icon={CircleDollarSign} label="Privados" color="#EFB810" darkMode={darkMode} onClick={() => handleNavigation('/privados')} />
          <NavItem icon={Building} label="Aseguradoras" color="#C678ED" darkMode={darkMode} onClick={() => handleNavigation('/aseguradoras')} />
          <NavItem icon={TicketCheck} label="Eventos" color="#1B70C5" darkMode={darkMode} onClick={() => handleNavigation('/eventos')} />

          <p className="text-[9px] sm:text-[10px] uppercase tracking-widest font-bold opacity-60 mt-4 mb-2">Gestión</p>
          <NavItem icon={Ambulance} label="Asig. de unidades" color="#DB0000" darkMode={darkMode} onClick={() => handleNavigation('/asignacion')} />
          <NavItem icon={HeartHandshake} label="Apoyos" color="#F25FF2" darkMode={darkMode} onClick={() => handleNavigation('/apoyos')} />
          <NavItem icon={AlertTriangle} label="Incidencias" color="#f23c4d" darkMode={darkMode} onClick={() => handleNavigation('/incidencias')} />
          <NavItem icon={Clipboard} label="Novedades" color="#A67030" darkMode={darkMode} onClick={() => handleNavigation('/novedades')} />
          <NavItem icon={Settings} label="Config" color="#8F85BC" darkMode={darkMode} onClick={() => handleNavigation('/configuracion')} />
        </nav>

        {/* 3. PIE DE PÁGINA: Fijo abajo */}
        <div className={`p-3 sm:p-4 border-t ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
          <div className={`flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2 sm:py-3 mb-2 rounded-lg sm:rounded-xl border ${
            darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-gray-100 border-gray-200'
          }`}>
            <Clock className="w-3 h-3 sm:w-4 h-4 text-blue-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-mono font-bold leading-none truncate">{hora}</p>
              <p className="text-[8px] sm:text-[9px] opacity-70 uppercase mt-0.5 truncate">{fecha}</p>
            </div>
          </div>
          <button onClick={() => window.location.href = '/'} className="flex items-center gap-2 sm:gap-3 w-full p-2 sm:p-2.5 rounded-lg sm:rounded-xl text-gray-500 hover:text-[#EC6F7C] hover:bg-[#EC6F7C]/10 transition-all cursor-pointer">
            <LogOut className="w-3 h-3 sm:w-4 h-4 shrink-0" /> 
            <span className="text-xs sm:text-sm font-medium truncate">Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 lg:ml-56 sm:lg:ml-64 w-full">
        <header className={`sticky top-0 z-20 flex justify-between items-center p-3 sm:p-4 md:p-6 transition-colors duration-500 border-b ${
          darkMode ? 'bg-[#050a18]/80 border-gray-800 backdrop-blur-md' : 'bg-white/80 border-gray-100 backdrop-blur-md'
        }`}>
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className={`p-2 rounded-lg sm:rounded-xl border-2 lg:hidden ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <Menu className="w-4 h-4 sm:w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className={`text-lg sm:text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-950'}`}>Configuración</h2>
              <p className={`text-xs sm:text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Gestión de catálogos y acceso al sistema</p>
            </div>  
          </div>

          <div className="flex items-center gap-1 sm:gap-2 md:gap-3 shrink-0">
            <KPIUnidades darkMode={darkMode} />
            <button onClick={toggleTheme} className={`p-2 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl border-2 cursor-pointer ${darkMode ? 'bg-gray-800 border-gray-700 text-yellow-400' : 'bg-white border-gray-300 text-gray-600'}`}>
              {darkMode ? <Sun className="w-4 h-4 sm:w-5 h-5" /> : <Moon className="w-4 h-4 sm:w-5 h-5" />}
            </button>
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-8">
            {/* ACCESO */}
            <section className="mb-6 sm:mb-8 md:mb-10">
                <h2 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-3 sm:mb-4">Acceso</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
                  <ConfigItem icon={User} title="Usuarios" description="Acceso y roles" color="#3B82F6" darkMode={darkMode} onClick={() => navigate('/usuario_vista')} />
                </div>
            </section>

            {/* OPERACIÓN */}
            <section className="mb-6 sm:mb-8 md:mb-10">
                <h2 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-3 sm:mb-4">Operación</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
                  <ConfigItem icon={Ambulance} title="Unidades" description="Flota vehicular" color="#EF4444" darkMode={darkMode} onClick={() => navigate('/unidades_vista')} />
                  <ConfigItem icon={UserCog} title="Personal" description="Operadores y médicos" color="#F59E0B" darkMode={darkMode} onClick={() => navigate('/personal_vista')} />
                </div>
            </section>

            {/* CATÁLOGOS */}
            <section>
                <h2 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-3 sm:mb-4">Catálogos</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
                  <ConfigItem icon={ShieldCheck} title="Aseguradoras" description="Convenios" color="#10B981" darkMode={darkMode} onClick={() => navigate('/config/aseguradoras')} />
                  <ConfigItem icon={RadioTower} title="Equipos" description="Radios y celulares" color="#8B5CF6" darkMode={darkMode} onClick={() => navigate('/config/equipos')} />
                  <ConfigItem icon={Backpack} title="Equipo Extra" description="Equipamiento" color="#EC4899" darkMode={darkMode} onClick={() => navigate('/config/equipo-extra')} />
                  <ConfigItem icon={MapPin} title="Puntos Fijos" description="Bases operativas" color="#F97316" darkMode={darkMode} onClick={() => navigate('/config/puntos-fijos')} />
                  <ConfigItem icon={Hospital} title="Hospitales" description="Unidades de referencia" color="#06B6D4" darkMode={darkMode} onClick={() => navigate('/config/hospitales')} />
                  <ConfigItem icon={Map} title="Lugares" description="Referencias" color="#64748B" darkMode={darkMode} onClick={() => navigate('/config/lugares-interes')} />
                  <ConfigItem icon={BriefcaseMedical} title="Insumos" description="Materiales" color="#D946EF" darkMode={darkMode} onClick={() => navigate('/config/insumos')} />
                  <ConfigItem icon={ClipboardList} title="Servicios" description="Tipos y tarifas" color="#6366F1" darkMode={darkMode} onClick={() => navigate('/config/servicios')} />
                </div>
            </section>
        </div>
      </main>

    </div>
  );
};

export default MainConfig;