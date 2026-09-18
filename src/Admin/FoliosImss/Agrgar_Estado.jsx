import React, { useState, useRef } from 'react';
import * as htmlToImage from 'html-to-image';
import LogoEmpresa from '../../Logos/AMBULANCIA_CIRCULAR .png';
import Imss from '../../Logos/IMSS-Logo.png';
import { X, Ambulance, User, Clipboard, MapPin, MapPinCheckInside, Users, NotepadText, Bold, Check, Copy, File, Square} from 'lucide-react';


const AgregarEstado = ({ isOpen, onClose, darkMode, formData, Enviar, solicitanteData}) => {

    const refImagen = useRef(null);
    const [copiando, setCopiando] = useState(false);

    // 1. Fecha automatica
    const usuarioLogueado = localStorage.getItem('user_name') || 'Usuario Invitado';
    const fechaActual = new Date().toLocaleDateString('es-ES', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    //Imagen
    const CopiarComoImagen = async () => {
        if (!refImagen.current) return;
        
        setCopiando(true);
        try{
            
            const dataUrl = await htmlToImage.toBlob(refImagen.current, {
                cacheBust: true,
                backgroundColor: '#ffffff',
                pixelRatio: 3,    
            });
            
            if(!dataUrl) throw new Error("No se pudo generar la imagen");

                try {
                const item = new ClipboardItem({ "image/png": dataUrl });
                await navigator.clipboard.write([item]);
                alert("Imagen copiada al portapapeles");
            } catch (clipError) {
                // FALLBACK PARA MÓVILES: Si no puede copiar, ofrece descargar
                const link = document.createElement('a');
                link.download = `Traslado-${folioSugerido || 'IMSS'}.png`;
                link.href = URL.createObjectURL(dataUrl);
                link.click();
                alert("Tu navegador no permitió copiar la imagen. Se ha descargado automáticamente.");
            }

            setTimeout(() => setCopiando(false), 2000);
        }catch (err){
            console.error("Error con html-to-image", err);
            if(err.name === 'NotAllowedError'){
                alert("Error de permisos: La copia al portapapeles solo funciona en sitios seguros (HTTPS) o localhost.")
            }
            setCopiando(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-start md:items-center justify-center p-2 md:p-4 bg-slate-900/50 overflow-y-auto">
            
            <div className={`relative w-full max-w-full md:w-[1125px] h-auto md:h-[72vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden border transition-all ${
                darkMode ? 'bg-slate-900 border border-gray-800' : 'bg-white'
            }`}>                           
                
                {/* BOTÓN CERRAR */}
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 z-10 p-2 text-gray-400 hover:text-white hover:bg-gray-800/50 rounded-xl transition-all cursor-pointer"
                >
                    <X className="w-5 h-5" />
                </button>

                {/*BARRA SUPERIOR*/}
                <div className={`flex items-center justify-between px-4 py-3 border-b shrink-0 ${
                    darkMode 
                        ? 'bg-white border-gray-200'           
                        : 'bg-[#0f172a] border-gray-800/50'   
                }`}>
                    <div className="flex flex-col sm:flex-row justify-between items-start md:items-center gap-4 md:gap-6 w-full">
                        
                        <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
                            <div className="flex flex-shrink-0 items-center">
                                <img
                                    src={LogoEmpresa}
                                    alt="Terapia Móvil"
                                    className={`w-15 h-15 lg:w-20 h-20 object-contain ${
                                        !darkMode ? 'invert brightness-0 invert' : '' 
                                    }`}
                                />
                                <img
                                    src={Imss}
                                    alt="IMSS"
                                    className={`w-18 h-18 lg:w-25 h-25 object-contain -ml-1 md:hidden ${
                                        !darkMode ? 'invert brightness-0 invert' : ''}`}
                                />
                            </div>
                            
                            <div>
                                <p className={`text-[9px] md:text-[10px] tracking-[0.2em] font-bold uppercase ${
                                    darkMode ? 'text-slate-400' : 'text-white'
                                }`}>
                                    Solicitud de Traslado IMSS
                                </p>
                                
                                <h1 className={`text.xl md:text-3xl font-black mt-0.5 tracking-tight ${
                                    darkMode ? 'text-slate-900' : 'text-white'
                                }`}>
                                    Terapia Móvil
                                </h1>
                                                                
                                <div className="flex flex-wrap gap-x-3 md:gap-x-6 items-center text-[9px] font-mono mt-1">
                                    {/* Folio */}
                                    <div className="flex flex-col">
                                        <span className={`font-bold uppercase text-[7px] ${ darkMode ?
                                            'text-gray-500' : 'text-white'}`}>Folio</span>
                                        <span className={`font-bold ${darkMode ? 'text-blue-600' : 'text-blue-400'}`}>
                                            {formData.folio || 'SOL-0000'}
                                        </span>
                                    </div>

                                    {/* Separador visual si quieres uno */}
                                    <div className={`self-stretch w-[1px] my-1 hidden md:block ${darkMode ? 'bg-gray-700' : 'bg-gray-300'}`} />

                                    <div className="flex flex-col">
                                        <span className={`font-bold uppercase text-[8px] ${ darkMode ?
                                            'text-gray-500' : 'text-white'}`}>Prioridad</span>
                                        <span className={`font-bold uppercase ${
                                            darkMode ? 'text-slate-900' : 'text-white'
                                        }`}>
                                            {formData.prioridad || 'NORMAL'}
                                        </span>
                                    </div>

                                    <div className={`self-stretch w-[1px] my-1 hidden md:block ${darkMode ? 'bg-gray-700' : 'bg-gray-300'}`} />

                                    {/* Operador */}
                                    <div className="flex flex-col">
                                        <span className={`font-bold uppercase text-[8px] ${ darkMode ?
                                            'text-gray-500 ' : 'text-white'}`}>Readio-Operador</span>
                                        <span className={`font-bold uppercase ${
                                            darkMode ? 'text-slate-700' : 'text-white'
                                        }`}>
                                            {usuarioLogueado}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="hidden md:block flex-shrink-0 -ml-10 lg:-ml-12">
                                <img
                                    src={Imss}
                                    alt="IMSS"
                                    className={`w-18 h-18 lg:w-25 h-25 object-contain hidden md:block ${
                                        !darkMode ? 'invert brightness-0 invert' : ''}`}
                                />
                            </div>
                        </div>

                        {/*Fecha*/}
                        <div className="w-full md:w-auto mt-0 pt-1 border-t border-dashed md:border-t-0 md:border-l md:pl-6 border-gray-500/20">
                            <div className="flex md:flex-col justify-between items-center md:items-end">
                                <p className={`text-[7px] md:text-[10px] font-bold uppercase ${darkMode ?
                                    'text-gray-500' : 'text-white'}`}>
                                    Fecha de Emisión
                                </p>
                                <p className={`text-[9px] md:text-sm font-bold leading-none md:mt-1 ${
                                    darkMode ? 'text-slate-800' : 'text-white'
                                }`}>
                                    {formData.fecha_creacion} - {new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col flex-1 h-screen md:h-auto min-h-0">  
                    {/* CUERPO DE LA FICHA */}
                    {/* CUERPO DE LA FICHA - SECCIÓN PACIENTE */}
                    <div className="flex-1 min-h-0">

                        <div className="h-full overflow-y-auto md:overflow-y-visible">

                            <div className="p-3 md:p-3">

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    
                                    {/* GRUPO: DATOS DEL PACIENTE */}
                                    <section className={`p-3 md:p-3 rounded-xl border transition-all ${
                                        darkMode ? 'bg-slate-800/30 border-slate-700/50' : 'bg-gray-50 border-gray-100'
                                    }`}>
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className={`w-1 h-4 rounded-full ${darkMode ? 'bg-blue-500' : 'bg-blue-600'}`} />
                                                <div className={`p-1.5 rounded-lg ${darkMode ? 'bg-slate-800' : 'bg-blue-50'}`}>
                                                    <User className={`w-4 h-4 ${
                                                        darkMode ? 'text-slate-400' : 'text-blue-400'
                                                    }`} />
                                                </div>
                                                <h2 className={`text-[10px] font-bold uppercase tracking-widest ${darkMode ? 'text-gray-300' : 'text-slate-800'}`}>
                                                    Información del Paciente
                                                </h2>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 px-1 md:px-2">
                                            {/* Nombre Completo */}
                                            <div className="md:col-span-2 flex flex-col gap-0.5">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                    Nombre del Paciente
                                                </label>
                                                <span className={`text-xs font-bold uppercase leading-tight ${
                                                    darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                    {formData.nombre_paciente || 'NO DEFINIDO'}
                                                </span>
                                            </div>

                                            {/* Edad*/}
                                            <div className="md:col-span-1 flex flex-col gap-0.5 md:border-l md:border-l md:pl-4 border-gray-700/20">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                    Edad
                                                </label>
                                                <span className={`text-xs font-bold ${
                                                darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                    {formData.edad || '--'} <span className="text-[9px] font-medium text-gray-500">Años</span>
                                                </span>
                                            </div>
                                            
                                            {/* NSS */}
                                            <div className="md:col-span-1 flex flex-col gap-0.5 md:border-l md:pl-4 border-gray-700/20">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                    NSS / Agregado
                                                </label>
                                                <span className={`text-xs font-bold ${
                                                    darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                        {formData.numero_seguridad || '0000-00-0000'}
                                                </span>
                                            </div>

                                            {/* Cama */}
                                            <div className="md:col-span-1 flex flex-col gap-0.5 pt-1 border-t border-gray-700/10 md:border-t-0 md:pt-0">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                Habitación / Cama
                                                </label>
                                                <span className={`text-xs font-bold ${
                                                    darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                    {formData.habitacion || '--'}
                                                </span>
                                            </div>
                                            {/*Diagnostico*/}
                                            <div className="md:col-span-3 flex flex-col gap-0.5 pt-1 border-t border-gray-700/10 md:border-t-0 md:pt-0 md:border-l md:pl-4">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                Diagnostico
                                                </label>
                                                <span className={`text-xs font-bold uppercase ${
                                                    darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                        {formData.diagnostico || 'NO DEFINIDO'}
                                                </span>
                                            </div>
                                        </div>
                                    </section>

                                    {/* GRUPO: DATOS DEL SERVICIO */}
                                    <section className={`p-3 md:p-3 rounded-xl border transition-all ${
                                        darkMode ? 'bg-blue-500/5 border-blue-500/10': 'bg-blue-50/50 border-blue-100/50'
                                    }`}>
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className={`w-1 h-4 rounded-full ${darkMode ? 'bg-blue-500' : 'bg-blue-600'}`} />
                                                <div className={`p-1.5 rounded-md ${darkMode ? 'bg-slate-800' : 'bg-blue-50'}`}>
                                                    <Clipboard className={`w-4 h-4 ${
                                                        darkMode ? 'text-slate-400' : 'text-blue-400'
                                                    }`} />
                                                </div>
                                                <h2 className={`text-[10px] font-bold uppercase tracking-widest ${darkMode ? 'text-gray-300' : 'text-slate-800'}`}>
                                                    Información del Servicio
                                                </h2>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 px-1 md:px-2">
                                            {/* Tipo de Servicio*/}
                                            <div className="md:col-span-2 flex flex-col gap-0.5">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                    Tipo de Servicio
                                                </label>
                                                <span className={`text-xs font-bold uppercase ${
                                                    darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                    {formData.nombre_servicio_prestado || 'NO DEFINIDO'}
                                                </span>
                                            </div>

                                            {/* Tipo de traslado*/}
                                            <div className="md:col-span-1 flex flex-col gap-0.5 md:border-l md:pl-4 border-gray-700/20">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                    Tipo de Traslado
                                                </label>
                                                <span className={`text-xs font-bold uppercase ${
                                                darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                    {formData.tipo_traslado || 'NO DEFINIDO'} 
                                                </span>
                                            </div>
                                            
                                            {/* Codigo */}
                                            <div className="md:col-span-1 flex flex-col gap-0.5 md:border-l md:pl-4 border-gray-700/20">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                    Codigo de aceptación
                                                </label>
                                                <span className={`text-xs font-bold uppercase ${
                                                    darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                        {formData.codigo || '0000'}
                                                </span>
                                            </div>

                                            {/* Origen */}
                                            <div className="md:col-span-2 flex flex-col gap-0.5 pt-1 border-t border-gray-700/10 md:border-t-0 md:pt-0">                                                        
                                                <label className="flex items-center gap-1 text-[9px] font-bold text-gray-350 uppercase ">
                                                    <MapPin className={`w-2.5 h-2.5 ${
                                                        darkMode ? 'text-slate-350' : 'text-blue-400'
                                                    }`} />
                                                Origen
                                                </label>
                                                
                                                <span className={`text-xs font-bold uppercase ${
                                                    darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                        {formData.hospital_origen_nombre || '--'}
                                                </span>
                                                
                                            </div>

                                            {/*Destino*/}
                                            <div className="md:col-span-2 flex flex-col gap-0.5 pt-1 border-t border-gray-700/10 md:border-t-0 md:pt-0 md:border-l md:pl-4">
                                                <label className="flex items-center gap-1 text-[9px] font-bold text-gray-350 uppercase">
                                                    <MapPinCheckInside className={`w-2.5 h-2.5 ${
                                                        darkMode ? 'text-slate-350' : 'text-blue-400'
                                                    }`} />
                                                Destino
                                                </label>
                                                <span className={`text-xs font-bold uppercase ${
                                                    darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                        {formData.hospital_destino_nombre || '--'}
                                                </span>
                                            </div>
                                        </div>
                                    </section>

                                    {/* GRUPO: DATOS DEL RESPONSABLE */}
                                    <section className={`p-3 md:p-3 rounded-xl border transition-all ${
                                        darkMode ? 'bg-slate-800/30 border-slate-700/50' : 'bg-gray-50 border-gray-100'
                                    }`}>
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className={`w-1 h-4 rounded-full ${darkMode ? 'bg-blue-500' : 'bg-blue-600'}`} />
                                                <div className={`p-1.5 rounded-md    ${darkMode ? 'bg-slate-800' : 'bg-blue-50'}`}>
                                                    <Users className={`w-4 h-4 ${
                                                        darkMode ? 'text-slate-400' : 'text-blue-400'
                                                    }`} />
                                                </div>
                                                <h2 className={`text-[10px] font-bold uppercase tracking-widest ${darkMode ? 'text-gray-300' : 'text-slate-800'}`}>
                                                    Información de los responsables
                                                </h2>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 md:gap-3 px-1 md:px-2">
                                            {/* Solicitante*/}
                                            <div className="md:col-span-2 flex flex-col gap-0.5">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                    Solicitante
                                                </label>
                                                <span className={`text-xs font-bold uppercase ${
                                                    darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                    {solicitanteData.nombre || 'NO DEFINIDO'}
                                                </span>
                                            </div>

                                            {/* Contacto Solicitante */}
                                            <div className="md:col-span-2 flex flex-col gap-0.5 md:border-l md:pl-4 border-gray-700/20">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                    Contacto
                                                </label>
                                                <span className={`text-xs font-bold ${
                                                    darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                        {solicitanteData.telefono || '00-0000-0000'}
                                                </span>
                                            </div>

                                            {/* Receptor*/}
                                            <div className="md:col-span-2 flex flex-col gap-0.5 pt-1 border-t border-gray-700/10 md:border-t-0 md:pt-0">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                    Receptor
                                                </label>
                                                <span className={`text-xs font-bold uppercase ${
                                                darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                    {formData.nombre_receptor || 'NO DEFINIDO'} 
                                                </span>
                                            </div>
                                            
                                            {/* Contacto Receptor */}
                                            <div className="md:col-span-2 flex flex-col gap-0.5 pt-1 border-t border-gray-700/10 md:border-t-0 md: pt-0 md:border-l md:pl-4">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                    Contacto
                                                </label>
                                                <span className={`text-xs font-bold uppercase ${
                                                    darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                        {formData.contacto_receptor || '00-0000-0000'}
                                                </span>
                                            </div>
                                        </div>
                                    </section>

                                    {/* GRUPO: NOTAS */}
                                    <section className={`p-3 md:p-3 rounded-xl border transition-all ${
                                        darkMode ? 'bg-blue-500/5 border-blue-500/10': 'bg-blue-50/50 border-blue-100/50'
                                    }`}>
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className={`w-1 h-4 rounded-full ${darkMode ? 'bg-blue-500' : 'bg-blue-600'}`} />
                                                <div className={`p-1.5 rounded-md ${darkMode ? 'bg-slate-800' : 'bg-blue-50'}`}>
                                                    <NotepadText className={`w-4 h-4 ${
                                                        darkMode ? 'text-slate-400' : 'text-blue-400'
                                                    }`} />
                                                </div>
                                                <h2 className={`text-[10px] font-bold uppercase tracking-widest ${darkMode ? 'text-gray-300' : 'text-slate-800'}`}>
                                                    Observaciones Adicionales
                                                </h2>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-1 px-1 md:px-2">
                                            {/* Solicitante*/}
                                            <div className="md:col-span-4 flex flex-col gap-2">
                                                <label className="text-[9px] font-bold text-gray-350 uppercase">
                                                    Notas
                                                </label>
                                                <span className={`text-xs leading-normal whitespace-pre-wrap ${
                                                    darkMode ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                    {formData.observaciones || 'Sin observaciones registradas para este traslado.'}
                                                </span>
                                            </div>
                                        </div>
                                    </section>
                                </div>
                            </div>
                        </div>
                    </div>    
                </div>   

                {/*Seccion de Botones*/}
                <div className={`flex-none p-4 md:p-6 border-t flex flex-col md:flex-row justify-end items-stretch md:items-center gap-3 ${
                    darkMode ? 'bg-[#0f172a] border-gray-800' : 'bg-gray-50 border-gray-100'
                }`}>

                    {/*Botn Cerrar*/}
                    <button
                        onClick={onClose}
                        className={`flex-1 md:flex-none px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            darkMode ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                        }`}
                    >
                        Cerrar
                    </button>

                    
                    {/*Boton Copiar*/}
                    <button
                        onClick={CopiarComoImagen}
                        disabled={copiando}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                            copiando 
                                ? 'bg-green-500 text-white cursor-wait' 
                                : darkMode 
                                    ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                    : 'text-white bg-slate-700 hover:bg-slate-500'
                        }`}
                    >
                        {copiando ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copiando ? "Copiado al Portapapeles" : "Copiar Imagen"}
                    </button>

                    {/*Boton traslado*/}
                    <button 
                        onClick={() => {
                            Enviar();
                            onClose();
                        }}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer
                             ${darkMode ? 'text-white bg-blue-900 hover:bg-blue-800' : 'text-white bg-slate-700 hover:bg-slate-500'}`}
                    >
                        Autorizar traslado
                    </button>
                </div>
            </div>

            {/*Ventana de imagen*/}
            <div style={{ position: 'absolute', top: '-9999px', left:'-9999px'}}>
                <div
                    ref={refImagen}
                    className="w-[850px] p-10 bg-white text-black"
                >
                    <h2 className="text-black-600 text-center font-bold mb-4">
                        SUBROGACIÓN DE TRASLADO IMSS — TERAPIA MÓVIL
                    </h2>
                    
                    {/*Cabecera*/}
                    <div className="flex items-center justify-between border-b pb-6 mb-6">
                        <div className="flex items-center gap-4">
                            <div className="flex flex-shrink-0 items-center">
                               <img
                                    src={LogoEmpresa}
                                    alt="Terapia Móvil"
                                    className="w-16 h-16 lg:w-24 h-24 object-contain -ml-1" 
                                    
                                />
                            </div>
                            <div className="flex flex-shrink-0 items-center">
                                <img
                                    src={Imss}
                                    alt="IMSS"
                                    className="w-18 h-18 lg:w-28 h-28 object-contain -ml-1"
                                />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-slate-900">
                                Terapia Móvil
                            </h1>
                            
                        </div>

                        <div className="text-right border-r-4 border-[#6AB534] pr-6">
                            <p className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">
                                Fecha y Hora de Activación:
                            </p>
                            <p className="text-lg font-bold text-slate-800">                                                            
                                {fechaActual}
                            </p>

                            <p className="text-lg font-bold text-slate-800">
                                {new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
                            </p>
                        </div>
                    </div>                          
                    
                    <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden">
                        <div className="grid grid-cols-5 divide-x divide-slate-100">
                            <div className="p-5">
                                <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Folio</p>
                                <p className="text-sm font-black text-slate">{formData.folio?.replace('IMSS-', '')}</p>
                            </div>
                            <div className="p-5">
                                <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Solicitante</p>
                                <p className="text-sm font-black text-slate">{solicitanteData.nombre}</p>
                            </div>
                            <div className="p-5">
                                <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Contacto</p>
                                <p className="text-sm font-black text-slate">{solicitanteData.telefono}</p>
                            </div>
                            <div className="p-5">
                                <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Receptor</p>
                                <p className="text-sm font-black text-slate">{formData.nombre_receptor}</p>
                            </div>
                            <div className="p-5">
                                <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Contacto</p>
                                <p className="text-sm font-black text-slate">{formData.contacto_receptor}</p>
                            </div>
                        </div>

                        <div className="mt-8">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-1.5 h-6 rounded-full bg-[#6AB534]"/>

                                <Clipboard className= "w-6 h-6 text-[#003969]"/>

                                <h2 className= "text-sm font-bold uppercase tracking-widest text-slate">
                                    Información del Servicio
                                </h2>
                                
                            </div>
                            
                            <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden">
                                <div className="grid grid-cols-5 divide-x divide-slate-100">
                                    <div className="p-5 bg-slate-100/50">
                                        <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Tipo de Servicio</p>
                                        <p className="text-[13px] font-black text-slate-800 leading-tight uppercase">
                                            {formData.nombre_servicio_prestado}
                                        </p>
                                    </div>

                                    <div className="p-5 bg-slate-100/50">
                                        <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Tipo de Traslado</p>
                                        <p className="text-[13px] font-black text-slate-800 uppercase">
                                            {formData.tipo_traslado}
                                        </p>
                                    </div>

                                    <div className="p-5 bg-slate-100/50">
                                        <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Origen</p>
                                        <p className="text-[13px] font-black text-slate-800 leading-tight">
                                            {formData.hospital_origen_nombre}
                                        </p>
                                    </div>

                                    <div className="p-5 bg-slate-100/50">
                                        <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Destino</p>
                                        <p className="text-[13px] font-black text-slate-800 leading-tight">
                                            {formData.hospital_destino_nombre}
                                        </p>
                                    </div>

                                    <div className="p-5 bg-slate-100/50">
                                        <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Cód. Aceptación</p>
                                        <p className="text-sm font-black text-[#003969]">
                                            {formData.codigo}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-1.5 h-6 rounded-full bg-[#6AB534]"  />
                                    <User className= "w-6 h-6 text-[#003969]"/>
                                    <h2 className= "text-sm font-bold uppercase tracking-widest text-slate">
                                        Información del Usuario
                                    </h2>
                            </div>
                            
                            <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden">
                                <div className="grid grid-cols-5 divide-x divide-slate-100">
                                    <div className="p-5">
                                        <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Nombre del Paciente</p>
                                        <p className="text-sm font-black text-slate">
                                            {formData.nombre_paciente}
                                        </p>
                                    </div>

                                    <div className="p-5">
                                        <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Fecha de Nacimiento</p>
                                        <p className="text-sm font-black text-slate">
                                            {formData.fecha_nacimiento}
                                        </p>
                                    </div>

                                    <div className="p-5">
                                        <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Edad</p>
                                        <p className="text-sm font-black text-slate">
                                            {formData.edad}
                                        </p>
                                    </div>

                                    <div className="p-5">
                                        <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">NSS</p>
                                        <p className="text-[13px] font-black text-slate-800 leading-tight">
                                            {formData.numero_seguridad}
                                        </p>
                                    </div>

                                    <div className="p-5">
                                        <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Habitacion / Cama</p>
                                        <p className="text-sm font-black text-slate">
                                            {formData.habitacion}
                                        </p>
                                    </div>

                                    <div className="p-5 col-span-2">
                                        <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Diagnostico</p>
                                        <p className="text-sm font-black text-slate">
                                            {formData.diagnostico}
                                        </p>
                                    </div>

                                    <div className="p-5 col-span-3">
                                        <p className="text-[9px] font-bold uppercase text-slate-900 mb-1 tracking-wider">Notas</p>
                                        <p className="text-sm font-black text-slate">
                                            {formData.observaciones}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-1.5 h-6 rounded-full bg-[#6AB534]"  />
                                    <File className= "w-6 h-6 text-[#003969]"/>
                                    <h2 className= "text-sm font-bold uppercase tracking-widest text-slate">
                                        Documentos Requeridos Para Realizar el Servicio
                                    </h2>
                            </div>
                            
                            <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden">                                
                                <div className="p-5">
                                    
                                    <p className="text-sm font-black text-slate">
                                        Hoja de subrogación con sellos y firmas
                                    </p>
                                    <p className="text-sm font-black text-slate">
                                        Hoja de envio con sellos y firmas
                                    </p>
                                    <p className="text-sm font-black text-slate">
                                        Hoja de envio con sellos y firmas
                                    </p>
                                    <p className="text-sm font-black text-slate">
                                        Hoja de correo de aceptacion de la unidad receptora con sellos y firmas
                                    </p>
                                    <p className="text-sm font-black text-slate">
                                        Hoja de vigencia del paquete
                                    </p>
                                </div>
                                <div className="p-5">

                                    <p className="text-sm font-black text-slate">
                                        ¿Los datos son correctos?
                                    </p>

                                    <p className='flex items-center gap-1.5 text-sm text-slate'> Si <Square className="w-4 h-4"/>  No <Square className="w-4 h-4"/></p>


                                </div>

                            </div>
                        </div>            
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AgregarEstado;