import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, replace } from 'react-router-dom';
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
import VistaServicios from './Configuracion/Servicios/VistaServicios';
import MainAsignacion from './Admin/AsigUnidades/MainAsignacion';
import { AlertTriangle,  } from 'lucide-react';

import Notificacion_2 from './Sonidos/Notificacion_2.mp3';
import { AlertasProvider } from './Context/AlertasContext';

import SessionTimeout from './components/SessionTemp';


function LoginScreen() {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  useEffect(() =>{

    const token = localStorage.getItem("token");
    const rol = localStorage.getItem("user_role");

    if (!token) return;

    if ( rol === "SUPER-ADMIN" || rol === "ADMIN") {
      navigate("/dashboard", { replace: true});
    } else if (rol === "OPERADOR"){
      navigate("/menu-operador", {replace: true});
    }
  }, [navigate]);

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
        
        if (data.user.nombre_rol === 'SUPER-ADMIN' || data.user.nombre_rol === 'ADMIN'){
          navigate('/dashboard', {replace: true });
        } else if (data.user.nombre_rol === 'OPERADOR') {
          navigate('/menu-operador', {replace: true });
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

function AlertasGlobales({ alertas, setAlertas }){

  const alertasNotificadas = React.useRef(new Set());
  const sonidoHabilitadoRef = React.useRef(false);

  const obtenerAlertas = async () => {

    try {

      const response = await fetch('/api/alertas');

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {

        const nuevasAlertas = data.alertas || [];

        setAlertas(nuevasAlertas);

        for (const servicio of nuevasAlertas) {

          const id = servicio.id_servicios;

          if (alertasNotificadas.current.has(id)) {
            continue;
          }

          alertasNotificadas.current.add(id);


          if (sonidoHabilitadoRef.current) {

            const audio = new Audio(Notificacion_2);

            audio.volume = 1;

            audio.play()
              .catch(error => {
                console.error(
                  'No se pudo reproducir el sonido:',
                  error
                );
              });
          }

          if ('serviceWorker' in navigator) {

            try {

              const registration = 
                await navigator.serviceWorker.ready;
                
              await registration.showNotification(
                '⚠️ ALERTA DE SALIDA',
                {
                  body:
                    `${servicio.folio} - Unidad ${servicio.clave_unidad}\n` +
                    `Han transcurrido más de 20 minutos desde la asignacion`,
                  
                    tag: `Salida-${id}`
                }
              );

              console.log(
                'Notificación envida:',
                servicio.folio
              );

            } catch (error) {

              console.error(
                'Error mostrando notificacion:',
                error
              );
            }           
            
          }
          
        };

      }

    } catch (error) {

      console.error(
        'Error obteniendo alertas globales:',
        error
      );

    }
  };

  useEffect(() => {

    obtenerAlertas();

    const intervalo = setInterval(() => {
      obtenerAlertas();
    }, 10000);

    return () => clearInterval(intervalo);

  }, []);


  useEffect(() => {

    const activarSonido = async () => {

      if (sonidoHabilitadoRef.current) {
        return;
      }

      try {

        const audio = new Audio(Notificacion_2);

        audio.volume = 0;

        await audio.play();

        audio.pause();
        audio.currentTime = 0;

        sonidoHabilitadoRef.current = true;

        console.log('Sonido de alerta de habilitado');

        if ('Notification' in window) {

          const permiso =
            await Notification.requestPermission();

          console.log(
            'Permiso de notificaciones:',
            permiso
          );
        }

        document.removeEventListener(
          'pointerdown',
          activarSonido
        );

        document.removeEventListener(
          'keydown',
          activarSonido
        );
        
      } catch (error) {

        console.error(
          `No se pudo habilitar sonido`,
          error
        );
      }
    };

    document.addEventListener(
      'pointerdown',
      activarSonido
    );

    document.addEventListener(
      'keydown',
      activarSonido
    );

    return () => {

      document.removeEventListener(
        'pointerdown',
        activarSonido
      );

      document.removeEventListener(
        'keydown',
        activarSonido
      );
    };
  }, []);

  return (
    <>
      {alertas.length > 0 && (
        <div
          className="
            fixed top-5 right-5 z-[9999]
            w-[360px] max-w-[90vw]
            rounded-xl border shadow-2xl p-4
            bg-white border-red-200 text-gray-800
          "
        >

          <div className="flex items-start gap-3">

            <div className="text-red-500 animate-pulse">

              <AlertTriangle
                size={28}
                strokeWidth={2.5}
              />

            </div>

            <div className="flex-1">

              <p className="font-black text-red-500">
                ALERTA DE SALIDA
              </p>

              <p className="text-sm font-semibold mt-1">
                Se ha superado el tiempo permitido
                para la salida de la base o punto fijo.
              </p>

            </div>

          </div>

          <div className="mt-3 space-y-2">
            {alertas.map((servicio) => (

              <div
                key={servicio.id_servicios}
                className="p-3 rounded-lg border border-red-200 bg-red-50"
              >
                <div className="font-black">
                  {servicio.folio}
                </div>

                <div>

                  Unidad:{' '}

                  <span className="font-bold">
                    {servicio.clave_unidad || '---'}
                  </span>
                  
                </div>

                <div>

                  Asignación:{' '}
                  
                  <span className="font-bold">
                    {servicio.h_asignacion}
                  </span>

                </div>             

              </div>

            ))}
          </div>

        </div>
      )}

    </>
    
  );
}

function App() {

  const [alertas, setAlertas] = useState([])

  useEffect(()=> {

    if ('serviceWorker' in navigator) {

      navigator.serviceWorker
        .register('/service-worker.js')
        .then((registration) => {

          console.log(
            'Service worker registrado:',
            registration.scope
          );
        })
        .catch((error) => {

          console.error(
            'Error registrado Service Worker:',
            error
          );
        });
    }

  }, []);

  return (
    <Router>

      <SessionTimeout />

      <AlertasGlobales alertas={alertas} setAlertas={setAlertas} />

      <AlertasProvider alertas={alertas}>

        <Routes>
          <Route path="/" element={<LoginScreen />} />

          <Route 
            path="/dashboard" 
            element={
            <ProtectedRoute allowedRoles={['SUPER-ADMIN', 'ADMIN']}>
              <Dashboard />
            </ProtectedRoute>}
          />  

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
          <Route path="/servicios" element={<VistaServicios/>}/>
          <Route path="/asignar_unidad" element={<MainAsignacion/>}/>
        </Routes>

      </AlertasProvider>

      
    </Router>
  );
}

export default App;