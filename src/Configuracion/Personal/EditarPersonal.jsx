import React, { useState, useEffect } from "react";
import {X, User, Ambulance, Clipboard, 
        FileSearchCorner, ShieldHalf, Camera, Upload, 
        Car, ClipboardPlus, LayoutList, MapPin, 
        MapPinned} from "lucide-react";
import { actualizarPersonal, obtenerPersonalPorId } from "../../services/personalService";
import { replace } from "react-router-dom";
import { ObtenerRolesOp } from "../../services/rolSistemaService";

const ClavesAdmin = [
  "ACUARIO",  
  "ARES",
  "BETA",
  "LIBRA",
  "ADMINISTRATIVO",
  "MEDICO",
  "ENFERMERA",
  "OPERADOR",
  "RADIO-OPERADOR"
];


const estadoInicialFormulario = {
    nombre_completo: '',
    telefono: '',
    correo_personal: '',
    clave_operativa: '',
    contacto_emergencia: '',
    foto_perfil: {
        file: null,
        preview: null,
        url: null
    },
    roles_asociados: [],
    estado_residencia: '',
    municipio: '',
    codigo_postal: '',
    colonia: '',
    calle: '',
};

const EditarPersonal = ({ isOpen, onClose, darkMode, personaEditar, recargarPersonal}) => {

    const handleCheckboxChange = (e) => {
        const idRol = Number (e.target.value);
        const checked = e.target.checked;

        setFormData(prev => {

            const rolesActuales = Array.isArray(prev.roles_asociados)
                ? prev.roles_asociados
                : [];

            return {
            ... prev,
            roles_asociados: checked
                ? [...rolesActuales, idRol]
                : rolesActuales.filter(id => id !== idRol)
            };
        });
    };

    const [estados, setEstados] = useState([]);
    const [municipios, setMunicipios] = useState([]);
    const [colonias, setColonias] = useState([]);
    const [cargandoCP, setCargandoCP] = useState([]);
    const [rolesOp, setRolesOp] = useState([]);

    const API_URL = `http://${window.location.hostname}:3001`
    

    const [formData, setFormData] = useState(estadoInicialFormulario);


    const UploadImagen = (e, tipo) => {

        const file = e.target.files[0];

        if (!file) return;

        const preview = URL.createObjectURL(file);

        setFormData(prev => ({
            ...prev,

            foto_perfil: {
                file,
                preview,
                url: null
            }
        }));
    };

    const EliminarImagen = (tipo) => {
        
        setFormData(prev => ({
            ...prev,

            foto_perfil: {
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

    const obtenerNombreClave = (nombre) => {
        if (!nombre) return '';

        const primerNombre = nombre.trim().split(' ')[0];

        return primerNombre
            .toUpperCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^A-Z0-9-]/g, '');
    };   


    const actualizarRegistro = async () => {

        try {
            const form = new FormData();

            

            const estadoSeleccionado = estados.find(e => e.id === formData.estado_residencia)?.nombre || '';
            const municipioSeleccionado = municipios.find(m =>  m.id === formData.municipio)?.nombre || '';
            

            const direccionCompleta = [
                formData.calle
                    ? `Call. ${formData.calle}`
                    : '',

                formData.colonia
                    ? `Col. ${formData.colonia}`
                    : '',
                
                formData.municipio
                    ? `Mpio. ${municipioSeleccionado}`
                    : '',
                
                formData.estado_residencia
                    ? `Edo. ${estadoSeleccionado}`
                    : '',
                
                formData.codigo_postal
                    ? `C.P. ${formData.codigo_postal}`
                    : ''               
            ].filter(Boolean).join(', ');

            Object.entries(formData).forEach(([key, value]) =>{

                if (key === 'roles_asociados') return;
                if (key === 'foto_perfil') return;                

                if (
                    [
                        'estado_residencia',
                        'municipio',
                        'codigo_postal',
                        'colonia',
                        'calle',
                        'estadoNombre',
                        'municipioNombre'
                    ].includes(key)
                ) return;

                if (
                    value !== null &&
                    value !== undefined &&
                    value !== ''  
                ) {
                    form.append(key, value);
                }
            });

            
            form.append('roles_asociados', JSON.stringify(formData.roles_asociados));

            

            form.append('direccion', direccionCompleta);

            if (formData.foto_perfil?.file) {

                form.append(
                    'foto',
                    formData.foto_perfil.file
                );
            }

            console.log("Roles enviados:", formData.roles_asociados);
            const data = await actualizarPersonal(
                personaEditar.id_personal,
                form
            );

            if (data.success) {

                alert(data.message);
            }

        } catch (error) {

            console.error(error);

            alert('Error actualizando personal')
        }
    };

    const obtenerEstados = async () => {
        try {
            const response = await fetch('/api/estados');
            const data = await response.json();
            setEstados(data);
        } catch (error) {
            console.error('Error al obtener estados:', error);
        }
    };

    const cargarPersonal = async () => {
        
        if (!personaEditar?.id_personal) return;
        
        try {

            const response = await obtenerPersonalPorId(
                personaEditar.id_personal
            );

            if (!response.success) return;

            const personal = response.personal;

            let colonia= '';
            let municipioNombre = '';
            let estadoNombre = '';
            let cp = '';
            let calle = '';

            if (personal.direccion){
                
                const partes = personal.direccion.split(',');

                colonia = 
                    partes.find(p => p.includes('Col.'))
                        ?.replace('Col.', '')
                        .trim() || '';
                
                municipioNombre = 
                    partes.find(p => p.includes('Mpio.'))
                        ?.replace('Mpio.', '')
                        .trim() || '';
                
                estadoNombre =
                    partes.find(p => p.includes('Edo.'))
                        ?.replace('Edo.', '')
                        .trim() || '';

                cp = 
                    partes.find(p => p.includes('C.P.'))
                        ?.replace('C.P.', '')
                        .trim() || '';
                
                calle =
                    partes.find(p => p.includes('Call.'))
                        ?.replace('Call.', '')
                        .trim() || '';
            }

            const estadoEncontrado = estados.find(
                e => 
                    e.nombre.toLowerCase() === 
                    estadoNombre.toLowerCase()
            );

            let estadoId = '';
            let municipioId = '';

            if (estadoEncontrado) {

                estadoId = estadoEncontrado.id;

                const municipiosRes = await fetch(
                    `/api/municipios/${estadoId}`
                );

                const municipiosData =
                    await municipiosRes.json();
                
                setMunicipios(municipiosData);

                const municipioEncontrado =
                    municipiosData.find(
                        m =>
                            m.nombre.toLowerCase() ===
                            municipioNombre.toLowerCase()
                    );
                
                if (municipioEncontrado) {

                    municipioId = municipioEncontrado.id;

                    const coloniasRes = await fetch(
                     `/api/colonias/${cp}/${municipioId}`
                    );

                    const coloniasData = 
                        await coloniasRes.json();

                    setColonias(coloniasData)
                }
            }

            
            setFormData({

                nombre_completo: personal.nombre || '',
                telefono: personal.telefono || '',
                correo_personal: personal.correo || '',
                clave_operativa: personal.clave_operativa || '',
                contacto_emergencia: personal.contacto_emergencia || '',
                roles_asociados: personal.roles_asociados || '',
                estado_residencia: estadoId,
                municipio: municipioId,
                codigo_postal: cp,
                colonia: colonia,
                calle: calle, 

                foto_perfil: {
                    file: null,
                    preview: personal.foto
                        ? `${API_URL}/${personal.foto}`
                        : null
                }
            });

        } catch (error) {

            console.error(
                'Error cargando datos del personal: ',
                error
            );
        }
    };

    useEffect(() =>{

        obtenerEstados();
    }, []);

    useEffect(() =>{

        if (
            personaEditar?.id_personal &&
            estados.length > 0
        ) {
            cargarPersonal();
        }
    }, [personaEditar, estados])


    const handleEstadoChange = async (e) => {
        const estadoId = e.target.value;
            setFormData(prev => ({
                ...prev,
                estado_residencia: estadoId,
                municipio: '',
                codigo_postal: '',
                colonia: '',
                calle: ''
        }));
        setMunicipios([]);
        setColonias([]);

        if (!estadoId) return;

        try {
            const response = await fetch(`/api/municipios/${estadoId}`);
            const data = await response.json();
            setMunicipios(data);
        } catch (error) {
            console.error('Error al obtener municipios:', error);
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

        const { codigo_postal } = formData;
        if (codigo_postal && codigo_postal.length === 5) {
        try {
            const response = await fetch(`/api/colonias/${codigo_postal}/${municipioId}`);
            const data = await response.json();
            setColonias(data);
        } catch (error) {
            console.error('Error al obtener colonias por municipio:', error);
        }
        }
    };

    const handleCodigoPostal = async (e) => {
        const cp = e.target.value;
        setFormData(prev => ({
        ...prev,
        codigo_postal: cp,
        colonia: ''
        }));
        setColonias([]);

        if (cp.length !== 5) return;

        setCargandoCP(true);
        try {
        // 1. Obtener estado_id y municipio_id desde el CP
        const direccionRes = await fetch(`/api/direccion/${cp}`);
        if (!direccionRes.ok) {
            if (direccionRes.status === 404) alert('Código postal no encontrado');
            return;
        }
        const direccion = await direccionRes.json();

        // 2. Actualizar estado y municipio
        setFormData(prev => ({
            ...prev,
            estado_residencia: direccion.estado_id,
            municipio: direccion.municipio_id,
            codigo_postal: cp
        }));

        // 3. Cargar municipios del estado (para el select)
        const municipiosRes = await fetch(`/api/municipios/${direccion.estado_id}`);
        const municipiosData = await municipiosRes.json();
        setMunicipios(municipiosData);

        // 4. Cargar colonias filtradas por CP + municipio
        const coloniasRes = await fetch(`/api/colonias/${cp}/${direccion.municipio_id}`);
        const coloniasData = await coloniasRes.json();
        setColonias(coloniasData);
        } catch (error) {
        console.error('Error al consultar CP:', error);
        alert('Error al consultar el código postal');
        } finally {
        setCargandoCP(false);
        }
    };

    useEffect (() =>{
        const cargarRolesOp = async () =>{

            const data = await ObtenerRolesOp();

            if (data.success) {
                setRolesOp(data.roles_op);
            }
        };

        cargarRolesOp();
    }, []);


    if(!isOpen) return null;

    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className={`w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden
                ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>
                    
                {/* Top-Bar*/}
                <div className={`px-8 py-4 border-b flex justify-between items-center shrink-0 
                    ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                        <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                            Edición datos personal
                        </h2>
                        <button onClick={(e) =>{
                            onClose();

                        }} className="p-2 hover:bg-gray-500/20 rounded-full cursor-pointer">
                            <X className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-900'}`}/>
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
                                    <User className="w-4 h-4 text-indigo-700" /> Identidficación
                                </h3>
                                
                                <div className="space-y-4">

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="col-span-2">
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Nombre completo</label>
                                            <input 
                                                type="text" 
                                                name="nombre_completo"
                                                value={formData.nombre_completo || ''}
                                                onChange={handleChange}
                                                placeholder="Ej. Javier López Hernández" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Teléfono</label>
                                            <input 
                                                type="text" 
                                                name="telefono"
                                                value={formData.telefono || ''}
                                                onChange={handleChange}
                                                placeholder="Ej. 77-1234-5678" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Correo personal</label>
                                            <input 
                                                type="text" 
                                                name="correo_personal"
                                                value={formData.correo_personal ||''}
                                                onChange={handleChange}
                                                placeholder="Ej. javier_lop@gmail.com" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                Clave operativa
                                            </label>

                                            {formData.clave_operativa?.trim() !== '' ? (

                                                <div className="relative mt-1">
                                                    <input 
                                                        type="text"
                                                        name="clave_operativa"
                                                        value={formData.clave_operativa || ''}
                                                        onChange={handleChange}
                                                        className={`w-full p-1.5 pr-22 text-xs rounded-lg border bg-transparent outline-none
                                                            ${darkMode ? 'border-gray-700 text-white bg-gray-800/20' : 'border-gray-300 text-gray-700 bg-gray-50'}`}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setFormData(prev => ({ ...prev, clave_operativa: ''}))}
                                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-gray-500/20 hover:bg-gray-500/40 rounded-md transition-colors cursor-pointer text-gray-400"
                                                    >
                                                        Cambiar
                                                    </button>
                                                </div>
                                            ) : (

                                                <select
                                                    name="clave_operativa"
                                                    value={formData.clave_operativa || ''}
                                                    onChange={(e) => {
                                                        const claveSeleccionada = e.target.value;
                                                        if (!claveSeleccionada) {
                                                            setFormData(prev => ({ ...prev, clave_operativa: ""}));
                                                            return;
                                                        }

                                                        const nombreLimpio = obtenerNombreClave(formData.nombre_completo);

                                                        const nuevaClaveConNombre = nombreLimpio ? `${claveSeleccionada}-${nombreLimpio}` : claveSeleccionada;

                                                        setFormData(prev => ({
                                                            ...prev,
                                                            clave_operativa: nuevaClaveConNombre
                                                        }));
                                                    }}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-400 text-gray-600'}`}
                                                >
                                                    <option value="" e={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                                        Seleccionar Clave...
                                                    </option>   
                                                    {ClavesAdmin.map((clave, index) =>(
                                                        <option key={index} value={clave} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                                            {clave}
                                                        </option>
                                                    ))}
                                                </select>
                                            )}      
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Contacto de Emergencia</label>
                                            <input 
                                                type="text" 
                                                name="contacto_emergencia"
                                                value={formData.contacto_emergencia || ''}
                                                onChange={handleChange}
                                                placeholder="Ej. 77-1234-5678" 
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
                                    <LayoutList className="w-4 h-4 text-teal-700"/> Roles
                                </h3>

                                <div className="space-y-4">

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="col-span-2"> 
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                Roles Asociados
                                            </label>
                                            
                                            <div className={`mt-1 p-3 rounded-xl border grid grid-cols-2 gap-2 max-h-40 overflow-y-auto
                                                ${darkMode ? 'border-gray-700 bg-gray-900/50 text-white' : 'border-gray-400 bg-white text-gray-800'}`}
                                            >
                                                {rolesOp.map((rol) => {
                                                    
                                                    const idRol = Number(rol.id_rol)

                                                    const isChecked = formData.roles_asociados.includes(idRol);

                                                    return (
                                                        <label 
                                                            key={idRol} 
                                                            className={`flex items-center space-x-2 text-xs font-semibold p-1.5 rounded-lg cursor-pointer transition-colors
                                                                ${isChecked 
                                                                    ? (darkMode ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-50 text-blue-600') 
                                                                    : (darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100')
                                                                }`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                value={idRol}
                                                                checked={isChecked}
                                                                onChange={(e) =>{
                                                                    handleCheckboxChange(e);
                                                                    console.log("Id del checkbox clickeado:", idRol, rol.nombre);
                                                                }} 
                                                                className="rounded border-gray-400 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                                                            />
                                                            <span>{rol.nombre}</span>
                                                        </label>
                                                    );
                                                })}
                                            </div>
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
                                    <Camera className="w-4 h-4 text-violet-700"/> Fotografia
                                </h3>

                                <div className="space-y-4">

                                    <div className="grid gap-4">

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Foto de perfil</label>

                                            <label 
                                                className={`
                                                    mt-3 mx-auto flex items-center justify-center w-40 h-40
                                                    rounded-full border-2 border-dashed overflow-hidden
                                                    cursor-pointer transition-all duration-200
                                                    ${
                                                        darkMode ? 'border-gray-700 bg-gray-900 hover:bg-gray-800' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                                                    }                                               
                                            
                                                `}>{
                                                    formData.foto_perfil.preview ? (
                                                        
                                                        <div className="relative w-full h-full flex items-center justify-center">

                                                            <img src={formData.foto_perfil.preview} alt="Perfil" className="w-full h-full object-cover rounded-full" />

                                                            <button 
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    EliminarImagen();
                                                                }}
                                                                className="absolute top-4 right-6 w-7 h-7 bg-black/70 hover:bg-gray-500 border border-white/20 text-white shadow-lg rounded-full p-1 transition-all duration-200 hover:scale-110 cursor-pointer"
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

                                                <input type="file" accept="image/*" className="hidden" onChange={UploadImagen}/>

                                            </label>
                                        </div>                                 

                                    </div>
                                </div>
                            </div>

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}>

                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <MapPinned className="w-5 h-5 text-teal-700"/> Direccion de Residencia
                                </h3>

                                <div className="space-y-4">

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Estado
                                        </label>
                                        <select name="estado_residencia" value={formData.estado_residencia} onChange={handleEstadoChange}
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}>
                                            <option value="" disabled className={darkMode ? 'bg-[#111827] text-gray-200' : 'bg-white text-gray-900'}>Selecciones un estado</option> 
                                            {estados.map(estado => (
                                                <option key={estado.id} value={estado.id} className={darkMode ? 'bg-[#111827] text-gray-200' : 'bg-white text-gray-900'}>{estado.nombre}</option>
                                            ))}   
                                        </select>
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Municipio
                                        </label>
                                        <select name="municipio" value={formData.municipio} onChange={handleMunicipioChange}
                                            disabled={!formData.estado_residencia}
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}>
                                                <option value="" disabled className={darkMode ? 'bg-[#111827] text-gray-200' : 'bg-white text-gray-900'}>Seleccione un municipio</option>
                                                {municipios.map(m => (
                                                    <option key={m.id} value={m.id} className={darkMode ? 'bg-[#111827] text-gray-200' : 'bg-white text-gray-900'}>{m.nombre}</option>
                                                ))}
                                            </select>
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Código Postal
                                        </label>
                                        <input type="text" name="codigo_postal" value={formData.codigo_postal} onChange={handleCodigoPostal}
                                            maxLength="5" placeholder="Ej. 67173" disabled={!formData.municipio}
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} />
                                        {cargandoCP && <span className="text-xs text-gray-400">Buscando...</span>}
                                    </div>

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Colonia / Asentamiento
                                        </label>
                                        <select name="colonia" value={formData.colonia} onChange={handleChange}
                                            disabled={colonias.length === 0}
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}>
                                            <option value="" disabled className={darkMode ? 'bg-[#111827] text-gray-200' : 'bg-white text-gray-900'}>{colonias.length === 0 ? 'Primero ingrese un CP' : 'Seleccione una colonia'}</option>
                                            {colonias.map(col => (
                                                <option key={col.id} value={col.colonia} className={darkMode ? 'bg-[#111827] text-gray-200' : 'bg-white text-gray-900'}>{col.colonia} {col.tipo ? `(${col.tipo})` : ''}</option>
                                            ))}
                                            </select>
                                    </div>
                                    
                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Calle y Numero
                                        </label>
                                        <input type="text" name="calle" value={formData.calle} onChange={handleChange}
                                            placeholder="Ej. Av. Reforma #123"
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} />
                                    </div>


                                </div>                    

                            </div>

                        </div>
                    </div>
                </div>

                <div className={`px-8 py-4 border-t flex justify-end gap-3 shrink-0 ${darkMode
                    ? 'bg-[#111827] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>

                    <button 
                        onClick={(e) =>{
                            onClose();
                        }}        
                        className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${darkMode
                            ? 'text-white hover:text-gray-500' 
                            : 'text-gray-800 hover:bg-gray-200'}`}
                    >
                        Cancelar
                    </button>

                    <button 
                        onClick={(e) =>{
                            actualizarRegistro();
                            onClose();
                        }}        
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

export default EditarPersonal;