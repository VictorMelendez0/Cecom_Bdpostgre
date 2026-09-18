import React, { useState, useEffect, useEffectEvent, useRef, act } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, Menu, FilePlusCorner, Ambulance, MapPin, 
    CalendarPlus, Gauge, CalendarCheck2, Boxes, RadioTower, Smartphone, 
    BriefcaseMedical, UserPlus, Stethoscope, ShieldPlus, 
    ToolCase, MessageCircleWarning, ToggleRight, ToggleLeft,
    FileClock} from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import KPIUnidades from '../../components/KPIUnidades';
import { getUnidadesServicio } from '../../services/dashboardService';
import { getUnidades } from '../../services/unidadesService';
import { getUbicaciones } from '../../services/ubicacionService';
import { getActivos } from '../../services/activosService';
import { obtenerPersonal } from '../../services/personalService';
import { getAsignaciones, getHistorial, registrarAsignacion } from '../../services/asignacionService';
import CardAsignacion from '../../components/AsignacionComp/CardAsignacion';
import HistorialAsig from './HistorialAsig';

const fechaActual = () => {
    const hoy = new Date();
    const año = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');

    const horas = String(hoy.getHours()).padStart(2, '0');
    const minutos = String(hoy.getMinutes()).padStart(2, '0');
    return `${año}-${mes}-${dia}T${horas}:${minutos}`;
};

const initialFormData = {
    id_unidad: '',
    id_ubicacion: '',
    fecha_inicio: fechaActual(),
    fecha_final: '',
    km_inicial: '',
    observaciones: '',
    radio: '',
    celular: '',
    extra: '',
    operador: '',
    medico: '',
    paramedico: '',
    apoyo: ''
};


const MainAsignacion = () => {

    const navigate = useNavigate();

    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window === 'undefined') return false;
        const savedTheme = localStorage.getItem('app-theme');
        if (savedTheme === 'dark') return true;
        if (savedTheme === 'light') return false;
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const actualizandoRef = useRef(false);
    const [mostrarRecursos, setMostrarRecursos] = useState(false);
    const [unidades, setUnidades] = useState([]);
    const [ubicacion, setUbicacion] = useState([]);
    const [equpos, setEquipos] = useState([]);
    const [rol, setRol] = useState([]);
    const [asignaciones, setAsignaciones] = useState([]);
    const [historial, setHistorial] = useState(false);
    const [historialUnidad, setHistorialUnidad] = useState(false);
    const [asigHist, setAsigHist] = useState(null);

    const [ahora, setAhora] = useState(new Date());

    const [formData, setFormData] = useState(initialFormData);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    };

    const setTheme = (isDark) => {
        localStorage.setItem('app-theme', isDark ? 'dark' : 'light');
        setDarkMode(isDark);
    };

    const toggleTheme = () => setTheme(!darkMode);

    const Limpiar = () => {
        setFormData(initialFormData);
    };

    const seleccionados = [
        String(formData.operador),
        String(formData.medico),
        String(formData.paramedico),
        String(formData.apoyo)
    ].filter(Boolean);
    
    const unidadesOcupadas = asignaciones
        .filter(a => a.activo)
        .map(a => a.id_unidad);

    const personalOcupado = asignaciones
        .filter(a => a.activo)
        .flatMap(a => a.personal.map(p => p.id_personal));

    const equiposOcupados = asignaciones
        .filter(a => a.activo)
        .flatMap(a => a.equipos.map(e => e.id_activo));

    const GuardarAsignacion = async () => {
        if (guardando) return;

        try {
            setGuardando(true);

            const activos_asig = [
                formData.radio,
                formData.celular,
                formData.extra
            ]
                .filter(Boolean)
                .map(Number);
            
            const personal_asig = [
                formData.operador && {
                    id_personal: Number(formData.operador),
                    id_rol: 1
                },
                formData.medico && {
                    id_personal: Number(formData.medico),
                    id_rol: 2
                },
                formData.paramedico && {
                    id_personal: Number(formData.paramedico),
                    id_rol: 3
                },
                formData.apoyo && {
                    id_personal: Number(formData.apoyo),
                    id_rol: 4
                }
            ]. filter(Boolean);

            const response = await registrarAsignacion ({
                id_unidad: Number(formData.id_unidad),
                id_ubicacion: Number(formData.id_ubicacion),
                fecha_inicio: formData.fecha_inicio,
                fecha_final: formData.fecha_final,
                km_inicial: Number(formData.km_inicial),
                observaciones: formData.observaciones.trim() || null,
                activos_asig,
                personal_asig
            });

            if (response.success) {
                alert(response.message);
            }

        } catch (error) {
            console.error(error);

            alert(
                error.message || 'Error al asignar unidad'
            );

        } finally {
            setGuardando(false);
            cargarAsig();
            cargarHistorial();
            Limpiar();
        }
    };

    const cargarUnidades = async () => {
        try {
            const data = await getUnidades();
            const listaUnidades = data.unidades ?? [];

            setUnidades(listaUnidades.filter(u => u.estatus === 'Activo'));
        } catch (error) {
            console.error('error al cargar tipos de servicio:', error);
            setUnidades([]);
        }
    };

    const cargarUbicaciones = async () => {
        try { 
            const data = await getUbicaciones();
            const listaUbicaciones = data.ubicacion ?? [];

            setUbicacion(listaUbicaciones.filter(u => u.estatus_ubicacion === 'Activo'));

        } catch (error) {
            console.error('Error al cargar las ubicaciones', error);
            setUbicacion([]);
        }
    };

    const cargarActivos = async () => {
        try {
            const data = await getActivos();
            const listaActivos = data.material ?? [];

            setEquipos(listaActivos.filter(a => a.estatus_activo === 'Activo'));
           
        } catch (error) {
            console.error('Error al obtener activos', error);
            setEquipos([]);
        }
    };

    const cargarPersonal = async () => {
        try {
            const data = await obtenerPersonal();
            const listaPersonal = data.personal ?? [];

            setRol(listaPersonal.filter(p => p.estatus === 'Activo'));

        } catch (error) {
            console.error('Error al obtener personal', error);
            setRol([]);
        }
    };

    const cargarAsig = async () => {

        try {
            const data = await getAsignaciones();
            
            if (data.success) {
                setAsignaciones(data.asignaciones);
            }
        } catch (error) {
            console.error(error);
        } 
    };

    const cargarHistorial = async () => {

        try {
            const data = await getHistorial();

            if(data.success) {
                setHistorialUnidad(data.historial);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const obtenerTiempoRestante = (fechaFinal) => {
        
        if(!fechaFinal) return "--:--:--";

        const diferencia = new Date(fechaFinal) - ahora;

        if (diferencia <= 0) {
            return "00:00:00";
        }

        const horas = Math.floor(diferencia / (1000 * 60 * 60));
        const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
        const segundos = Math.floor((diferencia % (1000 * 60)) / 1000);

        return `${String(horas).padStart(2,'0')}:${String(minutos).padStart(2,'0')}:${String(segundos).padStart(2,'0')}`;
    }

    useEffect(() => {
        const interval = setInterval(() => {
            setFormData((prev) => ({
                ...prev,
                fecha_inicio: fechaActual()
            }));
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const cargarTodo = async () => {
            setCargando(true);
            try{
                await Promise.all([
                    cargarUnidades(),
                    cargarUbicaciones(),
                    cargarActivos(),
                    cargarPersonal(),
                    cargarAsig(),
                    cargarHistorial()
                ]);
            } catch (error) {
                console.error('Error al cargar datos:', error);
            } finally {
                setCargando(false);
            }
        }      
        cargarTodo();
    }, []);

    useEffect(() => {
        const intervalo = setInterval(() => {
            setAhora(new Date());
        }, 1000);

        return () => clearInterval(intervalo);
    }, []);


    return(
        <div className={`flex min-h-screen transition-colors duration-500 ${darkMode ? 'bg-[#050a18] text-white' : 'bg-white text-gray-900'}`}>

            <Sidebar
                darkMode={darkMode}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
            />

            <main className="flex-1 flex flex-col min-w-0 lg:ml-56 xl:ml-64 w-full">

                <header className={`sticky top-0 z-20 flex justify-between items-center p-3 sm:p-4 md:p-6 transition-colors duration-500 border-b ${
                darkMode ? 'bg-[#050a18]/80 border-gray-800 backdrop-blur-md' : 'bg-white/80 border-gray-100 backdrop-blur-md'
                }`}>

                    <div className="flex items-center gap-3 min-w-0">

                        <button
                            onClick={() => setSidebarOpen(true)}
                            className={`p-2 rounded-lg sm:rounded-xl border-2 lg:hidden 
                                ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}
                        >
                            <Menu className="w-5 h-5"/>
                        </button>

                        <div className="min-w-0">
                            <h2 className={`text-sm sm:text-2xl md:text-3xl font-bold truncate 
                                ${darkMode ? 'text-white' : 'text-gray-950'}`}
                            >
                                Asignación de Unidades
                            </h2>
                            <p className={`text-[10px] sm:text-sm truncate 
                                ${darkMode ? 'text-gray-200' : 'text-gray-950'}`}
                            >
                                <span className="inline sm:hidden">
                                    Gestion y seguimiento de flota
                                </span>

                                <span className="hidden sm:inline">
                                    Gestion de asignación de unidades, personal y seguimiento de flota
                                </span>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-2 md:gap-3 shrink-0">
                        <KPIUnidades darkMode={darkMode}/>

                        <button 
                            onClick={toggleTheme}
                            className={`p-2 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl border-2 transition-all transform active:scale-95 cursor-pointer ${
                                darkMode ? 'bg-gray-800 border-gray-700 text-yellow-400' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50 shadow-lg'
                            }`}
                        >
                            {darkMode ? <Sun className="w-4 h-4 sm:w-5 h-5"/> : <Moon className="w-4 h-4 sm:w-5 h-5"/>}
                        </button>
                    </div>                
                </header>

                <div className="p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6 overflow-y-auto">

                    {/*Indicador de conexion*/}
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full transition-all duration-500 ${
                            cargando ? 'bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.8)]' 
                            : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]'}`}
                        />
                        <div className="min-w-0">
                            <p className={`text-xs sm:text-sm 
                                ${darkMode ? 'text-gray-200' : 'text-gray-950'}`}>
                                {cargando ? 'Conectando con la base de datos...' : 'Modulo de asignación operativo'}
                            </p>
                        </div>
                    </div>

                    {/*Seccion desplegable*/}
                    <div className={`rounded-xl border-2 transition-all duration-300 overflow-hidden ${
                        darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                    }`}>

                        {/*Encabezado clickable*/}
                        <div
                            onClick={() => setMostrarRecursos(!mostrarRecursos)}
                            className="p-4 sm:p-6 cursor-pointer flex flex-row justify-between items-center gap-3 hover:bg-gray-500/5 transition-colors"
                        >
                            <div className="min-w-0">
                                <h4 className={`text-lg md:text-lg font-bold truncate ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                    Nueva asignación de unidad
                                </h4>
                            </div>
                            {/*Icono de flecha*/}
                            <div className={`transform transition-transform duration-300 ${mostrarRecursos ? 'rotate-180' : ''}`}>
                                <svg 
                                    className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-400'}`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round" 
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M19 9l-7 7-7-7"
                                        />
                                </svg>
                            </div>
                        </div>

                        {/*Contenido desplegable*/}
                        <div className={`transition-all duration-300 ease-in-out ${
                            mostrarRecursos ? 'max-h-[2000px] opacity-100 border-t border-gray-100 dark:border-gray-800' : 'max-h-0 opacity-0'
                        }`}>

                            <div className="p-4 sm:p-6 space-y-4">

                                <div  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

                                    {/*Apartado Inf. general*/}
                                    <div className={`rounded-xl border-2 transition-all duration-300 overflow-hidden w-full ${
                                        darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                                    }`}>
                                        <div className={`px-4 py-2 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                                            <h1 className={`text-sm font-bold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                <FilePlusCorner className="w-5 h-5 text-sky-700"/> Información General
                                            </h1>
                                        </div>

                                        {/*Cuerpo tabla*/}
                                        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">

                                            <div className="col-span-2">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <Ambulance className="w-4 h-4 text-sky-700"/> Unidad 
                                                </label>
                                                <select
                                                    name="id_unidad"
                                                    value={formData.id_unidad}
                                                    onChange={handleChange}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                        ${darkMode 
                                                            ? 'bg-gray-800 border-gray-700 text-white' 
                                                            : 'bg-white border-gray-300 text-gray-800'}`}
                                                >
                                                    <option value=""
                                                        className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                    >
                                                        Selecciona una unidad
                                                    </option>
                                                    {unidades.map((unidad) => {
                                                        const Unidadocupada = unidadesOcupadas.includes(unidad.id_unidad);
                                                        return(
                                                        <option
                                                            key={unidad.id_unidad}
                                                            value={unidad.id_unidad}
                                                            disabled={Unidadocupada}
                                                            className={`${darkMode 
                                                                    ? Unidadocupada
                                                                        ? 'bg-[#111827] text-gray-400' 
                                                                        : 'bg-[#111827] text-white'
                                                                    : Unidadocupada
                                                                        ? 'bg-white text-gray-400'
                                                                        : 'bg-white text-gray-900'}`}
                                                        >
                                                            {unidad.clave_unidad}
                                                            {Unidadocupada ? ' (Asignada)' : ''}
                                                        </option>
                                                        );
                                                    })}
                                                </select>
                                            </div>

                                            <div className="col-span-2">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <MapPin className="w-4 h-4 text-sky-700"/> Ubicación designada                                                  
                                                </label>
                                                <select
                                                    name="id_ubicacion"
                                                    value={formData.id_ubicacion}
                                                    onChange={handleChange}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                        ${darkMode 
                                                            ? 'border-gray-700 text-white' 
                                                            : 'bg-white border-gray-300 text-gray-800'}`}
                                                >
                                                    <option value=""
                                                        className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                    >
                                                        Seleccione un punto fijo o de interes
                                                    </option>
                                                    {ubicacion.map((ubi) => (
                                                        <option
                                                            key={ubi.id_ubicacion}
                                                            value={ubi.id_ubicacion}
                                                            className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}   
                                                        >
                                                            {ubi.nombre}
                                                        </option>

                                                    ))}
                                                </select>
                                            </div>

                                            <div className="col-span-2 lg:col-span-1">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <CalendarPlus className="w-4 h-4 text-sky-700"/> Fecha de alta (actual)                                                    
                                                </label>
                                                <input
                                                    type="datetime-local"
                                                    name="fecha_inicio"
                                                    value={formData.fecha_inicio}
                                                    onChange={handleChange}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${
                                                        darkMode 
                                                        ? 'bg-[#1f2937]/50 border-gray-700 text-white [color-scheme:dark]' 
                                                        : 'bg-gray-50 border-gray-200 text-gray-600 [color-scheme:light]'
                                                    }`}
                                                />
                                            </div>

                                            <div className="col-span-2 lg:col-span-1">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <CalendarCheck2 className="w-4 h-4 text-sky-700"/> Fecha de cierre                                                   
                                                </label>
                                                <input
                                                    type="datetime-local"
                                                    name="fecha_final"
                                                    value={formData.fecha_final}
                                                    onChange={handleChange}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${
                                                        darkMode 
                                                        ? 'bg-[#1f2937]/50 border-gray-700 text-white [color-scheme:dark]' 
                                                        : 'bg-gray-50 border-gray-200 text-gray-600 [color-scheme:light]'
                                                    }`}
                                                />
                                            </div>

                                            <div className="col-span-2">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <Gauge className="w-4 h-4 text-sky-700"/> Kilometros iniciales (Km)                                                 
                                                </label>
                                                <input
                                                    type="number"
                                                    name="km_inicial"
                                                    value={formData.km_inicial}
                                                    onChange={handleChange}
                                                    placeholder="Ej. 1234"
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1  
                                                        ${darkMode ? 'border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                                                />                                                    
                                            </div>

                                            <div className="col-span-2">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <MessageCircleWarning className="w-4 h-4 text-sky-700"/> Observaciónes                                                 
                                                </label>
                                                <textarea
                                                    rows={2}
                                                    name="observaciones"
                                                    value={formData.observaciones}
                                                    onChange={handleChange}
                                                    placeholder="Notas adicionales sobre la asignacion"
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1  
                                                        ${darkMode ? 'border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                                                />                                                    
                                            </div>
                                        </div>
                                    </div>

                                    {/*Apartado Equipo*/}
                                    <div className={`rounded-xl border-2 transition-all duration-300 overflow-hidden w-full ${
                                        darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                                    }`}>
                                        <div className={`px-4 py-2 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                                            <h1 className={`text-sm font-bold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                <ToolCase className="w-5 h-5 text-teal-700"/> Equipo de la unidad
                                            </h1>
                                        </div>

                                        {/*Cuerpo tabla*/}
                                        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">

                                            <div className="col-span-2">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <RadioTower className="w-4 h-4 text-teal-700"/> Radio 
                                                </label>
                                                <select
                                                    name="radio"
                                                    value={formData.radio}
                                                    onChange={handleChange}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                        ${darkMode 
                                                            ? 'bg-gray-800 border-gray-700 text-white' 
                                                            : 'bg-white border-gray-300 text-gray-800'}`}
                                                >
                                                    <option value=""
                                                        className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                    >
                                                        Selecciona un radio
                                                    </option>
                                                    {equpos
                                                        .filter((activo) => activo.id_tipo_activo === 11)
                                                        .map((activo) => {
                                                        
                                                        const radioOcupado = equiposOcupados.includes(activo.id_activo)
                                                            return(
                                                            <option
                                                                key={activo.id_activo}
                                                                value={activo.id_activo}
                                                                disabled={radioOcupado}
                                                                className={`${darkMode 
                                                                    ? radioOcupado
                                                                        ? 'bg-[#111827] text-gray-400' 
                                                                        : 'bg-[#111827] text-white'
                                                                    : radioOcupado
                                                                        ? 'bg-white text-gray-400'
                                                                        : 'bg-white text-gray-900'}`}
                                                            >
                                                                {activo.nombre}
                                                                {radioOcupado ? ' (Asignado)' : ''}
                                                            </option>
                                                            );
                                                    })}
                                                </select>
                                            </div>

                                            <div className="col-span-2">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <Smartphone className="w-4 h-4 text-teal-700"/> Celular                                                    
                                                </label>
                                                <select
                                                    name="celular"
                                                    value={formData.celular}
                                                    onChange={handleChange}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                        ${darkMode 
                                                            ? 'bg-gray-800 border-gray-700 text-white' 
                                                            : 'bg-white border-gray-300 text-gray-800'}`}
                                                >
                                                    <option value=""
                                                        className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                    >
                                                        Selecciona un celular
                                                    </option>
                                                    {equpos
                                                        .filter((activo) => activo.id_tipo_activo === 10)
                                                        .map((activo) => {
                                                        
                                                        const celularOcupado = equiposOcupados.includes(activo.id_activo)
                                                        return(
                                                            <option
                                                                key={activo.id_activo}
                                                                value={activo.id_activo}
                                                                disabled={celularOcupado}
                                                                className={`${darkMode 
                                                                    ? celularOcupado
                                                                        ? 'bg-[#111827] text-gray-400' 
                                                                        : 'bg-[#111827] text-white'
                                                                    : celularOcupado
                                                                        ? 'bg-white text-gray-400'
                                                                        : 'bg-white text-gray-900'}`}
                                                            >
                                                                {activo.nombre}
                                                                {celularOcupado ? ' (Asignado)' : ''}
                                                            </option>
                                                        );
                                                    })}
                                                </select>
                                            </div>

                                            <div className="col-span-2">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <BriefcaseMedical className="w-4 h-4 text-teal-700"/> Material extra (medico)                                                    
                                                </label>
                                                <select
                                                    name="extra"
                                                    value={formData.extra}
                                                    onChange={handleChange}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                        ${darkMode 
                                                            ? 'bg-gray-800 border-gray-700 text-white' 
                                                            : 'bg-white border-gray-300 text-gray-800'}`}
                                                >
                                                    <option value=""
                                                        className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                    >
                                                        Selecciona un material extra
                                                    </option>
                                                    {equpos
                                                        .filter((activo) => activo.id_tipo_activo === 9 || activo.id_tipo_activo === 8)
                                                        .map((activo) => {
                                                        
                                                        const extraOcupado = equiposOcupados.includes(activo.id_activo);
                                                        return(
                                                            <option
                                                                key={activo.id_activo}
                                                                value={activo.id_activo}
                                                                disabled={extraOcupado}
                                                                className={`${darkMode 
                                                                    ? extraOcupado
                                                                        ? 'bg-[#111827] text-gray-400' 
                                                                        : 'bg-[#111827] text-white'
                                                                    : extraOcupado
                                                                        ? 'bg-white text-gray-400'
                                                                        : 'bg-white text-gray-900'}`}
                                                            >
                                                                {activo.nombre}
                                                                {extraOcupado ? ' (Asignado)' : ''}
                                                            </option>
                                                        );
                                                    })}
                                                </select>
                                            </div>

                                        </div>
                                    </div>

                                    {/*Apartado Personal*/}
                                    <div className={`rounded-xl border-2 transition-all duration-300 overflow-hidden w-full ${
                                        darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                                    }`}>
                                        <div className={`px-4 py-2 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                                            <h1 className={`text-sm font-bold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                <UserPlus className="w-5 h-5 text-purple-700"/> Personal de la unidad
                                            </h1>
                                        </div>

                                        {/*Cuerpo tabla*/}
                                        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">

                                            <div className="col-span-2">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <Ambulance className="w-4 h-4 text-purple-700"/> Operador 
                                                </label>
                                                <select
                                                    name="operador"
                                                    value={formData.operador}
                                                    onChange={handleChange}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                        ${darkMode 
                                                            ? 'bg-gray-800 border-gray-700 text-white' 
                                                            : 'bg-white border-gray-300 text-gray-800'}`}
                                                >
                                                    <option value=""
                                                        className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                    >
                                                        Selecciona un operador
                                                    </option>
                                                    {rol
                                                        .filter(persona =>
                                                            persona.roles.some(rol => rol.id_rol === 1) && 
                                                            (String(persona.id_personal) === String(formData.operador) || !seleccionados.includes(String(persona.id_personal)))
                                                        )
                                                        .map((persona) => {

                                                        const operadorOcupado = personalOcupado.includes(persona.id_personal)
                                                        return(
                                                            <option
                                                                key={persona.id_personal}
                                                                value={persona.id_personal}
                                                                disabled={operadorOcupado}
                                                                className={`${darkMode 
                                                                    ? operadorOcupado
                                                                        ? 'bg-[#111827] text-gray-400' 
                                                                        : 'bg-[#111827] text-white'
                                                                    : operadorOcupado
                                                                        ? 'bg-white text-gray-400'
                                                                        : 'bg-white text-gray-900'}`}
                                                            >
                                                                {persona.nombre}
                                                                {operadorOcupado ? ' (Asignado)' : ''}
                                                            </option>
                                                        );
                                                    })}
                                                </select>
                                            </div>

                                            <div className="col-span-2">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <Stethoscope className="w-4 h-4 text-purple-700"/> Medico                                                    
                                                </label>
                                                <select
                                                    name="medico"
                                                    value={formData.medico}
                                                    onChange={handleChange}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                        ${darkMode 
                                                            ? 'bg-gray-800 border-gray-700 text-white' 
                                                            : 'bg-white border-gray-300 text-gray-800'}`}
                                                >
                                                    <option value=""
                                                        className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                    >
                                                        Selecciona un medico
                                                    </option>
                                                    {rol
                                                        .filter((persona) => 
                                                            persona.roles.some(rol => rol.id_rol === 2)  &&
                                                            (String(persona.id_personal) === String(formData.medico) || !seleccionados.includes(String(persona.id_personal)))
                                                        )
                                                        .map((persona) => {

                                                        const medicoOcupado = personalOcupado.includes(persona.id_personal)                                                        
                                                        return(
                                                            <option
                                                                key={persona.id_personal}
                                                                value={persona.id_personal}
                                                                disabled={medicoOcupado}
                                                                className={`${darkMode 
                                                                    ? medicoOcupado
                                                                        ? 'bg-[#111827] text-gray-400' 
                                                                        : 'bg-[#111827] text-white'
                                                                    : medicoOcupado
                                                                        ? 'bg-white text-gray-400'
                                                                        : 'bg-white text-gray-900'}`}
                                                            >
                                                                {persona.nombre}
                                                                {medicoOcupado ? ' (Asignado)' : ''}
                                                            </option>
                                                        );
                                                    })}
                                                </select>
                                            </div>

                                            <div className="col-span-2">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <BriefcaseMedical className="w-4 h-4 text-purple-700"/> Paramedico                                                    
                                                </label>
                                                <select
                                                    name="paramedico"
                                                    value={formData.paramedico}
                                                    onChange={handleChange}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                        ${darkMode 
                                                            ? 'bg-gray-800 border-gray-700 text-white' 
                                                            : 'bg-white border-gray-300 text-gray-800'}`}
                                                >
                                                    <option value=""
                                                        className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                    >
                                                        Selecciona un paramedico
                                                    </option>
                                                    {rol
                                                        .filter((persona) => 
                                                            persona.roles.some(rol => rol.id_rol === 3)  &&
                                                            (String(persona.id_personal) === String(formData.paramedico) || !seleccionados.includes(String(persona.id_personal)))
                                                            )
                                                        .map((persona) => {

                                                        const paramedicoOcupado = personalOcupado.includes(persona.id_personal)
                                                        return(
                                                            <option
                                                                key={persona.id_personal}
                                                                value={persona.id_personal}
                                                                disabled={paramedicoOcupado}
                                                                className={`${darkMode 
                                                                    ? paramedicoOcupado
                                                                        ? 'bg-[#111827] text-gray-400' 
                                                                        : 'bg-[#111827] text-white'
                                                                    : paramedicoOcupado
                                                                        ? 'bg-white text-gray-400'
                                                                        : 'bg-white text-gray-900'}`}
                                                            >
                                                                {persona.nombre}
                                                                {paramedicoOcupado ? ' (Asignado)' : ''}
                                                            </option>
                                                        );
                                                    })}
                                                </select>
                                            </div>

                                            <div className="col-span-2">
                                                <label className={`text-[12px] font-bold tracking-wider ml-1 flex items-center gap-2
                                                    ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    <ShieldPlus className="w-4 h-4 text-purple-700"/> Apoyo                                                    
                                                </label>
                                                <select
                                                    name="apoyo"
                                                    value={formData.apoyo}
                                                    onChange={handleChange}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                        ${darkMode 
                                                            ? 'bg-gray-800 border-gray-700 text-white' 
                                                            : 'bg-white border-gray-300 text-gray-800'}`}
                                                >
                                                    <option value=""
                                                        className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                    >
                                                        Selecciona un personal de apoyo
                                                    </option>
                                                    {rol
                                                        .filter((persona) => 
                                                            persona.roles.some(rol => rol.id_rol === 4)  &&
                                                            (String(persona.id_personal) === String(formData.apoyo) || !seleccionados.includes(String(persona.id_personal)))
                                                            )
                                                        .map((persona) => {

                                                        const apoyoOcupado = personalOcupado.includes(persona.id_personal)
                                                        return(
                                                            <option
                                                                key={persona.id_personal}
                                                                value={persona.id_personal}
                                                                disabled={apoyoOcupado}
                                                                className={`${darkMode 
                                                                    ? apoyoOcupado
                                                                        ? 'bg-[#111827] text-gray-400' 
                                                                        : 'bg-[#111827] text-white'
                                                                    : apoyoOcupado
                                                                        ? 'bg-white text-gray-400'
                                                                        : 'bg-white text-gray-900'}`}
                                                            >
                                                                {persona.nombre}
                                                                {apoyoOcupado ? ' (Asignado)' : ''}
                                                            </option>
                                                        );
                                                    })}
                                                </select>
                                            </div>

                                        </div>
                                    </div>

                                                           

                                </div>
                            </div>

                            <div className={`px-4 py-4 sm:px-6 border-t flex flex-col sm:flex-row justify-end gap-3 shrink-0 ${darkMode
                                ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100'}`}>
                                
                                <button
                                    onClick={Limpiar}
                                    className={`w-full sm:w-auto px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${darkMode
                                        ? 'text-white hover:text-gray-500' 
                                        : 'text-gray-800 hover:bg-gray-200'}`}
                                >
                                    Limpiar    
                                </button>  

                                <button
                                    onClick={GuardarAsignacion}
                                    className={`w-full sm:w-auto px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  
                                        ${guardando 
                                            ? 'bg-slate-400 text-gray-200 cursor-not-allowed'
                                            : darkMode
                                                ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                                : 'text-white bg-slate-700 hover:bg-slate-500'
                                        }`}
                                >
                                    {guardando ? 'Guardando...' : 'Asignar'}
                                </button>

                            </div>
 
                        </div>
                    </div>

                    {/*Apartado de operaciones*/}
                    <div className={`mt-8 p-6 rounded-xl border-2 transition-all ${
                        darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                    }`}>

                        <h4 className={`text-lg font-bold ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                            Operaciones en curso (Unidades en activas)
                        </h4>

                        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 justify-center sm:justify-start">
                            {asignaciones.length > 0 ? (
                                asignaciones.map((asignacion) => (
                                    <CardAsignacion
                                        key={asignacion.id_asignacion}
                                        asignacion={asignacion}
                                        darkMode={darkMode}
                                        cargarAsig={cargarAsig}
                                        tiempoRes={obtenerTiempoRestante(asignacion.fecha_final)}
                                    />
                                ))
                            ) : (
                                <p className="text-gray-400 italic text-sm p-4">
                                    {cargando
                                        ? "Cargando asignaciones..."
                                        : "Sin unidades activas en turno"
                                    }
                                </p>
                            )}
                        </div>

                    </div>

                    {/*Seccion de Folta*/}
                    <div className={`mt-8 p-6 rounded-xl border-2 overflow-x-auto transition-all ${
                        darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                    }`}>
                        
                        <div className="flex justify-between items-center mb-6">
                            <h4 className={`text-lg font-bold 
                                ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                Inventario de flota genaral
                            </h4>
                        </div>

                        <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
                            <table className="w-full text-left border-collapse min-w-[600px]">
                                <thead>
                                    <tr className={`text-[9px] sm:text-[10px] uppercase tracking-widest border-b border-gray-800 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>
                                        <th className="pb-3 sm:pb-4 font-bold px-2">Unidad</th>
                                        <th className="pb-3 sm:pb-4 font-bold px-2">Tipo</th>
                                        <th className="pb-3 sm:pb-4 font-bold px-2">Estado</th>
                                        <th className="pb-3 sm:pb-4 font-bold px-2">Acciones</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-800/50">
                                    {unidades.length > 0 ? unidades.map((unidad, index) => (
                                        <tr key={unidad.id_unidad} className="group hover:bg-gray-800/30 transition-colors">
                                            
                                            {/*Clave de la unidad*/}
                                            <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                {unidad.clave_unidad}
                                            </td>

                                            {/*Tipo de ambulancia*/}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                {unidad.tipo_unidad}
                                            </td>

                                            {/* Estado de la unidad */}
                                            <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                <span
                                                    title="Activar / Desactivar"
                                                    className={`inline-flex items-center font-medium text-[10px] sm:text-xs rounded-lg px-2 py-0.5 transition-colors select-none ${
                                                        unidad.estatus === 'Activo'
                                                            ? darkMode 
                                                                ? 'text-emerald-500'
                                                                :  'text-emerald-600 bg-emerald-100/60 rounded' 
                                                            : darkMode 
                                                                ? 'text-gray-300'
                                                                :  'text-gray-600 bg-gray-300/60 rounded' 
                                                    }`}
                                                >
                                                    {unidad.estatus}
                                                </span>
                                            </td>

                                            {/*Columna acciones*/}
                                            <td className="py-2 sm:py-4 px-2 text-left whitespace-nowrap space-x-1">
                                                <button 
                                                    onClick={() => {
                                                        const historiaUnidad = historialUnidad.filter(
                                                            a => a.id_unidad === unidad.id_unidad
                                                        );

                                                        console.log(historiaUnidad)
                                                        
                                                        setAsigHist(historiaUnidad);
                                                        setHistorial(true);
                                                    }}
                                                    title='Historial'
                                                    className={`p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors inline-block 
                                                        ${darkMode 
                                                        ? 'bg-gray-800 hover:bg-gray-700' 
                                                        : 'bg-gray-100 hover:bg-gray-200'
                                                        }`}
                                                >
                                                <FileClock
                                                    className="w-3 h-3 sm:w-5 h-5" 
                                                    style={{ color: '#3E1DE2' }}
                                                />
                                                </button>
                                            </td>

                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="4" className="py-8 text-center text-gray-500 italic text-xs sm:text-sm">
                                                No se encontraron unidades
                                            </td>
                                        </tr>
                                    )}
                                
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            </main>
            <HistorialAsig
                isOpen={historial}
                onClose={() => setHistorial(false)}
                darkMode={darkMode}
                asigHist={asigHist}
            />        

        </div>
    );
};

export default MainAsignacion;

