import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    X, Menu, Sun, Moon, ToggleRight, ToggleLeft, SquarePen, 
} from 'lucide-react'
import KPIUnidades from '../../components/KPIUnidades';
import Sidebar from '../../components/Sidebar';
import { cambiarEstadoUbicacion, getUbicaciones } from '../../services/ubicacionService';
import AgregarLugar from './AgregarLugar';
import EditarLugar from './EditarLugar';

const VistaLugaresPf = () => {

    const navigate = useNavigate();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window === 'undefined') return false;
        const savedTheme = localStorage.getItem('app-theme');
        if (savedTheme === 'dark') return true;
        if (savedTheme === 'light') return false;
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

    const [lugar, setLugar] = useState([]);
    const actualizandoRef = useRef(false);
    const [agregarLugar, setAgregarLugar] = useState(false);
    const [editar, setEditar] = useState(false);
    const [lugarEditar, setLugarEditar] = useState(null);
    const [filtroTipo, setFiltroTipo] = useState('TODOS');

    const handelNavigation = (path) => navigate(path);
    const setTheme = (isDark) => {
        localStorage.setItem('app-theme', isDark ? 'dark' : 'light');
        setDarkMode(isDark);
    };
    const toggleTheme = () => setTheme(!darkMode);

    const tiposLugar = [...new Set(lugar.map(u => u.tipo).filter(Boolean))];

    const lugaresFiltrados = filtroTipo === 'TODOS'
        ? lugar
        : lugar.filter(u => u.tipo === filtroTipo);

    const abrirMaps = (ubicacion) => {

        const direccionCompuesta = [
            ubicacion.nombre,
            ubicacion.direccion,
            ubicacion.municipio,
            ubicacion.estado
        ]
            .filter(Boolean)
            .join(", ")
        
        const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(direccionCompuesta)}&travelmode-driving`;

        window.open(url, "_blank", "noopener,noreferrer");
    };

    const toggleEstadoLugar = async (ubicacion) => {

        try {
            actualizandoRef.current = true;

            const nuevoActivo = !ubicacion.activo;

            setLugar(prev =>

                prev.map(u => 

                    u.id_ubicacion === ubicacion.id_ubicacion
                        ? {
                            ...u,
                            activo: nuevoActivo,
                            estatus_ubicacion: nuevoActivo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : u
                )
            );

            await cambiarEstadoUbicacion(
                ubicacion.id_ubicacion,
                nuevoActivo
            );

            console.log("Actualizado");

        } catch (error) {

            console.error(error);

            setLugar(prev =>
                
                prev.map(u =>
                    u.id_ubicacion === ubicacion.id_ubicacion
                        ? {
                            ...u,
                            activo: ubicacion.activo,
                            estatus_ubicacion: ubicacion.activo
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

    const cargarLugar = async () => {

        if (actualizandoRef.current) return;

        try {

            const data = await getUbicaciones();

            setLugar(data.ubicacion);

        } catch (error) {

            console.error(error);
        }
    };

    useEffect(() => {

        cargarLugar();

        const actualizacion = setInterval(() => {
            cargarLugar();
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
                            <Menu className="w-4 h-4 sm:w-5 sm:h-5"/>
                        </button>
                        <div className="min-w-0">
                            <h2 className={`text-lg sm:text-2xl md:text-3xl font-bold 
                                ${darkMode ? 'text-white' : 'text-gray-950'}`}
                            >
                                Configuración de lugares o puntos fijos 
                            </h2>
                            <p className={`text-xs sm:text-sm 
                                ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}
                            >
                                Gestion de catálogo de lugares y puntos fijos registrados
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
                            {darkMode ? <Sun className="w-4 h-4 sm:w-5 sm:h-5"/> : <Moon className="w-4 h-4 sm:w-5 sm:h-5"/>}
                        </button>
                    </div>
                </header>

                <div className="flex-1 p-3 sm:p-4 md:p-8 overflow-auto">

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">

                        <button 
                            onClick={() => setAgregarLugar(true)}
                            title='Agregar Lugar'
                            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  
                                ${darkMode 
                                    ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                    : 'text-white bg-slate-700 hover:bg-slate-500'}`}
                        >
                            Agregar lugar +
                        </button>
                        
                        <div className="mt-4 flex items-center gap-3">
                            <label className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                Filtar por tipo:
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
                                <option value="TODOS">Todos</option>

                                {tiposLugar.map((tipo) => (
                                    <option key={tipo} value={tipo}>
                                        {tipo}
                                    </option>
                                ))}
                            </select>
                        </div>
                                                            
                    </div>                    

                    {/*Tabla lugares*/}
                    <div className="p-4 overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4 md:mx-0 md:px-0">

                        <table className="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                                <tr className="text-gray-500 text-[9px] sm:text-[10px] uppercase tracking-widest border-b border-gray-800">
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Nombre</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Clave</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Tipo de lugar</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Direccion del lugar</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Estado</th>
                                    <th className={`pb-3 sm:pb-4 font-bold text-right px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Acciones</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-800/50">
                                {lugar.length > 0 ? (lugaresFiltrados.map((ubicacion) => (

                                        <tr
                                            key={ubicacion.id_ubicacion}
                                            className={`group transition-colors ${
                                                darkMode ? 'hover:bg-gray-800/30 border-gray-800' : 'hover:bg-gray-50 border-gray-100'
                                            } border-b`}
                                        >
                                            {/*Columna nombre*/}
                                            <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {ubicacion.nombre}
                                            </td>

                                            {/*Columna clave*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {ubicacion.clave}
                                            </td>

                                            {/*Columna Tipo de lugar*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                {ubicacion.tipo}
                                            </td>

                                            {/*Columna direccion compuesta*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                
                                                <button
                                                    onClick={() => abrirMaps(ubicacion)}
                                                    title="Abrir en Google Maps"
                                                    className="cursor-pointer"
                                                >
                                                    <span>
                                                        {[ubicacion.direccion, ubicacion.municipio, ubicacion.estado]
                                                            .filter(Boolean)
                                                            .join(", ")
                                                        }
                                                    </span>                                                    
                                                </button>                                                    
                                            </td>

                                            {/*Columna de estado*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                <button
                                                    title='Activar / Desactivar'
                                                    onClick={() => toggleEstadoLugar(ubicacion)}
                                                    className={`inline-flex items-center justify-center gap-2 p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors text-[10px] sm:text-xs font-medium
                                                        ${darkMode 
                                                            ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                                                            : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                        }`}
                                                >
                                                    {ubicacion.estatus_ubicacion === 'Activo' ? (
                                                        <>
                                                            <ToggleRight
                                                                className="w-4 h-4 sm:w-5 sm:h-5"
                                                                style={{ color: '#22C55E'}}
                                                            />
                                                            <span className="text-green-600 dark:text-green-400">
                                                                {ubicacion.estatus_ubicacion}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <ToggleLeft
                                                                className="w-4 h-4 sm:w-5 sm:h-5"
                                                                style={{ color: '#6B7280' }}
                                                            />
                                                            <span className="text-green-600 dark:text-gray-400">
                                                                {ubicacion.estatus_ubicacion}
                                                            </span>

                                                        </>
                                                    )}
                                                </button>
                                            </td>

                                            {/*Columna acciones*/}
                                            <td className="py-2 sm:py-4 px-2 text-right whitespace-nowrap space-x-1">
                                                <button 
                                                    onClick={() => {
                                                        setLugarEditar(ubicacion);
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

                                        ))
                                    ) : (
                                        <tr>
                                            <td 
                                                colSpan="7"
                                                className="py-8 text-center text-gray-500 italic text-sm"
                                            >
                                                No se encontraron lugares o puntos fijos de este tipo
                                            </td>
                                        </tr>
                                    )
                                }
                            </tbody>
                        </table>
                    </div>
                
                </div>


            </main>
            <AgregarLugar
                isOpen = {agregarLugar}
                onClose={() => setAgregarLugar(false)}
                darkMode={darkMode}
            />
            <EditarLugar
                isOpen={editar}
                onClose={() => setEditar(false)}
                darkMode={darkMode}
                lugarEditar={lugarEditar}
                recargarEditar={cargarLugar}
            />
        </div>
    );
};

export default VistaLugaresPf;
