import React, { useState, useEffect, useMemo } from 'react';
import { X, Ambulance, UserCog, Stethoscope, BriefcaseMedical, FileText, 
  Bot, CheckCircle2, File, User, ShieldQuestionMark, ClockAlert,
} from 'lucide-react';
import LogoEmpresa from '../../Logos/AMBULANCIA_CIRCULAR .png';
import { getAsignaciones } from '../../services/asignacionService';
import { getActivos } from '../../services/activosService';
import { obtenerPersonal } from '../../services/personalService';
import { registrarServicioPrivados } from '../../services/privadosservice';

const prioridad = [
    "Verde",
    "Amarilla",
    "Rojo",
    "Azul (reporgramado)"
];

const initialFormData = {

    //datos paciente
    nombre_paciente: '',
    fecha_nacimiento: '',
    edad_paciente: '',
    habitacion: '',
    indicaciones_especiales: '',

    //unidad
    id_asignacion: '',
    id_unidad: '',
    operador: '',
    operador_nombre: '',
    paramedico: '',
    paramedico_nombre: '',
    medico: '',
    medico_nombre: '',
    extras: [],

    //servicio_destinos
    prioridad: '',
    tipo_traslado: '',

    //tiempos 
    tiempo_respuesta: '',

    //observaciones
    observacion_servicio: '',


};

const ConfirmarServicioPriv = ({isOpen, onClose, darkMode, cotizacion_select, 
    datos_privados, limpiarCamposMain, cargarServicios}) => {

    const objetoPrivados = datos_privados[0];

    const siguienteNumero = objetoPrivados?.ultimo_numero +1;

    const folioAutomatico = `${objetoPrivados?.clave}-${objetoPrivados?.año}-${String(siguienteNumero).padStart(4, "0")}`;  

    const {
        folio_cotizacion,
        tipo_traslado,
        nombre_servicio,
        origen,
        destino,
        nombre_sol,
        contacto_sol,
        padecimiento,
        total,
        id_servicio_prestado

    } = cotizacion_select || {};

    const fechaActual = new Date().toLocaleDateString();

    const [formData, setFormData] = useState(initialFormData);
    const [asignaciones, setAsignaciones] = useState([]);
    const [extrasOriginales, setExtrasOriginales] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [extras, setExtras] = useState([]);
    const [personal, setPersonal] = useState([]);

    const limpiarCampos = () => {
        setFormData(initialFormData);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
                ...prev,
                [name]: value
            
        }))
    };

    const horaActual = new Date().toLocaleTimeString();

    const handleUnidadChange = (e) => {

        const idAsignacion = Number(e.target.value);

        const asignacion = asignaciones.find(
            a => a.id_asignacion === idAsignacion
        );

        if (!asignacion){
            setFormData((prev) => ({
                ...prev,
                id_asignacion: '',
                id_unidad: '',
                operador:'',
                paramedico: '',
                medico: '',
                extras: []
            }));
            setExtrasOriginales([]);
            return;
        } 

        const operador = asignacion.personal.find(p => p.id_rol === 1);
        const paramedico = asignacion.personal.find(p => p.id_rol === 3);
        const medico = asignacion.personal.find(p => p.id_rol === 2);

        const extras = asignacion.equipos
            .filter(e => e.id_tipo_activo === 8 || e.id_tipo_activo === 9)
            .map(e => e.id_activo);
        
        setExtrasOriginales(extras);

        setFormData(prev => ({
            ...prev,
            id_asignacion: asignacion.id_asignacion,
            id_unidad: asignacion.id_unidad,
            operador: operador?.id_personal,
            operador_nombre: operador?.nombre_personal,
            paramedico: paramedico?.id_personal,
            paramedico_nombre: paramedico?.nombre_personal,
            medico: medico?.id_personal,
            medico_nombre: medico?.nombre_personal,
            extras: extras
        }))
    };

    const handleMedicoChange = (e) => {

        const personalId = Number(e.target.value);

        setFormData(prev => ({
            ...prev,
            medico: personalId
        }))
    };

    const manejarCambiofecha = (e) => {

        const {name, value: fechaSeleccionada} = e.target;

        let nuevaEdad = '';

        if (fechaSeleccionada) {
            const hoy = new Date();
            const cumple = new Date(fechaSeleccionada);
            let edad = hoy.getFullYear() - cumple.getFullYear();
            const m = hoy.getMonth() - cumple.getMonth();

            if ( m < 0 || (m === 0 && hoy.getDate() < cumple.getDate())) {
                edad--;
            }
            nuevaEdad = edad >= 0 ? String(edad) : '';
        }

        setFormData(prev => ({
            ...prev,
            [name]: fechaSeleccionada,
            edad_paciente: nuevaEdad
        }));
    };

    const inputClass = `px-3 py-2 text-xs rounded-lg border transition-all outline-none w-full ${
        darkMode
            ? 'bg-gray-800 border-gray-700 text-gray-300 focus:border-blue-500'
            : 'bg-white border border-gray-100 text-gray-800 focus:border-blue-400'
    }`;

    const labelClass = `text-[10px] font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5
        ${darkMode ? 'text-gray-300' : 'text-gray-500'}`;

    
    const iconClass = `w-5 h-5 
        ${darkMode ? 'text-blue-400' : 'text-blue-600'}`;

    
    const handleGuardarServicio = async () => {

        if (cargando) return;

        try {
            setCargando(true);

            const costoNumerico = Number(
                String(total)
                    .replace('$', '')
                    .replace(/,/g, '')
                    .trim()
            );

            const insertar = formData.extras.filter(
                id => !extrasOriginales.includes(id)
            );

            const eliminar = extrasOriginales.filter(
                id => !formData.extras.includes(id)
            );

            const observDest_comp = [
                tipo_traslado ? `Tipo de traslado: ${tipo_traslado}` : '',
                formData.prioridad ? `Prioridad: ${formData.prioridad}` : ''
            ].filter(Boolean).join(', ');

            const observaciones_serv = [
                formData.indicaciones_especiales ? `Indicaciones especiales: ${formData.indicaciones_especiales}` : '',
                formData.observacion_servicio ? `Observacion servicio: ${formData.observacion_servicio}` : ''
            ].filter(Boolean).join(', ')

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
                    id_rol:3
                },
                formData.apoyo && {
                    id_personal: Number(formData.apoyo),
                    id_rol: 4
                }
            ].filter(Boolean);  

            const datos = {
                //solicitante
                nombre_solicitante: nombre_sol,
                contacto_sol: contacto_sol,

                //asignacion
                personal_asig: personal_asig,

                //servicios
                folio: folioAutomatico,
                id_servicio_prestado: id_servicio_prestado,
                id_asignacion: formData.id_asignacion,
                observaciones: observaciones_serv,
                fecha_creacion: fechaActual,
                hora_creacion: horaActual,
                hora_asignacion: horaActual,

                //paciente
                nombre: formData.nombre_paciente,
                fecha_nacimiento: formData.fecha_nacimiento,
                edad: formData.edad_paciente,
                diagnostico: padecimiento,
                habitacion: formData.habitacion,



                //destinos
                costo: costoNumerico,
                tiempo_respuesta: formData.tiempo_respuesta,
                lugar_origen: origen,
                lugar_destino: destino,
                observaciones_destinos: observDest_comp

            };

            if (!datos.id_asignacion) {
                throw new Error('Debes seleccionar una unidad')
            }

            if(!formData.nombre_paciente || 
                !formData.fecha_nacimiento || 
                !formData.edad_paciente
            ) {
                throw new Error('Debes llenar todos los datos del paciente')
            }

            const resultado = await registrarServicioPrivados(datos);

            if (resultado.success) {
                alert(resultado.message);
            }          

        } catch (error) {
            console.error(error);

            alert(
                error.message || 'Error al registrar servicio'
            )
        } finally {
            onClose();
            limpiarCamposMain();
            cargarServicios();

        }
    };
    

    const cargarAsignacionUnidad = async () => {
        try {
            const data = await getAsignaciones();

            if (data.success){
                const activas = data.asignaciones.filter(a => a.estatus === 'activa' || a.estatus === 'en_servicio')
                setAsignaciones(activas);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const cargarExtras = async () => {

        try {
            const data = await getActivos();

            if (data.success) {
                const soloExtras = data.material.filter(
                    a => a.id_activo === 9 || a.id_activo === 8
                );
                setExtras(soloExtras)
                
            }
        } catch (error) {
            console.error(error);
        }
    };

    const cargarPersonal = async () => {
        try{

            const data = await obtenerPersonal();

            if(data.success) {
                setPersonal(data.personal)
            }
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        const cargarTodo = async () => {
            setCargando(true);
            try{
                await Promise.all([
                    cargarAsignacionUnidad(),
                    cargarExtras(),
                    cargarPersonal(),
                ])
            } catch (error) {
                console.error('Error  al cargar datos:', error);
            } finally {
                setCargando(false)
            }
        }
        cargarTodo();
    }, []);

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

    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60">

            <div className={`w-full max-w-4xl h-[95vh] sm:h-[85vh] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden transform transition-all animate-in slide-in-from-bottom sm:zoom-in-95 duration-300
                ${darkMode ? 'bg-[#0f172a]' : 'bg-white'}`}>

                {/*Encabezado Fijo*/}                
                <div className="relative shrink-0">
                    
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-10 p-2 hover:bg-gray-500/20 rounded-full trensition-all cursor-pointer"
                    >
                        <X className={`w-5 h-5 ${darkMode ? 'text-gray-900' : 'text-white'}`}/>
                    </button>

                    <div className={`p-4 md:p-6 border-b transition-all duration-500 ${
                        darkMode 
                            ? 'bg-white border-gray-800/50' 
                            : 'bg-[#0f172a] border-gray-800/50'}`}
                    >
                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 w-full">

                            <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">

                                <div className="flex flex-shrink-0 items-center">
                                    <img
                                        src={LogoEmpresa}
                                        alt="Terapia Movil"
                                        className={`w-15 h-15 lg:w-20 h-20 object-contain ${
                                            !darkMode ? 'invert brightness-0 invert' : '' 
                                        }`}
                                    />
                                </div>

                                <div>

                                    <p className={`text-[9px] md:text-[11px] tracking-[0.2em] font-bold uppercase ${
                                        darkMode
                                            ? 'text-blue-900/80'
                                            : 'text-blue-400'}`}
                                    >
                                        Confirmación de servicio privado
                                    </p>

                                    <h1 className={`text-xl md:text-2xl font-black mt-0.5 tracking-tight ${
                                        darkMode
                                            ? 'text-gray-700'
                                            : 'text-white'}`}
                                    >
                                        Terapia Móvil
                                    </h1>

                                    <div className="flex flex-wrap gap-x-4 md:gap-x-6 items-center text-[9px] font-mono mt-2">

                                        <div className="flex flex-col">
                                            <span className={`font-bold uppercase text-[7px] ${
                                                darkMode
                                                    ? 'text-gray-500'
                                                    : 'text-white'
                                            }`}>
                                                Folio cotización 
                                            </span>

                                            <span className={`font-bold ${
                                                darkMode
                                                    ? 'text-gray-900'
                                                    : 'text-white'
                                            }`}>
                                                {folio_cotizacion || 'Sin Folio'}
                                            </span>
                                        </div>

                                        <div className="self-stretch w-[1px] bg-gray-800 hidden md:block"/>

                                        <div className="flex flex-col">
                                            <span className={`font-bold uppercase text-[7px] ${
                                                darkMode
                                                    ? 'text-gray-500'
                                                    : 'text-white'
                                            }`}>
                                                Tipo de traslado
                                            </span>

                                            <span className={`font-bold ${
                                                darkMode
                                                    ? 'text-gray-900'
                                                    : 'text-white'
                                            }`}>
                                                {tipo_traslado
                                                    ? tipo_traslado.charAt(0).toUpperCase() + tipo_traslado.slice(1).toLowerCase()
                                                    : '---'}
                                            </span>
                                        </div>

                                        <div className="self-stretch w-[1px] bg-gray-800 hidden md:block" />
                                        
                                        <div className="flex flex-col">
                                            <span className={`font-bold uppercase text-[7px] ${
                                                darkMode
                                                    ? 'text-gray-500'
                                                    : 'text-white'
                                            }`}>
                                                Tipo servicio
                                            </span>

                                            <span className={`font-bold ${
                                                darkMode
                                                    ? 'text-gray-900'
                                                    : 'text-white'
                                            }`}>
                                                {nombre_servicio
                                                    ? nombre_servicio.charAt(0).toUpperCase() + nombre_servicio.slice(1).toLowerCase()
                                                    : '---'
                                                }
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1 font-mono text-[9px] mt-3 pt-2.5 border-t border-gray-800/60">
                                        
                                        <div className="flex items-center gap-1.5">

                                            <span className={`font-bold uppercase text-[7px] shrink-0 ${
                                                darkMode
                                                    ? 'text-gray-500'
                                                    : 'text-white'
                                            }`}>
                                                Origen:
                                            </span>

                                            <span className={`font-bold uppercase truncate max-w-[280px] sm:max-w-[320px] ${
                                                darkMode
                                                    ? 'text-amber-700/80'
                                                    : 'text-yellow-500'
                                            }`}>
                                                {origen || '---'}
                                            </span>
                                        </div>
                                        
                                        <div className={`hidden sm:block font-bold ${
                                            darkMode
                                                ? 'text-gray-600'
                                                : 'text-white'
                                        }`}>
                                            ➔
                                        </div>

                                        <div className="flex items-center gap-1.5">

                                            <span className={`font-bold uppercase text-[7px] shrink-0 ${
                                                darkMode
                                                    ? 'text-gray-500'
                                                    : 'text-white'
                                            }`}>
                                                Destino:
                                            </span>

                                            <span className={`font-bold uppercase truncate max-w-[280px] sm:max-w-[320px] ${
                                                darkMode
                                                    ? 'text-emerald-700'
                                                    : 'text-emerald-400'
                                            }`}>
                                                {destino || '---'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="w-full lg:w-auto mt-2 lg:mt-0 pt-2 lg:pt-0 border-t border-dashed lg:border-t-0 lg:border-l lg:pl-6 border-gray-800">
                                
                                <div className="flex lg:flex-col justify-between items-center lg:items-end gap-1">
                                    <p className={`text-[7px] md:text-[9px] font-bold uppercase tracking-wider ${
                                        darkMode
                                            ? 'text-gray-500'
                                            : 'text-white' 
                                    }`}>
                                        Fecha de emisión
                                    </p>

                                    <p className={`text-[10px] md:text-xs font-bold font-mono whitespace-nowrap ${
                                        darkMode
                                            ? 'text-gray-900'
                                            : 'text-white'
                                    }`}>
                                        {fechaActual} - {new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                                    </p>

                                </div>                    
                            </div>
                        </div>
                    </div>
                </div>

                {/*Cuerpo Scroleable*/}
                <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">

                    <div className={`p-4 rounded-xl border ${
                        darkMode
                            ? 'bg-gray-800/40 border-gray-700 shadow-xl'
                            : 'bg-white border-gray-100 shadow-inner' 
                    }`}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                            <div className="flex flex-col gap-1.5 col-span-1 md:col-span-2">

                                <label className={labelClass}>
                                    <File className={iconClass}/> Folio sugerido
                                </label>

                                <input
                                    disabled
                                    value={folioAutomatico}
                                    className={`px-3 py-2 text-xs rounded-lg border font-mono font-bold transition-all ${
                                        darkMode 
                                        ? 'bg-[#1f2937]/50 border-gray-700 text-blue-400' 
                                        : 'bg-gray-50 border-gray-200 text-blue-600'
                                    }`}
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">

                                <label className={labelClass}>
                                    <User className={iconClass}/> Nombre del paciente
                                </label>
                                
                                <input
                                    type="text"
                                    name='nombre_paciente'
                                    value={formData.nombre_paciente}
                                    onChange={handleChange}
                                    placeholder="Nombre del Paciente"
                                    className={`px-3 py-2 text-xs rounded-lg border transition-all outline-none h-[38px] ${
                                        darkMode 
                                            ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300 focus:border-blue-500' 
                                            : 'bg-gray-50 border-gray-200 text-gray-600 focus:border-blue-400'
                                    }`} 
                                />

                            </div>
                            
                            {/* Fila derecha */}
                            <div className="grid grid-cols-2 gap-3">
                                
                                <div className="flex flex-col gap-1.5">

                                    <label className={labelClass}>
                                        Fecha de nacimiento
                                    </label>

                                    <input
                                        type="date"
                                        name='fecha_nacimiento'
                                        value={formData.fecha_nacimiento}
                                        onChange={manejarCambiofecha}
                                        className={`px-3 py-2 text-xs rounded-lg border transition-all outline-none w-full h-[38px] ${
                                            darkMode
                                                ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300 [color-scheme:dark]'
                                                : 'bg-gray-50 border-gray-200 text-gray-600 [color-scheme:light]'
                                        }`}
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">

                                    <label className={labelClass}>
                                        Edad del paciente
                                    </label>

                                    <input 
                                        type="text"
                                        readOnly
                                        name='edad_paciente'
                                        value={formData.edad_paciente ? `${formData.edad_paciente} años` : ''}
                                        onChange={handleChange}
                                        placeholder='Edad automatica al seleccionar fecha'
                                        className={`px-3 py-2 text-xs rounded-lg border transition-all outline-none w-full h-[38px] ${
                                            darkMode 
                                                ? 'bg-[#1f2937]/50 border-gray-700 text-gray-400'
                                                : 'bg-gray-50 border-gray-200 text-gray-500'
                                        }`}
                                    /> 
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className={labelClass}>
                                    Habitación / Cama
                                </label>

                                <input 
                                    type='text'
                                    name='habitacion'
                                    value={formData.habitacion}
                                    placeholder="Habitacioon / Cama"                                    
                                    onChange={handleChange}
                                    className={`px-3 py-2 text-xs rounded-lg border transition-all outline-none w-full h-[38px] ${
                                        darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300 focus:border-blue-500' : 'bg-gray-50 border-gray-200 text-gray-600 focus:border-blue-400'
                                    }`}
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className={labelClass}>
                                    Indicaciones especiales
                                </label>
                                
                                <textarea
                                    name='indicaciones_especiales'
                                    value={formData.indicaciones_especiales}
                                    onChange={handleChange}
                                    rows="1"
                                    placeholder="Observaciones adicionales"
                                    className={`px-3 py-1.5 text-xs rounded-lg border transition-all outline-none resize-none h-[38px] ${
                                        darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300 focus:border-blue-500' : 'bg-gray-50 border-gray-200 text-gray-600 focus:border-blue-400'
                                    }`}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">

                        <div className="space-y-4">

                            <div>
                                <label className={labelClass}>
                                    <Ambulance className={iconClass}/> Unidad
                                </label>

                                <select
                                     className={`${inputClass} cursor-pointer`}
                                    onChange={handleUnidadChange}
                                    value={formData.id_asignacion}
                                >
                                    <option value="">
                                        Seleccionar unidad
                                    </option>
                                
                                    {asignaciones.map((asig) => {

                                        const disponible = asig.estatus === "activa";

                                        const textoEstatus = disponible ? "Disponible" : "Ocupada";

                                        const colorTexto = disponible
                                            ? darkMode
                                                ? 'text-emerald-600 fomt-medium'
                                                : 'text-emerald-700'
                                            : darkMode
                                                ? 'text-rode-600 opacity-70'
                                                : 'text-rose-700 opacity-70';
                                            
                                        return (
                                            <option
                                                key={asig.id_asignacion}
                                                value={asig.id_asignacion}
                                                disabled={!disponible}
                                                className={`${colorTexto}`}
                                            >
                                                {asig.clave_unidad} - {textoEstatus}    
                                            </option>
                                        );
                                    })}

                                </select>                                   
                            </div>

                            <div>
                                <label className={labelClass}>
                                    <UserCog className={iconClass}/> Paramédico
                                </label>
                                <div className='relative'>
                                    <input
                                        type="text"
                                        value={formData.paramedico_nombre || 'Automatico'}
                                        readOnly
                                        className={`${inputClass} pr-8 bg-gray-50 dark:bg-800/30 text-gray-400`}
                                    />
                                    <Bot className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500 opacity-60"/>
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    <ShieldQuestionMark className={iconClass}/> Prioridad del Traslado
                                </label>
                                <select 
                                    value={formData.prioridad}
                                    name='prioridad'
                                    onChange={handleChange}
                                    className={`${inputClass} cursor-pointer `}
                                >
                                    <option value="">Seleccionar prioridad</option>

                                    {prioridad.map((prio, index) => (
                                        <option 
                                            key={index}
                                            value={prio}
                                        >
                                            {prio}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex flex-col">

                                <label className={labelClass}>
                                    <BriefcaseMedical className={iconClass}/> Equipo adicional requerido
                                </label>

                                <div className={`grid grid-cols-2 gap-2 p-3 rounded-lg border overflow-y-auto max-h-[140px] ${
                                    darkMode 
                                        ? 'bg-gray-800/40 border-gray-700' 
                                        : 'bg-white border-gray-100 shadow-inner'
                                    }`}
                                >
                                  {extras && extras.length > 0 ? (
                                    extras.map((item, index) => {
                                        const nombreItem = item.nombre;
                                        const categoria = item.nombre_tipo;
                                        const isChecked = formData.extras.includes(item.id_activo);

                                        return (
                                            <label
                                                key={index}
                                                className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-all ${
                                                    isChecked
                                                    ? darkMode
                                                        ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                                        : "bg-blue-50 text-blue-700 border border-blue-100"
                                                    : darkMode
                                                        ? "hover:bg-gray-700 text-gray-400 border border-transparent"
                                                        : "hover:bg-gray-50 text-gray-600 border border-transparent"
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                    checked={isChecked || false}
                                                    onChange={() => {
                                                        let nuevosExtras = [...formData.extras];

                                                        if (nuevosExtras.includes(item.id_activo)) {
                                                            nuevosExtras = nuevosExtras.filter(
                                                                (id) => id !== item.id_activo,
                                                            );
                                                        } else {
                                                            nuevosExtras.push(item.id_activo);
                                                        }
                                                        setFormData(prev => ({
                                                            ...prev,
                                                            extras: nuevosExtras
                                                        }));
                                                    }}
                                                />
                                                <span className="text-[9px] font-black uppercase tracking-tight truncate leading-none">
                                                    {nombreItem}
                                                    {categoria && (
                                                        <span className="ml-1 opacity-80 font-semibold block sm:inline">
                                                            ({categoria})
                                                        </span>
                                                    )}
                                                </span>
                                            </label>   
                                        );
                                    })
                                  ) : (
                                    
                                    <p className="col-span-2 text-[10px] text-gray-500 italic p-2 text-center">
                                        No hay equipo extra disponible en el catalogo
                                    </p>
                                  )}  
                                </div> 
                            </div>
                        </div>

                        <div className="space-y-4 sm:space-y-5">
                            <div>
                                <label className={labelClass}>
                                    <UserCog className={iconClass}/> Operador
                                </label>
                                
                                <div className='relative'>
                                    <input
                                        type='text'
                                        value={formData.operador_nombre || "Automatico"}
                                        readOnly
                                        className={`${inputClass} pr-8 bg-gray-50 dark:bg-gray-800/30 text-gray-400`}
                                    />
                                    <Bot className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500 opacity-60"/>
                                </div>                                
                            </div>
                            
                            <div>
                                <label className={labelClass}>
                                    <Stethoscope className={iconClass}/> Médico de traslado
                                </label>

                                <select
                                    className={`${inputClass} cursor-pointer`}
                                    onChange={handleMedicoChange}
                                    value={formData.medico || ""}
                                >

                                    <option value="">
                                        Seleccionar Medico
                                    </option>
                                    {personal
                                        .filter((per) => per.roles?.find(r => r.id_rol === 2))
                                        .map((per, index) => (
                                            <option
                                                key={index}
                                                value={per.id_personal}
                                            >
                                                {per.nombre}
                                            </option>
                                        ))}
                                </select>
                            </div>
                            
                            <div>
                                <label className={labelClass}>
                                    <ClockAlert className={iconClass}/> Tiempo de respuesta
                                </label>

                                <div className="relative flex items-center w-full">
                                    <input
                                        type='number'
                                        placeholder='0'
                                        name='tiempo_respuesta'
                                        value={formData.tiempo_respuesta}
                                        onChange={handleChange}
                                        className={`${inputClass} pr-16 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                                    />
                                    <span className={`absolute right-3 text-[10px] font-bold uppercase tracking-wider pointer-events-none ${
                                        darkMode ? 'text-gray-500' : 'text-gray-400'
                                    }`}>
                                        minutos
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    <FileText className={iconClass}/> observaciones de asignación
                                </label>

                                <textarea
                                    rows="2"
                                    className={`${inputClass} resize-none`}
                                    placeholder="Notas operativas..."
                                    name='observacion_servicio'
                                    value={formData.observacion_servicio}
                                    onChange={handleChange}
                                />
                            </div>        
                        </div>
                        
                    </div>
                </div>

                {/*Pie de Pagina*/}
                <div className={`flex flex-col sm:flex-row justify-end gap-3 p-4 sm:p-6 border-t shrink-0 ${
                    darkMode 
                        ? 'border-white/10 bg-[#0f172a]' 
                        : 'border-gray-200 bg-gray-50'
                }`}>
                    <button
                        onClick={onClose}
                        className={`px-6 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                            darkMode
                                ? 'text-white hover:text-gray-300'
                                : 'text-gray-600 hover:text-gray-400'
                             
                        }`}
                    >
                        Cerrar
                    </button>  

                    <button 
                        onClick={handleGuardarServicio}
                        className={`px-6 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                            darkMode
                                ? 'text-white bg-blue-900 hover:bg-blue-800'
                                : 'text-white bg-slate-700 hover:bg-slate-500'
                        }`}
                    >
                        Autorizar traslado    
                    </button> 

                </div>

            </div>
        </div>
    );
};

export default ConfirmarServicioPriv;


