import React, {useState, useEffect} from "react";
import {X, User} from 'lucide-react';
import { editarAseg, registrarAseg } from "../../services/aseguradoraService";



const initialFormData = {
    nombre: '',
    telefono: '',
    correo: '',
    contacto: '',

};


const EditarAseg = ({ isOpen, onClose, darkMode, aseguradoraEditar, recargarEditar }) => {

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(false);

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

    const guardarAseg = async () => {

        if (!formData.nombre || !formData.telefono || !formData.correo || !formData.contacto){
            alert('Completa todos los campos');
            return;
        }

        setCargando(true);

        try {
            

            const response = await editarAseg(aseguradoraEditar.id_aseguradora, {
                nombre: formData.nombre,
                telefono: formData.telefono,
                correo: formData.correo,
                contacto: formData.contacto
            });

            if (response.success) {

                alert(response.message);

                onClose();
            }

        } catch (error) {

            console.error(error);

            alert(
                error.message || 'Error al editar aseguradora'
            );
            
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        
        if (aseguradoraEditar) {

            setFormData({
                nombre: aseguradoraEditar.nombre || '',
                telefono: aseguradoraEditar.telefono || '',
                correo: aseguradoraEditar.correo || '',
                contacto: aseguradoraEditar.contacto || ''
            });
        }
    }, [aseguradoraEditar]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className={`w-full max-w-md max-h-[90vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden
                ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>

                
                {/*Cabecera*/}
                <div className={`px-6 py-4 border-b flex justify-between items-center shrink-0 
                    ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                    <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        Edición de aseguradora
                    </h2>

                    <button onClick={CerrarYLimpiar} className="p-2 hover:bg-gray-500/20 rounded-full cursor-pointer">
                        <X className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-900'}`}/>
                    </button>
                </div>

                {/* Cuerpo principal*/}
                <div className="flex-1 overflow-y-auto p-5">

                    {/* Columna izquierda */}
                    <div className={`rounded-2xl border p-5 shadow-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'}`}>
                        <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                            <User className="w-4 h-4 text-indigo-700" /> Datos Generales
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                    Nombre
                                </label>
                                <input
                                    type="text"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleChange}
                                    placeholder="Ej. GNP"
                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                />
                            </div>
                            <div>
                                <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                    Telefono
                                </label>
                                <input
                                    type="text"
                                    name="telefono"
                                    value={formData.telefono}
                                    onChange={handleChange}
                                    placeholder="Ej. 77-1234-5678"
                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                />
                            </div>
                            <div>
                                <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                    Contacto
                                </label>
                                <input
                                    type="text"
                                    name="contacto"
                                    value={formData.contacto}
                                    onChange={handleChange}
                                    placeholder="Ej. Jaime Reyes"
                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                />
                            </div>
                            <div>
                                <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                    Correo
                                </label>
                                <input
                                    type="text"
                                    name="correo"
                                    value={formData.correo}
                                    onChange={handleChange}
                                    placeholder="Ej. Seguros@gnp.com"
                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                />
                            </div>
                        </div>
                    </div>
                </div>
                
                {/*Pie de Pagina*/}
                <div className={`px-8 py-4 border-t flex justify-end gap-3 shrink-0 
                    ${darkMode ? 'bg-[#111827] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
                >
                    <button
                        onClick={CerrarYLimpiar} 
                        className={`px-4 py-2 text-sm font-medium cursor-pointer 
                            ${darkMode 
                                ? 'text-gray-200 hover:text-gray-500' 
                                : 'text-gray-900 hover:text-gray-400'
                            }`}
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={guardarAseg}
                        disabled={cargando}
                        className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer 
                            ${cargando
                                ? 'bg-slate-400 text-gray-200 cursor-not-allowed'              
                                : darkMode 
                                    ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                    : 'text-white bg-slate-700 hover:bg-slate-500'
                            }`}
                    >
                        {cargando ? 'Guardando...' : 'Guardar'}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default EditarAseg;