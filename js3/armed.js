// Герой класса с его оружием в руках и плащом выбранного цвета
import { Build } from './engine.js';
import { Hero } from './actor.js';
import { WPN, SHIELD } from './dun-art.js';
export const armed = (c, wear = {}) => { const h = new Hero(c, { ...wear, hand: null }), b = new Build({ ao: 0, raw: 1 }), o = c === 'tank' ? new Build({ ao: 0, raw: 1 }) : null; WPN[c]?.(b); if (o) SHIELD(o); if (WPN[c]) h.arm(c, b, o); return h; };
