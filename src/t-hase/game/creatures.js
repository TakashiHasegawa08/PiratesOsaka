const palette = {
  k: "#080722", w: "#fffaff", i: "#e8e5ff", p: "#ff50a9", l: "#cf95ef",
  r: "#ff323b", d: "#c70b41", h: "#ff7960",
  y: "#ffcf10", o: "#ed8714", a: "#fff75b",
  g: "#50f400", b: "#06b43e", m: "#dcff50",
  v: "#a443ff", u: "#6622cc", t: "#e397ff",
  s: "#cdd2ec", f: "#9296bf",
};

export const colors = ["#fffaff", palette.r, palette.y, palette.g, palette.v, palette.s];

const mochi = [
  "................",
  "................",
  "......wwww......",
  "....wwwwwwww....",
  "...wwwwwwwwww...",
  "..wwwwwwwwwwww..",
  ".wwkwwwkkwwwkww.",
  ".wwkkkkwwkkkkww.",
  "wwwiwwwwwwwwiwww",
  "wpppwwwwwwwwpppw",
  "wpppwwwwwwwwpppw",
  ".iwwwwwwwwwwwwi.",
  "..iiwwwwwwwwii..",
  "....llllllll....",
  "................",
  "................",
];
const giza = [
  "........r.......",
  "..r....rr.......",
  "..rr..rrrr...r..",
  "..rhrrrrrrrrrr..",
  "..rrrrrrrrrrr...",
  "...rkkrrrrkkr...",
  "r.rrkwkkkkwkr..r",
  "rrrkkwwkkwwkkrrr",
  ".rrrkkwwwwkkrrr.",
  "..rrrrkkkkrrrr..",
  "...rkkwkkwkkrr..",
  "..rrrkwkkwkrrr..",
  "..rrrdkkkkdrrr..",
  "..r..rrrrrr..r..",
  ".....rd..dr.....",
  "................",
];
const pico = [
  ".......ayy......",
  ".......yyo......",
  "........o.......",
  "........y.......",
  "...ayyyyyyyyy...",
  "..ayyyyyyyyyyo..",
  "..yykkkkkkkkyy..",
  "y.yykwwkkwwkyy.y",
  "y.yykwwkkwwkyy.y",
  "y.yykkkkkkkkyy.y",
  "o.yyyyyyyyyyyy.o",
  "..yyykkkkkkyyo..",
  "...oooooooooo...",
  "....yy....yy....",
  "...oyy....yyo...",
  "................",
];
const nyoro = [
  "...ggg.mgg......",
  ".wwwwgwwwwg.....",
  "wwkkwwwkkwwg....",
  "wwkkwwwkkwwm....",
  "wwkkwwwkkwwm....",
  ".wwwwgwwwwgm....",
  "...kgggggmm.....",
  "..pkp..mmmgg....",
  "..pp..ggggg.....",
  ".....gmmm..mmm..",
  "....mgm..mmgggm.",
  "....gggmmgg..mgg",
  "....mmmgmgg..bgm",
  ".....ggmgb......",
  "......mmb.......",
  "................",
];
const medama = [
  "......ttvv......",
  "....ttvvvvvv....",
  "...tvvuuuuuvv...",
  "..tvvuwwwwwuvv..",
  ".tvvuwwkkkwwuvv.",
  ".vvvuwkkkkkwuvv.",
  ".vvvuwkkkkkwuvv.",
  "vvvvuwwkkkwwuvvv",
  "vvvvvuwwwwwuvvvv",
  "vvvvvvuuuuuvvvvv",
  "vvvvvvvvvvvvvvvv",
  "vv.vvvvvvvvvv.vv",
  "v..vvv.vv.vvv..v",
  "u..vvu.vv.uvv..u",
  "....u..vu..u....",
  ".......u........",
];
const dokuro = [
  ".....iiiiii.....",
  "...iiisssssss...",
  "..iissssssssss..",
  ".iissssssssssss.",
  ".isssssssssssss.",
  "issskkksskkkssss",
  "isskkkksskkkksss",
  "isskkkksskkkksss",
  "isskkksssskkksss",
  ".sssksskkssksss.",
  "..sssskkkkssss..",
  "...ssssssssss...",
  "....ss.ss.ss....",
  "....ss.ss.ss....",
  "....ff.ff.ff....",
  "................",
];

const art = [mochi, giza, pico, nyoro, medama, dokuro];

// 目の範囲と瞬きのときの地色
const eyes = [
  [[3, 6, 10, 3, "w"]], [[4, 5, 8, 4, "r"]], [[5, 7, 6, 2, "k"]],
  [[1, 2, 9, 3, "w"]], [[5, 3, 7, 6, "w"]], [[3, 5, 4, 4, "s"], [9, 5, 4, 4, "s"]],
];

function sprite(type, expression) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 16;
  const ctx = canvas.getContext("2d");
  function rect(x, y, w, h, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, w, h);
  }
  art[type].forEach((row, y) => {
    [...row].forEach((ink, x) => {
      if (ink !== ".") rect(x, y, 1, 1, ink);
    });
  });
  if (expression) {
    for (const [x, y, w, h, bg] of eyes[type]) {
      const ink = bg === "k" ? "w" : "k";
      const mid = y + Math.floor(h / 2);
      rect(x, y, w, h, bg);
      if (expression === 1) {
        rect(x, mid, w, 1, ink);
      } else {
        const centers = w >= 8 ? [x + 2, x + w - 3] : [x + Math.floor(w / 2)];
        for (const cx of centers) {
          for (let d = -1; d <= 1; d++) {
            rect(cx + d, mid + d, 1, ink);
            rect(cx + d, mid - d, 1, ink);
          }
        }
      }
    }
    if (expression === 2 && type === 0) rect(7, 10, 2, 2, "k");
  }
  return canvas;
}

const sprites = art.map((_, type) => [0, 1, 2].map(face => sprite(type, face)));

export function creature(ctx, type, x, y, time, size = 16, squash = 0, flash = false) {
  const phase = time + type * 0.74 + x * 0.023;
  const blink = phase % 4.1 < 0.12;
  const breath = phase % 2.1 < 0.66 ? 1 : 0;
  const h = size - (squash || breath);
  ctx.drawImage(sprites[type][flash ? 2 : blink ? 1 : 0], Math.round(x), Math.round(y) + size - h, size, h);
}
