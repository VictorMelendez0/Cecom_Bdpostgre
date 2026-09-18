import React, { useEffect, useState } from "react";
import { X, } from 'lucide-react';


const HistorialAsig = ({isOpen, onClose, darkMode, asigHist}) =>{

    if(!isOpen || !asigHist) return null;

    const asignaciones = asigHist.filter(         
        a => a.id_asignacion != null     
    );

    const datosUnidad = asignaciones[0] || {};

    const {
        clave_unidad,
        tipo_unidad,
        nombre_ubicacion,
        fecha_inicio,
        fecha_final,
        ultimo_servicio,
        km_inicial,
        km_actual,
        km_final,
        observaciones,
        estatus
    } = datosUnidad;

    const formatearFecha = (fechaTexto) => {
        if (!fechaTexto) return 'Sin servicio'

        const fecha = new Date(fechaTexto);

        if (isNaN(fecha.getTime())) return '--';

        return fecha.toLocaleDateString('es-MX');
    };

    const fechaInicioObj = new Date(fecha_inicio);
    const fechaFinalObj = new Date(fecha_final);

    const fechaFinalTexto = fechaFinalObj.toLocaleDateString('es-MX');

    const diferenciaFechas = fechaFinalObj - fechaInicioObj;
    const horasTotales = diferenciaFechas / (1000 * 60 * 60);
    
    

    

    const horasOperacion = asignaciones.reduce((total, asignacion) => {

        if (!asignacion.fecha_inicio || !fecha_final) {
            return total;
        }

        const inicio = new Date(asignacion.fecha_inicio);
        const fin = new Date(asignacion.fecha_final);

        const diferencia = fin - inicio;

        return total + (diferencia / (1000 * 60 * 60));
    }, 0);

    const horasOpTot = Math.floor(horasOperacion);
    


    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50">
            <div className={`w-[95vw] max-w-full sm:w-full sm:max-w-4xl max-h-[90vh] flex flex-col rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden
                ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>
                
                {/*Cabecera*/}
                <div className={`px-3 py-3 sm:px-6 sm:py-4 border-b flex flex-row justify-between items-center gap-3 shrink-0 
                    ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                    
                    <h2 className={`text-sm sm:text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        Historial de unidad {clave_unidad}
                    </h2>

                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-500/20 rounded-full cursor-pointer">
                            <X className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-900'}`}/>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3 sm:p-5">
                    <div className={`rounded-2xl border p-3 sm:p-5 shadow-sm 
                        ${darkMode 
                            ? 'bg-gray-900 border-gray-700' 
                            : 'bg-white border-gray-300'}`}
                    >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
                            <div className={`text-center rounded-lg border p-2 sm:p-0.5 shadow-sm
                                ${darkMode
                                    ? 'bg-gray-900 border-gray-700'
                                    : 'bg-blue-100/20 border-blue-200'
                                }`}
                            >
                                <label className={`text-[12px] sm:text-[13px] font-bold tracking-wider ${darkMode ? 'text-gray-200' : 'text-blue-800'}`}>
                                    Kilometraje actual
                                </label>
                                <p className="mt-1 text-sm sm:text-base">
                                    {km_actual ?? 'Sin servicio'}
                                </p>
                            </div>
                            
                            <div className={`text-center rounded-lg border p-2 sm:p-0.5 shadow-sm
                                ${darkMode
                                    ? 'bg-gray-900 border-gray-700'
                                    : 'bg-blue-100/20 border-blue-200'
                                }`}
                            >
                                <label className={`text-[12px] sm:text-[13px] font-bold tracking-wider ${darkMode ? 'text-gray-200' : 'text-blue-800'}`}>
                                    Horas de operación
                                </label>
                                <p className="mt-1 text-sm sm:text-base">
                                    {horasOpTot > 0 ? `${horasOpTot} h` : 'Sin servicio'}
                                </p>
                            </div>

                            <div className={`text-center rounded-lg border p-2 sm:p-0.5 shadow-sm
                                ${darkMode
                                    ? 'bg-gray-900 border-gray-700'
                                    : 'bg-blue-100/20 border-blue-200'
                                }`}
                            >
                                <label className={`text-[12px] sm:text-[13px] font-bold tracking-wider ${darkMode ? 'text-gray-200' : 'text-blue-800'}`}>
                                    Ultimo servicio
                                </label>
                                <p className="mt-1 text-sm sm:text-base">
                                    {formatearFecha(ultimo_servicio)}
                                </p>
                            </div>

                            <div className={`text-center rounded-lg border p-2 sm:p-0.5 shadow-sm
                                ${darkMode
                                    ? 'bg-gray-900 border-gray-700'
                                    : 'bg-blue-100/20 border-blue-200'
                                }`}
                            >
                                <label className={`text-[12px] sm:text-[13px] font-bold tracking-wider ${darkMode ? 'text-gray-200' : 'text-blue-800'}`}>
                                    Próximo servicio
                                </label>
                                <p className="mt-1 text-sm sm:text-base">
                                    Pendiente jejeje 
                                </p>
                            </div>

                            <div className={`col-span-1 sm:col-span-2 lg:col-span-4 rounded-lg border p-2 sm:p-0.5 shadow-sm overflow-x-auto
                                    ${darkMode
                                        ? 'bg-gray-900 border-gray-700'
                                        : 'bg-blue-100/20 border-blue-200'
                                    }`}
                            >
                                <table className="w-full min-w-[520px] sm:min-w-0 text-left border-collapse">
                                    <thead>
                                        <tr className={`text-[9px] sm:text-[10px] uppercase tracking-widest border-b border-gray-800 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>
                                            <th className="pb-2 sm:pb-4 font-bold px-2">Fecha</th>
                                            <th className="pb-2 sm:pb-4 font-bold px-2">Operador</th>
                                            <th className="pb-2 sm:pb-4 font-bold px-2">Tiempo</th>
                                            <th className="pb-2 sm:pb-4 font-bold px-2">Origen/Destino</th>
                                            <th className="pb-2 sm:pb-4 font-bold px-2">Km final</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-800/50">
                                        {asignaciones.length > 0 ? (asignaciones.map((asignacion) => {

                                            const operador = asignacion.personal?.find(p => p.id_rol ===1);

                                            const inicio = new Date(asignacion.fecha_inicio);
                                            const fin = new Date(asignacion.fecha_final);
                                            
                                            const horas = Math.floor((fin - inicio) / (1000*60*60))

                                            return(
                                            <tr key={asignacion.id_asignacion} className="group hover:bg-gray-800/30 transition-colors">
                                             
                                                {/*Fecha inicio*/}
                                                <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                    {formatearFecha(asignacion.fecha_inicio)}
                                                </td>

                                                {/*Operador*/}
                                                <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                    {operador.nombre_personal}
                                                </td>

                                                {/*Tiempo en traslado*/}
                                                <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                    {horas}
                                                </td>

                                                {/*ubicaciones*/}
                                                <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                    pendientes
                                                </td>

                                                {/*Km Final*/}
                                                <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                    {km_final ?? 'Pendiente X2'}
                                                </td>

                                            </tr>
                                        )})
                                    ): (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="py-8 text-center text-gray-500 italic text-xs sm:text-sm"
                                            >
                                                No se encontraron asignaciones
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>

                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
};

export default HistorialAsig;