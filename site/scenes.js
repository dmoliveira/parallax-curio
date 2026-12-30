// Stage coordinates use Y up. t is a reversible cycle, k is the exhibit control.
export function exhibit(id, t, k, s) {
  const { box, ball, rod, ring, mesh, lathe, wedge, pose } = s;
  const tau = 2 * Math.PI,
    sin = Math.sin,
    cos = Math.cos,
    a = t * tau,
    p = pose((1 - cos(a)) / 2);
  const red = 0xa63c2d,
    gold = 0xd49c53,
    blue = 0x246b87,
    mint = 0x78a699,
    ivory = 0xf1deba,
    ink = 0x303c42,
    wood = 0x945b40;
  const row = (n, f) => {
    for (let i = 0; i < n; i++) f(i);
  };
  const point = (x, y, z = 0) => [x, y, z];
  const stick = (x, y, X, Y, c = wood, z = 0, r = 0.06) =>
    rod([x, y, z], [X, Y, z], r, c);
  function house(x, y, z, h = 1) {
    box(x, y + h / 2, z, 0.85, h, 0.8, ivory);
    wedge(x, y + h + 0.17, z, 0.72, 0.44, red);
    box(x, y + 0.32, z + 0.406, 0.22, 0.52, 0.035, blue);
  }
  function head(x, y, z, scale = 1) {
    ball(x, y, z, 0.22 * scale, 0.24 * scale, 0.21 * scale, ivory);
    rod([x, y - 0.17 * scale, z], [x, y - 0.82 * scale, z], 0.13 * scale, blue);
  }
  function lamp(x, y, len, angle) {
    let X = x + cos(angle) * len,
      Y = y + sin(angle) * len;
    stick(x, y, X, Y, gold, 0, 0.085);
    ball(x, y, 0, 0.16, 0.16, 0.16, ink);
    return [X, Y];
  }
  function tub(x, y, z, w, h, c) {
    box(x, y, z, w, 0.12, 0.95, c);
    for (const side of [-1, 1]) {
      box(x + (side * w) / 2, y + h / 2, z, 0.09, h, 0.95, c);
      box(x, y + h / 2, z + side * 0.47, w, h, 0.06, c);
    }
  }
  function shell(i, n) {
    let u = i / n,
      b = u * 13,
      r = 0.12 + u * (1 + k);
    ball(
      r * cos(b),
      1.65 + r * sin(b),
      0,
      0.12 + u * 0.35,
      0.12 + u * 0.32,
      0.14 + u * 0.32,
      i % 4 ? ivory : gold,
    );
  }
  switch (id) {
    case 3:
      s.root.rotation.y = 0.25 * sin(a);
      lathe(-0.95, 0, k, blue);
      lathe(1.35, 0, 0.34, ivory, 0.72);
      break;
    case 35:
      row(12, (i) => {
        let b = (Math.floor(t * 12) * tau) / 12 + (i * tau) / 12,
          x = 1.7 * cos(b),
          z = 1.7 * sin(b),
          f = sin((i * tau) / 12) * (k + 0.2);
        head(x, 1.75 + 0.25 * Math.abs(f), z, 0.8);
        stick(x, 1.2, x + f * 0.42, 0.75, red, z);
        stick(x, 1.2, x - f * 0.42, 0.75, red, z);
      });
      ring(0, 0.65, 0, 1.7, 0.1, gold, true);
      break;
    case 40: {
      for (let y = 0; y < 19; y++)
        for (let x = -8; x <= 8; x++)
          for (let z = -8; z <= 8; z++) {
            if (s.carve(x, y, z, k))
              box(
                x * 0.16,
                0.15 + y * 0.16,
                z * 0.16,
                0.162,
                0.162,
                0.162,
                gold,
              );
          }
      s.root.rotation.y = a;
      break;
    }
    case 1: {
      tub(0, 0.12, 0, 3, 0.26, red);
      let [x, y] = lamp(-1.25, 0.4, 1 + k, 0.14 + p * 1.2);
      let [u, v] = lamp(x, y, 1.15, 2.95 - p * 2.3);
      wedge(u, v, 0, 0.39, 0.4, gold);
      break;
    }
    case 2:
      wedge(0, 1, 0, 0.83, 2, ivory);
      row(7, (i) =>
        ring(0, 2 + i * (0.05 + k * 0.05), 0, 0.45, 0.034, gold, true),
      );
      rod([0, 2.25, 0], [2.4 * cos(a), 2.25, 2.4 * sin(a)], 0.1, gold);
      wedge(0, 2.75, 0, 0.7, 0.5, red);
      break;
    case 4:
      for (const d of [-1, 1])
        row(5, (i) => {
          let b = 0.2 + p * 1.2;
          let m = ball(
            d * (0.3 + i * 0.18) * sin(b),
            1.2 + (0.3 + i * 0.18) * cos(b),
            i * 0.12,
            0.6 + k * 0.5,
            0.045,
            0.38,
            i % 2 ? ivory : gold,
          );
          m.rotation.z = d * (1.57 - b);
        });
      stick(0, 0.8, 0, 1.8, ink);
      break;
    case 5:
      row(5, (i) => {
        let x = i * 0.85 - 1.7,
          y = 1.5 - i * 0.3;
        house(x, 0, -0.4, y);
        stick(x - 0.4, y, x + 0.44, y - 0.15 * k, blue, 0.65);
        if (Math.floor(t * 5) === i)
          ball(
            x - 0.4 + ((t * 5) % 1) * 0.84,
            y + 0.05,
            0.65,
            0.11,
            0.14,
            0.11,
            blue,
          );
      });
      break;
    case 6:
      row(65, (i) => shell(i, 65));
      box(-2.4 + 4.8 * t, 1.5, -0.55, 0.045, 3, 0.13, mint);
      break;
    case 7:
      row(9, (i) => {
        let x = (i - 4) * 0.43,
          b = a + i * 0.65 + k * 2;
        ball(x, 0.48, -0.42, 0.22, 0.22, 0.12, gold);
        stick(x, 0.48, x + 0.13 * cos(b), 1.1 + 0.16 * sin(b), wood, -0.42);
        ball(x, 1 + 0.16 * sin(b), 0, 0.4, 0.22, 0.12, blue);
      });
      box(0, 1.33 + 0.18 * sin(a + k * 2), 0, 0.8, 0.18, 0.36, red);
      wedge(0, 1.7 + 0.18 * sin(a + k * 2), 0, 0.33, 0.55, ivory);
      break;
    case 8:
    case 28:
    case 27: {
      let tree = id === 27;
      row(40, (i) => {
        let u = i / 40,
          v = (i + 1) / 40,
          f = (h) => [
            sin(h * 5) * 0.25 + (k - 0.5) * h * h * 3,
            0.1 + h * (1.7 + p),
            cos(h * 6) * 0.16,
          ];
        rod(f(u), f(v), 0.085, tree ? wood : mint);
        if (i % 4 === 0) {
          let [x, y, z] = f(u),
            d = i % 8 ? 1 : -1;
          rod(
            [x, y, z],
            [x + d * 0.55, y + 0.34, z],
            0.055,
            tree ? wood : mint,
          );
          ball(
            x + d * 0.55,
            y + 0.36,
            z,
            0.26,
            0.15,
            0.16,
            id === 28 ? red : mint,
          );
        }
      });
      if (id === 8) ball((k - 0.5) * 3, 3, 0, 0.28, 0.28, 0.28, gold);
      if (tree) box(1, 0.45, 0, 1, 0.12, 0.45, wood);
      break;
    }
    case 9:
      ball(0, 1.45, 0, 0.86, 1.18, 0.46, ivory);
      for (const d of [-1, 1]) {
        ball(d * 0.33, 1.65, 0.41, 0.19, 0.08, 0.07, ink);
        stick(
          d * 0.13,
          1.93,
          d * 0.57,
          1.92 + d * (k - 0.5) * 0.55,
          wood,
          0.39,
        );
      }
      ball(0, 1.38, 0.46, 0.13, 0.23, 0.14, ivory);
      stick(-0.26, 1, 0.29, 1.02 + p * 0.1, red, 0.41);
      break;
    case 10:
      row(15, (i) => {
        let b = (i * Math.PI) / 14,
          m = box(
            cos(b) * 1.5,
            0.25 + sin(b) * (1 + k),
            0,
            0.37,
            0.48,
            0.64,
            i === 7 ? gold : ivory,
          );
        m.rotation.z = b - 1.57;
      });
      box(0, 0.2 + (1 - p) * 0.57, 0, 2, 0.18, 0.55, red);
      break;
    case 11: {
      let letters = [
        [-1, 0, -1, 1],
        [-1, 0.5, -0.45, 0.5],
        [-0.45, 0, -0.45, 1],
        [0, 0, 0, 1],
        [0.5, 0, 0.5, 1],
        [0.5, 0, 1.2, 0],
      ];
      for (let [x, y, X, Y] of letters) stick(x, 0.65 + y, X, 0.65 + Y, gold);
      s.light.position.set(-3 + 6 * k, 3, 2 + sin(a));
      break;
    }
    case 12:
      row(2, (j) =>
        row(28, (i) => {
          let b = (i * tau) / 28 + (j ? -a : a),
            x = (j - 0.5) * 1.8;
          ball(
            x + cos(b) * (0.74 + k * 0.19),
            1.22 + sin(b) * (0.75 - k * 0.2),
            0,
            0.145,
            0.15,
            0.15,
            j ? gold : blue,
          );
          if (i % 7 === 0)
            stick(
              x,
              1.22,
              x + cos(b) * 0.73,
              1.22 + sin(b) * 0.65,
              j ? gold : blue,
            );
        }),
      );
      break;
    case 13:
      box(1.45, 2.05, 0, 1.45, 0.3, 1.6, wood);
      box(1.95, 1, -0.5, 0.25, 2, 1.5, wood);
      box(-2 + 4 * t, 0.54, 0, 1.15, 0.68, 0.65, red);
      box(-2 + 4 * t, 1.04 + (1 - p) * k, 0, 1.42, 0.14, 0.91, gold);
      break;
    case 14:
      box(0, 0.4, 0, 4, 0.15, 1, ink);
      row(6, (i) => {
        let u = (t + i / 6) % 1;
        ball(
          u * 4 - 2,
          0.65,
          i % 2 && u > 0.55 ? (u - 0.55) * k * 2 : 0,
          0.21,
          i % 2 ? 0.38 : 0.15,
          0.2,
          ivory,
        );
      });
      stick(0, 0.7, 0.35 * cos(a), 0.7 + 0.35 * sin(a), gold);
      break;
    case 15: {
      let b = (k - 0.5) * 0.85 + 0.15 * sin(a);
      stick(0, 0, 0, 1.8, ink);
      stick(
        -1.6 * cos(b),
        1.8 - 1.6 * sin(b),
        1.6 * cos(b),
        1.8 + 1.6 * sin(b),
        gold,
      );
      ball(-1.6 * cos(b), 1.55 - 1.6 * sin(b), 0, 0.37, 0.37, 0.37, ivory);
      box(
        (0.6 + k) * cos(b),
        1.58 + (0.6 + k) * sin(b),
        0,
        0.35,
        0.45,
        0.35,
        red,
      );
      break;
    }
    case 16:
      for (const d of [-1, 1]) {
        let path = (u) => [
          u * 4 - 2,
          1.9 - u * 1.5 + 0.22 * sin(u * tau),
          d * (0.45 + k * 0.58 * sin(Math.PI * u)),
        ];
        row(30, (i) => rod(path(i / 30), path((i + 1) / 30), 0.05, gold));
        let [x, y, z] = path(t ** (d === 1 ? 1 + k * 0.4 : 1));
        ball(x, y + 0.17, z, 0.17, 0.17, 0.17, d > 0 ? red : blue);
      }
      break;
    case 17:
      for (const z of [-0.4, 0.4])
        for (const d of [-1, 1])
          stick(
            d * (0.18 + p * 0.62),
            0.12,
            -d * (0.18 + p * 0.62),
            1 + k * 0.5,
            wood,
            z,
          );
      box(0, 1 + k * 0.5, 0, 0.45 + p * 1.25, 0.15, 1, blue);
      break;
    case 18:
      row(90, (i) => {
        let x = i % 10,
          y = Math.floor(i / 10);
        if (y > t * 9 || (x === Math.floor(k * 9) && y > 3)) return;
        ring(
          (x - 4.5) * 0.27,
          0.28 + y * 0.24,
          0,
          0.15,
          0.034,
          y % 2 ? blue : ivory,
        );
      });
      break;
    case 19: {
      let x = -1.7 + 2.8 * t;
      box(x, 0.45, 0.35, 1, 0.32, 0.6, blue);
      box(x, 0.73, 0.35, 0.45, 0.37, 0.4, ivory);
      rod([x, 0.66, 0.35], [0.4, 0.55 + (1 - t) * k, 0], 0.035, ink);
      stick(0.4, 0.55 + (1 - t) * k, 1.65, 1.8, gold);
      wedge(1.65, 1.68, 0, 0.27, 0.38, gold);
      break;
    }
    case 20:
      for (const d of [-1, 1]) {
        let [x, y] = lamp(d * 1.7, 0.2, 1.25, d < 0 ? 0.85 : 2.29);
        let [u, v] = lamp(x, y, 0.45 + k * 0.6, d < 0 ? 0.35 : 2.79);
        ball(u, v, 0, 0.13, 0.18, 0.15, ink);
      }
      ball((t - 0.5) * 1.6, 1.54, 0, 0.19, 0.27, 0.19, ivory);
      break;
    case 21:
      house(-0.8, 0, 0, 1.2);
      row(8, (i) =>
        box(0.25 + k, 0.45, (i - 3.5) * 0.21, 0.12, 0.9, 0.14, wood),
      );
      row(12, (i) =>
        ball(
          0.45 + k + i * 0.07,
          0.13,
          sin(i * 8) * 0.6,
          0.42,
          0.12 + p * 0.3,
          0.34,
          ivory,
        ),
      );
      break;
    case 22:
      row(48, (i) => {
        let u = i / 47;
        ball(
          (u - 0.5) * 4,
          0.16,
          sin(u * 6 + k) * (0.4 + p * 0.8),
          0.22,
          0.06,
          0.29,
          blue,
        );
      });
      ball((k - 0.5) * 3, 0.32, 0, 0.35, 0.36, 0.3, ink);
      break;
    case 23:
      row(9, (i) =>
        box((i - 4) * 0.25, 0.1, 0, 0.03 + k * 0.09, 0.1, 3.1, wood),
      );
      box(0, 0.62, t * 3 - 1.5, 2.6, 0.92, 0.75, 0x98d8dc);
      break;
    case 24:
      row(40, (i) =>
        box(
          ((i % 8) - 3.5) * 0.42 + (Math.floor(i / 8) % 2) * 0.18,
          0.22 + Math.floor(i / 8) * 0.35,
          0,
          0.4,
          0.32,
          0.3,
          red,
        ),
      );
      for (let j = 0; j < 3; j++) {
        let w = Math.max(0.02, 3.6 - (k * 0.85 + t * 0.15) * (j + 1) * 1.5);
        box(
          -1.7 + w / 2,
          1,
          0.2 + j * 0.06,
          w,
          1.9,
          0.06,
          [wood, mint, ivory][j],
        );
      }
      break;
    case 25:
      box(0, 0.15 + p * 0.48, 0, 3.9, 0.12, 2.3, blue);
      row(24, (i) => {
        let b = (i * tau) / 12;
        ball(
          (i < 12 ? -0.78 : 0.78) + cos(b) * 0.82,
          0.19 + k * 0.38,
          sin(b) * 0.76,
          0.27,
          0.25,
          0.3,
          wood,
        );
      });
      break;
    case 26:
      row(62, (i) => {
        let u = (i * 0.037 + t) % 1,
          d = i % 2 ? 1 : -1;
        ball(
          d * (0.12 + (i % 9) * 0.11 + u * k),
          2.4 - u * 2.2,
          u * 1.8 - 0.9,
          0.13,
          0.12,
          0.14,
          ivory,
        );
      });
      break;
    case 29:
      lathe(0, 0, k, red, 1, (h, b) => 1 + 0.15 * k * p * h * sin(b * 3));
      break;
    case 30:
      row(20, (i) => {
        if (i / 20 <= t + 0.04)
          wedge(
            0,
            0.15 + i * 0.115,
            0,
            0.66,
            0.11,
            i === Math.round(k * 18) ? ink : i % 2 ? mint : ivory,
            1,
          );
      });
      break;
    case 31:
      row(9, (i) => {
        let x = (i - 4) * 0.38,
          z = (i % 3) * 0.38;
        box(x, 1, z, 0.37, 1.7, 0.16, ivory);
        ball(
          x + (k - 0.5) * z,
          1.1 + 0.05 * sin(a),
          z + 0.1,
          0.19,
          0.45 * Math.sqrt(1 - ((i - 4) / 4.5) ** 2),
          0.04,
          red,
        );
      });
      break;
    case 32:
      for (const d of [-1, 1]) {
        box(d * (1.3 + 0.35 * k), 1, 0, 0.12, 2, 2.2, wood).rotation.y =
          d * k * 0.4;
        head(d * 0.75, 1.25, d * 0.65);
      }
      box(0, 1, -1.1, 3, 2, 0.14, mint);
      s.light.position.x = 3 * cos(a);
      break;
    case 33:
      row(25, (i) => {
        let x = (i - 12) * 0.14,
          r = 0.14 + (0.36 + k * 0.25) * Math.exp(-x * x);
        if (i % 4 === 0)
          ring(x, 1.2 + 0.18 * sin(x * 2), 0, r, 0.04, gold).rotation.y = 1.57;
        else if (i / 25 < t)
          ball(x, 1.2 + 0.18 * sin(x * 2), 0, 0.15, r, r, mint);
      });
      break;
    case 34:
      row(28, (i) => {
        let m = box(
          (i - 14) * 0.115,
          1 + 0.25 * sin(i * 0.35),
          0,
          0.145,
          0.09,
          1.65,
          wood,
        );
        m.material.roughness = k;
        m.rotation.z = 0.55 * cos(i * 0.35);
      });
      s.light.position.set(3 * cos(a), 2, 3 * sin(a));
      break;
    case 36:
      lathe(0, 0, 0.45, ivory, 0.9);
      row(10, (i) => {
        let b = (i * tau) / 10 + a;
        box(
          cos(b) * (1 + k),
          0.9,
          sin(b) * (1 + k),
          0.26,
          0.7,
          0.09,
          i % 2 ? blue : red,
        ).rotation.y = -b;
      });
      break;
    case 37:
      row(14, (i) => {
        let b = p * k * 1.35;
        box(
          (i - 6.5) * 0.25 * cos(b),
          0.65,
          0,
          0.25,
          0.045,
          1.5,
          i % 3 ? mint : gold,
        ).rotation.z = (i % 2 ? 1 : -1) * b;
      });
      break;
    case 38:
      s.root.rotation.y = 0.26 * sin(a);
      row(3, (j) =>
        row(36, (i) => {
          let x = i % 6,
            y = Math.floor(i / 6);
          ring(
            (x - 2.5) * 0.34 + (j - 1) * (k - 0.5) * 1.5,
            0.5 + y * 0.34,
            j * 0.35,
            0.16,
            0.059,
            j === 1 ? ink : gold,
          );
        }),
      );
      break;
    case 39:
      row(15, (i) => {
        let x = ((i % 5) - 2) * 0.48,
          y = Math.floor(i / 5) * 0.48;
        let c = [red, gold, blue, mint][i % 4];
        box(x, 1 + y, 0, 0.44, 0.44, 0.08, c);
        box(
          x + (t - 0.5) * y * 2,
          0.04,
          0.4 + (1 + k) * y,
          0.46,
          0.04,
          0.49,
          c,
        );
      });
      break;
    case 41:
      row(30, (i) => {
        let u = (i % 15) / 15;
        if (u > t) return;
        let d = i < 15 ? 1 : -1;
        ball(
          d * (2 - u * (1.5 + k)),
          0.075,
          u - 0.5 + (i % 2) * 0.15,
          0.12,
          0.05,
          0.18,
          wood,
        );
      });
      box(0, 0.33, 0.3, 0.46, 0.44, 0.23, red);
      break;
    case 42:
      box(0, 0.5, 0, 2, 0.2, 0.9, wood);
      ball(0.35, 0.8 + p * 0.48, 0, 0.25, 0.3, 0.18, ivory);
      for (let d of [-1, 1])
        ball(0.35 + d * 0.1, 1.08 + p * 0.48, 0, 0.08, 0.24, 0.07, ivory);
      box(3 * (t - 0.5) + (k - 0.5), 1.1, 0.55, 1.1, 1.8, 0.08, red);
      break;
    case 43:
      row(4, (i) => {
        box(0, 0.12 + i * (0.58 + k * 0.2), 0, 2.1, 0.12, 1.1, wood);
        box(-0.8, 0.39 + i * (0.58 + k * 0.2), -0.4, 0.23, 0.56, 0.22, red);
      });
      box(1.34, 0.23 + t * (1.8 + k * 0.6), 0, 0.64, 0.45, 0.64, gold);
      break;
    case 44:
      tub(0, 0.1, 0, 2.9, 0.32, red);
      for (let d of [-1, 1])
        stick(d * 1.22, 0.4, d * 1.22, 0.55 + p * 1.7, gold);
      row(8, (i) =>
        box(
          (i - 3.5) * 0.36,
          0.56 + p * 1.7,
          0,
          0.36,
          0.12,
          0.5 + k,
          i % 2 ? ivory : red,
        ),
      );
      row(6, (i) => ball((i - 2.5) * 0.39, 0.42, 0, 0.15, 0.17, 0.15, blue));
      break;
    case 45:
      row(3, (j) =>
        row(6, (i) => {
          let x = ((i * (0.8 + k * 0.18) + t * (j + 1) * 4.8) % 4.8) - 2.4;
          if (j === 0) wedge(x, 0.65, -1, 0.68, 1.3, mint);
          if (j === 1) house(x, 0, 0, 0.55);
          if (j === 2) box(x, 0.29, 1, 0.1, 0.58, 0.13, wood);
        }),
      );
      break;
    case 46:
      lathe(0, 0, 0.2, blue, 0.85);
      ring(0.68 + 0.27 * k, 0.92, 0, 0.37 + 0.23 * k, 0.09, gold);
      s.root.rotation.z = 0.55 * p;
      break;
    case 47:
      box(0, 0.18 + k * 0.19, -0.6, 4, 0.35 + k * 0.38, 1.2, ivory);
      head(1, 1.85 + k * 0.35, -0.5);
      ball(-1.8 + t * 3.6, 0.12, 0.36, 0.15, 0.09, 0.11, ink);
      row(6, (i) =>
        stick(
          -1.8 + t * 3.6 + ((i % 3) - 1) * 0.08,
          0.1,
          -1.8 + t * 3.6 + ((i % 3) - 1) * 0.13,
          0.03,
          ink,
          0.36 + (i < 3 ? 0.1 : -0.1),
          0.02,
        ),
      );
      break;
    case 48:
      box(0, 0.75, 0, 1.5, 0.15, 0.8, wood);
      row(4, (i) =>
        stick(
          ((i % 2) - 0.5) * 1.2,
          0,
          ((i % 2) - 0.5) * 1.2,
          0.74,
          wood,
          i < 2 ? -0.3 : 0.3,
        ),
      );
      if (t > 0.5)
        row(7, (i) =>
          ball(
            sin(i * 3) * 0.75,
            1.8 + 0.25 * cos(i),
            sin(i) * 0.4,
            0.19,
            0.24,
            0.18,
            i % 2 ? red : gold,
          ),
        );
      box((t - 0.5) * 5, 1.25, 0.75, 0.9 + k, 2.5, 0.12, mint);
      break;
    case 49: {
      let b = 0.1 + p * 1.25,
        L = 1.3 + k;
      let x = -1 + cos(b) * L,
        y = 0.45 + sin(b) * L;
      stick(-1, 0.45, x, y, wood, 0, 0.14);
      stick(x, y, x + 0.35, y - 0.3, gold);
      row(32, (i) => {
        let u = (i / 31) * b;
        ball(-0.65 + cos(u) * L, 0.15 + sin(u) * L, 0, 0.03, 0.03, 0.03, ink);
      });
      break;
    }
    case 50:
      row(12, (i) => {
        let x = ((i % 4) - 1.5) * 0.9,
          z = (Math.floor(i / 4) - 1) * 0.85;
        house(x, 0, z, 0.48);
        let hit = Math.hypot(x - (k - 0.5) * 3, z) < t * 4;
        ball(x + 0.25, 0.59, z + 0.28, 0.11, 0.13, 0.11, hit ? gold : ink);
      });
      wedge((k - 0.5) * 3, 1, 0, 0.31, 2, red);
      ring((k - 0.5) * 3, 0.13, 0, 0.04 + t * 4, 0.028, gold, true);
      break;
  }
}
