import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    X, Menu, Sun, Moon, ToggleRight, ToggleLeft, SquarePen, 
} from 'lucide-react'
import KPIUnidades from '../../components/KPIUnidades';
import Sidebar from '../../components/Sidebar';
import { cambiarEstadoTipos, getTiposActivos } from '../../services/tiposactService';
import AgregarTipo from './AgregarTipos';
import EditarTipo from './EditarTipos';

const VistaTiposAct = () => {

    const navigate = useNavigate();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window === 'undefined') return false;
        const savedTheme = localStorage.getItem('app-theme');
        if (savedTheme === 'dark') return true;
        if (savedTheme === 'light') return false;
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

    const [tipoActivo, setTipoActivo] = useState([]);
    const actualizandoRef = useRef(false);
    const [agregarTipo, setAgregarTipo] = useState(false);
    const [editar, setEditar] = useState(null);
    const [tipoEditar, setActivoEditar] = useState(null);

    const handelNavigation = (path) => navigate(path);
    const setTheme = (isDark) => {
        localStorage.setItem('app-theme', isDark ? 'dark' : 'light');
        setDarkMode(isDark);
    };

    const toggleTheme = () => setTheme(!darkMode);

    //Aqui va el apartado de estado
    const toggleEstadoTipos = async (tipo) => {

        try {
            actualizandoRef.current = true;

            const nuevoActivo = !tipo.activo;

            setTipoActivo(prev => 

                prev.map(t =>

                    t.id_tipo_activo === tipo.id_tipo_activo
                        ? {
                            ...t,
                            activo: nuevoActivo,
                            estatus_tipos: nuevoActivo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : t
                )
            );

            await cambiarEstadoTipos(
                tipo.id_tipo_activo,
                nuevoActivo
            );

            console.log("Actualizado");

        } catch (error) {
            
            console.error(error);

            setTipoActivo(prev => 

                prev.map(t =>
                    t.id_tipo_activo === tipo.id_tipo_activo
                        ? {
                            ...t,
                            activo: tipo.activo,
                            estatus_tipo: tipo.activo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : t
                )
            );
        } finally {

            setTimeout(() =>{
                actualizandoRef.current = false;
            }, 1500);
        }
    };

    const cargarTipos = async () => {

        if (actualizandoRef.current) return;

        try {

            const data = await getTiposActivos();

            setTipoActivo(data.tipo);

        } catch (error) {

            console.error(error);
        }
    };

    useEffect(() => {

        cargarTipos();

        const actualizacion = setInterval(() => {
            cargarTipos();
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
                                Configuración de tipos de activos
                            </h2>
                            <p className={`text-xs sm:text-sm 
                                ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}
                            >
                                Gestion de catálogo de tipos de activos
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
                            onClick={() => setAgregarTipo(true)}
                            title='Agregar tipo'
                            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  
                                ${darkMode 
                                    ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                    : 'text-white bg-slate-700 hover:bg-slate-500'}`}
                        >
                            Agregar tipo +
                        </button>
                    </div>

                    {/*Tabla lugares*/}
                    <div className="p-4 overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4 md:mx-0 md:px-0">

                        <table className="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                                <tr className="text-gray-500 text-[9px] sm:text-[10px] uppercase tracking-widest border-b border-gray-800">
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Nombre</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Prefijo</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Ultimo numero</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Activo</th>
                                    <th className={`pb-3 sm:pb-4 font-bold text-right px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Acciones</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-800/50">
                                
                                {tipoActivo.length > 0 ? tipoActivo.map((tipo, index) => (
                                    <tr key={tipo.id_tipo_activo} className="group hover:bg-gray-800/30 transition-colors">

                                        {/*Columna nombre*/}
                                        <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                            {tipo.nombre}
                                        </td>

                                        {/*Columna Prefijo*/}
                                        <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                            {tipo.prefijo}
                                        </td>

                                        {/*Columna ultimo numero*/}
                                        <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                            {tipo.ultimo_numero}
                                        </td>

                                        {/* Estado activo tipo */}
                                        <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                            <button
                                                title='Activar / Desactivar'
                                                onClick={() => toggleEstadoTipos(tipo)}
                                                className={`inline-flex items-center justify-center gap-2 p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors text-[10px] sm:text-xs font-medium
                                                    ${darkMode 
                                                        ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                                                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                    }`}
                                            >
                                                {tipo.estatus_tipos === 'Activo' ? (
                                                    <>
                                                        <ToggleRight 
                                                            className="w-4 h-4 sm:w-5 h-5" 
                                                            style={{ color: '#22C55E' }} // Verde para activo
                                                        />
                                                        <span className="text-green-600 dark:text-green-400">
                                                            {tipo.estatus_tipos}
                                                        </span>
                                                    </>                                                    
                                                ) : (
                                                    <>
                                                        <ToggleLeft 
                                                            className="w-4 h-4 sm:w-5 h-5" 
                                                            style={{ color: '#6B7280' }} 
                                                        />
                                                        <span className="text-gray-500 dark:text-gray-400">
                                                            {tipo.estatus_tipos}
                                                        </span>
                                                    </>
                                                )}
                                            </button>
                                        </td>

                                        <td className="py-2 sm:py-4 px-2 text-right whitespace-nowrap space-x-1">
                                            <button 
                                                onClick={() => {
                                                    setActivoEditar(tipo);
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
                                                style={{ color: '#3E1DE2' }} 
                                            />
                                            </button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="7" className="py-8 text-center text-gray-500 italic text-xs sm:text-sm">
                                            No se encontraron tipos de activos
                                        </td>
                                    </tr>
                                )
                            }                            
                            </tbody>
                        </table>
                                        
                    </div>

                </div>

            </main>
            <AgregarTipo
                isOpen={agregarTipo}
                onClose={() => setAgregarTipo(false)}
                darkMode={darkMode}
            />
            <EditarTipo
                isOpen={editar}
                onClose={() => setEditar(false)}
                darkMode={darkMode}
                tiposEditar={tipoEditar}
                recargarEditar={cargarTipos}
            />
        </div>

    )
};

export default VistaTiposAct;
