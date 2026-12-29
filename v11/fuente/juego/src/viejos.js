// Funciones que faltan en navegadores de hace unos años. Solo se agregan si no existen.
if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', { value(i) { const n = Math.trunc(i) || 0; return this[n < 0 ? this.length + n : n]; }, configurable: true, writable: true });
if (!Element.prototype.replaceChildren) for (const P of [Element.prototype, Document.prototype, DocumentFragment.prototype]) P.replaceChildren = function (...h) { while (this.firstChild) this.removeChild(this.firstChild); this.append(...h); };
