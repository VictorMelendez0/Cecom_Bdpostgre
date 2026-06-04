import React, { useState, useEffect} from "react";
import {X, User, Ambulance, Clipboard, FileSearchCorner, ShieldHalf, Camera, Upload } from "lucide-react";


const EditarUnidad = ({ isOpen, onClose, darkMode, unidadEditar, recargarUnidad }) => {
    

    const [fotos, setFotos] = useState({
        frente: {
            file: null,
            preview: null,
            url: null
        },

        trasera: {
            file: null,
            preview: null,
            url: null
        },

        lateralDerecho: {
            file: null,
            preview: null,
            url: null
        },

        lateralIzquierdo: {
            file: null,
            preview: null,
            url: null
        }
    });

    const API_URL = `http://${window.location.hostname}:3001`

    const [formData, setFormData] = useState({
        clave_unidad: '',
        placa: '',
        tipo_unidad: '',
        marca: '',
        modelo: '',
        numero_serie: '',
        verificacion: '',
        tarjeta_circulacion: '',
        observaciones: '',
        aseguradora: '',
        poliza: '', 
        vigencia_poliza: '',
        numero_aseguradora: '' 
    });

    const UploadImagen = (e, tipo) => {

        const file = e.target.files[0];

        if (!file) return;

        const preview = URL.createObjectURL(file);

        setFotos(prev => ({
            ...prev,

            [tipo]: {
                file,
                preview,
                url: null
            }
        }));
    };

    const EliminarImagen = (tipo) => {
        
        setFotos(prev => ({
            ...prev,

            [tipo]: {
                file: null,
                preview: null,
                url: null
            }
        }));
    };

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const guardarUnidad = async () => {

        try {

            console.log(unidadEditar);


            const form = new FormData();

            Object.keys(formData).forEach(key => {
                const value = formData[key];

                if (value !== "" && value !== null && value !== undefined){
                    form.append(key, value);
                }
            });

            form.append(
                'update_by_id',
                localStorage.getItem('user_id')
            );

            form.append(
                'update_by_nombre',
                localStorage.getItem('user_name')
            );

            if (fotos.frente.file) {
                form.append('frente', fotos.frente.file);
            }

            if (fotos.trasera.file) {
                form.append('trasera', fotos.trasera.file);
            }

            if (fotos.lateralDerecho.file) {
                form.append('lateralDerecho', fotos.lateralDerecho.file);
            }

            if (fotos.lateralIzquierdo.file) {
                form.append('lateralIzquierdo', fotos.lateralIzquierdo.file);
            }

            const response = await fetch(
                `/api/unidades/${unidadEditar.id_unidad}`,
                {
                    method: 'PUT',
                    body: form
                }
            );

            const data = await response.json();

            if (data.success) {

                await recargarUnidad();

                alert('Unidad registrada');

                onClose();

            } else {

                alert(data.message);
            }

        } catch (error) {

            console.error(error);

            alert('Error guardando unidad')
        }
    };

    useEffect(() => {

        if (unidadEditar) {

            setFormData({
                clave_unidad: unidadEditar.clave_unidad || '',
                placa: unidadEditar.placa || '',
                tipo_unidad: unidadEditar.tipo_unidad || '',
                marca: unidadEditar.marca || '',
                modelo: unidadEditar.modelo || '',
                numero_serie: unidadEditar.numero_serie || '',
                verificacion: unidadEditar.verificacion || '',
                tarjeta_circulacion: unidadEditar.tarjeta_circulacion || '',
                observaciones: unidadEditar.observaciones || '',
                aseguradora: unidadEditar.aseguradora || '',
                poliza: unidadEditar.poliza || '',
                vigencia_poliza: unidadEditar.vigencia_poliza
                    ? unidadEditar.vigencia_poliza.split('T')[0]
                    : '',
                numero_aseguradora: unidadEditar.numero_aseguradora || ''
            });

            setFotos({
                frente: {
                    file: null,
                    preview: unidadEditar.foto_frente
                        ? `${API_URL}/${unidadEditar.foto_frente}`
                        : null
                },

                trasera: {
                    file: null,
                    preview: unidadEditar.foto_trasera
                        ? `${API_URL}/${unidadEditar.foto_trasera}`
                        : null
                },

                lateralDerecho: {
                    file: null,
                    preview: unidadEditar.foto_derecha
                        ? `${API_URL}/${unidadEditar.foto_derecha}`
                        : null
                },

                lateralIzquierdo: {
                    file: null,
                    preview: unidadEditar.foto_izquierda
                        ? `${API_URL}/${unidadEditar.foto_izquierda}`
                        : null
                }
            });
        }

    }, [unidadEditar]);

    if(!isOpen) return null;

    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className={`w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden
                ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>
                    
                {/* Top-Bar*/}
                <div className={`px-8 py-4 border-b flex justify-between items-center shrink-0 
                    ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                        <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                            Editar Unidad
                        </h2>
                        <button onClick={onClose} className="p-2 hover:bg-gray-500/20 rounded-full cursor-pointer">
                            <X className="w-5 h-5 text-gray-400" />
                        </button>
                </div>

                {/* Cuerpo Principal*/}
                <div className="flex-1 overflow-y-auto p-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                        {/* Columna Izquierda */}
                        <div className="space-y-6">

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}> 

                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <Ambulance className="w-4 h-4 text-red-400" /> Identidficación
                                </h3>
                                
                                <div className="space-y-4">

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Clave</label>
                                            <input 
                                                type="text" 
                                                name="clave_unidad"
                                                value={formData.clave_unidad}
                                                onChange={handleChange}
                                                placeholder="Ej. TM10" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Placa</label>
                                            <input 
                                                type="text" 
                                                name="placa"
                                                value={formData.placa}
                                                onChange={handleChange}
                                                placeholder="Ej. AAA-000-A" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Tipo de Unidad</label>
                                            <input 
                                                type="text" 
                                                name="tipo_unidad"
                                                value={formData.tipo_unidad}
                                                onChange={handleChange}
                                                placeholder="Ej. AMBULANCIA, RESPUESTA_RAPIDA, ETC." 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Marca</label>
                                            <input 
                                                type="text" 
                                                name="marca"
                                                value={formData.marca}
                                                onChange={handleChange}
                                                placeholder="Ej. FORD, TOYOTA, ETC." 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Modelo</label>
                                            <input 
                                                type="text" 
                                                name="modelo"
                                                value={formData.modelo}
                                                onChange={handleChange}
                                                placeholder="Ej. Transit, E-350" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No. Serie (VIN)</label>
                                            <input 
                                                type="text" 
                                                name="numero_serie"
                                                value={formData.numero_serie}
                                                onChange={handleChange}
                                                placeholder="Ej. 4S3BMHB68B..." 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}>

                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <Clipboard className="w-4 h-4 text-taupe-400"/> Documentos
                                </h3>

                                <div className="space-y-4">

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Verificación</label>
                                            <input 
                                                type="text"
                                                name="verificacion"
                                                value={formData.verificacion}
                                                onChange={handleChange}
                                                placeholder="Ej. VERIFICADO, NO" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Tarjeta de Circulación</label>
                                            <input 
                                                type="text" 
                                                name="tarjeta_circulacion"
                                                value={formData.tarjeta_circulacion}
                                                onChange={handleChange}
                                                placeholder="Ej. 154231" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}>
                                
                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <FileSearchCorner className="w-4 h-4 text-blue-500"/> Observaciones
                                </h3>

                                <div className="space-y-4">

                                    <div className="grid gap-4">
                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Notas</label>
                                            <textarea 
                                                type="text" 
                                                name="observaciones"
                                                value={formData.observaciones}
                                                onChange={handleChange}
                                                placeholder="Ej. Odometro, detalles, etc." 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>

                        {/* Columna Derecha */}
                        <div className="space-y-8">

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}>
                                
                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <ShieldHalf className="w-4 h-4 text-blue-500"/> Seguro
                                </h3>

                                <div className="space-y-4">

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Aseguradora</label>
                                            <input 
                                                type="text" 
                                                name="aseguradora"
                                                value={formData.aseguradora}
                                                onChange={handleChange}
                                                placeholder="Ej. INBURSA." 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Póliza</label>
                                            <input 
                                                type="text" 
                                                name="poliza"
                                                value={formData.poliza}
                                                onChange={handleChange}
                                                placeholder="Ej. 451254-ASDE" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Vigencia Póliza</label>
                                            <input 
                                                type="date" 
                                                name="vigencia_poliza"
                                                value={formData.vigencia_poliza}
                                                onChange={handleChange}
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Tel. Asegradora</label>
                                            <input 
                                                type="text" 
                                                name="numero_aseguradora"
                                                value={formData.numero_aseguradora}
                                                onChange={handleChange}
                                                placeholder="Ej. 555-127-4578" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}>
                                
                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <Camera className="w-4 h-4 text-violet-700"/> Fotografias
                                </h3>

                                <div className="space-y-4">

                                    <div className="grid grid-cols-2 gap-4">

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Frente</label>

                                            <label className={`mt-1 flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer transition overflow-hidden ${
                                                darkMode ? 'border-gray-700 bg-gray-900 hover:bg-gray-800' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                                            }`}>{
                                                    fotos.frente.preview ? (
                                                        
                                                        <div className="relative w-full h-full">

                                                            <img src={fotos.frente.preview} alt="Frente" className="w-full h-full object-cover" />

                                                            <button 
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    EliminarImagen("frente")
                                                                }}
                                                                className="absolute top-2 right-2 bg-black/70 hover:bg-gray-500 text-white rounded-full p-1 transition"
                                                            >
                                                                <X className="w-4 h-4"/>
                                                            </button>
                                                        </div>


                                                    ) : (
                                                        <div className="flex flex-col items-center justify-center text-center p-2">
                                                            <Upload className="w-6 h-6 mb-2 text-gray-400"/>

                                                            <p className={`text-xs font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                                                                Subir fotografia
                                                            </p>

                                                            <p className={`text-[10px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                                PNG, JPG o JPEG
                                                            </p>
                                                        </div>
                                                    )
                                                }

                                                <input type="file" accept="image/*" className="hidden" onChange={(e) => UploadImagen(e, "frente")}/>

                                            </label>
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Trasera</label>

                                            <label className={`mt-1 flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer transition overflow-hidden ${
                                                darkMode ? 'border-gray-700 bg-gray-900 hover:bg-gray-800' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                                            }`}>{
                                                    fotos.trasera.preview ? (
                                                        
                                                        <div className="relative w-full h-full">

                                                            <img src={fotos.trasera.preview} alt="Trasero" className="w-full h-full object-cover" />

                                                            <button 
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    EliminarImagen("trasera")
                                                                }}
                                                                className="absolute top-2 right-2 bg-black/70 hover:bg-gray-500 text-white rounded-full p-1 transition"
                                                            >
                                                                <X className="w-4 h-4"/>
                                                            </button>
                                                        </div>


                                                    ) : (
                                                        <div className="flex flex-col items-center justify-center text-center p-2">
                                                            <Upload className="w-6 h-6 mb-2 text-gray-400"/>

                                                            <p className={`text-xs font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                                                                Subir fotografia
                                                            </p>

                                                            <p className={`text-[10px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                                PNG, JPG o JPEG
                                                            </p>
                                                        </div>
                                                    )
                                                }

                                                <input type="file" accept="image/*" className="hidden" onChange={(e) => UploadImagen(e, "trasera")}/>

                                            </label>
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Lateral Derecho</label>

                                            <label className={`mt-1 flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer transition overflow-hidden ${
                                                darkMode ? 'border-gray-700 bg-gray-900 hover:bg-gray-800' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                                            }`}>{
                                                    fotos.lateralDerecho.preview ? (

                                                        <div className="relative w-full h-full">

                                                            <img src={fotos.lateralDerecho.preview} alt="lateralDerecho" className="w-full h-full object-cover" />

                                                            <button 
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    EliminarImagen("lateralDerecho")
                                                                }}
                                                                className="absolute top-2 right-2 bg-black/70 hover:bg-gray-500 text-white rounded-full p-1 transition"
                                                            >
                                                                <X className="w-4 h-4"/>
                                                            </button>
                                                        </div>

                                                    ) : (
                                                        <div className="flex flex-col items-center justify-center text-center p-2">
                                                            <Upload className="w-6 h-6 mb-2 text-gray-400"/>

                                                            <p className={`text-xs font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                                                                Subir fotografia
                                                            </p>

                                                            <p className={`text-[10px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                                PNG, JPG o JPEG
                                                            </p>
                                                        </div>
                                                    )
                                                }

                                                <input type="file" accept="image/*" className="hidden" onChange={(e) => UploadImagen(e, "lateralDerecho")}/>

                                            </label>
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Lateral Izquierdo</label>

                                            <label className={`mt-1 flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer transition overflow-hidden ${
                                                darkMode ? 'border-gray-700 bg-gray-900 hover:bg-gray-800' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                                            }`}>{
                                                    fotos.lateralIzquierdo.preview ? (

                                                        <div className="relative w-full h-full">

                                                            <img src={fotos.lateralIzquierdo.preview} alt="lateralIzquierdo" className="w-full h-full object-cover" />

                                                            <button 
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    EliminarImagen("lateralIzquierdo")
                                                                }}
                                                                className="absolute top-2 right-2 bg-black/70 hover:bg-gray-500 text-white rounded-full p-1 transition"
                                                            >
                                                                <X className="w-4 h-4"/>
                                                            </button>
                                                        </div>

                                                    ) : (
                                                        <div className="flex flex-col items-center justify-center text-center p-2">
                                                            <Upload className="w-6 h-6 mb-2 text-gray-400"/>

                                                            <p className={`text-xs font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                                                                Subir fotografia
                                                            </p>

                                                            <p className={`text-[10px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                                PNG, JPG o JPEG
                                                            </p>
                                                        </div>
                                                    )
                                                }

                                                <input type="file" accept="image/*" className="hidden" onChange={(e) => UploadImagen(e, "lateralIzquierdo")}/>

                                            </label>
                                        </div>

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
                        onClick={guardarUnidad}        
                        className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  ${darkMode
                            ? 'text-white bg-blue-900 hover:bg-blue-800' : 'text-white bg-slate-700 hover:bg-slate-500'}`}
                    >
                        Guardar
                    </button>
                </div>               

            </div>
        </div>

    );
};

export default EditarUnidad;