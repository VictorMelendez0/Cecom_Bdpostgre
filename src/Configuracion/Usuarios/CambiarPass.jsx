import React, { useState, useEffect } from 'react';
import { X, Key, Info, AlertCircle, ShieldCheck } from 'lucide-react';
import { cambiarPasswordUsuario } from '../../services/usuariosService';


const CambiarPassword = ({ isOpen, onClose, darkMode, usuarioEditar}) => {
  const [cargando, setCargando] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorLength, setErrorLength] = useState(false);
  const [errorMatch, setErrorMatch] = useState(false);



  // Validaciones en tiempo real
  useEffect(() => {
    if (password.length > 0 && password.length < 6) {
      setErrorLength(true);
    } else {
      setErrorLength(false);
    }

    if (confirmPassword.length > 0 && password !== confirmPassword) {
      setErrorMatch(true);
    } else {
      setErrorMatch(false);
    }
  }, [password, confirmPassword]);

  if (!isOpen) return null;

  const handleGuardar = async () => {
    
    if (password.length <6 || password !== confirmPassword) {
        return;
    }

    setCargando(true);

    try {

        const data = await cambiarPasswordUsuario(
          usuarioEditar.id_usuario,
          password
        );

        if (data.success) {

            alert('Contraseña actualizada');

            setPassword('');
            setConfirmPassword('');

            onClose();

        } else {
            alert(data.message);
        }
    } catch (error) {

        console.error(error);

        alert(error.message || 'Error actualizando contraseña');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40">
      <div className={`w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 relative animate-in fade-in zoom-in duration-200 
        ${darkMode ? 'bg-[#111827] border border-gray-800' : 'bg-white'}`}>
        
        {/* Botón Cerrar */}
        <button 
          onClick={onClose} 
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-500/10 transition-colors cursor-pointer"
        >
          <X className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-900'}`}/>
        </button>

        {/* Cabecera */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-amber-100 dark:bg-amber-500/20 rounded-lg">
            <Key className="w-6 h-6 text-amber-600 dark:text-amber-400" />
          </div>
          <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
            Cambiar contraseña <span className="font-normal opacity-50">— {usuarioEditar.nombre || 'Usuario'}</span>
          </h2>
        </div>

        {/* Formulario */}
        <div className="space-y-6">
          {/* Nueva Contraseña */}
          <div className="space-y-2">
            <label className={`text-xs font-bold uppercase tracking-wider ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Nueva contraseña <span className="text-red-500">*</span>
            </label>
            <input 
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full p-4 rounded-2xl border bg-transparent transition-all outline-none text-sm
                ${errorLength ? 'border-red-500 focus:ring-1 ring-red-500' : 'border-gray-200 dark:border-gray-700 focus:border-blue-500'}`}
            />
          </div>

          {/* Confirmar Contraseña */}
          <div className="space-y-2">
            <label className={`text-xs font-bold uppercase tracking-wider ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Confirmar contraseña <span className="text-red-500">*</span>
            </label>
            <input 
              type="password"
              placeholder="Repite la contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`w-full p-4 rounded-2xl border bg-transparent transition-all outline-none text-sm
                ${errorMatch ? 'border-red-500 focus:ring-1 ring-red-500' : 'border-gray-200 dark:border-gray-700 focus:border-blue-500'}`}
            />
            {errorMatch && (
              <p className="text-[11px] text-red-500 ml-2 flex items-center gap-1 font-medium">
                Las contraseñas no coinciden
              </p>
            )}
          </div>

          {/* Cuadro de Información (Gris) */}
          <div className={`p-4 rounded-2xl flex gap-3 ${darkMode ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
            <Info className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">
              La contraseña debe tener al menos 6 caracteres. Al guardar, la sesión activa del usuario no se cierra automáticamente.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 mt-10">
          <button 
            onClick={onClose} 
            className={`px-6 py-3 text-sm font-bold transition-colors cursor-pointer
              ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}
          >
            Cancelar
          </button>
          <button 
            onClick={handleGuardar}
            disabled={password.length < 6 || password !== confirmPassword}
            className={`px-10 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg
              ${cargando
              ? 'bg-slate-400 text-gray-200 cursor-not-allowed' 
                
              : password.length >= 6 && password === confirmPassword
                ? darkMode 
                  ? 'text-white bg-blue-900 hover:bg-blue-800' 
                  : 'text-white bg-slate-700 hover:bg-slate-500'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-50 scale-95'
              
              }`}
          >
            {cargando ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CambiarPassword;