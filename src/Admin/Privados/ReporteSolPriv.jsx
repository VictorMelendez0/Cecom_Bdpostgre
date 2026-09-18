import React, { useEffect, useState, useRef} from "react";
import { CircleDollarSign, Clipboard, Info, User } from 'lucide-react';
import LogoEmpresa from '../../Logos/AMBULANCIA_CIRCULAR .png';
import { useReactToPrint } from "react-to-print";

const ReporteSolPriv = ({ servicio, hojaRef}) => {

    const [cargando, setCargando] = useState(false);

    const usuarioLogueado = localStorage.getItem('user_name')

    const {
        folio,
        nombre_solicitante,
        contacto_solicitante,

        id_servicio_prestado,
        nombre_servicio,
        tipo_traslado,
        lugar_origen,
        lugar_destino,
        diagnostico,

        tiempo_espera,
        costo_hora,
        honorario_med,
        nombre_honorario,

        extras,
        req_especiales,
        observaciones_adicionales,

        total

    } = servicio

    const fecha_creacion = new Date().toLocaleDateString('es-MX', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    return(
        <div 
            style={{ 
                position: 'absolute', 
                top: '-9999px', 
                left:'-9999px'
            }}
        >

            <div
                ref={hojaRef}
                className="w-[850px] p-10 bg-white text-black"
            >
                <h2 className="text-black-600 text-center font-bold mb-4">
                    SUBROGACIÓN DE TRASLADO PRIVADOS -TERAPIA MOVIL
                </h2>

                {/*Cabecera*/}

                <div className="flex items-center justify-between border-b pb-6 mb-6">

                    <div className="flex items-center gap-4">

                        <div className="flex flex-shrink-0 items-center">

                            <img 
                                src={LogoEmpresa}
                                alt="Terapia Móvil"
                                className="w-16 h-16 object-contain -ml-1"
                            />

                        </div>

                        <h1 className="text-2xl text-center font-black tracking-tight text-slate-900">
                            Terapia Móvil
                        </h1>

                    </div>

                    <div className="text-right border-r-4 border-[#6AB534] pr-6">

                        <p className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">
                            Fecha de Activación:
                        </p>

                        <p className="text-lg font-bold text-slate-800">
                            {fecha_creacion}
                        </p>

                        <p className="text-lg font-bold text-slate-800">
                            {new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
                        </p>

                    </div>

                </div>

                <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden">
                    
                    <div className="grid grid-cols-3 divide-x divide-slate-100">

                        <div className="p-5">

                            <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                Folio
                            </p>
                            <p className="text-sm font-bold text-slate">
                                {folio?.replace('PRIV-', '')}
                            </p>

                        </div>

                        <div className="p-5">

                            <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                Nombre solicitante
                            </p>
                            <p className="text-sm font-bold text-slate">
                                {nombre_solicitante}
                            </p>
                            
                        </div>

                        <div className="p-5">

                            <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                Contacto solicitante
                            </p>
                            <p className="text-sm font-bold text-slate">
                                {contacto_solicitante}
                            </p>
                            
                        </div>

                    </div>

                    <div className="mt-8">

                        <div  className="flex items-center gap-3 mb-2">

                            <div className="w-1.5 h-6 rounded-full bg-[#6AB534]"/>

                            <Clipboard className="w-6 h-6 text-[#003969]"/>

                            <h2  className= "text-sm font-bold uppercase tracking-widest text-slate">
                                Información del servicio
                            </h2>

                        </div>

                        <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden">
                        
                            <div className="grid grid-cols-4 divide-x divide-slate-100">

                                <div className="p-5 bg-slate-100/50">
                                
                                    <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                        Tipo de servicio
                                    </p>
                                    <p className="text-sm font-bold text-slate leading-tight uppercase">
                                        {nombre_servicio || 'Sin seleccionar'}
                                    </p>

                                </div>

                                <div className="p-5 bg-slate-100/50">
                                
                                    <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                        Tipo de traslado
                                    </p>
                                    <p className="text-sm font-bold text-slate leading-tight uppercase">
                                        {tipo_traslado || 'Sin seleccionar'}
                                    </p>

                                </div>

                                <div className="p-5 bg-slate-100/50">
                                
                                    <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                        Origen
                                    </p>
                                    <p className="text-[10px] font-bold text-slate leading-tight uppercase">
                                        {lugar_origen || 'Sin seleccionar'}
                                    </p>

                                </div>

                                <div className="p-5 bg-slate-100/50">
                                
                                    <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                        Destino
                                    </p>
                                    <p className="text-[10px] font-bold text-slate leading-tight uppercase">
                                        {lugar_destino || 'Sin seleccionar'}
                                    </p>

                                </div>

                            </div>

                            <div className="grid grid-cols-1 divide-x divide-slate-100">

                                <div className="p-5 bg-slate-100/50">
                                
                                    <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                        Diagnostico
                                    </p>
                                    <p className="text-xs font-bold text-slate leading-tight uppercase">
                                        {diagnostico}
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>

                    <div className="mt-8">

                        <div className="flex items-center gap-3 mb-2">

                            <div className="w-1.5 h-6 rounded-full bg-[#6AB534]" />

                            <User className="w-6 h-6 text-[#003969]"/>
                            
                            <h2 className="text-sm font-bold uppercase tracking-widest text-slate">
                                Informacion del Usuario
                            </h2>

                        </div>

                        <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden">
                        
                            <div className="grid grid-cols-3 divide-x divide-slate-100">

                                <div className="p-5 bg-slate-100/50">
                                
                                    <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                        Tiempo de cortesia
                                    </p>
                                    <p className="text-sm font-bold text-slate leading-tight">
                                        {tiempo_espera} minutos
                                    </p>

                                </div>

                                <div className="p-5 bg-slate-100/50">
                                
                                    <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                        Costo por hora
                                    </p>
                                    <p className="text-sm font-bold text-slate leading-tight uppercase">
                                        {costo_hora}
                                    </p>

                                </div>

                                <div className="p-5 bg-slate-100/50">
                                
                                    <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                        Médico requerido
                                    </p>
                                    <p className="text-sm font-bold text-slate leading-tight uppercase">
                                        {nombre_honorario || 'No asignado'}
                                    </p>

                                </div>

                            </div>
                        
                        </div>

                    </div>

                    <div className="mt-8">

                        <div className="flex items-center gap-3 mb-2">

                            <div className="w-1.5 h-6 rounded-full bg-[#6AB534]" />
                            
                            <Info className= "w-6 h-6 text-[#003969]"/>

                            <h2 className= "text-sm font-bold uppercase tracking-widest text-slate">
                                Datos extra del servicio
                            </h2>

                        </div>

                        <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden">
                        
                            <div className="grid grid-cols-1 divide-x divide-slate-100">

                                <div className="p-5 bg-slate-100/50">
                                
                                    <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                        Inluye
                                    </p>
                                    <p className="text-sm font-bold text-slate">
                                        {extras}
                                    </p>

                                </div>

                            </div>

                            <div className="grid grid-cols-2 divide-x divide-slate-100">

                                <div className="p-5 bg-slate-100/50">
                                
                                    <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                        Requisitos
                                    </p>
                                    <p className="text-sm font-bold text-slate leading-tight uppercase">
                                        {req_especiales || 'No requerido'}
                                    </p>

                                </div>

                                <div className="p-5 bg-slate-100/50">
                                
                                    <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">
                                        Observaciones
                                    </p>
                                    <p className="text-sm font-bold text-slate leading-tight uppercase">
                                        {observaciones_adicionales}
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>

                    <div className="mt-8">
                        
                        <div className="flex items-center gap-3 mb-2">

                            <div className="w-1.5 h-6 rounded-full bg-[#6AB534]"/>

                            <CircleDollarSign className= "w-6 h-6 text-[#003969]"/>

                            <h2 className= "text-sm font-bold uppercase tracking-widest text-slate">
                                Total estimado
                            </h2>

                        </div>

                        <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden">
                        
                            <div className="grid grid-cols-5 divide-x divide-slate-100">

                                <div className="p-5 bg-slate-100/50">
                                
                                    <p className="text-base font-bold text-slate leading-tight">
                                        {total} MXN
                                    </p>

                                </div>

                            </div>
                        
                        </div>


                    </div>    

                
                </div>

            </div>

        </div>
    )
}

export default ReporteSolPriv;