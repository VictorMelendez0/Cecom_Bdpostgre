import React, { useState, useEffect, useMemo, useCallback} from 'react';
import { Moon, Sun, Menu, MoveRight, FileText,
  PrinterCheck} from 'lucide-react'; 
import { useNavigate } from 'react-router-dom';
import AgregarSolicitante from './Agregar_Sol';
import AgregarEstado from './Agrgar_Estado';
import AsignarUnidad from './AsignarUnidad';
import Seguimiento from './Seguimiento';
import KPIUnidades from '../../components/KPIUnidades';
import Sidebar from '../../components/Sidebar';
import { getImss, getserviciosImss, registrarServicioImss } from '../../services/imssServices';
import { getHospitales } from '../../services/hospitalesService';
import { getServicios, getTiposServicios } from '../../services/serviciosService';
import { getAsignaciones } from '../../services/asignacionService';
import ReporteImss from './ReporteImss';
import CardSeguimientoGen from '../../components/Card_seg_asign_gen/CardSeguimientoGen';

const Traslados_Tipos = [
    "Sencillo",
    "Redondo"
];

const Prioridad = [
    "Urgente",
    "Inmediata",
    "Código Infarto",
    "Código mater",
    "Progrmado"
];

const initialFormData = {
    //Servicios
    folio: '',
    fecha_creacion: '',
    hora_creacion: '',
    id_solicitante: '',
    id_servicio_prestado: '',
    nombre_servicio_prestado: '',
    observaciones: '',
    nombre_receptor: '',
    contacto_receptor: '',
    codigo: '',

    //Paciente
    nombre_paciente: '',
    fecha_nacimiento: '',
    numero_seguridad: '',
    edad: '',
    habitacion: '',
    diagnostico: '',

    //destinos
    hospital_origen: '',
    hospital_origen_nombre: '',
    hospital_destino: '',
    hospital_destino_nombre: '',
    observaciones_destinos: '',
    tipo_traslado: '',
    prioridad: ''
};


const FoliosImss = () => {
    
    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window === 'undefined') return false;
        const savedTheme = localStorage.getItem('app-theme');
        if (savedTheme === 'dark') return true;
        if (savedTheme === 'light') return false;
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });
    
    const [hora, setHora] = useState(new Date().toLocaleTimeString());
    const [cargando, setCargando] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    
    const [datosImss, setDatosImss] = useState([]);
    const [solicitantes, setSolicitantes] = useState([]);
    const [hospitales, setHospitales] = useState([]);
    const [servicios, setServicios] = useState([]);
    const [serviciosImss, setServiciosImss] = useState([]);
    const [asignacionUnidad, setAsignacionUnidad] = useState([]);

    const [filtroFecha, setFiltroFecha] = useState('GUARDIA_ACTUAL');
    const [filtroEstatus, setFiltroEstatus] = useState('TODOS');
    const [filtroFolio, setFiltroFolio] = useState('');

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
  
  const [mostrarRecursos, setMostrarRecursos] = useState(false);
  const [datosSolicitante, setDatosSolicitante] = useState({ nombre: '', telefono: '', id: ''});

  const [menuSolicitante, setMenuSolicitante] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEstadoOpen, setIsEstadoOpen] = useState(false);
  const [reporteImss, setReporteImss] = useState(false)

  const [SugerenciasOrig, setSugerenciasOrig] = useState(false);
  const [SugerenciasDest, setSugerenciasDest] = useState(false);
  const [servicioSeleccionado, setServicioSeleccionado] = useState(null);
  const [tipoModalAbierto, setTipoModalAbierto] = useState(null);

    const fechaHoy = new Date().toLocaleDateString('es-MX', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    

    const abrirModalSeguimiento = (servicio, tipo) => {
        setServicioSeleccionado(servicio);
        setTipoModalAbierto(tipo);
    };

    const objetoImss = datosImss[0];

    const siguienteNumero = objetoImss?.ultimo_numero + 1

    const folioAutomatico = `${objetoImss?.clave}-${objetoImss?.año}-${String(siguienteNumero).padStart(4, "0")}`;

    const limpiarCampos = () => {
        setFormData(initialFormData);
    };

    const handleEnviarRegistro = async () => {
        if (cargando) return;

        try {
            setCargando(true);

            const observDest_comp = [
                formData.tipo_traslado ? `Tipo de traslado: ${formData.tipo_traslado}` : '',
                formData.prioridad ? `Prioridad: ${formData.prioridad}` : ''
            ].filter(Boolean).join(', ');

            const response = await registrarServicioImss({
                folio: formData.folio,
                id_solicitante: formData.id_solicitante,
                id_servicio_prestado: formData.id_servicio_prestado,
                observaciones: formData.observaciones,
                fecha_creacion: formData.fecha_creacion,
                hora_creacion: hora,
                nombre_receptor: formData.nombre_receptor,
                contacto_receptor: formData.contacto_receptor,
                codigo: formData.codigo,

                nombre: formData.nombre_paciente,
                fecha_nacimiento: formData.fecha_nacimiento,
                edad: formData.edad,
                numero_seguridad: formData.numero_seguridad,
                diagnostico: formData.diagnostico,
                habitacion: formData.habitacion,

                hospital_origen: formData.hospital_origen_nombre,
                hospital_destino: formData.hospital_destino_nombre,
                observaciones_destinos: observDest_comp  

            });


            if (response.success) {
                alert(response.message);
            }

        } catch (error) {
            console.error(error);

            alert(
                error.message || 'Error al registrar servicio'
            )
        } finally {
            setCargando(false);
            limpiarCampos();
            cargarDatosImss();
            cargarServiciosImss();
        }
    };

    
    const obtenerFechaHoraServicio = (fechaCreacion, hora) => {
        if (!fechaCreacion || !hora) return null;

        const fecha = new Date(fechaCreacion);

        if (isNaN(fecha.getTime())) {
            return null;
        }

        const [horas, minutos, segundos] = hora.split(':').map(Number);

        fecha.setHours(
            horas,
            minutos,
            segundos || 0,
            0
        );

        return fecha;
    };

    const obtenerGuardiaActual = () => {
        const ahora = new Date();

        const inicioGuardia = new Date(ahora);
        inicioGuardia.setHours(7, 0, 0, 0);

        
        if (ahora < inicioGuardia) {
            inicioGuardia.setDate(
                inicioGuardia.getDate() - 1
            );
        }

        const finGuardia = new Date(inicioGuardia);

        finGuardia.setDate(
            finGuardia.getDate() + 1
        );

        return {
            inicio: inicioGuardia,
            fin: finGuardia
        };
    };

    const estadosActivos = [
        'NUEVO',
        'ASIGNADO',
        'EN_CAMINO',
        'EN_SITIO',
        'EN_TRASLADO',
        'EN_DESTINO',
        'EN_TRASLADO',
        'EN_SITIO',
        'EN_BASE'
    ];

    const estadosInactivos = [
        'FIN_SERVICIO',
        'CANCELADO'
    ];

    const serviciosVisibles = useMemo(() => {
        
        if (!serviciosImss || serviciosImss.length === 0) {
            return [];
        }

        const { inicio, fin} = obtenerGuardiaActual();

        const folioBuscado = filtroFolio.trim().toLowerCase();
        
        return serviciosImss.filter((servicio) => {

            if (folioBuscado) {
                return String(servicio.folio || '')
                    .toLowerCase()
                    .includes(folioBuscado);
            }

            const estatus = String(
                servicio.estatus_servicio || ''
            ).toUpperCase();

            const esActivo = estadosActivos.includes(estatus);

            const esInactivo = estadosInactivos.includes(estatus);

            if (filtroFecha === 'GUARDIA_ACTUAL') {

                if (esActivo) {
                    return filtroEstatus === 'TODOS' ||
                            filtroEstatus === estatus;
                }

                if (esInactivo) {

                    const fechaActivacion =
                        obtenerFechaHoraServicio(
                            servicio.fecha_creacion,
                            servicio.h_activacion
                        );
                    
                    if (!fechaActivacion) {
                        return false;
                    }

                    const perteneceGuardiaActual = 
                        fechaActivacion >= inicio &&
                        fechaActivacion < fin;

                    if (!perteneceGuardiaActual) {
                        return false;
                    }

                    return filtroEstatus === 'TODOS' ||
                            filtroEstatus === estatus;
                }

                return false;
            }

            const fechaSeleccionada = new Date(
                `${filtroFecha}T00:00:00`
            );

            if (isNaN(fechaSeleccionada.getTime())) {
                return false;
            }

            const diaSiguiente = new Date(
                fechaSeleccionada
            );

            diaSiguiente.setDate(
                diaSiguiente.getDate() + 1
            );

            const fechaServicio =
                new Date(servicio.fecha_creacion);

            if (isNaN(fechaServicio.getTime())) {
                return false;
            }

            const perteneceFecha =
                fechaServicio >= fechaSeleccionada &&
                fechaServicio < diaSiguiente;

            if (!perteneceFecha) {
                return false;
            }

            if (
                filtroEstatus !== 'TODOS' &&
                estatus !== filtroEstatus
            ) {
                return false;
            }

            return true;

        });
    }, [serviciosImss, filtroEstatus, filtroFecha, filtroFolio]);

    const fechasDisponibles = useMemo(() => {
        if (!serviciosImss || serviciosImss.length === 0) {
            return[];
        }

        const fechas = serviciosImss
            .filter(servicio => servicio.fecha_creacion)
            .map(servicio => {
                const fecha = new Date(servicio.fecha_creacion);

                if(isNaN(fecha.getTime())) {
                    return null;
                }

                const año = fecha.getFullYear();
                const mes = String(fecha.getMonth() + 1).padStart(2, '0');
                const dia = String(fecha.getDate()).padStart(2, '0');

                return {
                    valor: `${año}-${mes}-${dia}`,
                    fecha: fecha
                };
            })
            .filter(Boolean);
        
        const fechasUnicas = Array.from(
            new Map(
                fechas.map(item => [item.valor, item])
            ).values()
        );

        fechasUnicas.sort(
            (a, b) => b.fecha - a.fecha
        );

        return fechasUnicas;
    }, [serviciosImss]);

    
    
    const manejarCambioSolicitante = (e) => {
        const idSeleccionado = e.target.value;
        const encontrado = solicitantes.find(s => s.id_solicitante === idSeleccionado);        
        if (encontrado) {
            setDatosSolicitante({
                nombre: encontrado.nombre,
                telefono: encontrado.contacto, 
                id: encontrado.id_solicitante
            });

            setFormData(prev => ({
                ...prev,
                id_solicitante: encontrado.id_solicitante
            }));

        } else {
            setDatosSolicitante({ nombre: '', telefono: '', id: '' });

            setFormData(prev => ({
                ...prev,
                id_solicitante: ''
            }));
        }
    }; 

    const manejarCambiofecha = (e) => {
        const {name, value: fechaSeleccionada} = e.target;

        let nuevaEdad = '';
        
        if (fechaSeleccionada){
            const hoy = new Date();
            const cumple = new Date(fechaSeleccionada);
            let edad = hoy.getFullYear() - cumple.getFullYear();
            const m = hoy.getMonth() - cumple.getMonth();
            
            if (m < 0 || (m === 0 &&  hoy.getDate() < cumple.getDate())) {
                edad--;
            }
            nuevaEdad = edad >= 0 ? String(edad) : '';
        }
        setFormData(prev => ({
            ...prev,
            [name]: fechaSeleccionada,
            edad: nuevaEdad
        }));
    };

    const sugerenciasFiltradas = useMemo(() => {
        if (!formData.hospital_origen_nombre || formData.hospital_origen_nombre.length < 2) return [];
        
        const resultados = hospitales.filter(hosp => 
            hosp.nombre?.toLowerCase().includes(formData.hospital_origen_nombre.toLowerCase())
        ).slice(0, 6); 

        return resultados
    }, [formData.hospital_origen_nombre, hospitales]);

    

    const sugerenciasDestino = useMemo(() => {
        if (!formData.hospital_destino_nombre || formData.hospital_destino_nombre.length < 2) return [];
        return hospitales.filter(hosp => 
            hosp?.nombre?.toLowerCase().includes(formData.hospital_destino_nombre.toLowerCase())
        ).slice(0, 6);
    }, [formData.hospital_destino_nombre, hospitales]);
  
 
 
    const cargarDatosImss = async () =>{

        try {
            const data = await getImss();

            if(data.success) {
                setDatosImss(data.datos_imss);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const cargarSolicitantes = async () =>{

        try {
            const data = await getImss();

            if(data.success) {
                setSolicitantes(data.solicitantes);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const cargarHospitales = async () =>{

        try {
            const data = await getHospitales();

            if(data.success) {
                setHospitales(data.hospital);            
            }
        } catch (error) {
            console.error(error);
        }
    };

    const cargarServicioPrestado = async () =>{        
        try {
            const data = await getServicios();

            if(data.success){
                setServicios(data.service);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const cargarServiciosImss = async () => {
        try {
            const data = await getserviciosImss();

            if(data.success){
                const soloImss = data.serviciosGen.filter(a => a.id_tipo_servicio === 2);
                    
                setServiciosImss(soloImss);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const cargarAsignacionUnidad = async () => {
        try {
            const data = await getAsignaciones();

            if (data.success){

                const activas = data.asignaciones.filter(a => a.activo === true)
                setAsignacionUnidad(activas);
            }
        } catch (error) {
            console.error(error)
        }
    };
    

    useEffect(() => {
        const cargarTodo = async () => {
            setCargando(true);
            try{
                await Promise.all([
                    cargarDatosImss(),
                    cargarSolicitantes(),
                    cargarHospitales(),
                    cargarServicioPrestado(),
                    cargarServiciosImss(), 
                    cargarAsignacionUnidad()
                ]);
            } catch (error) {
                console.error('Error al cargar datos:', error);
            } finally{
                setCargando(false);
            }
        };
        cargarTodo();

        const intervalId = setInterval(() => {
            cargarTodo();
        }, 60000);

        return () => clearInterval(intervalId);
    }, []);   

    useEffect(() => {
        if(folioAutomatico) {
            setFormData(prev => ({
                ...prev,
                folio: folioAutomatico
            }));
        }

        if(fechaHoy) {
            setFormData(prev => ({
                ...prev,
                fecha_creacion: fechaHoy
            }));
        }
    }, [folioAutomatico, fechaHoy])


  return (
    <div className={`flex min-h-screen transition-colors duration-500 ${darkMode ? 'bg-[#050a18] text-white' : 'bg-white text-gray-900'}`}>
      
        <Sidebar
            darkMode={darkMode}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
        />

        {/* CONTENIDO PRINCIPAL*/}
        <main className="flex-1 flex flex-col min-w-0 lg:ml-56 lg:ml-64 w-full">
            
            <header className={`sticky top-0 z-20 flex justify-between items-center p-3 sm:p-4 md:p-6 transition-colors duration-500 border-b ${
            darkMode ? 'bg-[#050a18]/80 border-gray-800 backdrop-blur-md': 'bg-white/80 border-gray-100 backdrop-blur-md'
            }`}>
                <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                    <button onClick={() => setSidebarOpen(true)}
                    className={`p-2 rounded-lg sm:rounded-xl border-2 lg:hidden shrink-0  ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <Menu className="w-4 h-4 sm:w-5 h-5" />
                    </button>

                    <div className="min-w-0">
                    <h2 className={`text-lg sm:text-2xl md:text-3xl font-bold truncate ${darkMode ? 'text-white' : 'text-gray-950'}`}>Servicios IMSS</h2>
                    <p className={`text-xs sm:text-sm ${darkMode ? 'text-gray-200' : 'text-gray-950'}`}>Gestión de traslados institucionales</p>
                    </div>  
                </div>

                <div className="flex items-center gap-1 sm:gap-2 md:gap-3 shrink-0">
                    <KPIUnidades darkMode={darkMode} />

                    <button onClick={toggleTheme} className={`p-2 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl border-2 transition-all transform active:scale-95 cursor-pointer ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-yellow-400' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50 shadow-lg'
                    }`}>
                    {darkMode ? <Sun className="w-4 h-4 sm:w-5 h-5" /> : <Moon className="w-4 h-4 sm:w-5 h-5" />}
                    </button>
                </div>
            </header>
            
            <div className="p-3 sm:p-4 md:p-8 space-y-4 sm:space-y-6 overflow-y-auto">                    
                {/* Indicador de conexión */}
                <div className="flex items-center gap-2">  
                    <div className={`w-2 h-2 rounded-full transition-all duration-500 ${
                    cargando ? 'bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.8)]' 
                    : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]'}`} 
                    />
                    <div className="min-w-0">
                        <p className={`text-xs sm:text-sm 
                            ${darkMode ? 'text-gray-200' : 'text-gray-950'}`}>
                            {cargando ? 'Conectando con la base de datos...' : 'Modulo IMSS operativo'}    
                        </p>
                    </div>
                </div>

                {/* Sección de Estado de Unidades (Fuera del flex anterior) */}
                <div className={`rounded-xl border-2 transition-all duration-300 overflow-hidden ${
                    darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                }`}>
                    {/* Encabezado Clickable */}
                    <div 
                        onClick={() => setMostrarRecursos(!mostrarRecursos)}
                        className="p-6 cursor-pointer flex justify-between items-center hover:bg-gray-500/5 transition-colors"
                    >
                        <div>
                            <h4 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                Nueva solicitud de IMSS
                            </h4>
                        </div>                        
                        {/* Icono de flecha que rota según el estado */}
                        <div className={`transform transition-transform duration-300 ${mostrarRecursos ? 'rotate-180' : ''}`}>
                            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>

                    {/* Contenido Desplegable */}
                    <div className={`transition-all duration-300 ease-in-out ${
                        mostrarRecursos ? 'max-h-[2000px] opacity-100 border-t border-gray-100 dark:border-gray-800' : 'max-h-0 opacity-0'
                    }`}>
                        <div className="p-6 space-y-4">
                            {/* AQUÍ VAN TUS NUEVOS RECURSOS (Formularios, Tablas, etc) */}                            
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <div className={`rounded-xl border-2 transition-all duration-300 overflow-hidden w-full ${
                                    darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                                }`}>
                                    {/* Cabecera más compacta (py-2 en lugar de py-4) */}
                                    <div className={`px-4 py-2 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                                        <h1 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                        Activación
                                        </h1>
                                    </div>

                                    {/* Cuerpo con padding reducido (p-4) y texto más pequeño (text-xs) */}
                                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        
                                        {/* Ejemplo de Input compactado */}
                                        <div className="flex flex-col gap-1">
                                            <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                Folio sugerido
                                            </label>
                                            <input 
                                                name='folio'
                                                disabled
                                                value={formData.folio || folioAutomatico}
                                                className={`px-2 py-1.5 text-xs rounded-md border transition-all ${
                                                darkMode 
                                                ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                                                }`}
                                            />
                                        </div>

                                        {/* Fecha de solicitud */}
                                        <div className="flex flex-col gap-1">
                                            <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'
                                            }`}>
                                                Fecha de solicitud
                                            </label>
                                            <input
                                                readOnly
                                                value={formData.fecha_creacion}
                                                className={`px-2 py-1.5 text-xs rounded-md border outline-nine ${
                                                    darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                                                }`}                                
                                            />
                                        </div>
                                        
                                        {/*Solicitante Personalizado*/}
                                        <div className="flex flex-col gap-1 relative">
                                            <label className={`text-[10px] font-medium uppercase tracking-wider text-gray-500`}>
                                                Solicitante
                                            </label>
                                            
                                            {/* Botón que simula el Select */}
                                            <div 
                                                onClick={() => setMenuSolicitante(!menuSolicitante)}
                                                className={`px-2 py-1.5 text-xs rounded-md border cursor-pointer flex justify-between items-center transition-all ${
                                                    darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                                                }`}
                                            >
                                                <span className="truncate">{datosSolicitante.nombre || "Seleccionar solicitante"}</span>
                                                <Menu className={`w-3 h-3 transition-transform ${menuSolicitante ? 'rotate-180' : ''}`} />
                                            </div>

                                            {/* Menú Desplegable */}
                                            {menuSolicitante && (
                                                <>
                                                    {/* Capa invisible para cerrar al hacer clic fuera */}
                                                    <div className="fixed inset-0 z-40" onClick={() => setMenuSolicitante(false)} />
                                                    
                                                    <div className={`absolute top-full left-0 w-full mt-1 z-50 rounded-md border shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 ${
                                                        darkMode ? 'bg-[#111827] border-gray-700' : 'bg-white border-gray-200'
                                                    }`}>
                                                        {/* Lista de solicitantes existentes */}
                                                        <div className="max-h-40 overflow-y-auto">
                                                            {solicitantes.map((item, index) => (
                                                                <div 
                                                                    key={index}
                                                                    onClick={() => {
                                                                        manejarCambioSolicitante({ target: { value: item.id_solicitante} });
                                                                        setMenuSolicitante(false);
                                                                    }}
                                                                    className={`px-3 py-2 text-xs cursor-pointer transition-colors ${
                                                                        darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-700 hover:bg-blue-50'
                                                                    }`}
                                                                >
                                                                    {item.nombre}
                                                                </div>
                                                            ))}
                                                        </div>

                                                        {/* Botón de Agregar (Estilo de tu imagen) */}
                                                        <button 
                                                            onClick={() => {
                                                                setIsModalOpen(true);
                                                                setMenuSolicitante(false);
                                                            }}
                                                            className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs font-bold border-t transition-colors ${
                                                                darkMode 
                                                                ? 'border-gray-700 text-white hover:bg-gray-800' 
                                                                : 'border-gray-100 text-gray-800 hover:bg-gray-50 shadow-inner'
                                                            }`}
                                                        >
                                                            <span className="text-purple-500 text-lg leading-none">+</span>
                                                            Agregar solicitante...
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        {/*Telefono-Contacto*/}
                                        <div className="flex flex-col gap-1">
                                        <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                            Telefono / Contacto
                                        </label>
                                            <input
                                            readOnly
                                            placeholder="Automatico"
                                            value={datosSolicitante.telefono}
                                            className={`px-2 py-1.5 text-xs rounded-md border outline-nine ${
                                                darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                                            }`}                                
                                            />                                 
                                        </div>
                                
                                        {/* Nota: Para el campo "Diagnóstico" o "Nota" que ocupan todo el ancho, usa col-span-2 */}
                                        <div className="flex flex-col gap-1">
                                        <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                            Nombre del receptor
                                        </label>
                                        <input
                                            name='nombre_receptor'
                                            value={formData.nombre_receptor}
                                            onChange={handleChange}
                                            placeholder="Nombre del receptor"
                                            className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                            darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                            }`}
                                        />
                                        </div>
                                        
                                        <div className="flex flex-col gap-1">
                                        <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                            Contacto Receptor
                                        </label>
                                        <input
                                            
                                            name='contacto_receptor' 
                                            value={formData.contacto_receptor}
                                            onChange={handleChange}
                                            placeholder="Contacto Receptor"
                                            className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                            darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                            }`}
                                        />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                        <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                            Código de Aceptación
                                        </label>
                                        <input 
                                            name='codigo'
                                            value={formData.codigo}
                                            onChange={handleChange}
                                            placeholder="Codigo"
                                            className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                            darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                            }`}
                                        />
                                        </div>
                                    </div>
                                </div>

                                {/* Tabla Paciente */}
                                <div className={`rounded-xl border-2 transition-all duration-300 overflow-hidden w-full max-w-md mx-auto ${
                                    darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                                }`}>
                                    {/* Cabecera */}
                                    <div className={`px-4 py-2 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                                        <h1 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                            Paciente
                                        </h1>
                                    </div>

                                    {/* Cuerpo del Formulario */}
                                    <div className="p-4 grid grid-cols-1 gap-3">
                                        
                                        {/* Input Nombre - Ocupa todo el ancho siempre */}
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
                                                Nombre del Paciente
                                            </label>
                                            <input
                                                name='nombre_paciente'
                                                value={formData.nombre_paciente}
                                                onChange={handleChange} 
                                                type="text"
                                                placeholder="Nombre Completo del Paciente"
                                                className={`px-3 py-2 text-xs rounded-md border transition-all outline-none ${
                                                    darkMode 
                                                    ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300 focus:border-blue-500' 
                                                    : 'bg-gray-50 border-gray-200 text-gray-600 focus:border-blue-400'
                                                }`}
                                            />
                                        </div>

                                        {/* Fila de Fecha y Edad - En móviles uno abajo del otro, en SM a los lados */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="flex flex-col gap-1.5">
                                                <label className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
                                                    Fecha de Nacimiento
                                                </label>
                                                <input 
                                                    type="date"
                                                    name='fecha_nacimiento'
                                                    value={formData.fecha_nacimiento}
                                                    onChange={manejarCambiofecha}
                                                    className={`px-3 py-2 text-xs rounded-md border transition-all outline-none w-full ${
                                                        darkMode 
                                                        ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300 [color-scheme:dark]' 
                                                        : 'bg-gray-50 border-gray-200 text-gray-600 [color-scheme:light]'
                                                    }`}
                                                />
                                            </div>

                                            <div className="flex flex-col gap-1.5">
                                                <label className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
                                                    Edad del Paciente
                                                </label>
                                                <input 
                                                    type="text"
                                                    readOnly
                                                    name='edad'
                                                    value={formData.edad ? `${formData.edad} años` : ''}
                                                    onChange={handleChange}
                                                    placeholder="Automático"
                                                    className={`px-3 py-2 text-xs rounded-md border transition-all outline-none w-full ${
                                                        darkMode 
                                                        ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' 
                                                        : 'bg-gray-50 border-gray-200 text-gray-600'
                                                    }`}
                                                />
                                            </div>
                                        </div>

                                        {/* Fila de NSS y Habitación */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="flex flex-col gap-1.5">
                                                <label className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
                                                    NSS
                                                </label>
                                                <input 
                                                    name='numero_seguridad'
                                                    value={formData.numero_seguridad}
                                                    onChange={handleChange}
                                                    type="text"
                                                    placeholder="Número de Seguridad Social"
                                                    className={`px-3 py-2 text-xs rounded-md border transition-all outline-none w-full ${
                                                        darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                                                    }`}
                                                />
                                            </div>

                                            <div className="flex flex-col gap-1.5">
                                                <label className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
                                                    Habitación / Cama
                                                </label>
                                                <input
                                                    name='habitacion'
                                                    value={formData.habitacion} 
                                                    onChange={handleChange}
                                                    type="text"
                                                    placeholder="Habitación / Cama"
                                                    className={`px-3 py-2 text-xs rounded-md border transition-all outline-none w-full ${
                                                        darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                                                    }`}
                                                />
                                            </div>
                                        </div>

                                        {/* Diagnóstico */}
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
                                                Diagnóstico del Paciente
                                            </label>
                                            <input 
                                                name='diagnostico'
                                                value={formData.diagnostico}
                                                onChange={handleChange}
                                                type="text"
                                                placeholder="Diagnóstico"
                                                className={`px-3 py-2 text-xs rounded-md border transition-all outline-none ${
                                                    darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                                                }`}
                                            />
                                        </div>

                                        {/* Notas - Cambiado a textarea para mejor UX */}
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
                                                Notas
                                            </label>
                                            <textarea
                                                name='observaciones'
                                                value={formData.observaciones}
                                                onChange={handleChange}
                                                rows="3"
                                                placeholder="Observaciones adicionales"
                                                className={`px-3 py-2 text-xs rounded-md border transition-all outline-none resize-none ${
                                                    darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                                                }`}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/*Tabla Servicio*/}
                                <div className={`rounded-xl border-2 transition-all duration-300 overflow-hidden max-w-sm ${
                                    darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                                }`}>
                                    {/* Cabecera más compacta (py-2 en lugar de py-4) */}
                                    <div className={`px-4 py-2 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                                        <h1 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                        Servicio
                                        </h1>
                                    </div>

                                    {/* Cuerpo con padding reducido (p-4) y texto más pequeño (text-xs) */}
                                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        
                                        {/* Input Origen */}
                                        <div className="flex flex-col gap-1 relative">
                                            <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                Origen
                                            </label>
                                            <input
                                                name='hospital_origen_nombre'
                                                value={formData.hospital_origen_nombre || ''}
                                                onChange={(e) => {
                                                    handleChange(e);
                                                    setFormData(prev => ({...prev, hospital_origen: ''}))
                                                    setSugerenciasOrig(true);
                                                }}
                                                onFocus={() => setSugerenciasOrig(true)}
                                                onBlur={() => setSugerenciasOrig(false)}
                                                type="text"
                                                placeholder="Hospital de origen"
                                                className={`px-2 py-1.5 text-xs rounded-md border transition-all outline-none${
                                                darkMode 
                                                ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                                                }`}
                                            />
                                            {SugerenciasOrig && sugerenciasFiltradas.length > 0 && (
                                                <ul className={`absolute top-[100%] left-0 w-full mt-1 z-[100] rounded-md shadow-2xl border overflow-hidden ${
                                                    darkMode ? 'bg-[#1e293b] border-gray-700' : 'bg-white border-gray-200'
                                                }`}>
                                                    {sugerenciasFiltradas.map((hosp, index) => (
                                                        <li 
                                                            key={hosp.id_hospital || index}
                                                            onMouseDown={(e) =>{
                                                                e.preventDefault();

                                                                const nuevoId = hosp.id_hospital;
                                                                const nuevoNombre = hosp.nombre

                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    hospital_origen_nombre: nuevoNombre,
                                                                    hospital_origen: nuevoId
                                                                }));

                                                                setSugerenciasOrig(false);     

                                                                console.log('id_hospital_org:', formData.hospital_origen)                                                           
                                                            }}
                                                            className={`px-3 py-2 text-[11px] cursor-pointer transition-colors ${
                                                                    darkMode 
                                                                    ? 'hover:bg-blue-600 text-gray-200 border-b border-gray-700/40' 
                                                                    : 'hover:bg-blue-50 text-slate-700 border-b border-gray-100'
                                                                } last:border-none`}
                                                        >
                                                            <div className="font-bold">{hosp.nombre}</div>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>

                                        {/* Input Destino */}
                                        <div className="flex flex-col gap-1 relative">
                                        <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                            Destino
                                        </label>
                                        <input
                                            name='hospital_destino_nombre'
                                            value={formData.hospital_destino_nombre || ''}
                                            onChange={(e) => {
                                                handleChange(e);
                                                setFormData(prev => ({...prev, hospital_destino: ''}));
                                                setSugerenciasOrig(true);
                                            }}
                                            onFocus={() => setSugerenciasDest(true)}
                                            onBlur={() => setSugerenciasDest(false)}
                                            type="text"
                                            placeholder="Hospital de destino"
                                            className={`px-2 py-1.5 text-xs rounded-md border transition-all outline-none${
                                            darkMode 
                                            ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                                            }`}
                                        />
                                            {SugerenciasDest && sugerenciasDestino.length > 0 && (
                                                <ul className={`absolute top-[100%] right-0 w-full mt-1 z-[100] rounded-md shadow-2xl border overflow-hidden ${
                                                    darkMode ? 'bg-[#1e293b] border-gray-700' : 'bg-white border-gray-200'
                                                }`}>
                                                    {sugerenciasDestino.map((hosp, index) => (
                                                        <li 
                                                            key={hosp.id_hospital || index}
                                                            onMouseDown={(e) =>{
                                                                e.preventDefault();

                                                                const nuevoIdDes = hosp.id_hospital;
                                                                const nuevoNombreDes = hosp.nombre

                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    hospital_destino_nombre: nuevoNombreDes,
                                                                    hospital_destino: nuevoIdDes
                                                                }));
                                                                console.log('id_hospital_org:', formData.hospital_destino)  
                                                                setSugerenciasOrig(false);                                                                
                                                            }}
                                                            className={`px-3 py-2 text-[11px] cursor-pointer transition-colors ${
                                                                    darkMode 
                                                                    ? 'hover:bg-blue-600 text-gray-200 border-b border-gray-700/40' 
                                                                    : 'hover:bg-blue-50 text-slate-700 border-b border-gray-100'
                                                                } last:border-none`}
                                                        >
                                                            <div className="font-bold">{hosp.nombre}</div>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                        
                                        {/*Tipo de Servicio IMSS*/}
                                        <div className="flex flex-col gap-1">
                                            <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                Tipo de Servicio
                                            </label>
                                            <select
                                                name='id_servicio_prestado'
                                                value={formData.id_servicio_prestado}
                                                onChange={(e) => {
                                                    const id = e.target.value;
                                                    const serv = servicios.find(s => s.id_servicio_prestado == id);

                                                    setFormData(prev => ({
                                                        ...prev,
                                                        id_servicio_prestado: id,
                                                        nombre_servicio_prestado: serv ? serv.nombre : ''
                                                    }));
                                                }}
                                                className={`px-2 py-1.5 text-xs rounded-md border outline-none cursor-pointer transition-all
                                                     ${darkMode 
                                                            ? 'border-gray-700 text-white' 
                                                            : 'bg-white border-gray-300 text-gray-800'}`}
                                            >
                                                <option 
                                                    value="" 
                                                    className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                                    {cargando ? 'Cargando...' : 'Seleccionar Servicio...'}
                                                </option> 

                                                     {servicios.filter(e => e.id_tipo_servicio === 2)
                                                     .map((serv) => (
                                                    <option 
                                                        key={serv.id_servicio_prestado} 
                                                        value={serv.id_servicio_prestado} 
                                                        className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                    >
                                                        {serv.nombre}
                                                    </option>
                                                ))}
                                            </select>                                 
                                        </div>

                                        {/*Lista de traslados*/}
                                        <div className="flex flex-col gap-1">
                                            <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                Tipo de Traslado
                                            </label>
                                            <select
                                                name='tipo_traslado'
                                                value={formData.tipo_traslado}
                                                onChange={handleChange}
                                                className={`px-2 py-1.5 text-xs rounded-md border outline-none cursor-pointer transition-all
                                                     ${darkMode 
                                                            ? 'border-gray-700 text-white' 
                                                            : 'bg-white border-gray-300 text-gray-800'}`}
                                            >
                                                <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                                    {cargando ? 'Cargando...' : 'Seleccionar Traslado...'}</option>
                                                {Traslados_Tipos.map((opcion, index) => (
                                                    <option key={index} value={opcion} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                                        {opcion}
                                                    </option>
                                                ))}
                                            </select>                                 
                                        </div>   
                                                                     
                                        {/* Nota: Para el campo "Diagnóstico" o "Nota" que ocupan todo el ancho, usa col-span-2 */}
                                        <div className="flex flex-col md:flex-row items-strech md:items-end gap-3 w-full">
                                            {/*Lista de Prioridad*/}
                                            <div className="flex flex-col gap-1 w-full md:flex-1">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    Prioridad
                                                </label>
                                                    <select
                                                        name='prioridad'
                                                        value={formData.prioridad}
                                                        onChange={handleChange}  
                                                        className={`px-2 py-1.5 text-xs rounded-md border outline-none cursor-pointer transition-all
                                                            ${darkMode 
                                                                ? 'border-gray-700 text-white' 
                                                                : 'bg-white border-gray-300 text-gray-800'}`}    
                                                    >
                                                        <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                                            {cargando ? 'Cargando...' : 'Seleccionar Prioridad...'}</option>
                                                        {Prioridad.map((opcion, index) => (
                                                            <option key={index} value={opcion} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                                                {opcion}
                                                            </option>
                                                        ))}
                                                    </select>                                 
                                            </div>   
                                            {/*Boton Siguiente*/}
                                            <div className="w-full md:w-auto md:flex-srink-0">
                                                <button className={`flex items-center justify-center gap-3 w-full p-1.5 rounded-xl transition-all duration-300 group cursor-pointer
                                                    ${darkMode 
                                                        ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                                        : 'text-white bg-slate-700 hover:bg-slate-500'}`}
                                                    onClick={() => {
                                                                    setIsEstadoOpen(true);
                                                                    setMenuSolicitante(false);
                                                                }}>
                                                    <span className="text-sm foun-bold">Siguiente</span>
                                                    <MoveRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                                                </button>                        
                                            </div>
                                        </div>   
                                    </div>
                                </div>
                            </div>         
                        </div>
                    </div>
                </div>
                
                {/* Sección de Seguimiento*/}
                <div className={`mt-8 p-6 rounded-xl border-2 transition-all ${
                    darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                }`}>
                    <h4 className={`text-lg font-bold ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>Folios en Seguimiento</h4>
                    <div className="flex flex-wrap gap-4">
                    {serviciosImss?.filter(s => {
                        const estatus = String(s.estatus_servicio).toUpperCase();
                        return estatus !== 'CANCELADO' && estatus !== 'FINALIZADO';
                    }).length > 0 ? (
                        
                        serviciosImss
                            .filter(s => {
                                const estatus = String(s.estatus_servicio).toUpperCase();
                                return estatus !== 'CANCELADO' && estatus !== 'FINALIZADO';
                            }) 
                            .map((servicio) => (
                                <CardSeguimientoGen 
                                    key={servicio.id_servicios} 
                                    servicio={servicio} 
                                    darkMode={darkMode} 
                                    onPress={(s, tipo) => abrirModalSeguimiento(s,tipo)}
                                />
                            ))
                    ) : (
                        <p className="text-gray-400 italic text-sm p-4">
                            {cargando ? "Cargando servicios..." : "Sin unidades activas en turno"}
                        </p>
                    )}
                    </div>
                </div>

                <div className="mb-6">
                    <h5 className={`text-xl font-bold text-center 
                        ${darkMode 
                            ? 'text-gray-200' 
                            : 'text-gray-800'}`}
                    >
                        Historial de servicios Imss
                    </h5>
                </div> 

                {/* Sección de Historial de Folios */}
                <div className={`mt-8 p-6 rounded-xl border-2 overflow-x-auto transition-all ${
                    darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                }`}>
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h4 className={`text-lg font-bold 
                                ${darkMode 
                                    ? 'text-gray-200' 
                                    : 'text-gray-800'}`}
                            >
                                Servicios Imss
                            </h4>
                            <p className="text-gray-500 text-xs">
                                Resumen operativo de los servicios registrados
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                        
                            {/*Fecha Periodo*/}

                            <div className="flex items-center gap-2">

                                <label className={`text-xs font-semibold ${
                                    darkMode
                                        ? 'text-gray-300'
                                        : 'text-gray-700'
                                }`}>
                                    Fecha:
                                </label>

                                <select
                                    value={filtroFecha}
                                    onChange={(e) =>
                                        setFiltroFecha(e.target.value)
                                    }
                                    className={`px-3 py-2 rounded-xl text-sm border outline-none ${
                                        darkMode
                                            ? 'bg-gray-800 border-gray-700 text-white'
                                            : 'bg-white border-gray-300 text-gray-800' 
                                    }`}
                                >
                                    <option value="GUARDIA_ACTUAL">
                                        Guardia actual
                                    </option>

                                    {fechasDisponibles.map((item) => (
                                        <option
                                            key={item.valor}
                                            value={item.valor}
                                        >
                                            {item.fecha.toLocaleDateString('es-MX', {
                                                day: '2-digit',
                                                month: '2-digit',
                                                year: 'numeric'
                                            })}
                                        </option>
                                    ))}
                                </select>

                            </div>

                            {/*Estatus*/}

                            <div className="flex items-center gap-2">

                                <label className={`text-xs font-semibold ${
                                    darkMode
                                        ? 'text-gray-300'
                                        : 'text-gray-700' 
                                }`}>
                                    Estatus
                                </label>

                                <select
                                    value={filtroEstatus}
                                    onChange={(e) =>
                                        setFiltroEstatus(e.target.value)
                                    }
                                    className={`px-3 py-2 rounded-xl text-sm border outline-none ${
                                        darkMode
                                            ? 'bg-gray-800 border-gray-700 text-white'
                                            : 'bg-white border-gray-300 text-gray-800' 
                                    }`}
                                >
                                    <option value="TODOS">
                                        Todos
                                    </option>

                                    <option value="FINALIZADO">
                                        Finalizado
                                    </option>

                                    <option value="CANCELADO">
                                        Cancelado
                                    </option>

                                </select>
                            </div>

                            {/*Folio*/}

                            <div className="flex items-center gap-2">
                                
                                <label
                                    className={`text-xs font-simibold ${
                                        darkMode
                                            ? 'text-gray-300'
                                            : 'text-gray-700'
                                    }`}
                                >
                                    Folio:
                                </label>

                                <input
                                    type='text'
                                    value={filtroFolio}
                                    onChange={(e) => setFiltroFolio(e.target.value)}
                                    placeholder='Buscar folio...'
                                    className={`px-3 py-2 rounded-xl text-sm border outline-none ${
                                        darkMode
                                            ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500'
                                            : 'bg-white border-gray-300 text-gray-800 placeholder-gray-400'
                                    }`}
                                />
                                </div>

                        </div>                                

                    </div>
                
                    <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
                        <table className="w-full text-left border-collapse min-w-[600px]"> 
                            <thead>
                                <tr className={`text-[10px] uppercase tracking-widest border-b border-gray-800 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>
                                <th className="pb-4 font-bold px-2">Folio</th>
                                <th className="pb-4 font-bold px-2">Paciente</th>
                                <th className="pb-4 font-bold px-2">Origen / Destino</th>
                                <th className="pb-4 font-bold px-2">Unidad</th>
                                <th className="pb-4 font-bold px-2">Estado</th>
                                <th className="pb-4 font-bold text-right px-2">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800/50">
                                {serviciosVisibles.length > 0 ? (
                                    serviciosVisibles.map((item, index) => (
                                        <tr key={index} className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-600'} hover:bg-gray-500/5 transition-colors`}>
                                            <td className="py-4 px-2 font-mono font-bold text-blue-500">
                                                {item.folio}
                                            </td>
                                            <td className="py-4 px-2">
                                                <div className="font-bold text-sm">{item.paciente_nombre}</div>
                                                {/*<div className="opacity-60 text-[10px]">{item.paciente_nss}</div>*/}
                                            </td>
                                            <td className="py-4 px-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="truncate max-w-[120px]">{item.hospital_origen}</span>
                                                    <MoveRight className="w-3 h-3 text-gray-500" />
                                                    <span className="truncate max-w-[120px]">{item.hospital_destino}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-2">
                                                {/* Aquí podrías mostrar la unidad asignada si la tienes en los datos */}
                                                <span className="px-2 py-1 rounded bg-gray-500/10 border border-gray-500/20">
                                                    {item.clave_unidad || 'Pendiente'}
                                                </span>
                                            </td>
                                            <td className="py-4 px-2">
                                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                                                    item.estatus_servicio === 'FINALIZADO' || item.estatus_servicio === 'CANCELADO' ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500 animate-pulse'
                                                }`}>
                                                    {item.estatus_servicio || 'ACTIVO'}
                                                </span>
                                            </td>
                                            <td className="py-4 px-2 text-right">
                                                <button 
                                                    title='Ver reporte' 
                                                    onClick={() => {
                                                        setServicioSeleccionado(item)
                                                        setReporteImss(true)
                                                    }}
                                                    className="p-2 hover:bg-blue-500/10 rounded-lg transition-colors"
                                                >
                                                    <FileText className="w-4 h-4 text-blue-400" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="py-10 text-center text-gray-500 italic">
                                            No se han registrado servicios el día de hoy.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </main>
        <AgregarSolicitante isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)} 
            darkMode={darkMode}
            cargarSol={cargarSolicitantes}
        />

        <AgregarEstado isOpen={isEstadoOpen}
            onClose={() => setIsEstadoOpen(false)} 
            darkMode={darkMode}
            formData={formData}
            solicitanteData={datosSolicitante}
            Enviar={handleEnviarRegistro}
        />

        <ReporteImss
            isOpen={reporteImss}
            onClose={() => setReporteImss(false)}
            darkMode={darkMode}
            servicioReporte={servicioSeleccionado}
        />

            {tipoModalAbierto === 'MODAL_ASIGNAR' && (
                <AsignarUnidad
                    isOpen={true}
                    darkMode={darkMode}
                    servicio={servicioSeleccionado}
                    recargarDatos={cargarServiciosImss}
                    onClose={() => setTipoModalAbierto(null)}
                />
            )} 

            {tipoModalAbierto === 'MODAL_TIEMPOS' && (
                <Seguimiento
                    isOpen={true}
                    darkMode={darkMode}
                    servicio={servicioSeleccionado}
                    recargarDatos={cargarServiciosImss}
                    listaAsignaciones={asignacionUnidad}
                    listaHospitales={hospitales}
                    onClose={() => setTipoModalAbierto(null)}
                />
            )}
    </div>
  );
};

export default FoliosImss;