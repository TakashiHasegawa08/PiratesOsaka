export const white = "#faf7ff", cyan = "#05f4ff", yellow = "#ffda15", pink = "#ff4598";
export const navy = "#030328";

// 1行5ビットの字形
const glyphs = {
  A: [14,17,17,31,17,17,17], B: [30,17,17,30,17,17,30], C: [15,16,16,16,16,16,15],
  D: [30,17,17,17,17,17,30], E: [31,16,16,30,16,16,31], F: [31,16,16,30,16,16,16],
  G: [15,16,16,23,17,17,15], H: [17,17,17,31,17,17,17], I: [31,4,4,4,4,4,31],
  J: [7,2,2,2,2,18,12], K: [17,18,20,24,20,18,17], L: [16,16,16,16,16,16,31],
  M: [17,27,31,21,17,17,17], N: [17,25,29,21,23,19,17], O: [14,17,17,17,17,17,14],
  P: [30,17,17,30,16,16,16], Q: [14,17,17,17,21,18,13], R: [30,17,17,30,20,18,17],
  S: [15,16,16,14,1,1,30], T: [31,4,4,4,4,4,4], U: [17,17,17,17,17,17,14],
  V: [17,17,17,17,17,10,4], W: [17,17,17,21,31,27,17], X: [17,17,10,4,10,17,17],
  Y: [17,17,10,4,4,4,4], Z: [31,1,2,4,8,16,31],
  0: [14,17,17,17,17,17,14], 1: [4,12,4,4,4,4,14], 2: [30,1,1,14,16,16,31],
  3: [30,1,1,14,1,1,30], 4: [2,6,10,18,31,2,2], 5: [31,16,16,30,1,1,30],
  6: [15,16,16,30,17,17,14], 7: [31,1,2,4,4,4,4], 8: [14,17,17,14,17,17,14],
  9: [14,17,17,15,1,1,30], "!": [4,4,4,4,4,0,4], "+": [0,4,4,31,4,4,0],
  ">": [16,24,28,31,28,24,16], "-": [0,0,0,31,0,0,0],
};

export function label(ctx, str, x, y, color = white, step = 7, height = 8, align = "left") {
  const width = str.length * step - 1;
  if (align === "center") x -= Math.floor(width / 2);
  if (align === "right") x -= width;
  ctx.fillStyle = color;
  const weight = Math.max(1, Math.round(step / 4));
  for (const char of str) {
    const glyph = glyphs[char];
    if (glyph) glyph.forEach((row, j) => {
      const top = Math.round(j * height / 7);
      for (let i = 0; i < 5; i++) {
        if (row & (16 >> i)) {
          ctx.fillRect(x + Math.round(i * (step - weight - 1) / 4), y + top,
            weight, Math.min(height - top, Math.max(height >= 9 ? 2 : 1, Math.round((j + 1) * height / 7) - top)));
        }
      }
    });
    x += step;
  }
}

const letters = {
  T: ["111111111","111111111","111111111","000111000","000111000","000111000","000111000","000111000","000111000"],
  H: ["111000111","111000111","111000111","111111111","111111111","111111111","111000111","111000111","111000111"],
  A: ["000111000","001111100","001111100","011101110","011101110","111111111","111111111","111000111","111000111"],
  S: ["011111110","111111111","111000111","111110000","011111110","000011111","111000111","111111111","011111110"],
  E: ["11111111","11111111","11100000","11111110","11111110","11100000","11100000","11111111","11111111"],
  P: ["111111110","111111111","111000111","111000111","111111111","111111110","111000000","111000000","111000000"],
  N: ["1110000111","1111000111","1111100111","1111110111","1110111111","1110011111","1110001111","1110000111","1110000111"],
  I: Array(9).fill("111"),
  C: ["011111110","111111111","111000111","111000000","111000000","111000000","111000111","111111111","011111110"],
  "!": ["1111","1111","1111","1111","1111","0110","0000","1111","1111"],
};

function logoLine(ctx, text, top, h, color) {
  const gap = text === "THASE" ? 0.68 : 0.95;
  const units = [...text].reduce((n, c) => n + letters[c][0].length + gap, -gap);
  for (let depth = 6; depth >= 0; depth--) {
    for (let y = 0; y < h; y++) {
      const p = y / h;
      // 2段とも同じ中心と左右の斜辺を使い、影まで一続きの台形にする。
      const lineY = top + y + depth;
      const width = 128 + (lineY - 9) * 1.3;
      const scale = width / units;
      let x = (ctx.canvas.width - width) / 2;
      ctx.fillStyle = depth > 5 ? "#a30060" : depth ? "#cf006e" : color[Math.floor(p * color.length)];
      for (const c of text) {
        const row = letters[c][Math.floor(p * 9)];
        for (let i = 0; i < row.length; i++) {
          if (row[i] === "1") ctx.fillRect(Math.round(x), lineY, Math.round(x + scale) - Math.round(x), 1);
          x += scale;
        }
        x += gap * scale;
      }
    }
  }
}

let logo;
export function drawLogo(ctx) {
  if (!logo) {
    logo = document.createElement("canvas");
    logo.width = 240;
    logo.height = 89;
    const pen = logo.getContext("2d");
    logoLine(pen, "THASE", 9, 26, ["#ffdf13", "#ffd011", "#ffc910", "#ffb60c"]);
    logoLine(pen, "PANIC!!", 42, 31, ["#ff9b00", "#ff9000", "#ff8500", "#ff7805", "#ff4e32"]);
  }
  ctx.drawImage(logo, 0, 0);
}

export function frame(ctx, x, y, w, h, color = cyan, thickness = 2) {
  ctx.fillStyle = color;
  ctx.fillRect(x + 4, y, w - 8, thickness);
  ctx.fillRect(x + 4, y + h - thickness, w - 8, thickness);
  ctx.fillRect(x, y + 4, thickness, h - 8);
  ctx.fillRect(x + w - thickness, y + 4, thickness, h - 8);
  for (const dx of [x + 2, x + w - 5]) {
    for (const dy of [y + 2, y + h - 5]) ctx.fillRect(dx, dy, 3, 3);
  }
}

export function star(ctx, x, y, size, color = white) {
  ctx.fillStyle = color;
  ctx.fillRect(x - size, y, size * 2 + 1, 1);
  ctx.fillRect(x, y - size, 1, size * 2 + 1);
  if (size > 2) ctx.fillRect(x - 1, y - 1, 3, 3);
}
