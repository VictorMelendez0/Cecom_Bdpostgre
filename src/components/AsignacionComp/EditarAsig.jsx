import React, { useState, useEffect } from "react";
import {X, FilePlusCorner, Ambulance, MapPin, 
    CalendarPlus, Gauge, CalendarCheck2, Boxes, RadioTower, Smartphone, 
    BriefcaseMedical, UserPlus, Stethoscope, ShieldPlus, 
    ToolCase, MessageCircleWarning, } from 'lucide-react';
import { getUnidadesServicio } from '../../services/dashboardService';
import { getUnidades } from '../../services/unidadesService';
import { getUbicaciones } from '../../services/ubicacionService';
import { getActivos } from '../../services/activosService';
import { obtenerPersonal } from '../../services/personalService';
import { actualizarAsignacion } from "../../services/asignacionService";

const initialFormData = {
    id_unidad: '',
    id_ubicacion: '',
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

const EditarAsignacion = ({ isOpen,  onClose, darkMode, asigEditar, recargarEditar}) => {

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(false);
    const [unidades, setUnidades] = useState([]);
    const [ubicacion, setUbicacion] = useState([]);
    const [equpos, setEquipos] = useState([]);
    const [rol, setRol] = useState([]);

    const [formData, setFormData] = useState(initialFormData);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    };

    const seleccionados = [
        String(formData.operador),
        String(formData.medico),
        String(formData.paramedico),
        String(formData.apoyo)
    ].filter(Boolean);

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

    const formatearFecha = (fecha) => {
        if (!fecha) return '';
        
        const fechaObj = new Date(fecha)

        console.log(fechaObj)

        if (isNaN(fechaObj.getTime())) return '';        

        const year = fechaObj.getFullYear();
        const month = String(fechaObj.getMonth() + 1).padStart(2, '0');
        const day = String(fechaObj.getDate()).padStart(2, '0');
        const hours = String(fechaObj.getHours()).padStart(2, '0');
        const minutes = String(fechaObj.getMinutes()).padStart(2, '0');

        return `${year}-${month}-${day}T${hours}:${minutes}`;
       
    };


    const GuardarAsignacion = async () => {
        if (cargando) return;

        try {
            setCargando(true);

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

            const response = await actualizarAsignacion (asigEditar.id_asignacion, {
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
            setCargando(false);
            recargarEditar();
            onClose();
        }
    };

    

    useEffect(() => {

        console.log('asigEditar:', asigEditar)
        

        if (!asigEditar) return;

            const operador = asigEditar.personal?.find(p => p.id_rol === 1);  
            const medico = asigEditar.personal?.find(p => p.id_rol === 2);
            const paramedico = asigEditar.personal?.find(p => p.id_rol === 3);
            const apoyo = asigEditar.personal?.find(p => p.id_rol === 4);

            const radio = asigEditar.equipos?.find(e => e.id_tipo_activo === 11);
            const celular = asigEditar.equipos?.find(e => e.id_tipo_activo === 10);
            const extra = asigEditar.equipos?.find(e => e.id_tipo_activo === 9 || e.id_tipo_activo === 8)

            setFormData({
                
                id_unidad: asigEditar.id_unidad ||'',
                id_ubicacion: asigEditar.id_ubicacion ||'',
                fecha_final: formatearFecha(asigEditar.fecha_final),
                km_inicial: asigEditar.km_inicial ||'',
                observaciones: asigEditar.observaciones || '',

                radio: String(radio?.id_activo ?? ''),
                celular: String(celular?.id_activo ?? ''),
                extra: String(extra?.id_activo ?? ''),

                operador: String(operador?.id_personal ?? ''),
                medico: String(medico?.id_personal ?? ''),
                paramedico: String(paramedico?.id_personal ?? ''),
                apoyo: String(apoyo?.id_personal ?? '')
            });
    }, [asigEditar])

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

    useEffect(() => {
        const cargarTodo = async () => {
            setCargando(true);
            try{
                await Promise.all([
                    cargarUnidades(),
                    cargarUbicaciones(),
                    cargarActivos(),
                    cargarPersonal()
                ]);
            } catch (error) {
                console.error('Error al cargar datos:', error);
            } finally {
                setCargando(false);
            }
        }      
        cargarTodo();
    }, []);



    if(!isOpen) return null;

    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className={`w-full max-w-full sm:max-w-6xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden
                ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>
            
                {/*Cabecera*/}
                <div className={`px-6 py-4 border-b flex flex-row justify-between items-center gap-3 shrink-0 
                    ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>

                    <h2 className={`text-base sm:text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        Edición de asignacion {asigEditar.clave_unidad}
                    </h2>

                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-500/20 rounded-full cursor-pointer">
                            <X className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-900'}`}/>
                    </button>
                
                </div>

                {/*Cuerpo principal*/}

                <div className="flex-1 overflow-y-auto min-h-0 p-4 sm:p-6 space-y-4">

                    <div  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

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
                                        {unidades.map((unidad, index) => (
                                            <option
                                                key={unidad.id_unidad ?? index}
                                                value={unidad.id_unidad}
                                                className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                            >
                                                {unidad.clave_unidad}
                                            </option>
                                        ))}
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
                                        {ubicacion.map((ubi, index) => (
                                            <option
                                                key={ubi.id_ubicacion ?? index}
                                                value={ubi.id_ubicacion}
                                                className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}   
                                            >
                                                {ubi.nombre}
                                            </option>

                                        ))}
                                    </select>
                                </div>

                                <div className="col-span-2">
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
                                            .map((activo, indez) => (
                                            <option
                                                key={activo.id_activo ?? index}
                                                value={activo.id_activo}
                                                className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                            >
                                                {activo.nombre}
                                            </option>
                                        ))}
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
                                            .map((activo, indez) => (
                                            <option
                                                key={activo.id_activo ?? index}
                                                value={activo.id_activo}
                                                className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                            >
                                                {activo.nombre}
                                            </option>
                                        ))}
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
                                            .map((activo, indez) => (
                                            <option
                                                key={activo.id_activo ?? index}
                                                value={activo.id_activo}
                                                className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                            >
                                                {activo.nombre}
                                            </option>
                                        ))}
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
                                            .map((persona, indez) => (
                                            <option
                                                key={persona.id_personal ?? index}
                                                value={persona.id_personal}
                                                className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                            >
                                                {persona.nombre}
                                            </option>
                                        ))}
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
                                            .map((persona, indez) => (
                                            <option
                                                key={persona.id_personal ?? index}
                                                value={persona.id_personal}
                                                className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                            >
                                                {persona.nombre}
                                            </option>
                                        ))}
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
                                            .map((persona, indez) => (
                                            <option
                                                key={persona.id_personal ?? index}
                                                value={persona.id_personal}
                                                className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                            >
                                                {persona.nombre}
                                            </option>
                                        ))}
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
                                            .map((persona, indez) => (
                                            <option
                                                key={persona.id_personal ?? index}
                                                value={persona.id_personal}
                                                className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                            >
                                                {persona.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                            </div>
                        </div>                                                

                    </div>
                </div>

                <div className={`px-4 py-4 sm:px-6 border-t flex flex-col sm:flex-row justify-end gap-3 shrink-0 ${darkMode
                    ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100'}`}>
                    
                    <button
                        onClick={onClose}
                        className={`w-full sm:w-auto px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${darkMode
                            ? 'text-white hover:text-gray-500' 
                            : 'text-gray-800 hover:bg-gray-200'}`}
                    >
                        Cancelar    
                    </button>  

                    <button
                        onClick={GuardarAsignacion}
                        className={`w-full sm:w-auto px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  
                            ${cargando 
                                ? 'bg-slate-400 text-gray-200 cursor-not-allowed'
                                : darkMode
                                    ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                    : 'text-white bg-slate-700 hover:bg-slate-500'
                            }`}
                    >
                        {cargando ? 'Guardando...' : 'Guardar cambios'}
                    </button>

                </div>


            </div>

        </div>

    );
};

export default EditarAsignacion;