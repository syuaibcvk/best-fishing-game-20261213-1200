// Vector fish, one silhouette per species: pike long, catfish whiskered,
// eel a ribbon, koi golden with flowing fins. Drawn facing +x.

function bodyPath(ctx, len, h, shape) {
  const nose = len / 2;
  const tail = -len / 2;
  ctx.beginPath();
  if (shape === 'pike') {
    ctx.moveTo(nose, 2); ctx.quadraticCurveTo(nose * 0.4, -h * 0.42, tail * 0.55, -h * 0.3);
    ctx.quadraticCurveTo(tail, -h * 0.12, tail, 0);
    ctx.quadraticCurveTo(tail, h * 0.16, tail * 0.5, h * 0.3);
    ctx.quadraticCurveTo(nose * 0.45, h * 0.4, nose, 2);
  } else if (shape === 'catfish') {
    ctx.moveTo(nose, 0); ctx.quadraticCurveTo(nose * 0.75, -h * 0.62, 0, -h * 0.5);
    ctx.quadraticCurveTo(tail * 0.8, -h * 0.28, tail, 0);
    ctx.quadraticCurveTo(tail * 0.8, h * 0.34, 0, h * 0.52);
    ctx.quadraticCurveTo(nose * 0.8, h * 0.6, nose, 0);
  } else if (shape === 'perch' || shape === 'koi') {
    ctx.moveTo(nose, 0); ctx.quadraticCurveTo(nose * 0.3, -h * 0.78, tail * 0.55, -h * 0.42);
    ctx.quadraticCurveTo(tail, -h * 0.14, tail, 0);
    ctx.quadraticCurveTo(tail, h * 0.2, tail * 0.5, h * 0.48);
    ctx.quadraticCurveTo(nose * 0.35, h * 0.72, nose, 0);
  } else { // trout, bass, carp
    ctx.moveTo(nose, 0); ctx.quadraticCurveTo(nose * 0.35, -h * 0.6, tail * 0.6, -h * 0.36);
    ctx.quadraticCurveTo(tail, -h * 0.12, tail, 0);
    ctx.quadraticCurveTo(tail, h * 0.16, tail * 0.55, h * 0.4);
    ctx.quadraticCurveTo(nose * 0.4, h * 0.58, nose, 0);
  }
  ctx.closePath();
}

function tailFin(ctx, len, h, shape, wag) {
  const x = -len / 2;
  const spread = shape === 'koi' ? 0.95 : shape === 'eel' ? 0.3 : 0.72;
  ctx.beginPath();
  ctx.moveTo(x + 4, 0);
  ctx.quadraticCurveTo(x - len * 0.22, -h * spread + wag, x - len * 0.3, -h * spread * 0.9 + wag);
  ctx.quadraticCurveTo(x - len * 0.16, wag * 0.4, x - len * 0.3, h * spread * 0.9 + wag);
  ctx.quadraticCurveTo(x - len * 0.2, h * spread * 0.6 + wag, x + 4, 0);
  ctx.closePath();
  ctx.fill();
}

export function drawFish(ctx, species, x, y, len, dir, time, opts = {}) {
  const h = len * (species.shape === 'pike' ? 0.24 : species.shape === 'eel' ? 0.16 : 0.42);
  const wag = Math.sin(time * (opts.thrash ? 14 : 5) + (opts.phase || 0)) * h * 0.22;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate((opts.tilt || 0) * dir);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  if (opts.shadow) {
    ctx.fillStyle = 'rgba(18,44,62,0.55)';
    if (species.shape === 'eel') drawEel(ctx, len, h, wag);
    else { tailFin(ctx, len, h, species.shape, wag); bodyPath(ctx, len, h, species.shape); ctx.fill(); }
    ctx.restore();
    return;
  }
  ctx.fillStyle = species.fin;
  tailFin(ctx, len, h, species.shape, wag);
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(len * 0.12, -h * 0.42);
  ctx.quadraticCurveTo(-len * 0.08, -h * (species.shape === 'perch' ? 0.95 : 0.72), -len * 0.3, -h * 0.3);
  ctx.quadraticCurveTo(-len * 0.05, -h * 0.34, len * 0.12, -h * 0.42);
  ctx.fill();
  if (species.shape === 'eel') {
    drawEel(ctx, len, h, wag, species);
  } else {
    const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    grad.addColorStop(0, species.body);
    grad.addColorStop(0.62, species.body);
    grad.addColorStop(1, species.belly);
    bodyPath(ctx, len, h, species.shape);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,40,50,0.35)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    paintPattern(ctx, species, len, h);
  }
  // pectoral fin
  ctx.fillStyle = species.fin;
  ctx.globalAlpha *= 0.85;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, h * 0.12);
  ctx.quadraticCurveTo(len * 0.02, h * 0.62, -len * 0.14, h * 0.5);
  ctx.quadraticCurveTo(len * 0.02, h * 0.2, len * 0.16, h * 0.12);
  ctx.fill();
  ctx.globalAlpha = opts.alpha !== undefined ? opts.alpha : 1;
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(30,40,50,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, h * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#17222e';
  ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.14, Math.max(2, len * 0.028), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.37, -h * 0.18, Math.max(0.8, len * 0.01), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,50,0.55)';
  ctx.beginPath();
  ctx.moveTo(len / 2 - 1, h * 0.06);
  ctx.quadraticCurveTo(len * 0.42, h * 0.14, len * 0.36, h * 0.1);
  ctx.stroke();
  if (species.shape === 'catfish') {
    ctx.strokeStyle = species.belly;
    ctx.lineWidth = 2;
    for (const dy of [-0.16, 0.05, 0.24]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, h * dy);
      ctx.quadraticCurveTo(len * 0.66, h * (dy + 0.18), len * 0.78, h * (dy + 0.42));
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawEel(ctx, len, h, wag, species) {
  ctx.beginPath();
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = len / 2 - t * len;
    const py = Math.sin(t * 5.2) * h * 0.9 + wag * t;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = species ? species.body : 'rgba(18,44,62,0.55)';
  ctx.lineWidth = h * 0.95;
  ctx.lineCap = 'round';
  ctx.stroke();
  if (species) {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = h * 0.3;
    ctx.stroke();
  }
}

function paintPattern(ctx, species, len, h) {
  ctx.save();
  bodyPath(ctx, len, h, species.shape);
  ctx.clip();
  if (species.id === 'perch') {
    ctx.fillStyle = 'rgba(120,60,10,0.45)';
    for (let i = 0; i < 5; i++) ctx.fillRect(len * 0.28 - i * len * 0.15, -h * 0.6, len * 0.055, h * 1.2);
  } else if (species.id === 'trout') {
    ctx.fillStyle = 'rgba(90,25,15,0.55)';
    for (let i = 0; i < 26; i++) {
      const px = ((i * 37) % 90) / 100 * len - len * 0.45;
      const py = (((i * 53) % 70) / 100 - 0.35) * h;
      ctx.beginPath(); ctx.arc(px, py, 2.1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,150,90,0.5)';
    ctx.fillRect(-len / 2, -h * 0.08, len, h * 0.2);
  } else if (species.id === 'bass' || species.id === 'pike') {
    ctx.fillStyle = 'rgba(240,245,210,0.5)';
    for (let i = 0; i < 18; i++) {
      const px = ((i * 41) % 88) / 100 * len - len * 0.44;
      const py = (((i * 29) % 64) / 100 - 0.32) * h;
      ctx.beginPath(); ctx.ellipse(px, py, 4.4, 2.2, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.id === 'carp' || species.id === 'koi') {
    ctx.strokeStyle = species.id === 'koi' ? 'rgba(190,110,0,0.5)' : 'rgba(70,85,35,0.45)';
    ctx.lineWidth = 1.3;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        ctx.beginPath();
        ctx.arc(len * 0.34 - c * len * 0.12 + (r % 2) * 5, -h * 0.32 + r * h * 0.2, len * 0.055, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    }
    if (species.id === 'koi') {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.ellipse(len * 0.05, -h * 0.12, len * 0.13, h * 0.2, 0.3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}
