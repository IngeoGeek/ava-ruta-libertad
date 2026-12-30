// un perfil con datos que no existen debe verse como el de fábrica, nunca negro
export default async ({ J, paso, foto, espera }) => { await espera(300); await J(() => { document.querySelector('#carga')?.remove(); J.est.entra('7A', 'Colibrí veloz', { piel: 'media', pelo: 'nada', g: 'x', prenda: 'zz', extra: 'no', peloC: 'q' }); J.portada(); }); await paso(2.4); await foto('piel'); };
