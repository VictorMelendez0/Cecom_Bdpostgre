import React,  { useEffect, useState, useRef } from 'react';
import { Printer, X, } from 'lucide-react';
import logoTm from '../../Logos/LogoTm_horizontal.png';
import { useReactToPrint } from 'react-to-print';
import { getAuditorias } from '../../services/imssServices';

const ReporteImss = ({ isOpen, onClose, darkMode, servicioReporte }) => {

    const [cargando, setCargando] = useState(false);
    const [bitacora, setBitacora] = useState([]);
    const hojaRef = useRef(null);

    const usuarioLogueado = localStorage.getItem('user_name')

    useEffect(() => {
        const manejarEscape = (evento) => {
            if (evento.key === 'Escape') {
                onClose();
            }
        }

        window.addEventListener('keydown', manejarEscape);

        return () => {
            window.removeEventListener('keydown', manejarEscape);
        };
    }, [onClose]);

    const estatusTransito = [
        'ASIGNADO',
        'EN_CAMINO',
        'EN_SITIO',
        'EN_TRASLADO',
        'EN_DESTINO',
        'EN_BASE'
    ];

    const estilosEstatus = (estatus) => {
        
        if (estatus === 'NUEVO') {
            return darkMode ? 'text-blue-400' : 'text-blue-800';
        }
        
        if (estatusTransito.includes(estatus)) {
            return darkMode ? 'text-emerald-400' : 'text-emerald-600';
        }
        
        if (estatus === 'FINALIZADO') {
            return darkMode ? 'text-red-400' : 'text-red-600';
        }

        if (estatus === 'CANCELADO') {
            return darkMode ? 'text-red-500' : 'text-red-800/70';
        }        
    };

    const imprimirReporte = useReactToPrint({
        contentRef: hojaRef,
        documentTitle: `Reporte_${servicioReporte?.folio ?? 'Asognacion'}`,
        preserveAfterPrint: true,

        pageStyle:`
            @page {
                size: letter;
                margin: 12mm;
            }

            html, body {
                margin: 0;
                padding: 0;
                background: white !important;
                overflow: visible !important;
            }
            
            body > *:not(.hoja-reporte) {
                display: none !important;
            }

            .hoja-reporte {
                margin: 0 !important;
                box-shadow: none !important;
                border-radius: 0 !important;
            }
        `
    });
    
    useEffect(() => {

        if (!servicioReporte?.id_servicios) {
            setBitacora([]);
            return;
        }

        const cargarBitacora = async () => {

            try {

                const resultado = await getAuditorias(
                    servicioReporte.id_servicios
                );

                if (resultado.success) {
                    setBitacora(resultado.auditoria || []);
                } else {
                    setBitacora([]);
                }

            } catch (error) {

                console.error(
                    'Error al obtener bitacora',
                    error
                );

                setBitacora([]);
            }
        };

        cargarBitacora();
    }, [servicioReporte?.id_servicios]);

    if (!isOpen || !servicioReporte) return null;    

    const {
        clave_unidad,
        folio,
        fecha_creacion,
        fecha_cierre,
        estatus_servicio,
        observaciones_servicio,
        nombre_receptor,
        tipo_servicio,
        observaciones,
        paciente_nombre,
        paciente_diagnostico,
        hospital_origen,
        hospital_destino,

    } = servicioReporte

   
    const fechaCreacionTexto = fecha_creacion
        ? new Date(fecha_creacion).toLocaleDateString('es-MX')
        : null;

    const fechaCierretexto = fecha_cierre
        ? new Date(fecha_cierre).toLocaleDateString('es-MX')
        : null;

    const tipoTraslado = observaciones?.match(/Tipo de traslado:\s*([^,]+)/i)?.[1]?.trim() || "N/A";
    const prioridad = observaciones?.match(/Prioridad:\s*([^,]+)/i)?.[1]?.trim() || "N/A";

    
 
    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50">
            
            <div className={`w-full max-w-full sm:max-w-4xl max-h-[90vh] flex flex-col rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden
                ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>
                
                {/*Encabezado*/}
                <div className={`px-4 py-3 sm:px-6 sm:py-4 border-b flex flex-row justify-between items-center gap-3 shrink-0 
                    ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                    
                    <h2 className={`text-sm sm:text-xl font-bold 
                        ${darkMode ? 'text-white' : 'text-gray-900'}`}
                    >
                        Reporte de Servicio #{folio.slice(-4)}
                    </h2>

                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-500/20 rounded-full cursor-pointer">
                            <X className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-900'}`}/>
                    </button>
                </div>

                {/*Documento*/}
                <div className={`overflow-y-auto p-2 sm:p-6
                    ${darkMode
                            ? 'bg-gray-100'
                            : 'bg-gray-200'
                    }`}
                >

                    {/*Hoja*/}
                    <div
                        ref={hojaRef}
                        className="hoja-reporte mx-auto bg-red-500 shadow-lg rounded-lg"
                    >

                        {/*Encabexado*/}
                        <div className="border-b-2 pb-6 text-gray-400">

                            <div className="grid grid-cols-1 gap-4 text-center sm:grid-cols-3 sm:gap-0 sm:text-left items-center text-gray-800">

                                <div className="flex justify-center sm:justify-start">

                                    <img
                                        src={logoTm}
                                        alt="LogoTm"
                                        className="w-28 h-8 sm:w-32 sm:h-10 object-contain"
                                    />

                                </div>

                                <div className="text-center">

                                    <h1 className="text-lg sm:text-xl font-bold">
                                        Reporte de servicio
                                    </h1>

                                </div>

                                <div className="text-center s;text-right">

                                    <h1 className="text-base sm:text-lg font-bold">
                                        #{folio.slice(-4)}
                                    </h1>
                                    
                                </div>

                            </div>

                        </div>

                        {/*Información general*/}
                        <section className="mt-4">

                            <div className="border-b-2 border-gray-300 pb-2 mb-6">

                                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-800">
                                    Datos del paciente
                                </h2>

                            </div>

                            {/*Paciente*/}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-3 mb-4">

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Nombre paciente
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {paciente_nombre}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Diagnostico
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900 capitalize">
                                        {paciente_diagnostico}
                                    </p>
                                </div>

                                <div className="sm:col-span-2">
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Nostas del paciente
                                    </p>

                                    <p className="text-sm font-semibold text-gray-500">
                                        {observaciones_servicio ? observaciones_servicio : "Pendiente"}
                                    </p>
                                </div>

                            </div>


                            {/*Datos generales*/}
                            <div className="border-b-2 border-gray-300 pb-2 mb-6 mt-8">

                                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-800">
                                    Datos generales del servicio
                                </h2>

                            </div>

                            
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:gap-x-6 sm:gap-y-6 mb-4">

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Unidad
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {clave_unidad}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Fecha de creación
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900 capitalize">
                                        {fechaCreacionTexto}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Fecha de Cierre
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900 capitalize">
                                        {fechaCierretexto ? fechaCierretexto : 'Pendiente'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Estado del servicio
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {estatus_servicio
                                            ? estatus_servicio.charAt(0).toUpperCase() + estatus_servicio.slice(1).toLowerCase()
                                            : ''}
                                    </p>
                                </div>

                                {/*Seccion dos*/}                                
                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Tipo de servicio
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900 capitalize">
                                        {tipo_servicio
                                            ? tipo_servicio.charAt(0).toUpperCase() + tipo_servicio.slice(1).toLowerCase()
                                            : ''}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Tipo de traslado
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900 capitalize">
                                        {tipoTraslado}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Prioridad
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900 capitalize">
                                        {prioridad}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Nombre del receptor
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900 capitalize">
                                        {nombre_receptor ? nombre_receptor : 'Pendiente'}
                                    </p>
                                </div>

                                {/*Tercera seccion*/}
                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Hospital de Origen
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900 capitalize">
                                        {hospital_origen}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Hospital de destino
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900 capitalize">
                                        {hospital_destino}
                                    </p>
                                </div>                                                    

                            </div>

                            {/*Bitacora*/}
                            <div className="border-b-2 border-gray-300 pb-2 mb-6 mt-8">

                                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-800">
                                    Bitacora de servicio
                                </h2>

                            </div>

                            <div className="relative ml-2">

                                {bitacora?.length > 0 ? (

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0">

                                        {bitacora.map((evento, index) => (

                                            <div 
                                                key={evento.id_audit_log || index}
                                                className="relative pl-8 pb-6 last:pb-0"
                                            >

                                                {index !== bitacora.length - 1 && (
                                                    <div className="absolute left-[5px] top-3 bottom-0 w-px bg-gray-300"/>
                                                )}

                                                <div className="absolute left-0 top-1.5 w-3 h-3 rounded-full bg-gray-700 
                                                    border-2 border-white ring-1 ring-gray-300"
                                                />

                                                {/*Fecha*/}
                                                <div className="flex items-center justify-between gap-4">
                                                    <p className="text-xs font-bold text-gray-800">
                                                        {evento.fecha}
                                                    </p>

                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                                                        {evento.accion}
                                                    </span>
                                                </div>

                                                {/*Usuario*/}
                                                <p className="mt-1 text-xs font-semibold text-gray-700">
                                                    { usuarioLogueado || 'SISTEMA'}
                                                </p>

                                                {/*Descripcion*/}
                                                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                                                    {evento.descripcion || 'Sin descripcion'}
                                                </p>

                                                {/*Informacion basica*/}
                                                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-400">
                                                    <span>
                                                        Módulo: {evento.modulo || 'N/A'}
                                                    </span>

                                                    {evento.ip && (
                                                        <span>
                                                            IP: {evento.ip}
                                                        </span>
                                                    )}
                                                </div>

                                            </div>

                                        ))}
                                    </div>
                                ) : (

                                    <div className="py-6 text-center">
                                        <p className="text-xs text-gray-500">
                                            No extisten registros en la bitacora.
                                        </p>
                                    </div>
                                )}
                            </div>                            

                        </section>

                    </div>

                </div>

                <div className={`px-3 py-3 sm:px-6 border-t flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3 shrink-0 ${darkMode
                    ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100'}`}>

                    <button
                        onClick={onClose}
                        className={`w-full sm:w-auto px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${darkMode
                            ? 'text-white hover:text-gray-500' 
                            : 'text-gray-800 hover:bg-gray-200'}`}
                    >
                        Cerrar
                    </button>

                    <button
                        onClick={imprimirReporte}
                        className={`w-full sm:w-auto px-5 py-2 rounded-xl text-sm 
                            font-semibold transition-all duration-200 cursor-pointer 
                            flex items-center justify-center gap-2 
                            ${cargando 
                                ? 'bg-slate-400 text-gray-200 cursor-not-allowed'
                                : darkMode
                                    ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                    : 'text-white bg-slate-700 hover:bg-slate-500'
                            }`}
                    >
                        <Printer className='W-4 h-4'/> {cargando ? 'Imprimiendo...' : 'Imprimir'}
                    </button>
                </div>

            </div>

        </div>

    );

};

export default ReporteImss;