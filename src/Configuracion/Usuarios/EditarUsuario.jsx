import React, { useState, useEffect } from 'react';
import { X, User, Lock, Briefcase, Dot, AlertTriangle } from 'lucide-react';
import { use } from 'react';

const Roles = [
  "SUPER-ADMIN",
  "ADMIN",
  "MONITOREO",
  "RADIO-OPERADOR"
]


const EditarUsuario = ({ isOpen, onClose, darkMode, usuarioEditar, recargarUsuarios }) => {
  
  const [rolselect, setRolSelect] = useState('');
  const [clave_operativa, setClave_operativa] = useState('');
  const [nombre, setNombre] = useState('');
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState('');
  const [error, setError] = useState(false);

  const GuardarUsuario = async () =>{

    if (!nombre || !usuario || !rolselect) {

      alert('Completa todos los campos');
      return;
    }

    try {
      
        setCargando(true);

        const response = await fetch(
            `/api/usuarios/${usuarioEditar.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    nombre,
                    usuario,
                    rol: rolselect,
                    clave_operativa
                })
        });

        const data = await response.json();

        if (data.success) {

            alert('Usuario actualizado');

            recargarUsuarios();

            onClose();
        } else {

            alert(data.message);
        }

    } catch (error) {
      
      console.error(error);

      alert('Error al actualizar usuario');
    
    } finally {
        
      setCargando(false);
    }
  };

  useEffect(() => {

    if (usuarioEditar) {

        setNombre(usuarioEditar.nombre || '');
        setUsuario(usuarioEditar.usuario || '');
        setRolSelect(usuarioEditar.rol || '');
        setClave_operativa(usuarioEditar.clave_operativa || '');
    }

  }, [usuarioEditar]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`w-full max-w-2xl rounded-2xl shadow-2xl p-6 relative ${darkMode ? 'bg-[#0b1120] border border-gray-800' : 'bg-white'}`}>
        
        {/* Cabecera */}
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Editar Usuario</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-500/20 rounded-full transition-colors cursor-pointer">
            <X className="w-5 h-5 text-gray-500" />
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
                Asignación de Rol
            </label>
              <select
                  value={rolselect || ''}
                  onChange={(e) => setRolSelect(e.target.value)}  
                  className={`w-full p-2.5 rounded-lg border bg-transparent ${
                  darkMode ? 'bg-[#1f2937]/50 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
              }`}>
                  <option value="" className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                      Seleccionar...</option>
                  {Roles.map((Rol, index) => (
                      <option key={index} value={Rol} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                          {Rol}
                      </option>
                  ))}
              </select> 
            <label className={`text-[11px] font-medium tracking-wider ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
                Clave Operativa
            </label>
              <input 
              type="text" 
              placeholder="Ej. MEDICO" 
              value={clave_operativa}
              onChange={(e) => setClave_operativa(e.target.value)}
              className="w-full p-2.5 rounded-lg border bg-transparent border-gray-600/30" />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 mt-8">
          <button onClick={onClose} className={`px-4 py-2 text-sm font-medium cursor-pointer 
            ${darkMode ? 'text-gray-200 hover:text-gray-500' : 'text-gray-900 hover:text-gray-400'}`}>Cancelar</button>
          <button 
            onClick={GuardarUsuario}
            disabled={cargando}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors cursor-pointer">{cargando ? 'Guardando...' : 'Guardar'}</button>
        </div>
      </div>
    </div>
  );
};

export default EditarUsuario;