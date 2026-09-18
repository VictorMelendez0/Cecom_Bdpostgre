import React, {useState, useEffect} from "react";
import {X, User, Hospital, MapPinned, Map, FileText, ChartNoAxesColumn, Info} from 'lucide-react';
import { getTiposActivos } from "../../services/tiposactService";
import { actualizarActivo } from "../../services/activosService";


const initialFormData = {
    id_tipo_activo: '',
    nombre: '',
    marca: '',
    modelo: '',
    numero_serie: '',
    cantidad: 0,
    estatus: '',
    observaciones: '',
};

const estatus_ejemplos = [
    'Disponible',
    'En uso',
    'Mantenimiento',
    'Agotado'
];

const EditarActivo = ({ isOpen, onClose, darkMode, activoEditar, recargarEditar}) => {

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(false);
    const [tiposActivos, setTiposActivos] = useState([]);

    const [formData, setFormData] = useState(initialFormData);

    const CerrarYLimpiar = () => {
        setFormData(initialFormData);
        setError(false);
        onClose();
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const guardarActivo = async () =>{

        if (!formData.nombre || !formData.id_tipo_activo) {
            alert('Completa los campos nombre o tipo de activo');
            return;
        }

        setCargando(true);

        try {

            const response = await actualizarActivo(activoEditar.id_activo, {
                id_tipo_activo: formData.id_tipo_activo,
                nombre: formData.nombre,
                marca: formData.marca,
                modelo: formData.modelo,
                numero_serie: formData.numero_serie,
                cantidad: formData.cantidad,
                estatus: formData.estatus,
                observaciones: formData.observaciones
            });

            if (response.success) {

                alert(response.message);

                onClose();
            }

        } catch (error) {

            console.error(error);

            alert(
                error.message || 'Error al registrar activo'
            );

        } finally {
            setCargando(false);
            CerrarYLimpiar();
        }
    };

    const cargarTiposActivos = async () => {
        try {
            const data = await getTiposActivos();

            console.log("Tipos de activos:", data);

            setTiposActivos(data.tipo ?? []);
        } catch (error) {
            console.error('Error al cargar tipo de activos: ', error);
            setTiposActivos([]);
        }
    };

    useEffect(() => {

        if (activoEditar) {

            setFormData({
                id_tipo_activo: activoEditar.id_tipo_activo || '',
                clave: activoEditar.clave || '',
                nombre: activoEditar.nombre || '',
                marca: activoEditar.marca || '',
                modelo: activoEditar.modelo || '',
                numero_serie: activoEditar.numero_serie || '',
                cantidad: activoEditar.cantidad || '',
                estatus: activoEditar.estatus || '',
                observaciones: activoEditar.observaciones || ''
            });
        }
    }, [activoEditar]);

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
        cargarTiposActivos();
    }, []);

    const tipoActivoSeleccionado = tiposActivos.find(
        (tipo) => tipo.id_tipo_activo === Number(formData.id_tipo_activo)
    );

    const claveVistaPrevia = tipoActivoSeleccionado
        ? `${tipoActivoSeleccionado.prefijo}-${String(
            Number(tipoActivoSeleccionado.ultimo_numero) + 1
        ).padStart(3, "0")}`
        : "";


    
    if(!isOpen) return null;

    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className={`w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden
                ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>

                {/*Cabecera*/}
                <div className={`px-6 py-4 border-b flex justify-between items-center shrink-0 
                    ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>

                    <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        Edición de activos
                    </h2>

                    <button 
                        onClick={onClose} 
                        className="p-2 hover:bg-gray-500/20 rounded-full cursor-pointer">
                            <X className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-900'}`}/>
                    </button>                   
                </div>

                {/*Cuerpo Principal*/}
                <div className="flex-1 overflow-y-auto p-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                        {/*Columna izquierda*/}
                        <div className="space-y-6">
                            <div className={`rounded-2xl border p-5 shadow-sm 
                                ${darkMode 
                                    ? 'bg-gray-900 border-gray-700' 
                                    : 'bg-white border-gray-300'}`}
                            >
                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <FileText className="w-4 h-4 text-indigo-700" /> Datos principales
                                </h3>
                                <div className="grid grid-cols-1 gap-4">
                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Nombre
                                        </label>
                                        <input 
                                            type="text"
                                            name="nombre"
                                            value={formData.nombre}
                                            onChange={handleChange}
                                            placeholder="Ej. Paracetamol"
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        />
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Tipo activo
                                        </label>
                                        <select
                                            name="id_tipo_activo"
                                            value={formData.id_tipo_activo}
                                            onChange={handleChange}
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        >
                                            <option value="" 
                                                className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                            >
                                                Selecciona el tipo de activo
                                            </option>
                                            {tiposActivos.map((tipo) => (
                                                <option
                                                    key={tipo.id_tipo_activo}
                                                    value={tipo.id_tipo_activo}
                                                    className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                >
                                                    {tipo.nombre}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Clave
                                        </label>
                                        <input 
                                            type="text"
                                            value={formData.clave}
                                            readOnly
                                            placeholder="Automatica"
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        />
                                    </div>

                                </div>

                            </div>

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}>

                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 
                                    ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}
                                >
                                    <Info className="w-5 h-5 text-sky-700"/> Características
                                </h3>

                                <div className="space-y-4">
                                    
                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 
                                            ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Marca
                                        </label>
                                        <input
                                            type="text"
                                            name="marca"
                                            value={formData.marca || ""}
                                            onChange={handleChange}
                                            placeholder="Ej. Sony, Samsung, Etc."
                                            className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        />
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 
                                            ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Modelo
                                        </label>
                                        <input
                                            type="text"
                                            name="modelo"
                                            value={formData.modelo || ""}
                                            onChange={handleChange}
                                            placeholder="Ej. AB1234"
                                            className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        />
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 
                                            ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Numero de serie
                                        </label>
                                        <input
                                            type="text"
                                            name="numero_serie"
                                            value={formData.numero_serie || ""}
                                            onChange={handleChange}
                                            placeholder="Ej. 1234567"
                                            className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        />
                                    </div>

                                </div>

                            </div>

                        </div>

                        {/*Columna Derecha*/}
                        <div className="space-y-6">

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}>

                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 
                                    ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    
                                    <ChartNoAxesColumn className="w-4 h-4 text-cyan-700"/> Detalles                                        
                                </h3>

                                <div className="grid grid-cols-1 gap-4">

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1
                                            ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Cantidad (unidadess)
                                        </label>
                                        <input
                                            type="text"
                                            name="cantidad"
                                            value={formData.cantidad || ""}
                                            onChange={handleChange}
                                            placeholder="20"
                                            className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        />
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Estatus de activo
                                        </label>
                                        <select
                                            name="estatus"
                                            value={formData.estatus}
                                            onChange={handleChange}
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        >
                                            <option value="" 
                                                className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                            >
                                                Selecciona el estatus del activo
                                            </option>
                                            {estatus_ejemplos.map((estatus, index) => (
                                                <option
                                                    key={index}
                                                    value={estatus}
                                                    className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                >
                                                    {estatus}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1
                                            ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Observaciones
                                        </label>
                                        <input
                                            type="text"
                                            name="observaciones"
                                            value={formData.observaciones}
                                            onChange={handleChange}
                                            placeholder="Ej. Caducidad, lote, etc."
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
                        onClick={guardarActivo}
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

export default EditarActivo;