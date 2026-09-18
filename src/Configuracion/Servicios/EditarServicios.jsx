import React, {useState, useEffect} from "react";
import {DollarSign, FileText, X,Clipboard} from 'lucide-react';
import { actualizarServicio, getTiposServicios, registrarServicio } from "../../services/serviciosService";

const initialFormData = {
    id_tipo_servicio: '',
    nombre: '',
    descripcion: '',
    extras: '',
    costo_base: '',
    costo_km: '',
    costo_espera: '',
    horas_espera:'',
};

const EditarServicio = ({ isOpen, onClose, darkMode, servicioEditar, recargarEditar}) => {

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(false);
    const [tiposServicios, setTiposServicios] = useState([]);

    const [formData, setFormData] = useState(initialFormData);

    const CerraryLimpiar = () => {
        setFormData(initialFormData);
        setError(false);
        onClose();
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    };

    const guardarServicio = async () => {

        if (!formData.nombre || !formData.id_tipo_servicio) {
            alert('Completa todos los campos');
            return;
        }

        setCargando(true);

        try {

            const response = await actualizarServicio(servicioEditar.id_servicio_prestado, {
                id_tipo_servicio: formData.id_tipo_servicio,
                nombre: formData.nombre,
                descripcion: formData.descripcion,
                extras: formData.extras,
                costo_base: formData.costo_base,
                costo_km: formData.costo_km,
                costo_espera: formData.costo_espera,
                horas_espera: formData.horas_espera
            });

            if (response.success) {

                alert(response.message);

                onClose();
            }

        } catch (error) {
            console.error(error);

            alert(
                error.message || 'Error al registrar servicio'
            );

        } finally {

            setCargando(false);
            CerraryLimpiar();
        }
    };


    const cargarTiposServicios = async ()=> {

        try {

            const data = await getTiposServicios();
            
            setTiposServicios(data.tiposServ ?? []);
        } catch (error) {
            console.error('Error al cargar tipos de servicios:', error);
            setTiposServicios([]);
        }
    };

    useEffect(() => {

        if (servicioEditar) {

            setFormData({
                id_tipo_servicio: servicioEditar.id_tipo_servicio || '',
                nombre: servicioEditar.nombre || '',
                descripcion: servicioEditar.descripcion || '',
                extras: servicioEditar.extras || '',
                costo_base: servicioEditar.costo_base || '',
                costo_km: servicioEditar.costo_km || '',
                costo_espera: servicioEditar.costo_espera || '',
                horas_espera: servicioEditar.horas_espera || ''
            });
        }
    }, [servicioEditar]);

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
        cargarTiposServicios();
    }, []);

    if(!isOpen) return null;

    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className={`w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden
                ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>
                
                {/*Cabecera*/}
                <div className={`px-6 py-4 border-b flex justify-between items-center shrink-0 
                    ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                    
                    <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        Edición de servicios prestados
                    </h2>

                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-500/20 rounded-full cursor-pointer">
                            <X className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-900'}`}/>
                    </button>
                </div>

                {/*Cuerpo principal*/}
                <div className="flex-1 overflow-y-auto p-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                        {/*Columna izquierda*/}
                        <div className="space-y-6">
                            <div className= {`rounded-2xl border p-5 shadow-sm ${darkMode 
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'}`}
                            >
                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <FileText className="w-4 h-4 text-indigo-700"/> Datos principales
                                </h3>

                                <div className="grid grid-cols-1 gap-4">
                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Tipo servicio
                                        </label>
                                        <select
                                            name="id_tipo_servicio"
                                            value={formData.id_tipo_servicio}
                                            onChange={handleChange}
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        >
                                            <option value="" 
                                                className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                            >
                                                Selecciona el tipo de servicio
                                            </option>
                                            {tiposServicios.map((tipo, index) => (
                                                <option
                                                    key={tipo.id_tipo_servicio ?? index}
                                                    value={tipo.id_tipo_servicio}
                                                    className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                >
                                                    {tipo.nombre}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Nombre
                                        </label>
                                        <input 
                                            type="text"
                                            name="nombre"
                                            value={formData.nombre}
                                            onChange={handleChange}
                                            placeholder="Ej. Emergencia"
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        />
                                    </div>

                                </div>
                            </div>

                            <div className= {`rounded-2xl border p-5 shadow-sm ${darkMode 
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'}`}
                            >

                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 
                                    ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}
                                >
                                    <DollarSign className="w-5 h-5 text-amber-500"/> Costos
                                </h3>

                                <div className="space-y-4">

                                    <div className="grid grid-cols-2 gap-4">

                                        <div className="col-span-2">
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 
                                                ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                Costo base ($)
                                            </label>
                                            <input
                                                type="number"
                                                name="costo_base"
                                                value={formData.costo_base}
                                                onChange={handleChange}
                                                placeholder="0"
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                            />
                                        </div>

                                        <div className="col-span-2">
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 
                                                ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                Costo Km ($)
                                            </label>
                                            <input
                                                type="number"
                                                name="costo_km"
                                                value={formData.costo_km}
                                                onChange={handleChange}
                                                placeholder="0"
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 
                                                ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                Tiempo espera (min)
                                            </label>
                                            <input
                                                type="number"
                                                name="horas_espera"
                                                value={formData.horas_espera}
                                                onChange={handleChange}
                                                placeholder="0"
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 
                                                ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                Costo espera ($)
                                            </label>
                                            <input
                                                type="number"
                                                name="costo_espera"
                                                value={formData.costo_espera}
                                                onChange={handleChange}
                                                placeholder="0"
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                            />
                                        </div>
                                    </div>                                    
                                </div>
                            </div>
                        </div>

                        <div  className="space-y-8">

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'}`}>
                                
                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <Clipboard className="w-4 h-4 text-indigo-700"/> Información
                                </h3>

                                <div className="space-y-4">

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 
                                            ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Descripcion
                                        </label>
                                        <textarea
                                            rows={4}                                            
                                            name="descripcion"
                                            value={formData.descripcion}
                                            onChange={handleChange}
                                            placeholder="Ej. Servicio de respuesta inmediata...."
                                            className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        />
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 
                                            ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            ¿Que incluye?
                                        </label>
                                        <textarea
                                            rows={4}                                            
                                            name="extras"
                                            value={formData.extras}
                                            onChange={handleChange}
                                            placeholder="Ej. Estabilizacion primaria en el lugar...."
                                            className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        />
                                    </div>

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                                            
                <div className={`px-8 py-4 border-t flex justify-end gap-3 shrink-0 ${darkMode
                    ? 'bg-[#111827] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
                    
                    <button
                        onClick={onClose}
                        className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${darkMode
                            ? 'text-white hover:text-gray-500' 
                            : 'text-gray-800 hover:bg-gray-200'}`}
                    >
                        Cancelar
                    </button>

                    <button
                        onClick={guardarServicio}
                        className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  
                            ${cargando 
                                ? 'bg-slate-400 text-gray-200 cursor-not-allowed'
                                : darkMode
                                    ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                    : 'text-white bg-slate-700 hover:bg-slate-500'
                            }`}
                    >
                        {cargando ? 'Guardando...' : 'Guardar' }
                    </button>   
                </div>

            </div>
        </div>
    );
};

export default EditarServicio;