import React, {useState, useEffect} from "react";
import {X, User, Hospital, MapPinned} from 'lucide-react';
import { actualizarHospital, registrarHosp } from "../../services/hospitalesService";


const initialFormData = {
    nombre: '',
    clave: '',
    sector: '',
    estado: '',
    municipio: '',
    colonia: '',
    calle: '',
    telefono: '', 
};

const EditarHospital = ({ isOpen, onClose, darkMode, hospitalEditar, recargarEditar}) => {

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(false);
    const [estados, setEstados] = useState([]);
    const [municipios, setMunicipios] = useState([]);
    const [colonias, setColonias] = useState([]);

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

    const obtenerEstados = async () => {
        try {
            const response = await fetch('/api/estados');
            const data = await response.json();
            setEstados(data); 
        } catch (error) {
            console.error('Error al obtener estado', error);
        }
    };

    useEffect(() => {
        obtenerEstados();
    }, []);

    const handleEstadoChange = async (e) => {
        const estadoId = e.target.value;
            setFormData(prev => ({
                ...prev,
                estado: estadoId,
                municipio: '',
                colonia: ''
        }));
        setMunicipios([]);
        setColonias([]);

        if (!estadoId) return;

        try {
            const response = await fetch(`/api/municipios/${estadoId}`);
            const data = await response.json();
            setMunicipios(data);
        } catch (error) {
            console.error('Error al obtener municipios', error);
        }
    };

    const handleMunicipioChange = async (e) => {
        const municipioId = e.target.value;
        setFormData(prev => ({
            ...prev,
            municipio: municipioId,
            colonia: ''
        }));
        setColonias([]);

        if (!municipioId) return;

        try {
            const response = await fetch(`/api/colonias/${municipioId}`);
            const data = await response.json();
            setColonias(data);
        } catch (error) {
            console.error('Error al obtener colonias por municipio', error)
        }
    };

    const GuardarHospital = async () => {

        if (!formData.clave || !formData.nombre || !formData.sector 
            || !formData.estado || !formData.municipio || !formData.colonia || !formData.calle){
            alert('Completa todos loc campos.')
            return;
        }

        setCargando(true);

        try {

            const estadoSeleccionado = estados.find(e => Number(e.id) === Number(formData.estado))?.nombre || '';
            const municipioSeleccionado = municipios.find(m => Number(m.id) === Number(formData.municipio))?.nombre || '';
            const coloniaSeleccionadaObj = colonias.find(colonia => Number(colonia.id) === Number(formData.colonia));

            const coloniaSeleccionada = coloniaSeleccionadaObj?.colonia || '';
            const tipoColoniaSeleccionada = coloniaSeleccionadaObj?.tipo || '';


            const direccion = [
                formData.calle ? `Call. ${formData.calle}` : '',
                coloniaSeleccionada ? `Col. ${coloniaSeleccionada}${tipoColoniaSeleccionada ? ` (${tipoColoniaSeleccionada})` : '' }`
                : ''
            ].filter(Boolean).join(', ');


            const response = await actualizarHospital(hospitalEditar.id_hospital, {
                clave: formData.clave,
                nombre: formData.nombre,
                sector: formData.sector,
                direccion,
                municipio: municipioSeleccionado,
                estado: estadoSeleccionado,
                telefono: formData.telefono
            });

            if (response.success) {

                alert(response.message);

                CerrarYLimpiar();
            }

        } catch (error) {

            console.error(error);

            alert(
                error.message || 'Error al registrar hospital'
            );
        } finally {
            setCargando(false);
        }
    };


    useEffect(() =>{

        if (!hospitalEditar || estados.length === 0) return;

        const normalizar = (texto = '') =>
            texto.trim().toLowerCase();

        const cargarDatos = async () => {
            let calle = '';
            let colonia = '';
            let tipoColonia = '';

            if (hospitalEditar.direccion) {
                const partes = hospitalEditar.direccion.split(',');

                calle =
                    partes.find(p => p.includes('Call.'))
                        ?.replace('Call.', '')
                        .trim() || '';

                const coloniaTexto =
                    partes.find(p => p.includes('Col.'))
                        ?.replace('Col.', '')
                        .trim() || '';
                
                const match = coloniaTexto.match(/^(.*?)\s*\((.*?)\)$/);

                if (match) {
                    colonia = match[1].trim();
                    tipoColonia = match[2].trim();
                } else {
                    colonia = coloniaTexto;
                }
            }

            const estadoEncontrado = estados.find(
                e => normalizar(e.nombre) === normalizar(hospitalEditar.estado)
            );

            let estadoId = '';
            let municipioId = '';
            let coloniaId = '';

            if (estadoEncontrado) {
                estadoId = estadoEncontrado.id;

                const municipiosRes = await fetch(`/api/municipios/${estadoId}`);
                const municipiosData = await municipiosRes.json();

                setMunicipios(municipiosData);

                const municipioEncontrado = municipiosData.find(
                    m => normalizar(m.nombre) === normalizar(hospitalEditar.municipio)
                );

                if (municipioEncontrado) {
                    municipioId = municipioEncontrado.id;

                    const coloniasRes = await fetch(`/api/colonias/${municipioId}`);
                    const coloniasData = await coloniasRes.json();

                    setColonias(coloniasData);

                    const coloniaEncontrada = coloniasData.find(col =>{
                        const mismoNombre = normalizar(col.colonia) === normalizar(colonia);

                        const mismoTipo = 
                            tipoColonia
                                ? normalizar(col.tipo) === normalizar(tipoColonia)
                                : true;
                        
                        return mismoNombre && mismoTipo;
                    });

                    if (coloniaEncontrada) {
                        coloniaId = coloniaEncontrada.id; 
                    }
                }
            }

            setFormData({
                clave: hospitalEditar.clave || '',
                nombre: hospitalEditar.nombre || '',
                sector: hospitalEditar.sector || '',
                estado: estadoId,
                municipio: municipioId,
                colonia: coloniaId,
                calle,
                telefono: hospitalEditar.telefono || ''
            });
        };

        cargarDatos();

    }, [hospitalEditar, estados])

    
    if (!isOpen) return null;

    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className={`w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden
                ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>
                

                {/*Cabecera*/}
                <div className={`px-6 py-4 border-b flex justify-between items-center shrink-0 
                    ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                    <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        Edición de registro de hospital
                    </h2>

                    <button onClick={onClose} className="p-2 hover:bg-gray-500/20 rounded-full cursor-pointer">
                        <X className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-900'}`}/>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                        {/*Columna izquierda*/}
                        <div className="space-y-6">

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}>
                                
                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <Hospital className="w-4 h-4 text-red-500"/> Datos pricipales
                                </h3>

                                <div className="space-y-4">

                                    <div className="grid grid-cols-1 gap-4">
                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 
                                                ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    Nombre del hospital
                                            </label>
                                            <input
                                                type="text"
                                                name="nombre"
                                                value={formData.nombre || ""}
                                                onChange={handleChange}
                                                placeholder="Ej. Clinica Marfil"
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 
                                                ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    Clave del hospital
                                            </label>
                                            <input
                                                type="text"
                                                name="clave"
                                                value={formData.clave || ""}
                                                onChange={handleChange}
                                                placeholder="Ej. 45P-MARFIL"
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                            />
                                        </div>
                                        
                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 
                                                ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                    Sector salud de pertenencia
                                            </label>
                                            <input
                                                type="text"
                                                name="sector"
                                                value={formData.sector || ""}
                                                onChange={handleChange}
                                                placeholder="Ej. PRIVADO, IMSS, etc."
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 
                                                ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                   Telefono del hospital
                                            </label>
                                            <input
                                                type="text"
                                                name="telefono"
                                                value={formData.telefono || ""}
                                                onChange={handleChange}
                                                placeholder="Ej. 77-1234-5678"
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                            />
                                        </div>
                                    </div>                               
                                </div>
                            </div>
                        </div>
                        
                        <div className="space-y-6">

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}>
                                
                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 
                                    ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}
                                >
                                    <MapPinned className="w-5 h-5 text-teal-700"/> Direccion del hospital
                                </h3>

                                <div className="space-y-4">

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 
                                            ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                Estado
                                        </label>
                                        <select
                                            name="estado"
                                            value={formData.estado}
                                            onChange={handleEstadoChange}
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        >
                                            <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>Selecciones un estado</option> 
                                            {estados.map(estado => (
                                                <option 
                                                    key={estado.id}
                                                    value={estado.id}
                                                    className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                >
                                                    {estado.nombre}
                                                </option> 
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 
                                            ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                Municipio
                                        </label>
                                        <select
                                            name="municipio"
                                            value={formData.municipio} 
                                            onChange={handleMunicipioChange}
                                            disabled={!formData.estado}
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        >
                                            <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>Seleccione un municipio</option>
                                            {municipios.map(m => (
                                                <option 
                                                    key={m.id} 
                                                    value={m.id} 
                                                    className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}
                                                >
                                                    {m.nombre}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 
                                            ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}
                                        >
                                            Colonia / Asentamiento
                                        </label>
                                        <select
                                            name="colonia"
                                            value={formData.colonia}
                                            onChange={handleChange}
                                            disabled={!formData.municipio}
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
                                                ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}
                                        >
                                            <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>Seleccione una colonia</option>
                                            {colonias.map(col => (
                                                <option 
                                                    key={col.id} 
                                                    value={col.id} 
                                                    className={darkMode 
                                                        ? 'bg-[#111827]' 
                                                        : 'bg-white text-gray-900'}
                                                >
                                                    {col.colonia} {col.tipo ? `(${col.tipo})` : ''}
                                                </option>
                                            ))}
                                        </select>                                            
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 
                                            ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}
                                        >
                                            Calle y numero
                                        </label>
                                        <input 
                                            type="text" 
                                            name="calle"
                                            value={formData.calle}
                                            onChange={handleChange}
                                            placeholder="Ej. Av. Reforma #123"
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 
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
                        onClick={GuardarHospital}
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

export default EditarHospital;