import React, { useState, useEffect } from 'react';
import { X, User, Lock, Briefcase, Dot, AlertTriangle, EyeOff, Eye, Camera, Upload, MapPinned, LayoutList } from 'lucide-react';
import { crearUsuario } from '../../services/usuariosService';
import { obtenerRolesSistema, ObtenerRolesOp } from '../../services/rolSistemaService';


const ClavesAdmin = [
  "ARES",
  "BETA",
  "LIBRA",
  "ADMIN"
];


const initialFormData = {
  nombre: '',
  usuario: '',
  telefono: '',
  correo_personal: '',
  contacto_emergencia: '',
  password: '',
  rol_sistema: '',
  clave_operativa: '',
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

const PantallaAgregarUsuario = ({ isOpen, onClose, darkMode }) => {

  const handleCheckboxChange = (e) => {

      const idRol = Number(e.target.value);
      const checked = e.target.checked;
      
      setFormData(prev => {

        const rolesActuales = Array.isArray(prev.roles_asociados)
          ? prev.roles_asociados
          : [];
        
        return {
        ...prev,
        roles_asociados: checked
          ? [...rolesActuales, idRol]
          : rolesActuales.filter(id => id !== idRol)
        };
      });
  };
  
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [estados, setEstados] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [colonias, setColonias] = useState([]);
  const [rolesSistema, setRolesSistema] = useState([]);
  const [rolesOp, setRolesOp] = useState([]);
  const [cargandoCP, setCargandoCP] = useState(false);

  const [formData, setFormData] = useState(initialFormData);

  const cerrarYlimpiar = () => {
    if (formData.foto_perfil?.preview) {
      URL.revokeObjectURL(formData.foto_perfil.preview);
    }

    setFormData(initialFormData);
    setError(false);
    setMostrarPassword(false);
    setMunicipios([]);
    setColonias([]);
    onClose();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const UploadImagen = (e) => {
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

  const EliminarImagen = () => {
    setFormData(prev => ({
      ...prev,
      foto_perfil: {
        file: null,
        preview: null,
        url: null
      }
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

 
  const GuardarUsuario = async () => {

    setCargando(true);
    
    try {

      const form = new FormData();

      const estadoSeleccionado = estados.find(e => e.id === formData.estado_residencia)?.nombre || '';
      const municipioSeleccionado = municipios.find(m =>  m.id === formData.municipio)?.nombre || '';

      const direccionCompleta = [
        formData.calle ? `Call. ${formData.calle}` : '',
        formData.colonia ? `Col. ${formData.colonia}` : '',
        formData.municipio ? `Mpio. ${municipioSeleccionado}` : '',
        formData.estado_residencia ? `Edo. ${estadoSeleccionado}` : '',
        formData.codigo_postal ? `C.P. ${formData.codigo_postal}` : ''
      ].filter(Boolean).join(', ');
      
      Object.entries(formData).forEach(([key, value]) =>{

        if (key === 'foto_perfil') return;
        if (key === 'roles_asociados') return;

        if([
            'estado_residencia',
            'municipio',
            'codigo_postal',
            'colonia',
            'calle'
        ].includes(key)) return;

        if ( 
          value !== null && value !== undefined && value !== '') {
          form.append(key, value);
        }
      });

      form.append('roles_asociados', JSON.stringify(formData.roles_asociados));

      if (direccionCompleta) {
        form.append('direccion', direccionCompleta);
      }


      if (formData.foto_perfil?.file) {
        form.append('foto', formData.foto_perfil.file)
      }

      const response = await crearUsuario(form);

      if (response.success) {
        
        alert(response.message);

        onClose();

      }

    } catch (error) {

      console.error(error);

      alert(
        error.message ||
        'Error al crear usuario'
      );
    } finally {
      setCargando(false);
    }
  };

  // Obtener estados desde TU API local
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
  }, []);

  // Cambio de estado -> carga municipios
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

  // Cambio manual de municipio -> si ya hay CP, recargar colonias filtradas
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

  // Código postal -> auto-llenar estado, municipio y colonias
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

    const cargarRolesSistema = async () =>{
      
      const data = await obtenerRolesSistema();

      if (data.success) {
        setRolesSistema(data.roles_sistema);
      }
    };

    cargarRolesSistema();

  }, []);

  useEffect (() =>{

    const cargarRolesOp = async () =>{
      
      const data = await ObtenerRolesOp();

      if (data.success) {
        setRolesOp(data.roles_op);
      }
    };

    cargarRolesOp();

  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden
          ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>
        
        {/* Cabecera */}
        <div className={`px-8 py-4 border-b flex justify-between items-center shrink-0 
            ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>

          <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Registro Nuevo Usuario
          </h2>
          <button onClick={cerrarYlimpiar} className="p-2 hover:bg-gray-500/20 rounded-full cursor-pointer">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Cuerpo principal */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Columna izquierda */}
            <div className="space-y-6">
              {/* Datos personales (sin cambios) */}
              <div className={`rounded-2xl border p-5 shadow-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'}`}>
                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                  <User className="w-4 h-4 text-indigo-700" /> Datos personales
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                      Nombre Completo
                    </label>
                    <input type="text" name="nombre" value={formData.nombre} onChange={handleChange}
                      placeholder="Ej. Juan Pérez López" 
                      className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} />
                  </div>
                  <div>
                    <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Teléfono</label>
                    <input type="text" name="telefono" value={formData.telefono} onChange={handleChange}
                      placeholder="Ej. 77-1234-5678" 
                      className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} />
                  </div>
                  <div>
                    <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Correo Personal</label>
                    <input type="text" name="correo_personal" value={formData.correo_personal} onChange={handleChange}
                      placeholder="Ej. JPerez@gmail.com" 
                      className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} />
                  </div>
                  <div>
                    <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Contacto de Emergencia</label>
                    <input type="text" name="contacto_emergencia" value={formData.contacto_emergencia} onChange={handleChange}
                      placeholder="Ej. 77-1234-5678" 
                      className={`w-full p-1.5 rounded-xl border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} />
                  </div>
                </div>
              </div>

              {/* Dirección (completa) */}
              <div className={`rounded-2xl border p-5 shadow-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'}`}>
                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                  <MapPinned className="w-4 h-4 text-teal-700" /> Dirección de Residencia
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                      Estado
                    </label>
                    <select name="estado_residencia" value={formData.estado_residencia} onChange={handleEstadoChange}
                      className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`}>
                      <option value="" disabled className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>Seleccione un estado</option>
                      {estados.map(estado => (
                        <option key={estado.id} value={estado.id} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                          {estado.nombre}
                        </option>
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
                      <option value="" disabled className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>Seleccione un municipio</option>
                      {municipios.map(m => (
                        <option key={m.id} value={m.id} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                          {m.nombre}
                        </option>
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
                      <option value="" disabled className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>{colonias.length === 0 ? 'Primero ingrese un CP' : 'Seleccione una colonia'}</option>
                      {colonias.map(col => (
                        <option key={col.id} value={col.colonia} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                          {col.colonia} {col.tipo ? `(${col.tipo})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                      Calle y Número
                    </label>
                    <input type="text" name="calle" value={formData.calle} onChange={handleChange}
                      placeholder="Ej. Av. Reforma #123"
                      className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} />
                  </div>
                </div>
              </div>
            </div>

            {/* Columna Derecha (foto + acceso) - sin cambios relevantes */}
            <div className="space-y-6">
              <div className={`rounded-2xl border p-5 shadow-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'}`}>
                <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                  <Camera className="w-4 h-4 text-violet-700"/> Fotografía
                </h3>
                <div className="space-y-4">
                  <div className="grid gap-4">
                    <div>
                      <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>Foto de Perfil</label>
                      <label className={`mt-3 mx-auto flex items-center justify-center w-40 h-40 rounded-full border-2 border-dashed overflow-hidden cursor-pointer transition-all duration-200 ${darkMode ? 'border-gray-700 bg-gray-900 hover:bg-gray-800' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}>
                        {formData.foto_perfil.preview ? (
                          <div className="relative w-full h-full flex items-center justify-center">
                            <img src={formData.foto_perfil.preview} alt="foto" className="w-full h-full object-cover rounded-full" />
                            <button type="button" onClick={(e) => { e.preventDefault(); EliminarImagen(); }}
                              className="absolute top-4 right-6 w-7 h-7 bg-black/70 hover:bg-gray-500 backdrop-blur-sm border border-white/20 text-white shadow-lg rounded-full p-1 transition-all duration-200 hover:scale-110 cursor-pointer">
                              <X className="w-4 h-4"/>
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center text-center p-2">
                            <Upload className="w-6 h-6 mb-2 text-gray-400"/>
                            <p className={`text-xs font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Subir fotografía</p>
                            <p className={`text-[10px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>PNG, JPG o JPEG</p>
                          </div>
                        )}
                        <input type="file" accept="image/*" className="hidden" onChange={UploadImagen}/>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className={`rounded-2xl border p-5 shadow-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'}`}>
                <h3 className={`flex items-center gap-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  <Lock className="w-4 h-4 text-amber-600" /> Acceso
                </h3>
                <div>
                  <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                    Nombre de Usuario (login)
                  </label>
                  <input type="text" name="usuario" value={formData.usuario} onChange={handleChange}
                    placeholder="Ej. JPerez" 
                    className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${darkMode ? 'border-gray-700 text-white' : 'border-gray-400'}`} />
                </div>
                <div>
                  <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                    Contraseña
                  </label>
                  <div className="relative mt-1">
                    <input type={mostrarPassword ? "text" : "password"} name="password" value={formData.password}
                      onChange={(e) => { handleChange(e); setError(e.target.value.length > 0 && e.target.value.length < 6); }}
                      placeholder="Mínimo 6 caracteres" 
                      className={`w-full p-1.5 rounded-lg border bg-transparent outline-none mt-1 ${error ? 'border-red-500' : (darkMode ? 'border-gray-700' : 'border-gray-400')}`} />
                    <button type="button" onClick={() => setMostrarPassword(!mostrarPassword)}
                      className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md transition-colors cursor-pointer ${darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'}`}>
                      {mostrarPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {error && <p className='text-[10px] text-red-500 mt-1 flex items-center gap-1'><AlertTriangle className='w-3 h-3'/>La contraseña debe tener al menos 6 caracteres.</p>}
                </div>

                <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                  Asignación de Rol (sistema)
                </label>
                <select name="rol_sistema" 
                  value={formData.rol_sistema || ''} 
                  onChange={(e) =>{ 
                    handleChange(e);

                    const nuevoRolId = e.target.value; 
                  
                    const rolEncontrado = rolesSistema.find(r => String(r.id_rolsistema) === String(nuevoRolId));
                    const nombreRol = rolEncontrado ? rolEncontrado.nombre.toUpperCase() : "";

                    let nuevaClave = "";
                    const nombreLimpio = obtenerNombreClave(formData.nombre);

                    if (nombreRol === "SUPER-ADMIN") {
                      nuevaClave = "ACUARIO";
                    } else if (nombreRol === "MONITOREO" || nombreRol === "OPERADOR") {
                      nuevaClave = nombreLimpio ? `${nombreLimpio}-${nombreRol}` : "";
                    } else if (nombreRol === "ADMIN") {
                      nuevaClave = "";
                    }

                    setFormData(prev  => ({
                      ...prev,
                      clave_operativa: nuevaClave
                    }));
                  }}
                  className={`w-full p-1.5 rounded-lg border bg-transparent ${darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'}`}>
                  <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>Seleccionar...</option>
                  {rolesSistema.map((rol) => (
                    <option key={rol.id_rolsistema} value={rol.id_rolsistema} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                    {rol.nombre}
                  </option>))}
                </select>

                <div>
                  <label className={`text-[12px] font-bold tracking-wider ml-1 ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                    Clave Operativa
                  </label>
                  
                  {(() => {

                    const rolEncontrado = rolesSistema.find(r => String(r.id_rolsistema) === String(formData.rol_sistema));
                    const nombreRol = rolEncontrado ? rolEncontrado.nombre.toUpperCase() : "";

                    if (nombreRol === "SUPER-ADMIN"){
                      return (
                        <input
                        type='text'
                        name='clave_operativa'
                        value={formData.clave_operativa}  
                        readOnly
                        className={`w-full p-1.5 rounded-lg border bg-transparent mt-1 cursor-not-allowed opacity-70
                          ${darkMode ? 'border-gray-700 text-gray-400 bg-gray-800/30' : 'border-gray-300 text-gray-500 bg-gray-100'}`}
                        />
                      );
                    }

                    if (nombreRol === "ADMIN") {
                      
                      const esClaveCompuesta =formData.clave_operativa.includes('-');

                      if (esClaveCompuesta) {
                        return (
                          <div className="relative mt-1">
                            <input
                              type="text"
                              name="clave_operativa"
                              value={formData.clave_operativa || ''}
                              onChange={handleChange}
                              className={`w-full p-1.5 rounded-lg border bg-transparent mt-1
                                ${darkMode ? 'border-gray-700 text-white bg-gray-800/20' : 'border-gray-300 text-gray-700 bg-gray-50'}`}
                            />
                            <button
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, clave_operativa: '' }))}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-gray-500/20 hover:bg-gray-500/40 rounded-md transition-colors cursor-pointer text-gray-400"
                            >
                              Cambiar
                            </button>
                          </div>
                        )
                      }

                      return (
                        <select
                          name="clave_operativa"
                          value={formData.clave_operativa || ''}
                          onChange={(e) =>{
                            const seleccion = e.target.value;
                            let clavefinal = seleccion;

                            if (seleccion === "ADMIN") {
                              const nombreLimpio = obtenerNombreClave(formData.nombre);
                              clavefinal = nombreLimpio ? `${nombreLimpio}-ADMIN` : "ADMIN";
                            }
                            setFormData(prev => ({ ...prev, clave_operativa: clavefinal}));
                          }}
                          className={`w-full p-1.5 rounded-lg border bg-transparent mt-1 
                            ${darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-400 text-gray-600'}`}
                        >
                          <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>Seleccionar clave de Admin...</option>
                          {ClavesAdmin.map((Rol, index) =>(
                            <option key={index} value={Rol} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>{Rol}</option>
                          ))}
                        </select>
                      );
                    }

                    if (nombreRol === "MONITOREO" || nombreRol === "OPERADOR") {
                      return (
                        <input
                          type='text'
                          name='clave_operativa'
                          value={formData.clave_operativa || ''}  
                          onChange={handleChange}
                          placeholder="Se generará automáticamente"
                          className={`w-full p-1.5 rounded-lg border bg-transparent mt-1
                            ${darkMode ? 'border-gray-700 text-white bg-gray-800/20' : 'border-gray-300 text-gray-700 bg-gray-50'}`}
                        />
                      );
                    }

                    return ( 
                      <input
                        type='text'
                        disabled
                        placeholder="Seleccionar primero un rol de sistema"
                        className={`w-full p-1.5 rounded-lg border bg-transparent mt-1 opacity-50 cursor-not-allowed ${darkMode ? 'border-gray-700' : 'border-gray-400'}`}
                      />
                    );

                  })()}
                </div>                
              </div>
              
              <div className={`rounded-2xl border p-5 shadow-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'}`}>
                <h3 className={`flex items-center gap-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  <LayoutList className="w-4 h-4 text-teal-700" /> Roles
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
                                                  console.log("ID del checkbox clickeado:", idRol, rol.nombre);
                                                  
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
          </div>
        </div>

        {/* Footer */}
        <div className={`px-8 py-4 border-t flex justify-end gap-3 shrink-0 ${darkMode ? 'bg-[#111827] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
          <button onClick={cerrarYlimpiar} className={`px-4 py-2 text-sm font-medium cursor-pointer ${darkMode ? 'text-gray-200 hover:text-gray-500' : 'text-gray-900 hover:text-gray-400'}`}>Cancelar</button>
          <button onClick={GuardarUsuario} disabled={cargando}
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

export default PantallaAgregarUsuario;