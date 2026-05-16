export const validateRut = (rut) => {
  if (!rut || typeof rut !== 'string') return false;

  // Limpiar el RUT (quitar puntos y guiones)
  const cleanRut = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  
  if (cleanRut.length < 2) return false;

  const cuerpo = cleanRut.slice(0, -1);
  const dv = cleanRut.slice(-1);

  if (!/^[0-9]+$/.test(cuerpo)) return false;

  let suma = 0;
  let multiplo = 2;

  // Calcular Digito Verificador
  for (let i = 1; i <= cuerpo.length; i++) {
    const index = multiplo * cleanRut.charAt(cuerpo.length - i);
    suma += index;
    if (multiplo < 7) {
      multiplo += 1;
    } else {
      multiplo = 2;
    }
  }

  const dvEsperado = 11 - (suma % 11);
  
  let dvCalculado = `${dvEsperado}`;
  if (dvEsperado === 11) dvCalculado = '0';
  if (dvEsperado === 10) dvCalculado = 'K';

  return dvCalculado === dv;
};

export const formatRut = (rut) => {
  if (!rut) return '';
  const cleanRut = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  if (cleanRut.length <= 1) return cleanRut;
  
  let body = cleanRut.slice(0, -1);
  const dv = cleanRut.slice(-1);
  
  // Agregar puntos al cuerpo
  body = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  
  return `${body}-${dv}`;
};
