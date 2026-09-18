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
import Sidebar from '../../components/Sidebar';
import { cambiarEstadoAseguradora, getAseguradora } from '../../services/aseguradoraService';
import AgregarAseg from './AgregarAseg';
import EditarAseg from './EditarAseg';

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

const VistaAseguradora = () => {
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

  const [hora, setHora] = useState(new Date().toLocaleTimeString());
  const [fecha, setFecha] =useState(new Date().toLocaleDateString('es-MX', {weekday:'long', year:'numeric', month:'long', day: 'numeric'}));
  const [aseguradora, setAseguradora] = useState([]);
  const actualizandoRef = useRef(false);
  const [agregarAseguradora, setAgregarAseguradora] = useState(false);
  const [editar, setEditar] = useState(false);
  const [aseguradoraEditar, setAseguradoraEditar] = useState(null); 
  

  const handleNavigation = (path) => navigate(path);
  const setTheme = (isDark) => {
    localStorage.setItem('app-theme', isDark ? 'dark' : 'light');
    setDarkMode(isDark);
  };
  const toggleTheme = () => setTheme(!darkMode);

    const toggleEstadoAseguradora = async (aseguradora) => {

        try {

            actualizandoRef.current = true;

            const nuevoActivo = !aseguradora.activo;

            setAseguradora(prev =>

                prev.map(a =>

                    a.id_aseguradora === aseguradora.id_aseguradora
                        ? {
                            ...a,
                            activo: nuevoActivo,
                            estatus_aseguradora: nuevoActivo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : a
                )
            );

            await cambiarEstadoAseguradora(
                aseguradora.id_aseguradora,
                nuevoActivo
            );

            console.log("Actualizado");

        } catch (error) {

            console.error(error);

            setAseguradora(prev =>

                prev.map(a =>

                    a.id_aseguradora === aseguradora.id_aseguradora
                        ? {
                            ...a,
                            activo: aseguradora.activo,
                            estatus_aseguradora: aseguradora.activo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : a
                )
            );
        } finally {

            setTimeout(() =>{
                actualizandoRef.current = false;
            }, 1500);
        }
    };

    const cargarAseguradora = async () => {

        if (actualizandoRef.current) return;

        
        try {

            const data = await getAseguradora();

            setAseguradora(data.aseguradora);

        } catch (error) {
            
            console.error(error);
        }
    };

    const abrirCorreo = (correo) => {
        const esMovil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

        if (esMovil) {
            window.location.href = `mailto:${correo}`;
        } else {
            window.open(
                `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(correo)}`,
                "_blank"
            );
        }
    };

    const abrircelular = (telefono) => {

        const numero = telefono.replace(/\D/g, "");

        const esMovil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

        const mensaje = encodeURIComponent("Hola, me comunico de Terapia Movil Ambulancias.")

        if (esMovil) {
            window.location.href = `tel:${telefono}`;
        } else {
            window.open(
                `https://web.whatsapp.com/send?phone=52${numero}&text=${mensaje}`,
                "_blank"
            )
        }
    };

    useEffect(() => {

        cargarAseguradora();

        const actualizacion = setInterval(() => {
            cargarAseguradora();
        }, 10000)

        return () => {
            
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
                <h2 className={`text-lg sm:text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-950'}`}>Configuración de Aseguradoras</h2>
                <p className={`text-xs sm:text-sm ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Gestión de catálogo de aseguradoras asociadas</p>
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
                        onClick={() => setAgregarAseguradora(true)}
                        title='Agregar Aseguradora'
                        className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  ${darkMode
                            ? 'text-white bg-blue-900 hover:bg-blue-800' : 'text-white bg-slate-700 hover:bg-slate-500'}`}
                    >
                        Agregar aseguradora +
                    </button>
                

                {/*Tabla aseguradoras*/}
                <div className="p-4 overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4 md:mx-0 md:px-0">
                    
                    <table className="w-full text-left border-collapse min-w-[600px]"> 
                        <thead>
                        <tr className="text-gray-500 text-[9px] sm:text-[10px] uppercase tracking-widest border-b border-gray-800">
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Nombre</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Contacto</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Telefono</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>E-mail</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Estado</th>
                            <th className={`pb-3 sm:pb-4 font-bold text-right px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Acciones</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/50">
                        {aseguradora.length > 0 ? aseguradora.map((aseguradora, index) => (
                            <tr key={aseguradora.id ?? index} className="group hover:bg-gray-800/30 transition-colors">

                                {/* Nombre: Siempre visible (negro en claro, blanco en oscuro) */}
                                <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                {aseguradora.nombre}
                                </td>

                                {/* contacto: Gris claro en oscuro, gris oscuro en claro */}
                                <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                {aseguradora.contacto}
                                </td>

                                {/* Telefono: Badge (mantienen colores pastel porque ya son legibles) */}
                                <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                    {aseguradora.telefono ? (
                                        <button
                                            onClick={() => abrircelular(aseguradora.telefono)}
                                            className="hover:text-emerald-600 hover:underline transition-colors"
                                            title="Enviar Whatsapp"
                                        >
                                            {aseguradora.telefono}
                                        </button>
                                    ) : (
                                        "---"
                                    )}
                                </td>

                                {/* Correo*/}
                                <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                    {aseguradora.correo ? (
                                        <button
                                            onClick={() => abrirCorreo(aseguradora.correo)}
                                            className="hover:underline hover:text-blue-500 transition-colors"
                                        >
                                            {aseguradora.correo}
                                        </button>
                                    ): (
                                        '---'
                                    )}      
                                </td>

                                {/* Estado */}
                                <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                    <button
                                        title='Activar / Desactivar'
                                        onClick={() => toggleEstadoAseguradora(aseguradora)}
                                        className={`inline-flex items-center justify-center gap-2 p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors text-[10px] sm:text-xs font-medium
                                            ${darkMode 
                                                ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                            }`}
                                    >
                                        {aseguradora.estatus_aseguradora === 'Activo' ? (
                                            <>
                                                <ToggleRight 
                                                    className="w-4 h-4 sm:w-5 h-5" 
                                                    style={{ color: '#22C55E' }} // Verde para activo
                                                />
                                                <span className="text-green-600 dark:text-green-400">{aseguradora.estatus_aseguradora}</span>

                                            </>
                                            
                                        ) : (
                                            <>
                                                <ToggleLeft 
                                                    className="w-4 h-4 sm:w-5 h-5" 
                                                    style={{ color: '#6B7280' }} 
                                                />
                                                <span className="text-gray-500 dark:text-gray-400">
                                                    {aseguradora.estatus_aseguradora}
                                                </span>
                                            </>
                                        )}
                                    </button>
                                </td>

                                <td className="py-2 sm:py-4 px-2 text-right whitespace-nowrap space-x-1">
                                    <button 
                                        onClick={() => {
                                            setAseguradoraEditar(aseguradora);
                                            setEditar(true);
                                        }}
                                        title='Editar'
                                        className={`p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors inline-block 
                                            ${darkMode 
                                            ? 'bg-gray-800 hover:bg-gray-700' 
                                            : 'bg-gray-100 hover:bg-gray-200'
                                            }`}
                                    >
                                    <SquarePen 
                                        className="w-3 h-3 sm:w-4 h-4" 
                                        style={{ color: '#3E1DE2' }} // Amarillo brillante (Yellow-500 de Tailwind)
                                    />
                                    </button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                            <td colSpan="7" className="py-8 text-center text-gray-500 italic text-xs sm:text-sm">
                                No se encontraron usuarios
                            </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
        <AgregarAseg
            isOpen = {agregarAseguradora}
            onClose = {() => setAgregarAseguradora(false)}
            darkMode = {darkMode}
        />
        <EditarAseg
            isOpen={editar}
            onClose={() => setEditar(false)}
            darkMode={darkMode}
            aseguradoraEditar={aseguradoraEditar}
            recargarEditar={cargarAseguradora}
        />
    </div>
  );
};

export default VistaAseguradora;