import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { 
  User, Ambulance, UserCog, ShieldCheck, Radio, Backpack, MapPin, 
  Hospital, Map, Pill, ClipboardList, X, ChartNoAxesCombined, 
  CircleDollarSign, Building, TicketCheck, HeartHandshake, 
  AlertTriangle, Clipboard, Settings, LogOut, Clock, Menu, Sun, Moon,
  FireExtinguisher, RadioTower, Briefcase, BriefcaseMedical,
  Boxes,
  ListOrdered,
  ToolCase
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
      
      <Sidebar
        darkMode={darkMode}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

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
              <p className={`text-xs sm:text-sm ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Gestión de catálogos y acceso al sistema</p>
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
                <h2 className={`text-xs uppercase tracking-widest font-bold mb-3 sm:mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Acceso</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
                  <ConfigItem icon={User} title="Usuarios" description="Acceso y roles" color="#3B82F6" darkMode={darkMode} onClick={() => navigate('/usuario_vista')} />
                </div>
            </section>

            {/* OPERACIÓN */}
            <section className="mb-6 sm:mb-8 md:mb-10">
                <h2 className={`text-xs uppercase tracking-widest font-bold mb-3 sm:mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Operación</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
                  <ConfigItem icon={Ambulance} title="Unidades" description="Flota vehicular" color="#EF4444" darkMode={darkMode} onClick={() => navigate('/unidades_vista')} />
                  <ConfigItem icon={UserCog} title="Personal" description="Operadores y médicos" color="#F59E0B" darkMode={darkMode} onClick={() => navigate('/personal_vista')} />
                </div>
            </section>

            {/* CATÁLOGOS */}
            <section>
                <h2 className={`text-xs uppercase tracking-widest font-bold mb-3 sm:mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Catálogos</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
                  <ConfigItem icon={ShieldCheck} title="Aseguradoras" description="Convenios" color="#10B981" darkMode={darkMode} onClick={() => navigate('/aseguradora_vista')} />
                  <ConfigItem icon={ToolCase} title="Activos" description="Equipo, equipo extra, materiales" color="#B8873D" darkMode={darkMode} onClick={() => navigate('/activos')} />
                  <ConfigItem icon={ListOrdered} title="Tipo de Activos" description="Nombre, prefijo de activos" color="#85654E" darkMode={darkMode} onClick={() => navigate('/tipos_activos')} />
                  <ConfigItem icon={MapPin} title="Puntos Fijos" description="Bases operativas" color="#F97316" darkMode={darkMode} onClick={() => navigate('/lugar_vista')} />
                  <ConfigItem icon={Hospital} title="Hospitales" description="Unidades de referencia" color="#06B6D4" darkMode={darkMode} onClick={() => navigate('/hospital_vista')} />
                  <ConfigItem icon={ClipboardList} title="Servicios" description="Tipos y tarifas" color="#6366F1" darkMode={darkMode} onClick={() => navigate('/servicios')} />
                </div>
            </section>
        </div>
      </main>

    </div>
  );
};

export default MainConfig;