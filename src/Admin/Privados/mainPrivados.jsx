import React, { useState, useEffect, useMemo, useRef} from 'react';
import { Moon, Sun, Menu, MoveRight, FileText, AlertTriangle} from 'lucide-react'; 
import { useNavigate } from 'react-router-dom';
import CargarCotizaciones from './CargarCotcizaciones';
import SeguimientoPriv from './SeguimientoPriv';
import KPIUnidades from '../../components/KPIUnidades';
import Sidebar from '../../components/Sidebar';
import CardSeguimientoGen from '../../components/Card_seg_asign_gen/CardSeguimientoGen';
import { getCotizaciones, getPrivados, getServiciosPrivados, getUltimoFolioCotizacion, registrarCotizacion } from '../../services/privadosservice';
import { getServicios } from '../../services/serviciosService';
import ConfirmarServicioPriv from './ConfirmarServicioPriv';
import ReportePrivados from './ReportePrivados';
import * as htmlToImage from 'html-to-image';
import ReporteSolPriv from './ReporteSolPriv';
import Notificacion_2 from '../../Sonidos/Notificacion_2.mp3';

const Traslados_Tipos = [
    "Local",
    "Local-Foráneo",
    "Foráneo-Local",
    "Foráneo-Foráneo"
];

const initialFormData = {
    //Servicios
    folio: '',
    fecha_creacion: '',
    hora_creacion:'',
    nombre_solicitante: '',
    contacto_solicitante: '',
    observaciones: '',

    //servicios_costos
    tipo_traslado: '',
    id_servicio_prestado: '',
    nombre_servicio: '',
    precio_base: '',
    tiempo_espera: '',
    costo_hora: '',
    costo_km: '',
    costo_espera: '',
    horas_espera: '',

    //adicionales
    honorario_med: '',
    costo_honorario: '',
    nombre_honorario: '',
    req_especiales: '',
    extras: '',
    observaciones_adicionales: '',
    pol_cancelacion: '',
    total: '',
    
    //paciente
    diagnostico: '',

    //destinos
    lugar_origen: '',
    lugar_destino: '',
    observaciones_destinos: '',
    km_estimados: '',
    cotizacion_km: '',

    folio_cotizacion:'',

};


const MainPrivados = () => {

    const navigate = useNavigate();

    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window === 'undefined') return false;
        const savedTheme = localStorage.getItem('app-theme');
        if (savedTheme === 'dark') return true;
        if (savedTheme === 'light') return false;
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });
  
    
    const [cargando, setCargando] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const setTheme = (isDark) => {
        localStorage.setItem('app-theme', isDark ? 'dark' : 'light');
        setDarkMode(isDark);
    };

    const toggleTheme = () => setTheme(!darkMode);
    const [mostrarRecursos, setMostrarRecursos] = useState(false);
    const [mostrarMapa, setMostrarMapa] = useState(false);
    const [Cancelacion, setCancelacion] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEstadoOpen, setIsEstadoOpen] = useState(false);

    const [servicioSeleccionado, setServicioSeleccionado] = useState(null);
    const [tipoModalAbierto, setTipoModalAbierto] = useState(null);


    const [formData, setFormData] = useState(initialFormData);

    const [datosPrivados, setDatosPrivados] = useState([]);
    const [servicios, setServicios] = useState([]);
    const [cotizaciones, setCotizaciones] = useState([]);
    const [cotizacionSeleccionada, setCotizacionSeleccionada] = useState(null);
    const [serviciosPrivados, setServiciosPrivados] = useState([]);
    const [reportePrivado, setReportePrivado] = useState(false);

    const hojaRef = useRef(null);
    const [copiando, setCopiando] = useState(false);

    const [filtroFecha, setFiltroFecha] = useState('GUARDIA_ACTUAL');
    const [filtroEstatus, setFiltroEstatus] = useState('TODOS');
    const [filtroFolio, setFiltroFolio] = useState('');


    const limpiarCampos = () => {
        setFormData(initialFormData);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => {
            const nuevoForm = {
                ...prev,
                [name]: value
            };

            if (name === 'tipo_traslado' && value === 'Local') {
                nuevoForm.km_estimados = '';
                nuevoForm.cotizacion_km = '';
            }

            return nuevoForm;
        });
    };   

    const objetoPrivados = datosPrivados[0];

    const siguienteNumero = objetoPrivados?.ultimo_numero + 1;

    const folioAutomatico = `${objetoPrivados?.clave}-${objetoPrivados?.año}-${String(siguienteNumero).padStart(4, "0")}`;

    const handleServicioChange = (e) => {

        const idServicioPrestado = e.target.value;

        if (!idServicioPrestado) {
            setFormData(prev => ({
                ...prev,
                id_servicio_prestado: '',
                nombre_servicio: '',
                precio_base: '',
                tiempo_espera: '',
                costo_hora: '',
                costo_km: '',
                costo_espera: '',
                horas_espera: '',
                extras: ''
            }));

            return;
        }

        const servicioEncontrado =  servicios.findLast(
            item => String(item.id_servicio_prestado) === String(idServicioPrestado)
        );

        if (!servicioEncontrado) {
            return;
        }

        setFormData(prev => ({
            ...prev,
            id_servicio_prestado: idServicioPrestado,
            nombre_servicio: servicioEncontrado.nombre,
            
            precio_base: formatearMoneda(servicioEncontrado.costo_base ?? ''),
            costo_hora: formatearMoneda(servicioEncontrado.costo_espera ?? ''),
            costo_km: formatearMoneda(servicioEncontrado.costo_km ?? ''),
            tiempo_espera: servicioEncontrado.horas_espera ?? '',

            extras: servicioEncontrado.extras ?? '',
        }));
    };

    const handleHonorarioChange = (e) => {

        const idHonorarioSeleccionado = e.target.value;

        if (!idHonorarioSeleccionado) {
            setFormData(prev => ({
                ...prev,
                honorario_med: '',
                costo_honorario: ''
            }));

            return;
        }

        const servicioEncontrado = servicios.findLast(
            item => String(item.id_servicio_prestado) === String(idHonorarioSeleccionado)
        );

        if (!servicioEncontrado) {
            return;
        }

        setFormData(prev => ({
            ...prev,
            honorario_med: idHonorarioSeleccionado,
            nombre_honorario: servicioEncontrado.nombre,


            costo_honorario: formatearMoneda(servicioEncontrado.costo_base ?? '')
        }));
    };

    const fechaHoy = new Date().toLocaleDateString('es-MX', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
        });
        const handleNavigation = (ruta) => {
            navigate(ruta); 
            setSidebarOpen(false);
    };

    const copiarReporteComoImagen = async () => {

        if (!hojaRef.current) {
            console.error('No se encontro el reporte para generar la imagen');
            return;
        }

        setCopiando(true);

        try {

            const blob = await htmlToImage.toBlob(hojaRef.current, {
                cacheBust: true,
                backgroundColor:'#ffffff',
                pixelRatio: 3,
            });

            if (!blob) {
                throw new Error('No se pudo generar la imagen');
            }

            try {
                const item = new ClipboardItem({
                    'image/png':blob
                });

                await navigator.clipboard.write([item]);

                alert('Imagen copiado al portapapeles');

            } catch (clipError) {

                console.warn(
                    'No se pudo copiar al portapapeles. Se descargará la imagen',
                    clipError
                );

                const link = document.createElement('a');

                link.download = `Reporte-${formData.folio || 'Privado'}.png`;
                link.href = URL.createObjectURL(blob);

                link.click();

                URL.revokeObjectURL(link.href);

                alert(
                    'No fue posible copiar la imagen. Se descargó automáticamente.'
                );
            }

        } catch (error) {

            console.error('Error al generar imagen:', error);

            alert('No se pudo generar la imagen del reporte.');

        } finally {

            setCopiando(false);
        }
    };

    const formularioSuficientementeCompleto = () => {

        const camposPrincipales = [
            formData.nombre_solicitante,
            formData.contacto_solicitante,
            formData.diagnostico,
            formData.tipo_traslado,
            formData.id_servicio_prestado,
            formData.lugar_origen,
            formData.lugar_destino,
        ];

        const camposLlenos = camposPrincipales.filter(
            campo => 
                campo !== null &&
                campo !== undefined &&
                String(campo).trim() !== ''
        ).length;

        if (camposLlenos < 5){
            return false;
        }

        if (formData.tipo_traslado !== 'Local') {
            if (
                !formData.km_estimados ||
                !formData.costo_km ||
                !formData.cotizacion_km
            ) {
                return false;
            }
        }

        return true;
    };

    const abrirModalSeguimiento = (servicio, tipo) => {
        setServicioSeleccionado(servicio);
        setTipoModalAbierto(tipo);
    };

    const obtenerDatosConfirmacion = () => {
    

        const servicioEncontrado = servicios.find(
            item =>
                String(item.id_servicio_prestado) === 
                String(formData.id_servicio_prestado)
        )
        
        return {

            folio_cotizacion: cotizacionSeleccionada?.folio_cotizacion || null,

            nombre_sol: formData.nombre_solicitante,
            contacto_sol: formData.contacto_solicitante,

            id_servicio_prestado: formData.id_servicio_prestado,
            nombre_servicio: servicioEncontrado?.nombre ||'',

            tipo_traslado: formData.tipo_traslado,

            origen: formData.lugar_origen,
            destino: formData.lugar_destino,

            med_honorario: formData.honorario_med || null,

            padecimiento: formData.diagnostico,
            requisitos: formData.req_especiales,
            observaciones: formData.observaciones_adicionales,

            precio_base: formData.precio_base,
            costo_hora: formData.costo_hora,
            costo_km: formData.costo_km,
            tiempo_espera: formData.tiempo_espera,

            km_estimados: formData.km_estimados,
            cotizacion_km: formData.cotizacion_km,

            extras: formData.extras,
            costo_honorario: formData.costo_honorario,

            total: formData.total,

            es_cotizacion: !!cotizacionSeleccionada
        };
    };

    const formatearMoneda = (valor) => {
        if (valor === null || valor === undefined || valor === '') return '';
        
        const limpio= valor.toString().replace(/[^\d.]/g, '');
        const numero = parseFloat(limpio);

        if (isNaN(numero)) return '';
        
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN',
            minimumFractionDigits: 0, 
            maximumFractionDigits: 0,
        }).format(numero);
    };

    const calculadoraPrecios = () => {

        if (formData.tipo_traslado === 'Local') {
            setFormData(prev => ({
                ...prev,
                cotizacion_km: ''
            }));
            return;
        }
        
        const distancia = formData.km_estimados;
        const costoKm = formData.costo_km;

        const KmStr = distancia 
            ? distancia.toString().replace(/[^\d.]/g, '') 
            : "0";

        const costoStr = costoKm 
            ? costoKm.toString().replace(/[^\d.]/g, '') 
            : "0";

        const km = parseFloat(KmStr) || 0;
        const costo = parseFloat(costoStr) || 0;

        let resultado = "";

        if (km > 0) {
            const total = km * costo;
            resultado = formatearMoneda(total);
        }

        setFormData((prev) => ({
            ...prev,
            cotizacion_km: resultado
        }));

    };

    const calculadoraTotal = () => {
        const extraerNumero = (v) => parseFloat(v?.toString().replace(/[^\d.]/g, '')) || 0;

        const Dis = extraerNumero(formData.cotizacion_km);
        const Bas = extraerNumero(formData.precio_base);
        const Hon = extraerNumero(formData.costo_honorario);

        const subTot = Dis + Bas + Hon;
        
        
        if (subTot === 0) {
            setFormData((prev) => ({
                ...prev,
                total: '$0.00'
            }))
            return;
        }

        const TotalDef = Math.ceil(subTot / 100) * 100;
        setFormData((prev) => ({
            ...prev,
            total: formatearMoneda(TotalDef)
        }))
    };


    const generarFolioCotizacion = (ultimoFolio) => {

        const añoActual = new Date().getFullYear();

        if (!ultimoFolio) {
            return `COT-${añoActual}-0001`;
        }

        const partes = String(ultimoFolio).split('-');

        const añoFolio = parseInt(partes[1], 10);
        const numeroFolio = parseInt(partes[2], 10);

        if (isNaN(añoFolio) || isNaN(numeroFolio)) {
            return `COT-${añoActual}-0001`;
        }

        if (añoFolio !== añoActual) {
            return `COT-${añoActual}-0001`;
        }

        return `COT-${añoActual}-${String(numeroFolio + 1).padStart(4, '0')}`;
    };

    const cargarFolioCotizacion = async () => {
        
        try {

            const data = await getUltimoFolioCotizacion();

            if (!data.success) {
                console.error('No se pudo encontrar el folio');
                return;
            }

            const ultimoFolio = data.folio_cot?.[0]?.folio_cotizacion || null;

            const nuevofolio = generarFolioCotizacion(ultimoFolio);

            setFormData(prev => ({
                ...prev,
                folio_cotizacion: nuevofolio
            }));
        } catch (error) {

            console.error('Error obteniendo folio de cotizacion:', error);
        }
    };

    const GuardarCotizacion = async () =>{

        try {

            const datosCotizacion = {
                folio_cotizacion: formData.folio_cotizacion,
                fecha_cotizacion: new Date(),

                nombre_sol: formData.nombre_solicitante,
                contacto_sol: formData.contacto_solicitante,

                id_servicio_prestado: formData.id_servicio_prestado,
                tipo_traslado: formData.tipo_traslado,
                origen: formData.lugar_origen,
                destino: formData.lugar_destino,

                med_honorario: formData.honorario_med || null,
                padecimiento: formData.diagnostico,
                requisitos: formData.req_especiales,
                observaciones: formData.observaciones_adicionales
            };


            const data = await registrarCotizacion(datosCotizacion);

            if (data.success) {

                alert('Cotzacion registrada correctamente');

                limpiarCampos();

                cargarCotizaciones();

                await cargarFolioCotizacion();

            };

        } catch (error) {

            console.error('Error al guardar cotizacion:', error);

            alert(error.message || 'Error al guardar cotizacion');
        }            
    };

    const CargarRegistro = (cotizacion) => {
        
        alert('Cotizacion cargada:', cotizacion.folio_cotizacion);

        const servicioEncontrado = servicios.find(
            item => 
                String(item.id_servicio_prestado) ===
                String(cotizacion.id_servicio_prestado)
        );

        const honorarioEncontrado = servicios.find(
            item =>
                String(item.id_servicio_prestado) ===
                String(cotizacion.med_honorario)
        );

        setFormData(prev => ({
                ...prev,
                nombre_solicitante: cotizacion.nombre_sol || '',
                contacto_solicitante: cotizacion.contacto_sol || '',

                tipo_traslado: cotizacion.tipo_traslado || '',

                lugar_origen: cotizacion.origen || '',
                lugar_destino: cotizacion.destino || '',

                diagnostico: cotizacion.padecimiento || '',
                req_especiales: cotizacion.requisitos || '',
                observaciones_adicionales: cotizacion.observaciones || '',

                id_servicio_prestado: cotizacion.id_servicio_prestado || '',
                nombre_servicio: servicioEncontrado.nombre || '',

                precio_base: servicioEncontrado
                    ? formatearMoneda(servicioEncontrado.costo_base ?? '')
                    : '',
                
                costo_hora: servicioEncontrado
                    ? formatearMoneda(servicioEncontrado.costo_espera ?? '')
                    : '',
                
                costo_km: servicioEncontrado
                    ? formatearMoneda(servicioEncontrado.costo_km ?? '')
                    : '',
                
                tiempo_espera: servicioEncontrado
                    ? servicioEncontrado.horas_espera ?? ''
                    : '',
                
                extras: servicioEncontrado
                    ? servicioEncontrado.extras ?? ''
                    : '',
                
                             
                
                honorario_med: cotizacion.med_honorario || '',
                nombre_honorario: honorarioEncontrado?.nombre || '',

                costo_honorario: honorarioEncontrado
                    ? formatearMoneda(honorarioEncontrado.costo_base ?? '')
                    : ''                
            }));
        
        setCotizacionSeleccionada(cotizacion);
        setIsModalOpen(false);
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
                inicioGuardia.getDate()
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

        if (!serviciosPrivados || serviciosPrivados.length === 0) {
            return [];
        }

        const { inicio, fin } = obtenerGuardiaActual();

        const folioBuscado = filtroFolio.trim().toLowerCase();

        return serviciosPrivados.filter((servicio) => {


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
    }, [serviciosPrivados, filtroEstatus, filtroFecha, filtroFolio]);

    const fechasDisponibles = useMemo(() => {

        if (!serviciosPrivados || serviciosPrivados.length === 0) {
            return [];
        }

        const fechas = serviciosPrivados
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

    }, [serviciosPrivados]);
  
  
    const cargarDatosPrivados = async () => {

        try {

            const data = await getPrivados();

            if (data.success) {
                setDatosPrivados(data.datos_priv);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const cargarServicioPrestado = async () => {

        try {
            
            const data = await getServicios();

            if (data.success) {
                const serviciosFiltrados = data.service.filter(
                    (servicio) => servicio.id_tipo_servicio === 1
                );

                setServicios(serviciosFiltrados)
            }
        } catch (error) {
            console.error(error);
        }

    };

    const cargarCotizaciones = async () => {

        try {
            const data = await getCotizaciones();

            if (data.success) {
                setCotizaciones(data.datos_cotizacion);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const cargarServiciosPrivados = async () => {

        try {
            const data = await getServiciosPrivados();

            if (data.success) {
                const soloPriv = data.serviciosGen.filter(
                    a => a.id_tipo_servicio === 1);

                setServiciosPrivados(soloPriv);
            }
        } catch (error) {
            console.error(error);
        }
    };


    useEffect(() => {
        const cargarTodo = async () => {
            setCargando(true);
            try {
                await Promise.all([
                    cargarDatosPrivados(),
                    cargarServicioPrestado(),
                    cargarFolioCotizacion(),
                    cargarCotizaciones(),
                    cargarServiciosPrivados(),
                ]);
            } catch (error) {
                console.error('Error al cargar datos:', error);
            } finally {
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

        if (folioAutomatico) {
            setFormData(prev => ({
                ...prev,
                folio: folioAutomatico
            }));
        }

        if (fechaHoy) {
            setFormData (prev => ({
                ...prev,
                fecha_creacion: fechaHoy
            }));
        }
    }, [folioAutomatico, fechaHoy]);

    useEffect(() => {
        calculadoraPrecios();
    }, [formData.km_estimados, formData.costo_km, formData.tipo_traslado]);

    useEffect(() => {
        calculadoraTotal();
    }, [formData.cotizacion_km, formData.precio_base, formData.costo_honorario]);



    return (
        <div className={`flex min-h-screen transition-colors duration-500 ${darkMode ? 'dark bg-[#050a18] text-white' : 'bg-white text-gray-900'}`}>
        
            <Sidebar
            darkMode={darkMode}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            />

            {/* CONTENIDO PRINCIPAL*/}
            <main className="flex-1 flex flex-col min-w-0 lg:ml-56 sm:lg:ml-64 w-full">
                
                <header className={`sticky top-0 z-20 flex justify-between items-center p-3 sm:p-4 md:p-6 transition-colors duration-500 border-b ${
                darkMode ? 'bg-[#050a18]/80 border-gray-800 backdrop-blur-md': 'bg-white/80 border-gray-100 backdrop-blur-md'
                }`}>
                    <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                        <button onClick={() => setSidebarOpen(true)}
                        className={`p-2 rounded-lg sm:rounded-xl border-2 lg:hidden shrink-0  ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                            <Menu className="w-4 h-4 sm:w-5 h-5" />
                        </button>

                        <div className="min-w-0">
                        <h2 className={`text-lg sm:text-2xl md:text-3xl font-bold truncate ${darkMode ? 'text-white' : 'text-gray-950'}`}>Servicios Privados</h2>
                        <p className={`text-xs sm:text-sm ${darkMode ? 'text-gray-200' : 'text-gray-950'}`}>Particulares y Convenios directos</p>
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
                                ${darkMode ? 'text-gray-200' : 'text-gray-950'
                            }`}>
                                {cargando ? 'Conectando con la base de datos...' : 'Modulo privados operativo'}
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
                                <h4 className={`text-lg font-bold ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    Nueva solicitud privada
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
                            mostrarRecursos ? 'max-h-[5000px] sm:max-h-[3500px] lg:max-h-[2500px] opacity-100 border-t border-gray-100 dark:border-gray-800' : 'max-h-0 opacity-0'
                        }`}>
                            <div className="p-6 space-y-4">
                                {/* AQUÍ VAN TUS NUEVOS RECURSOS (Formularios, Tablas, etc) */}                            
                                <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
                                    
                                    <div className={`lg:col-span-2 rounded-xl border-2 transition-all duration-300 overflow-hidden w-full ${
                                        darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                                    }`}>
                                        {/* Cabecera más compacta (py-2 en lugar de py-4) */}
                                        <div className={`px-4 py-2 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                                            <h1 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                            Datos de Cotización
                                            </h1>
                                        </div>

                                        {/* Cuerpo con padding reducido (p-4) y texto más pequeño (text-xs) */}
                                        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                                            
                                            {/* Ejemplo de Input compactado */}
                                            <div className="flex flex-col gap-1 min-w-0">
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
                                            <div className="flex flex-col gap-1 min-w-0">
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
                                            <div className="flex flex-col gap-1 min-w-0">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider text-gray-500`}>
                                                    Solicitante
                                                </label>
                                                
                                                <input
                                                    name='nombre_solicitante'            
                                                    value={formData.nombre_solicitante}
                                                    onChange={handleChange}
                                                    placeholder="Nombre del solicitante"
                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                                    darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                    }`}
                                                />
                                            </div>
                                            {/*Telefono-Contacto*/}
                                            <div className="flex flex-col gap-1 min-w-0">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    Telefono / Contacto
                                                </label>
                                                <input
                                                    name='contacto_solicitante'
                                                    value={formData.contacto_solicitante}
                                                    onChange={handleChange}
                                                    placeholder="Telefono / Contacto"
                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                                    darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                    }`}
                                                />                               
                                            </div>
                                    
                                            {/* Nota: Para el campo "Diagnóstico" o "Nota" que ocupan todo el ancho, usa col-span-2 */}
                                            <div className="flex flex-col gap-1 col-span-1 sm:col-span-2 min-w-0">
                                            <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                Padecimiento
                                            </label>
                                            <textarea
                                                name='diagnostico'
                                                value={formData.diagnostico}
                                                onChange={handleChange}
                                                placeholder="Diagnóstico principal"
                                                className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                                darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                }`}
                                            />
                                            </div>
                                            
                                            <div className="flex flex-col gap-1 min-w-0">
                                            <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                Tipo traslado
                                            </label>
                                                <select
                                                    name='tipo_traslado'
                                                    value={formData.tipo_traslado}
                                                    onChange={handleChange}
                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none cursor-pointer transition-all ${
                                                    darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                                                }`}>
                                                    <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                                        {cargando ? 'Cargando...' : 'Seleccionar Traslado...'}</option>
                                                    {Traslados_Tipos.map((opcion, index) => (
                                                        <option key={index} value={opcion} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                                            {opcion}
                                                        </option>
                                                    ))}
                                                </select>   
                                            </div>

                                            <div className="flex flex-col gap-1 min-w-0">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    Tipo de servicio solicitado
                                                </label>
                                                <select
                                                    name='id_servicio_prestado' 
                                                    value={formData.id_servicio_prestado}
                                                    onChange={handleServicioChange}
                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none cursor-pointer transition-all 
                                                        ${darkMode 
                                                            ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' 
                                                            : 'bg-gray-50 border-gray-200 text-gray-600'
                                                        }`
                                                    }
                                                >
                                                    <option 
                                                        value="" 
                                                        className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                                        {cargando ? 'Cargando...' : 'Seleccionar Servicio...'}
                                                    </option>

                                                        {servicios
                                                            .filter(e => 
                                                                e.id_tipo_servicio === 1 &&
                                                                !e.nombre.toLowerCase().includes('honorarios')
                                                            )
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
                                            <div className="flex flex-col gap-1 min-w-0">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    Precio Base
                                                </label>
                                                <input
                                                    name='precio_base'
                                                    value={formData.precio_base}
                                                    onChange={handleChange}
                                                    readOnly
                                                    placeholder="$0.00"
                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                                        darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                    }`}
                                                />    
                                            </div>
                                            <div className="flex flex-col gap-1 min-w-0">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    Tiempo de espera (cortesia)
                                                </label>
                                                
                                                <div className="relative flex items-center">
                                                {/* El prefijo visual */}
                                                <span className="absolute left-3 text-[10px] font-bold text-gray-500 uppercase">
                                                    Min:
                                                </span>
                                                <input
                                                    name='tiempo_espera'
                                                    value={formData.tiempo_espera}
                                                    onChange={handleChange}
                                                    readOnly
                                                    placeholder="00:00"
                                                    className={`w-full pl-10 pr-2 py-1.5 text-xs rounded-md border outline-none transition-all ${
                                                    darkMode 
                                                        ? 'bg-[#1f2937]/50 border-gray-700 text-white focus:border-blue-500' 
                                                        : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-400'
                                                    }`}
                                                />
                                                </div>  
                                            </div>
                                            <div className="flex flex-col gap-1 min-w-0">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    Costo por Hora/Fraccion
                                                </label>
                                                
                                                <input
                                                    name='costo_hora'
                                                    value={formData.costo_hora}
                                                    onChange={handleChange}
                                                    readOnly
                                                    placeholder="$0.00"
                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                                        darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                    }`}
                                                />    
                                            </div>
                                            <div className="flex flex-col gap-1 min-w-0">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    costo por Km 
                                                </label>
                                                
                                                <input
                                                    name='costo_km'
                                                    value={formData.costo_km}
                                                    onChange={handleChange}
                                                    placeholder="$0.00"
                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                                        darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                    }`}
                                                />    
                                            </div>
                                        </div>
                                    </div>

                                    {/*Tabla Adicionales*/}
                                    <div className={`lg:row-span-2 h-full flex flex-col rounded-xl border-2 transition-all duration-300 overflow-hidden ${
                                        darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                                    }`}>
                                        {/* Cabecera */}
                                        <div className={`px-4 py-2 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                                            <h1 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                            Adicionales
                                            </h1>
                                        </div>

                                        {/* Cuerpo */}
                                        <div className="p-4 grid grid-cols-2 sm:grid-cols-2 gap-3 flex-1">
                                            
                                            {/* Input Horarios */}
                                            <div className="flex flex-col gap-1 relative">
                                            <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                Honorarios medicos
                                            </label>
                                                <select
                                                    name='honorario_med'
                                                    value={formData.honorario_med}
                                                    onChange={handleHonorarioChange}
                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none cursor-pointer transition-all ${
                                                    darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                                                }`}>
                                                    <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                                        {cargando ? 'Cargando...' : 'Seleccione Honorario...'}
                                                    </option>

                                                        {servicios
                                                            .filter(e => 
                                                                e.id_tipo_servicio === 1 &&
                                                                e.nombre.toLowerCase().includes('honorarios')
                                                            )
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

                                            {/* Input Costo */}
                                            <div className="flex flex-col gap-1 relative">
                                            <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                Costo honorarios
                                            </label>
                                                <input
                                                    name='costo_honorario'
                                                    value={formData.costo_honorario}
                                                    onChange={handleChange}
                                                    readOnly
                                                    placeholder="$0.00"
                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                                        darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                    }`}
                                                />   
                                            </div>
                                            
                                            {/*Requisitos*/}
                                            <div className="flex flex-col gap1 col-span-2">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    Requisitos especiales
                                                </label>
                                                <textarea
                                                    rows={2}
                                                    name='req_especiales'
                                                    value={formData.req_especiales}
                                                    onChange={handleChange}
                                                    placeholder="Ej. Oxigeno, monitor, ventilador, camilla especial, personal adicional, etc."
                                                    className={`px-2 py-2  text-xs rounded-md border outline-none ${
                                                        darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                    }`}
                                                />                                
                                            </div>
                                            <div className="flex flex-col gap1 col-span-2">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    Que incluye el servicio
                                                </label>
                                                    <textarea
                                                        rows={5}
                                                        name='extras'
                                                        value={formData.extras}
                                                        onChange={handleChange}
                                                        readOnly
                                                        placeholder="Descripcion de lo que incluye el servicio"
                                                        className={`px-2 py-1 text-xs rounded-md border outline-none ${
                                                            darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                        }`}
                                                    />                                
                                            </div>
                                            <div className="flex flex-col gap1 col-span-2">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    Observaciones
                                                </label>
                                                <textarea
                                                    rows={5}
                                                    name='observaciones_adicionales'
                                                    value={formData.observaciones_adicionales}
                                                    onChange={handleChange}
                                                    placeholder="Observaciones generales del servicio"
                                                    className={`px-2 py-1  text-xs rounded-md border outline-none ${
                                                        darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                    }`}
                                                />                                
                                            </div>
                                            <div className="flex flex-col gap1 col-span-2">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    Politica de cancelación
                                                </label>
                                                <textarea
                                                    rows={6}
                                                    value={Cancelacion || ''}
                                                    onChange={(e) => setCancelacion(e.target.value)}
                                                    placeholder="Condicones de cancelacion de acuerdo a la distancia"
                                                    className={`px-2 py-1  text-xs rounded-md border outline-none ${
                                                        darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                    }`}
                                                />                                
                                            </div>
                                            <div className="flex flex-col gap1 col-span-2">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    Resumen del servicio
                                                </label>
                                                <h1 className={`font-medium uppercase tracking-wider ${darkMode ? 'text-gray-100' : 'text-gray-500'}`} >Total: {formData.total} </h1>                              
                                            </div>
                                        </div>
                                    </div>


                                    {/*Tabla Mapa*/}
                                    <div className={`lg:col-span-2 rounded-xl border-2 transition-all duration-300 overflow-hidden w-full ${
                                        darkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                                    }`}>
                                        {/* Cabecera más compacta (py-2 en lugar de py-4) */}
                                        <div className={`px-4 py-2 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                                            <h1 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                            Localización y Ruta
                                            </h1>
                                        </div>

                                        {/* Cuerpo con padding reducido (p-4) y texto más pequeño (text-xs) */}
                                        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                            
                                            {/*Ubicación de Origen*/}
                                            <div className="flex flex-col gap-1 relative">
                                                <label className={`text-[10px] font-medium uppercase tracking-wider text-gray-500`}>
                                                    Lugar de origen
                                                </label>
                                                
                                                <input
                                                    name='lugar_origen'
                                                    value={formData.lugar_origen}
                                                    onChange={handleChange}
                                                    placeholder="Ej. Hospital X, Domicilio, etc"
                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                                    darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                    }`}
                                                />
                                            </div>
                                            {/*Ubicacion de Destino*/}
                                            <div className="flex flex-col gap-1 relative">
                                            <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                Lugar de destino
                                            </label>
                                                <input
                                                    name='lugar_destino'
                                                    value={formData.lugar_destino}
                                                    onChange={handleChange}
                                                    placeholder="Ej. Hospital General de Pachuca"
                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                                    darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                                                    }`}
                                                />                               
                                            </div>

                                            {/*Boton Ruta*/}
                                            <div className="py-5 flex flex-col gap-1 relative">
                                                <button
                                                    onClick={() => setMostrarMapa(true)}
                                                    disabled ={!formData.lugar_origen || !formData.lugar_destino}
                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none cursor-pointer ${
                                                        !formData.lugar_origen || !formData.lugar_destino
                                                            ? 'bg-gray-100 border-gray-200 text-gray-900 hover:bg-gray-200' 
                                                            : darkMode
                                                                ? 'text-white bg-blue-900 hover:bg-blue-800 border-transparent' 
                                                                : 'text-white bg-slate-700 hover:bg-slate-500 border-transparent'
                                                }`}> 
                                                    Trazar Ruta 
                                                </button>                               
                                            </div>

                                            {mostrarMapa && formData.lugar_origen && formData.lugar_destino && (
                                                <>
                                                    {/*Mapa se muestra siempre*/}
                                                    <div className="flex flex-col gap-1 col-span-1 sm:col-span-2 md:col-span-3">
                                                        <label className={`text-[10px] font-medium uppercase tracking-wider ${
                                                            darkMode ? 'text-gray-500' : 'text-gray-500'
                                                        }`}>
                                                            Visualización de ruta en tiempo real
                                                        </label>

                                                        <div className={`w-full h-80 rounded-lg overflow-hidden border ${
                                                            darkMode ? 'border-gray-700' : 'border-gray-200'
                                                        }`}>
                                                            <iframe
                                                                width="100%"
                                                                height="100%"
                                                                frameBorder="0"
                                                                style={{border: 0}}
                                                                src={`https://maps.google.com/maps?saddr=${encodeURIComponent(formData.lugar_origen)}&daddr=${encodeURIComponent(formData.lugar_destino)}&output=embed&dirflg=d`}
                                                                allowFullScreen
                                                            />
                                                        </div>

                                                        <button 
                                                            type="button"
                                                            onClick={() => {
                                                                const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
                                                                    formData.lugar_origen
                                                                )}&destination=${encodeURIComponent(
                                                                    formData.lugar_destino
                                                                )}&travelmode=driving`;

                                                                window.open(url, '_blank');
                                                            }}

                                                            className={`py-1 rounded-lg ${
                                                                darkMode
                                                                    ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                                                    : 'text-white bg-slate-700 hover:bg-slate-500'
                                                            }`}
                                                        >
                                                            Abrir en google maps
                                                        </button>

                                                    </div>

                                                    {formData.tipo_traslado && formData.tipo_traslado !== "Local" && (
                                                        <>
                                                            <div className="flex flex-col gap-1 relative animate-in fade-in slide-in-from-top-2 duration-300">
                                                                <label className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
                                                                    Km estimados
                                                                </label>

                                                                <input
                                                                    name='km_estimados'
                                                                    value={formData.km_estimados}
                                                                    onChange={handleChange}
                                                                    placeholder="0.00"
                                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                                                        darkMode
                                                                            ? 'bg-[#1f2937]/50 border-gray-700 text-white'
                                                                            : 'bg-gray-50 border-gray-200 text-gray-900'
                                                                    }`}
                                                                /> 
                                                            </div>

                                                            <div className="flex flex-col gap-1 relative animate-in fade-in slide-in-from-top-2 duration-400">
                                                                <label className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
                                                                    Costo ($)/km
                                                                </label>

                                                                <input 
                                                                    name='costo_km'
                                                                    value={formData.costo_km}
                                                                    onChange={handleChange}
                                                                    placeholder='$0.00'
                                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                                                        darkMode
                                                                            ? 'bg-[#1f2937]/50 border-gray-700 text-white'
                                                                            : 'bg-gray-50 border-gray-200 text-gray-900'
                                                                    }`}
                                                                />
                                                            </div>

                                                            <div className="flex flex-col gap-1 relative animate-in fade-in slide-in-from-top-2 duration-400">
                                                                <label className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
                                                                    Cotización estimada
                                                                </label>

                                                                <input 
                                                                    name='cotizacion_km'
                                                                    value={formData.cotizacion_km}
                                                                    onChange={handleChange}
                                                                    placeholder='$0.00'
                                                                    className={`px-2 py-1.5 text-xs rounded-md border outline-none ${
                                                                        darkMode
                                                                            ? 'bg-[#1f2937]/50 border-gray-700 text-white'
                                                                            : 'bg-gray-50 border-gray-200 text-gray-900'
                                                                    }`}
                                                                />
                                                            </div>
                                                        </>
                                                    )}
                                                </>
                                            )}
                                            {!mostrarMapa && (
                                                <div className="col-span-1 sm:col-span-2 md:col-span-3 py-10 flex flex-col items-center justify-center bg-gray-500/5 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                                                    <p className="text-gray-500 italic text-[10px]">
                                                        Configure el origen y destino, luego presione "Trazar Ruta" para ver el mapa y costos.
                                                    </p>
                                                </div>
                                            )}                          
                                        </div>
                                    </div>

                                    <div className="col-span-1 sm:col-span-2 lg:col-span-3 
                                                    grid grid-cols-2 sm:flex sm:flex-row sm:flex-wrap
                                                    items-stretch sm:items-center gap-3 w-full mt-6">
                                        
                                        <button 
                                            onClick={() => {
                                                const datos = obtenerDatosConfirmacion();
                                                setCotizacionSeleccionada(datos);
                                                setIsEstadoOpen(true)
                                            }} 
                                            className={`w-full sm:w-auto px-4 sm:px-6 py-2.5 rounded-xl 
                                                        text-[11px] font-bold uppercase tracking-wide 
                                                        transition-all duration-300 cursor-pointer border text-center ${
                                                darkMode 
                                                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 hover:bg-emerald-800/40' 
                                                    : 'bg-emerald-50 border-emerald-500 text-emerald-700 hover:bg-emerald-100'
                                            }`}
                                        >
                                            Confirmar servicio
                                        </button>  

                                        <button 
                                            onClick={() => setIsModalOpen(true)} 
                                            className={`w-full sm:w-auto px-4 py-2.5 rounded-xl 
                                                        text-[11px] font-bold uppercase tracking-wide 
                                                        transition-all duration-300 cursor-pointer border text-center ${
                                                darkMode 
                                                    ? 'bg-gray-800/80 border-gray-700 text-gray-200 hover:bg-gray-700' 
                                                    : 'bg-blue-50 border-blue-500 text-blue-700 hover:bg-blue-100'
                                            }`}
                                        >
                                            Cargar Cotización
                                        </button>

                                        <button 
                                            onClick={() => GuardarCotizacion(true)} 
                                            className={`w-full sm:w-auto px-4 py-2.5 rounded-xl 
                                                        text-[11px] font-bold uppercase tracking-wide 
                                                        transition-all duration-300 cursor-pointer border text-center ${
                                                darkMode 
                                                    ? 'bg-gray-800/80 border-gray-700 text-gray-200 hover:bg-gray-700' 
                                                    : 'bg-blue-50 border-blue-500 text-blue-700 hover:bg-blue-100'
                                            }`}
                                        >
                                            Guardar Cotización
                                        </button> 

                                        {formularioSuficientementeCompleto() && (
                                            <button
                                                type="button"
                                                onClick={copiarReporteComoImagen}
                                                disabled={copiando}
                                                className={`w-full sm:w-auto px-4 py-2.5 rounded-xl 
                                                            text-[11px] font-bold uppercase tracking-wide 
                                                            transition-all duration-300 cursor-pointer border text-center ${
                                                    darkMode 
                                                        ? 'bg-gray-800/80 border-gray-700 text-gray-200 hover:bg-gray-700' 
                                                        : 'bg-blue-50 border-blue-500 text-blue-700 hover:bg-blue-100'
                                                }`}
                                            >
                                                Copiar reporte
                                            </button>
                                        )}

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
                        {serviciosPrivados?.filter(s => {
                            const estatus = String(s.estatus_servicio).toUpperCase();
                            return estatus !== "CANCELADO" && estatus !== "FINALIZADO";
                        }).length > 0 ? (

                            serviciosPrivados
                                .filter(s => {
                                    const estatus = String(s.estatus_servicio).toUpperCase();
                                    return estatus !== "CANCELADO" && estatus !== "FINALIZADO";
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
                            <p className="text-gray-500 italic text-sm p-4">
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
                            Historial de servicios privados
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
                                    Servicios privados
                                </h4>
                                <p className="text-gray-600 text-xs">
                                    Resumen operativo de los servicios registrados
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">

                                {/*Fecha periodo*/}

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
                                        <option value="GUARDAR_ACTUAL">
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
                                <tr className="text-gray-600 text-[10px] uppercase tracking-widest border-b border-gray-800">
                                <th className="pb-4 font-bold px-2">Folio</th>
                                <th className="pb-4 font-bold px-2">Paciente</th>
                                <th className="pb-4 font-bold px-2">Origen / Destino</th>
                                <th className="pb-4 font-bold px-2">Unidad</th>
                                <th className="pb-4 font-bold px-2">Estatus</th>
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
                                            </td>
                                            <td className="py-4 px-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="truncate max-w-[120px]">{item.origen}</span>
                                                    <MoveRight className="w-3 h-3 text-gray-600" />
                                                    <span className="truncate max-w-[120px]">{item.destino}</span>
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
                                                        setReportePrivado(true)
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
                                        <td colSpan="6" className="py-10 text-center text-gray-600 italic">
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
            <CargarCotizaciones 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                darkMode={darkMode}
                listaCotizaciones={cotizaciones}
                onSelect={CargarRegistro}/>

            <ConfirmarServicioPriv
                isOpen={isEstadoOpen}
                onClose={() => setIsEstadoOpen(false)} 
                darkMode={darkMode}
                cotizacion_select={cotizacionSeleccionada}
                datos_privados={datosPrivados}
                limpiarCamposMain={limpiarCampos}
                cargarServicios={cargarServiciosPrivados}
            />

            <ReportePrivados
                isOpen={reportePrivado}
                onClose={() => setReportePrivado(false)}
                darkMode={darkMode}
                servicioReporte={servicioSeleccionado}
            />

            <ReporteSolPriv
                servicio={formData}
                hojaRef={hojaRef}
            />

            
            {tipoModalAbierto === 'MODAL_TIEMPOS' && (
                    <SeguimientoPriv
                        isOpen={true}
                        darkMode={darkMode}
                        servicio={servicioSeleccionado}
                        recargarDatos={cargarServiciosPrivados}
                        onClose={() => setTipoModalAbierto(null)}
                    />
            )};

        </div>
    );
};

export default MainPrivados;