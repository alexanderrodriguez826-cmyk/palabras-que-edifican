// Los límites se calculan por rechazo para evitar sesgo al aplicar el módulo.
function aleatorio(limite) {
  const tope = 4294967296 - 4294967296 % limite;
  const dato = new Uint32Array(1);
  do crypto.getRandomValues(dato); while (dato[0] >= tope);
  return dato[0] % limite;
}

function clave(nombre) {
  return nombre.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function sortear(nombres) {
  const unicos = new Set(nombres.map(clave));
  if (unicos.has('') || unicos.size < 3 || unicos.size !== nombres.length)
    throw new Error('Se necesitan al menos tres personas con nombres distintos.');
  // Fisher-Yates da la misma oportunidad a todos de ocupar el primer turno.
  const ronda = nombres.slice();
  for (let i = ronda.length - 1; i > 0; i--) {
    const j = aleatorio(i + 1);
    [ronda[i], ronda[j]] = [ronda[j], ronda[i]];
  }
  return ronda;
}

// El último eslabón vuelve al primero, nunca se forman subgrupos.
function destino(ronda, turno) {
  return ronda[(turno + 1) % ronda.length];
}

if (typeof module !== 'undefined') module.exports = { sortear, destino, clave };
