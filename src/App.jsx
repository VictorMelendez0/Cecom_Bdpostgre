import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import './index.css';
import Dashboard from './Admin/dashboard/dashboard';
import FoliosImss from './Admin/FoliosImss/FoliosImss';
import MainPrivados from './Admin/Privados/mainPrivados';
import MenuOperador from './Operador/MenuOperador';
import ProtectedRoute from './components/ProtectedRoute';
import LogoEmpresa from './Logos/AMBULANCIA_CIRCULAR .png';
import MainConfig from './Configuracion/mainConfig';
import VistaUsuario from './Configuracion/Usuarios/VistaUsuarios';
import VistaUnidades from './Configuracion/Unidades/VistaUnidades';
import VistaPersonal from './Configuracion/Personal/VistaPersonal';
import VistaAseguradora from './Configuracion/Aseguradoras/VistaAseguradora';
import VistaHospital from './Configuracion/Hospitales/VistaHospital';
import VistaLugaresPf from './Configuracion/LugaresPuntos/VistaLugaresPf';
import VistaActivos from './Configuracion/Activos/VistaActivos';
import VistaTiposAct from './Configuracion/TiposActivos/VistaTipos';


function LoginScreen() {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    
    try {

      const response = await fetch(
        '/api/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            usuario,
            password
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        
        localStorage.setItem(
          'user_name',
          data.user.nombre
        );

        localStorage.setItem(
          'user_id',
          data.user.id_usuario
        );

        localStorage.setItem(
          'user_role',
          data.user.nombre_rol
        );

        localStorage.setItem(
          'token',
          data.token
        );

        console.log(data.user);
        
        if (data.user.nombre_rol === 'SUPER-ADMIN' || data.user.nombre_rol === 'ADMIN'){
          navigate('/dashboard');
        } else if (data.user.nombre_rol === 'OPERADOR') {
          navigate('/menu-operador');
        } else {
          navigate('/');
        }
      
      } else {
        alert(data.message);
      }
    } catch (error) {
      
      console.error(error);

      alert('Error conectando con el servidor')
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050a18] font-sans p-4 sm:p-6">
      <div className="bg-[#111827] p-6 sm:p-10 rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-md border border-gray-800">
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 mb-8 sm:mb-10">
          <div className="p-2 sm:p-3 rounded-xl">
              <img
                src={LogoEmpresa}
                alt="Logo Empresa"
                className="w-14 h-14 sm:w-18 sm:h-18 lg:w-24 lg:h-24 object-contain brightness-0 invert"
              />
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-white text-xl sm:text-2xl font-bold">VitalRoute</h1>
            <p className="text-gray-400 text-xs sm:text-sm">Terapia Móvil Ambulancias</p>
          </div>
        </div>

        <form className="space-y-4 sm:space-y-5" onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Usuario"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            className="w-full bg-[#1f2937] border border-gray-700 text-white p-3 sm:p-4 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-sm sm:text-base"
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#1f2937] border border-gray-700 text-white p-3 sm:p-4 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-sm sm:text-base"
          />
          <button
            type="submit"
            className="w-full bg-[#e5e7eb] hover:bg-white text-[#111827] font-bold py-3 sm:py-4 rounded-lg sm:rounded-xl transition-all text-sm sm:text-base"
          >
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginScreen />} />
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['SUPER-ADMIN', 'ADMIN']}>
          <Dashboard />
        </ProtectedRoute>}/>        
        <Route path="/folios-imss" element={<FoliosImss />}/>
        <Route path="/privados" element={<MainPrivados />}/>
        <Route path="/menu-operador" element={<MenuOperador />}/>
        <Route path="/configuracion" element={<MainConfig />}/>
        <Route path="/usuario_vista" element={<VistaUsuario/>}/>
        <Route path="/unidades_vista" element={<VistaUnidades/>}/>
        <Route path="/personal_vista" element={<VistaPersonal/>}/>
        <Route path="/aseguradora_vista" element={<VistaAseguradora/>}/>
        <Route path="/hospital_vista" element={<VistaHospital/>}/>
        <Route path="/lugar_vista" element={<VistaLugaresPf/>}/>
        <Route path="/activos" element={<VistaActivos/>}/>
        <Route path="/tipos_activos" element={<VistaTiposAct/>}/>
      </Routes>
    </Router>
  );
}

export default App;