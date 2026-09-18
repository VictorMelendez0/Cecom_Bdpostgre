import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    X, Menu, Sun, Moon, ToggleRight, ToggleLeft, SquarePen, 
} from 'lucide-react'
import KPIUnidades from '../../components/KPIUnidades';
import Sidebar from '../../components/Sidebar';
import { cambiarEdtadoActivo, getActivos } from '../../services/activosService';
import { getTiposActivos } from '../../services/tiposactService';
import AgregarActivo from './AgregarActivo';
import EditarActivo from './EditarActivos';




const VistaActivos = () => {

    const navigate = useNavigate();
    
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window === 'undefined') return false;
        const savedTheme = localStorage.getItem('app-theme');
        if (savedTheme === 'dark') return true;
        if (savedTheme === 'light') return false;
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

    const [activo, setActivo] = useState([]);
    const actualizandoRef = useRef(false);
    const [agregarActivo, setAgregarActivo] = useState(false);
    const [editar, setEditar] = useState(false);
    const [activoEditar, setActivoEditar] = useState(null);
    const [tiposActivos, setTiposActivos] = useState([]);
    const [filtroTipo, setFiltroTipo] = useState('TODOS');

    const handleNavigation = (path) => navigate(path);
    const setTheme = (isDark) => {
        localStorage.setItem('app-theme', isDark ? 'dark' : 'light');
        setDarkMode(isDark);
    };

    const toggleTheme = () => setTheme(!darkMode);


    const activosFiltrados = filtroTipo === 'TODOS'
        ? activo
        : activo.filter(
            (item) =>
                Number(item.id_tipo_activo) === Number(filtroTipo)
        );

    
    const toggleEstadoActivos = async (material) => {

        try {
            actualizandoRef.current = true;

            const nuevoActivo = !material.activo;

            setActivo(prev => 
                prev.map(a => 

                    a.id_activo === material.id_activo
                        ? {
                            ...a,
                            activo: nuevoActivo,
                            estatus_activo: nuevoActivo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : a
                )
            );

            await cambiarEdtadoActivo(
                material.id_activo,
                nuevoActivo
            );

            console.log("Actualizado");

        } catch (error) {

            console.error(error);

            setActivo(prev => 

                prev.map(a =>
                    a.id_activo === material.id_activo
                        ? {
                            ...a,
                            activo: material.activo,
                            estatus_activo: material.activo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : a
                )
            );
        } finally {

            setTimeout(() => {
                actualizandoRef.current = false;
            }, 1500);
        }
    };
    
    
    const cargarActivo = async () => {

        if (actualizandoRef.current) return;

        try {

            const data = await getActivos();

            setActivo(data.material ?? []);

        } catch (error) {

            console.error(error);
            setActivo([]);
        }
    };
    
    const cargarTiposActivos = async () => {
        try {
            const data = await getTiposActivos();

            setTiposActivos(data.tipo ?? []);
        } catch (error) {
            console.error('Error al cargar tipos de activos:', error);
            setTiposActivos([]);
        }
    };

    useEffect(() => {

        cargarActivo();
        cargarTiposActivos();

        const actualizacion = setInterval(() => {
            cargarActivo();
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
                                Configuración de activos
                            </h2>
                            <p className={`text-xs sm:text-sm 
                                ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}
                            >
                                Gestion de catalogo de material, equipo y equipo extra disponible.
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
                            onClick={() => setAgregarActivo(true)}
                            title='Agregar activo'
                            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  
                                ${darkMode 
                                    ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                    : 'text-white bg-slate-700 hover:bg-slate-500'}`}
                        >
                            Agregar activo +
                        </button>

                        {/*Aqui va el filtro */}
                        <div className="mt-4 flex items-center gap3">
                            <label className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                               Filtrar por tipo:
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
                                <option value="TODOS">Todos los tipos</option>

                                {tiposActivos.map((tipo) => (
                                    <option
                                        key={tipo.id_tipo_activo}
                                        value={tipo.id_tipo_activo}
                                    >
                                        {tipo.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                        
                    </div>

                    {/*Tabla activos*/}
                    <div className="p-4 overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4 md:mx-0 md:px-0">

                        <table  className="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                                <tr className="text-gray-500 text-[9px] sm:text-[10px] uppercase tracking-widest border-b border-gray-800">
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Nombre</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Clave</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Tipo de activo</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Marca</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Cantidad</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Estatus</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>activo</th>
                                    <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Observaciones</th>
                                    <th className={`pb-3 sm:pb-4 font-bold text-right px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Acciones</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-800/50">
                                
                                {activosFiltrados?.length > 0 ? (activosFiltrados.map((material) => (

                                        <tr
                                            key={material.id_activo}
                                            className={`group transition-colors ${
                                                darkMode ? 'hover:bg-gray-800/30 border-gray-800' : 'hover:bg-gray-50 border-gray-100'
                                            } border-b`}
                                        >
                                            {/*Columna Nombre*/}
                                            <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {material.nombre}
                                            </td>

                                            {/*Columna clave*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {material.clave}
                                            </td>

                                            {/*Columna tipo material*/}
                                            
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {material.nombre_tipo}
                                            </td>

                                            {/*Columna marca*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {material.marca}
                                            </td>

                                            {/*Columna cantidad*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {material.cantidad}
                                            </td>
                                            
                                            {/*Columna estatus*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {material.estatus}
                                            </td>

                                            {/*Columna activo*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                <button
                                                    title='Activar / Desactivar'
                                                    onClick={() => toggleEstadoActivos(material)}
                                                    className={`inline-flex items-center justify-center gap-2 p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors text-[10px] sm:text-xs font-medium
                                                        ${darkMode 
                                                            ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                                                            : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                        }`}
                                                >
                                                    {material.estatus_activo === 'Activo' ? (
                                                        <>
                                                            <ToggleRight
                                                                className="w-4 h-4 sm:w-5 sm:h-5"
                                                                style={{ color: '#22C55E'}}
                                                            />
                                                            <span className="text-green-600 dark:text-green-400">
                                                                {material.estatus_activo}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <ToggleLeft
                                                                className="w-4 h-4 sm:w-5 sm:h-5"
                                                                style={{ color: '#6B7280' }}
                                                            />
                                                            <span className="text-green-600 dark:text-gray-400">
                                                                {material.estatus_activo}
                                                            </span>
                                                        </>
                                                    )}
                                                </button>
                                            </td>

                                            {/*Columna observaciones*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {material.observaciones}
                                            </td>

                                            {/*Columna acciones*/}
                                            <td className="py-2 sm:py-4 px-2 text-right whitespace-nowrap space-x-1">
                                                <button 
                                                    onClick={() => {
                                                        setActivoEditar(material);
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
                                                colSpan="9"
                                                className="py-8 text-center text-gray-500 italic text-sm"
                                            >
                                                No se encontraron activos de ese tipo
                                            </td>
                                        </tr>
                                    )
                                }
                            
                            </tbody>                        
                        </table>
                    </div>
                </div>                

            </main>
            <AgregarActivo
                isOpen={agregarActivo}
                onClose={() => setAgregarActivo(false)}
                darkMode={darkMode}
            />
            <EditarActivo
                isOpen={editar}
                onClose={() => setEditar(false)}
                activoEditar={activoEditar}
                darkMode={darkMode}
                recargarEditar={cargarActivo}
            />
        </div>
    )
};

export default VistaActivos;