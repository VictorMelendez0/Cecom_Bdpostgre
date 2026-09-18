import React, { useState, useEffect} from 'react';
import { X, Clock, ClipboardList, AlertTriangle, FilePen} from 'lucide-react';
import {  cancelarServicioImss, finalizarServicioImss, getAuditorias, 
          guardarTiempos, 
          modificarServicioImss 
} from '../../services/imssServices';

const Traslados_Tipos = [
    "Sencillo",
    "Redondo"
];

const Prioridad = [
    "Urgente",
    "Inmediata",
    "Código Infarto",
    "Código mater",
    "Progrmado"
];

const initialFormData = {
  //Horas
  h_activacion: '',
  h_asignacion: '',
  h_sal_base: '',
  h_origen: '',
  h_inicio: '',
  h_destino: '',
  h_regreso:'',
  h_lleg_regreso: '',
  h_llegada: '',
  h_final: '',

  //Nota
  nota: '',

  //Modificar
  prioridad: '',
  tipo_traslado: '',
  unidad: '',
  origen: '',
  destino: '',

  //cancelacion y finalizacion
  motivo: '',
  hora: '',
  fecha_cierre: ''
};

const Seguimiento = ({ isOpen, onClose, servicio, recargarDatos, darkMode, listaAsignaciones, listaHospitales }) => {

  const formatearParaInputTime = (valor) => {

    if (!valor || valor === 'N/A' || valor === ' ') return '';

    let str = String(valor).trim();

    if (str.includes('T')) {
      const date = new Date(str);

      if (!isNaN(date.getTime())) {
        return date.toLocaleTimeString('es-MX', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        });
      }
    }
    

    // Si ya viene HH:mm
    const formato24 = str.match(/^(\d{1,2}):(\d{2})$/);
    if (formato24) {
      return `${formato24[1].padStart(2, '0')}:${formato24[2]}`;
    }

    // Formato AM/PM
    const match = str.match(/(\d{1,2}):(\d{2})\s*([ap]\.?\s*m\.?)?/i);

    if (match) {
      let horas = parseInt(match[1], 10);
      const minutos = match[2];
      const meridiano = match[3]?.toLowerCase();

      if (meridiano) {
        if (meridiano.includes('p') && horas < 12) horas += 12;
        if (meridiano.includes('a') && horas === 12) horas = 0;
      }

      return `${horas.toString().padStart(2, '0')}:${minutos}`;
    }

    return '';
  };


  const [notaOriginal, setNotaOriginal] = useState("");
  const [confirmandoCancelacion, setConfirmandoCancelacion] = useState(false);
  const [confirmandoFinalizacion, setConfirmandoFinalizacion] = useState(false);
  const [unidadSeleccionada, setUnidadSeleccionada] = useState(null);
  const [motivoFin, setMotivoFin] = useState(null);

  
  const [isModifying, setIsModifying] = useState(false);
  const [modForm, setModForm] = useState({
    prioridad: servicio.prioridad || '',
    tipo_traslado: servicio.tipo_traslado || '',

    id_asignacion: servicio.id_asignacion || '',

    hospital_origen: servicio.hospital_origen || '',
    hospital_destino: servicio.hospital_destino || '',

    motivo: ''
  });

  const [cargando, setCargando] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [auditoria, setAuditoria] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  };


  const tipoTrasladoMatch = servicio.observaciones.match(/Tipo de traslado:\s*([^,]+)/i);
  const tipoTraslado = tipoTrasladoMatch ? tipoTrasladoMatch[1].trim() : null;

  const prioridadMatch = servicio.observaciones.match(/Prioridad:\s*([^,]+)/i);
  const prioridad = prioridadMatch ? prioridadMatch[1].trim() : null;

  const handleNotaChange = (e) => {
    const { name, value } = e.target;

    if (!value.startsWith(notaOriginal)) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  const handleUnidadChange = (e) => {
    const idAsignacion = Number(e.target.value);
    
    const infoAsignacion = listaAsignaciones.find(
      a => Number(a.id_asignacion) === idAsignacion
    );

    if (!infoAsignacion) {

      setModForm(prev => ({
        ...prev,
        id_asignacion: ''
      }));

      setUnidadSeleccionada(null);

      return;
    }

    setModForm(prev => ({
      ...prev,
      id_asignacion: infoAsignacion.id_asignacion
    }));
    

    setUnidadSeleccionada(infoAsignacion);
  };

  const handleHospitalChange = (e) => {
    
     const nombreHospital = e.target.value;

    setModForm(prev => ({
      ...prev,
      hospital_origen: nombreHospital
    }));
  };

  const handleHospitalDestinoChange = (e) => {
    
    const nombreHospital = e.target.value;

    setModForm(prev => ({
      ...prev,
      hospital_destino: nombreHospital
    }));
  };


  const establecerHoraActual = (fieldName) => {
    const ahora = new Date();
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    const horaFormateada = `${horas}:${minutos}`;

    setFormData((prev) => ({
      ...prev,
      [ fieldName ]: horaFormateada,
    }));    
  };

  const bitacora = auditoria;

  // Ajuste de overlay para móviles (centrado o pegado abajo)
  const overlayClass = "fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-4 bg-black/80 animate-in fade-in duration-300";
  
  // Modal: En móvil ocupa casi toda la pantalla y tiene scroll interno
  const modalClass = `w-full max-w-6xl h-full sm:h-auto max-h-[100vh] sm:max-h-[90vh] rounded-none sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden transform transition-all animate-in zoom-in-95 duration-300 ${
    darkMode ? 'bg-[#0b1120] border-x-0 sm:border border-gray-800' : 'bg-white border-x-0 sm:border border-gray-100'
  }`;
  
  const headerLabelClass = `text-[10px] font-bold uppercase tracking-wider ${darkMode ? 'text-white' : 'text-gray-700'}`;
  const sectionClass = `p-5 sm:p-6 ${darkMode ? 'border-b border-gray-800' : 'border-b border-gray-100'}`;
  const sectionTitleClass = `text-sm font-bold flex items-center gap-2 mb-5 uppercase tracking-widest ${darkMode ? 'text-white' : 'text-gray-700'}`;


  const handleActualizar = async () => {

    setCargando(true);

    try {

      const tiempos = {
        ACTIVACION: formData.h_activacion || null,
        ASIGNACION: formData.h_asignacion || null,
        SALIDA_BASE: formData.h_sal_base || null,
        LLEGADA_ORIGEN: formData.h_origen || null,
        INICIO_TRASLADO: formData.h_inicio || null,
        LLEGADA_DESTINO: formData.h_destino || null,
        REGRESO_ORIGEN: formData.h_regreso || null,
        LLEGADA_REGRESO: formData.h_lleg_regreso || null,
        LLEGADA_BASE: formData.h_llegada || null,
        FIN_SERVICIO: formData.h_final || null
      };

      const idServicio = servicio?.id_servicios;

      if (!idServicio) {
        throw new Error('No se encontro el Id del servicio');
      }

      const idAsignacion = servicio?.id_asignacion;

      if (!idAsignacion) {
        throw new Error('El servicio no tiene una asignacion asociada');
      }

      const datos = {
        id_asignacion: idAsignacion,
        tiempos
      };
      

      const resultado = await guardarTiempos(
        idServicio,
        datos
      );

      alert (
        `Registro guardado.\n\n`+
        `Último evento: ${resultado.ultimo_evento}\n`+
        `Estado del servicio: ${resultado.estatus_servicio}\n`+
        `Estado de asignación: ${resultado.estatus_asignacion}`
      );

      setIsModifying(false);

      onClose();

    } catch (error) {

      console.error(
        'Error al guardar tiempos:',
        error
      );

      alert(
        error.message ||
        'Error al guardar los tiempos del servicio'
      );

    } finally {
        setCargando(false);
        recargarDatos();
    }   

  };

  const handleModificar = async () => {

    setCargando(true);

    try {

      const idServicio = servicio?.id_servicios;

      if (!idServicio) {
        throw new Error('No se encontro el id del servicio');
      }

      const tiempos = {
          ACTIVACION: formData.h_activacion || null,
          ASIGNACION: formData.h_asignacion || null,
          SALIDA_BASE: formData.h_sal_base || null,
          LLEGADA_ORIGEN: formData.h_origen || null,
          INICIO_TRASLADO: formData.h_inicio || null,
          LLEGADA_DESTINO: formData.h_destino || null,
          REGRESO_ORIGEN: formData.h_regreso || null,
          LLEGADA_REGRESO: formData.h_lleg_regreso || null,
          LLEGADA_BASE: formData.h_llegada || null,
          FIN_SERVICIO: formData.h_final || null
      };

      const datos = {
        id_asignacion: modForm.id_asignacion,
        hospital_origen: modForm.hospital_origen,
        hospital_destino: modForm.hospital_destino,
        prioridad: modForm.prioridad,
        tipo_traslado: modForm.tipo_traslado,
        tiempos,
        motivo: modForm.motivo
      };

      if (!datos.id_asignacion) {
        throw new Error('Debes seleccionar una unidad');
      }

      if (!datos.hospital_origen) {
        throw new Error('Debes seleccionar un lugar de origen');
      }

      if (!datos.hospital_destino) {
        throw new Error('Debes seleccionar el hospital de destino');
      }

      if (!datos.motivo || !datos.motivo.trim()) {
        throw new Error('Debes indicar el motivo de la modificación');
      }

      const resultado = await modificarServicioImss(
        idServicio,
        datos
      );

      console.log(
        'Respuesta modificacion:',
        resultado
      );

      alert(
        `Servicio modificado correctamente.\n\n` +
        `Ultimo evento: ${resultado.ultimo_evento}\n` +
        `Estado: ${resultado.estatus_servicio}`
      );

      setIsModifying(false);

      setModForm(prev => ({
        ...prev,
        motivo: ''
      }));

      onClose();

    } catch (error) {

      console.error(
        'Error al modificar servicio:',
        error
      );

      alert(
        error.message ||
        'Error al modificar el servicio'
      );

    } finally {

      setCargando(false);
      recargarDatos();

    }
  };

    const iniciarCancelacion = () => {
      setConfirmandoCancelacion(true);
    };
    
    const Cancelacion = async () => {
      if (!servicio?.id_servicios) {
        alert('No se encontro el servicio');
        return;
      }        
      
      if(!formData.motivo
        || !formData.motivo.trim()
      ) {
        alert('Debes indicar el motivo de cancelación');
        return;
      }

      try {

        setCargando(true);

        const ahora = new Date();

        const hora = ahora.toTimeString().slice(0, 5);

        const fecha_cierre = ahora.toISOString();

        const formDataCancelacion = {
          motivo: formData.motivo.trim(),
          hora,
          fecha_cierre
        };

        const resultado = await cancelarServicioImss(
          servicio.id_servicios,
          formDataCancelacion
        );

        console.log(
          'Respuesta cancelación:', 
          resultado
        );

        if (!resultado.success) {
          throw new Error(
            resultado.message ||
            'No se pudo cancelar el servicio'
          );
        }

        alert('Canelacion realizada con exito');

        onClose();

      } catch (error) {

        console.error(
          'Error al cancelar servicio:', 
          error
        );

        alert(
          error.message ||
          'Error al intentar cancelar el servicio'
        );

      } finally {

        setCargando(false);
      }
    };


    const iniciarFinalizacion = () => {
      setConfirmandoFinalizacion(true);
    };

    const Finalizar = async () => {
      
      if (!servicio?.id_servicios) {
        alert('No se encontro el servicio');
        return;
      }

      if (!formData.motivo
        || !formData.motivo.trim()
      ) {
        alert('Debes indicar el motivo de finalizacion');
        return;
      }

      try{

        setCargando(true);

        const ahora = new Date();

        const hora = ahora.toTimeString().slice(0, 5);

        const fecha_cierre = ahora.toISOString();

        const formDataFinalizar = {
          motivo: formData.motivo.trim(),
          hora,
          fecha_cierre
        };

        const resultado = await finalizarServicioImss(
          servicio.id_servicios,
          formDataFinalizar
        );

        console.log(
          'Respuesta finalizacion:',
          resultado
        );

        if (!resultado.success) {
          throw new Error(
            resultado.message ||
            'No se pudo finalizar el servicio'
          );
        }

        alert ('Finalizacion realizada con exito');

        onClose();

      } catch (error) {

        console.error(
          'Error al finalizar servicio',
          error
        );

        alert(
          error.message || 
          'Error al intentar finalizar el servicio'
        );

      } finally {
        setCargando(false);
      }

    };
  
    useEffect(() => {
      if (servicio && isOpen) {
        // Sincronizamos el estado local con los nuevos datos del servicio
        
        setFormData({
          h_activacion: formatearParaInputTime(servicio.h_activacion),
          h_asignacion: formatearParaInputTime(servicio.h_asignacion),
          h_sal_base: formatearParaInputTime(servicio.h_sal_base),
          h_origen: formatearParaInputTime(servicio.h_origen),
          h_inicio: formatearParaInputTime(servicio.h_inicio),
          h_destino: formatearParaInputTime(servicio.h_destino),
          h_regreso: formatearParaInputTime(servicio.h_regreso),
          h_lleg_regreso: formatearParaInputTime(servicio.h_lleg_regreso),
          h_llegada: formatearParaInputTime(servicio.h_llegada),
          h_final: formatearParaInputTime(servicio.h_final),

          //nota
          nota: servicio.observaciones_servicio,

        });

        setNotaOriginal(servicio.observaciones_servicio || '')        
        

        setModForm({
          prioridad: prioridad || '',
          tipo_traslado: tipoTraslado || '',

          id_asignacion: servicio.id_asignacion || '',
            
          hospital_origen: servicio.hospital_origen || '',
          hospital_destino: servicio.hospital_destino || '',

          motivo: ''
        });
      }
    }, [servicio, isOpen]); 

    useEffect(() => {

      if (!isOpen || !servicio?.id_servicios) {
        return;
      }

      const cargarAuditoria = async () => {

        try {

          const resultado = await getAuditorias(
            servicio.id_servicios
          );

          if (resultado.success) {
            setAuditoria(resultado.auditoria || []);
          } else {
            setAuditoria([]);
          }

        } catch (error) {

          console.error(
            'Error al obtener auditoria:',
            error
          );

          setAuditoria([]);
        }
      };

      cargarAuditoria();
    }, [isOpen, servicio.id_servicios]);



    if (!isOpen || !servicio) return null;


    return (
      <div className={overlayClass} onClick={onClose}>
        <div className={modalClass} onClick={(e) => e.stopPropagation()}>
          
          {/* === TOPBAR: Se mantiene intacto según tu petición === */}
          <div className={`p-4 sm:p-5 flex items-start justify-between border-b shrink-0 ${darkMode ? 'bg-[#1e293b] border-white/10' : 'bg-gray-100 border-gray-200'}`}>
            <div className="flex-1 grid grid-cols-2 md:grid-cols-6 gap-x-4 gap-y-3">
              <div className="flex flex-col min-w-0">
                <span className={headerLabelClass}>Folio</span>
                <span className={`text-[11px] sm:text-sm font-extrabold font-mono px-2 py-0.5 rounded self-start 
                  ${darkMode ? 'text-white bg-white/20' : 'text-white bg-slate-800/80'}`}>
                  {servicio.folio?.replace('IMSS-', '') || 'IMSS-0000-0000'}
                </span>
              </div>
              <HeaderItem label="UNIDAD" value={servicio.clave_unidad || 'Pendiente'} darkMode={darkMode} />
              <HeaderItem label="ORIGEN" value={servicio.hospital_origen || '---'} darkMode={darkMode} />
              <HeaderItem label="DESTINO" value={servicio.hospital_destino || '---'} darkMode={darkMode} />
              <HeaderItem label="TRASLADO" value={tipoTraslado || '---'} darkMode={darkMode} />
              <div className="flex flex-col min-w-0">
                <span className={headerLabelClass}>Prioridad</span>
                <span className={`text-xs font-bold leading-tight ${
                  prioridad === 'Urgente' ? 'text-red-500' : 'text-emerald-500'
                }`}>{prioridad || 'Normal'}</span>
              </div>
            </div>
            <button onClick={onClose} 
              className={`p-1.5 -mt-1 rounded-full transition-colors cursor-pointer 
                ${darkMode
                    ? 'text-white hover:bg-gray-600'
                    : 'text-gray-800 hover:bg-gray-300'
            }`}>
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* === BODY: Scroll independiente para móvil === */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 sm:gap-8">
              
              <div className="xl:col-span-2 space-y-6 sm:space-y-8">
                {/* Tiempos: 1 col en móvil, 2 en tablet, 4 en desktop */}
                <section className="space-y-4">
                  <h3 className={sectionTitleClass}>
                    <Clock className="w-4 h-4 text-blue-500" /> Tiempos del Servicio
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 ">
                    <TimeInput label="Activación" name='h_activacion' value={formData.h_activacion || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={false}/>
                    <TimeInput label="Asignación" name='h_asignacion' value={formData.h_asignacion || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={false}/>
                    <TimeInput label="Salida de Base" name='h_sal_base' value={formData.h_sal_base || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={false}/>
                    <TimeInput label="Llegada al origen" name='h_origen' value={formData.h_origen || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={false}/>
                    <TimeInput label="Inicio de traslado" name='h_inicio' value={formData.h_inicio || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={false}/>
                    <TimeInput label="Llegada a destino" name='h_destino' value={formData.h_destino || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={false}/>
                    <TimeInput label="Regreso a origen" name='h_regreso' value={formData.h_regreso || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={false}/>
                    <TimeInput label="Llegada a origen (redondo)" name='h_lleg_regreso' value={formData.h_lleg_regreso || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={false}/>
                    <TimeInput label="Llegada a base" name='h_llegada' value={formData.h_llegada || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={false}/>
                    <TimeInput label="Fin de servicio" name='h_final' value={formData.h_final || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={false}/>  
                  </div>
                </section>

                <section className="space-y-3">
                  <label className={headerLabelClass}>
                    <FilePen className="w-3.5 h-3.5 text-blue-500" /> Nota de seguimiento 
                  </label>
                    <textarea 
                      rows="4" 
                      name='nota'
                      className={`w-full px-4 py-3 text-sm rounded-lg border resize-none transition-all outline-none
                        ${darkMode ? 'bg-gray-800/50 border-gray-700 text-white focus:border-blue-500' : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-400'}`}
                      placeholder="Escribir actualización..."
                      value={formData.nota || ''}
                      onChange={handleNotaChange}
                    />
                </section>
              </div>

              {/* Bitácora */}
              <aside className={`p-5 rounded-2xl border ${darkMode ? 'bg-gray-900/40 border-gray-800' : 'bg-gray-50 border-gray-100'}`}>
                <h3 className={sectionTitleClass}><ClipboardList className="w-4 h-4 text-amber-500" /> Bitácora Operativa</h3>
                <div className="space-y-6 h-auto sm:max-h-[400px] overflow-y-auto font-mono text-[11px] pr-2 custom-scrollbar">
                  {bitacora.length > 0 ? (
                    bitacora.map((entry, index) => (
                      <div 
                        key={entry.id_auditoria} 
                        className="flex gap-4 relative animate-in slide-in-from-left duration-300"
                      >
                        {index < bitacora.length - 1 && (
                          <div 
                            className={`absolute left-[5px] top-4 bottom-[-24px] w-[1px] 
                              ${darkMode 
                                ? 'bg-gray-700' 
                                : 'bg-gray-200'
                              } opacity-20`} 
                          />
                        )}

                        <div className="w-[11px] h-[11px] rounded-full bg-blue-500/50 border border-blue-500 mt-1 shrink-0 z-10" />

                        <div>

                          <p className={`text-[9px] mb-0.5 font-sans
                              ${darkMode 
                                ? 'text-white'
                                : 'text-gray-600' 
                              }
                          `}>
                            {new Date(entry.fecha_hora).toLocaleString('es-MX', {
                              dateStyle: 'short',
                              timeStyle: 'short'
                            })}
                          </p>

                          <p 
                            className={`font-bold leading-tight 
                              ${darkMode 
                                ? 'text-gray-200' 
                                : 'text-gray-800'}`}
                          >
                            <span 
                              className="text-blue-400"
                            >
                              {entry.accion}
                            </span>
                          </p>

                          <p
                            className={`mt-1 text-[10px] 
                              ${darkMode
                                ? 'text-white'
                                : 'text-gray-900'
                              }`}
                          >
                            {entry.descripcion}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 italic text-center py-10">No hay registros aún</p>
                  )}
                </div>
              </aside>
            </div>
          </div>

          {/* === FOOTER: Botones apilados en móvil === */}
          <div className={`p-4 sm:p-6 flex flex-col sm:flex-row justify-end gap-3 border-t shrink-0 ${darkMode ? 'border-gray-800 bg-[#0b1120]' : 'border-gray-100 bg-gray-50'}`}>
            <button 
              onClick={handleActualizar} 
              className={`order-1 sm:order-3 w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-black 
                ${darkMode ? 'text-white bg-blue-900 hover:bg-blue-800' : 'text-white bg-slate-700 hover:bg-slate-500'}`}
            >
              Guardar
            </button>
            <div className="order-2 sm:order-2 flex gap-3 w-full sm:w-auto"> 

              <button 
                onClick={iniciarCancelacion} 
                className={`flex-1 sm:flex-none px-4 py-3 rounded-xl text-xs font-bold transition-colors cursor-pointer
                ${darkMode
                  ? 'border border-red-500/50 text-red-500/80 bg-red-900/25 hover:bg-red-900/40'
                  : 'border border-red-500/20 text-red-500 bg-red-500/5 hover:bg-red-500/10'
              }`}>
                Cancelar
              </button>
              <button 
                onClick={iniciarFinalizacion} 
                className={`flex-1 sm:flex-none px-4 py-3 rounded-xl text-xs font-bold transition-colors cursor-pointer
                ${darkMode
                  ? 'border border-amber-500/50 text-amber-500/80 bg-amber-900/25 hover:bg-amber-900/40'
                  : 'border border-amber-500/20 text-amber-500 bg-amber-500/5 hover:bg-amber-500/10'
              }`}>
                Finalizar
              </button>
              <button 
                onClick={() => setIsModifying(true)} 
                className={`flex-1 sm:flex-none px-4 py-3 rounded-xl text-xs font-bold transition-colors cursor-pointer
                ${darkMode
                  ? 'border border-[#708A8A]/80 text-[#708A8A]/90 bg-[#708A8A]/10 hover:bg-[#708A8A]/20'
                  : 'border border-[#708A8A]/20 text-[#708A8A] bg-[#708A8A]/5 hover:bg-[#708A8A]/10'
              }`}>
                Modificar
              </button>

            </div>
            <button 
              onClick={onClose} 
              className={`order-3 sm:order-1 w-full sm:w-auto px-5 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer
              ${darkMode
                ? 'text-white hover:bg-gray-800'
                : 'text-gray-500 hover:bg-gray-800/10'
            }`}>
              Cerrar
            </button>     
          </div>
        </div>
        {confirmandoCancelacion && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/70 animate-in fade-in duration-200" onClick={(e) => e.stopPropagation()}>
            <div className={`w-full max-w-md rounded-2xl p-6 shadow-2xl ${darkMode ? 'bg-[#1e293b] border border-gray-700' : 'bg-white'}`} onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-3 mb-4 text-amber-500">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="text-lg font-bold">CANCELAR SERVICIO</h3>
              </div>
              
              <p className={`text-sm mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                ¿Estás seguro de cancelar este folio? Esta acción es irreversible.
              </p>

              <div className="mb-4">
                <label  htmlFor='motivo' 
                  className={`block text-xs font-semibold mb-1.5`}>
                  Motivo de la cancelación
                </label>
                <textarea
                  rows={3}
                  name='motivo'
                  value={formData.motivo}
                  onChange={handleChange}
                  placeholder="Escribe aquí la razón..."
                  className={`w-full text-sm p-3 rounded-xl border resize-none focus:outline-none focus:ring-2 focus:ring-red-500 transition-all ${
                    darkMode 
                      ? 'bg-[#0f172a] text-white border-gray-600 placeholder-gray-500 focus:border-red-500' 
                      : 'bg-gray-50 text-gray-800 border-gray-200 placeholder-gray-400 focus:border-red-500'}`}
              />
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={(e) =>{
                    e.stopPropagation();
                    setConfirmandoCancelacion(false);
                  }}
                  className={`flex-1 py-3 rounded-xl font-bold text-xs cursor-pointer hover:bg-gray-500 ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}
                >
                  Regresar
                </button>
                <button 
                  onClick={Cancelacion}
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-all cursor-pointer"
                >
                  Sí, cancelar
                </button>
              </div>
            </div>
          </div>
        )}
        {confirmandoFinalizacion && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/70 animate-in fade-in duration-200" onClick={(e) => e.stopPropagation()}>
            <div className={`w-full max-w-md rounded-2xl p-6 shadow-2xl ${darkMode ? 'bg-[#1e293b] border border-gray-700' : 'bg-white'}`} onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-3 mb-4 text-amber-500">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="text-lg font-bold">FINALIZAR SERVICIO</h3>
              </div>
              
              <p className={`text-sm mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                ¿Estás seguro de finalizar este folio? Esta acción es irreversible.
              </p>

              <div className="mb-4">
                <label  
                  htmlFor='motivo' 
                  className={`block text-xs font-semibold mb-1.5 ${
                    darkMode ? 'text-gray-400' : 'text-gray-500'}
                `}>
                    Motivo de la Finalización
                </label>
                <textarea
                  rows={3}
                  name='motivo'
                  value={formData.motivo}
                  onChange={handleChange}
                  placeholder="Escribe aqui la razon..."
                  className={`w-full text-sm p-3 rounded-xl border resize-none focus:outline-none focus:ring-2 focus:ring-red-500 transition-all ${
                    darkMode 
                      ? 'bg-[#0f172a] text-white border-gray-600 placeholder-gray-500 focus:border-red-500' 
                      : 'bg-gray-50 text-gray-800 border-gray-200 placeholder-gray-400 focus:border-red-500'}`}
                />
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={(e) =>{
                    e.stopPropagation();
                    setConfirmandoFinalizacion(false);
                  }}
                  className={`flex-1 py-3 rounded-xl font-bold text-xs cursor-pointer hover:bg-gray-500 ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}
                >
                  Regresar
                </button>
                <button 
                  onClick={Finalizar}
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-all cursor-pointer"
                >
                  Sí, finalizar
                </button>
              </div>
            </div>
          </div>
        )}
        {isModifying && (
          <div 
            className="fixed inset-0 z-[130] flex items-center justify-center p-0 sm:p-4 bg-black/80 animate-in fade-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div 
              className={`w-full max-w-4xl h-full sm:h-auto max-h-[100vh] sm:max-h-[90vh] rounded-none sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 ${
                darkMode ? 'bg-[#1e293b] border-x-0 sm:border border-gray-700' : 'bg-white border-x-0 sm:border border-gray-100'
              }`}
              onClick={(e) => e.stopPropagation()}
            >

              {/* Header - Ajustado para ser más compacto en móvil */}
              <div className={`p-4 sm:p-5 flex items-center justify-between border-b shrink-0 ${darkMode ? 'border-gray-700 bg-gray-900/20' : 'border-gray-100 bg-gray-50/50'}`}>
                <h2 className={`text-base sm:text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>Modificar servicio</h2>
                <button 
                  onClick={() => setIsModifying(false)} 
                  className={`p-2 hover:bg-gray-500/10 rounded-full transition-colors cursor-pointer
                    ${darkMode
                      ? 'text-white hover:bg-gray-600'
                      : 'text-gray-500'
                    }
                  `}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body - Padding ajustable y scroll mejorado */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 sm:space-y-8">
                
                {/* Sección: Datos del Servicio */}
                <section className="space-y-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-blue-500 flex items-center gap-2">
                    <ClipboardList className="w-4 h-4" /> Datos del Servicio
                  </h3>
                  {/* Grid: 1 columna en móvil, 3 en tablet/PC */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label 
                        className="text-[10px] font-bold uppercase"
                      >
                        Prioridad
                      </label>
                      <select 
                        value={modForm.prioridad}
                        onChange={(e) => setModForm({...modForm, prioridad: e.target.value})}
                        className={`w-full p-3 rounded-xl border text-sm outline-none appearance-none ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'}`}
                      >
                        {Prioridad.map((opcion, index) => (
                            <option key={index} value={opcion} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                {opcion}
                            </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label 
                        className="text-[10px] font-bold uppercase"
                      >
                        Tipo de traslado
                      </label>
                      <select 
                        value={modForm.tipo_traslado}
                        onChange={(e) => setModForm({...modForm, tipo_traslado: e.target.value})}
                        className={`w-full p-3 rounded-xl border text-sm outline-none appearance-none ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'}`}
                      >
                        {Traslados_Tipos.map((opcion, index) => (
                            <option key={index} value={opcion} className={darkMode ? 'bg-[#111827]' : 'bg-white text-gray-900'}>
                                {opcion}
                            </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label 
                        className="text-[10px] font-bold uppercase"
                      >
                        Unidad
                      </label>
                      <select 
                        value={modForm.id_asignacion}
                        onChange={handleUnidadChange}
                        className={`w-full p-3 rounded-xl border text-sm outline-none appearance-none ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'}`}
                      >
                        <option value="">Seleccionar unidad</option>
                        {listaAsignaciones.map((asig) => {
                          const Disponible = asig.estatus === 'activa';

                          const textoEstatus = Disponible ? "Disponible" : "Ocupada";

                          const colorTexto = Disponible
                          ? darkMode
                              ? "text-emerald-600 font-medium"
                              : "text-emerald-700"
                          : darkMode
                              ? "text-rose-600 opacity-70"
                              : "text-rose-700 opacity-70";
                            
                          return (
                            <option 
                              key={asig.id_asignacion} 
                              value={asig.id_asignacion} 
                              disabled={!Disponible}
                              className={`${colorTexto}`}>
                              {asig.clave_unidad}-{textoEstatus}
                            </option>
                          );                        
                        })}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label 
                        className="text-[10px] font-bold uppercase"
                      >
                        Origen
                      </label>
                      <select 
                        value={modForm.hospital_origen}
                        onChange={handleHospitalChange}
                        className={`w-full p-3 rounded-xl border text-sm outline-none appearance-none ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'}`}
                      >
                        <option value="">Seleccionar hospital</option>
                        {listaHospitales?.map((hospital) => {
                        
                          const nombre = hospital.nombre; 
                          return (
                            <option key={hospital.id_hospital} value={nombre}>
                              {nombre}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase">
                        Destino
                      </label>
                      <select 
                        value={modForm.hospital_destino}
                        onChange={handleHospitalDestinoChange}
                        className={`w-full p-3 rounded-xl border text-sm outline-none appearance-none ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'}`}
                      >
                        <option value="">Seleccionar hospital</option>
                        {listaHospitales?.map((hospital) => {
                        
                          const nombre = hospital.nombre; 
                          return (
                            <option key={hospital.id_hospital} value={nombre}>
                              {nombre}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>
                </section>

                {/* Sección: Tiempos - Grid adaptable */}
                <section className="space-y-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-blue-500 flex items-center gap-2">
                    <Clock className="w-4 h-4" /> Tiempos del Servicio
                  </h3>
                  <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-4">
                    <TimeInput label="Activación" name='h_activacion' value={formData.h_activacion || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={true }/>
                    <TimeInput label="Asignación" name='h_asignacion' value={formData.h_asignacion || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={true }/>
                    <TimeInput label="Salida de Base" name='h_sal_base' value={formData.h_sal_base || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={true}/>
                    <TimeInput label="Llegada al origen" name='h_origen' value={formData.h_origen || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={true}/>
                    <TimeInput label="Inicio de traslado" name='h_inicio' value={formData.h_inicio || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={true}/>
                    <TimeInput label="Llegada a destino" name='h_destino' value={formData.h_destino || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={true}/>
                    <TimeInput label="Regreso a origen" name='h_regreso' value={formData.h_regreso || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={true}/>
                    <TimeInput label="Llegada a origen (redondo)" name='h_lleg_regreso' value={formData.h_lleg_regreso || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={true}/>
                    <TimeInput label="Llegada a base" name='h_llegada' value={formData.h_llegada || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={true}/>
                    <TimeInput label="Fin de servicio" name='h_final' value={formData.h_final || ""} onChange={handleChange} onClick={establecerHoraActual} darkMode={darkMode} showClear={true}/>  
                  </div>
                </section>

                {/* Sección: Nota */}
                <section className="space-y-1.5 pb-4">
                  <label className="text-[10px] text-blue-500 font-bold uppercase flex items-center gap-2">
                    <FilePen className='w-4 h-4'/>
                    Nota de modificación</label>
                  <textarea 
                    rows="3"
                    placeholder="Motivo de la modificación..."
                    value={modForm.motivo}
                    onChange={(e) => setModForm({...modForm, motivo: e.target.value})}
                    className={`w-full p-3 rounded-xl border text-sm outline-none resize-none transition-all ${
                      darkMode ? 'bg-gray-800 border-gray-700 text-white focus:border-blue-500' : 'bg-gray-50 border-gray-200 focus:border-blue-400'
                    }`}
                  />
                </section>
              </div>

              {/* Footer - Botones apilados en móvil, lado a lado en PC */}
              <div className={`p-4 sm:p-6 flex flex-col sm:flex-row justify-end gap-3 border-t shrink-0 ${darkMode ? 'bg-gray-900/80 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
                <button 
                  onClick={handleModificar}
                  className="w-full sm:w-auto order-1 sm:order-2 px-8 py-3 rounded-xl text-sm font-black text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-900/20 active:scale-95 transition-all cursor-pointer"
                >
                  Guardar cambios
                </button>
                <button 
                  onClick={() => {
                    setIsModifying(false)}}
                  className={`w-full sm:w-auto order-2 sm:order-1 px-8 py-3.5 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                    darkMode ? 'border-gray-700 text-gray-400 hover:bg-gray-800' : 'border-gray-200 text-gray-500 hover:bg-white'
                  }`}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

const TimeInput = ({ label, name, value, onChange, onClick, darkMode, showClear }) => (
  <div className="flex flex-col gap-1.5 w-full">
    <div className="flex justify-between items-center">
      <label className={`text-[9px] font-bold uppercase tracking-widest 
        ${darkMode ? 'text-white' : 'text-gray-900'}`} >
          {label}
      </label>
      {/* Solo muestra el botón si showClear es true y hay un valor */}
      {showClear && value && (
        <button 
          onClick={(e) => { 
            e.preventDefault();
            e.stopPropagation(); 
            onChange({ target: {name, value: ""} }); 
          }}
          className="text-[9px] font-bold text-red-400 hover:text-red-500 uppercase cursor-pointer z-30"
        >
          Limpiar
        </button>
      )}
    </div>
    <div className="relative flex items-center">
      <input 
        type="time" 
        name={name}
        value={value || ""} 
        onChange={onChange}
        className={`w-full px-4 py-3 text-sm rounded-xl border transition-all outline-none pr-12
          ${darkMode ? 'bg-gray-800 border-gray-700 text-white focus:border-blue-500 [color-scheme:dark]' 
                     : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-400 [color-scheme:light]'} 
          [&::-webkit-calendar-picker-indicator]:hidden`} 
      />
      <div 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (onClick) onClick(name);
        }} 
        onMouseDown={(e) => e.stopPropagation()}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 cursor-pointer text-gray-400 hover:text-blue-500 transition-colors z-[50]"
      >
        <Clock className="w-[18px] h-[18px]" strokeWidth={2.5} />
      </div>
    </div>
  </div>
);

const HeaderItem = ({ label, value, darkMode }) => (
  <div className="flex flex-col min-w-0">
    <span className={`text-[10px] font-bold uppercase tracking-wider mb-0.5 ${darkMode ? 'text-gray-100' : 'text-gray-500'}`}>{label}</span>
    <span className={`text-[11px] sm:text-xs font-semibold leading-tight truncate ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>{value}</span>
  </div>
);

export default Seguimiento;