// Eski Android WebView'larda bulunmayan birkaç komutun karşılığı (Chrome 86 öncesi)
for (const K of [window.Element, window.DocumentFragment, window.Document])
  if (K && !K.prototype.replaceChildren)
    K.prototype.replaceChildren = function (...k) {
      while (this.firstChild) this.removeChild(this.firstChild);
      this.append(...k);
    };
if (!String.prototype.replaceAll)
  String.prototype.replaceAll = function (a, b) {
    return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(typeof b === 'function' ? b(a) : b);
  };
if (!Array.prototype.at)
  Array.prototype.at = function (i) {
    i = Math.trunc(i) || 0;
    return this[i < 0 ? this.length + i : i];
  };
