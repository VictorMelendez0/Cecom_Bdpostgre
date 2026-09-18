import React, { useState } from 'react';
import { Ambulance, ClockFading, } from 'lucide-react';
import EditarAsignacion from './EditarAsig';
import ReporteAsig from './ReporteAsig';
import { finalizarAsignacion } from '../../services/asignacionService';

const CardAsignacion = ({ asignacion, darkMode, cargarAsig, tiempoRes}) => {
    

    if (asignacion?.activo === false) {
        return null;
    }

    const [cargando, setCargando] = useState(false)
    const [editar, setEditar] = useState(false);
    const [asigEditar, setAsigEditar] = useState(null);
    const [reportes, setReportes] = useState(false);

    const estilosEstatus = {
        'activa': {
            borde: 'border-l-emerald-500',
            texto: darkMode ? 'text-emerald-400' : 'text-emerald-600'
        },
        'en_servicio': {
            borde: 'border-l-amber-500',
            texto: darkMode ? 'text-amber-400' : 'text-amber-600'
        },
        'desactivada': {
            borde: 'border-l-red-500',
            texto: darkMode ? 'text-red-400' : 'text-red-600'
        }
    };

    const terminarAsignacion = async (id) => {

        const confirmar = window.confirm(
            '¿Estas seguro de finalizar esta asignacion? \n\n La unidad, personal y equipo quedaran disponibles nuevamente.'
        )

        if (!confirmar) return;
        
        try {

            const response = await finalizarAsignacion(id);

            if (response.success) {
                await cargarAsig();
            }
        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    }

    return(
        <div 
            className={`w-full max-w-[20rem] sm:w-96 flex-shrink-0 border-l-4 p-4 rounded-xl shadow-sm transition-all ${estilosEstatus[asignacion.estatus]?.borde} 
                ${estilosEstatus.borde} 
                ${darkMode ? 'bg-[#1e2533] text-gray-100' : 'bg-white text-gray-800 border border-gray-100'}`}
        >
            <div>

                {/*Encabezado*/}
                <div className="flex justify-between items-center mb-2 sm:mb-3 gap-2 flex-wrap">

                    <div className="flex items-center gap-2">
                        <Ambulance className="W-5 h-5 text-red-500"/> 
                        <span className="text-[12px] font-bold">{asignacion.clave_unidad}</span>
                    </div>

                    <div className="flex items-right gap-2">
                        <span className="font-medium text-[13px] break-words">
                            {tiempoRes}
                        </span>
                        <ClockFading className="W-5 h-5 text-blue-500"/> 
                    </div>

                </div>

                {/*Cuerpo*/}
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-2 sm:mb-3 text-xs sm:text-sm">

                    <p className="font-medium truncate flex-1 leading-tight">
                       Situacion: 
                    </p>
                    <span className={`font-medium text-left sm:text-right break-words capitalize
                        ${estilosEstatus[asignacion.estatus].texto}`}>
                        {asignacion.estatus}
                    </span>

                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-2 sm:mb-3 text-xs sm:text-sm">

                    <p className="font-medium truncate flex-1 leading-tight">
                       Punto fijo: 
                    </p>
                    <span className="font-medium text-left sm:text-right break-words">
                        {asignacion.nombre_ubicacion}
                    </span>

                </div>


                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 justify-between text-xs sm:text-sm mb-2 sm:mb-3">

                    <span className="font-medium truncate flex-1 leading-tight">
                       Tripulacion: 
                    </span>

                    <div className="flex flex-wrap gap-1.5 font-medium justify-start sm:justify-end text-left sm:text-right">
                        {asignacion.personal

                            .filter((persona) => persona.id_rol !== 2)

                            .map((persona, index, arreglofiltrado) => {

                            const primerNombre = persona.nombre_personal?.trim().split(' ')[0];

                            return(
                                <span key={persona.id_personal}>
                                    {primerNombre}
                                    {index < arreglofiltrado.length - 1 && ','}
                                </span>
                            )
                        })}   
                    </div>                                    
                </div>

                <div className="flex items-center justify-between text-xs sm:text-sm mb-2 sm:mb-3">

                    <span className="font-medium truncate flex-1 leading-tight">
                       Medico: 
                    </span>

                    <div className="flex items-center gap-1.5 font-medium justify-end">
                        {asignacion.personal

                            .filter((persona) => persona.id_rol === 2)

                            .map((persona, index, arreglofiltrado) => {

                            const primerNombre = persona.nombre_personal?.trim().split(' ')[0];

                            return(
                                <span key={persona.id_personal}>
                                    {primerNombre}
                                    {index < arreglofiltrado.length - 1 && ','}
                                </span>
                            )
                        })}   
                    </div>                                    
                </div>

                <div className="flex items-center justify-between text-xs sm:text-sm mb-2 sm:mb-3">

                    <span className="font-medium truncate flex-1 leading-tight">
                       Equipos: 
                    </span>

                    <div className="flex items-center gap-1.5 font-medium justify-end">
                        {asignacion.equipos

                            .filter((equipo) => equipo.id_activo === 6 || equipo.id_activo === 7)

                            .map((equipo, index, arreglofiltrado) => {

                            return(
                                <span key={equipo.id_activo}>
                                    {equipo.nombre_activo}
                                    {index < arreglofiltrado.length - 1 && ','}
                                </span>
                            )
                        })}   
                    </div>                                    

                </div> 

                <div className={`px-2 py-2 border-t flex flex-col sm:flex-row sm:justify-end gap-2 sm:gap-3 shrink-0 ${darkMode
                    ? 'bg-[#111827] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>

                    <button
                        onClick={() =>{
                            setAsigEditar(asignacion)
                            setEditar(true)
                        }}
                        className={`w-full sm:w-auto px-3 py-1 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${darkMode
                            ? 'text-white hover:text-gray-500' 
                            : 'text-gray-800 hover:bg-gray-200'}`}
                    >
                        Editar
                    </button>
                    
                    <button
                        onClick={() => {
                            setAsigEditar(asignacion)
                            setReportes(true)
                        }}
                        className={`w-full sm:w-auto px-3 py-1 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${darkMode
                            ? 'text-white hover:text-gray-500' 
                            : 'text-gray-800 hover:bg-gray-200'}`}
                    >
                        Reporte
                    </button>

                    <button
                        onClick={() => terminarAsignacion(asignacion.id_asignacion)}
                        className={`w-full sm:w-auto px-3 py-1 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  
                            ${cargando 
                                ? 'bg-slate-400 text-gray-200 cursor-not-allowed'
                                : darkMode
                                    ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                    : 'text-white bg-slate-700 hover:bg-slate-500'
                            }`}
                    >
                        {cargando ? 'Finalizando...' : 'Finalizar' }
                    </button>                       

                </div>   

            </div>
            <EditarAsignacion
                isOpen={editar}
                onClose={() => setEditar(false)}
                asigEditar={asigEditar}
                darkMode={darkMode}
                recargarEditar={cargarAsig}
            />
            <ReporteAsig
                isOpen={reportes}
                onClose={() => setReportes(false)}
                asigReport={asigEditar}
                darkMode={darkMode}
            />


        </div>
    );    
};

export default CardAsignacion;