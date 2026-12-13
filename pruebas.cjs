// En la carpeta de la aplicación, ejecutar con Node 22 o posterior: node pruebas.cjs
const assert = require('node:assert/strict');
const {sortear, destino, clave} = require('./cadena.js');
assert.equal(clave('  MaRÍA  José '), clave('maria jose'));
for (const lista of [['A','B'],['A','B','Á'],['A','B',' ']]) assert.throws(()=>sortear(lista));
for (const n of [3, 6, 10, 60, 150, 1000]) {
  const lista = Array.from({length:n}, (_,i)=>'Persona '+i);
  const inicios = new Set();
  for (let prueba = 0; prueba < 100; prueba++) {
    const ronda = sortear(lista);
    inicios.add(ronda[0]);
    const recibieron = new Set();
    const dieron = new Set();
    let actual = ronda[0];
    for (let i = 0; i < n; i++) {
      assert.equal(actual, ronda[i]);
      const sigue = destino(ronda,i);
      assert.notEqual(sigue, actual);
      assert(!dieron.has(actual) && !recibieron.has(sigue));
      dieron.add(actual);
      recibieron.add(sigue);
      actual = sigue;
    }
    assert.equal(actual,ronda[0]);
    assert.deepEqual(dieron,new Set(lista));
    assert.deepEqual(recibieron,dieron);
  }
  assert(inicios.size > 1);
  console.log(n, 'participantes · 100 cadenas correctas');
}
