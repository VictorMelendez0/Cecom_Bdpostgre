import React, { useEffect, useState } from 'react';
import { Ambulance, User } from 'lucide-react';
import { useAlertas } from '../../Context/AlertasContext';

const CardSeguimientoGen = ({ servicio, onPress, darkMode}) => {

  const estatus = servicio.estatus_servicio;

  const { alertas } = useAlertas();

  const alerta = alertas.some(
    item => item.id_servicios === servicio.id_servicios
  );




  // Definición de estilos por estado
  const estilosEstatus = {
    'NUEVO': {
      borde: 'border-l-red-600',
      texto: darkMode ? 'text-red-400' : 'text-red-700',
      fondo: darkMode ? 'bg-red-900/30' : 'bg-red-50'
    },
    'ASIGNADO': {
      borde: 'border-l-yellow-500',
      texto: darkMode ? 'text-yellow-400' : 'text-yellow-700',
      fondo: darkMode ? 'bg-yellow-900/30' : 'bg-yellow-50'
    },
    'EN_BASE' : {
      borde: darkMode ? 'border-l-teal-100' : 'border-l-teal-200',
      texto: darkMode ? 'text-teal-300' : 'text-teal-500',
      fondo: darkMode ? 'bg-teal-900/30' : 'bg-teal-50'
    },
    'EN_CAMINO' : {
      borde: darkMode ? 'border-l-cyan-500' : 'border-l-cyan-600',
      texto: darkMode ? 'text-cyan-500' : 'text-cyan-700',
      fondo: darkMode ? 'bg-cyan-900/30' : 'bg-cyan-50'
    },
    'EN_SERVICIO': {
      borde: 'border-l-blue-500',
      texto: darkMode ? 'text-blue-400' : 'text-blue-700',
      fondo: darkMode ? 'bg-blue-900/30' : 'bg-blue-50'
    },
    'EN_SITIO': {
      borde: 'border-l-emerald-500',
      texto: darkMode ? 'text-emerald-400' : 'text-emerald-700',
      fondo: darkMode ? 'bg-emerald-900/30' : 'bg-emerald-50'
    },
    'EN_TRASLADO': {
      borde: 'border-l-[#3DBD89]',
      texto: darkMode ? 'text-[#3DBD89]' : 'text-[#3DBD89]',
      fondo: darkMode ? 'bg-[#3DBD89]/30' : 'bg-[#3DBD89]/5'
    },
    'EN_DESTINO': {
      borde: 'border-l-emerald-500',
      texto: darkMode ? 'text-emerald-400' : 'text-emerald-700',
      fondo: darkMode ? 'bg-emerald-900/30' : 'bg-emerald-50'
    },   
    'FINALIZADO': {
      borde: 'border-l-[#6F27AA]',
      texto: darkMode ? 'text-[#AC6EDE]' : 'text-[#6F27AA]',
      fondo: darkMode ? 'bg-[#6F27AA]/15' : 'bg-[#6F27AA]/5'
    }    
  };

  const capitalize = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '';

  // Estilo por defecto si el estado no coincide
  const estiloActual = estilosEstatus[estatus] || {
    borde: 'border-l-gray-400',
    texto: darkMode ? 'text-gray-400' : 'text-gray-700',
    fondo: darkMode ? 'bg-gray-800' : 'bg-gray-50'
  };

  const manejarClic = () => {
    if (estatus === 'NUEVO') {
      onPress(servicio, 'MODAL_ASIGNAR');
    } else {
      onPress(servicio, 'MODAL_TIEMPOS');
    }
  };

  const tipoTrasladoMatch = servicio.observaciones?.match(/Tipo de traslado:\s*([^,]+)/i);
  const tipoTraslado = tipoTrasladoMatch ? tipoTrasladoMatch[1].trim() : null;

  const formatoHora = (hora) => {
    if(!hora) return '';
    return String(hora).trim().slice(0, 5);
  };

  return (
    <div 
      onClick={manejarClic}
      className={`w-full sm:w-99 max-w-full flex-shrink-0 border-l-4 p-3.5 sm:p-4 rounded-xl shadow-sm transition-all cursor-pointer 
        ${estiloActual.borde} 
        ${darkMode 
            ? 'bg-[#1e2533] text-gray-100' 
            : 'bg-white text-gray-800 border border-gray-100'}

        ${alerta ? 'alerta-salida-base' : ''} 
        `}
    >
      <div>
        <div className="flex justify-between items-center mb-2 sm:mb-3 gap-2 flex-wrap">
          <div className={`flex-shrink-0 px-2 py-0.5 rounded-md text-[8px] sm:text-[9px] font-black uppercase tracking-tighter ${estiloActual.fondo} ${estiloActual.texto}`}>
            ● {estatus}
          </div>
          <span className={`text-sm sm:text-base md:text-lg font-black tracking-tight truncate opacity-90 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
            # {servicio.folio?.slice(-4)}
          </span>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3 text-xs sm:text-sm">
          <p className="font-bold truncate flex-1 leading-tight" title={servicio.hospital_origen || servicio.origen}>
              {servicio.hospital_origen || servicio.origen}
          </p>
          <span className="text-gray-400 text-xs font-black shrink-0">→</span>
          <p className="font-bold truncate flex-1 leading-tight" title={servicio.hospital_destino || servicio.destino}>
              {servicio.hospital_destino || servicio.destino}
          </p>
        </div>

        <div className="flex flex-wrap gap-1 mb-2 sm:mb-3">
          <span className={`bg-gray-100 dark:bg-gray-700/30 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-bold flex items-center gap-0.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              <Ambulance className="w-3 h-3 text-red-500 opacity-80 shrink-0" />
              <span className="truncate">{servicio.clave_unidad || '---'}</span>
          </span>
          <span className="bg-gray-100 dark:bg-gray-700/30 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-bold truncate">
              {capitalize(servicio.tipo_servicio)}
          </span>
          {tipoTraslado && (
            <span className="bg-gray-100 dark:bg-gray-700/30 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-bold truncate">
                {tipoTraslado}
            </span>
          )}
          {servicio.operador && (
            <div className="w-full mt-1 bg-gray-50 dark:bg-gray-700/20 rounded-md p-1.5 border border-gray-100 dark:border-gray-700/50">
              <p className="text-[9px] sm:text-[10px] leading-tight truncate text-gray-500 dark:text-gray-400">
                <span className={`font-bold uppercase mr-1 ${darkMode ? 'text-white' : 'text-gray-950'}`}>Operador:</span>
                <span className={`font mr-1 truncate ${darkMode ? 'text-white' : 'text-gray-950'}`}>{servicio.operador}</span>
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-gray-100 dark:border-gray-700/50 pt-2 mb-2 sm:mb-3">
          <p className="text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400 truncate flex items-center gap-1" title={`${servicio.paciente_nombre} • ${servicio.paciente_diagnostico}`}>
              <User className={`w-3 h-3 opacity-80 shrink-0 ${darkMode ? 'text-blue-200' : 'text-blue-700' }`}/>
              <span className={`font-bold mr-1 truncate ${darkMode ? 'text-white' : 'text-gray-950'}`}>{servicio.paciente_nombre}</span>
              <span className="mx-1 opacity-100">•</span> 
              <span className={`truncate ${darkMode ? 'text-gray-200' : 'text-blue-600'}`}>{servicio.paciente_diagnostico}</span>
          </p>
        </div>
      </div>

      {/* Tiempos con scroll horizontal automático en pantallas pequeñas */}
      <div className="flex justify-between border-t border-gray-100 dark:border-gray-700/50 pt-2 sm:pt-3 gap-1 overflow-x-auto no-scrollbar">
        <TimeItem label="ACT" time={formatoHora(servicio.h_activacion)} darkMode={darkMode}/>
        <TimeItem label="ASIG" time={formatoHora(servicio.h_asignacion)} darkMode={darkMode}/>
        <TimeItem label="SAL_BAS" time={formatoHora(servicio.h_sal_base)} darkMode={darkMode}/>
        <TimeItem label="ORI" time={formatoHora(servicio.h_origen)} darkMode={darkMode} />
        <TimeItem label="INI" time={formatoHora(servicio.h_inicio)} darkMode={darkMode} />
        <TimeItem label="DES" time={formatoHora(servicio.h_destino)} darkMode={darkMode} />
        <TimeItem label="REG" time={formatoHora(servicio.h_regreso)} darkMode={darkMode} />
        <TimeItem label="LLE_REG" time={formatoHora(servicio.h_lleg_regreso)} darkMode={darkMode}/> 
        <TimeItem label="LLE_BAS" time={formatoHora(servicio.h_llegada)} darkMode={darkMode} />
        <TimeItem label="FIN" time={formatoHora(servicio.h_final)} darkMode={darkMode} />
      </div>
    </div>
  );
};

const TimeItem = ({ label, time, darkMode }) => (
  <div className="flex flex-col items-center shrink-0 min-w-[34px] sm:min-w-[32px]">
    <span className={`text-[7.5px] sm:text-[8px] font-black leading-none mb-1 text-center whitespace-nowrap ${darkMode ? 'text-gray-200' : 'text-gray-500'}`}>
      {label}
    </span>
    <span className={`text-[9.5px] sm:text-[11px] font-black whitespace-nowrap ${time === 'N/A' || !time ? 'opacity-40' : 'opacity-100'}`}>
      {time || 'N/A'}
    </span>
  </div>
);

export default CardSeguimientoGen;