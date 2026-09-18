import React, { useState, useMemo } from "react";
import { registrarSolicitante } from "../../services/imssServices";

const initialFormData = {
    nombre: '',
    contacto: ''
};

const AgregarSolicitante = ({ isOpen, onClose, darkMode, cargarSol }) => {

    const [formData, setFormData] = useState(initialFormData);
    const [guardando, setGuardando] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    };

    const Limpiar = () => {
        setFormData(initialFormData);
        onClose();
    };


    const guardarSolicitante = async () => {

        if (guardando) return;

        try{
            setGuardando(true);

            const response = await registrarSolicitante({
                nombre: formData.nombre,
                contacto: formData.contacto
            });

            if (response.success) {
                alert(response.message);
            }

        } catch (error) {
            console.error(error);

            alert(
                error.message || 'Error al registrar solicitante'
            );

        } finally {
            setGuardando(false);
            Limpiar();
            cargarSol();
        }
    };  

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60">
        <div
            className={`relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 ${
            darkMode
                ? "bg-[#111827] border border-gray-800"
                : "bg-white border border-gray-100"
            }`}
        >
            {/* Cabecera */}
            <div
            className={`p-4 md:px-6 md:py-4 border-b flex justify-between items-center ${
                darkMode ? "border-gray-800" : "border-gray-100"
            }`}
            >
            <h2
                className={`text-base md:text-lg   font-bold ${darkMode ? "text-white" : "text-gray-800"}`}
            >
                Nuevo Solicitante
            </h2>
            <button
                onClick={Limpiar}
                className={`p-1.5 rounded-lg transition-colors ${
                darkMode
                    ? "hover:bg-gray-800 text-gray-400"
                    : "hover:bg-gray-100 text-gray-500"
                }`}
            >
                <svg
                className="w-5 h-5 md:w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                />
                </svg>
            </button>
            </div>

            {/* Formulario Interno */}
            <div className="p-4 md:p-6 space-y-3 md:space-y-4">
            <div className="flex flex-col gap-3 md:gap-4">
                {/*Input Nombre*/}
                <div className="flex flex-col gap-1">
                <label
                    className={`block text-[10px] md:text-xs font-bold uppercase tracking-wider mb-1 ${darkMode ? "text-gray-500" : "text-gray-400"}`}
                >
                    Nombre del Solicitante
                </label>
                <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    className={`p-2 rounded-xl border ${
                    darkMode
                        ? "bg-gray-800 border-gray-700 text-white"
                        : "bg-gray-50"
                    }`}
                    placeholder="Nombre completo..."
                />
                </div>
                {/*Input Telefono*/}
                <div className="flex flex-col gap-1">
                <label
                    className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${darkMode ? "text-gray-500" : "text-gray-400"}`}
                >
                    Teléfono / Contacto
                </label>
                <input
                    type="text"
                    name="contacto"
                    value={formData.contacto}
                    onChange={handleChange}
                    className={`p-2 rounded-xl border ${
                    darkMode
                        ? "bg-gray-800 border-gray-700 text-white"
                        : "bg-gray-50"
                    }`}
                    placeholder="771..."
                />
                </div>
                {/*Botones*/}
                <div className={`px-4 py-4 sm:px-6 border-t flex flex-col sm:flex-row justify-end gap-3 shrink-0 ${darkMode
                                ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100'}`}>
                <button
                    onClick={Limpiar}
                    className={`w-full sm:w-auto px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${darkMode
                        ? 'text-white hover:text-gray-500' 
                        : 'text-gray-800 hover:bg-gray-200'}`}
                >
                    Cancelar    
                </button>
                <button
                    onClick={guardarSolicitante}
                    className={`w-full sm:w-auto px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  
                            ${guardando 
                                ? 'bg-slate-400 text-gray-200 cursor-not-allowed'
                                : darkMode
                                    ? 'text-white bg-blue-900 hover:bg-blue-800' 
                                    : 'text-white bg-slate-700 hover:bg-slate-500'
                            }`}
                >
                    {guardando ? 'Guardando...' : 'Guardar'}
                </button>
                </div>
            </div>
            </div>
        </div>
        </div>
    );
};

export default AgregarSolicitante;
