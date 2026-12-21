// Eski Android WebView (80–91) için eksik özellikler
const g = globalThis;
if (!g.FinalizationRegistry) g.FinalizationRegistry = class { register() { } unregister() { } };
if (!g.WeakRef) g.WeakRef = class { constructor(x) { this.x = x; } deref() { return this.x; } };
for (const P of [Array.prototype, String.prototype, Float32Array.prototype.__proto__]) if (!P.at) Object.defineProperty(P, 'at', { value(i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i]; }, configurable: true, writable: true });
if (!Object.hasOwn) Object.hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
if (!String.prototype.replaceAll) Object.defineProperty(String.prototype, 'replaceAll', { value(a, b) { return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(typeof b === 'function' ? b(a) : b); }, configurable: true, writable: true });
if (!g.structuredClone) g.structuredClone = x => JSON.parse(JSON.stringify(x));
