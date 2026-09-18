import React, { useEffect, useState } from "react";
import {
  X,
  Ambulance,
  UserCog,
  Stethoscope,
  BriefcaseMedical,
  FileText,
  Bot,
  CheckCircle2,
} from "lucide-react";
import { getAsignaciones } from "../../services/asignacionService";
import { obtenerPersonal } from "../../services/personalService";
import { getActivos } from "../../services/activosService";
import { asignarUnidadImss } from "../../services/imssServices";

const initialFormData = {
  id_asignacion: "",
  id_unidad: "",
  operador: "",
  paramedico: "",
  medico: "",
  extra: [],
  observaciones: "",
  hora_asignacion: "",
};

const AsignarUnidad = ({
  isOpen,
  onClose,
  servicio,
  darkMode,
  recargarDatos,
}) => {
  const inputClass = `px-3 py-2 text-xs rounded-lg border transition-all outline-none w-full
		${
      darkMode
        ? "bg-gray-800 border-gray-700 text-gray-300 focus:border-blue-500"
        : "bg-white border-gray-100 text-gray-800 focus:border-blue-400"
    }`;

  const labelClass = `text-[10px] font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5
		${darkMode ? "text-gray-500" : "text-gray-400"}`;

  const iconClass = `w-3.5 h-3.5 opacity-60`;

  const [cargando, setCargando] = useState(false);

  const [formData, setFormData] = useState(initialFormData);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const [asignaciones, setAsignaciones] = useState([]);
  const [personal, setPersonal] = useState([]);
  const [extras, setExtras] = useState([]);
  const [extrasOriginales, setExtrasOriginales] = useState([]);

  const tipoTrasladoMatch = servicio.observaciones.match(
    /Tipo de traslado:\s*([^,]+)/i,
  );
  const tipoTraslado = tipoTrasladoMatch ? tipoTrasladoMatch[1].trim() : null;

  const prioridadMatch = servicio.observaciones.match(/Prioridad:\s*([^,]+)/i);
  const prioridad = prioridadMatch ? prioridadMatch[1].trim() : null;

  const handleUnidadChange = (e) => {
    const idAsignacion = Number(e.target.value);

    const asignacion = asignaciones.find(
      (a) => a.id_asignacion === idAsignacion,
    );

    if (!asignacion) return;

    const operador = asignacion.personal.find((p) => p.id_rol === 1);
    const paramedico = asignacion.personal.find((p) => p.id_rol === 3);
    const medico = asignacion.personal.find((p) => p.id_rol === 2);
    const extras = asignacion.equipos
      .filter((e) => e.id_tipo_activo === 8 || e.id_tipo_activo === 9)
      .map((e) => e.id_activo);

    setExtrasOriginales(extras);

    setFormData((prev) => ({
      ...prev,
      id_asignacion: asignacion.id_asignacion,
      id_unidad: asignacion.id_unidad,
      operador: operador?.nombre_personal,
      paramedico: paramedico?.nombre_personal,
      medico: medico?.id_personal,
      extra: extras,
    }));
  };

  const handleMedicoChange = (e) => {
    const personalId = Number(e.target.value);

    setFormData((prev) => ({
      ...prev,
      medico: personalId,
    }));
  };

  const handleActualizar = async () => {
    if (cargando) return;

    try {
      setCargando(true);

      const insertar = formData.extra.filter(
        (id) => !extrasOriginales.includes(id),
      );

      const eliminar = extrasOriginales.filter(
        (id) => !formData.extra.includes(id),
      );

      const hora_asig = new Date().toLocaleTimeString();

      const response = await asignarUnidadImss(servicio.id_servicios, {
        id_asignacion: formData.id_asignacion,
        medico: formData.medico,
        observaciones: formData.observaciones,
        insertar,
        eliminar,
        hora_asignacion: hora_asig
      });

      if (response.success) {
        alert(response.message);
      }
    } catch (error) {
      console.error(error);

      alert(error.message || "Error al asignar unidad");
    } finally {
      setCargando(false);
      onClose();
      recargarDatos();
    }
  };

  const cargarAsignaciones = async () => {
    try {
      const data = await getAsignaciones();

      if (data.success) {
        const activas = data.asignaciones.filter(
          (a) => a.estatus === "activa" || a.estatus === "en_servicio",
        );
        setAsignaciones(activas);
        console.log(activas);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const cargarPersonal = async () => {
    try {
      const data = await obtenerPersonal();

      if (data.success) {
        setPersonal(data.personal);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const cargarExtras = async () => {
    try {
      const data = await getActivos();

      if (data.success) {
        const soloExtras = data.material.filter(
          (a) => a.id_activo === 9 || a.id_activo === 8,
        );
        setExtras(soloExtras);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const cargarTodo = async () => {
      setCargando(true);
      try {
        await Promise.all([
          cargarAsignaciones(),
          cargarPersonal(),
          cargarExtras(),
        ]);
      } catch (error) {
        console.error("Error al cargar datos:", error);
      } finally {
        setCargando(false);
      }
    };
    cargarTodo();
  }, []);

  if (!isOpen || !servicio) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 animate-in fade-in duration-300">
      <div
        className={`w-full max-w-4xl h-[90vh] sm:h-auto rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden transform transition-all animate-in slide-in-from-bottom sm:zoom-in-95 duration-300
        ${darkMode ? "bg-[#0f172a]" : "bg-[#f4f6f8]"}`}
      >
        {/* HEADER: Colores invertidos (Oscuro con texto blanco) */}
        <div
          className={`flex justify-between items-center p-4 sm:p-6 border-b border-white/10 bg-[#1e293b]`}
        >
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white">
              Asignar unidad
            </h2>
            <p className="text-[10px] sm:text-xs text-blue-400 font-bold uppercase tracking-widest">
              Folio IMSS: {servicio.folio?.slice(-4) || "---"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors text-gray-400 hover:bg-white/10 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {/* Información del Folio */}
          <div
            className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 sm:gap-4 p-4 rounded-xl mb-6
            ${
              darkMode
                ? "bg-gray-800/40 border border-gray-700"
                : "bg-white border border-gray-100 shadow-inner"
            }`}
          >
            <InfoItem
              label="FOLIO"
              value={servicio.folio?.slice(-4) || "---"}
              darkMode={darkMode}
            />
            <InfoItem
              label="PACIENTE"
              value={servicio.paciente_nombre || "---"}
              darkMode={darkMode}
            />
            <InfoItem
              label="ORIGEN"
              value={servicio.hospital_origen || "---"}
              darkMode={darkMode}
            />
            <InfoItem
              label="DESTINO"
              value={servicio.hospital_destino || "---"}
              darkMode={darkMode}
            />
            <InfoItem
              label="TRASLADO"
              value={tipoTraslado || "---"}
              darkMode={darkMode}
            />
            <InfoItem
              label="PRIORIDAD"
              value={prioridad || "---"}
              darkMode={darkMode}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 sm:gap-y-5">
            <div className="space-y-4 sm:space-y-5">
              <div>
                <label className={labelClass}>
                  <Ambulance className={iconClass} /> Unidad
                </label>

                <select
                  className={`${inputClass} cursor-pointer`}
                  onChange={handleUnidadChange}
                  value={formData.id_asignacion}
                >
                  <option value="">Seleccionar unidad</option>

                  {asignaciones.map((asig, index) => {
                    const Disponible = asig.estatus === "activa";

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
                        className={`${colorTexto}`}
                      >
                        {asig.clave_unidad} - {textoEstatus}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className={labelClass}>
                  <UserCog className={iconClass} /> Paramédico
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.paramedico || "Automático"}
                    readOnly
                    className={`${inputClass} pr-8 bg-gray-50 dark:bg-gray-800/30 text-gray-400`}
                  />
                  <Bot className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500 opacity-60" />
                </div>
              </div>
              <div className="flex flex-col">
                <label className={labelClass}>
                  <BriefcaseMedical className={iconClass} /> Equipo adicional
                  requerido
                </label>

                <div
                  className={`grid grid-cols-2 gap-2 p-3 rounded-lg border overflow-y-auto max-h-[140px] ${
                    darkMode
                      ? "bg-gray-800/40 border-gray-700"
                      : "bg-white border-gray-100 shadow-inner"
                  }`}
                >
                  {extras && extras.length > 0 ? (
                    extras.map((item, index) => {
                      const nombreItem = item.nombre;
                      const categoria = item.nombre_tipo;
                      const isChecked = formData.extra.includes(item.id_activo);

                      return (
                        <label
                          key={index}
                          className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-all ${
                            isChecked
                              ? darkMode
                                ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                : "bg-blue-50 text-blue-700 border border-blue-100"
                              : darkMode
                                ? "hover:bg-gray-700 text-gray-400 border border-transparent"
                                : "hover:bg-gray-50 text-gray-600 border border-transparent"
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            checked={isChecked || false}
                            onChange={() => {
                              let nuevosExtras = [...formData.extra];

                              if (nuevosExtras.includes(item.id_activo)) {
                                nuevosExtras = nuevosExtras.filter(
                                  (id) => id !== item.id_activo,
                                );
                              } else {
                                nuevosExtras.push(item.id_activo);
                              }
                              setFormData((prev) => ({
                                ...prev,
                                extra: nuevosExtras,
                              }));
                            }}
                          />
                          {/* Renderizado con nombre y categoría */}
                          <span className="text-[9px] font-black uppercase tracking-tight truncate leading-none">
                            {nombreItem}
                            {categoria && (
                              <span className="ml-1 opacity-80 font-semibold block sm:inline">
                                ({categoria})
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    })
                  ) : (
                    <p className="col-span-2 text-[10px] text-gray-500 italic p-2 text-center">
                      No hay equipo extra disponible en el catálogo
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4 sm:space-y-5">
              <div>
                <label className={labelClass}>
                  <UserCog className={iconClass} /> Operador
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.operador || "Automático"}
                    readOnly
                    className={`${inputClass} pr-8 bg-gray-50 dark:bg-gray-800/30 text-gray-400`}
                  />
                  <Bot className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500 opacity-60" />
                </div>
              </div>
              <div>
                <label className={labelClass}>
                  <Stethoscope className={iconClass} /> Médico de traslado
                </label>
                <select
                  className={`${inputClass} cursor-pointer`}
                  onChange={handleMedicoChange}
                  value={formData?.medico || ""}
                >
                  <option value="">Seleccionar Medico</option>
                  {personal
                    .filter((per) => per.roles?.find((r) => r.id_rol === 2))
                    .map((per, index) => (
                      <option key={index} value={per.id_personal}>
                        {per.nombre}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>
                  <FileText className={iconClass} /> Observaciones de asignación
                </label>
                <textarea
                  name="observaciones"
                  value={formData.observaciones || ""}
                  rows="3"
                  className={`${inputClass} resize-none`}
                  placeholder="Notas operativas..."
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER: Botones con estilo de la imagen */}
        <div
          className={`flex flex-col sm:flex-row justify-end gap-3 p-4 sm:p-6 border-t ${darkMode ? "border-white/10 bg-[#0f172a]" : "border-gray-950 bg-gray-50"}`}
        >
          <button
            onClick={onClose}
            className="order-3 sm:order-1 px-6 py-2 rounded-xl text-xs sm:text-sm font-bold text-gray-500 hover:text-white transition-colors cursor-pointer"
          >
            Cerrar
          </button>

          <button
            onClick={handleActualizar}
            className="order-1 sm:order-3 flex items-center justify-center gap-2 px-8 py-2 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl text-xs sm:text-sm font-black shadow-lg shadow-blue-900/20 active:scale-95 transition-all hover:brightness-110 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Guardar Asignación
          </button>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ label, value, darkMode }) => (
  <div className="flex flex-col min-w-0">
    <span className="text-[8px] sm:text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-0.5">
      {label}
    </span>
    <span
      className={`text-[11px] sm:text-[13px] font-bold leading-tight truncate 
      ${darkMode ? "text-gray-100" : "text-gray-900"}`}
    >
      {value || "---"}
    </span>
  </div>
);

export default AsignarUnidad;
