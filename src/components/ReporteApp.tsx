import { useEffect, useRef, useState } from 'react';
import { RefreshCcw, HousePlus, Building2, Camera, Trash2, Sun, Moon } from 'lucide-react';
import type { Registro } from '../lib/tipos';
import { comprimirImagen, leerArchivosComoArchivos } from '../lib/imagen';
import { guardarEstado, cargarEstado, borrarEstado } from '../lib/storage';
import { generarInformePDF } from '../lib/pdf';
import { configCliente } from '../client.config';
import './app.css';

function IconoPDF({ size = 24 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 75.32 92.604"
      width={Math.round(size * 0.813)}
      height={size}
      aria-hidden="true"
    >
      <path
        fill="#ff2116"
        d="M-29.633 123.947c-3.552 0-6.443 2.894-6.443 6.446v49.498c0 3.551 2.891 6.445 6.443 6.445h37.85c3.552 0 6.443-2.893 6.443-6.445v-40.702s.102-1.191-.416-2.351a6.516 6.516 0 0 0-1.275-1.844 1.058 1.058 0 0 0-.006-.008l-9.39-9.21a1.058 1.058 0 0 0-.016-.016s-.802-.764-1.99-1.274c-1.4-.6-2.842-.537-2.842-.537l.021-.002z"
        transform="translate(53.548 -183.975) scale(1.4843)"
      />
      <path
        fill="#f5f5f5"
        d="M-29.633 126.064h28.38a1.058 1.058 0 0 0 .02 0s1.135.011 1.965.368a5.385 5.385 0 0 1 1.373.869l9.368 9.19s.564.595.838 1.208c.22.495.234 1.4.234 1.4a1.058 1.058 0 0 0-.002.046v40.746a4.294 4.294 0 0 1-4.326 4.328h-37.85a4.294 4.294 0 0 1-4.326-4.328v-49.498a4.294 4.294 0 0 1 4.326-4.328z"
        transform="translate(53.548 -183.975) scale(1.4843)"
      />
      <path
        fill="#ff2116"
        d="M18.804 55.135c-2.162-2.162.177-5.133 6.526-8.288l3.994-1.985 1.557-3.405a134.054 134.054 0 0 0 2.838-6.79l1.283-3.386-.884-2.506c-1.087-3.08-1.474-7.71-.785-9.374.934-2.255 3.994-2.024 5.205.393.946 1.888.849 5.307-.272 9.618l-.92 3.534.81 1.375c.445.756 1.746 2.55 2.89 3.989l2.152 2.676 2.677-.35c8.503-1.11 11.416.777 11.416 3.48 0 3.413-6.677 3.695-12.284-.243-1.262-.886-2.128-1.767-2.128-1.767s-3.513.716-5.243 1.182c-1.785.48-2.675.782-5.29 1.665 0 0-.918 1.332-1.516 2.301-2.224 3.604-4.821 6.59-6.676 7.677-2.077 1.217-4.254 1.3-5.35.204zm3.393-1.212c1.216-.751 3.676-3.66 5.378-6.361l.69-1.093-3.14 1.578c-4.848 2.438-7.066 4.735-5.913 6.125.648.78 1.423.716 2.985-.25zm31.494-8.84c1.189-.833 1.016-2.51-.328-3.187-1.045-.527-1.888-.635-4.606-.595-1.67.114-4.354.45-4.81.553 0 0 1.476 1.02 2.13 1.394.872.498 2.99 1.422 4.537 1.895 1.526.467 2.409.418 3.077-.06zm-12.663-5.264c-.72-.756-1.943-2.334-2.719-3.507-1.014-1.33-1.523-2.27-1.523-2.27s-.741 2.386-1.35 3.82l-1.898 4.692-.55 1.065s2.925-.96 4.414-1.348c1.576-.412 4.776-1.041 4.776-1.041zm-4.081-16.365c.184-1.54.261-3.078-.233-3.853-1.373-1.5-3.03-.25-2.749 3.318.095 1.2.393 3.25.791 4.515l.725 2.299.51-1.732c.28-.952.71-2.998.956-4.547z"
      />
      <path
        fill="#2c2c2c"
        d="M-20.93 167.839h2.365q1.133 0 1.84.217.706.21 1.19.944.482.728.482 1.756 0 .945-.392 1.624-.392.678-1.056.98-.658.3-2.03.3h-.818v3.73h-1.581zm1.58 1.224v3.33h.785q1.05 0 1.448-.391.406-.392.406-1.274 0-.657-.266-1.063-.266-.413-.588-.504-.315-.098-1-.098zm5.508-1.224h2.148q1.56 0 2.49.552.938.553 1.414 1.645.483 1.091.483 2.42 0 1.4-.434 2.499-.427 1.091-1.316 1.763-.881.672-2.518.672h-2.267zm1.58 1.266v7.018h.659q1.378 0 2-.952.623-.958.623-2.553 0-3.513-2.623-3.513zm6.473-1.266h5.304v1.266h-3.723v2.855h2.981v1.266h-2.98v4.164H-5.79z"
        transform="translate(53.548 -183.975) scale(1.4843)"
      />
    </svg>
  );
}

const TODAS_LAS_SEDES = [
  '26903-DHL',
  '501',
  'BN005',
  'BN006',
  'BODEGA 29',
  'BODEGA 31/502',
  'BODEGA 61',
  'BODEGA 79',
  'BODEGA 98',
  'BODEGA 116',
  'BODEGA PISA COTA',
  'BODEGA RECODO',
  'BODEGA RIS 13',
  'BODEGA RIS 40',
  'BODEGA RIS 95',
  'CARTAGENA',
  'CARTAGENA PULMON',
  'LA ESTRELLA',
  'RIV 13i & 2i',
  'RIV 5i',
  'SAN CAYETANO',
  'YUMBO CORTIJO',
  'ZONA FRANCA 2',
  'ZONA FRANCA 4',
  'ZONA FRANCA 5',
  'ZONA FRANCA 6',
  'ZONA FRANCA PULMON',
];

const OPERADORES = [
  'Carlos Fajardo',
  'Jesus Padilla',
  'Edgar Toro',
  'Yeferson Santafe',
  'Bibiana Triana',
];

function fechaHoraActual() {
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const hora = ahora.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  return { fecha, hora, texto: `${fecha} - ${hora}` };
}

function getHoraLimite() {
  const diaSemana = new Date().getDay();
  return diaSemana === 6 ? '14:00' : '20:00';
}

interface Toast {
  mensaje: string;
  tipo: 'exito' | 'error';
}

export default function ReporteApp() {
  const [sedes, setSedes] = useState<Registro[]>([]);
  const [indiceEditando, setIndiceEditando] = useState<number | null>(null);
  const [sedesAbiertas, setSedesAbiertas] = useState<string[]>([]);
  const [contador, setContador] = useState(1);
  const contadorRef = useRef(1);
  const [generando, setGenerando] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalLimpiar, setModalLimpiar] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [reloj, setReloj] = useState(fechaHoraActual().texto);
  const [tema, setTema] = useState<'claro' | 'oscuro'>('claro');

  const [sede, setSede] = useState('');
  const [vigilante, setVigilante] = useState('');
  const [operador, setOperador] = useState('');
  const [horaArmado, setHoraArmado] = useState('');
  const [muelles, setMuelles] = useState(false);
  const [puertas, setPuertas] = useState(false);
  const [areas, setAreas] = useState(false);
  const [hayNovedad, setHayNovedad] = useState<'si' | 'no'>('no');
  const [observaciones, setObservaciones] = useState('');
  const [fotos, setFotos] = useState<string[]>([]);
  const [slotArrastrando, setSlotArrastrando] = useState<number | null>(null);

  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const editando = indiceEditando !== null;

  function mostrarToast(mensaje: string, tipo: 'exito' | 'error' = 'exito') {
    setToast({ mensaje, tipo });
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    toastTimeout.current = setTimeout(() => setToast(null), 2800);
  }

  useEffect(() => {
    const intervalo = setInterval(() => setReloj(fechaHoraActual().texto), 30000);
    return () => clearInterval(intervalo);
  }, []);

  useEffect(() => {
    const guardado = localStorage.getItem('tema');
    if (guardado === 'oscuro') setTema('oscuro');
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('tema-oscuro', tema === 'oscuro');
    localStorage.setItem('tema', tema);
  }, [tema]);

  useEffect(() => {
    cargarEstado().then((datos) => {
      if (!datos) return;
      if (Array.isArray(datos.sedes) && datos.sedes.length > 0) setSedes(datos.sedes);
      setContador(datos.contador || 1);
      contadorRef.current = datos.contador || 1;
      if (Array.isArray(datos.sedesAbiertas)) setSedesAbiertas(datos.sedesAbiertas);
    });
  }, []);

  useEffect(() => {
    guardarEstado({ sedes, contador, sedesAbiertas });
  }, [sedes, contador, sedesAbiertas]);

  useEffect(() => {
    const manejarPegado = (e: ClipboardEvent) => {
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      const archivos: File[] = [];
      for (const item of Array.from(items)) {
        if (item.type.indexOf('image') !== -1 && item.getAsFile()) {
          archivos.push(item.getAsFile()!);
        }
      }
      if (archivos.length > 0) {
        e.preventDefault();
        void procesarArchivos(archivos);
      }
    };
    document.addEventListener('paste', manejarPegado);
    return () => document.removeEventListener('paste', manejarPegado);
  });

  useEffect(() => {
    const cerrar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalAbierto(false);
        setModalLimpiar(false);
      }
    };
    document.addEventListener('keydown', cerrar);
    return () => document.removeEventListener('keydown', cerrar);
  }, []);

  async function procesarArchivos(archivos: File[]) {
    const imgs = leerArchivosComoArchivos(archivos);
    if (imgs.length === 0) return;
    const comprimidas = await Promise.all(
      imgs.slice(0, 6).map((f) => comprimirImagen(f, 1280, 0.8).catch(() => ''))
    );
    const validas = comprimidas.filter((s) => s.length > 0);
    if (validas.length === 0) return;
    setFotos((prev) => {
      const slots = [...prev];
      let k = 0;
      for (let i = 0; i < 6 && k < validas.length; i++) {
        if (!slots[i]) {
          slots[i] = validas[k];
          k++;
        }
      }
      return slots;
    });
  }

  async function ponerFotosDesde(indice: number, archivos: File[]) {
    const imgs = leerArchivosComoArchivos(archivos);
    if (imgs.length === 0) return;
    const comprimidas = await Promise.all(
      imgs.slice(0, 6).map((f) => comprimirImagen(f, 1280, 0.8).catch(() => ''))
    );
    const validas = comprimidas.filter((s) => s.length > 0);
    if (validas.length === 0) return;
    setFotos((prev) => {
      const slots = [...prev];
      slots[indice] = validas[0];
      let k = 1;
      for (let i = 0; i < 6 && k < validas.length; i++) {
        if (i !== indice && !slots[i]) {
          slots[i] = validas[k];
          k++;
        }
      }
      return slots;
    });
  }

  function sedesDisponibles() {
    const usadas = new Set(sedes.map((r) => r.sede));
    if (editando && sedes[indiceEditando!]) usadas.delete(sedes[indiceEditando!].sede);
    return TODAS_LAS_SEDES.filter((s) => !usadas.has(s));
  }

  function limpiarFormulario() {
    setSede('');
    setVigilante('');
    setOperador('');
    setHoraArmado('');
    setMuelles(false);
    setPuertas(false);
    setAreas(false);
    setHayNovedad('no');
    setObservaciones('');
    setFotos([]);
  }

  function validarFormulario(): string | null {
    if (!sede) return 'Por favor selecciona una sede antes de agregarla.';
    if (!vigilante.trim()) return 'Por favor escribe la Unidad de Seguridad Física en turno.';
    if (!operador) return 'Por favor selecciona el Operador de Turno.';
    if (!muelles && !puertas && !areas) return 'Marca al menos una opción en "Estado de la verificación".';
    if (fotos.filter(Boolean).length === 0) return 'Agrega al menos una evidencia fotográfica.';
    return null;
  }

  function agregarSede() {
    const error = validarFormulario();
    if (error) {
      mostrarToast(error, 'error');
      return;
    }
    const { fecha, hora } = fechaHoraActual();
    const registro: Registro = {
      sede,
      fecha,
      hora,
      vigilante: vigilante.toUpperCase(),
      operador,
      horaArmado: horaArmado || '-',
      muelles,
      puertas,
      areas,
      hayNovedad: hayNovedad === 'si',
      observaciones: observaciones.trim() || 'Ninguna',
      fotos: fotos.filter(Boolean),
    };
    setSedes((prev) => [...prev, registro]);
    limpiarFormulario();
    mostrarToast(`✔ "${registro.sede}" se agregó al informe`, 'exito');
  }

  function eliminarSede(index: number) {
    setSedes((prev) => prev.filter((_, i) => i !== index));
    mostrarToast('Sede eliminada del informe', 'exito');
  }

  function editarSede(index: number) {
    const r = sedes[index];
    if (!r) return;
    setIndiceEditando(index);
    setSede(r.sede);
    setVigilante(r.vigilante);
    setOperador(r.operador === '-' ? '' : r.operador);
    setHoraArmado(r.horaArmado === '-' ? '' : r.horaArmado);
    setMuelles(r.muelles);
    setPuertas(r.puertas);
    setAreas(r.areas);
    setHayNovedad(r.hayNovedad ? 'si' : 'no');
    setObservaciones(r.observaciones === 'Ninguna' ? '' : r.observaciones);
    setFotos(r.fotos);
  }

  function guardarSedeDesdeFormulario() {
    if (!editando) {
      agregarSede();
      return;
    }
    const original = sedes[indiceEditando!];
    if (!original) {
      cancelarEdicion();
      return;
    }
    const actualizado: Registro = {
      ...original,
      horaArmado: horaArmado || '-',
      hayNovedad: hayNovedad === 'si',
      observaciones: observaciones.trim() || 'Ninguna',
      fotos: fotos.filter(Boolean),
    };
    setSedes((prev) => prev.map((r, i) => (i === indiceEditando! ? actualizado : r)));
    cancelarEdicion();
    mostrarToast(`✔ "${actualizado.sede}" se actualizó correctamente`, 'exito');
  }

  function cancelarEdicion() {
    setIndiceEditando(null);
    limpiarFormulario();
  }

  function toggleSedeAbierta(nombre: string) {
    setSedesAbiertas((prev) =>
      prev.includes(nombre) ? prev.filter((s) => s !== nombre) : [...prev, nombre]
    );
  }

  function limpiarTodo() {
    setSedes([]);
    setSedesAbiertas([]);
    setContador(1);
    contadorRef.current = 1;
    cancelarEdicion();
    void borrarEstado();
    mostrarToast('🔄 El informe se limpió correctamente', 'exito');
  }

  async function generarPDF() {
    if (sedes.length === 0) {
      mostrarToast('No has agregado ninguna sede todavía.', 'error');
      return;
    }
    setGenerando(true);
    try {
      const { fecha } = fechaHoraActual();
      const fechaArchivo = fecha.split('/').join('-');
      const numero = contadorRef.current;
      const nombre = numero === 1 ? `Informe_${fechaArchivo}` : `Informe_${fechaArchivo}-${numero}`;
      contadorRef.current = numero + 1;
      setContador(contadorRef.current);
      await generarInformePDF({
        fecha,
        sedes,
        sedesAbiertas,
        horaLimite: getHoraLimite(),
        logoUrl: configCliente.logo,
        consecutivo: nombre,
      });
      mostrarToast('✔ Informe PDF generado', 'exito');
    } catch (e) {
      console.error(e);
      mostrarToast('Hubo un problema generando el PDF.', 'error');
    } finally {
      setGenerando(false);
    }
  }

  function bloquearCampo(campo: string) {
    return editando && campo !== 'horaArmado' && campo !== 'observaciones';
  }

  const claseCampo = (extra?: string) => `campo${extra ? ` ${extra}` : ''}`;

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-titulo">
          <img src={configCliente.logo} alt={configCliente.logoAlt} className="app-logo" />
          {configCliente.logoAdicional && (
            <img src={configCliente.logoAdicional} alt={configCliente.logoAdicionalAlt} className="app-logo" />
          )}
          <div>
            <div className="app-titulo-texto">{configCliente.nombre}</div>
            <div className="app-subtitulo">{configCliente.subtitulo}</div>
          </div>
        </div>
        <button
          className="btn-tema"
          onClick={() => setTema(tema === 'oscuro' ? 'claro' : 'oscuro')}
          title={tema === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {tema === 'oscuro' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>

      <main className="app-main">
        <section className="panel panel-form">
          <h2 className="titulo-seccion">
            <Building2 size={16} />
            Sede a registrar
          </h2>
          <div className="fila-2">
            <div className={claseCampo()}>
              <label>Sede</label>
              <select value={sede} onChange={(e) => setSede(e.target.value)} disabled={bloquearCampo('sede')}>
                <option value="">-- Selecciona --</option>
                {sedesDisponibles().map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className={claseCampo()}>
              <label>Unidad de seguridad en turno</label>
              <input
                type="text"
                value={vigilante}
                placeholder="Nombre"
                disabled={bloquearCampo('vigilante')}
                onChange={(e) => setVigilante(e.target.value.toUpperCase())}
              />
            </div>
          </div>
          <div className="fila-2">
            <div className={claseCampo()}>
              <label>Operador de turno</label>
              <select value={operador} onChange={(e) => setOperador(e.target.value)} disabled={bloquearCampo('operador')}>
                <option value="">-- Selecciona --</option>
                {OPERADORES.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div className={claseCampo()}>
              <label>Hora de armado (alarm.com)</label>
              <input
                type="time"
                value={horaArmado}
                onChange={(e) => setHoraArmado(e.target.value)}
                className={editando ? 'campo-destacado' : ''}
              />
            </div>
          </div>

          <h2>Estado de la verificación</h2>
          <label className="check-item">
            <input type="checkbox" checked={muelles} disabled={bloquearCampo('muelles')} onChange={(e) => setMuelles(e.target.checked)} />
            Muelles cerrados y asegurados
          </label>
          <label className="check-item">
            <input type="checkbox" checked={puertas} disabled={bloquearCampo('puertas')} onChange={(e) => setPuertas(e.target.checked)} />
            Puertas de acceso cerradas
          </label>
          <label className="check-item">
            <input type="checkbox" checked={areas} disabled={bloquearCampo('areas')} onChange={(e) => setAreas(e.target.checked)} />
            Áreas comunes en orden
          </label>

          <div className="campo">
            <label>¿Hubo novedades?</label>
            <div className="radio-grupo">
              <label>
                <input type="radio" name="hayNovedad" value="no" checked={hayNovedad === 'no'} onChange={() => setHayNovedad('no')} />
                No
              </label>
              <label>
                <input type="radio" name="hayNovedad" value="si" checked={hayNovedad === 'si'} onChange={() => setHayNovedad('si')} />
                Sí
              </label>
            </div>
          </div>
          <div className="campo">
            <label>Observaciones</label>
            <textarea
              value={observaciones}
              placeholder="Opcional"
              rows={2}
              className={editando ? 'campo-destacado' : ''}
              disabled={bloquearCampo('observaciones')}
              onChange={(e) => setObservaciones(e.target.value)}
            />
          </div>
                
          <div className="botones-form">
            <button className="btn btn-agregar" onClick={guardarSedeDesdeFormulario}>
              <Building2 size={16} />
              {editando ? 'Guardar cambios' : 'Agregar sede al informe'}
            </button>
            {editando && (
              <button className="btn btn-limpiar" onClick={cancelarEdicion}>
                ❌ Cancelar edición
              </button>
            )}
            {!editando && (
              <button className="btn btn-limpiar" onClick={limpiarFormulario}>
                <Trash2 size={16} />
                Limpiar campos
              </button>
            )}
          </div>

          <div className="info-auto">
            {editando
              ? '✍🏼 Editando: puedes actualizar la hora de armado, las observaciones y las evidencias fotográficas.'
              : `Fecha y hora del sistema: ${reloj}`}
          </div>
          <div className="acciones-principales">
            <button className="btn-accion btn-accion-azul" onClick={() => setModalAbierto(true)}>
              <HousePlus size={20} />
              <span>Sedes en operación ({sedesAbiertas.length})</span>
            </button>
            <button className="btn-accion btn-accion-verde" onClick={generarPDF} disabled={generando}>
              {generando ? (
                <span>Generando...</span>
              ) : (
                <>
                  <IconoPDF size={20} />
                  <span>Generar PDF</span>
                </>
              )}
            </button>
            <button className="btn-accion btn-accion-rojo" onClick={() => setModalLimpiar(true)}>
              <RefreshCcw size={20} />
              <span>Reiniciar</span>
            </button>
          </div>
          <div className="panel-form-footer">
            <a
              href="https://carldesigner.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
            >
              © {new Date().getFullYear()} <strong>CarlDesigner</strong>
            </a>
            <span>Desarrollo de software y sistemas de información</span>
          </div>
        </section>

        <div className="app-derecha">
          <section
            className="panel panel-fotos"
            onDragOver={(e) => {
              e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              void procesarArchivos(leerArchivosComoArchivos(e.dataTransfer.files));
            }}
          >
            <h2 className="titulo-seccion">
              <Camera size={18} />
              <span>
                Evidencias fotográficas (máx. 6) · (Ctrl+V o arrastra)
              </span>
            </h2>
            <div className="fotos-grid">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className={`foto-slot${fotos[i] ? ' tiene' : ''}${slotArrastrando === i ? ' arrastrando' : ''}`}
                  onClick={() => document.getElementById(`inputFoto${i}`)?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSlotArrastrando(i);
                  }}
                  onDragLeave={() => setSlotArrastrando((v) => (v === i ? null : v))}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSlotArrastrando(null);
                    void ponerFotosDesde(i, leerArchivosComoArchivos(e.dataTransfer.files));
                  }}
                >
                  {fotos[i] ? (
                    <img src={fotos[i]} alt={`Foto ${i + 1}`} />
                  ) : (
                    <span>+ Foto {i + 1}</span>
                  )}
                  <input
                    id={`inputFoto${i}`}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      void ponerFotosDesde(i, leerArchivosComoArchivos(e.target.files));
                      e.target.value = '';
                    }}
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="panel panel-lista">
            <h2>
              Sedes agregadas al informe ({sedes.length})
              {sedes.length > 0 && (
                <span
                  className="link-limpiar"
                  role="button"
                  tabIndex={0}
                  onClick={() => setModalLimpiar(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setModalLimpiar(true);
                  }}
                >
                  Limpiar todo
                </span>
              )}
            </h2>
            <ul className="lista">
              {sedes.length === 0 && <li className="vacio">Aún no has agregado ninguna sede.</li>}
              {sedes.map((r, i) => {
                const enEdicion = indiceEditando === i;
                const bloqueada = editando && !enEdicion;
                return (
                  <li key={`${r.sede}-${i}`} className={`${r.hayNovedad ? 'tiene-novedad' : ''}${enEdicion ? ' en-edicion' : ''}`}>
                    <div className="item-sede-info">
                      <strong>{r.sede}</strong>
                      <span className="item-sede-meta">
                        {r.fecha} {r.hora}
                        {r.hayNovedad && <span className="badge-novedad">NOVEDAD</span>}
                        {enEdicion && <span className="badge-novedad badge-edit">EDITANDO</span>}
                      </span>
                    </div>
                    <div className="item-sede-acciones">
                      <button className="btn-peq btn-editar" disabled={bloqueada} onClick={() => editarSede(i)}>
                        {enEdicion ? 'Editando...' : 'Editar'}
                      </button>
                      <button className="btn-peq btn-eliminar" disabled={bloqueada || enEdicion} onClick={() => eliminarSede(i)}>
                        Eliminar
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </main>

      {modalAbierto && (
        <div className="modal-overlay" onClick={() => setModalAbierto(false)}>
          <div className="modal-caja" onClick={(e) => e.stopPropagation()}>
            <h2>Sedes que quedan en operación después de las {getHoraLimite()}</h2>
            <p className="modal-desc">
              Marca las sedes que continúan operando después de esa hora, para que el operador del
              turno nocturno (18:00 - 06:00) quede al tanto de cuáles debe cerrar.
            </p>
            <div className="modal-lista">
              {sedesDisponibles().map((s) => (
                <label className="check-item" key={s}>
                  <input
                    type="checkbox"
                    checked={sedesAbiertas.includes(s)}
                    onChange={() => toggleSedeAbierta(s)}
                  />
                  {s}
                </label>
              ))}
              {sedesDisponibles().length === 0 && (
                <p className="vacio">No hay sedes disponibles (todas ya fueron agregadas al informe).</p>
              )}
            </div>
            <div className="modal-botones">
              <button className="btn btn-generar" onClick={() => setModalAbierto(false)}>
                Listo
              </button>
            </div>
          </div>
        </div>
      )}

      {modalLimpiar && (
        <div className="modal-overlay" onClick={() => setModalLimpiar(false)}>
          <div className="modal-caja modal-caja-advertencia" onClick={(e) => e.stopPropagation()}>
            <h2>⚠️ ¿Reiniciar el informe?</h2>
            <p className="modal-desc">
              Se eliminarán las {sedes.length} sede(s) agregada(s), las sedes en operación marcadas y
              el formulario quedará vacío. Esta acción no se puede deshacer.
            </p>
            <div className="modal-botones">
              <button className="btn btn-modal" onClick={() => setModalLimpiar(false)}>
                Cancelar
              </button>
              <button
                className="btn btn-limpiar"
                onClick={() => {
                  limpiarTodo();
                  setModalLimpiar(false);
                }}
              >
                Sí, reiniciar
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`toast ${toast.tipo === 'error' ? 'toast-error' : ''}`}>{toast.mensaje}</div>}
    </div>
  );
}
