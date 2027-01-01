// Детская палитра старых вещей превращается в краски этого мира: дерево, ржавчина, мох, сланец, старая латунь
const H = {}, SRGB = 'srgb';
export function mute(c, g = 0) {
  c.getHSL(H, SRGB); let { h, s, l } = H; if (g > .5) { if (h > .8 || h < .02) h = .05; return c.setHSL(h, Math.min(1, s * .95), l * .92, SRGB); }
  if (s < .12) { s = Math.min(s, .08); h = .09; l = l > .82 ? .72 : l * .8; if (l > .6) s = .2; }
  else if (l > .86) { h = h > .55 && h < .8 ? .57 : .1; s = .24; l = .72; }
  else if (h > .8 && h < .955) { h = .985; s *= .46; l *= .6; } else if (h >= .955 || h < .025) { h = .018; s *= .66; l *= .64; }
  else if (h < .095) { s *= .78; l *= .7; } else if (h < .165) { h = .105; s *= .66; l *= .72; }
  else if (h < .4) { h = h * .7 + .07; s = Math.min(.5, s * .9); l *= .62; } else if (h < .53) { h = .44; s *= .4; l *= .56; } else if (h < .66) { h = .575; s *= .48; l *= .62; } else { h = .68; s *= .34; l *= .56; }
  return c.setHSL(h, s, l, SRGB);
}
