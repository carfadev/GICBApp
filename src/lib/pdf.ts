import { jsPDF } from 'jspdf';
import type { DatosInforme, Registro } from './tipos';
import { obtenerDimensiones } from './imagen';
import marcadeaguaUrl from '../assets/marcadeagua.png';

const MARCA_URL = (marcadeaguaUrl as unknown as { src: string }).src;

const AZUL_OSCURO = [31, 58, 95] as const;
const GRIS_TEXTO = [90, 102, 114] as const;
const GRIS_BORDE = [203, 211, 218] as const;
const SUB_CAB = [220, 230, 241] as const;
const ROJO = [179, 38, 30] as const;
const VERDE = [46, 125, 70] as const;
const FONDO_ETIQUETA = [250, 251, 252] as const;
const BORDE_TABLA = [176, 189, 201] as const;
const FONDO_NOVEDAD = [253, 236, 234] as const;
const ALERTA_FONDO = [255, 244, 229] as const;
const ALERTA_BORDE = [240, 195, 109] as const;
const ALERTA_TEXTO = [138, 90, 0] as const;
const NEGRO = [30, 30, 30] as const;

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN = 40;
const CW = PAGE_W - MARGIN * 2;

type RGB = [number, number, number];

function c(color: readonly number[]): RGB {
  return [color[0], color[1], color[2]];
}

interface SegmentoTexto {
  t: string;
  bold: boolean;
  color?: RGB;
}

interface Palabra {
  t: string;
  bold: boolean;
  color: RGB;
}

async function cargarLogoDataURL(url: string): Promise<string> {
  const resp = await fetch(url);
  const blob = await resp.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}

async function convertirAGris(dataUrl: string): Promise<string> {
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = () => resolve(null);
      img.onerror = () => reject(new Error('carga'));
      img.src = dataUrl;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return dataUrl;
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imageData.data;
    for (let i = 0; i < d.length; i += 4) {
      const gris = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      d[i] = gris;
      d[i + 1] = gris;
      d[i + 2] = gris;
    }
    ctx.putImageData(imageData, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return dataUrl;
  }
}

async function cargarMarcaDataURL(): Promise<string | null> {
  try {
    const resp = await fetch(MARCA_URL);
    if (!resp.ok) return null;
    const blob = await resp.blob();
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });
    return await convertirAGris(dataUrl);
  } catch (e) {
    console.warn('No se pudo cargar la marca de agua', e);
    return null;
  }
}

function dibujarMarcaAgua(doc: jsPDF, marcaDataUrl: string): void {
  try {
    const dim = obtenerDimensionesSync(marcaDataUrl);
    const w = PAGE_W * 0.75;
    const h = (dim.h / dim.w) * w;
    // @ts-expect-error GState existe en la instancia de jsPDF
    doc.setGState(new doc.GState({ opacity: 0.22 }));
    doc.addImage(marcaDataUrl, 'PNG', (PAGE_W - w) / 2, (PAGE_H - h) / 2, w, h);
    // @ts-expect-error GState existe en la instancia de jsPDF
    doc.setGState(new doc.GState({ opacity: 1 }));
  } catch (e) {
    console.warn('No se pudo dibujar la marca de agua', e);
  }
}

function obtenerDimensionesSync(dataUrl: string): { w: number; h: number } {
  const m = /data:image\/([a-z]+);base64,([A-Za-z0-9+/=]+)/.exec(dataUrl);
  if (!m) return { w: 1, h: 1 };
  const b64 = m[2];
  const bytes = atob(b64);
  const bin = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) bin[i] = bytes.charCodeAt(i);
  const dv = new DataView(bin.buffer);
  const tipo = m[1];
  if (tipo === 'png') {
    if (dv.getUint32(0) !== 0x89504e47) return { w: 1, h: 1 };
    return { w: dv.getUint32(16), h: dv.getUint32(20) };
  }
  if (tipo === 'jpeg' || tipo === 'jpg') {
    return leerDimensionesJpeg(dv);
  }
  return { w: 1, h: 1 };
}

function leerDimensionesJpeg(dv: DataView): { w: number; h: number } {
  let offset = 2;
  const len = dv.byteLength;
  while (offset < len) {
    if (dv.getUint8(offset) !== 0xff) {
      offset++;
      continue;
    }
    const marker = dv.getUint8(offset + 1);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const h = dv.getUint16(offset + 5);
      const w = dv.getUint16(offset + 7);
      return { w, h };
    }
    const segLen = dv.getUint16(offset + 2);
    offset += 2 + segLen;
  }
  return { w: 1, h: 1 };
}

function dibujarBadge(
  doc: jsPDF,
  texto: string,
  x: number,
  y: number,
  color: readonly number[],
  w: number,
  h: number,
  colorTexto: RGB = [255, 255, 255]
): void {
  doc.setFillColor(...c(color));
  doc.roundedRect(x, y, w, h, h / 2, h / 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...c(colorTexto));
  doc.text(texto, x + w / 2, y + h / 2 + 3, { align: 'center' });
}

function dibujarCheck(doc: jsPDF, x: number, y: number, size: number, color: readonly number[]): void {
  doc.setDrawColor(...c(color));
  doc.setLineWidth(1.3);
  doc.line(x + size * 0.12, y + size * 0.62, x + size * 0.42, y + size * 0.82);
  doc.line(x + size * 0.42, y + size * 0.82, x + size * 0.9, y + size * 0.2);
}

function dibujarCruz(doc: jsPDF, x: number, y: number, size: number, color: readonly number[]): void {
  doc.setDrawColor(...c(color));
  doc.setLineWidth(1.3);
  doc.line(x + size * 0.2, y + size * 0.2, x + size * 0.8, y + size * 0.8);
  doc.line(x + size * 0.8, y + size * 0.2, x + size * 0.2, y + size * 0.8);
}

function envolverTextoRico(
  doc: jsPDF,
  segmentos: SegmentoTexto[],
  maxWidth: number,
  fontSize: number
): Palabra[][] {
  doc.setFontSize(fontSize);
  const palabras: Palabra[] = [];
  for (const seg of segmentos) {
    const color = seg.color || c(NEGRO);
    for (const p of seg.t.split(/\s+/)) {
      if (!p) continue;
      palabras.push({ t: p, bold: seg.bold, color });
    }
  }
  const medir = (pal: Palabra) => {
    doc.setFont('helvetica', pal.bold ? 'bold' : 'normal');
    return doc.getTextWidth(pal.t);
  };
  const lineas: Palabra[][] = [];
  let linea: Palabra[] = [];
  let ancho = 0;
  for (const pal of palabras) {
    const w = medir(pal) + (linea.length ? 2.5 : 0);
    if (ancho + w > maxWidth && linea.length > 0) {
      lineas.push(linea);
      linea = [];
      ancho = 0;
    }
    linea.push(pal);
    ancho += w;
  }
  if (linea.length) lineas.push(linea);
  return lineas;
}

function dibujarTextoRico(
  doc: jsPDF,
  lineas: Palabra[][],
  x: number,
  y: number,
  fontSize: number,
  lineHeight: number
): number {
  doc.setFontSize(fontSize);
  let cy = y;
  for (let i = 0; i < lineas.length; i++) {
    if (i > 0) cy += lineHeight;
    let lx = x;
    for (const pal of lineas[i]) {
      doc.setFont('helvetica', pal.bold ? 'bold' : 'normal');
      doc.setTextColor(...c(pal.color));
      doc.text(pal.t, lx, cy);
      lx += doc.getTextWidth(pal.t) + 2.5;
    }
  }
  return cy + lineHeight;
}

async function dibujarPortada(
  doc: jsPDF,
  datos: DatosInforme,
  logoDataUrl: string,
  marcaDataUrl: string | null
): Promise<void> {
  if (marcaDataUrl) dibujarMarcaAgua(doc, marcaDataUrl);
  let logoDim = { w: 100, h: 100 };
  try {
    logoDim = await obtenerDimensiones(logoDataUrl);
  } catch {
    // logo por defecto cuadrado
  }

  const logoW = 90;
  const logoH = (logoDim.h / logoDim.w) * logoW;
  doc.addImage(logoDataUrl, 'PNG', (PAGE_W - logoW) / 2, 50, logoW, logoH);
  let y = 50 + logoH + 18;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...c(AZUL_OSCURO));
  doc.text('CENTRAL DE MONITOREO', PAGE_W / 2, y, { align: 'center' });
  y += 44;

  doc.setFontSize(18);
  doc.setTextColor(...c(AZUL_OSCURO));
  doc.text('INFORME CIRRE DE BODEGAS', PAGE_W / 2, y, { align: 'center' });
  y += 26;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...c(GRIS_TEXTO));
  const totalNovedades = datos.sedes.filter((s) => s.hayNovedad).length;
  doc.text(
    `Fecha del informe: ${datos.fecha}  —  Sedes incluidas: ${datos.sedes.length}`,
    PAGE_W / 2,
    y,
    { align: 'center' }
  );
  y += 14;
  if (totalNovedades > 0) {
    dibujarBadge(doc, `${totalNovedades} CON NOVEDAD`, PAGE_W / 2 - 46, y, ROJO, 92, 16);
    y += 16;
  }
  y += 44;

  const listaSedes = datos.sedes.map((s) => s.sede).join(', ');
  const parrafos: SegmentoTexto[][] = [
    [{ t: 'Cordial saludo,', bold: false }],
    [
      { t: 'Se informa el cierre de las bodegas correspondiente al día ', bold: false },
      { t: datos.fecha, bold: true },
      { t: ', para las siguientes sedes: ', bold: false },
      { t: listaSedes, bold: true },
      { t: '.', bold: false },
    ],
    [
      {
        t: 'A continuación se relaciona el detalle individual de cada sede verificada, incluyendo el estado de la revista y las evidencias fotográficas correspondientes.',
        bold: false,
      },
    ],
  ];
  for (const p of parrafos) {
    const lineas = envolverTextoRico(doc, p, CW, 10.5);
    y = dibujarTextoRico(doc, lineas, MARGIN, y, 10.5, 14);
    y += 4;
  }
  y += 8;

  if (datos.sedesAbiertas.length > 0) {
    doc.setFillColor(...c(ALERTA_FONDO));
    doc.setDrawColor(...c(ALERTA_BORDE));
    const t1 = `Sedes en operación después de las ${datos.horaLimite} Horas:`;
    const t2 = `${datos.sedesAbiertas.join(', ')}.`;
    const l1 = doc.splitTextToSize(t1, CW - 24);
    const l2 = doc.splitTextToSize(t2, CW - 24);
    const alto = 18 + l1.length * 12 + l2.length * 12 + 10;
    doc.roundedRect(MARGIN, y, CW, alto, 4, 4, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...c(ALERTA_TEXTO));
    doc.text(l1, MARGIN + 12, y + 16);
    doc.setFont('helvetica', 'normal');
    doc.text(l2, MARGIN + 12, y + 16 + l1.length * 12 + 12);
    y += alto + 12;
  }
}

type FilaTabla =
  | { tipo: 'dato'; label: string; valor: string }
  | { tipo: 'check'; label: string; cumple: boolean }
  | { tipo: 'novedad'; label: string; valor: 'si' | 'no' }
  | { tipo: 'sub'; texto: string };

function altoFila(doc: jsPDF, f: FilaTabla, labelW: number): number {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  if (f.tipo === 'sub') return 22;
  if (f.tipo === 'novedad') return 24;
  const texto = f.tipo === 'check' ? (f.cumple ? 'Cumple' : 'No cumple') : f.valor;
  const lineas = doc.splitTextToSize(texto, CW - labelW - 16);
  return Math.max(24, lineas.length * 13 + 12);
}

function dibujarTabla(
  doc: jsPDF,
  filas: FilaTabla[],
  altos: number[],
  y: number,
  labelW: number
): void {
  let yy = y;
  for (let i = 0; i < filas.length; i++) {
    const f = filas[i];
    const h = altos[i];

    if (f.tipo === 'sub') {
      doc.setFillColor(...c(SUB_CAB));
      doc.rect(MARGIN, yy, CW, h, 'F');
    } else {
      doc.setFillColor(255, 255, 255);
      doc.rect(MARGIN, yy, CW, h, 'F');
      doc.setFillColor(...c(FONDO_ETIQUETA));
      doc.rect(MARGIN, yy, labelW, h, 'F');
    }

    doc.setDrawColor(...c(BORDE_TABLA));
    doc.setLineWidth(0.6);
    doc.rect(MARGIN, yy, CW, h, 'S');
    doc.line(MARGIN + labelW, yy, MARGIN + labelW, yy + h);

    const centroY = yy + h / 2;
    if (f.tipo === 'sub') {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...c(AZUL_OSCURO));
      doc.text(f.texto, MARGIN + 8, centroY + 3.5);
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...c(NEGRO));
      doc.text(f.label, MARGIN + 8, centroY + 3.5);
      const xv = MARGIN + labelW + 8;
      if (f.tipo === 'check') {
        const color = f.cumple ? VERDE : ROJO;
        if (f.cumple) dibujarCheck(doc, xv, centroY - 5, 10, color);
        else dibujarCruz(doc, xv, centroY - 5, 10, color);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(...c(color));
        doc.text(f.cumple ? 'Cumple' : 'No cumple', xv + 15, centroY + 3.5);
      } else if (f.tipo === 'novedad') {
        if (f.valor === 'si') {
          doc.setFillColor(...c(ROJO));
          doc.roundedRect(xv, centroY - 8, 32, 16, 8, 8, 'F');
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9);
          doc.setTextColor(255, 255, 255);
          doc.text('SÍ', xv + 16, centroY + 3.5, { align: 'center' });
        } else {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9.5);
          doc.setTextColor(...c(NEGRO));
          doc.text('No', xv, centroY + 3.5);
        }
      } else {
        const lineas = doc.splitTextToSize(f.valor, CW - labelW - 16);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(...c(NEGRO));
        doc.text(lineas, xv, yy + 14);
      }
    }
    yy += h;
  }
}

async function dibujarFotosInline(
  doc: jsPDF,
  sede: string,
  fotos: string[],
  y: number
): Promise<number> {
  const headingH = 18;
  const gap = 20;
  const gridTop = y + 30 + headingH;
  const gridBottom = PAGE_H - MARGIN - 40;
  const cellH = gridBottom - gridTop;
  if (cellH < 90) return 0;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...c(AZUL_OSCURO));
  doc.text(`Evidencias fotográficas – ${sede}`, PAGE_W / 2, y + 30, { align: 'center' });

  const cols = Math.min(2, fotos.length);
  const cellW = (CW - gap * (cols - 1)) / cols;
  let colocadas = 0;
  for (let i = 0; i < cols; i++) {
    const x = MARGIN + i * (cellW + gap);
    try {
      const dim = await obtenerDimensiones(fotos[i]);
      const escala = Math.min(cellW / dim.w, cellH / dim.h);
      const w = dim.w * escala;
      const h = dim.h * escala;
      const ix = x + (cellW - w) / 2;
      const iy = gridTop + (cellH - h) / 2;
      doc.addImage(fotos[i], 'JPEG', ix, iy, w, h);
      colocadas++;
    } catch {
      // se omite una foto que no se pudo cargar
    }
  }
  return colocadas;
}

async function dibujarDetalleSede(doc: jsPDF, r: Registro): Promise<number> {
  doc.addPage();
  const labelW = CW * 0.35;
  const titleY = MARGIN;

  const parrafo: SegmentoTexto[] = [
    { t: 'Cierre verificado en la bodega ', bold: false },
    { t: r.sede, bold: true },
    {
      t: ` el ${r.fecha} a las ${r.hora}, en compañía de la Unidad de Seguridad Física en turno `,
      bold: false,
    },
    { t: r.vigilante, bold: true },
    {
      t: ', confirmando que muelles, puertas de acceso y áreas comunes quedaron debidamente asegurados.',
      bold: false,
    },
  ];
  const paraLineas = envolverTextoRico(doc, parrafo, CW, 10);
  const paraAlto = paraLineas.length * 13;
  const gapTituloParrafo = 18;
  const gapParrafoTabla = 18;

  const filas: FilaTabla[] = [
    { tipo: 'dato', label: 'Fecha y hora de verificación', valor: `${r.fecha} - ${r.hora}` },
    { tipo: 'dato', label: 'Unidad de Seguridad Física en Turno', valor: r.vigilante },
    { tipo: 'dato', label: 'OMT', valor: r.operador },
    { tipo: 'dato', label: 'Hora de armado (alarm.com)', valor: r.horaArmado },
    { tipo: 'sub', texto: 'Estado de la verificación' },
    { tipo: 'check', label: 'Muelles cerrados y asegurados', cumple: r.muelles },
    { tipo: 'check', label: 'Puertas de acceso cerradas', cumple: r.puertas },
    { tipo: 'check', label: 'Áreas comunes en orden', cumple: r.areas },
    { tipo: 'novedad', label: '¿Hubo novedades?', valor: r.hayNovedad ? 'si' : 'no' },
    { tipo: 'dato', label: 'Observaciones', valor: r.observaciones },
  ];
  const altosFila = filas.map((f) => altoFila(doc, f, labelW));
  const tablaY = titleY + 28 + gapTituloParrafo + paraAlto + gapParrafoTabla;
  const endY = tablaY + altosFila.reduce((a, b) => a + b, 0);

  if (r.hayNovedad) {
    doc.setFillColor(...c(FONDO_NOVEDAD));
    doc.roundedRect(MARGIN - 8, titleY - 8, CW + 16, endY - titleY + 16, 8, 8, 'F');
  }

  doc.setFillColor(...c(AZUL_OSCURO));
  doc.roundedRect(MARGIN, titleY, CW, 28, 4, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text(`CIERRE DE BODEGA – ${r.sede}`, MARGIN + 10, titleY + 18);
  if (r.hayNovedad) {
    dibujarBadge(doc, 'NOVEDAD', PAGE_W - MARGIN - 76, titleY + 6, ROJO, 62, 17);
  }

  dibujarTextoRico(doc, paraLineas, MARGIN, titleY + 28 + gapTituloParrafo, 10, 13);

  dibujarTabla(doc, filas, altosFila, tablaY, labelW);

  let inline = 0;
  if (r.fotos.length > 0) {
    const finTabla = tablaY + altosFila.reduce((a, b) => a + b, 0);
    const espacioLibre = PAGE_H - MARGIN - 40 - finTabla;
    if (espacioLibre > 140) {
      inline = await dibujarFotosInline(doc, r.sede, r.fotos.slice(0, 2), finTabla);
    }
  }
  return inline;
}

async function dibujarPaginaFotos(
  doc: jsPDF,
  r: Registro,
  fotos: string[]
): Promise<void> {
  const lista = fotos.filter(Boolean);
  if (lista.length === 0) return;
  doc.addPage();
  const gap = 24;
  const cellW = (CW - gap) / 2;
  const gridTop = MARGIN + 50;
  const gridBottom = PAGE_H - MARGIN - 40;
  const cellH = (gridBottom - gridTop - gap) / 2;

  let primeroDePagina = true;
  for (let i = 0; i < lista.length; i++) {
    if (i > 0 && i % 4 === 0) {
      doc.addPage();
      primeroDePagina = true;
    }
    if (primeroDePagina) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(...c(AZUL_OSCURO));
      doc.text(`Evidencias fotográficas – ${r.sede}`, PAGE_W / 2, MARGIN + 22, {
        align: 'center',
      });
      primeroDePagina = false;
    }
    const pos = i % 4;
    const col = pos % 2;
    const row = Math.floor(pos / 2);
    const x = MARGIN + col * (cellW + gap);
    const y = gridTop + row * (cellH + gap);
    try {
      const dim = await obtenerDimensiones(lista[i]);
      const escala = Math.min(cellW / dim.w, cellH / dim.h);
      const w = dim.w * escala;
      const h = dim.h * escala;
      doc.addImage(lista[i], 'JPEG', x + (cellW - w) / 2, y + (cellH - h) / 2, w, h);
    } catch {
      // se omite una foto que no se pudo cargar
    }
  }
}

export async function generarInformePDF(datos: DatosInforme): Promise<void> {
  const logoDataUrl = await cargarLogoDataURL(datos.logoUrl);
  const marcaDataUrl = await cargarMarcaDataURL();
  const doc = new jsPDF({ unit: 'pt', format: 'letter', orientation: 'portrait', compress: true });

  await dibujarPortada(doc, datos, logoDataUrl, marcaDataUrl);

  for (const r of datos.sedes) {
    const inline = await dibujarDetalleSede(doc, r);
    const restantes = r.fotos.filter(Boolean).slice(inline);
    if (restantes.length > 0) {
      await dibujarPaginaFotos(doc, r, restantes);
    }
  }

  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...c(GRIS_TEXTO));
    doc.text('Central de Monitoreo - Departamento Asuntos de Seguridad - Repremundo', MARGIN, PAGE_H - 24);
    doc.text(`Página ${i} de ${total}`, PAGE_W - MARGIN, PAGE_H - 24, { align: 'right' });
  }

  doc.save(datos.consecutivo);
}
