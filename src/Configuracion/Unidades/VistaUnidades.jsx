import React, { useState, useEffect, useRef} from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Ambulance, UserCog, ShieldCheck, Radio, Backpack, MapPin, 
  Hospital, Map, Pill, ClipboardList, X, ChartNoAxesCombined, 
  CircleDollarSign, Building, TicketCheck, HeartHandshake, 
  AlertTriangle, Clipboard, Settings, LogOut, Clock, Menu, Sun, Moon,
  FireExtinguisher,  RadioTower,  Briefcase,  BriefcaseMedical, Activity,
  KeyRound,  ToggleRight,  ToggleLeft, SquarePen  
} from 'lucide-react';
import KPIUnidades from '../../components/KPIUnidades';
import { getUnidades, cambiarEstadoUnidades, getUnidadById} from '../../services/unidadesService';
import AgregarUnidad from './AgreUnidad';
import EditarUnidad from './EditarUnidad';
import Sidebar from '../../components/Sidebar';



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

const VistaUnidades = () => {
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
  const [unidades, setUnidades] = useState([]);
  const actualizandoRef = useRef(false);
  const [agregarUnidad, setAgregarUnidad] = useState(false);
  const [editar, setEditar] = useState(false);
  const [unidadEditar, setUnidadEditar] = useState(null); 


  const handleNavigation = (path) => navigate(path);
  const setTheme = (isDark) => {
    localStorage.setItem('app-theme', isDark ? 'dark' : 'light');
    setDarkMode(isDark);
  };
  const toggleTheme = () => setTheme(!darkMode);

    const toggleEstadoUnidad = async (unidad) => {

        try {

            actualizandoRef.current = true;

            const nuevoActivo = !unidad.activo;

            setUnidades(prev =>

                prev.map(u =>

                    u.id_unidad === unidad.id_unidad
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

            await cambiarEstadoUnidades(
                unidad.id_unidad,
                nuevoActivo
            );

            console.log("Actualizado");

        } catch (error) {

            console.error(error);

            setUnidades(prev =>

                prev.map(u =>

                    u.id_unidad === unidad.id_unidad
                        ? {
                            ...u,
                            activo: unidad.activo,
                            estatus: unidad.activo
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

    const cargarUnidades = async () => {
        
        try {

            const data = await getUnidades();

            setUnidades(data.unidades)

        } catch (error) {
            
            console.error(error);
        }
    };

    const abrirEditarUnidad = async (id) => {

        try{

            const data = await getUnidadById(id);

            if (data.success) {

                setUnidadEditar(data.unidad);
                setEditar(true);

            } else {

                alert(data.message);
            }

        } catch (error) {
            console.error(error);
            alert('Error obtenirndo datos de la unidad')
        }
        
        
    };

  // Efecto para el reloj
  useEffect(() => {

    const reloj = setInterval(() => {
      setHora(new Date().toLocaleTimeString());
    }, 1000);

    cargarUnidades();

    const actualizacion = setInterval(() => {
        cargarUnidades();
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
                <h2 className={`text-lg sm:text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-950'}`}>Configuración de Unidades</h2>
                <p className={`text-xs sm:text-sm ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Gestión de unidades del sistema</p>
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
                        onClick={() => setAgregarUnidad(true)}
                        title='Agregar unidad'
                        className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  ${darkMode
                            ? 'text-white bg-blue-900 hover:bg-blue-800' : 'text-white bg-slate-700 hover:bg-slate-500'}`}
                    >
                        Agregar unidad +
                    </button>
                

                {/*Tabla usuarios*/}
                <div className="p-4 overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4 md:mx-0 md:px-0">
                    
                    <table className="w-full text-left border-collapse min-w-[600px]"> 
                        <thead>
                        <tr className="text-gray-500 text-[9px] sm:text-[10px] uppercase tracking-widest border-b border-gray-800">
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Unidad</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Tipo</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Marca</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Modelo</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Placas</th>
                            <th className={`pb-3 sm:pb-4 font-bold text-center px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Foto</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Estatus</th>
                            <th className={`pb-3 sm:pb-4 font-bold text-right px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Acciones</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/50">
                            {unidades.length > 0 ? unidades.map((unidad, index) => (
                                <tr key={unidad.id_unidad} className="group hover:bg-gray-800/30 transition-colors">
    
                                    {/* Clave de la unidad */}
                                    <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                    {unidad.clave_unidad}
                                    </td>
    
                                    {/* Tipo de la unidad */}
                                    <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                    {unidad.tipo_unidad}
                                    </td>

                                    {/* Marca de la unidad */}
                                    <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                        {unidad.marca}
                                    </td>
    
                                    {/* Numero de Serie */}
                                    <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                        {unidad.modelo}
                                    </td>
                                    
                                    {/* Placa */}
                                    <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                        {unidad.placas}
                                    </td>

                                    {/* Foto frente */}
                                    <td className="py-2 px-2">
                                        <div className="flex items-center justify-center">
                                            {unidad.foto_frente ? (
                                                <img 
                                                    src={`${API_URL}/${unidad.foto_frente}`} 
                                                    alt={`Foto de ${unidad.clave_unidad}`}
                                                    className="w-14 h-14 rounded-2xl object-cover border border-gray-700 shadow-sm"
                                                    onError={(e) => {
                                                        
                                                        e.target.style.display = 'none';
                                                    }}
                                                />
                                            ) : (
                                                
                                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border text-xs font-bold uppercase
                                                    ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-500'}`}>
                                                    {unidad.clave_unidad ? unidad.clave_unidad.slice(0, 4) : 'U'}
                                                </div>
                                            )}
                                        </div>
                                    </td>

                                    {/* Estado de la unidad */}
                                    <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                        <button
                                            title='Activar / Desactivar'
                                            onClick={() => toggleEstadoUnidad(unidad)}
                                            className={`inline-flex items-center justify-center gap-2 p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors text-[10px] sm:text-xs font-medium
                                                ${darkMode 
                                                    ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                }`}
                                        >
                                            {unidad.estatus === 'Activo' ? (
                                                <>
                                                    <ToggleRight 
                                                        className="w-4 h-4 sm:w-5 h-5" 
                                                        style={{ color: '#22C55E' }} // Verde para activo
                                                    />
                                                    <span className="text-green-600 dark:text-green-400">{unidad.estatus}</span>

                                                </>
                                                
                                            ) : (
                                                <>
                                                    <ToggleLeft 
                                                        className="w-4 h-4 sm:w-5 h-5" 
                                                        style={{ color: '#6B7280' }} 
                                                    />
                                                    <span className="text-gray-500 dark:text-gray-400">
                                                        {unidad.estatus}
                                                    </span>
                                                </>
                                            )}
                                        </button>
                                    </td>
    
                                    <td className="py-2 sm:py-4 px-2 text-right whitespace-nowrap space-x-1">
                                        <button 
                                            onClick={() => abrirEditarUnidad(unidad.id_unidad)}
                                            title='Editar'
                                            className={`p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors inline-block 
                                                ${darkMode 
                                                ? 'bg-gray-800 hover:bg-gray-700' 
                                                : 'bg-gray-100 hover:bg-gray-200'
                                                }`}
                                        >
                                        <SquarePen 
                                            className="w-3 h-3 sm:w-4 h-4" 
                                            style={{ color: '#3E1DE2' }} 
                                        />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                <td colSpan="7" className="py-8 text-center text-gray-500 italic text-xs sm:text-sm">
                                    No se encontraron unidades
                                </td>
                                </tr>
                            )}
                            </tbody>
                    </table>
                </div>
            </div>
        </main>
        <AgregarUnidad 
            isOpen = {agregarUnidad}
            onClose = {() => setAgregarUnidad(false)}
            darkMode={darkMode}
        />
        <EditarUnidad
            isOpen={editar}
            onClose={() => setEditar(false)}
            unidadEditar={unidadEditar}    
            darkMode={darkMode}
            recargarUnidad={cargarUnidades}   
        />   

    </div>
  );
};

export default VistaUnidades;