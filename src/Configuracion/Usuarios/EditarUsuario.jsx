import React, { useState, useEffect } from 'react';
import { X, User, Lock, Briefcase, Dot, AlertTriangle } from 'lucide-react';
import { use } from 'react';
import { obtenerRolesSistema } from '../../services/rolSistemaService';
import { actualizarUsuario } from '../../services/usuariosService';

const ClavesAdmin = [
  "ARES",
  "BETA",
  "LIBRA",
  "ADMIN"
];


const EditarUsuario = ({ isOpen, onClose, darkMode, usuarioEditar, recargarUsuarios }) => {
  
  const [rolselect, setRolSelect] = useState('');
  const [clave_operativa, setClave_operativa] = useState('');
  const [nombre, setNombre] = useState('');
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [rolesSistema, setRolesSistema] = useState([]);
  const [cargando, setCargando] = useState('');
  const [error, setError] = useState(false);

  const obtenerNombreClave = (nombre) => {
    if (!nombre) return '';

    const primerNombre = nombre.trim().split(' ')[0];

    return primerNombre
      .toUpperCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Z0-9-]/g, '');
  };


  const GuardarUsuario = async () =>{


    if (!nombre || !usuario || !rolselect) {

      alert('Completa todos los campos');
      return;
    }

    try {
      
        setCargando(true);


        const data = await actualizarUsuario(usuarioEditar.id_usuario,{
          nombre,
          usuario,
          rol_sistema: rolselect,
          clave_operativa
        });

        if (data.success) {

            alert('Usuario actualizado');

            recargarUsuarios();
            onClose();

        } else {

            alert(data.message);
        }

    } catch (error) {      
      console.error(error);
      alert(error.message || 'Error al actualizar usuario');
    
    } finally {
        
      setCargando(false);
    }
  };

  useEffect (() =>{

    const cargarRolesSistema = async () =>{

      const data = await obtenerRolesSistema();

      if (data.success){
        setRolesSistema(data.roles_sistema);
      }
    };

    cargarRolesSistema();
  }, []);


  useEffect(() => {

    if (usuarioEditar) {

        setNombre(usuarioEditar.nombre || '');
        setUsuario(usuarioEditar.usuario || '');
        setRolSelect(usuarioEditar.id_rolsistema || '');
        setClave_operativa(usuarioEditar.clave_operativa || '');
    }

  }, [usuarioEditar]);

  

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className={`w-full max-w-2xl rounded-2xl shadow-2xl p-6 relative ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>
        
        {/* Cabecera */}
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Editar Usuario</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-500/20 rounded-full transition-colors cursor-pointer">
            <X className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-900'}`}/>
          </button>
        </div>

        {/* Formulario */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Identidad */}
          <div className="space-y-4">
            <h3 className={`flex items-center gap-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              <User className="w-4 h-4" /> Identidad
            </h3>
            <label className={`text-[11px] font-medium tracking-wider ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                Nombre Completo
            </label>
            <input 
              type="text" 
              placeholder="Ej. Juan Pérez Lopéz" 
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full p-2.5 rounded-lg border bg-transparent border-gray-600/30" />

            <label className={`text-[11px] font-medium tracking-wider ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                Nomre de Usuario (login)
            </label>
            <input 
              type="text" 
              placeholder="Ej. JPerez" 
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              className="w-full p-2.5 rounded-lg border bg-transparent border-gray-600/30" />    
          </div>

          {/* Acceso */}
          <div className="space-y-4">
            <h3 className={`flex items-center gap-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              <Lock className="w-4 h-4" /> Acceso
            </h3>
            <label className={`text-[11px] font-medium tracking-wider ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                Asignación de Rol (sistema)
            </label>
              <select
                  value={rolselect || ''}
                  onChange={(e) =>{ 
                    const nuevoRolId = e.target.value;

                    setRolSelect(nuevoRolId);



                    const rolEncontrado = rolesSistema.find(r => String(r.id_rolsistema) === String(nuevoRolId));
                    const nombreRol = rolEncontrado ? rolEncontrado.nombre.toUpperCase() : "";

                    let nuevaClave = "";
                    const nombreLimpio = obtenerNombreClave(nombre);

                    if (nombreRol === "SUPER-ADMIN") {
                      nuevaClave = "ACUARIO";
                    } else if (nombreRol === "MONITOREO" || nombreRol === "OPERADOR") {
                      nuevaClave = nombreLimpio ? `${nombreLimpio}-${nombreRol}` : "";
                    } else if (nombreRol === "ADMIN") {
                      nuevaClave = "";
                    }

                    setClave_operativa(nuevaClave);
                  }}  
                  className={`w-full p-2.5 rounded-lg border bg-transparent ${
                    darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}>
                  <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                      Seleccionar...</option>
                  {rolesSistema.map((rol) => (
                      <option key={rol.id_rolsistema} value={rol.id_rolsistema} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                        {rol.nombre}
                      </option>
                  ))}
              </select> 
            <label className={`text-[11px] font-medium tracking-wider ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                Clave Operativa
            </label>
            
            {(() => {

              const rolEncontrado = rolesSistema.find(r => String(r.id_rolsistema) === String(rolselect));
              const nombreRol = rolEncontrado ? rolEncontrado.nombre.toUpperCase() : "";

              if (nombreRol === "SUPER-ADMIN"){
                return(
                  <input
                  type='text'
                  name='clave_operativa'
                  value={clave_operativa}
                  readOnly
                  className={`w-full p-1.5 rounded-lg border bg-transparent mt-1 cursor-not-allowed opacity-70
                    ${darkMode ? 'border-gray-700 text-gray-400 bg-gray-800/30' : 'border-gray-300 text-gray-500 bg-gray-100'}`}
                  />
                );
              }

              if (nombreRol === "ADMIN") {

                const esClaveCompuesta = clave_operativa.includes('-');

                if (esClaveCompuesta) {
                  return (
                    <div className="relative mt-1">
                      <input
                        type="text"
                        name="clave_operativa"
                        value={clave_operativa || ''}
                        onChange={(e) => setClave_operativa(e.target.value)}
                        className={`w-full p-1.5 rounded-lg border bg-transparent mt-1
                          ${darkMode ? 'border-gray-700 text-white bg-gray-800/20' : 'border-gray-300 text-gray-700 bg-gray-50'}`}
                      />
                      <button
                        type="button"
                        onClick={() => setClave_operativa('')}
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
                    value={clave_operativa || ''}
                    onChange={(e) =>{
                      const seleccion = e.target.value;
                      let clavefinal = seleccion;

                      if (seleccion === "ADMIN") {
                        const nombreLimpio = obtenerNombreClave(nombre);
                        clavefinal = nombreLimpio ? `${nombreLimpio}-ADMIN` : "ADMIN";
                      }
                      setClave_operativa(clavefinal);
                    }}
                    className={`w-full p-1.5 rounded-lg border bg-transparent mt-1 
                      ${darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-400 text-gray-600'}`}
                  >
                    <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                      Seleccionar clave de Admin...</option>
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
                    value={clave_operativa || ''}
                    onChange={(e) => setClave_operativa(e.target.value)}
                    placeholder="Se generá automáticamente"
                    className={`w-full p-1.5 rounded-lg border bg-transparent mt-1
                      ${darkMode ? 'border-gray-700 text-white bg-gray-800/20' : 'border-gray-300 text-gray-700 bg-gray-50'}`}
                  />
                );
              }


              return ( 
                <input
                  type='text'
                  value=""
                  disabled
                  placeholder="Seleccionar primero un rol de sistema"
                  className={`w-full p-1.5 rounded-lg border bg-transparent mt-1 opacity-50 cursor-not-allowed ${darkMode ? 'border-gray-700' : 'border-gray-400'}`}
                />
              );

            })()}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 mt-8">
          <button onClick={onClose} className={`px-4 py-2 text-sm font-medium cursor-pointer 
            ${darkMode ? 'text-gray-200 hover:text-gray-500' : 'text-gray-900 hover:text-gray-400'}`}>Cancelar</button>
          <button 
            onClick={GuardarUsuario}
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

export default EditarUsuario;