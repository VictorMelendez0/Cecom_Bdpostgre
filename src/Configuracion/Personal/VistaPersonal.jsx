import React, { useState, useEffect, useRef} from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Ambulance, UserCog, ShieldCheck, Radio, Backpack, MapPin, 
  Hospital, Map, Pill, ClipboardList, X, ChartNoAxesCombined, 
  CircleDollarSign, Building, TicketCheck, HeartHandshake, 
  AlertTriangle, Clipboard, Settings, LogOut, Clock, Menu, Sun, Moon,
  FireExtinguisher,  RadioTower,  Briefcase,  BriefcaseMedical, Activity,
  KeyRound,  ToggleRight,  ToggleLeft,
  SquarePen,
  
} from 'lucide-react';
import KPIUnidades from '../../components/KPIUnidades';
import { obtenerPersonal, cambiarEstadoPersonal} from '../../services/personalService';
import AgregarPersonal from './AgregarPersonal';
import EditarPersonal from './EditarPersonal';
import Sidebar from '../../components/Sidebar';


    const coloresRol = (darkMode) => ({
        MEDICO: {
            bg: darkMode
                ? 'bg-emerald-950/30 border border-transparent'
                : 'bg-emerald-100 border border-emerald-300',
            text: darkMode
                ? 'text-emerald-400'
                : 'text-emerald-700',
            dot: 'bg-emerald-500'
        },
        PARAMEDICO: {
            bg: darkMode
                ? 'bg-amber-950/30 border border-transparent'
                : 'bg-amber-100 border border-amber-300',
            text: darkMode
                ? 'text-amber-400'
                : 'text-amber-700',
            dot: 'bg-amber-500'
        },

        OPERADOR: {
            bg: darkMode
                ? 'bg-blue-950/30 border border-transparent'
                : 'bg-blue-100 border border-blue-300',
            text: darkMode
                ? 'text-blue-400'
                : 'text-blue-700',
            dot: 'bg-blue-500'
        },

        ADMINISTRATIVO: {
            bg: darkMode
                ? 'bg-cyan-950/30 border border-transparent'
                : 'bg-cyan-100 border border-cyan-300',
            text: darkMode
                ? 'text-cyan-400'
                : 'text-cyan-700',
            dot: 'bg-cyan-500'
        }
    }); 


const ConfigItem = ({ icon: Icon, title, description, onClick, darkMode, color }) => (
  <button 
    onClick={onClick}
    className={`border p-6 rounded-2xl transition-all duration-300 text-left group cursor-pointer
      ${darkMode 
        ? 'bg-[#111827] border-gray-800 hover:border-blue-500/50' 
        : 'bg-white border-gray-100 shadow-sm hover:border-blue-400 hover:shadow-md'
      }`}
  >
    {/* Contenedor del icono: Fondo suave con color dinámico */}
    <div 
      className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors`}
      style={{ backgroundColor: `${color}20` }} // Esto aplica una versión suave del color del icono
    >
      <Icon 
        className="w-6 h-6" 
        style={{ color: color }} // Color sólido para el icono
      />
    </div>

    {/* Texto que cambia según el modo */}
    <h3 className={`font-bold text-lg transition-colors ${darkMode ? 'text-white' : 'text-gray-900'}`}>
      {title}
    </h3>
    <p className={`text-sm mt-1 transition-colors ${darkMode ? 'text-gray-500' : 'text-gray-600'}`}>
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

const VistaPersonal = () => {
  const navigate = useNavigate();

  const API_URL = `http://${window.location.hostname}:3001`
  
  // 2. Definir estados faltantes
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
      if (typeof window === 'undefined') return false;
      const savedTheme = localStorage.getItem('app-theme');
      if (savedTheme === 'dark') return true;
      if (savedTheme === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });



  const [hora, setHora] = useState(new Date().toLocaleTimeString());
  const [fecha, setFecha] =useState(new Date().toLocaleDateString('es-MX', {weekday:'long', year:'numeric', month:'long', day: 'numeric'}));
  const [personal, setPersonal] = useState([]);
  const actualizandoRef = useRef(false);
  const [agregarPersonal, setAgregarPersonal] = useState(false);
  const [editarPersonal, setEditarPersonal] = useState(false);
  const [personaEditar, setPersonaEditar] = useState(null); 
  const [modificarPass, setModificarPass] =useState(null);

  const handleNavigation = (path) => navigate(path);
  const setTheme = (isDark) => {
    localStorage.setItem('app-theme', isDark ? 'dark' : 'light');
    setDarkMode(isDark);
  };  

  const toggleTheme = () => setTheme(!darkMode);

    const toggleEstadoPersonal = async (persona) => {

        try {

            actualizandoRef.current = true;

            const nuevoActivo = !persona.activo;

            setPersonal(prev =>

                prev.map(u =>

                    u.id_personal === persona.id_personal
                        ? {
                            ...u,
                            activo: nuevoActivo,
                            estatus: nuevoActivo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : u
                )
            );

            await cambiarEstadoPersonal(
                persona.id_personal,
                nuevoActivo
            );

            console.log("Actualizado");

        } catch (error) {

            console.error(error);

            setPersonal(prev =>

                prev.map(u =>

                    u.id_personal === persona.id_personal
                        ? {
                            ...u,
                            activo: persona.activo,
                            estatus: persona.activo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : u
                )
            );
        } finally {

            setTimeout(() =>{
                actualizandoRef.current = false;
            }, 1500);
        }
    };

    const cargarPersonal = async () => {

        const data = await obtenerPersonal();

        if (data.success) {
            setPersonal(data.personal);
        }
    };

  // Efecto para el reloj
  useEffect(() => {

    const reloj = setInterval(() => {
      setHora(new Date().toLocaleTimeString());
    }, 1000);

    cargarPersonal();

    const actualizacion = setInterval(() => {
        cargarPersonal();
    }, 10000)

    return () => {
        
        clearInterval(reloj);
        clearInterval(actualizacion);
    };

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
                <h2 className={`text-lg sm:text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-950'}`}>Configuración de personal operativo</h2>
                <p className={`text-xs sm:text-sm ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Gestión de operadores, paramédicos, médicos y apoyo</p>
                </div>  
            </div>

            <div className="flex items-center gap-1 sm:gap-2 md:gap-3 shrink-0">
                <KPIUnidades darkMode={darkMode} />
                <button onClick={toggleTheme} className={`p-2 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl border-2 cursor-pointer ${darkMode ? 'bg-gray-800 border-gray-700 text-yellow-400' : 'bg-white border-gray-300 text-gray-600'}`}>
                {darkMode ? <Sun className="w-4 h-4 sm:w-5 h-5" /> : <Moon className="w-4 h-4 sm:w-5 h-5" />}
                </button>
            </div>
            </header>
            
            <div className="flex-1 p-3 sm:p-4 md:p-8 overflow-auto">

                
                    <button 
                        onClick={() => setAgregarPersonal(true)}
                        title='Agregar Usuario'
                        className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  ${darkMode
                            ? 'text-white bg-blue-900 hover:bg-blue-800' : 'text-white bg-slate-700 hover:bg-slate-500'}`}
                    >
                        Agregar Personal +
                    </button>
                

                {/*Tabla usuarios*/}
                <div className="p-4 overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4 md:mx-0 md:px-0">
                    
                    <table className="w-full text-left border-collapse min-w-[600px]"> 
                        <thead>
                        <tr className="text-gray-500 text-[9px] sm:text-[10px] uppercase tracking-widest border-b border-gray-800">
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Nombre</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Clave Operativa</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Roles Operativos</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Nombre Usuario</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 text-center ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Foto Perfil</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Estatus</th>
                            <th className={`pb-3 sm:pb-4 font-bold text-right px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Acciones</th>
                        </tr>
                        </thead>
                            <tbody className="divide-y divide-gray-800/50">
                            {
                            personal.length > 0 ? (
                                personal.map((persona) => (

                                    <tr
                                        key={persona.id_personal}
                                        className={`group transition-colors ${
                                            darkMode ? 'hover:bg-gray-800/30 border-gray-800' : 'hover:bg-gray-50 border-gray-100'
                                        } border-b`}
                                    >
                                        <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs uppercase ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                            {persona.nombre}
                                        </td>

                                        <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                            {persona.clave_operativa}
                                        </td>

                                        <td className="py-4 px-2">
                                            <div className="flex flex-wrap gap-1.5 max-w-[280px]">
                                                {Array.isArray(persona.roles) && 
                                                    persona.roles?.map((rol) => {
                                                        const rolLimpio = rol.nombre?.trim().toUpperCase() || 'SIN ROL';

                                                        const estilo = coloresRol(darkMode)[rolLimpio] || {
                                                            bg: darkMode
                                                                ? 'bg-gray-950/30 border border-transparent'
                                                                : 'bg-gray-100 border border-gray-300',
                                                            text: darkMode
                                                                ? 'text-gray-400'
                                                                : 'text-gary-700',
                                                            dot: 'bg-gray-500'
                                                        };

                                                        return (
                                                            <span 
                                                                key={`${persona.id_personal}-${rolLimpio}`}
                                                                className={`
                                                                    inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full
                                                                    text-[10px] font-bold tracking-wider uppercase transition-colors
                                                                    ${estilo.bg}
                                                                    ${estilo.text}
                                                                `}
                                                            >
                                                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${estilo.dot}`}/>
                                                                {rolLimpio}
                                                            </span>
                                                        );
                                                    })
                                                }
                                            </div>
                                        </td>

                                        <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                            {persona.usuario}
                                        </td>

                                        <td className="py-2 px-2">
                                            <div className="flex items-center justify-center">
                                                {persona.foto ? (
                                                    <img 
                                                        src={`${API_URL}/${persona.foto}`} 
                                                        alt={`Foto de ${persona.nombre}`}
                                                        className="w-10 h-10 rounded-full object-cover border border-gray-700 shadow-sm"
                                                        onError={(e) => {
                                                            
                                                            e.target.style.display = 'none';
                                                        }}
                                                    />
                                                ) : (
                                                    
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border text-xs font-bold uppercase
                                                        ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-500'}`}>
                                                        {persona.nombre ? persona.nombre.charAt(0) : 'U'}
                                                    </div>
                                                )}
                                            </div>
                                        </td>

                                        <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                            <button
                                                title='Activar / Desactivar'
                                                onClick={() => toggleEstadoPersonal(persona)}
                                                className={`inline-flex items-center justify-center gap-2 p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors text-[10px] sm:text-xs font-medium
                                                    ${darkMode 
                                                        ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                                                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                    }`}
                                            >
                                                {persona.estatus === 'Activo' ? (
                                                    <>
                                                        <ToggleRight 
                                                            className="w-4 h-4 sm:w-5 h-5" 
                                                            style={{ color: '#22C55E' }}
                                                        />
                                                        <span className="text-green-600 dark:text-green-400">{persona.estatus}</span>

                                                    </>
                                                    
                                                ) : (
                                                    <>
                                                        <ToggleLeft 
                                                            className="w-4 h-4 sm:w-5 h-5" 
                                                            style={{ color: '#6B7280' }} 
                                                        />
                                                        <span className="text-gray-500 dark:text-gray-400">
                                                            {persona.estatus}
                                                        </span>
                                                    </>
                                                )}
                                            </button>
                                        </td>

                                        <td className="py-4 px-2 text-right whitespace-nowrap">
                                            <button
                                                onClick={() => {
                                                    setPersonaEditar(persona);
                                                    setEditarPersonal(true);
                                                }}
                                                className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                                                    darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'
                                                }`}
                                            >
                                                <SquarePen
                                                    className="w-4 h-4"
                                                    style={{ color: '#3E1DE2' }}
                                                />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan="7"
                                        className="py-8 text-center text-gray-500 italic text-sm"
                                    >
                                        No se encontró personal
                                    </td>
                                </tr>
                            )
                        }
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
        <AgregarPersonal 
            isOpen={agregarPersonal}
            onClose={() => setAgregarPersonal(false)}
            darkMode={darkMode}
        />
        <EditarPersonal
            isOpen={editarPersonal}
            onClose={() => setEditarPersonal(false)}
            darkMode={darkMode}
            personaEditar={personaEditar}
            recargarPersonal={cargarPersonal}

        />


    </div>
  );
};

export default VistaPersonal;