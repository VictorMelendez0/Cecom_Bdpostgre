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
import { getUsuarios, cambiarEstadoUsuario } from '../../services/usuariosService';
import PantallaAgregarUsuario from './PantallaAgregar';
import EditarUsuario from './EditarUsuario';
import CambiarPassword from './CambiarPass';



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

const VistaUsuario = () => {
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
  const [usuarios, setUsuarios] = useState([]);
  const actualizandoRef = useRef(false);
  const [agregarUsuario, setAgregarUsuario] = useState(false);
  const [editar, setEditar] = useState(false);
  const [usuarioEditar, setUsuarioEditar] = useState(null); 
  const [modificarPass, setModificarPass] =useState(null);

  const handleNavigation = (path) => navigate(path);
  const setTheme = (isDark) => {
    localStorage.setItem('app-theme', isDark ? 'dark' : 'light');
    setDarkMode(isDark);
  };
  const toggleTheme = () => setTheme(!darkMode);

    const toggleEstadoUsuario = async (usuario) => {

        try {

            actualizandoRef.current = true;

            const nuevoActivo = !usuario.activo;

            setUsuarios(prev =>

                prev.map(u =>

                    u.id === usuario.id
                        ? {
                            ...u,
                            activo: nuevoActivo,
                            estatus_usuario: nuevoActivo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : u
                )
            );

            await cambiarEstadoUsuario(
                usuario.id,
                nuevoActivo
            );

            console.log("Actualizado");

        } catch (error) {

            console.error(error);

            setUsuarios(prev =>

                prev.map(u =>

                    u.id === usuario.id
                        ? {
                            ...u,
                            activo: usuario.activo,
                            estatus_usuario: usuario.activo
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

    const cargarUsuarios = async () => {

        if (actualizandoRef.current) return;

        
        try {

            const data = await getUsuarios();

            setUsuarios(data.usuarios);

        } catch (error) {
            
            console.error(error);
        }
    };

  // Efecto para el reloj
  useEffect(() => {

    const reloj = setInterval(() => {
      setHora(new Date().toLocaleTimeString());
    }, 1000);

    cargarUsuarios();

    const actualizacion = setInterval(() => {
        cargarUsuarios();
    }, 10000)

    return () => {
        
        clearInterval(reloj);
        clearInterval(actualizacion);
    };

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
                <h2 className={`text-lg sm:text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-950'}`}>Configuración de Usuarios</h2>
                <p className={`text-xs sm:text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Gestión de usuarios del sistema</p>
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
                        onClick={() => setAgregarUsuario(true)}
                        title='Agregar Usuario'
                        className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  ${darkMode
                            ? 'text-white bg-blue-900 hover:bg-blue-800' : 'text-white bg-slate-700 hover:bg-slate-500'}`}
                    >
                        Agregar +
                    </button>
                

                {/*Tabla usuarios*/}
                <div className="p-4 overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4 md:mx-0 md:px-0">
                    
                    <table className="w-full text-left border-collapse min-w-[600px]"> 
                        <thead>
                        <tr className="text-gray-500 text-[9px] sm:text-[10px] uppercase tracking-widest border-b border-gray-800">
                            <th className="pb-3 sm:pb-4 font-bold px-2">Nombre</th>
                            <th className="pb-3 sm:pb-4 font-bold px-2">Usuario</th>
                            <th className="pb-3 sm:pb-4 font-bold px-2">Rol</th>
                            <th className="pb-3 sm:pb-4 font-bold px-2">Acceso</th>
                            <th className="pb-3 sm:pb-4 font-bold px-2">Estado</th>
                            <th className="pb-3 sm:pb-4 font-bold text-right px-2">Acciones</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/50">
                        {usuarios.length > 0 ? usuarios.map((usuario, index) => (
                            <tr key={usuario.id} className="group hover:bg-gray-800/30 transition-colors">

                                {/* Nombre: Siempre visible (negro en claro, blanco en oscuro) */}
                                <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                {usuario.nombre}
                                </td>

                                {/* Usuario: Gris claro en oscuro, gris oscuro en claro */}
                                <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                {usuario.usuario}
                                </td>

                                {/* Rol: Badge (mantienen colores pastel porque ya son legibles) */}
                                <td className="py-2 sm:py-4 px-2">
                                <span className={`px-2 py-0.5 sm:py-1 rounded-md text-[8px] sm:text-[10px] font-bold ${
                                    usuario.rol === 'SUPER-ADMIN'
                                    ? 'bg-red-500/10 text-red-500' 
                                    : 'bg-blue-500/10 text-blue-500'
                                }`}>
                                    {usuario.rol}
                                </span>
                                </td>

                                {/* Acceso*/}

                                <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs truncate ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                    {usuario.ultimo_acceso 
                                        ? new Date(usuario.ultimo_acceso).toLocaleDateString('es-MX',{
                                            day: '2-digit', month: '2-digit', year: 'numeric',
                                            hour: '2-digit', minute: '2-digit', hour12: false
                                        }): 'sin acceso'}
                                </td>

                                {/* Estado */}
                                <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                    <button
                                        title='Activar / Desactivar'
                                        onClick={() => toggleEstadoUsuario(usuario)}
                                        className={`inline-flex items-center justify-center gap-2 p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors text-[10px] sm:text-xs font-medium
                                            ${darkMode 
                                                ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                            }`}
                                    >
                                        {usuario.estatus_usuario === 'Activo' ? (
                                            <>
                                                <ToggleRight 
                                                    className="w-4 h-4 sm:w-5 h-5" 
                                                    style={{ color: '#22C55E' }} // Verde para activo
                                                />
                                                <span className="text-green-600 dark:text-green-400">{usuario.estatus_usuario}</span>

                                            </>
                                            
                                        ) : (
                                            <>
                                                <ToggleLeft 
                                                    className="w-4 h-4 sm:w-5 h-5" 
                                                    style={{ color: '#6B7280' }} 
                                                />
                                                <span className="text-gray-500 dark:text-gray-400">
                                                    {usuario.estatus_usuario}
                                                </span>
                                            </>
                                        )}
                                    </button>
                                </td>

                                <td className="py-2 sm:py-4 px-2 text-right whitespace-nowrap space-x-1">
                                    <button 
                                        onClick={() => {
                                            setUsuarioEditar(usuario);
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
                                    <button 
                                        onClick={() => {
                                            setUsuarioEditar(usuario)
                                            setModificarPass(true);
                                        }}
                                        title='Cambiar contraseña'
                                        className={`p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors inline-block 
                                            ${darkMode 
                                            ? 'bg-gray-800 hover:bg-gray-700' 
                                            : 'bg-gray-100 hover:bg-gray-200'
                                            }`}
                                    >
                                    <KeyRound 
                                        className="w-3 h-3 sm:w-4 h-4" 
                                        style={{ color: '#EAB308' }} // Amarillo brillante (Yellow-500 de Tailwind)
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
        <PantallaAgregarUsuario
            isOpen = {agregarUsuario}
            onClose = {() => setAgregarUsuario(false)}
            darkMode = {darkMode}
        />
        <EditarUsuario
            isOpen={editar}
            onClose={() => setEditar(false)}
            usuarioEditar={usuarioEditar}
            darkMode={darkMode}
            recargarUsuarios={cargarUsuarios}
        />
        <CambiarPassword
            isOpen={modificarPass}
            onClose={() => setModificarPass(false)}
            darkMode={darkMode}
            usuarioEditar={usuarioEditar}
        />

    </div>
  );
};

export default VistaUsuario;