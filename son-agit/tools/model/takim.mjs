import { SETS_ITEM } from '../../src/data/esyalar.js'; for (const k in SETS_ITEM) console.log(k, SETS_ITEM[k].cls || '-', Object.keys(SETS_ITEM[k].pieces).join(','));
