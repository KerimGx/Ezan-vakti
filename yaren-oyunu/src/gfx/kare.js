// Çizilen kare sayacı: aynı karede ikinci kez istenen iskelet hesabı atlanır. 0 iken (araçlar) devre dışı
export const KARE = { n: 0 };
/** iskeletin kemik matrisleri karede bir kez hesaplanıp ekran kartına bir kez yollanır */
export function tekKare(sk) {
  const f = sk.update;
  sk.update = function () {
    if (KARE.n && this.kareN === KARE.n) return;
    this.kareN = KARE.n;
    f.call(this);
  };
  return sk;
}
