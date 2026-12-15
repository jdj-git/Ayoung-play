// Milliseconds relative to the most recent gesture. Keep the collar as
// the pivot for the head and the waistband as the pivot for the skirt.
function pulse(t, start, duration) {
  const u = (t - start) / duration;
  return u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 2 : 0;
}
function blink(t) {
  if (t < 0 || t > 235) return 0;
  const u = Math.min(1, t / 86, (235 - t) / 121);
  return u * u * (3 - 2 * u);
}

export function poseAt(action, t) {
  const hop = action === 'shoe' || action === 'stars';
  const cloth = ['top', 'skirt', 'dress'].includes(action);
  const idle = action === 'idle';
  const tAir = Math.max(0, Math.min(1, (t - 155) / 430));
  const lift = hop ? 4 * tAir * (1 - tAir) * 43 : 0;
  const bend = hop ? 10 * pulse(t, 0, 183) + 8 * pulse(t, 545, 224) : 0;
  const sway = pulse(t, 0, 720) - 0.45 * pulse(t, 530, 560);
  const follow = pulse(t, 118, 670) - 0.55 * pulse(t, 655, 505);
  return {
    lift,
    bend,
    blink: blink(t - (idle ? 120 : hop ? 540 : 355)),
    joy: idle ? 0 : pulse(t, 40, 1020),
    flutter:
      (action === 'wing' ? 0.16 : hop ? 0.09 : 0.018) * (pulse(t, 50, 480) + 0.65 * pulse(t, 480, 540)),
    tilt: (idle ? 0.021 : cloth ? 0.082 : 0.13) * sway,
    hair: (idle ? 0.014 : 0.11) * (follow - sway) + lift * 0.0012,
    lean: (cloth ? 0.046 : idle ? 0.006 : 0.014) * sway,
    skirt: (cloth ? 0.115 : hop ? 0.058 : idle ? 0.009 : 0.024) * follow,
    glint: idle ? 0 : pulse(t, 155, 880),
  };
}

// Upper lids follow the eye arch to the lower lash line. The iris stays
// fixed and is gradually occluded. Coordinates are local to the eye line.
export function eyelids(c, amount) {
  if (!amount) return;
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 48, side < 0 ? 1.5 : 0);
    c.scale(side, 1);
    const edge = -4 + 9 * amount;
    const arch = -32 + 52 * amount;
    const skin = c.createRadialGradient(-6, -9, 2, 0, -4, 35);
    skin.addColorStop(0, '#fcb298');
    skin.addColorStop(0.59, '#ef9c81');
    skin.addColorStop(1, side < 0 ? '#b66a50' : '#e39178');
    c.beginPath();
    c.moveTo(-26, 14);
    c.bezierCurveTo(-30, -40, 25, -46, 34, -5);
    c.lineTo(29, edge);
    c.bezierCurveTo(20, arch, -20, arch, -26, 14);
    c.fillStyle = skin;
    c.globalAlpha = Math.min(1, amount * 4);
    c.fill();
    c.strokeStyle = '#bf69534d';
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(-22, -3);
    c.bezierCurveTo(-17, -19, 18, -26, 25, -8);
    c.stroke();
    c.beginPath();
    c.moveTo(-26, 14);
    c.bezierCurveTo(-20, arch, 20, arch, 29, edge);
    c.quadraticCurveTo(32, edge - 1, 34, edge - 4);
    c.quadraticCurveTo(31, edge + 2, 26, edge + 2);
    c.bezierCurveTo(15, arch + 4, -19, arch + 1, -26, 14);
    c.fillStyle = '#532619';
    c.fill();
    c.strokeStyle = '#602e22';
    c.lineWidth = 1;
    for (let j = 0; j < 4; j++) {
      const u = 0.8 + j * 0.053,
        v = 1 - u;
      const x = -26 * v ** 3 - 60 * v * v * u + 60 * v * u * u + 29 * u ** 3;
      const y = 14 * v ** 3 + 3 * arch * v * u + edge * u ** 3;
      c.beginPath();
      c.moveTo(x, y + 1);
      c.quadraticCurveTo(x + 3, y, x + 5, y - 4);
      c.stroke();
    }
    c.restore();
  }
}
