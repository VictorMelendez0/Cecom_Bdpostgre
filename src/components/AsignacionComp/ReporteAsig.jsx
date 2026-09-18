import React, { useEffect, useState, useRef } from 'react';
import { Printer, X, }from 'lucide-react';
import logoTm from '../../Logos/LogoTm_horizontal.png';
import { useReactToPrint } from 'react-to-print';
import './ReporteAsig.css'

const ReporteAsig = ({isOpen, onClose, darkMode, asigReport}) => {

    const [cargando, setCargando] = useState(false);
    const hojaRef = useRef(null);

    useEffect(() => {
        const manejarEscape = (evento) => {
            if (evento.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', manejarEscape);

        return () => {
            window.removeEventListener('keydown', manejarEscape);
        };
    }, [onClose]);


    const estilosEstatus = {
        'activa': {
            texto: darkMode ? 'text-emerald-400' : 'text-emerald-600'
        },
        'en_servicio': {
            texto: darkMode ? 'text-amber-400' : 'text-amber-600/70'
        },
        'desactivada': {
            texto: darkMode ? 'text-red-400' : 'text-red-600'
        }
    };

    const imprimirReporte = useReactToPrint({
        contentRef: hojaRef,
        documentTitle: `Reporte_${asigReport?.clave_unidad ?? 'Asognacion'}`,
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

    if(!isOpen || !asigReport) return null;

    const {
        clave_unidad,
        nombre_ubicacion,
        fecha_inicio,
        fecha_final,
        km_inicial,
        observaciones,
        estatus
    } = asigReport;

    const fechaInicioObj = new Date(fecha_inicio);
    const fechaFinalObj = new Date(fecha_final);

    const fechaInicioTexto = fechaInicioObj.toLocaleDateString('es-MX');
    const fechaFinalTexto = fechaFinalObj.toLocaleDateString('es-MX');

    const horaInicioTexto = fechaInicioObj.toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit'
    });

    const horaFinalTexto = fechaFinalObj.toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit'
    });
   

    const operador = asigReport.personal?.find(p => p.id_rol === 1);
    const paramedico = asigReport.personal?.find(p => p.id_rol === 2);
    const medico = asigReport.personal?.find(p => p.id_rol === 3);
    const apoyo = asigReport.personal?.find(p => p.id_rol === 4);

    const radio = asigReport.equipos?.find(e => e.id_tipo_activo === 11);
    const celular = asigReport.equipos?.find(e => e.id_tipo_activo === 10);
    const extra = asigReport.equipos?.find(e => e.id_tipo_activo === 9 || e.id_tipo_activo === 8);

    

    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50">
            <div className={`w-full max-w-full sm:max-w-4xl max-h-[90vh] flex flex-col rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden
                ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>
                
                {/*Cabecera*/}
                <div className={`px-4 py-3 sm:px-6 sm:py-4 border-b flex flex-row justify-between items-center gap-3 shrink-0 
                    ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                    
                    <h2 className={`text-sm sm:text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        Reporte de asignación 
                    </h2>

                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-500/20 rounded-full cursor-pointer">
                            <X className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-900'}`}/>
                    </button>
                </div>

                {/*Documento*/}
                <div className={`overflow-y-auto p-2 sm:p-6
                    ${darkMode ? 'bg-gray-100' : 'bg-gray-200'}`}
                >
        
                    {/*Hoja*/}
                    <div
                        ref={hojaRef}
                        className="hoja-reporte mx-auto bg-red-500 shadow-lg rounded-lg"
                    >

                        {/*Encabezado*/}                        
                        <div className="border-b-2 pb-6 text-gray-400">

                            <div className="grid grid-cols-1 gap-4 text-center sm:grid-cols-3 sm:gap-0 sm:text-left items-center text-gray-800">

                                <div className='flex justify-center sm:justify-start'>
                                    
                                    <img
                                        src={logoTm}
                                        alt="LogoTm"
                                        className="w-28 h-8 sm:w-32 sm:h-10 object-contain"
                                    />
                                </div>

                                <div className="text-center">

                                    <h1 className="text-lg sm:text-xl font-bold">
                                        Reporte de Asignación
                                    </h1>

                                </div>

                                <div className="text-center sm:text-right ">

                                    <h1 className="text-base sm:text-lg font-bold">
                                        {clave_unidad}
                                    </h1>
                                    <p className={`text-sm capitalize
                                        ${estilosEstatus[estatus].texto}`} > 
                                        {estatus}
                                    </p>

                                </div>

                            </div>

                        </div>

                        {/*Información general*/}
                        <section className="mt-4">

                            <div className="border-b-2 border-gray-300 pb-2 mb-4">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-800">
                                    Información general
                                </h2>
                            </div>

                            {/*Contenido*/}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-3">

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Fecha de asignación
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {fechaInicioTexto} {horaInicioTexto}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Fecha de cierre
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {fechaFinalTexto} {horaFinalTexto}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Ubicacion
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {nombre_ubicacion}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Kilometraje inicial
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {km_inicial} km
                                    </p>
                                </div>
                            </div>

                        </section>
                        
                        {/*Información Tripulacion*/}
                        <section className="mt-4">

                            <div className="border-b-2 border-gray-300 pb-2 mb-4">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-800">
                                    Tripilación asignada
                                </h2>
                            </div>

                            {/*Contenido*/}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-3">

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Operador
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {operador?.nombre_personal ?? '--'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Paramédico
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {paramedico?.nombre_personal ?? '--'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Medico
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {medico?.nombre_personal ?? '--'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Apoyo
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {apoyo?.nombre_personal ?? '--'}
                                    </p>
                                </div>
                            </div>

                        </section>

                        {/*Información Equipamiento*/}
                        <section className="mt-4">

                            <div className="border-b-2 border-gray-300 pb-2 mb-4">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-800">
                                    Equipamiento signado
                                </h2>
                            </div>

                            {/*Contenido*/}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-3">

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Radio
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {radio?.nombre_activo ?? '--'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Celular
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {celular?.nombre_activo ?? '--'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase text-gray-500">
                                        Extra
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-900">
                                        {extra?.nombre_activo ?? '--'}
                                    </p>
                                </div>
                            </div>

                        </section>

                        {/*Información Observaciones*/}
                        <section className="mt-4">

                            <div className="border-b-2 border-gray-300 pb-2 mb-4">
                                <h2 className="text-sm font-bold uppercase tracking-wide text-gray-800">
                                    Observaciones
                                </h2>
                            </div>

                            {/*Contenido*/}
                            <div className="grid grid-cols-1 gap-3 sm:gap-x-6 sm:gap-y-3">

                                <div>
                                    <p className="text-sm leading-relaxed text-gray-900 whitespace-pre-wrap break-words">
                                        {observaciones}
                                    </p>
                                </div>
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
                        <Printer className='w-4 h-4'/> {cargando ? 'Imprimiendo...' : 'Imprimir'}
                    </button>
                
                </div>

            </div>

        </div>       


    );

};

export default ReporteAsig;