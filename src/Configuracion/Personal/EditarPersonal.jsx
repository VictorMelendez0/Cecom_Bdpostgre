import React, { useState, useEffect } from "react";
import {X, User, Ambulance, Clipboard, 
        FileSearchCorner, ShieldHalf, Camera, Upload, 
        Car, ClipboardPlus, LayoutList, MapPin, 
        MapPinned} from "lucide-react";
import { crearPersonal, obtenerPersonal } from "../../services/personalService";

const Turnos = [
  "10h x 6 DIAS / SEMANA",
  "12h x 24h DESCANSO",
  "24h x 48h DESCANSO",
  "48h x 48h DESCANSO"
]

const Roles = [
    'OPERADOR',
    'PARAMEDICO',
    'MEDICO',
    'APOYO',
    'ADMINISTRATIVO',
    'INSTRUCTOR',
    'ENFERMERA',
    'RADIO-OPERADOR'
];

const ClavesAdmin = [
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
    correo_operativo: '',
    licencia_manejo: '',
    tipo_licencia: '',
    licencia_vigencia: '',
    cursos_certificados: '',
    cursos_vigencia: '',
    foto_perfil: {
        file: null,
        preview: null,
        url: null
    },
    roles_asociados: '',
    cedula_profecional: '',
    base_asignada: '',
    turno: ''
};

const EditarPersonal = ({ isOpen, onClose, darkMode, personaEditar, recargarPersonal}) => {

    const handleCheckboxChange = (e) => {
        const { value, checked } = e.target;
        
        // Obtenemos los roles actuales como un array limpio de espacios
        let rolesActuales = formData.roles_asociados 
            ? formData.roles_asociados.split(',').map(r => r.trim()).filter(Boolean) 
            : [];

        if (checked) {
            // Si el usuario marcó la casilla, añadimos el rol si no existía ya
            if (!rolesActuales.includes(value)) {
                rolesActuales.push(value);
            }
        } else {
            // Si el usuario desmarcó la casilla, removemos ese rol del grupo
            rolesActuales = rolesActuales.filter(rol => rol !== value);
        }

        // Volvemos a guardar en el estado uniendo los elementos por comas
        setFormData(prev => ({
            ...prev,
            roles_asociados: rolesActuales.join(',')
        }));
    };

    const [estados, setEstados] = useState([]);
    const [municipios, setMunicipios] = useState([]);
    const [colonias, setColonias] = useState([]);
    const [cargandoCP, setCargandoCP] = useState([]);

    const API_URL = `http://${window.location.hostname}:3001`
    

    const [formData, setFormData] = useState({
        nombre_completo: '',
        telefono: '',
        correo_personal: '',
        clave_operativa: '',
        contacto_emergencia: '',
        licencia_manejo: '',
        tipo_licencia: '',
        licencia_vigencia: '',
        cursos_certificados: '',
        cursos_vigencia: '',
        foto_perfil: {
            file: null,
            preview: null,
            url: null
        },
        roles_asociados: '',
        cedula_profecional: '',
        base_asignada: '',
        estado_residencia: '',
        municipio: '',
        codigo_postal: '',
        colonia: '',
        direccion: '',
        turno: ''
    });

    const limpiarFormulario = () => {
        
        if (formData.foto_perfil?.preview) {
            URL.revokeObjectURL(formData.foto_perfil.preview);
        }

        
        setFormData(estadoInicialFormulario);

    };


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

    const handleClaveOperativaChange = (e) => {
        const { value } = e.target;

        const opcionesConNombre = [
            "ADMINISTRATIVO",
            "MEDICO",
            "ENFERMERA",
            "OPERADOR",
            "RADIO-OPERADOR"
        ];

        let nuevaClave = value;

        if (opcionesConNombre.includes(value) && formData.nombre_completo.trim() !== '') {
            
            const primeNombre = formData.nombre_completo.trim().split(' ')[0];
            
            nuevaClave = `${value} - ${primeNombre}` 
        }

        setFormData(prev =>({
            ...prev,
            clave_operativa: nuevaClave
        }));
    };

    const guardarPersonal = async () => {

        try {

            const form = new FormData();

            const estadoSeleccionado = estados.find(e => e.id === formData.estado_residencia)?.nombre || '';
            const municipioSeleccionado = municipios.find(m =>  m.id === formData.municipio)?.nombre || '';

            const direccionCompleta = [
                formData.colonia ? `Col. ${formData.colonia}` : '',
                formData.municipio ? `Mpio. ${municipioSeleccionado}` : '',
                formData.estado_residencia ? `Edo. ${estadoSeleccionado}` : '',
                formData.codigo_postal ? `C.P. ${formData.codigo_postal}` : ''
            ].filter(Boolean).join(', ');

            Object.entries(formData).forEach(([key, value]) =>{

                if (key === 'foto_perfil') return;

                if([
                    'estado_residencia',
                    'municipio',
                    'codigo_postal',
                    'colonia',
                    'direccion'
                ].includes(key)) return;

                if (
                    value !== null &&
                    value !== undefined &&
                    value !== ''
                ) {
                    form.append(key, value);
                }
            });

            if (direccionCompleta) {
                form.append('direccion', direccionCompleta);
            }

            form.append(
                'created_by_id',
                localStorage.getItem('user_id')
            );

            form.append(
                'created_by_nombre',
                localStorage.getItem('user_name')
            );

            if (formData.foto_perfil?.file) {

                form.append('foto', formData.foto_perfil.file);
            }

            const data = await crearPersonal(form);

            if (data.success) {

                alert('Personal registrado');

                onClose();

            } else {

                alert(data.message);
            }

        } catch (error) {

            console.error(error);

            alert('Error guardando Personal')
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

    useEffect(() => {

        obtenerEstados();

        const cargarPersonal = async () => {

            if (!personaEditar) return;

            const data = await obtenerPersonalPorId(personaEditar);

            if (data.success) {

                const personal = data.personal;

                setFormData({
                    nombre_completo: personal.nombre_completo || '',
                    telefono: personal.telefono || '',
                    correo_personal: personal.correo_personal || '',
                    clave_operativa: personal.clave_operativa || '',
                    contacto_emergencia: personal.contacto_emergencia || '',
                    licencia_manejo: personal.licencia_manejo || '',
                    tipo_licencia: personal.tipo_licencia || '',
                    licencia_vigencia: personal.licencia_vigencia || '',
                    cursos_certificados: personal.cursos_certificados || '',
                    cursos_vigencia: personal.cursos_vigencia || '',
                    foto_perfil: {
                        file: null,
                        preview: personal.foto_perfil
                            ? `${API_URL}/${personal.foto_perfil}`
                            : null
                    },
                    roles_asociados: personal.roles_asociados || '',
                    cedula_profecional: personal.cedula_profecional || '',
                    base_asignada: personal.base_asignada || '',
                    estado_residencia: personal.estado_residencia || '',
                    municipio: personal.municipio || '',
                    codigo_postal: personal.codigo_postal || '',
                    colonia: personal.colonia || '',
                    direccion: personal.direccion || '',
                    turno: personal.turno || ''
                });
            }
        };

        cargarPersonal();

    }, [personaEditar]);


    const handleEstadoChange = async (e) => {
        const estadoId = e.target.value;
            setFormData(prev => ({
                ...prev,
                estado_residencia: estadoId,
                municipio: '',
                codigo_postal: '',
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



    if(!isOpen) return null;

    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className={`w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden
                ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>
                    
                {/* Top-Bar*/}
                <div className={`px-8 py-4 border-b flex justify-between items-center shrink-0 
                    ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                        <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                            Registro Nuevo Personal
                        </h2>
                        <button onClick={(e) =>{
                            limpiarFormulario();
                            onClose();

                        }} className="p-2 hover:bg-gray-500/20 rounded-full cursor-pointer">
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
                                    <User className="w-4 h-4 text-indigo-700" /> Identidficación
                                </h3>
                                
                                <div className="space-y-4">

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="col-span-2">
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Nombre completo</label>
                                            <input 
                                                type="text" 
                                                name="nombre_completo"
                                                value={formData.nombre_completo}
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
                                                value={formData.telefono}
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
                                                value={formData.correo_personal}
                                                onChange={handleChange}
                                                placeholder="Ej. javier_lop@gmail.com" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Clave operativa</label>

                                            <select name="clave_operativa"
                                                    value={formData.clave_operativa ? formData.clave_operativa.split(' - ')[0] : ''}
                                                    onChange={handleClaveOperativaChange}
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-400 text-gray-600'}`}>
                                                <option value="">Seleccionar Clave...</option>
                                                {ClavesAdmin.map((Rol, index) => (<option key={index} value={Rol}>{Rol}</option>))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Contacto de Emergencia</label>
                                            <input 
                                                type="text" 
                                                name="contacto_emergencia"
                                                value={formData.contacto_emergencia}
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
                                    <MapPinned className="w-5 h-5 text-teal-700"/> Direccion de Residencia
                                </h3>

                                <div className="space-y-4">

                                    <div>
                                        <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                            Estado
                                        </label>
                                        <select name="estado_residencia" value={formData.estado_residencia} onChange={handleEstadoChange}
                                            className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}>
                                            <option value="" disabled>Selecciones un estado</option> 
                                            {estados.map(estado => (
                                                <option key={estado.id} value={estado.id}>{estado.nombre}</option>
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
                                                <option value="" disabled>Seleccione un municipio</option>
                                                {municipios.map(m => (
                                                    <option key={m.id} value={m.id}>{m.nombre}</option>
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
                                            <option value="" disabled>{colonias.length === 0 ? 'Primero ingrese un CP' : 'Seleccione una colonia'}</option>
                                            {colonias.map(col => (
                                                <option key={col.id} value={col.colonia}>{col.colonia} {col.tipo ? `(${col.tipo})` : ''}</option>
                                            ))}
                                            </select>
                                    </div>                                    
                                </div>                    

                            </div>

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}>
                                
                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <FileSearchCorner className="w-4 h-4 text-blue-500"/> Cursos y certificaciones
                                </h3>

                                <div className="space-y-4">

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Cursos / certificados</label>
                                            <input 
                                                type="text" 
                                                name="cursos_certificados"
                                                value={formData.cursos_certificados}
                                                onChange={handleChange}
                                                placeholder="Ej. BLS, ALS, Etc." 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>
                                        
                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Vigencia certificado</label>
                                            <input 
                                                type="date" 
                                                name="cursos_vigencia"
                                                value={formData.cursos_vigencia}
                                                onChange={handleChange}
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}
                                                    
                                                    [&::-webkit-calendar-picker-indicator]:relative
                                                    ${darkMode ? '[&::-webkit-calendar-picker-indicator]:invert' : ''}
                                                `} 
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}>

                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <ClipboardPlus className="w-5 h-5 text-green-600"/> Datos Medicos
                                </h3>

                                <div className="space-y-4">

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="col-span-2">
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Cedula profecional</label>
                                            <input 
                                                type="text"
                                                name="cedula_profecional"
                                                value={formData.cedula_profecional}
                                                onChange={handleChange}
                                                placeholder="Ej. 15CM8459..." 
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
                                                                className="absolute top-4 right-6 w-7 h-7 bg-black/70 hover:bg-gray-500 backdrop-blur-sm 
                                                                border border-white/20 text-white shadow-lg rounded-full p-1 transition-all duration-200 hover:scale-110 cursor-pointer"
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
                                    <Car className="w-5 h-5 text-orange-600"/> Licencia de conducción
                                </h3>

                                <div className="space-y-4">

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="col-span-2">
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>No. de licencia</label>
                                            <input 
                                                type="text"
                                                name="licencia_manejo"
                                                value={formData.licencia_manejo}
                                                onChange={handleChange}
                                                placeholder="Ej. 15CM8459..." 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Tipo licencia</label>
                                            <input 
                                                type="text" 
                                                name="tipo_licencia"
                                                value={formData.tipo_licencia}
                                                onChange={handleChange}
                                                placeholder="Ej. Tipo-A" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>

                                        <div>
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Vigencia licencia</label>
                                            <input 
                                                type="date" 
                                                name="licencia_vigencia"
                                                value={formData.licencia_vigencia}
                                                onChange={handleChange}
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}
                                                    
                                                    [&::-webkit-calendar-picker-indicator]:relative
                                                    ${darkMode ? '[&::-webkit-calendar-picker-indicator]:invert' : ''}
                                                `} 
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
                                                {Roles.map((rol) => {
                                                    // Convertimos el string de roles_asociados en un array para saber si este rol específico está seleccionado
                                                    const rAsociados = formData.roles_asociados ? formData.roles_asociados.split(',').map(r => r.trim()) : [];
                                                    const isChecked = rAsociados.includes(rol);

                                                    return (
                                                        <label 
                                                            key={rol} 
                                                            className={`flex items-center space-x-2 text-xs font-semibold p-1.5 rounded-lg cursor-pointer transition-colors
                                                                ${isChecked 
                                                                    ? (darkMode ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-50 text-blue-600') 
                                                                    : (darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100')
                                                                }`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                value={rol}
                                                                checked={isChecked}
                                                                onChange={handleCheckboxChange} 
                                                                className="rounded border-gray-400 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                                                            />
                                                            <span>{rol}</span>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className={`rounded-2xl border p-5 shadow-sm ${darkMode
                                ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'
                            }`}>

                                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <MapPin className="w-5 h-5 text-rose-400"/> Operación
                                </h3>

                                <div className="space-y-4">

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="col-span-2">
                                            <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Base asignada</label>
                                            <input 
                                                type="text"
                                                name="base_asignada"
                                                value={formData.base_asignada}
                                                onChange={handleChange}
                                                placeholder="Ej. PACHUCA GLOBAL" 
                                                className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 
                                                    ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} 
                                            />
                                        </div>
                                        
                                        <div className="col-span-2">
                                            <label className={`text-[11px] font-medium tracking-wider ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                                                Asignar Turno
                                            </label>
                                                <select
                                                    name="turno"
                                                    value={formData.turno}
                                                    onChange={handleChange}  
                                                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'
                                                }`}>
                                                    <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                                        Seleccionar...</option>
                                                    {Turnos.map((turno, index) => (
                                                        <option key={index} value={turno}>
                                                            {turno}
                                                        </option>
                                                    ))}
                                                </select>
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
                        onClick={(e) =>{
                            limpiarFormulario();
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
                            limpiarFormulario();
                            guardarPersonal();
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