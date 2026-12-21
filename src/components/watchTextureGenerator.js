import * as THREE from 'three';

/**
 * Photorealistic Luxury Dial Texture Generator — FLUIDIC A3016 Nepal
 * - Anthracite/deep charcoal guilloché sunburst dial with radial engraved lines
 * - Hour numerals seated comfortably inside the circle
 * - 12 o'clock: Moonphase complication subdial with silver rim, 60/40/20 markings & moon/stars disc
 * - 3 o'clock: Precision beveled date window displaying '9' flanked by 'AUTOMATIC CHRONOMETER'
 * - 6 o'clock: Open-Heart mechanical aperture revealing balance wheel with gold spokes & ruby jewel
 * - 9 o'clock: '01' sub-marker with 'A3016' insignia
 * - Perimeter: Fine railroad minute/second track with crisp tick marks
 */
export function createDialTexture(edition) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const cx = 512;
  const cy = 512;
  const dialRadius = 512;

  // 1. DYNAMIC HAUTE-HORLOGERIE COLOR PALETTE
  let edgeColor, baseColor, centerGlow, rayHighlight, textColor, trackColor, giltAccent;

  if (edition?.id === 'steel') {
    edgeColor = '#030D1E';
    baseColor = '#0C234E';
    centerGlow = '#1D4ED8';
    rayHighlight = 'rgba(147, 197, 253, 0.15)';
    textColor = '#FFFFFF';
    trackColor = 'rgba(255, 255, 255, 0.45)';
    giltAccent = '#38BDF8';
  } else if (edition?.id === 'dlc') {
    edgeColor = '#020205';
    baseColor = '#090814';
    centerGlow = '#2E1065';
    rayHighlight = 'rgba(192, 132, 252, 0.14)';
    textColor = '#E2E8F0';
    trackColor = 'rgba(34, 211, 238, 0.45)';
    giltAccent = '#C084FC';
  } else if (edition?.id === 'rose') {
    edgeColor = '#D4C4B0';
    baseColor = '#F2E9DE';
    centerGlow = '#FFFDF9';
    rayHighlight = 'rgba(180, 101, 74, 0.08)';
    textColor = '#2E1A12';
    trackColor = 'rgba(58, 32, 22, 0.60)';
    giltAccent = '#B4654A';
  } else if (edition?.id === 'titanium') {
    edgeColor = '#01180A';
    baseColor = '#05381A';
    centerGlow = '#059669';
    rayHighlight = 'rgba(245, 158, 11, 0.16)';
    textColor = '#F8FAFC';
    trackColor = 'rgba(245, 158, 11, 0.65)';
    giltAccent = '#F59E0B';
  } else {
    edgeColor = '#04060A';
    baseColor = edition?.dialColor || '#14171D';
    centerGlow = '#2A303C';
    rayHighlight = 'rgba(255, 255, 255, 0.08)';
    textColor = '#FFFFFF';
    trackColor = 'rgba(255, 255, 255, 0.4)';
    giltAccent = '#38BDF8';
  }

  // Solid background fill across entire canvas — prevents transparent margin sampling
  ctx.fillStyle = edgeColor;
  ctx.fillRect(0, 0, 1024, 1024);

  // Fumé Sunray Gradient
  const bgGrad = ctx.createRadialGradient(cx, cy, 25, cx, cy, dialRadius);
  bgGrad.addColorStop(0, centerGlow);
  bgGrad.addColorStop(0.35, baseColor);
  bgGrad.addColorStop(0.85, edgeColor);
  bgGrad.addColorStop(1, '#000000');
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, dialRadius, 0, Math.PI * 2);
  ctx.fill();

  // 2. AUDEMARS PIGUET SIGNATURE "GRANDE TAPISSERIE" WAFFLE GUILLOCHÉ
  // High-precision raised micro-pyramid squares with specular highlights and bevel shadows
  const tapSize = 15;
  const tapStep = 18;
  const tapLimit = dialRadius - 62;

  ctx.save();
  for (let gx = -tapLimit; gx <= tapLimit; gx += tapStep) {
    for (let gy = -tapLimit; gy <= tapLimit; gy += tapStep) {
      const dist = Math.sqrt(gx * gx + gy * gy);
      if (dist > tapLimit) continue;
      // Skip subdial windows so complications stay ultra-clean
      if (Math.abs(gx) < 85 && Math.abs(gy - 155) < 78) continue; // 6 o'clock tourbillon
      if (Math.abs(gx) < 88 && Math.abs(gy + 145) < 85) continue; // 12 o'clock celestial
      if (gx < -160 && Math.abs(gy) < 38) continue; // 9 o'clock subdial

      const px = cx + gx;
      const py = cy + gy;

      // Base tapisserie square with subtle fill
      ctx.fillStyle = (edition?.id === 'rose') ? 'rgba(180, 140, 110, 0.18)' : 'rgba(255, 255, 255, 0.04)';
      ctx.fillRect(px, py, tapSize, tapSize);

      // Top & Left beveled specular edge (light source from top-left)
      ctx.strokeStyle = (edition?.id === 'rose') ? 'rgba(255, 255, 255, 0.40)' : 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, py + tapSize);
      ctx.lineTo(px, py);
      ctx.lineTo(px + tapSize, py);
      ctx.stroke();

      // Bottom & Right beveled shadow edge
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.moveTo(px + tapSize, py);
      ctx.lineTo(px + tapSize, py + tapSize);
      ctx.lineTo(px, py + tapSize);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 2B. JACOB & CO ASTRONOMIA CELESTIAL STARDUST DUSTING
  // Glittering micro-glints across the aventurine dial background
  ctx.save();
  for (let s = 0; s < 110; s++) {
    const sAngle = (s * 137.5 * Math.PI) / 180; // Golden ratio spiral distribution
    const sDist = 60 + ((s * 3.8) % (dialRadius - 130));
    const sx = cx + Math.cos(sAngle) * sDist;
    const sy = cy + Math.sin(sAngle) * sDist;
    const sSize = (s % 3 === 0) ? 1.4 : 0.8;
    const isGold = (s % 2 === 0);
    ctx.fillStyle = isGold ? 'rgba(253, 224, 71, 0.85)' : 'rgba(255, 255, 255, 0.90)';
    ctx.shadowColor = isGold ? '#FBBF24' : '#FFFFFF';
    ctx.shadowBlur = (s % 5 === 0) ? 4 : 0;
    ctx.beginPath();
    ctx.arc(sx, sy, sSize, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 2C. RADIAL SUNBURST GUILLOCHÉ RAYS
  ctx.save();
  ctx.translate(cx, cy);
  const numRays = 480;
  for (let i = 0; i < numRays; i++) {
    const angle = (i * (360 / numRays) * Math.PI) / 180;
    const isDark = (i % 2 === 0);
    ctx.strokeStyle = isDark ? 'rgba(0, 0, 0, 0.28)' : rayHighlight;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * dialRadius, Math.sin(angle) * dialRadius);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle concentric micro-grooves
  ctx.save();
  ctx.translate(cx, cy);
  for (let r = 70; r < dialRadius; r += 16) {
    ctx.strokeStyle = (edition?.id === 'rose') ? 'rgba(180, 101, 74, 0.035)' : 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 3. RAILROAD MINUTE & SECOND TRACK (Outer Edge)
  ctx.save();
  ctx.translate(cx, cy);

  // Outer and Inner Hairline rings
  const outerTrackR = dialRadius - 32;
  const innerTrackR = dialRadius - 56;

  ctx.strokeStyle = trackColor;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, outerTrackR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, innerTrackR, 0, Math.PI * 2);
  ctx.stroke();

  // 60 Tick Marks & 1/5th Second Sub-ticks
  for (let i = 0; i < 300; i++) {
    const angle = (i * 1.2 * Math.PI) / 180;
    const isHour = i % 25 === 0;
    const isMinute = i % 5 === 0;

    ctx.rotate(angle);

    if (isHour) {
      ctx.strokeStyle = textColor;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(0, -innerTrackR + 2);
      ctx.lineTo(0, -outerTrackR);
      ctx.stroke();
    } else if (isMinute) {
      ctx.strokeStyle = trackColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -innerTrackR + 6);
      ctx.lineTo(0, -outerTrackR);
      ctx.stroke();
    } else {
      ctx.strokeStyle = (edition?.id === 'rose') ? 'rgba(58, 32, 22, 0.20)' : 'rgba(255, 255, 255, 0.20)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -innerTrackR + 10);
      ctx.lineTo(0, -outerTrackR);
      ctx.stroke();
    }

    ctx.rotate(-angle);
  }
  ctx.restore();

  // 4. ARABIC NUMERALS INSIDE THE CIRCLE
  const numeralRadius = 308;

  ctx.save();
  ctx.fillStyle = textColor;
  ctx.font = '600 48px "Inter", "Syne", -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = (edition?.id === 'rose') ? 'rgba(0, 0, 0, 0.15)' : 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;

  // Numerals inside the circle (leaving room for complications at 12, 3, 6, 9)
  const hourMap = [
    { h: 1, angleDeg: 30 },
    { h: 2, angleDeg: 60 },
    { h: 4, angleDeg: 120 },
    { h: 5, angleDeg: 150 },
    { h: 7, angleDeg: 210 },
    { h: 8, angleDeg: 240 },
    { h: 10, angleDeg: 300 },
    { h: 11, angleDeg: 330 },
    { h: 12, angleDeg: 0, overrideR: numeralRadius + 15 }
  ];

  hourMap.forEach(item => {
    const r = item.overrideR || numeralRadius;
    const rad = ((item.angleDeg - 90) * Math.PI) / 180;
    const x = cx + Math.cos(rad) * r;
    const y = cy + Math.sin(rad) * r;
    ctx.fillText(item.h.toString(), x, y);
  });
  ctx.restore();

  // 5. COMPLICATION 1: MOONPHASE SUBDIAL AT 12 O'CLOCK
  const moonX = cx;
  const moonY = cy - 145;
  const moonR = 82;

  ctx.save();
  // Subdial background ring
  const subGrad = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, moonR);
  subGrad.addColorStop(0, '#101318');
  subGrad.addColorStop(0.85, '#181C24');
  subGrad.addColorStop(1, '#2E3544');
  ctx.fillStyle = subGrad;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.fill();

  // Metallic perimeter bezel for subdial
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Concentric subdial minute scale (60, 40, 20)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.font = '500 13px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('60', moonX, moonY - moonR + 14);
  ctx.fillText('20', moonX + moonR - 16, moonY + 8);
  ctx.fillText('40', moonX - moonR + 16, moonY + 8);

  // Subdial tick marks
  ctx.save();
  ctx.translate(moonX, moonY);
  for (let deg = 0; deg < 360; deg += 12) {
    const rad = (deg * Math.PI) / 180;
    ctx.rotate(rad);
    ctx.strokeStyle = (deg % 60 === 0) ? '#FFFFFF' : 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = (deg % 60 === 0) ? 1.5 : 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -moonR + 2);
    ctx.lineTo(0, -moonR + 7);
    ctx.stroke();
    ctx.rotate(-rad);
  }
  ctx.restore();

  // Dark midnight blue Moon Disc
  ctx.fillStyle = '#060B18';
  ctx.beginPath();
  ctx.arc(moonX, moonY + 12, 42, 0, Math.PI * 2);
  ctx.fill();

  // Golden Crescent Moon & Stars
  ctx.fillStyle = '#E2C275';
  ctx.shadowColor = 'rgba(226, 194, 117, 0.6)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(moonX - 4, moonY + 8, 14, 0, Math.PI * 2);
  ctx.fill();

  // Moon shadow crater overlay
  ctx.fillStyle = '#060B18';
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(moonX + 3, moonY + 5, 12, 0, Math.PI * 2);
  ctx.fill();

  // Fine twinkling stars
  ctx.fillStyle = '#FFFFFF';
  [[moonX + 16, moonY + 2], [moonX + 22, moonY + 18], [moonX - 20, moonY + 14], [moonX + 5, moonY + 24]].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 1.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Dual-arch Moonphase Aperture Mask
  ctx.fillStyle = '#181C24';
  ctx.beginPath();
  ctx.arc(moonX - 24, moonY + 32, 24, Math.PI * 1.2, Math.PI * 1.9);
  ctx.arc(moonX + 24, moonY + 32, 24, Math.PI * 1.1, Math.PI * 1.8);
  ctx.fill();
  ctx.restore();


  // 7. COMPLICATION 3: OPEN-HEART MECHANICAL BALANCE WHEEL AT 6 O'CLOCK
  const openHeartX = cx;
  const openHeartY = cy + 155;
  const openHeartR = 76;

  ctx.save();
  // Recessed cavity shadow
  const cavityGrad = ctx.createRadialGradient(openHeartX, openHeartY, 15, openHeartX, openHeartY, openHeartR);
  cavityGrad.addColorStop(0, '#05070A');
  cavityGrad.addColorStop(0.7, '#11141A');
  cavityGrad.addColorStop(1, '#05070A');
  ctx.fillStyle = cavityGrad;
  ctx.beginPath();
  ctx.arc(openHeartX, openHeartY, openHeartR, 0, Math.PI * 2);
  ctx.fill();

  // Beveled metallic aperture ring
  ctx.strokeStyle = '#D4AF37'; // Gold bezel ring
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Golden Balance Wheel Rim & 3 Curved Spokes
  ctx.strokeStyle = '#F3D270';
  ctx.lineWidth = 3.2;
  ctx.shadowColor = 'rgba(243, 210, 112, 0.4)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(openHeartX, openHeartY, openHeartR - 14, 0, Math.PI * 2);
  ctx.stroke();

  // 3 Curved Balance Spokes
  for (let s = 0; s < 3; s++) {
    const spokeAngle = (s * 120 * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(openHeartX, openHeartY);
    ctx.quadraticCurveTo(
      openHeartX + Math.cos(spokeAngle + 0.3) * (openHeartR * 0.5),
      openHeartY + Math.sin(spokeAngle + 0.3) * (openHeartR * 0.5),
      openHeartX + Math.cos(spokeAngle) * (openHeartR - 14),
      openHeartY + Math.sin(spokeAngle) * (openHeartR - 14)
    );
    ctx.stroke();
  }

  // Spiral Hairspring (thin blue-treated spring steel)
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let theta = 0; theta < Math.PI * 7; theta += 0.15) {
    const r = 4 + theta * 2.2;
    const x = openHeartX + Math.cos(theta) * r;
    const y = openHeartY + Math.sin(theta) * r;
    if (theta === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Balance Cock Bridge (silver brushed bridge plate)
  ctx.fillStyle = '#8E99A8';
  ctx.beginPath();
  ctx.moveTo(openHeartX - 42, openHeartY + 10);
  ctx.lineTo(openHeartX + 42, openHeartY + 10);
  ctx.lineTo(openHeartX + 32, openHeartY + 28);
  ctx.lineTo(openHeartX - 32, openHeartY + 28);
  ctx.closePath();
  ctx.fill();

  // Escapement Rubies (Synthetic Corundum Jewels)
  ctx.fillStyle = '#E11D48'; // Ruby red
  ctx.shadowColor = 'rgba(225, 29, 72, 0.8)';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(openHeartX, openHeartY, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(openHeartX + 18, openHeartY - 18, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 8. 9 O'CLOCK SUBDIAL & "FLUIDIC A3016" BRAND EMBLEM
  const nineX = cx - 250;
  const nineY = cy;

  ctx.save();
  // Small circular '01' sub-marker
  ctx.strokeStyle = (edition?.id === 'rose') ? 'rgba(46, 26, 18, 0.4)' : 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(nineX, nineY, 18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 14px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('01', nineX, nineY);

  // "A3016" Model Title to the right of the 01 marker
  ctx.fillStyle = textColor;
  ctx.font = '800 24px "Inter", "Syne", sans-serif';
  ctx.textAlign = 'left';
  ctx.shadowColor = (edition?.id === 'rose') ? 'rgba(0, 0, 0, 0.15)' : 'rgba(0, 0, 0, 0.8)';
  ctx.shadowBlur = 6;
  ctx.fillText('A3016', nineX + 30, nineY - 4);

  ctx.font = '600 11px "Space Mono", monospace';
  ctx.fillStyle = (edition?.id === 'rose') ? 'rgba(46, 26, 18, 0.7)' : 'rgba(255, 255, 255, 0.7)';
  ctx.fillText('FLUIDIC • NEPAL', nineX + 30, nineY + 14);
  ctx.restore();

  // FLUIDIC Brand Inscription above Moonphase at 12 o'clock
  ctx.save();
  ctx.fillStyle = textColor;
  ctx.font = 'italic 700 28px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = (edition?.id === 'rose') ? 'rgba(0, 0, 0, 0.15)' : 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 8;
  ctx.fillText('FLUIDIC', moonX, moonY - moonR - 16);
  ctx.restore();

  // 9. NEPAL MADE LABEL AT BOTTOM
  ctx.save();
  ctx.fillStyle = (edition?.id === 'rose') ? 'rgba(46, 26, 18, 0.6)' : 'rgba(255, 255, 255, 0.6)';
  ctx.font = '600 11px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('NEPAL   MADE', cx, cy + dialRadius - 40);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Flat Plain Caseback Texture
 * Requirement: Flat and plane with NO design, just engrave "FLUIDIC" in italic font and "A3016"
 * Supports optional real-time custom laser engraving (e.g. initials / date).
 */
export function createFlatCasebackTexture(edition, customEngraving = '') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const cx = 512;
  const cy = 512;
  const radius = 512;

  // 1. Clean satin-brushed surgical steel base
  let baseColor = edition?.id === 'dlc' ? '#12151B' : (edition?.id === 'rose' ? '#5A453A' : (edition?.id === 'champagne' || edition?.id === 'gold' ? '#6B5C3B' : '#8E98A6'));
  let lightColor = edition?.id === 'dlc' ? '#282F3B' : (edition?.id === 'rose' ? '#8F7060' : (edition?.id === 'champagne' || edition?.id === 'gold' ? '#A89462' : '#CBD5E1'));
  let darkColor = edition?.id === 'dlc' ? '#080A0D' : (edition?.id === 'rose' ? '#33261F' : (edition?.id === 'champagne' || edition?.id === 'gold' ? '#3B321E' : '#5E6875'));

  // Solid background fill across entire canvas — prevents transparent margin sampling and edge flicker
  ctx.fillStyle = darkColor;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle radial gradient across flat disc
  const grad = ctx.createRadialGradient(cx - 110, cy - 110, 40, cx, cy, radius);
  grad.addColorStop(0, lightColor);
  grad.addColorStop(0.52, baseColor);
  grad.addColorStop(1, darkColor);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // 2. Micro-fine circular satin-brushing grain (deterministic seed-like pattern for crispness)
  ctx.save();
  ctx.translate(cx, cy);
  for (let r = 36; r < radius; r += 2) {
    const wave = Math.sin(r * 0.73) * 0.5 + 0.5;
    const alpha = 0.04 + wave * 0.08;
    const isBright = (r % 4 === 0);
    ctx.strokeStyle = isBright ? `rgba(255, 255, 255, ${alpha})` : `rgba(0, 0, 0, ${alpha * 1.45})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Outer bevel ring groove
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 26, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 24, 0, Math.PI * 2);
  ctx.stroke();

  const grooveColor = edition?.id === 'dlc' ? '#040507' : '#262C35';
  const bevelHighlight = edition?.id === 'dlc' ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.40)';
  const cleanCustom = (customEngraving || '').trim().slice(0, 18);
  const brandY = cleanCustom ? cy - 54 : cy - 26;
  const modelY = cleanCustom ? cy + 12 : cy + 42;

  // 3. Laser-Engraved "FLUIDIC" in Italic Font (Center)
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 2;

  ctx.fillStyle = grooveColor;
  ctx.font = 'italic 700 76px "Cormorant Garamond", "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FLUIDIC', cx, brandY);

  // Subtle engraved bevel highlight
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = bevelHighlight;
  ctx.lineWidth = 1;
  ctx.strokeText('FLUIDIC', cx - 0.5, brandY - 1);
  ctx.restore();

  // 4. Laser-Engraved "A3016" Underneath
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 1.5;

  ctx.fillStyle = grooveColor;
  ctx.font = '600 32px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A3016', cx, modelY);

  // 5. Optional Live Bespoke Personal Engraving
  if (cleanCustom) {
    ctx.save();
    // Delicate laser-etched hairline divider
    ctx.shadowBlur = 0;
    ctx.strokeStyle = edition?.id === 'dlc' ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.30)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 120, cy + 56);
    ctx.lineTo(cx + 120, cy + 56);
    ctx.stroke();

    // Bespoke inscription in fine italic serif
    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1.5;
    ctx.fillStyle = grooveColor;
    ctx.font = 'italic 600 36px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(cleanCustom, cx, cy + 102);

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = bevelHighlight;
    ctx.lineWidth = 0.8;
    ctx.strokeText(cleanCustom, cx - 0.5, cy + 101);
    ctx.restore();
  }

  // Clean micro specification along bottom arc
  ctx.font = '500 13px "Space Mono", monospace';
  ctx.fillStyle = edition?.id === 'dlc' ? 'rgba(255,255,255,0.42)' : 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 0;
  ctx.fillText('ALL STAINLESS STEEL  •  NEPAL AUTOMATIC  •  100M WATER RESISTANT', cx, cy + radius - 70);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Celestial Constellation Bezel Texture — Dark Damascus Steel with Laser-Engraved Star Maps
 * - Dark slate / charcoal titanium & Damascus steel grain
 * - Laser-engraved star constellations (Ursa Major, Orion, Cassiopeia, Cygnus, Pegasus)
 * - Delicate connecting lines, astronomical degree arcs, coordinate ticks, and planetary gear glyphs
 */
export function createBezelTexture(edition) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const cx = 512;
  const cy = 512;
  const outerR = 512;
  const innerR = 410;

  // Dark slate/damascus base
  const baseColor = edition?.bezelColor || '#1E2026';
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle circular satin & damascus gradient
  const grad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
  grad.addColorStop(0, '#15171C');
  grad.addColorStop(0.3, '#22252C');
  grad.addColorStop(0.7, '#191B21');
  grad.addColorStop(1, '#0F1014');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
  ctx.fill();

  // Micro Damascus steel swirling rings & satin brushing
  ctx.save();
  ctx.translate(cx, cy);
  for (let r = innerR + 2; r < outerR - 2; r += 1.8) {
    const alpha = 0.04 + Math.random() * 0.08;
    const isBright = Math.random() > 0.45;
    ctx.strokeStyle = isBright ? `rgba(200, 215, 235, ${alpha * 1.4})` : `rgba(0, 0, 0, ${alpha * 1.8})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Engraved Constellations around the Bezel
  // Constellation star groups distributed around the circular bezel ring (radius ~ 455 - 475)
  const constellationGroups = [
    // 1. Ursa Major / Big Dipper (top right, 25° - 65°)
    {
      name: 'URSA MAJOR',
      nameAngle: 45,
      stars: [
        { a: 28, r: 442 }, { a: 34, r: 462 }, { a: 42, r: 472 },
        { a: 50, r: 454 }, { a: 56, r: 476 }, { a: 64, r: 468 }, { a: 60, r: 446 }
      ],
      connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]
    },
    // 2. Orion (right-center, 80° - 120°)
    {
      name: 'ORION',
      nameAngle: 102,
      stars: [
        { a: 82, r: 476 }, { a: 86, r: 438 }, { a: 98, r: 456 },
        { a: 102, r: 458 }, { a: 106, r: 460 }, { a: 116, r: 478 }, { a: 120, r: 440 }
      ],
      connections: [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [0, 1], [5, 6]]
    },
    // 3. Cassiopeia (bottom right, 140° - 175°)
    {
      name: 'CASSIOPEIA',
      nameAngle: 158,
      stars: [
        { a: 142, r: 446 }, { a: 150, r: 472 }, { a: 158, r: 450 },
        { a: 166, r: 478 }, { a: 174, r: 458 }
      ],
      connections: [[0, 1], [1, 2], [2, 3], [3, 4]]
    },
    // 4. Cygnus / Northern Cross (bottom, 195° - 235°)
    {
      name: 'CYGNUS',
      nameAngle: 215,
      stars: [
        { a: 198, r: 458 }, { a: 214, r: 460 }, { a: 232, r: 462 },
        { a: 212, r: 436 }, { a: 216, r: 482 }
      ],
      connections: [[0, 1], [1, 2], [3, 1], [1, 4]]
    },
    // 5. Pegasus (bottom left, 250° - 290°)
    {
      name: 'PEGASUS',
      nameAngle: 270,
      stars: [
        { a: 254, r: 444 }, { a: 258, r: 478 }, { a: 284, r: 480 },
        { a: 282, r: 442 }, { a: 294, r: 460 }
      ],
      connections: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4]]
    },
    // 6. Taurus & Pleiades (top left, 310° - 350°)
    {
      name: 'TAURUS',
      nameAngle: 330,
      stars: [
        { a: 312, r: 475 }, { a: 322, r: 452 }, { a: 332, r: 446 },
        { a: 340, r: 464 }, { a: 348, r: 480 }, { a: 326, r: 470 }
      ],
      connections: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 3]]
    }
  ];

  ctx.save();
  // Draw connecting constellation lines
  constellationGroups.forEach(group => {
    ctx.strokeStyle = 'rgba(215, 228, 245, 0.55)';
    ctx.lineWidth = 1.2;
    group.connections.forEach(([s1, s2]) => {
      const p1 = group.stars[s1];
      const p2 = group.stars[s2];
      const rad1 = (p1.a * Math.PI) / 180;
      const rad2 = (p2.a * Math.PI) / 180;
      const x1 = cx + Math.cos(rad1) * p1.r;
      const y1 = cy + Math.sin(rad1) * p1.r;
      const x2 = cx + Math.cos(rad2) * p2.r;
      const y2 = cy + Math.sin(rad2) * p2.r;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });

    // Draw radiant stars
    group.stars.forEach(st => {
      const sRad = (st.a * Math.PI) / 180;
      const sx = cx + Math.cos(sRad) * st.r;
      const sy = cy + Math.sin(sRad) * st.r;

      // Glow halo
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.beginPath();
      ctx.arc(sx, sy, 5.0, 0, Math.PI * 2);
      ctx.fill();

      // Bright white star core
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Subtle star 4-point sparkle cross
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(sx - 4.5, sy);
      ctx.lineTo(sx + 4.5, sy);
      ctx.moveTo(sx, sy - 4.5);
      ctx.lineTo(sx, sy + 4.5);
      ctx.stroke();
    });

    // Miniature engraved constellation name along curve
    const nRad = (group.nameAngle * Math.PI) / 180;
    const nx = cx + Math.cos(nRad) * 424;
    const ny = cy + Math.sin(nRad) * 424;
    ctx.save();
    ctx.translate(nx, ny);
    ctx.rotate(nRad + Math.PI / 2);
    ctx.fillStyle = 'rgba(220, 230, 245, 0.65)';
    ctx.font = '600 9px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(group.name, 0, 0);
    ctx.restore();
  });
  ctx.restore();

  // Astronomical Coordinate Ticks and Degree Arcs around outer rim
  ctx.save();
  ctx.translate(cx, cy);
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMedium = deg % 15 === 0;

    const tickR1 = outerR - 4;
    const tickR2 = isMajor ? outerR - 16 : (isMedium ? outerR - 11 : outerR - 7);

    ctx.strokeStyle = isMajor ? 'rgba(255, 255, 255, 0.75)' : 'rgba(200, 215, 235, 0.35)';
    ctx.lineWidth = isMajor ? 1.5 : 0.9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(rad) * tickR1, Math.sin(rad) * tickR1);
    ctx.lineTo(Math.cos(rad) * tickR2, Math.sin(rad) * tickR2);
    ctx.stroke();

    if (isMajor) {
      // Degree inscription (0°, 30°, 60°...)
      const textR = outerR - 24;
      const tx = Math.cos(rad) * textR;
      const ty = Math.sin(rad) * textR;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(rad + Math.PI / 2);
      ctx.fillStyle = 'rgba(240, 245, 255, 0.65)';
      ctx.font = '500 8px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${deg}°`, 0, 0);
      ctx.restore();
    }
  }

  // Planetary Gear & Astrolabe Glyphs at 4 cardinal points (0°, 90°, 180°, 270°)
  [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(ang => {
    const gx = Math.cos(ang) * 458;
    const gy = Math.sin(ang) * 458;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(ang);

    // Miniature astrolabe gear wheel
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.stroke();

    for (let t = 0; t < 8; t++) {
      const ta = (t * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ta) * 8, Math.sin(ta) * 8);
      ctx.lineTo(Math.cos(ta) * 11, Math.sin(ta) * 11);
      ctx.stroke();
    }
    ctx.restore();
  });
  // Exposed 12 Gold-Toned Flat-Head Screws around Bezel (Countersunk with micro slots)
  for (let sc = 0; sc < 12; sc++) {
    const sDeg = sc * 30 + 15;
    const sRad = (sDeg * Math.PI) / 180;
    const sR = 468;
    const sx = cx + Math.cos(sRad) * sR;
    const sy = cy + Math.sin(sRad) * sR;

    // Recessed dark socket
    ctx.fillStyle = '#090B0E';
    ctx.beginPath();
    ctx.arc(sx, sy, 11, 0, Math.PI * 2);
    ctx.fill();

    // Gold chamfered collar
    const goldGrad = ctx.createRadialGradient(sx - 2, sy - 2, 1, sx, sy, 9);
    goldGrad.addColorStop(0, '#FEF08A');
    goldGrad.addColorStop(0.5, '#F59E0B');
    goldGrad.addColorStop(1, '#92400E');
    ctx.fillStyle = goldGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Screw slot
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(sRad + ((sc * 7) % 5) * 0.4);
    ctx.fillStyle = '#1A0C02';
    ctx.fillRect(-6.5, -1.4, 13, 2.8);
    ctx.restore();
  }
  ctx.restore();

  // Subtle bevel rim border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR - 1, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR + 1, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Lapis Lazuli Subdial Texture (at 9:30 o'clock position)
 * - Deep royal lapis stone with ultramarine clouds and golden pyrite flecks
 * - Polished golden Roman numerals: I, II, III, IV, V, VI, VII, VIII, IX, X, XI, XII
 * - Concentric gold railway minute track
 */
export function createLapisSubdialTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const cx = 512, cy = 512, R = 496;

  // Rich, vibrant royal Lapis Lazuli stone gradient (deep saturated ultramarine & royal blue)
  const grad = ctx.createRadialGradient(cx - 80, cy - 80, 50, cx, cy, R);
  grad.addColorStop(0, '#1E4AD8');    // Saturated royal ultramarine highlight
  grad.addColorStop(0.35, '#1236A8'); // Deep vibrant lapis lazuli body
  grad.addColorStop(0.70, '#0A2072'); // Rich deep midnight royal blue
  grad.addColorStop(1, '#051142');    // Outer perimeter depth
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  // Natural mineral veining & swirling ultramarine clouds
  ctx.save();
  for (let i = 0; i < 75; i++) {
    const vx = cx + (Math.random() - 0.5) * R * 1.5;
    const vy = cy + (Math.random() - 0.5) * R * 1.5;
    const vr = 40 + Math.random() * 110;
    const vGrad = ctx.createRadialGradient(vx, vy, 0, vx, vy, vr);
    vGrad.addColorStop(0, Math.random() > 0.4 ? 'rgba(50, 110, 245, 0.28)' : 'rgba(8, 20, 65, 0.40)');
    vGrad.addColorStop(0.7, 'rgba(15, 45, 130, 0.15)');
    vGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = vGrad;
    ctx.beginPath();
    ctx.arc(vx, vy, vr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Golden Pyrite flecks (genuine fool's gold dusted star patterns)
  for (let p = 0; p < 220; p++) {
    const pa = Math.random() * Math.PI * 2;
    const pr = Math.random() * (R - 35);
    const px = cx + Math.cos(pa) * pr;
    const py = cy + Math.sin(pa) * pr;
    const pSize = 1.0 + Math.random() * 3.5;

    ctx.fillStyle = Math.random() > 0.35 ? '#F59E0B' : (Math.random() > 0.5 ? '#FEF08A' : '#FDE047');
    ctx.beginPath();
    ctx.arc(px, py, pSize, 0, Math.PI * 2);
    ctx.fill();
  }

  // Delicate gold constellation lines connecting star clusters
  const constellations = [
    [[190, 230], [250, 270], [320, 240], [390, 290], [340, 360]],
    [[630, 270], [690, 320], [750, 300], [790, 370]],
    [[230, 670], [290, 710], [350, 680], [410, 750]]
  ];
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
  ctx.lineWidth = 1.4;
  constellations.forEach(pts => {
    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    pts.forEach(([x, y]) => {
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
  });
  ctx.restore();

  // Concentric Gold Railway Track for Minutes/Hours
  ctx.save();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, R - 22, 0, Math.PI * 2);
  ctx.arc(cx, cy, R - 46, 0, Math.PI * 2);
  ctx.stroke();

  // Railway ticks
  ctx.translate(cx, cy);
  for (let m = 0; m < 60; m++) {
    const ma = (m * Math.PI * 2) / 60;
    const isFive = m % 5 === 0;
    ctx.strokeStyle = isFive ? '#F59E0B' : 'rgba(212, 175, 55, 0.75)';
    ctx.lineWidth = isFive ? 3.5 : 1.8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ma) * (R - 46), Math.sin(ma) * (R - 46));
    ctx.lineTo(Math.cos(ma) * (R - 22), Math.sin(ma) * (R - 22));
    ctx.stroke();
  }

  // Complex Engine-Turned Guilloché Rosette in Center
  const rosettePetals = 16;
  const rosetteR = 100;
  ctx.save();
  for (let p = 0; p < rosettePetals; p++) {
    const pa = (p * Math.PI * 2) / rosettePetals;
    ctx.save();
    ctx.rotate(pa);
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, rosetteR * 0.45, 16, rosetteR * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Delicate rosette hub ring
  ctx.strokeStyle = '#FEF08A';
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Applied Polished Metallic Gold Roman Numerals (XII at top, I to XI clockwise)
  const romanNumerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.font = 'bold 54px "Cinzel", "Times New Roman", "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  romanNumerals.forEach((rom, idx) => {
    const angle = (idx * 30 * Math.PI) / 180;
    const nr = R - 100;
    const nx = Math.cos(angle - Math.PI / 2) * nr;
    const ny = Math.sin(angle - Math.PI / 2) * nr;

    // Deep drop-shadow for 3D applied metal relief
    ctx.fillStyle = 'rgba(0, 0, 0, 0.95)';
    ctx.fillText(rom, nx + 3.0, ny + 3.5);

    // Brilliant metallic gold fill
    ctx.fillStyle = '#FFE066';
    ctx.fillText(rom, nx, ny);

    // Subtle bright gold top edge highlight
    ctx.fillStyle = '#FFF8DB';
    ctx.fillText(rom, nx - 0.5, ny - 0.8);
  });

  // Center axle gold ring
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Minute Chapter Ring Texture (at 12 o'clock center-top)
 * - Elevated champagne / rose gold metallic ring
 * - BOLD, CRISP PURE BLACK Arabic numerals: 60, 05, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55
 * - Circular brushed satin finish and railway tracks
 */
export function createMinuteRingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const cx = 512, cy = 512;
  const outerR = 500, innerR = 340;

  // Champagne rose-gold gradient
  const ringGrad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
  ringGrad.addColorStop(0, '#E8C5A8');
  ringGrad.addColorStop(0.5, '#F5DAC0');
  ringGrad.addColorStop(1, '#D8A783');
  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
  ctx.fill();

  // Circular satin-brushing
  ctx.save();
  ctx.translate(cx, cy);
  for (let r = innerR + 2; r < outerR - 2; r += 2.0) {
    const alpha = 0.05 + Math.random() * 0.09;
    ctx.strokeStyle = Math.random() > 0.5 ? `rgba(255, 255, 255, ${alpha})` : `rgba(70, 35, 15, ${alpha * 1.6})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer & Inner railway tracks in bold jet black
  ctx.strokeStyle = '#050201';
  ctx.lineWidth = 4.0;
  ctx.beginPath();
  ctx.arc(0, 0, outerR - 6, 0, Math.PI * 2);
  ctx.arc(0, 0, outerR - 36, 0, Math.PI * 2);
  ctx.arc(0, 0, innerR + 6, 0, Math.PI * 2);
  ctx.stroke();

  // Minute ticks
  for (let m = 0; m < 60; m++) {
    const rad = (m * Math.PI * 2) / 60;
    const isFive = m % 5 === 0;
    ctx.strokeStyle = '#050201';
    ctx.lineWidth = isFive ? 4.5 : 2.2;
    const r1 = outerR - 6;
    const r2 = isFive ? outerR - 36 : outerR - 22;
    ctx.beginPath();
    ctx.moveTo(Math.cos(rad) * r1, Math.sin(rad) * r1);
    ctx.lineTo(Math.cos(rad) * r2, Math.sin(rad) * r2);
    ctx.stroke();
  }

  // Arabic minute numerals in BOLD, PURE BLACK (60, 05, 10, ... 55)
  const minuteNumbers = ['60', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];
  ctx.font = '900 58px "Space Mono", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  minuteNumbers.forEach((num, idx) => {
    const angle = (idx * 30 * Math.PI) / 180;
    const nr = (outerR + innerR) / 2 - 8;
    const nx = Math.cos(angle - Math.PI / 2) * nr;
    const ny = Math.sin(angle - Math.PI / 2) * nr;

    ctx.save();
    ctx.translate(nx, ny);
    // Keep numbers oriented upright and legible
    let rot = angle;
    if (rot > Math.PI * 0.55 && rot < Math.PI * 1.45) {
      rot += Math.PI; // Flip bottom hemisphere numbers so they are never upside down
    }
    ctx.rotate(rot);

    // Bold, crisp pure black engraved print matching reference image
    ctx.fillStyle = '#050201';
    ctx.fillText(num, 0, 0);
    ctx.restore();
  });

  // Inner & outer bevel borders
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, outerR - 2, 0, Math.PI * 2);
  ctx.arc(0, 0, innerR + 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * 60-Second Chronometer & Flying Tourbillon Seconds Chapter Ring (6 o'clock position)
 * - Deep midnight / satin enamel finish with precision 60-second railway track
 * - Arabic second numerals (60, 05, 10, ... 55) and star markers
 */
export function createSecondsRingTexture(edition) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const cx = 512, cy = 512;
  const outerR = 500, innerR = 345;

  // Background ring gradient
  const ringGrad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
  if (edition?.id === 'rose') {
    ringGrad.addColorStop(0, '#E8C5A8');
    ringGrad.addColorStop(0.5, '#F5DAC0');
    ringGrad.addColorStop(1, '#D8A783');
  } else if (edition?.id === 'dlc') {
    ringGrad.addColorStop(0, '#090B12');
    ringGrad.addColorStop(0.5, '#141824');
    ringGrad.addColorStop(1, '#05070B');
  } else {
    // Celestial Alchemist deep midnight ultramarine enamel
    ringGrad.addColorStop(0, '#0A1E44');
    ringGrad.addColorStop(0.5, '#0E2858');
    ringGrad.addColorStop(1, '#05112B');
  }
  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
  ctx.fill();

  // Circular satin brushing
  ctx.save();
  ctx.translate(cx, cy);
  for (let r = innerR + 2; r < outerR - 2; r += 2.0) {
    const alpha = 0.04 + Math.random() * 0.08;
    ctx.strokeStyle = Math.random() > 0.5 ? `rgba(255, 255, 255, ${alpha})` : `rgba(0, 0, 0, ${alpha * 1.5})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Dual Railway track borders
  const trackColor = (edition?.id === 'rose') ? '#050201' : '#F8FAFC';
  const trackGold = '#F59E0B';
  ctx.strokeStyle = trackColor;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, outerR - 8, 0, Math.PI * 2);
  ctx.arc(0, 0, outerR - 38, 0, Math.PI * 2);
  ctx.arc(0, 0, innerR + 8, 0, Math.PI * 2);
  ctx.stroke();

  // 60-Second Ticks
  for (let s = 0; s < 60; s++) {
    const rad = (s * Math.PI * 2) / 60;
    const isFive = s % 5 === 0;
    const isMajor = s % 15 === 0;

    ctx.strokeStyle = isMajor ? trackGold : (isFive ? trackColor : ((edition?.id === 'rose') ? 'rgba(5,2,1,0.65)' : 'rgba(255,255,255,0.65)'));
    ctx.lineWidth = isMajor ? 5.0 : (isFive ? 3.5 : 1.8);
    const r1 = outerR - 8;
    const r2 = isFive ? outerR - 38 : outerR - 24;

    ctx.beginPath();
    ctx.moveTo(Math.cos(rad) * r1, Math.sin(rad) * r1);
    ctx.lineTo(Math.cos(rad) * r2, Math.sin(rad) * r2);
    ctx.stroke();
  }

  // Arabic Second Numerals (60, 05, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55)
  const secondNumbers = ['60', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];
  ctx.font = '900 52px "Space Mono", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  secondNumbers.forEach((num, idx) => {
    const angle = (idx * 30 * Math.PI) / 180;
    const nr = (outerR + innerR) / 2 - 8;
    const nx = Math.cos(angle - Math.PI / 2) * nr;
    const ny = Math.sin(angle - Math.PI / 2) * nr;

    ctx.save();
    ctx.translate(nx, ny);
    let rot = angle;
    if (rot > Math.PI * 0.55 && rot < Math.PI * 1.45) {
      rot += Math.PI;
    }
    ctx.rotate(rot);

    ctx.fillStyle = (num === '60' || num === '30') ? trackGold : trackColor;
    ctx.fillText(num, 0, 0);
    ctx.restore();
  });

  // Small stars at 15, 30, 45, 60
  [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(ang => {
    const starR = innerR + 24;
    const sx = Math.cos(ang - Math.PI / 2) * starR;
    const sy = Math.sin(ang - Math.PI / 2) * starR;
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Inner & outer bevel borders
  ctx.strokeStyle = trackGold;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(0, 0, outerR - 4, 0, Math.PI * 2);
  ctx.arc(0, 0, innerR + 4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Astronomical Celestial Sun & Moonphase Texture (at 2:30 o'clock position)
 * - Deep starry midnight disc
 * - Blazing golden radiant sun with curved flame rays
 * - Realistic silver-pearl cratered moon
 */
export function createSunMoonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cx = 256, cy = 256, R = 248;

  // Midnight cosmic starfield
  const skyGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, R);
  skyGrad.addColorStop(0, '#0E1726');
  skyGrad.addColorStop(0.6, '#080E1B');
  skyGrad.addColorStop(1, '#020612');
  ctx.fillStyle = skyGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  // Twinkling stars
  for (let s = 0; s < 60; s++) {
    const sa = Math.random() * Math.PI * 2;
    const sr = Math.random() * (R - 20);
    const sx = cx + Math.cos(sa) * sr;
    const sy = cy + Math.sin(sa) * sr;
    ctx.fillStyle = Math.random() > 0.4 ? '#FFFFFF' : '#93C5FD';
    ctx.beginPath();
    ctx.arc(sx, sy, 0.8 + Math.random() * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 1. Radiant Golden Sun (upper hemisphere, ~10 to 2 o'clock)
  const sunX = cx - 55;
  const sunY = cy - 40;
  const sunR = 52;

  // Sun flare glow
  const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.4, sunX, sunY, sunR * 1.6);
  sunGlow.addColorStop(0, 'rgba(251, 191, 36, 0.6)');
  sunGlow.addColorStop(0.6, 'rgba(245, 158, 11, 0.2)');
  sunGlow.addColorStop(1, 'transparent');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Curved undulating flame rays
  ctx.save();
  ctx.translate(sunX, sunY);
  for (let r = 0; r < 16; r++) {
    const ra = (r * Math.PI * 2) / 16;
    ctx.rotate(ra);
    ctx.fillStyle = (r % 2 === 0) ? '#F59E0B' : '#FBBF24';
    ctx.beginPath();
    ctx.moveTo(-5, -sunR + 2);
    ctx.quadraticCurveTo(0, -sunR - 28, 0, -sunR - 36);
    ctx.quadraticCurveTo(5, -sunR - 28, 5, -sunR + 2);
    ctx.closePath();
    ctx.fill();
    ctx.rotate(-ra);
  }

  // Golden Sun face disc
  const sunGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, sunR);
  sunGrad.addColorStop(0, '#FEF08A');
  sunGrad.addColorStop(0.5, '#F59E0B');
  sunGrad.addColorStop(1, '#D97706');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(0, 0, sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Photorealistic Cratered Moon (lower hemisphere, ~4 to 8 o'clock)
  const moonX = cx + 65;
  const moonY = cy + 45;
  const moonR = 64;

  const moonGrad = ctx.createRadialGradient(moonX - 18, moonY - 18, 10, moonX, moonY, moonR);
  moonGrad.addColorStop(0, '#FFFFFF');
  moonGrad.addColorStop(0.4, '#E2E8F0');
  moonGrad.addColorStop(0.8, '#94A3B8');
  moonGrad.addColorStop(1, '#475569');
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.fill();

  // Lunar Maria & Crater shadows
  ctx.save();
  const craters = [
    { x: moonX - 16, y: moonY - 14, r: 16 },
    { x: moonX + 18, y: moonY - 10, r: 22 },
    { x: moonX - 8, y: moonY + 22, r: 18 },
    { x: moonX + 24, y: moonY + 18, r: 14 },
    { x: moonX - 28, y: moonY + 8, r: 10 }
  ];
  craters.forEach(c => {
    const cGrad = ctx.createRadialGradient(c.x, c.y, c.r * 0.2, c.x, c.y, c.r);
    cGrad.addColorStop(0, 'rgba(51, 65, 85, 0.45)');
    cGrad.addColorStop(0.7, 'rgba(71, 85, 105, 0.25)');
    cGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // Perimeter bevel ring
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(cx, cy, R - 2, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Antique Bronze Lug Engraving Texture
 * - Warm brushed bronze with dark etched constellation star maps and gears
 */
export function createBronzeLugEngravingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Antique bronze base
  ctx.fillStyle = '#B87C58';
  ctx.fillRect(0, 0, 512, 512);

  // Brushed grain
  for (let y = 0; y < 512; y += 2) {
    const alpha = 0.03 + Math.random() * 0.08;
    ctx.strokeStyle = Math.random() > 0.5 ? `rgba(255, 230, 200, ${alpha})` : `rgba(60, 30, 15, ${alpha * 1.5})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Constellation engravings
  ctx.strokeStyle = 'rgba(50, 25, 10, 0.75)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 8; i++) {
    const sx1 = 40 + i * 55;
    const sy1 = 80 + Math.sin(i * 1.2) * 60;
    const sx2 = sx1 + 45;
    const sy2 = sy1 + (i % 2 === 0 ? 35 : -35);

    ctx.beginPath();
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy2);
    ctx.stroke();

    // Recessed star dots
    ctx.fillStyle = 'rgba(30, 15, 5, 0.85)';
    ctx.beginPath();
    ctx.arc(sx1, sy1, 3.0, 0, Math.PI * 2);
    ctx.arc(sx2, sy2, 3.0, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

export function createMovementTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Deep dark anthracite / blackened titanium bridge
  ctx.fillStyle = '#0F1217';
  ctx.fillRect(0, 0, 1024, 1024);

  // Perlage circular graining on anthracite mainplate
  const step = 38;
  for (let y = 0; y < 1024; y += step) {
    for (let x = 0; x < 1024; x += step) {
      const grad = ctx.createRadialGradient(x, y, 4, x, y, step * 0.92);
      grad.addColorStop(0, 'rgba(255,255,255,0.12)');
      grad.addColorStop(0.7, 'rgba(45,55,70,0.4)');
      grad.addColorStop(1, 'rgba(10,12,18,0.1)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, step * 0.92, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Côtes de Genève (Geneva Stripes) on anthracite top plate
  ctx.save();
  ctx.rotate(Math.PI / 5);
  const stripeWidth = 52;
  for (let x = -600; x < 1600; x += stripeWidth) {
    const sGrad = ctx.createLinearGradient(x, 0, x + stripeWidth, 0);
    sGrad.addColorStop(0, 'rgba(255,255,255,0.06)');
    sGrad.addColorStop(0.5, 'rgba(0,0,0,0.18)');
    sGrad.addColorStop(1, 'rgba(255,255,255,0.04)');
    ctx.fillStyle = sGrad;
    ctx.fillRect(x, -600, stripeWidth, 2400);
  }
  ctx.restore();

  // Synthetic ruby jewel sink apertures
  const jewels = [
    [320, 280, 18], [720, 310, 16], [480, 520, 24],
    [360, 680, 15], [680, 690, 20], [540, 780, 14]
  ];

  jewels.forEach(([jx, jy, jr]) => {
    // Polished gold chaton frame
    ctx.fillStyle = '#D4AF37';
    ctx.beginPath();
    ctx.arc(jx, jy, jr + 6, 0, Math.PI * 2);
    ctx.fill();

    // Dark ruby jewel cavity
    const rubyGrad = ctx.createRadialGradient(jx, jy, 2, jx, jy, jr);
    rubyGrad.addColorStop(0, '#FF4D6D');
    rubyGrad.addColorStop(0.6, '#C9184A');
    rubyGrad.addColorStop(1, '#590D22');
    ctx.fillStyle = rubyGrad;
    ctx.beginPath();
    ctx.arc(jx, jy, jr, 0, Math.PI * 2);
    ctx.fill();

    // Specular jewel reflection highlight
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(jx - jr * 0.3, jy - jr * 0.3, jr * 0.25, 0, Math.PI * 2);
    ctx.fill();
  });

  // Blued horology screws (heat-treated cobalt blue)
  const screws = [
    [240, 420], [780, 440], [420, 360], [600, 380], [450, 720], [620, 740]
  ];

  screws.forEach(([sx, sy]) => {
    // Mirror blue head
    const screwGrad = ctx.createRadialGradient(sx, sy, 2, sx, sy, 14);
    screwGrad.addColorStop(0, '#38BDF8');
    screwGrad.addColorStop(0.7, '#1E40AF');
    screwGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = screwGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, 14, 0, Math.PI * 2);
    ctx.fill();

    // Screw head slot
    ctx.fillStyle = '#05070B';
    ctx.fillRect(sx - 11, sy - 2, 22, 4);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

export function createRotorTexture() {
  // Semicircular rotor plate and text removed per request
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * Generates an ultra-luxurious organic leather grain texture
 * with micro-pebbled calfskin pores, alligator/croco cell embossing,
 * and soft longitudinal satin sheen highlights.
 */
/**
 * Generates an ultra-luxurious organic leather color map
 * featuring true Voronoi cellular alligator/calfskin scale tiles,
 * aniline dye depth in interstitial valleys, and burnished edge paint.
 */
export function createLeatherTexture(edition) {
  const canvas = document.createElement('canvas');
  const width = 512, height = 512;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const baseHex = edition?.strapColor || '#121A2B';
  const numHex = parseInt(baseHex.replace('#', ''), 16);
  const baseR = (numHex >> 16) & 255;
  const baseG = (numHex >> 8) & 255;
  const baseB = numHex & 255;

  // Voronoi cell seeds for natural scale lattice
  const numCellsX = 14, numCellsY = 28;
  const stepX = width / numCellsX, stepY = height / numCellsY;
  const grid = Array.from({ length: numCellsY }, () => Array(numCellsX).fill(null));

  for (let cy = 0; cy < numCellsY; cy++) {
    for (let cx = 0; cx < numCellsX; cx++) {
      const px = (cx + 0.5 + (Math.random() - 0.5) * 0.72) * stepX;
      const py = (cy + 0.5 + (Math.random() - 0.5) * 0.72) * stepY;
      grid[cy][cx] = { x: px, y: py };
    }
  }

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  for (let y = 0; y < height; y++) {
    const gy = Math.floor(y / stepY);
    for (let x = 0; x < width; x++) {
      const gx = Math.floor(x / stepX);
      let d1 = 999999, d2 = 999999;

      for (let dy = -1; dy <= 1; dy++) {
        const ny = (gy + dy + numCellsY) % numCellsY;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = (gx + dx + numCellsX) % numCellsX;
          const pt = grid[ny][nx];
          const distSq = (x - pt.x) * (x - pt.x) + (y - pt.y) * (y - pt.y);
          if (distSq < d1) { d2 = d1; d1 = distSq; }
          else if (distSq < d2) { d2 = distSq; }
        }
      }

      const diff = Math.sqrt(d2) - Math.sqrt(d1); // Small near valleys, large in cell center
      const cellFactor = Math.min(1.0, Math.max(0.0, diff / 8.5));

      // Organic micro-pore noise
      const pore = (Math.random() - 0.5) * 14;

      // Aniline dye modulation: valleys are 40% darker, centers are rich & warm
      const shade = 0.60 + 0.40 * cellFactor;

      // Edge burnishing (darker lacquer edge paint on left/right borders)
      const edgeDist = Math.min(x, width - 1 - x);
      const edgeFactor = Math.min(1.0, Math.max(0.45, edgeDist / 38));

      const finalR = Math.min(255, Math.max(0, Math.round((baseR * shade + pore) * edgeFactor)));
      const finalG = Math.min(255, Math.max(0, Math.round((baseG * shade + pore) * edgeFactor)));
      const finalB = Math.min(255, Math.max(0, Math.round((baseB * shade + pore) * edgeFactor)));

      const idx = (y * width + x) * 4;
      data[idx] = finalR;
      data[idx + 1] = finalG;
      data[idx + 2] = finalB;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Soft longitudinal satin sheen highlight down center
  const sheenGrad = ctx.createLinearGradient(0, 0, width, 0);
  sheenGrad.addColorStop(0, 'rgba(0, 0, 0, 0.35)');
  sheenGrad.addColorStop(0.18, 'rgba(255, 255, 255, 0.0)');
  sheenGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.10)');
  sheenGrad.addColorStop(0.82, 'rgba(255, 255, 255, 0.0)');
  sheenGrad.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(0, 0, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 4);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates high-contrast procedural Bump Map for physical micro-relief
 * giving tactile 3D depth to leather scales, pores, and crevices.
 */
export function createLeatherBumpMap() {
  const canvas = document.createElement('canvas');
  const width = 512, height = 512;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const numCellsX = 14, numCellsY = 28;
  const stepX = width / numCellsX, stepY = height / numCellsY;
  const grid = Array.from({ length: numCellsY }, () => Array(numCellsX).fill(null));

  for (let cy = 0; cy < numCellsY; cy++) {
    for (let cx = 0; cx < numCellsX; cx++) {
      const px = (cx + 0.5 + (Math.random() - 0.5) * 0.72) * stepX;
      const py = (cy + 0.5 + (Math.random() - 0.5) * 0.72) * stepY;
      grid[cy][cx] = { x: px, y: py };
    }
  }

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  for (let y = 0; y < height; y++) {
    const gy = Math.floor(y / stepY);
    for (let x = 0; x < width; x++) {
      const gx = Math.floor(x / stepX);
      let d1 = 999999, d2 = 999999;

      for (let dy = -1; dy <= 1; dy++) {
        const ny = (gy + dy + numCellsY) % numCellsY;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = (gx + dx + numCellsX) % numCellsX;
          const pt = grid[ny][nx];
          const distSq = (x - pt.x) * (x - pt.x) + (y - pt.y) * (y - pt.y);
          if (distSq < d1) { d2 = d1; d1 = distSq; }
          else if (distSq < d2) { d2 = distSq; }
        }
      }

      const diff = Math.sqrt(d2) - Math.sqrt(d1);
      // Scale center is elevated, valley is recessed
      const bumpHeight = Math.min(255, Math.max(0, Math.round(diff * 26)));
      const pore = (Math.random() - 0.5) * 16;
      const finalBump = Math.min(255, Math.max(0, Math.round(bumpHeight + pore)));

      const idx = (y * width + x) * 4;
      data[idx] = finalBump;
      data[idx + 1] = finalBump;
      data[idx + 2] = finalBump;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 4);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates PBR Roughness Map: polished scale domes have lower roughness (0.42),
 * while interstitial crevice valleys have higher roughness (0.85).
 */
export function createLeatherRoughnessMap() {
  const canvas = document.createElement('canvas');
  const width = 256, height = 256;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#999999'; // Base roughness ~0.60
  ctx.fillRect(0, 0, width, height);

  // Center sheen band has smoother finish
  const sheenGrad = ctx.createLinearGradient(0, 0, width, 0);
  sheenGrad.addColorStop(0, '#CCCCCC'); // Matte edges
  sheenGrad.addColorStop(0.2, '#999999');
  sheenGrad.addColorStop(0.5, '#666666'); // Satin polished center
  sheenGrad.addColorStop(0.8, '#999999');
  sheenGrad.addColorStop(1, '#CCCCCC');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(0, 0, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 4);
  texture.needsUpdate = true;
  return texture;
}

function adjustBrightness(hex, percent) {
  if (!hex || hex[0] !== '#') return hex;
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, Math.max(0, (num >> 16) + amt));
  const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const B = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
  return `#${((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1)}`;
}

/**
 * Swiss Manufacture plaque texture placed along the tourbillon bridge:
 * "MANUFACTURE EN SUISSE - GENEVE"
 */
export function createSwissPlaqueTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  // Brushed rose-gold / bronze metallic plaque background
  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#B87C58');
  grad.addColorStop(0.2, '#E2BA96');
  grad.addColorStop(0.5, '#F5DAC0');
  grad.addColorStop(0.8, '#E2BA96');
  grad.addColorStop(1, '#B87C58');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 160);

  // Fine horizontal satin brush marks
  for (let y = 0; y < 160; y += 2) {
    const alpha = 0.05 + Math.random() * 0.12;
    ctx.strokeStyle = Math.random() > 0.5 ? `rgba(255, 255, 255, ${alpha})` : `rgba(40, 20, 10, ${alpha * 1.5})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Double chamfered outer frame
  ctx.strokeStyle = '#3E1F10';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(6, 6, 1012, 148);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 2.0;
  ctx.strokeRect(12, 12, 1000, 136);

  // Micro blued steel mounting screws at ends
  [40, 984].forEach(sx => {
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(sx, 80, 14, 0, Math.PI * 2);
    ctx.fill();

    const screwGrad = ctx.createRadialGradient(sx, 80, 2, sx, 80, 12);
    screwGrad.addColorStop(0, '#38BDF8');
    screwGrad.addColorStop(0.7, '#1E40AF');
    screwGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = screwGrad;
    ctx.beginPath();
    ctx.arc(sx, 80, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#05070B';
    ctx.fillRect(sx - 9, 78, 18, 3.5);
  });

  // Deep engraved text: "MANUFACTURE EN SUISSE - GENEVE"
  ctx.font = '700 42px "Cinzel", "Cormorant Garamond", "Trajan Pro", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Drop shadow engrave groove
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fillText('MANUFACTURE EN SUISSE - GENEVE', 512, 82);

  // Dark burnt enamel letter fill
  ctx.fillStyle = '#1E0D06';
  ctx.fillText('MANUFACTURE EN SUISSE - GENEVE', 512, 80);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Power reserve indicator texture at lower-right:
 * Applied scales marked exactly "HIGH" and "LOW" with graduated ticks
 */
export function createPowerReserveTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cx = 256, cy = 256, R = 230;

  // Dark anthracite slate subdial with concentric sunray brushing
  const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, R);
  bgGrad.addColorStop(0, '#1E232E');
  bgGrad.addColorStop(0.7, '#141822');
  bgGrad.addColorStop(1, '#0C0E14');
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  // Subtle concentric micro-grooves (snailed finish)
  for (let r = 30; r < R - 8; r += 3) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Rose-gold outer retention bezel
  ctx.strokeStyle = '#E2BA96';
  ctx.lineWidth = 4.0;
  ctx.stroke();

  // Power reserve gauge arc (from ~140° to ~320°)
  const startAngle = 140 * Math.PI / 180;
  const endAngle = 320 * Math.PI / 180;
  const arcR = 175;

  ctx.strokeStyle = 'rgba(226, 186, 150, 0.35)';
  ctx.lineWidth = 5.0;
  ctx.beginPath();
  ctx.arc(cx, cy, arcR, startAngle, endAngle);
  ctx.stroke();

  // Calibrated ticks
  const totalTicks = 24;
  for (let t = 0; t <= totalTicks; t++) {
    const fraction = t / totalTicks;
    const ang = startAngle + fraction * (endAngle - startAngle);
    const isMajor = t % 6 === 0;

    // Color gradient: red near LOW (start), white/gold up to HIGH (end)
    if (fraction < 0.25) {
      ctx.strokeStyle = '#EF4444'; // Red reserve warning
    } else if (fraction > 0.75) {
      ctx.strokeStyle = '#F59E0B'; // Full reserve amber/gold
    } else {
      ctx.strokeStyle = '#E2BA96'; // Rose gold
    }

    ctx.lineWidth = isMajor ? 3.5 : 1.8;
    const rIn = arcR - (isMajor ? 24 : 14);
    const rOut = arcR + 4;

    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
    ctx.lineTo(cx + Math.cos(ang) * rOut, cy + Math.sin(ang) * rOut);
    ctx.stroke();
  }

  // Applied text: "LOW" at start and "HIGH" at end
  ctx.font = '800 28px "Space Mono", monospace';
  ctx.textBaseline = 'middle';

  // LOW (red warning)
  const lowX = cx + Math.cos(startAngle) * (arcR - 58);
  const lowY = cy + Math.sin(startAngle) * (arcR - 58);
  ctx.fillStyle = '#EF4444';
  ctx.textAlign = 'center';
  ctx.fillText('LOW', lowX, lowY);

  // HIGH (gold)
  const highX = cx + Math.cos(endAngle) * (arcR - 62);
  const highY = cy + Math.sin(endAngle) * (arcR - 62);
  ctx.fillStyle = '#F59E0B';
  ctx.textAlign = 'center';
  ctx.fillText('HIGH', highX, highY);

  // Subtitle in center: "RESERVE"
  ctx.fillStyle = 'rgba(226, 186, 150, 0.75)';
  ctx.font = '600 16px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RESERVE', cx, cy + 42);

  // Center chaton ring
  ctx.strokeStyle = '#E2BA96';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Fixed crescent opening mask for the Moon Phase Subdial:
 * Displays a fixed curved crescent cutout displaying the rotating sun/moon disc beneath
 */
export function createMoonPhaseMaskTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cx = 256, cy = 256, R = 248;

  // Clear background
  ctx.clearRect(0, 0, 512, 512);

  // Outer decorative plate (fills the top semicircle and leaves a bottom curved opening)
  ctx.fillStyle = '#10141D';
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  // Create curved crescent opening window (transparent cutout)
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  // Dual-lobe traditional horological crescent aperture
  ctx.arc(cx, cy - 20, 160, 0.15 * Math.PI, 0.85 * Math.PI, false);
  ctx.arc(cx - 75, cy + 50, 85, 0, Math.PI * 2, true);
  ctx.arc(cx + 75, cy + 50, 85, 0, Math.PI * 2, true);
  ctx.fill();

  ctx.globalCompositeOperation = 'source-over';

  // Rose-gold beveled border around the aperture
  ctx.strokeStyle = '#E2BA96';
  ctx.lineWidth = 4.0;
  ctx.beginPath();
  ctx.arc(cx, cy, R - 2, 0, Math.PI * 2);
  ctx.stroke();

  // Decorative gold stars and astrolabe degree marks on mask
  ctx.fillStyle = '#F59E0B';
  [[120, 80], [392, 80], [200, 50], [312, 50], [256, 40]].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * High-complication skeletonized base plate texture:
 * Sandblasted frosted dark anthracite/titanium, micro-glints,
 * skeletal cutouts exposing brass gear trains, blued screws, and ruby bearings.
 */
export function createSkeletonMovementPlateTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const cx = 512, cy = 512;

  // Deep dark frosted anthracite / titanium movement baseplate
  const baseGrad = ctx.createRadialGradient(cx, cy, 60, cx, cy, 512);
  baseGrad.addColorStop(0, '#2D323C');    // Frosted slate anthracite highlight
  baseGrad.addColorStop(0.4, '#1F232B');  // Satin dark titanium body
  baseGrad.addColorStop(0.75, '#15181F'); // Deep charcoal shadow
  baseGrad.addColorStop(1, '#0C0E13');    // Perimeter deep dark edge
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Micro-granular sandblasted frosted noise (metallic micro-sparkle)
  const imgData = ctx.getImageData(0, 0, 1024, 1024);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 24;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise + 1));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise + 2));
  }
  ctx.putImageData(imgData, 0, 0);

  // High-Horology Circular Perlage (overlapping circular pearling across the dark mainplate)
  ctx.save();
  const perlageStep = 24;
  for (let py = 16; py < 1008; py += perlageStep) {
    const rowOffset = (Math.floor(py / perlageStep) % 2) * (perlageStep * 0.5);
    for (let px = 16 + rowOffset; px < 1008; px += perlageStep) {
      const pGrad = ctx.createRadialGradient(px - 3, py - 3, 2, px, py, 20);
      pGrad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
      pGrad.addColorStop(0.45, 'rgba(140, 155, 175, 0.08)');
      pGrad.addColorStop(0.85, 'rgba(10, 15, 25, 0.25)');
      pGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(px, py, 20, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Recessed movement aperture wells with chamfered polished bevels
  const recesses = [
    { x: 340, y: 350, r: 120 },
    { x: 680, y: 380, r: 130 },
    { x: 512, y: 730, r: 190 },
    { x: 512, y: 460, r: 90 }
  ];
  recesses.forEach(rec => {
    ctx.save();
    // Dark recess depth
    const rGrad = ctx.createRadialGradient(rec.x, rec.y, rec.r * 0.5, rec.x, rec.y, rec.r);
    rGrad.addColorStop(0, 'rgba(35, 30, 25, 0.55)');
    rGrad.addColorStop(0.9, 'rgba(15, 12, 10, 0.75)');
    rGrad.addColorStop(1, 'rgba(5, 4, 3, 0.90)');
    ctx.fillStyle = rGrad;
    ctx.beginPath();
    ctx.arc(rec.x, rec.y, rec.r, 0, Math.PI * 2);
    ctx.fill();

    // Polished angled anglage bevel border
    ctx.strokeStyle = 'rgba(255, 250, 235, 0.85)';
    ctx.lineWidth = 3.0;
    ctx.stroke();
    ctx.restore();
  });

  // Exposed golden brass gear trains and wheels visible beneath cutouts
  const gears = [
    { x: 340, y: 350, r: 95, teeth: 36 },
    { x: 670, y: 380, r: 105, teeth: 40 },
    { x: 512, y: 460, r: 75, teeth: 28 },
    { x: 420, y: 640, r: 85, teeth: 32 },
    { x: 610, y: 660, r: 90, teeth: 34 }
  ];

  gears.forEach(g => {
    ctx.save();
    ctx.translate(g.x, g.y);

    // Brass gear wheel
    const gearGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, g.r);
    gearGrad.addColorStop(0, '#FFF099');
    gearGrad.addColorStop(0.7, '#D4AF37');
    gearGrad.addColorStop(1, '#8A6218');
    ctx.fillStyle = gearGrad;
    ctx.beginPath();
    ctx.arc(0, 0, g.r, 0, Math.PI * 2);
    ctx.fill();

    // Fine gear teeth
    ctx.fillStyle = '#E5C04A';
    for (let t = 0; t < g.teeth; t++) {
      const ta = (t * Math.PI * 2) / g.teeth;
      ctx.rotate(ta);
      ctx.fillRect(-3, -g.r - 8, 6, 10);
      ctx.rotate(-ta);
    }

    // Skeletonized wheel spokes (5-arm wheel)
    ctx.globalCompositeOperation = 'destination-out';
    for (let sp = 0; sp < 5; sp++) {
      const spa = (sp * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(spa) * (g.r * 0.55), Math.sin(spa) * (g.r * 0.55), g.r * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';

    // Center pinion & jewel
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });

  // Polished 18K gold chatons with glowing pigeon-blood ruby jewel bearings
  const rubies = [
    [340, 350, 18], [670, 380, 20], [512, 460, 16],
    [380, 520, 15], [640, 530, 17], [420, 640, 16],
    [610, 660, 18], [512, 270, 15], [260, 480, 14],
    [760, 480, 14]
  ];

  rubies.forEach(([rx, ry, rr]) => {
    // Gold chaton collar
    ctx.fillStyle = '#E6BE44';
    ctx.beginPath();
    ctx.arc(rx, ry, rr + 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#996515';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Ruby cabochon
    const rubyGrad = ctx.createRadialGradient(rx - rr * 0.3, ry - rr * 0.3, 2, rx, ry, rr);
    rubyGrad.addColorStop(0, '#FF4D6D');
    rubyGrad.addColorStop(0.5, '#E11D48');
    rubyGrad.addColorStop(0.9, '#881337');
    rubyGrad.addColorStop(1, '#4C0519');
    ctx.fillStyle = rubyGrad;
    ctx.beginPath();
    ctx.arc(rx, ry, rr, 0, Math.PI * 2);
    ctx.fill();

    // Specular reflection glint
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(rx - rr * 0.35, ry - rr * 0.35, rr * 0.3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Flame-blued steel horology screws with mirror bevels and dark slots
  const screws = [
    [240, 320], [780, 320], [450, 260], [580, 260],
    [220, 600], [800, 600], [330, 780], [690, 780],
    [480, 560], [540, 560]
  ];

  screws.forEach(([sx, sy]) => {
    const screwGrad = ctx.createRadialGradient(sx, sy, 2, sx, sy, 14);
    screwGrad.addColorStop(0, '#38BDF8');
    screwGrad.addColorStop(0.6, '#1D4ED8');
    screwGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = screwGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#60A5FA';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Screwdriver slot
    ctx.fillStyle = '#020617';
    ctx.fillRect(sx - 11, sy - 2.5, 22, 5);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Photorealistic Haute-Horlogerie Astronomical Starmap Movement Plate:
 * Deep midnight cosmic navy/anthracite, golden constellations (Ursa Major, Orion, Cassiopeia, Cygnus),
 * astrolabe altazimuth coordinate rings, Keplerian planetary orbital paths, and celestial perlage.
 */
export function createAstronomicalMovementTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const cx = 512, cy = 512;

  // 1. Rich Deep Royal Celestial Midnight Gradient
  const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 512);
  bgGrad.addColorStop(0, '#122B56');     // Luminous deep royal sapphire center
  bgGrad.addColorStop(0.35, '#0B1C3B');  // Deep celestial midnight blue
  bgGrad.addColorStop(0.70, '#061024');  // Atmospheric cosmic dark blue
  bgGrad.addColorStop(1, '#02050D');     // Outer space rim
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // 2. Luminous Cosmic Nebulae (Stellar nursery dust clouds in cyan & violet)
  const nebula1 = ctx.createRadialGradient(320, 300, 30, 320, 300, 280);
  nebula1.addColorStop(0, 'rgba(56, 189, 248, 0.32)');
  nebula1.addColorStop(0.5, 'rgba(30, 64, 175, 0.16)');
  nebula1.addColorStop(1, 'transparent');
  ctx.fillStyle = nebula1;
  ctx.fillRect(0, 0, 1024, 1024);

  const nebula2 = ctx.createRadialGradient(700, 720, 40, 700, 720, 300);
  nebula2.addColorStop(0, 'rgba(168, 85, 247, 0.28)');
  nebula2.addColorStop(0.6, 'rgba(126, 34, 206, 0.12)');
  nebula2.addColorStop(1, 'transparent');
  ctx.fillStyle = nebula2;
  ctx.fillRect(0, 0, 1024, 1024);

  const nebula3 = ctx.createRadialGradient(512, 180, 20, 512, 180, 220);
  nebula3.addColorStop(0, 'rgba(236, 72, 153, 0.20)');
  nebula3.addColorStop(0.7, 'rgba(244, 114, 182, 0.05)');
  nebula3.addColorStop(1, 'transparent');
  ctx.fillStyle = nebula3;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.save();
  ctx.translate(cx, cy);

  // 3. Engine-Turned Guilloché Sunray Rays (72 fine radiant golden lines)
  for (let r = 0; r < 72; r++) {
    const ra = (r * Math.PI * 2) / 72;
    const isMajor = (r % 6 === 0);
    ctx.strokeStyle = isMajor ? 'rgba(245, 158, 11, 0.45)' : 'rgba(212, 175, 55, 0.18)';
    ctx.lineWidth = isMajor ? 1.6 : 0.8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ra) * 50, Math.sin(ra) * 50);
    ctx.lineTo(Math.cos(ra) * 500, Math.sin(ra) * 500);
    ctx.stroke();
  }

  // 4. Astrolabe Coordinate Rings & Concentric Altitude Circles
  const rings = [75, 140, 210, 280, 350, 420, 470, 495];
  rings.forEach((r, idx) => {
    ctx.strokeStyle = (idx % 2 === 0) ? 'rgba(245, 158, 11, 0.70)' : 'rgba(253, 224, 71, 0.45)';
    ctx.lineWidth = (idx === rings.length - 2 || idx === 2) ? 2.8 : 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // Degree tick marks along major altitude rings
    if (idx >= 3) {
      const ticks = (idx === rings.length - 2) ? 360 : 72;
      for (let t = 0; t < ticks; t++) {
        const ta = (t * Math.PI * 2) / ticks;
        const tickLen = (t % 10 === 0) ? 9 : (t % 5 === 0 ? 6 : 3.5);
        ctx.strokeStyle = (t % 10 === 0) ? 'rgba(245, 158, 11, 0.85)' : 'rgba(212, 175, 55, 0.45)';
        ctx.lineWidth = (t % 10 === 0) ? 1.5 : 0.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ta) * (r - tickLen), Math.sin(ta) * (r - tickLen));
        ctx.lineTo(Math.cos(ta) * r, Math.sin(ta) * r);
        ctx.stroke();
      }
    }
  });

  // 5. Tilted Astrolabe Ecliptic Ring with Zodiac Signs
  ctx.save();
  ctx.rotate(-0.42);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(0, 0, 410, 270, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Ecliptic inner dashed border
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.40)';
  ctx.lineWidth = 1.0;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.ellipse(0, 0, 395, 255, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Zodiac Constellation glyph markers along the ecliptic
  const zodiacSigns = ['♈ ARIES', '♉ TAURUS', '♊ GEMINI', '♋ CANCER', '♌ LEO', '♍ VIRGO', '♎ LIBRA', '♏ SCORPIO', '♐ SAGITTARIUS', '♑ CAPRICORN', '♒ AQUARIUS', '♓ PISCES'];
  ctx.font = 'bold 11px "Cinzel", Georgia, serif';
  ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  zodiacSigns.forEach((z, i) => {
    const za = (i * Math.PI * 2) / 12;
    const zx = Math.cos(za) * 402;
    const zy = Math.sin(za) * 262;
    ctx.save();
    ctx.translate(zx, zy);
    ctx.rotate(za + Math.PI / 2);
    ctx.fillText(z, 0, 0);
    ctx.restore();
  });
  ctx.restore();

  // 6. Keplerian Planetary Orbits & Golden Planet Spheres
  const orbits = [
    { a: 190, b: 150, angle: 0.25, planetAngle: 1.2, color: '#F59E0B', size: 5.5, label: '☉ SOL' },
    { a: 260, b: 200, angle: -0.35, planetAngle: 3.8, color: '#E2E8F0', size: 4.0, label: '☿ MERCURY' },
    { a: 330, b: 250, angle: 0.55, planetAngle: 2.1, color: '#FDE047', size: 5.0, label: '♀ VENUS' },
    { a: 420, b: 320, angle: -0.15, planetAngle: 5.4, color: '#EF4444', size: 4.5, label: '♂ MARS' }
  ];

  orbits.forEach(orb => {
    ctx.save();
    ctx.rotate(orb.angle);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.40)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.ellipse(0, 0, orb.a, orb.b, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Planet sphere
    const px = Math.cos(orb.planetAngle) * orb.a;
    const py = Math.sin(orb.planetAngle) * orb.b;
    const pGrad = ctx.createRadialGradient(px - 1, py - 1, 1, px, py, orb.size);
    pGrad.addColorStop(0, '#FFFFFF');
    pGrad.addColorStop(0.5, orb.color);
    pGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(px, py, orb.size, 0, Math.PI * 2);
    ctx.fill();

    // Planet orbital ring halo
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(px, py, orb.size + 2.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  });

  // 7. Golden Constellations with Polished Starlines & Radiant Multi-Spike Stars
  const constellations = [
    // Ursa Major (Big Dipper) - Top Left
    {
      stars: [[-320, -380], [-270, -400], [-210, -360], [-150, -370], [-100, -310], [-90, -230], [-160, -220], [-150, -370]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
      name: 'URSA MAJOR'
    },
    // Cassiopeia ("W" Queen) - Top Right
    {
      stars: [[200, -410], [270, -430], [320, -380], [380, -410], [430, -380]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
      name: 'CASSIOPEIA'
    },
    // Cygnus (Northern Cross) - Upper Center
    {
      stars: [[0, -360], [0, -280], [0, -200], [-70, -280], [70, -280]],
      lines: [[0, 1], [1, 2], [3, 1], [1, 4]],
      name: 'CYGNUS'
    },
    // Orion (The Hunter) - Bottom Left
    {
      stars: [[-380, 240], [-300, 290], [-250, 310], [-200, 330], [-140, 260], [-360, 410], [-170, 430]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [4, 6], [1, 5], [3, 6]],
      name: 'ORION'
    },
    // Pegasus & Andromeda - Bottom Right
    {
      stars: [[220, 260], [300, 290], [370, 350], [280, 380], [330, 210], [420, 260]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4], [4, 5]],
      name: 'PEGASUS'
    }
  ];

  constellations.forEach(c => {
    // Golden constellation stick lines
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
    ctx.lineWidth = 1.6;
    c.lines.forEach(([i, j]) => {
      ctx.beginPath();
      ctx.moveTo(c.stars[i][0], c.stars[i][1]);
      ctx.lineTo(c.stars[j][0], c.stars[j][1]);
      ctx.stroke();
    });

    // Glowing constellation stars
    c.stars.forEach(([sx, sy], idx) => {
      const mag = (idx % 2 === 0) ? 4.5 : 3.0;

      // Radiant gold aura
      const sGrad = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, mag * 3.0);
      sGrad.addColorStop(0, '#FFFFFF');
      sGrad.addColorStop(0.35, '#FDE047');
      sGrad.addColorStop(0.70, 'rgba(245, 158, 11, 0.45)');
      sGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, mag * 3.0, 0, Math.PI * 2);
      ctx.fill();

      // Sharp 8-point bright diffraction spikes for bright stars
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      const spikeLen = mag * 3.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy - spikeLen);
      ctx.lineTo(sx + 1.2, sy);
      ctx.lineTo(sx, sy + spikeLen);
      ctx.lineTo(sx - 1.2, sy);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(sx - spikeLen, sy);
      ctx.lineTo(sx, sy + 1.2);
      ctx.lineTo(sx + spikeLen, sy);
      ctx.lineTo(sx, sy - 1.2);
      ctx.closePath();
      ctx.fill();
    });
  });

  // 8. North Star (Polaris) - Royal Celestial Emblem at (0, -425)
  const px = 0, py = -425;
  const polarisGrad = ctx.createRadialGradient(px, py, 2, px, py, 26);
  polarisGrad.addColorStop(0, '#FFFFFF');
  polarisGrad.addColorStop(0.3, '#FDE047');
  polarisGrad.addColorStop(0.6, 'rgba(245, 158, 11, 0.5)');
  polarisGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = polarisGrad;
  ctx.beginPath();
  ctx.arc(px, py, 26, 0, Math.PI * 2);
  ctx.fill();

  // Brilliant 8-point compass star for Polaris
  ctx.fillStyle = '#FFFFFF';
  [0, Math.PI / 4, Math.PI / 2, 3 * Math.PI / 4].forEach(rot => {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    const sl = (rot === 0 || rot === Math.PI / 2) ? 22 : 13;
    ctx.beginPath();
    ctx.moveTo(0, -sl);
    ctx.lineTo(2.0, 0);
    ctx.lineTo(0, sl);
    ctx.lineTo(-2.0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });

  // 9. Dense Celestial Starfield (320 sparkling stars of varying magnitudes)
  for (let s = 0; s < 320; s++) {
    const sr = Math.random() * 480 + 15;
    const sa = Math.random() * Math.PI * 2;
    const sx = Math.cos(sa) * sr;
    const sy = Math.sin(sa) * sr;
    const sz = Math.random() * 2.0 + 0.6;
    ctx.fillStyle = (s % 4 === 0) ? '#FDE047' : ((s % 6 === 0) ? '#38BDF8' : '#FFFFFF');
    ctx.beginPath();
    ctx.arc(sx, sy, sz, 0, Math.PI * 2);
    ctx.fill();
  }

  // 10. Outer Rim Astronomical Calibre Inscription in Arch
  ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
  ctx.font = 'bold 13px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.letterSpacing = '3px';
  ctx.fillText('ASTRONOMIA CELESTIS • CALIBRE SQUELETTE A3016 • GENEVE', 0, -478);
  ctx.fillText('N 27° 42\' 14" • E 85° 18\' 30" • ORBIS CELESTIS', 0, 485);

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}


/**
 * ============================================================================
 * JACOB & CO. ASTRONOMIA-INSPIRED PROCEDURAL TEXTURES
 * 1. createAventurineSkyTexture — Deep midnight sparkling Aventurine glass
 * 2. createEarthGlobeTexture    — Hand-lacquered sapphire ocean & 18K gold Earth
 * 3. createRomanSatelliteDialTexture — High-contrast Roman numeral differential dial
 * ============================================================================
 */

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Midnight Blue Aventurine Glass Celestial Sky Baseplate
 * Sparkling copper-gold & diamond crystal flecks with fine zodiac degree rings.
 */
export function createAventurineSkyTexture(edition) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const cx = 512;
  const cy = 512;
  const R = 512;
  const rand = seededRand(3016);

  // Edition-harmonized deep space Aventurine palette
  const isDlc = edition?.id === 'dlc';
  const isRose = edition?.id === 'rose';
  const isGold = edition?.id === 'champagne';

  const coreCol = isDlc ? '#050814' : (isRose ? '#0B122C' : (isGold ? '#071333' : '#081842'));
  const midCol = isDlc ? '#02040A' : (isRose ? '#050918' : (isGold ? '#03091D' : '#040C24'));
  const rimCol = '#01030A';
  const goldInk = isDlc ? 'rgba(148, 197, 255, 0.55)' : 'rgba(226, 189, 118, 0.72)';
  const goldFaint = isDlc ? 'rgba(148, 197, 255, 0.22)' : 'rgba(226, 189, 118, 0.26)';

  // 1. Deep translucent midnight Aventurine gradient
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, R);
  grad.addColorStop(0, coreCol);
  grad.addColorStop(0.55, midCol);
  grad.addColorStop(1, rimCol);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // 2. Subtle cosmic nebula bloom (sapphire & royal indigo wisps)
  for (let n = 0; n < 4; n++) {
    const nx = cx + (rand() - 0.5) * 420;
    const ny = cy + (rand() - 0.5) * 420;
    const nr = 180 + rand() * 190;
    const nGrad = ctx.createRadialGradient(nx, ny, 10, nx, ny, nr);
    nGrad.addColorStop(0, n % 2 === 0 ? 'rgba(37, 99, 235, 0.16)' : 'rgba(99, 102, 241, 0.11)');
    nGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = nGrad;
    ctx.beginPath();
    ctx.arc(nx, ny, nr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Signature Aventurine shimmering metallic crystal flecks (900 crisp micro-sparks)
  for (let i = 0; i < 900; i++) {
    const a = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * (R - 22);
    const x = cx + Math.cos(a) * dist;
    const y = cy + Math.sin(a) * dist;
    const sz = 0.5 + Math.pow(rand(), 3) * 2.4;
    const pick = rand();
    if (pick < 0.48) {
      ctx.fillStyle = `rgba(255, 255, 255, ${0.25 + rand() * 0.72})`;
    } else if (pick < 0.80) {
      ctx.fillStyle = `rgba(147, 197, 253, ${0.30 + rand() * 0.65})`;
    } else {
      ctx.fillStyle = `rgba(246, 211, 138, ${0.35 + rand() * 0.60})`;
    }
    ctx.beginPath();
    ctx.arc(x, y, sz, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Fine golden astronomical concentric meridian rings & 12 zodiac sectors
  ctx.save();
  ctx.translate(cx, cy);

  [175, 295, 405, 456, 486].forEach((r, idx) => {
    ctx.strokeStyle = idx >= 3 ? goldInk : goldFaint;
    ctx.lineWidth = idx === 3 ? 1.8 : 1.0;
    if (idx === 1) ctx.setLineDash([4, 8]);
    else ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // 12 Celestial Hour Meridians & 72 perimeter degree ticks
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI * 2) / 72;
    const isMajor = i % 6 === 0;
    const r0 = isMajor ? 175 : 458;
    const r1 = 484;
    ctx.strokeStyle = isMajor ? goldFaint : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = isMajor ? 1.0 : 0.8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }

  // 12 Golden Zodiac Glyphs around outer track
  const zodiacGlyphs = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
  ctx.fillStyle = goldInk;
  ctx.font = '600 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  zodiacGlyphs.forEach((glyph, idx) => {
    const a = (idx * Math.PI * 2) / 12 - Math.PI / 2 + Math.PI / 12;
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(glyph, 0, -432);
    ctx.restore();
  });

  // 5. Crisp 4-point diamond stars at cardinal constellations
  for (let s = 0; s < 16; s++) {
    const sa = rand() * Math.PI * 2;
    const sr = 190 + rand() * 210;
    const sx = Math.cos(sa) * sr;
    const sy = Math.sin(sa) * sr;
    const arm = 4.5 + rand() * 5.5;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.moveTo(sx, sy - arm);
    ctx.lineTo(sx + 1.4, sy - 1.4);
    ctx.lineTo(sx + arm, sy);
    ctx.lineTo(sx + 1.4, sy + 1.4);
    ctx.lineTo(sx, sy + arm);
    ctx.lineTo(sx - 1.4, sy + 1.4);
    ctx.lineTo(sx - arm, sy);
    ctx.lineTo(sx - 1.4, sy - 1.4);
    ctx.closePath();
    ctx.fill();
  }

  // 6. Refined FLUIDIC A3016 signature arc
  ctx.fillStyle = 'rgba(246, 211, 138, 0.85)';
  ctx.font = 'italic 700 22px "Playfair Display", Georgia, serif';
  ctx.fillText('FLUIDIC  •  ASTRONOMIA  A3016', 0, 365);

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Hand-Lacquered 3D Magnesium Earth Globe Texture (Equirectangular 1024x512)
 * Signature Jacob & Co. royal-blue lacquered oceans with gleaming 18K rose-gold continents.
 */
export function createEarthGlobeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // 1. Deep lacquered royal sapphire ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, 512);
  oceanGrad.addColorStop(0.0, '#1E3A8A');
  oceanGrad.addColorStop(0.18, '#12338C');
  oceanGrad.addColorStop(0.50, '#1D4ED8');
  oceanGrad.addColorStop(0.82, '#12338C');
  oceanGrad.addColorStop(1.0, '#0F2557');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle bathymetric ocean shimmer bands
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.16)';
  ctx.lineWidth = 1;
  for (let lat = 64; lat < 512; lat += 64) {
    ctx.beginPath();
    ctx.moveTo(0, lat);
    ctx.lineTo(1024, lat);
    ctx.stroke();
  }
  for (let lon = 0; lon < 1024; lon += 64) {
    ctx.beginPath();
    ctx.moveTo(lon, 0);
    ctx.lineTo(lon, 512);
    ctx.stroke();
  }

  // 2. Sculpted 18K Rose-Gold Continents (clean geographic silhouettes in equirectangular coords)
  const continents = [
    // North America
    [[115, 95], [175, 82], [250, 88], [305, 118], [285, 165], [248, 200], [220, 232], [205, 256], [172, 224], [148, 175], [110, 138]],
    // Greenland
    [[330, 54], [385, 48], [405, 78], [372, 114], [338, 96]],
    // South America
    [[248, 265], [298, 276], [344, 320], [326, 380], [295, 434], [272, 444], [262, 388], [242, 330]],
    // Europe
    [[465, 94], [525, 80], [588, 92], [600, 134], [562, 162], [516, 172], [472, 166], [462, 134]],
    // Africa
    [[462, 186], [534, 182], [596, 208], [625, 258], [598, 326], [562, 396], [528, 396], [506, 320], [456, 260]],
    // Asia & Himalayas
    [[592, 82], [720, 74], [835, 96], [898, 130], [866, 192], [818, 238], [768, 258], [732, 234], [692, 262], [652, 226], [602, 198], [586, 140]],
    // Japan / SE Asia islands
    [[872, 172], [892, 182], [880, 214], [862, 204]],
    [[792, 268], [842, 276], [832, 294], [786, 286]],
    // Australia
    [[798, 326], [872, 316], [912, 354], [894, 404], [836, 406], [792, 376]],
    // Polar Ice Caps (delicate champagne-ivory polish)
    [[0, 466], [1024, 466], [1024, 512], [0, 512]]
  ];

  const goldGrad = ctx.createLinearGradient(0, 40, 0, 460);
  goldGrad.addColorStop(0, '#F5DEB3');
  goldGrad.addColorStop(0.35, '#E4B97E');
  goldGrad.addColorStop(0.65, '#C89252');
  goldGrad.addColorStop(1, '#F3E3C2');

  ctx.save();
  ctx.shadowColor = 'rgba(0, 8, 30, 0.55)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;

  continents.forEach((pts, idx) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = idx === continents.length - 1 ? 'rgba(235, 244, 255, 0.85)' : goldGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 245, 220, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });
  ctx.restore();

  // 3. Delicate swirling silk cloud bands across oceans
  const rand = seededRand(8848);
  for (let c = 0; c < 18; c++) {
    const cx = rand() * 1024;
    const cy = 70 + rand() * 360;
    const rw = 40 + rand() * 90;
    const rh = 6 + rand() * 14;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.wrapS = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

/**
 * High-Contrast Self-Leveling Roman Satellite Time Subdial Texture
 * Open-worked aesthetic inspired by Jacob & Co. Astronomia lacquered time dial.
 */
export function createRomanSatelliteDialTexture(edition) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const cx = 512;
  const cy = 512;
  const R = 512;

  const isDark = edition?.id === 'dlc';
  const bgInner = isDark ? '#0B0F1A' : '#F6F8FC';
  const bgOuter = isDark ? '#05070D' : '#DFE5F0';
  const ink = isDark ? '#F1F5F9' : '#070D1C';
  const accent = isDark ? '#60A5FA' : '#1E3A8A';
  const gold = '#B89B5E';

  // 1. Sunburst porcelain / obsidian lacquered chapter disc
  const grad = ctx.createRadialGradient(cx - 80, cy - 80, 40, cx, cy, R);
  grad.addColorStop(0, bgInner);
  grad.addColorStop(1, bgOuter);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  // Subtle concentric guilloché grooves in center medallion
  ctx.save();
  ctx.translate(cx, cy);
  for (let r = 36; r < 270; r += 8) {
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(7, 13, 28, 0.06)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Inner & outer chapter rings
  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 275, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 466, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 444, 0, Math.PI * 2);
  ctx.stroke();

  // 60 precision railroad minute ticks
  for (let m = 0; m < 60; m++) {
    const a = (m * Math.PI * 2) / 60 - Math.PI / 2;
    const isFive = m % 5 === 0;
    ctx.strokeStyle = isFive ? accent : ink;
    ctx.lineWidth = isFive ? 4.5 : 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 444, Math.sin(a) * 444);
    ctx.lineTo(Math.cos(a) * 466, Math.sin(a) * 466);
    ctx.stroke();
  }

  // 12 Crisp Roman Numerals oriented radially
  const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = ink;
  ctx.font = '700 66px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  romans.forEach((num, idx) => {
    const a = (idx * Math.PI * 2) / 12;
    ctx.save();
    ctx.rotate(a);
    ctx.fillText(num, 0, -362);
    ctx.restore();
  });

  // Brand micro-signature inside center medallion
  ctx.fillStyle = accent;
  ctx.font = 'italic 700 40px "Playfair Display", Georgia, serif';
  ctx.fillText('FLUIDIC', 0, -135);

  ctx.fillStyle = gold;
  ctx.font = '600 22px "Space Mono", monospace';
  ctx.fillText('A3016', 0, 148);

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * ============================================================================
 * PHOTOREALISTIC ROLEX COSMOGRAPH DAYTONA SKELETON TEXTURES
 * (Inspired by Artisans de Genève Montoya Forged-Carbon Skeleton Daytona)
 * ============================================================================
 */

/**
 * Fine Directional Satin-Brushed Metal Roughness/Bump Map
 * Gives 904L steel, DLC, and 18K Everose Gold authentic micro-brushed anisotropy.
 */
export function createBrushedMetalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const rand = seededRand(9041);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x++) {
    const v = Math.floor(110 + rand() * 38);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 1, 512);
  }
  // Fine micro-scratches along brushing axis
  for (let i = 0; i < 600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const h = 40 + rand() * 160;
    const bright = rand() > 0.5;
    ctx.fillStyle = bright ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(x, y, 1, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Forged Carbon Marbled Bump/Roughness Map (Swirling matte & glossy chopped carbon flakes)
 */
export function createForgedCarbonBumpMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const rand = seededRand(4130);

  ctx.fillStyle = '#555555';
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 1600; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const w = 18 + rand() * 72;
    const h = 4 + rand() * 18;
    const a = rand() * Math.PI;
    const shade = Math.floor(25 + rand() * 185);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = `rgba(${shade},${shade},${shade},0.34)`;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Synchronized Forged-Carbon Tachymeter Bezel PBR Map Bundle (2048x2048)
 * Generates matched { map, bumpMap, roughnessMap } from the exact same chopped
 * carbon-fiber weave strands + physically recessed laser-etched tachymeter scale!
 */
export function createForgedCarbonBezelMaps(edition = null) {
  const size = 2048;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  const cx = size / 2;
  const cy = size / 2;
  const rand = seededRand(4139);

  const isMatteEd = Boolean(edition && edition.isMatte);
  const baseBezelColor = isMatteEd ? (edition.bezelColor || '#101217') : '#020203';
  const textColor = edition?.bezelTextColor || '#2563EB';
  const tickColor = edition?.bezelTickColor || '#38BDF8';
  const catchColor = edition?.bezelCatchColor || 'rgba(96, 165, 250, 0.85)';

  // 1. Base Bezel Surface (True sRGB jet-black forged carbon OR velvety bead-blasted matte ceramic!)
  ctx.fillStyle = baseBezelColor;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#C8C8C8'; // High baseline surface so engraved text carves DEEPLY downward!
  bCtx.fillRect(0, 0, size, size);

  // High roughness for velvety matte finish (prevents glossy plastic/chrome washout!)
  rCtx.fillStyle = isMatteEd ? '#DADADA' : '#C4C4C4';
  rCtx.fillRect(0, 0, size, size);

  // 2. Surface Micro-Texture (Forged-carbon weave on Steel vs tactile ceramic micro-bead grain on Matte editions!)
  if (isMatteEd) {
    // Tactile micro-bead-blasted ceramic matte stipple + ultra-fine radial lathe brushing
    for (let i = 0; i < 6500; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = 700 + rand() * 330;
      const x = cx + Math.cos(angle) * dist;
      const y = cy + Math.sin(angle) * dist;
      const sz = 1.5 + rand() * 3.0;
      const bright = rand() > 0.5;
      ctx.fillStyle = bright ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(x, y, sz, sz);
      bCtx.fillStyle = bright ? 'rgba(220,220,220,0.32)' : 'rgba(175,175,175,0.32)';
      bCtx.fillRect(x, y, sz, sz);
    }
    for (let r = 740; r < 1020; r += 3) {
      ctx.strokeStyle = r % 6 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.045)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    // Subtle Deep Jet-Black Forged-Carbon Fiber Ribbons (Stays truly BLACK, never grey!)
    for (let i = 0; i < 3400; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = 690 + rand() * 345;
      const x = cx + Math.cos(angle) * dist;
      const y = cy + Math.sin(angle) * dist;
      const len = 44 + rand() * 145;
      const wid = 7 + rand() * 26;
      const rot = angle + Math.PI / 2 + (rand() - 0.5) * 1.35;

      const tier = rand();
      let albedoCol, bumpCol, roughCol;

      if (tier < 0.55) {
        albedoCol = `rgba(2, 3, 5, ${0.75 + rand() * 0.25})`;
        bumpCol = 'rgba(165, 165, 165, 0.35)';
        roughCol = 'rgba(225, 225, 225, 0.45)';
      } else if (tier < 0.86) {
        const g = Math.floor(8 + rand() * 12);
        albedoCol = `rgba(${g}, ${g + 1}, ${g + 3}, ${0.52 + rand() * 0.30})`;
        bumpCol = 'rgba(205, 205, 205, 0.35)';
        roughCol = 'rgba(140, 140, 140, 0.45)';
      } else {
        const g = Math.floor(20 + rand() * 16);
        albedoCol = `rgba(${g}, ${g + 2}, ${g + 6}, ${0.32 + rand() * 0.26})`;
        bumpCol = 'rgba(240, 240, 240, 0.38)';
        roughCol = 'rgba(72, 72, 72, 0.55)';
      }

      [
        [ctx, albedoCol],
        [bCtx, bumpCol],
        [rCtx, roughCol]
      ].forEach(([c, col]) => {
        c.save();
        c.translate(x, y);
        c.rotate(rot);
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(0, 0, len * 0.5, wid * 0.5, 0, 0, Math.PI * 2);
        c.fill();
        if (tier >= 0.86) {
          c.strokeStyle = c === ctx ? 'rgba(55, 68, 92, 0.14)' : (c === bCtx ? 'rgba(255,255,255,0.22)' : 'rgba(50,50,50,0.35)');
          c.lineWidth = 1.4;
          for (let s = -wid * 0.3; s <= wid * 0.3; s += 4.5) {
            c.beginPath();
            c.moveTo(-len * 0.42, s);
            c.lineTo(len * 0.42, s);
            c.stroke();
          }
        }
        c.restore();
      });
    }
  }

  // 3. Radial Bezel Slope Depth Shading & Deeply Carved Rim Border Grooves
  const shadeGrad = ctx.createRadialGradient(cx, cy, 740, cx, cy, 1024);
  shadeGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0.48)');
  shadeGrad.addColorStop(0.18, 'rgba(255, 255, 255, 0.04)');
  shadeGrad.addColorStop(0.58, 'rgba(0, 0, 0, 0.08)');
  shadeGrad.addColorStop(0.92, 'rgba(0, 0, 0, 0.14)');
  shadeGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.58)');
  ctx.fillStyle = shadeGrad;
  ctx.fillRect(0, 0, size, size);

  [834, 996].forEach((r) => {
    ctx.strokeStyle = isMatteEd ? 'rgba(0, 0, 0, 0.36)' : 'rgba(37, 99, 235, 0.32)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    bCtx.strokeStyle = '#040404';
    bCtx.lineWidth = 5;
    bCtx.beginPath();
    bCtx.arc(cx, cy, r, 0, Math.PI * 2);
    bCtx.stroke();
  });

  // 4. Deeply Engraved Electric Sapphire-Blue Daytona Tachymeter Scale (Multi-Pass 3D Chiseled Depth!)
  const tachyStops = [
    { label: '60',  deg: 0,     marker: 'tri' },
    { label: '500', deg: 43.2,  marker: 'T' },
    { label: '400', deg: 54.0,  marker: 'T' },
    { label: '300', deg: 72.0,  marker: 'T' },
    { label: '240', deg: 90.0,  marker: 'T' },
    { label: '200', deg: 108.0, marker: 'T' },
    { label: '180', deg: 120.0, marker: 'T' },
    { label: '160', deg: 135.0, marker: 'T' },
    { label: '150', deg: 144.0, marker: 'dot' },
    { label: '140', deg: 154.3, marker: 'T' },
    { label: '130', deg: 166.1, marker: 'T' },
    { label: '120', deg: 180.0, marker: 'tri' },
    { label: '110', deg: 196.4, marker: 'tri' },
    { label: '100', deg: 216.0, marker: 'tri' },
    { label: '90',  deg: 240.0, marker: 'tri' },
    { label: '85',  deg: 254.1, marker: 'dot' },
    { label: '80',  deg: 270.0, marker: 'tri' },
    { label: '75',  deg: 288.0, marker: 'dot' },
    { label: '70',  deg: 308.6, marker: 'tri' },
    { label: '65',  deg: 332.3, marker: 'dot' }
  ];

  // Helper to paint a chiseled engraved character/glyph with inner shadow, lower bevel catchlight & recessed blue fill
  const drawChiseledText = (targetCtx, text, x, y, isBump, isRough) => {
    if (isBump) {
      // Bright bevel lip around carved opening + pitch-black deep V-groove trench!
      targetCtx.strokeStyle = '#F5F5F5';
      targetCtx.lineWidth = 5;
      targetCtx.strokeText(text, x, y);
      targetCtx.fillStyle = '#000000';
      targetCtx.fillText(text, x, y);
      return;
    }
    if (isRough) {
      // Enamel-filled recessed trench is smoother than dark carbon edge
      targetCtx.fillStyle = '#585858';
      targetCtx.fillText(text, x, y);
      return;
    }
    // Albedo 3-pass deeply engraved edition enamel illusion (sRGB calibrated!):
    // Pass 1: Bottom-right bright catchlight grazing the lower carved lip
    targetCtx.fillStyle = catchColor;
    targetCtx.fillText(text, x + 2.4, y + 2.6);
    // Pass 2: Deep inner-wall cast shadow along upper-left carved edge
    targetCtx.fillStyle = 'rgba(0, 0, 0, 0.92)';
    targetCtx.fillText(text, x - 2.8, y - 2.8);
    // Pass 3: Recessed enamel core + dark V-groove perimeter
    targetCtx.fillStyle = textColor;
    targetCtx.fillText(text, x, y);
    targetCtx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
    targetCtx.lineWidth = 2.2;
    targetCtx.strokeText(text, x, y);
  };

  const drawEngravedLayer = (targetCtx, isBump, isRough) => {
    targetCtx.save();
    targetCtx.translate(cx, cy);

    const numR = 924;
    const tickInnerR = 842;
    const tickOuterR = 874;
    const fillInk = isBump ? '#000000' : (isRough ? '#5C5C5C' : textColor);
    const tickInk = isBump ? '#000000' : (isRough ? '#646464' : tickColor);

    // Fine precision perimeter hash ticks from 120° to 360°
    for (let d = 180; d < 360; d += 2.5) {
      const rad = (d * Math.PI) / 180;
      const isMedium = (Math.round(d * 2) % 20 === 0);
      const r1 = isMedium ? 872 : 862;
      if (!isBump && !isRough) {
        // Subtle recessed tick shadow
        targetCtx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
        targetCtx.lineWidth = isMedium ? 6.5 : 3.8;
        targetCtx.beginPath();
        targetCtx.moveTo(Math.sin(rad) * 843, -Math.cos(rad) * 843);
        targetCtx.lineTo(Math.sin(rad) * (r1 + 1), -Math.cos(rad) * (r1 + 1));
        targetCtx.stroke();
      }
      targetCtx.strokeStyle = tickInk;
      targetCtx.lineWidth = isMedium ? 4.2 : 2.1;
      targetCtx.beginPath();
      targetCtx.moveTo(Math.sin(rad) * 844, -Math.cos(rad) * 844);
      targetCtx.lineTo(Math.sin(rad) * r1, -Math.cos(rad) * r1);
      targetCtx.stroke();
    }

    // Arched deeply-engraved "TACHYMETRE" inscription from 7° to 36°
    const titleStr = 'TACHYMETRE';
    targetCtx.font = '800 40px "Inter", "Plus Jakarta Sans", sans-serif';
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';
    for (let i = 0; i < titleStr.length; i++) {
      const deg = 8 + i * 2.95;
      const rad = (deg * Math.PI) / 180;
      targetCtx.save();
      targetCtx.rotate(rad);
      drawChiseledText(targetCtx, titleStr[i], 0, -920, isBump, isRough);
      targetCtx.restore();
    }

    // Deeply Engraved Speed Numerals & Signature Daytona T / Triangle Markers
    tachyStops.forEach(({ label, deg, marker }) => {
      const rad = (deg * Math.PI) / 180;
      targetCtx.save();
      targetCtx.rotate(rad);

      const paintMarker = (ox, oy, col) => {
        targetCtx.fillStyle = col;
        if (marker === 'T') {
          targetCtx.fillRect(-3.8 + ox, -tickOuterR + oy, 7.6, tickOuterR - tickInnerR);
          targetCtx.fillRect(-13 + ox, -tickOuterR + oy, 26, 6.5);
        } else if (marker === 'tri') {
          targetCtx.beginPath();
          targetCtx.moveTo(0 + ox, -tickInnerR + 2 + oy);
          targetCtx.lineTo(-12.5 + ox, -tickOuterR - 2 + oy);
          targetCtx.lineTo(12.5 + ox, -tickOuterR - 2 + oy);
          targetCtx.closePath();
          targetCtx.fill();
        } else {
          targetCtx.beginPath();
          targetCtx.arc(0 + ox, -((tickInnerR + tickOuterR) * 0.5) + oy, 7.2, 0, Math.PI * 2);
          targetCtx.fill();
        }
      };

      if (!isBump && !isRough) {
        paintMarker(2, 2, catchColor);
        paintMarker(-2, -2, 'rgba(0, 0, 0, 0.92)');
      }
      paintMarker(0, 0, fillInk);

      targetCtx.translate(0, -numR);
      if (deg > 95 && deg < 265) targetCtx.rotate(Math.PI);
      targetCtx.font = label === '150' ? '800 40px "Inter", sans-serif' : '800 56px "Inter", "Plus Jakarta Sans", sans-serif';
      drawChiseledText(targetCtx, label, 0, 0, isBump, isRough);
      targetCtx.restore();
    });

    targetCtx.restore();
  };

  drawEngravedLayer(ctx, false, false);
  drawEngravedLayer(bCtx, true, false);
  drawEngravedLayer(rCtx, false, true);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace; // Critical in Three.js r152+: preserves true jet-black & rich sapphire blue!
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.anisotropy = 16;
    t.needsUpdate = true;
  });

  return { map, bumpMap, roughnessMap };
}

export function createTachymeterBezelTexture() {
  return createForgedCarbonBezelMaps().map;
}

/**
 * Engraved Side Caseback Rim Band Texture (Sleek Jet-Black Bead-Blasted Rim + Recessed Blue Engraving!)
 */
export function createCasebackRimTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const rand = seededRand(7701);

  ctx.fillStyle = '#07080B';
  ctx.fillRect(0, 0, 2048, 128);

  // Fine dark matte bead-blasted micro-stipple texture across side rim
  for (let i = 0; i < 4800; i++) {
    const x = rand() * 2048;
    const y = rand() * 128;
    const bright = rand() > 0.5;
    ctx.fillStyle = bright ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Deep laser-engraved sapphire-blue profile inscription with chiseled depth
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 42px "Inter", sans-serif';
  const txt = '★   FLUIDIC  A3016   ★   COSMOGRAPH  SKELETON   ★   01 / 50   ★   NEPAL  ATELIER   ';

  ctx.fillStyle = 'rgba(147, 197, 253, 0.55)';
  ctx.fillText(txt, 1026, 66);
  ctx.fillStyle = '#000000';
  ctx.fillText(txt, 1022, 62);
  ctx.fillStyle = '#3B82F6';
  ctx.fillText(txt, 1024, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Jet-Black Satin Inner Angled Rehaut Rim with Deeply Laser-Engraved Sapphire-Blue Text!
 * Returns synchronized { map, bumpMap } so every letter carves physically into the black metal!
 */
export function createRehautMaps(edition = null) {
  const w = 2048;
  const h = 160;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const ctx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');

  const baseRehaut = edition?.rehautColor || '#0A0C12';
  const textCol = edition?.bezelTextColor || '#3B82F6';
  const tickCol = edition?.bezelTickColor || '#38BDF8';
  const catchCol = edition?.bezelCatchColor || 'rgba(147, 197, 253, 0.68)';

  // Edition-matched inner rehaut rim with vertical depth AO gradient (brighter at crystal top, deep shadow at dial floor!)
  ctx.fillStyle = baseRehaut;
  ctx.fillRect(0, 0, w, h);

  const rehautGrad = ctx.createLinearGradient(0, 0, 0, h);
  rehautGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.14)');
  rehautGrad.addColorStop(0.30, 'rgba(0, 0, 0, 0.08)');
  rehautGrad.addColorStop(0.78, 'rgba(0, 0, 0, 0.42)');
  rehautGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.78)');
  ctx.fillStyle = rehautGrad;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#C8C8C8';
  bCtx.fillRect(0, 0, w, h);

  // Fine brushed satin micro-lines along inner rehaut wall
  for (let y = 0; y < h; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.14)';
    ctx.fillRect(0, y, w, 1);
  }

  // Top & bottom recessed rim shadow edges
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, w, 10);
  ctx.fillRect(0, h - 10, w, 10);

  // 60 laser-carved alignment hash marks
  for (let i = 0; i < 60; i++) {
    const x = (i / 60) * w;
    const isMajor = i % 5 === 0;
    const ty = isMajor ? 122 : 134;
    const tw = isMajor ? 4 : 2.2;
    const th = isMajor ? 24 : 13;

    bCtx.fillStyle = '#080808';
    bCtx.fillRect(x, ty, tw + 1, th);

    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(x - 1.5, ty - 1.5, tw, th);
    ctx.fillStyle = isMajor ? tickCol : textCol;
    ctx.fillRect(x, ty, tw, th);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';

  const repeats = 10;
  const step = w / repeats;

  for (let i = 0; i < repeats; i++) {
    const cx = step * (i + 0.5);
    const word = i === 0 ? '✦   F L U I D I C   ✦' : (i === 5 ? 'S N · A 3 0 1 6 · N P' : 'F L U I D I C');
    const font = i === 5 ? '800 32px "Space Mono", monospace' : '800 40px "Inter", sans-serif';
    ctx.font = font;
    bCtx.font = font;

    bCtx.strokeStyle = '#FFFFFF';
    bCtx.lineWidth = 4;
    bCtx.strokeText(word, cx, 76);
    bCtx.fillStyle = '#000000';
    bCtx.fillText(word, cx, 76);

    ctx.fillStyle = catchCol;
    ctx.fillText(word, cx + 2, 78);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.92)';
    ctx.fillText(word, cx - 2, 74);
    ctx.fillStyle = textCol;
    ctx.fillText(word, cx, 76);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.strokeText(word, cx, 76);
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.x = -1;
    t.offset.x = 1;
    t.anisotropy = 16;
    t.needsUpdate = true;
  });

  return { map, bumpMap };
}

export function createRehautTexture() {
  return createRehautMaps().map;
}

/**
 * Outer Skeletonized Daytona 1/5th-Second Chronograph Chapter Ring Texture
 * Transparent inner aperture so the real 3D skeleton movement is 100% visible through it!
 */
export function createDaytonaChapterRingTexture(edition) {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  const ringBg = edition?.rehautColor && edition?.isMatte ? edition.rehautColor : '#4E5866';
  const tickCol = '#F8FAFC';

  // Annular satin brushed chapter ring (outer r=1016, inner r=892)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 1016, 0, Math.PI * 2, false);
  ctx.arc(cx, cy, 886, 0, Math.PI * 2, true);
  ctx.closePath();
  ctx.fillStyle = ringBg;
  ctx.fill();

  // Subtle circular satin graining
  ctx.clip();
  for (let r = 888; r < 1016; r += 3) {
    ctx.strokeStyle = r % 6 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 300 precision 1/5th-second chronograph track hash marks
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 300; i++) {
    // Leave clean breathing room at 6 o'clock for "NEPAL MADE"
    if (i > 144 && i < 156) continue;
    const a = (i * Math.PI * 2) / 300;
    const isHour = i % 25 === 0;
    const isSec = i % 5 === 0;
    const rOuter = 998;
    const rInner = isHour ? 934 : (isSec ? 946 : 962);

    ctx.strokeStyle = isHour ? '#FFFFFF' : (isSec ? 'rgba(248,250,252,0.92)' : 'rgba(203,213,225,0.65)');
    ctx.lineWidth = isHour ? 5.5 : (isSec ? 3.5 : 2.0);
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * rInner, -Math.cos(a) * rInner);
    ctx.lineTo(Math.sin(a) * rOuter, -Math.cos(a) * rOuter);
    ctx.stroke();
  }

  // Micro "NEPAL   MADE" at 6 o'clock
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 22px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NEPAL      MADE', 0, 962);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Artisans de Genève Montoya Color-Coded Chronograph Subdial Ring Textures
 * - 'hours'   (9 o'clock): Yellow 12-hour counter (1..12)
 * - 'seconds' (6 o'clock): Crimson Red 60-second counter (10..60)
 * - 'minutes' (3 o'clock): Electric Blue 30-minute counter (5..30)
 */
export function createDaytonaSubdialTexture(type, edition) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  const isDlc = edition?.id === 'dlc';
  const ringGrad = ctx.createLinearGradient(0, 0, size, size);
  if (isDlc) {
    ringGrad.addColorStop(0, '#5A6270');
    ringGrad.addColorStop(0.5, '#2A2F3A');
    ringGrad.addColorStop(1, '#4C5462');
  } else {
    ringGrad.addColorStop(0, '#D8DFE8');
    ringGrad.addColorStop(0.5, '#96A0AE');
    ringGrad.addColorStop(1, '#C5CEDB');
  }

  // Brushed metallic annular subdial ring (open center exposes real 3D movement!)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 248, 0, Math.PI * 2, false);
  ctx.arc(cx, cy, 162, 0, Math.PI * 2, true);
  ctx.closePath();
  ctx.fillStyle = ringGrad;
  ctx.fill();

  // Concentric fine snailed azurage grooves
  ctx.clip();
  for (let r = 166; r < 246; r += 3) {
    ctx.strokeStyle = r % 6 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Sharp beveled inner & outer rims
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 247, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 163, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (type === 'hours') {
    // 9 o'clock: 12-Hour Counter with Signature Montoya Yellow Accents
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI * 2) / 24;
      const isMajor = i % 2 === 0;
      ctx.strokeStyle = (i % 6 === 0) ? '#EAB308' : (isDlc ? '#E2E8F0' : '#0F172A');
      ctx.lineWidth = isMajor ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * 165, -Math.cos(a) * 165);
      ctx.lineTo(Math.sin(a) * (isMajor ? 182 : 176), -Math.cos(a) * (isMajor ? 182 : 176));
      ctx.stroke();
    }
    for (let h = 1; h <= 12; h++) {
      const a = (h * Math.PI * 2) / 12;
      const isHighlight = (h % 3 === 0);
      ctx.save();
      ctx.translate(Math.sin(a) * 210, -Math.cos(a) * 210);
      ctx.fillStyle = isHighlight ? '#FACC15' : (isDlc ? '#F8FAFC' : '#0F172A');
      ctx.font = isHighlight ? '800 34px "Inter", sans-serif' : '700 28px "Inter", sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 3;
      ctx.fillText(String(h), 0, 0);
      ctx.restore();
    }
  } else if (type === 'seconds') {
    // 6 o'clock: 60-Second Continuous Counter with Signature Crimson Red Numerals
    for (let i = 0; i < 60; i++) {
      const a = (i * Math.PI * 2) / 60;
      const isTen = i % 10 === 0;
      const isFive = i % 5 === 0;
      ctx.strokeStyle = isTen ? '#EF4444' : (isDlc ? '#E2E8F0' : '#0F172A');
      ctx.lineWidth = isFive ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * 165, -Math.cos(a) * 165);
      ctx.lineTo(Math.sin(a) * (isFive ? 184 : 175), -Math.cos(a) * (isFive ? 184 : 175));
      ctx.stroke();
    }
    const labels = ['60', '10', '20', '30', '40', '50'];
    labels.forEach((lbl, idx) => {
      const a = (idx * Math.PI * 2) / 6;
      ctx.save();
      ctx.translate(Math.sin(a) * 208, -Math.cos(a) * 208);
      ctx.fillStyle = '#EF4444';
      ctx.font = '800 36px "Inter", sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 3;
      ctx.fillText(lbl, 0, 0);
      ctx.restore();
    });
  } else {
    // 3 o'clock: 30-Minute Counter with Signature Electric Blue Numerals
    for (let i = 0; i < 30; i++) {
      const a = (i * Math.PI * 2) / 30;
      const isFive = i % 5 === 0;
      ctx.strokeStyle = isFive ? '#38BDF8' : (isDlc ? '#E2E8F0' : '#0F172A');
      ctx.lineWidth = isFive ? 3.2 : 1.6;
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * 165, -Math.cos(a) * 165);
      ctx.lineTo(Math.sin(a) * (isFive ? 184 : 176), -Math.cos(a) * (isFive ? 184 : 176));
      ctx.stroke();
    }
    const labels = ['30', '5', '10', '15', '20', '25'];
    labels.forEach((lbl, idx) => {
      const a = (idx * Math.PI * 2) / 6;
      ctx.save();
      ctx.translate(Math.sin(a) * 208, -Math.cos(a) * 208);
      ctx.fillStyle = '#38BDF8';
      ctx.font = '800 36px "Inter", sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 3;
      ctx.fillText(lbl, 0, 0);
      ctx.restore();
    });
  }

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Coiled Gleaming Silver-Steel Mainspring Spiral Texture (Exact Calibre 4130 12:30 Open Barrel!)
 */
export function createMainspringTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cx = 256;
  const cy = 256;

  // Deep shadow core inside barrel drum
  const coreGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 248);
  coreGrad.addColorStop(0, '#0D1016');
  coreGrad.addColorStop(0.50, '#141820');
  coreGrad.addColorStop(0.55, '#94A3B8');
  coreGrad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = coreGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Tightly wound gleaming silver-steel spring coils along outer half of barrel (exact photo look!)
  for (let r = 132; r < 244; r += 6.5) {
    ctx.strokeStyle = '#D8E0EA';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#1E2430';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2.8, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Subtle anisotropic vertical sheen across coiled steel ribbons
  const sheen = ctx.createLinearGradient(0, 0, 512, 0);
  sheen.addColorStop(0, 'rgba(0,0,0,0.28)');
  sheen.addColorStop(0.28, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(0.52, 'rgba(0,0,0,0.12)');
  sheen.addColorStop(0.76, 'rgba(255,255,255,0.26)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Floating 12 O'Clock Brand & Cosmograph Typography Plaque Texture (Transparent background)
 */
export function createDaytonaLogoPlaqueTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 6;

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 54px "Playfair Display", Georgia, serif';
  ctx.fillText('FLUIDIC', 256, 74);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('AUTOMATIC PERPETUAL', 256, 134);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '700 26px "Inter", sans-serif';
  ctx.fillText('COSMOGRAPH A3016', 256, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Fine Vertical Linear-Brushed Rhodium Bridge Texture (Calibre 4130 Skeleton Bridges!)
 * Exact crisp vertical satin grain seen across the barrel bridge, balance cock, and lever bridge.
 */
export function createVerticalBrushedBridgeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const rand = seededRand(4138);

  ctx.fillStyle = '#A8B0BC';
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x++) {
    const shade = Math.floor(148 + rand() * 44);
    ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 6})`;
    ctx.fillRect(x, 0, 1, 512);
  }
  for (let i = 0; i < 900; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const h = 60 + rand() * 240;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)';
    ctx.fillRect(x, y, 1, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.38, 0.38);
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Iconic Rolex Calibre 4130 Crimson-Red Teflon-Coated Automatic Reversing Wheel Texture
 * (Exact upper-left 10:30 red wheel with silver internal ratchet teeth!)
 */
export function createRedReversingWheelTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Crimson-red anodized outer toothed ring
  ctx.fillStyle = '#991B1B';
  ctx.beginPath();
  ctx.arc(cx, cy, 248, 0, Math.PI * 2);
  ctx.fill();

  // Inner metallic silver ratchet clutch disc with sharp sawtooth clicks
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.arc(cx, cy, 206, 0, Math.PI * 2);
  ctx.fill();

  // Signature red star-cutout sawtooth inner ring
  ctx.fillStyle = '#881337';
  ctx.beginPath();
  const teeth = 16;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i * Math.PI * 2) / teeth;
    const a1 = a0 + (Math.PI * 2) / teeth * 0.55;
    const rOut = 192;
    const rIn = 148;
    if (i === 0) ctx.moveTo(cx + Math.cos(a0) * rOut, cy + Math.sin(a0) * rOut);
    else ctx.lineTo(cx + Math.cos(a0) * rOut, cy + Math.sin(a0) * rOut);
    ctx.lineTo(cx + Math.cos(a1) * rIn, cy + Math.sin(a1) * rIn);
  }
  ctx.closePath();
  ctx.fill();

  // Dark center arbor
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(cx, cy, 92, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Exhibition Sapphire Caseback Outer Engraved Ring PBR Maps (Albedo + Deep CNC Engraving Bump)
 * Matches luxury open-worked Daytona exhibition back:
 *  - Circular satin-brushed metallic outer ring
 *  - Deeply chiseled perimeter text: FLUIDIC A3016 (or live custom engraving) ★ LIMITED EDITION ★ COSMOGRAPH ★ 01/50
 */
export function createExhibitionCasebackRingMaps(edition, customEngraving = '') {
  const size = 2048;
  const cx = size / 2;
  const cy = size / 2;

  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const isDarkMatte = edition && (edition.id === 'matte-black' || edition.id === 'matte-blue' || edition.id === 'matte-olive');
  const baseHex = edition?.caseColor || '#CFD6DF';
  const grooveHex = isDarkMatte ? '#E2E8F0' : '#1E1620';
  const rimHighlight = isDarkMatte ? 'rgba(0,0,0,0.65)' : 'rgba(255,255,255,0.42)';

  // Base metallic surface
  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  // Fine circular concentric lathe-turned satin micro-brushing
  const rand = seededRand(8842);
  for (let r = 740; r < 1018; r += 2) {
    const shade = (rand() - 0.5) * 18;
    cCtx.strokeStyle = shade > 0 ? `rgba(255,255,255,${(shade / 255).toFixed(3)})` : `rgba(0,0,0,${(-shade / 255).toFixed(3)})`;
    cCtx.lineWidth = 1.6;
    cCtx.beginPath();
    cCtx.arc(cx, cy, r, 0, Math.PI * 2);
    cCtx.stroke();

    const bVal = Math.floor(142 + (rand() - 0.5) * 16);
    bCtx.strokeStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.lineWidth = 1.4;
    bCtx.beginPath();
    bCtx.arc(cx, cy, r, 0, Math.PI * 2);
    bCtx.stroke();
  }

  // Crisp machined outer & inner chamfer groove lines framing the engraving track
  [815, 996].forEach((ringR) => {
    cCtx.strokeStyle = 'rgba(0,0,0,0.42)';
    cCtx.lineWidth = 6;
    cCtx.beginPath();
    cCtx.arc(cx, cy, ringR, 0, Math.PI * 2);
    cCtx.stroke();

    cCtx.strokeStyle = rimHighlight;
    cCtx.lineWidth = 2.5;
    cCtx.beginPath();
    cCtx.arc(cx, cy, ringR + 4, 0, Math.PI * 2);
    cCtx.stroke();

    bCtx.strokeStyle = '#383838';
    bCtx.lineWidth = 7;
    bCtx.beginPath();
    bCtx.arc(cx, cy, ringR, 0, Math.PI * 2);
    bCtx.stroke();
  });

  // Helper: Draw deeply CNC-engraved arc text along radius R
  function drawEngravedArcText(text, centerAngleRad, radius, fontPx, reverseBottom = false) {
    const chars = text.split('');
    const charStep = (fontPx * 0.72) / radius;
    const totalSpan = (chars.length - 1) * charStep;
    const startAngle = reverseBottom
      ? centerAngleRad + totalSpan / 2
      : centerAngleRad - totalSpan / 2;

    cCtx.textAlign = 'center';
    cCtx.textBaseline = 'middle';
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';

    const fontStr = `800 ${fontPx}px "Inter", "Segoe UI", sans-serif`;
    cCtx.font = fontStr;
    bCtx.font = fontStr;

    chars.forEach((ch, idx) => {
      const a = reverseBottom ? startAngle - idx * charStep : startAngle + idx * charStep;
      const x = cx + Math.cos(a) * radius;
      const y = cy + Math.sin(a) * radius;
      const rot = reverseBottom ? a - Math.PI / 2 : a + Math.PI / 2;

      // Color map: 3-pass chiseled bevel (bright edge glint + dark recessed core)
      cCtx.save();
      cCtx.translate(x, y);
      cCtx.rotate(rot);
      cCtx.fillStyle = rimHighlight;
      cCtx.fillText(ch, 2, 2.5);
      cCtx.fillStyle = 'rgba(0,0,0,0.72)';
      cCtx.fillText(ch, -1.5, -1.5);
      cCtx.fillStyle = grooveHex;
      cCtx.fillText(ch, 0, 0);
      cCtx.restore();

      // Bump map: deep dark carved trench with crisp bright lip
      bCtx.save();
      bCtx.translate(x, y);
      bCtx.rotate(rot);
      bCtx.lineWidth = 6;
      bCtx.strokeStyle = '#C8C8C8';
      bCtx.strokeText(ch, 0, 0);
      bCtx.fillStyle = '#080808';
      bCtx.fillText(ch, 0, 0);
      bCtx.restore();
    });
  }

  // Helper: Engraved 5-point horological star separator
  function drawEngravedStar(angleRad, radius, outerR) {
    const x = cx + Math.cos(angleRad) * radius;
    const y = cy + Math.sin(angleRad) * radius;
    const drawStarPath = (ctx) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 === 0 ? outerR : outerR * 0.42;
        const aa = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr);
        else ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr);
      }
      ctx.closePath();
    };

    cCtx.save();
    cCtx.translate(x, y);
    cCtx.rotate(angleRad + Math.PI / 2);
    drawStarPath(cCtx);
    cCtx.fillStyle = grooveHex;
    cCtx.fill();
    cCtx.strokeStyle = rimHighlight;
    cCtx.lineWidth = 2;
    cCtx.stroke();
    cCtx.restore();

    bCtx.save();
    bCtx.translate(x, y);
    bCtx.rotate(angleRad + Math.PI / 2);
    drawStarPath(bCtx);
    bCtx.fillStyle = '#0A0A0A';
    bCtx.fill();
    bCtx.restore();
  }

  const textR = 908;
  const topLabel = (customEngraving && customEngraving.trim().length > 0)
    ? customEngraving.trim().toUpperCase()
    : 'FLUIDIC A3016';

  // Exact 4-quadrant layout inspired by Artisans de Genève exhibition caseback photo!
  drawEngravedArcText(topLabel, -Math.PI * 0.66, textR, 58, false);
  drawEngravedArcText('LIMITED EDITION', -Math.PI * 0.24, textR, 54, false);
  drawEngravedArcText('COSMOGRAPH SKELETON', Math.PI * 0.56, textR, 52, true);
  drawEngravedArcText('01/50', Math.PI * 0.96, textR, 50, true);
  drawEngravedArcText('2000375', Math.PI * 0.14, textR, 48, true);

  // 4 Engraved Stars framing the inscriptions
  drawEngravedStar(-Math.PI * 0.45, textR, 26);
  drawEngravedStar(Math.PI * 0.01, textR, 24);
  drawEngravedStar(Math.PI * 0.30, textR, 24);
  drawEngravedStar(-Math.PI * 0.89, textR, 24);

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 16;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Open-Worked 22K Oscillating Rotor Rear Face Texture (Engraved Peripheral Mass & Bearing Collar)
 * Renders crisp radial-brushed metal + engraved "22K GOLD · LIMITED EDITION · SWISS MADE" on the crescent!
 */
export function createExhibitionRotorFaceMaps(edition) {
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;

  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const isDlc = edition && edition.id === 'dlc';
  const baseHex = isDlc ? '#A89166' : '#D9BC7A'; // Authentic 22K brushed gold rotor mass!

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  // Fine circular brushed rotor grain
  const rand = seededRand(2241);
  for (let r = 80; r < 510; r += 2) {
    const s = (rand() - 0.5) * 20;
    cCtx.strokeStyle = s > 0 ? `rgba(255,250,230,${(s / 255).toFixed(3)})` : `rgba(30,20,5,${(-s / 255).toFixed(3)})`;
    cCtx.lineWidth = 1.5;
    cCtx.beginPath();
    cCtx.arc(cx, cy, r, 0, Math.PI * 2);
    cCtx.stroke();
  }

  function drawRotorArc(text, centerAngle, radius, fontPx) {
    const chars = text.split('');
    const step = (fontPx * 0.72) / radius;
    const start = centerAngle - ((chars.length - 1) * step) / 2;
    const fontStr = `800 ${fontPx}px "Inter", sans-serif`;
    cCtx.font = fontStr;
    bCtx.font = fontStr;
    cCtx.textAlign = 'center';
    cCtx.textBaseline = 'middle';
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';

    chars.forEach((ch, idx) => {
      const a = start + idx * step;
      const x = cx + Math.cos(a) * radius;
      const y = cy + Math.sin(a) * radius;

      cCtx.save();
      cCtx.translate(x, y);
      cCtx.rotate(a + Math.PI / 2);
      cCtx.fillStyle = 'rgba(255,250,220,0.45)';
      cCtx.fillText(ch, 1.5, 1.5);
      cCtx.fillStyle = '#2B200B';
      cCtx.fillText(ch, 0, 0);
      cCtx.restore();

      bCtx.save();
      bCtx.translate(x, y);
      bCtx.rotate(a + Math.PI / 2);
      bCtx.fillStyle = '#121212';
      bCtx.fillText(ch, 0, 0);
      bCtx.restore();
    });
  }

  // Engraved rotor inscriptions along the heavy outer crescent (mapped with planar UVs where r=1.64 -> 512px)
  drawRotorArc('22K GOLD', -Math.PI * 0.85, 444, 34);
  drawRotorArc('LIMITED EDITION', -Math.PI * 0.50, 444, 32);
  drawRotorArc('SWISS MADE', -Math.PI * 0.15, 444, 34);
  // Subtle inner bearing collar engraving
  drawRotorArc('FLUIDIC  A3016', -Math.PI * 0.50, 146, 20);

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 16;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}
