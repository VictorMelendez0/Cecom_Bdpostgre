import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    X, Menu, Sun, Moon, ToggleRight, ToggleLeft, SquarePen, 
} from 'lucide-react'
import KPIUnidades from '../../components/KPIUnidades';
import Sidebar from '../../components/Sidebar';
import { cambiarEstadoServicio, getServicios, getTiposServicios } from '../../services/serviciosService';
import AgregarServicio from './AgregarServicios';
import EditarServicio from './EditarServicios';


const coloresTipos = (tipo, darkMode) => {

    const mapas = {
        Privado: {
            bg: darkMode
                ? 'bg-amber-950/30 border border-transparent'
                : 'bg-amber-100 border border-amber-300',
            text: darkMode
                ? 'text-amber-400'
                : 'text-amber-700'
        },
        IMSS: {
            bg: darkMode
                ? 'bg-emerald-950/30 border border-transparent'
                : 'bg-emerald-100 border border-emerald-300',
            text: darkMode
                ? 'text-emerald-400'
                : 'text-emerald-700'
        },
        IKE: {
            bg: darkMode
                ? 'bg-rose-950/30 border border-transparent'
                : 'bg-rose-100 border border-rose-300',
            text: darkMode
                ? 'text-rose-400'
                : 'text-rose-700'
        },
        Club: {
            bg: darkMode
                ? 'bg-lime-950/30 border border-transparent'
                : 'bg-lime-100 border border-lime-300',
            text: darkMode
                ? 'text-lime-400'
                : 'text-lime-700'
        },
        Evento: {
            bg: darkMode
                ? 'bg-blue-950/30 border border-transparent'
                : 'bg-blue-100 border border-blue-300',
            text: darkMode
                ? 'text-blue-400'
                : 'text-blue-700'            
        },

    };

    return mapas[tipo] || {
        bg: darkMode 
            ? 'bg-gray-800 border border-gray-700' 
            : 'bg-gray-100 border border-gray-300',
        text: darkMode 
            ? 'text-gray-400' 
            : 'text-gray-600'
    }
};

const VistaServicios= () => {

    const navigate = useNavigate();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window === 'undefined') return false;
        const savedTheme = localStorage.getItem('app-theme');
        if (savedTheme === 'dark') return true;
        if (savedTheme === 'light') return false;
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

    const [servicio, setServicio] = useState([]);
    const actualizandoRef = useRef(false);
    const [agregarServicio, setAgregarServicio] = useState(false);
    const [editar, setEditar] = useState(false);
    const [servicioEditar, setServicioEditar] = useState(null);
    const [tiposServicios, setTiposServicios] = useState([]);
    const [filtroTipo, setFiltroTipo] = useState('TODOS');

    const handleNavigation = (path) => navigate(path);
    const setTheme = (isDark) => {
        localStorage.setItem('app-yheme', isDark ? 'dark' : 'light');
        setDarkMode(isDark);
    };

    const toggleTheme = () => setTheme(!darkMode);

    const serviciosFiltrados = filtroTipo === 'TODOS'
        ? servicio
        : servicio.filter(
            (item) => 
                item.tipos_serv === filtroTipo
        );

    
    const toggleEstadoServicios = async (service) => {

        try {
            actualizandoRef.current = true;

            const nuevoActivo = !service.activo;

            setServicio(prev =>
                prev.map(s =>

                    s.id_servicio_prestado === service.id_servicio_prestado
                        ? {
                            ...s,
                            activo: nuevoActivo,
                            estatus_servicio: nuevoActivo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : s
                )
            );

            await cambiarEstadoServicio(
                service.id_servicio_prestado,
                nuevoActivo
            );

            console.log("Actualizado");

        } catch (error) {

            console.error(error);

            setServicio(prev =>
                prev.map(s =>
                    s.id_servicio_prestado === service.id_servicio_prestado
                        ? {
                            ...s,
                            activo: service.activo,
                            estatus_servicio: service.activo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : s
                )
            );
        } finally {

            setTimeout(() => {
                actualizandoRef.current = false;
            }, 1500);
        }
    };

    const cargarServicios = async () => {

        if (actualizandoRef.current) return;

        try{

            const data = await getServicios();

            setServicio(data.service ?? []);

        } catch (error) {

            console.error(error);
            setServicio([]);
        }
    };

    const cargarTiposServicios = async () => {
        try {
            const data = await getTiposServicios();

            setTiposServicios(data.tiposServ ?? []);

        } catch (error) {
            console.error('Error al cargar tipos de servicio:', error);
            setTiposServicios([]);
        }
    };

    useEffect(() => {

        cargarServicios();
        cargarTiposServicios();

        const actualizacion = setInterval(() => {
            cargarServicios();
        }, 5000)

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
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className={`p-2 rounded-lg sm:rounded-xl border-2 lg:hidden 
                                ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}
                        >
                            <Menu className="flex items-center gap-2 sm:gap-4 min-w-0"/>
                        </button>
                        
                        <div className="min-w-0">
                            <h2 className={`text-lg sm:text-2xl md:text-3xl font-bold 
                                ${darkMode ? 'text-white' : 'text-gray-950'}`}
                            >
                                Configuración de servicios
                            </h2>
                            <p className={`text-xs sm:text-sm 
                                ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}
                            >
                                Gestion de catalogo de servicios proporcionados
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-2 md:gap-3 shrink-0">

                        <KPIUnidades darkMode={darkMode}/>
                        <button
                            onClick={toggleTheme}
                            className={`p-2 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl border-2 cursor-pointer 
                                ${darkMode 
                                    ? 'bg-gray-800 border-gray-700 text-yellow-400' 
                                    : 'bg-white border-gray-300 text-gray-600'}`}
                        >
                            {darkMode ? <Sun className="w--4 h-4 sm:w-5 sm:h-5"/> : <Moon className="w--4 h-4 sm:w-5 sm:h-5"/>}
                        </button>
                    </div>
                </header>

                <div className="felx-1 p-3 sm:p4 md:p-8 overflow-auto">

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">

                        <button
                            onClick={() => setAgregarServicio(true)}
                            title='Agregar servicio'
                            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  
                                ${darkMode 
                                    ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                    : 'text-white bg-slate-700 hover:bg-slate-500'}`}
                        >
                            Agregar servicio +
                        </button>
                        
                        <div className="mt-4 flex items-center gap3">

                            <label  className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                Filtrar por tipo
                            </label>

                            <select
                                value={filtroTipo}
                                onChange={(e) => setFiltroTipo(e.target.value)}
                                className={`px-3 py-2 rounded-xl text-sm border outline-none ${
                                    darkMode
                                        ? 'bg-gray-800 border-gray-700 text-white'
                                        : 'bg-white border-gray-300 text-gray-800'
                                }`}
                            >
                                <option value="TODOS"
                                    className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                >
                                    Todos los tipos
                                </option>

                                {tiposServicios.map((tipo, index) => (
                                    <option
                                        key={tipo.id_tipo_servicio ?? index}
                                        value={tipo.nombre}
                                        className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}                                        
                                    >
                                        {tipo.nombre}
                                    </option>
                                ))}
                            </select>                                  

                        </div>
                    </div>

                    {/*Tabla Servicios*/}
                    <div className="p-4 overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4 md:mx-0 md:px-0">

                        <table className="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                                <tr className="text-[9px] sm:text-[10px] uppercase tracking-widest border-b border-gray-800">
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Institución</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Nomnbre del servicio</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Costo base</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Costo/KM</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Tiempo espera (cortecia)</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Costo espera</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>activo</th>
                                    <th className={`pb-3 sm:pb-4 font-bold text-right px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Acciones</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-800/50">

                                {serviciosFiltrados?.length > 0 ? serviciosFiltrados.map((service) => {

                                        const estilos = coloresTipos(service.tipos_serv, darkMode);

                                        return (
                                
                                        <tr 
                                            key={service.id_servicio_prestado ?? `servicio-${index}`}
                                            className={`group transition-colors ${
                                                darkMode ? 'hover:bg-gray-800/30 border-gray-800' : 'hover:bg-gray-50 border-gray-100'
                                            } border-b`}
                                        >
                                            {/*Columna Institucion*/}
                                            <td className="py-2 sm:py-4 px-2 text-[10px] sm:text-xs">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium ${estilos.bg} ${estilos.text}`}>
                                                    {service.tipos_serv}
                                                </span>
                                            </td>

                                            {/*Columna nombre*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {service.nombre}
                                            </td>

                                            {/*Columna costo*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                <p >$ {service.costo_base}</p>
                                            </td>

                                            {/*Columna costo km*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                               <p >$ {service.costo_km}</p> 
                                            </td>

                                            {/*columna tiempo espera*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                <p>{service.horas_espera} min</p>
                                            </td>

                                            {/*Columna costo espera*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                <p>$ {service.costo_espera}</p>
                                            </td>

                                            {/*Columna activo*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                <button
                                                    title='Activar / Desactivar'
                                                    onClick={() => toggleEstadoServicios(service)}
                                                    className={`inline-flex items-center justify-center gap-2 p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors text-[10px] sm:text-xs font-medium
                                                        ${darkMode 
                                                            ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                                                            : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                        }`}
                                                >
                                                    {service.estatus_servicio === 'Activo' ? (
                                                        <>
                                                            <ToggleRight 
                                                                className="w-4 h-4 sm:w-5 h-5" 
                                                                style={{ color: '#22C55E' }}
                                                            />
                                                            <span className="text-green-600 dark:text-green-400">{service.estatus_servicio}</span>

                                                        </>
                                                        
                                                    ) : (
                                                        <>
                                                            <ToggleLeft 
                                                                className="w-4 h-4 sm:w-5 h-5" 
                                                                style={{ color: '#6B7280' }} 
                                                            />
                                                            <span className="text-gray-500 dark:text-gray-400">
                                                                {service.estatus_servicio}
                                                            </span>
                                                        </>
                                                    )}
                                                </button>
                                            </td>

                                            {/*Columna acciones*/}
                                            <td className="py-4 px-2 text-right whitespace-nowrap">
                                                <button
                                                    onClick={() => {
                                                        setServicioEditar(service);
                                                        setEditar(true);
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

                                        );
                                    }) : (

                                        <tr>
                                            <td 
                                                colSpan="8"
                                                className="py-8 text-center text-gray-500 italic text-sm"
                                            >
                                                No se encontraron servicios de ese tipo
                                            </td>
                                        </tr>
                                    )
                                }                          

                            </tbody>
                        </table>
                    </div>
                </div>

            </main>
            <AgregarServicio
                isOpen={agregarServicio}
                onClose={() => setAgregarServicio(false)}
                darkMode={darkMode}
            />
            <EditarServicio
                isOpen={editar}
                onClose={() => setEditar(false)}
                servicioEditar={servicioEditar}
                darkMode={darkMode}
                recargarEditar={cargarServicios}
            />
        </div>
    );

};

export default VistaServicios;